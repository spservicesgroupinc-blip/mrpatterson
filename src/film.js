import {icon} from './content.js'

const glyphs={
  sound:'M3 9h4l5-4v14l-5-4H3zm13 0a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12',
  muted:'M3 9h4l5-4v14l-5-4H3zm13 0 6 6m0-6-6 6',
  minimize:'M3 12V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6M3 16v3a2 2 0 0 0 2 2h5m3-7h8v7h-8z',
  restore:'M3 3h15v10M3 3v15h7m3-4h8v7h-8zM6 6l5 5M6 11V6h5',
  full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  exit:'M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6'
}
const svg=k=>glyphs[k]?`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${glyphs[k]}"/></svg>`:icon(k,18)
const clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
function label(button,key,title){
  if(button.title!==title){
    button.title=title
    button.setAttribute('aria-label',title)
    button.innerHTML=svg(key)
  }
}
function movieSource(){
  const data=document.getElementById('film-data')
  if(!data)return './assets/briefing.mp4'
  // The portable file holds the original bytes. Decode only when the viewer
  // presses Watch, in chunks whose base64 boundaries are divisible by four.
  const text=data.textContent,blocks=[],step=524288
  for(let i=0;i<text.length;i+=step){
    const part=text.slice(i,i+step)
    if(Uint8Array.fromBase64)blocks.push(Uint8Array.fromBase64(part))
    else{
      const raw=atob(part),bytes=new Uint8Array(raw.length)
      for(let j=0;j<raw.length;j++)bytes[j]=raw.charCodeAt(j)
      blocks.push(bytes)
    }
  }
  data.remove()
  return URL.createObjectURL(new Blob(blocks,{type:'video/mp4'}))
}

export function setupFilm(){
  const dialog=document.getElementById('film')
  const get=selector=>dialog.querySelector(selector)
  const video=get('video'),view=get('.film-view'),watch=document.querySelector('[data-watch]')
  const play=get('[data-play]'),mute=get('[data-mute]'),dock=get('[data-dock]'),full=get('[data-fullscreen]')
  const seek=get('.film-seek'),volume=get('.film-volume'),status=get('[role=status]'),center=get('.film-toggle')
  const isDocked=()=>dialog.classList.contains('docked')
  const isFull=()=>!!(document.fullscreenElement===view||document.webkitFullscreenElement===view||video.webkitDisplayingFullscreen||dialog.classList.contains('fill-window'))
  let movieURL='',singleClick=0,idle=0
  function message(s){
    status.hidden=!s
    status.textContent=s
  }
  function progress(el){
    el.style.setProperty('--played',100*el.value/el.max+'%')
  }
  function timeline(){
    if(Number.isFinite(video.duration)&&video.duration>0){
      seek.max=video.duration
      seek.disabled=false
      get('.film-end').textContent=clock(Math.round(video.duration))
    }
    seek.value=video.currentTime
    const pos=clock(video.ended?Math.round(video.duration):video.currentTime)
    get('.film-time').textContent=pos
    seek.setAttribute('aria-valuetext',pos+' of '+get('.film-end').textContent)
    progress(seek)
  }
  function sound(){
    const quiet=video.muted||!video.volume
    label(mute,quiet?'muted':'sound',quiet?'Unmute':'Mute')
    volume.value=quiet?0:video.volume
    volume.setAttribute('aria-valuetext',Math.round(volume.value*100)+'%')
    progress(volume)
  }
  function showControls(){
    clearTimeout(idle)
    view.classList.remove('controls-hidden')
    if(isFull()&&!video.paused)idle=setTimeout(()=>view.classList.add('controls-hidden'),2600)
  }
  function update(){
    const paused=video.paused||video.ended
    label(play,paused?'play':'pause',video.ended?'Replay':paused?'Play':'Pause')
    center.hidden=!paused
    center.setAttribute('aria-label',video.ended?'Replay video':'Play video')
    if(paused)message(video.error?'This video could not load. Check the video file and press play to retry.':'')
    showControls()
  }
  async function start(){
    message('')
    try{
      if(!movieURL)movieURL=movieSource()
      if(!video.getAttribute('src')||video.error)video.src=movieURL
      if(video.ended)video.currentTime=0
      await video.play()
    }catch(err){
      if(err.name!=='AbortError'&&dialog.open){
        update()
        if(!video.error)message('Press play to start the video.')
      }
    }
  }
  const toggle=()=>video.paused?start():video.pause()
  function setWindow(compact){
    if(dialog.open)dialog.close()
    dialog.classList.toggle('docked',compact)
    document.body.classList.toggle('watching',!compact)
    label(dock,compact?'restore':'minimize',compact?'Restore large player':'Minimize and keep watching')
    if(compact)dialog.show()
    else dialog.showModal()
    play.focus({preventScroll:true})
    watch.setAttribute('aria-expanded','true')
  }
  function fullState(){
    const active=isFull()
    label(full,active?'exit':'full',active?'Exit fullscreen':'Enter fullscreen')
    view.classList.toggle('full',active)
    showControls()
  }
  async function exitFull(){
    if(document.fullscreenElement===view)await document.exitFullscreen()
    else if(document.webkitFullscreenElement===view)document.webkitExitFullscreen()
    else if(video.webkitDisplayingFullscreen)video.webkitExitFullscreen?.()
    dialog.classList.remove('fill-window')
    fullState()
  }
  async function fullscreen(){
    clearTimeout(singleClick)
    if(isFull()){await exitFull();return}
    // A regular element inside the dialog can enter the top layer with its controls.
    try{
      if(view.requestFullscreen&&document.fullscreenEnabled!==false)await view.requestFullscreen()
      else if(view.webkitRequestFullscreen)await view.webkitRequestFullscreen()
      else throw new Error('No element fullscreen')
    }catch{
      try{
        if(!video.webkitEnterFullscreen)throw new Error('No native player fullscreen')
        video.webkitEnterFullscreen()
      }catch{
        if(isDocked())setWindow(false)
        dialog.classList.add('fill-window')
      }
    }
    fullState()
  }
  function dismiss(){
    if(isFull()){exitFull();return}
    video.pause()
    clearTimeout(singleClick)
    clearTimeout(idle)
    dialog.close()
    document.body.classList.remove('watching')
    watch.setAttribute('aria-expanded','false')
    watch.focus({preventScroll:true})
  }
  watch.onclick=()=>{
    const resume=!!dialog.open
    setWindow(false)
    if(!resume)start()
  }
  dock.onclick=()=>setWindow(!isDocked())
  get('[data-dismiss]').onclick=dismiss
  dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()})
  dialog.onclick=e=>{if(e.target===dialog&&!isDocked())dismiss()}
  play.onclick=center.onclick=toggle
  video.onclick=()=>{clearTimeout(singleClick);singleClick=setTimeout(toggle,260)}
  video.ondblclick=fullscreen
  full.onclick=fullscreen
  for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,fullState)
  for(const event of ['webkitbeginfullscreen','webkitendfullscreen'])video.addEventListener(event,fullState)
  for(const event of ['pointermove','pointerdown','focusin'])view.addEventListener(event,showControls)
  for(const event of ['play','pause','ended','error'])video.addEventListener(event,update)
  video.onwaiting=()=>{if(!video.paused)message('Loading video…')}
  video.onplaying=()=>{message('');update()}
  for(const event of ['loadedmetadata','timeupdate','durationchange','ended'])video.addEventListener(event,timeline)
  seek.oninput=()=>{video.currentTime=Number(seek.value);timeline();showControls()}
  mute.onclick=()=>{
    if(video.volume===0){video.volume=1;video.muted=false}
    else video.muted=!video.muted
    sound()
  }
  volume.oninput=()=>{
    video.volume=Number(volume.value)
    video.muted=video.volume===0
    sound()
  }
  video.onvolumechange=sound
  dialog.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return
    if(e.key==='Escape'&&(isFull()||isDocked())){e.preventDefault();dismiss();return}
    if(e.key.toLowerCase()==='f'){e.preventDefault();fullscreen()}
    if(e.key.toLowerCase()==='m'){e.preventDefault();mute.click()}
    if(e.target.tagName==='INPUT')return
    if(e.key.toLowerCase()==='k'){e.preventDefault();toggle()}
    if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!seek.disabled){
      e.preventDefault()
      video.currentTime=Math.min(video.duration,Math.max(0,video.currentTime+(e.key==='ArrowLeft'?-10:10)))
      showControls()
    }
  })
  // Retain the same playing media element when the reader enters the top layer.
  const reader=document.getElementById('modal')
  new MutationObserver(()=>{
    if(!dialog.open||!isDocked()||!dialog.moveBefore)return
    const parent=reader.open?reader:document.body
    if(parent!==dialog.parentElement)parent.moveBefore(dialog,null)
  }).observe(reader,{attributes:true,attributeFilter:['open']})
  window.addEventListener('pagehide',event=>{
    if(!event.persisted&&movieURL.startsWith('blob:'))URL.revokeObjectURL(movieURL)
  })
  sound();timeline();update();fullState()
}
