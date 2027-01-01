import source from './ryan.md' with {type:'text'}
import {icon} from './content.js'

const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const image=(name,alt)=>`<figure role="img" class="ink ink-${name}" aria-label="${alt}"></figure>`
function article(){
  const [line,...parts]=source.trim().split(/\r?\n\s*\r?\n/)
  const [title,deck]=line.slice(2).split(': ')
  const minutes=Math.ceil(source.trim().split(/\s+/).length/220)
  const sections=[]
  const prose=parts.map(part=>{
    if(part==='---')return ''
    if(part.startsWith('## ')){
      const heading=safe(part.slice(3))
      sections.push(heading)
      return `<h3 id="essay-${sections.length}"><small>0${sections.length}</small>${heading}</h3>`
    }
    const text=safe(part).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
    let after=''
    if(part.includes('amorphous blender'))after=image('verdict','A judge uses a gavel to operate a blender filled with a house, wedding ring and court papers.')
    if(part.includes('The spreadsheet does the math.'))after=image('bill','A cash register prints a receipt so long that it curls into a wave over a tiny house.')
    return `<p>${text}</p>${after}`
  }).join('')
  return `
    <div class="post-bar">
      <strong>Ryan’s <em>Blog</em></strong>
      <label class="post-jump">Sections ${icon('chevron',15)}
        <select aria-label="Jump to a section"><option value="" disabled selected>Sections</option><option value="0">Beginning</option>
          ${sections.map((s,i)=>`<option value="${i+1}">${s}</option>`).join('')}
        </select>
      </label>
      <button type="button" class="post-expand" aria-label="Expand article" title="Expand article">${icon('expand',18)}</button>
      <button type="button" class="post-close" aria-label="Close article" title="Close article" autofocus>${icon('close',22)}</button>
      <div class="post-progress"></div>
    </div>
    <div class="post-scroll" tabindex="0" role="region" aria-label="Article">
      <article class="essay">
        <div class="post-cover">
          <div class="post-intro">
            <div class="post-kind">Opinion &amp; satire</div>
            <h2 id="post-title">${safe(title)}</h2>
            <p>${safe(deck)}</p>
            <div class="post-by">By Ryan <span></span> ${minutes} min read</div>
          </div>
          ${image('pool','A suited attorney raises a tiny trophy in a kiddie pool outside court. A rubber duck looks unimpressed.')}
        </div>
        <div class="post-copy">${prose}
          <aside class="post-dedication" aria-label="Special dedication">
            <span>Special dedication</span>
            <p>To Rex Patterson, Chris Phillips, Rachel Bullard and Jason Thompson.</p>
          </aside>
          <div class="post-end">
            <button type="button" class="post-close">${icon('left',17)} Back to the briefing</button>
            <button type="button" class="post-up">Top ${icon('up',16)}</button>
          </div>
        </div>
      </article>
    </div>`
}

export function setupBlog(onChange){
  const blog=document.getElementById('post-window'),link=document.querySelector('.blog-link')
  const get=s=>blog.querySelector(s),pageTitle=document.title
  const articleHash='#ryans-blog'
  blog.innerHTML=article()
  const scroller=get('.post-scroll'),jump=get('select'),expand=get('.post-expand')
  const bar=get('.post-progress')
  const headings=[...blog.querySelectorAll('.post-copy h3')]
  function progress(){
    const max=scroller.scrollHeight-scroller.clientHeight
    bar.style.transform='scaleX('+(max>0?Math.min(1,Math.max(0,scroller.scrollTop/max)):0)+')'
  }
  function full(flag){
    blog.classList.toggle('post-wide',flag)
    expand.title=flag?'Restore pop-up':'Expand article'
    expand.setAttribute('aria-label',expand.title)
    expand.setAttribute('aria-pressed',String(flag))
  }
  function sync(){
    const showing=location.hash===articleHash
    if(showing===blog.open)return
    document.body.classList.toggle('reading-post',showing)
    onChange(showing)
    if(showing){
      full(!history.state?.ryanPopup)
      document.title=get('h2').textContent+' · Ryan’s Blog'
      blog.showModal()
      scroller.scrollTop=0;progress()
    }else{
      blog.close()
      document.title=pageTitle
      link.focus({preventScroll:true})
    }
  }
  function close(){
    if(history.state?.ryanPopup && location.hash===articleHash)history.back()
    else{history.replaceState(null,'','#overview');sync()}
  }
  function go(n){
    const y=n?headings[n-1].getBoundingClientRect().top-scroller.getBoundingClientRect().top+scroller.scrollTop-22:0
    scroller.scrollTo({top:y,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
    jump.value=''
    scroller.focus({preventScroll:true})
  }
  link.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
    e.preventDefault()
    history.pushState({ryanPopup:true},'',articleHash)
    sync()
  })
  blog.addEventListener('cancel',e=>{e.preventDefault();close()})
  blog.addEventListener('click',e=>{if(e.target===blog || e.target.closest('.post-close'))close()})
  expand.onclick=()=>full(!blog.classList.contains('post-wide'))
  jump.onchange=()=>go(Number(jump.value))
  get('.post-up').onclick=()=>go(0)
  scroller.addEventListener('scroll',progress,{passive:true})
  new ResizeObserver(progress).observe(scroller)
  window.addEventListener('hashchange',sync)
  window.addEventListener('popstate',sync)
  sync()
}
