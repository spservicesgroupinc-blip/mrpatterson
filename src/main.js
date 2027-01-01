import {setupReader,pager,setArticle,refLink} from './reader.js'
import {topics,stages,icon,figures} from './content.js'
import {createScene} from './scene.js'
import {setupFilm} from './film.js'
import {setupBlog} from './blog.js'

const $=(sel,root=document)=>root.querySelector(sel)
const $$=(sel,root=document)=>[...root.querySelectorAll(sel)]
const listen=(sel,fn)=>$$(sel).forEach(b=>b.addEventListener('click',fn))
const two=i=>String(i).padStart(2,'0')
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const modal=$('#modal')
let scene, paused=reduced.matches
for(const e of $$('i[data-icon]'))e.innerHTML=icon(e.dataset.icon,e.dataset.size)
setupFilm()
$('.numbers').innerHTML=figures.map((d,i)=>`<button type="button" class="stat" data-figure="${i}" aria-haspopup="dialog"><span>${d.title}</span>${icon('arrow',19)}<strong>${d.value}</strong></button>`).join('')

function setPause(value){
  paused=value
  document.body.classList.toggle('paused',value)
  const b=$('#motion')
  b.innerHTML=icon(value?'play':'pause',16)
  b.title=b.ariaLabel=value?'Resume motion':'Pause motion'
  scene?.pause(value)
}
setPause(paused)
listen('#motion',()=>setPause(!paused))
reduced.addEventListener('change',()=>setPause(reduced.matches))
function usePoster(){
  const controls=$('.targets')
  // Percent positions of the seven cards in the static, locally rendered frame.
  const bounds=[[22.02,13.52,22.08,20.29],[48.28,22.62,19.36,10.31],[48.67,37.56,19.36,10.31],[35.72,51.39,19.36,10.31],[61.01,57.29,20.5,10.29],[45.47,70.03,21.06,10.28],[70.58,80.62,20.38,10.29]]
  controls.replaceChildren()
  bounds.forEach(([l,t,w,h],i)=>{
    const button=document.createElement('button')
    button.ariaLabel='Read about '+topics[i].label.toLowerCase()
    button.style.cssText='left:'+l+'%;top:'+t+'%;width:'+w+'%;height:'+h+'%'
    button.className='target'
    button.setAttribute('aria-haspopup','dialog')
    button.onclick=()=>showTopic(i)
    controls.append(button)
  })
  $('.stage').setAttribute('aria-label','Select a diagram topic to read more.')
}
async function start(){
  await Promise.allSettled([document.fonts.load('600 20px "DM Sans"'),document.fonts.load('400 15px "IBM Plex Mono"')])
  try{
    scene=createScene($('.stage'),i=>showTopic(i),paused)
    scene.blocked((modal.open && mode!=='viewer') || $('#post-window').open)
    if(mode==='viewer'){
      scene.viewer(true)
      scene.pick(current)
      $('.viewer-tools').hidden=false
    }
  }catch(error){
    console.info('Using the static diagram on this device.',error.message)
    $('.stage').classList.add('fallback')
    usePoster()
  }
}
start()
addEventListener('pagehide',event=>{if(!event.persisted)scene?.dispose()})

const select=setupReader()
setupBlog(open=>scene?.blocked(open))
const jump=$('#jump'),nav=$('nav'),toggle=$('.mobile-toggle')
$('#chapters').innerHTML=stages.map((s,i)=>`<a href="#flow" data-chapter="${i}"><span>${two(i+1)}</span>${s}</a>`).join('')
function showChapters(open){
  jump.setAttribute('aria-expanded',open)
  $('#chapters').hidden=!open
}
function menu(open){
  toggle.setAttribute('aria-expanded',open)
  toggle.ariaLabel=open?'Close menu':'Open menu'
  toggle.innerHTML=icon(open?'close':'menu')
  nav.classList.toggle('open',open)
  if(!open)showChapters(false)
}
jump.onclick=()=>showChapters($('#chapters').hidden)
toggle.onclick=()=>menu(!nav.classList.contains('open'))
listen('[data-chapter]',e=>select(topics.findIndex(t=>t.tier===+e.currentTarget.dataset.chapter)))
document.addEventListener('click',e=>{
  // The toggle replaces its SVG. Use the original event path for taps on that icon.
  if(e.composedPath().includes(toggle))return
  if(!e.target.closest('.nav-flow'))showChapters(false)
  if(nav.classList.contains('open')&&(!e.target.closest('.header')||e.target.closest('nav a, [data-about], .brand, .original')))menu(false)
  if(e.target.closest('[data-source]'))source()
})
window.addEventListener('resize',()=>{if(innerWidth>900 && nav.classList.contains('open'))menu(false)})
const body=$('.modal-body'),caption=$('.modal-caption'),stage=$('.stage'),home=$('.hero')
const closeButton=$('[data-close]')
let playing=false,current=0,mode='',timer=0,elapsed=0,prev=0,duration=18000
let returnTarget
function unmount(){
  stop()
  if(body.contains(stage)){
    home.insertBefore(stage,$('.scene-tools'))
    scene?.viewer(false)
    scene?.pick(-1)
    select(current)
  }
  body.replaceChildren()
  scene?.blocked(false)
}
function show(type,title,markup){
  if(!modal.open)returnTarget=document.activeElement
  unmount()
  mode=type
  modal.setAttribute('data-view',type)
  caption.textContent=title
  body.innerHTML=markup
  body.scrollTop=0
  if(!modal.open){
    document.body.classList.add('reading')
    modal.showModal()
  }
  scene?.blocked(type!=='viewer')
  closeButton.focus({preventScroll:true})
}
function close(){
  if(!modal.open)return
  unmount()
  document.body.classList.remove('reading')
  modal.close()
  mode=''
  if(returnTarget?.isConnected&&returnTarget!==document.body)returnTarget.focus({preventScroll:true})
}
closeButton.onclick=close
modal.addEventListener('cancel',e=>{e.preventDefault();close()})
modal.addEventListener('click',e=>{if(e.target===modal)close()})
function source(){
  show('source','Original visual briefing',`
   <div class="paper"><div class="paper-inner"></div></div>
   <div class="source-tools">
    <button data-out aria-label="Zoom out">${icon('minus')}</button>
    <button data-fit title="Fit page" aria-label="Fit page">Fit page</button>
    <button data-in aria-label="Zoom in">${icon('plus')}</button>
    <a class="download" download="Engineered Dissolution.jpg">${icon('download',17)} Download</a>
   </div>`)
  const img=$('#jpeg').content.firstElementChild.cloneNode()
  const paper=$('.paper'),panel=$('.paper-inner')
  panel.append(img)
  $('.download').href=img.src
  let zoom=1
  function resize(factor){
    const px=(paper.scrollLeft+paper.clientWidth/2)/paper.scrollWidth
    const py=(paper.scrollTop+paper.clientHeight/2)/paper.scrollHeight
    zoom=Math.min(6,Math.max(1,zoom*factor))
    const base=Math.min(paper.clientWidth-24,(paper.clientHeight-24)*2550/3300)
    img.style.width=(base*zoom)+'px'
    paper.scrollLeft=px*paper.scrollWidth-paper.clientWidth/2
    paper.scrollTop=py*paper.scrollHeight-paper.clientHeight/2
    $('[data-in]').disabled=zoom>=6
    $('[data-out]').disabled=zoom<=1
    img.classList.toggle('big',zoom>1)
  }
  $('[data-in]').onclick=()=>resize(1.45)
  $('[data-out]').onclick=()=>resize(1/1.45)
  img.onclick=()=>resize(zoom>1?0:2.1)
  $('[data-fit]').onclick=()=>resize(0)
  resize(1)
  const observer=new ResizeObserver(()=>{if(!paper.isConnected)observer.disconnect();else resize(1)})
  observer.observe(paper)
}
function about(){
  show('info','About the briefing',`
    <div class="info-copy">
    <h2>Engineered dissolution.</h2>
    <p>The Family Lawyer is an interactive reading of a one-page diagram about American family law. The diagram traces reforms from 1947 to 1988 and argues that they shaped how parents negotiate a separation and how children fare afterward.</p>
    <p>The connecting lines show the brief’s argument. The figures come from the original graphic, which gives no underlying datasets. The records below document the legal history.</p>
    <h3>Historical sources</h3>
    <div class="sources">${topics.slice(0,3).map(refLink).join('')}</div>
    <button class="primary" data-source>Original brief ${icon('arrow',17)}</button></div>`)
}
listen('[data-about]',about)
listen('[data-figure]',event=>{
  const i=+event.currentTarget.dataset.figure,d=figures[i]
  show('info','Key figure '+two(i+1)+' / 04',`
    <div class="info-copy"><strong class="big-stat">${d.value}</strong>
    <h2>${d.title}</h2><p>${d.text}</p>
    <div class="note"><h3>Reading this figure</h3><p>${d.note}</p></div>
    <button class="primary" data-source>Original brief ${icon('arrow',16)}</button></div>`)
})

// The guide is a timed visual reading with pause, resume and manual controls.
// Moving the existing canvas preserves the live scene and its GPU resources.
function setPlayButton(){
  const btn=$('.play-tour',body)
  if(!btn)return
  btn.innerHTML=icon(playing?'pause':'play',14)+(playing?'Pause tour':elapsed?'Resume tour':'Play tour')
  btn.setAttribute('aria-pressed',playing)
}
function stop(){
  playing=false;prev=0
  cancelAnimationFrame(timer)
  setPlayButton()
}
function run(now){
  if(!playing||!modal.open)return
  if(prev)elapsed+=Math.min(150,now-prev)
  prev=now
  if(elapsed>=duration){
    if(current<topics.length-1)loadCard(current+1)
    else{elapsed=0;stop();$('.meter b').style.transform='scaleX(1)';$('.play-tour').innerHTML=icon('restart',15)+'Replay tour';return}
  }
  $('.meter b').style.transform='scaleX('+elapsed/duration+')'
  timer=requestAnimationFrame(run)
}
function play(){
  if(playing){stop();return}
  if(current===topics.length-1&&elapsed===0)loadCard(0)
  playing=true;prev=0;setPlayButton()
  timer=requestAnimationFrame(run)
}
function loadCard(n){
  current=(n+topics.length)%topics.length
  const detail=$('.detail',body)
  setArticle(detail,current)
  scene?.pick(current)
  detail.scrollTop=0
  if(body.scrollTop>0 && innerWidth<901 && !playing)body.scrollTop=0
  elapsed=0
  duration=Math.max(13000,(topics[current].body+' '+topics[current].then).split(/\s+/).length*340)
  $('.meter b').style.transform='scaleX(0)'
  setPlayButton()
}
function showTopic(n,autoplay=false){
  if(mode==='viewer'){
    stop();loadCard(n)
    return
  }
  show('viewer','Interactive diagram',`
    <div class="viewer">
      <div class="viewer-slot"></div>
      <div class="detail">
        <div class="detail-content" aria-live="polite"></div>
        <div class="play-row">
          <button class="play-tour"></button>
          <div class="meter"><b></b></div>
        </div>
        <div class="pager">${pager()}</div>
      </div>
    </div>
    <div class="viewer-tools">
      <span>${icon('layers',18)} Drag to rotate</span>
      <label>Layer spacing <input type="range" min="0" max="100" value="0"></label>
      <button class="viewer-motion" title="Toggle motion"></button>
    </div>`)
  $('.viewer-slot').append(stage)
  scene?.viewer(true)
  if(!scene || !stage.classList.contains('live'))$('.viewer-tools').hidden=true
  const control=$('.viewer-motion')
  function sync(){
    control.innerHTML=icon(paused?'play':'pause',14)
    control.title=control.ariaLabel=paused?'Resume motion':'Pause motion'
  }
  sync()
  control.onclick=()=>{setPause(!paused);sync()}
  $('.viewer-tools input').oninput=e=>scene?.separate(Number(e.target.value)/100)
  $('.back',body).onclick=()=>{stop();loadCard(current-1)}
  $('.forward',body).onclick=()=>{stop();loadCard(current+1)}
  $('.play-tour').onclick=play
  loadCard(n)
  if(autoplay)play()
}
listen('[data-tour]',()=>showTopic(0,true))
listen('#expand',()=>showTopic(0))
window.addEventListener('keydown',e=>{
  if(e.defaultPrevented || e.target.closest('#film'))return
  if(e.key==='Escape'&&!modal.open){
    if(!$('#chapters').hidden){showChapters(false);jump.focus()}
    else if(nav.classList.contains('open')){menu(false);toggle.focus()}
  }
  if(mode!=='viewer'||e.target.tagName==='INPUT'||e.metaKey||e.altKey||e.ctrlKey)return
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();stop();loadCard(e.key==='ArrowRight'?current+1:Math.max(0,current-1))
  }
})
document.addEventListener('visibilitychange',()=>{prev=0})

