import {build} from 'esbuild'
import { createReadStream } from 'node:fs'
import { readFile, writeFile, mkdir, copyFile, stat } from 'node:fs/promises'
import {createServer} from 'node:http'
import {fileURLToPath} from 'node:url'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const dir = 'dist'
const serve = process.argv.includes('--serve')
const standalone = process.argv.includes('--standalone')
const film = 'assets/briefing.mp4'
async function streamFilm(req,res){
  const {size}=await stat(film)
  const headers={'Content-Type':'video/mp4','Accept-Ranges':'bytes','Cache-Control':'private, max-age=0, must-revalidate'}
  const requested=req.headers.range
  let start=0,end=size-1
  if(requested){
    const slice=/^bytes=(\d*)-(\d*)$/.exec(requested)
    const invalid=()=>res.writeHead(416,{...headers,'Content-Range':'bytes */'+size}).end()
    if(!slice||(!slice[1]&&!slice[2]))return invalid()
    if(slice[1]){
      start=Number(slice[1])
      if(slice[2])end=Math.min(end,Number(slice[2]))
    }else start=Math.max(0,size-Number(slice[2]))
    if(start>=size||start>end)return invalid()
    headers['Content-Range']='bytes '+start+'-'+end+'/'+size
  }
  headers['Content-Length']=end-start+1
  res.writeHead(requested?206:200,headers)
  if(req.method==='HEAD')return res.end()
  const stream=createReadStream(film,{start,end})
  res.on('close',()=>stream.destroy())
  stream.on('error',err=>res.destroy(err)).pipe(res)
}
const pack = async () => {
  let [html, css, bundle] = await Promise.all([
    readFile('src/index.html','utf8'),
    build({entryPoints:['src/site.css'], bundle:true,minify:true,write:false,loader:{'.woff2':'dataurl','.webp':'dataurl'}}),
    build({entryPoints:['src/main.js'],bundle:true,write:false,minify:true,format:'iife',legalComments:'inline',target:['es2020']})
  ])
  const image = (await readFile('assets/engineered-dissolution.jpg')).toString('base64')
  const notices = await Promise.all(['three','@fontsource-variable/dm-sans','@fontsource/ibm-plex-mono'].map(async name=>{
    const text = await readFile('node_modules/'+name+'/LICENSE','utf8')
    return name+'\n'+text
  }))
  html = html.replace('</head>',()=> '<!--\n'+notices.join('\n\n').replaceAll('--','- -')+'\n-->\n</head>')
  return html.replace('/*STYLE*/',()=>css.outputFiles[0].text).replace('/*CODE*/',()=>bundle.outputFiles[0].text.replaceAll('</script','<\\/script')).replace('BRIEF_RESOURCE',()=> 'data:image/jpeg;base64,'+image)
}
if (serve) {
  const port=Number(process.env.PORT||4176)
  createServer(async (req,res)=>{
    const path=req.url.split('?')[0]
    if(req.method!=='GET'&&req.method!=='HEAD')return res.writeHead(405).end()
    if(path==='/'+film){
      try { return await streamFilm(req,res) }
      catch { return res.writeHead(404).end() }
    }
    if(path!=='/'&&path!=='/index.html')return res.writeHead(404).end()
    try { const data=await pack(); res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}).end(data) }
    catch(err){ console.error(err); res.writeHead(500).end(String(err)) }
  }).listen(port,'127.0.0.1',()=>console.log('The Family Lawyer available at http://127.0.0.1:'+port))
} else {
  await mkdir(dir+'/assets',{recursive:true})
  const site=await pack()
  await writeFile(dir+'/index.html',site)
  await copyFile(film,dir+'/'+film)
  console.log('Built streaming site in dist/')
  if(standalone){
    const movie=(await readFile(film)).toString('base64')
    const data='<script type="application/octet-stream" id="film-data">'+movie+'</script>'
    const page=site.replace('<template id="jpeg">',()=>data+'<template id="jpeg">')
    await writeFile('The-Family-Lawyer.html',page)
    console.log('Built portable The-Family-Lawyer.html')
  }
}
