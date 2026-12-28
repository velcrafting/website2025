;(() => { const s=document.createElement("script"); s.src="/measurement.js"; document.head.append(s) })()
const mainOrigin='https://www.velcrafting.com', cinemaOrigin='https://portfolio.velcrafting.com'
const isCinema=document.documentElement.hasAttribute('data-cinema')
function siteHref(url){
 if(url.startsWith('/updates#')||url.startsWith('/writing/')&&/^[a-z0-9-]+-[a-f0-9]{16}$/.test(url.slice(9)))return storyPath(url)
 if(url.startsWith('/cinema'))return cinemaOrigin+'/'+url.slice(7)
 if(/^\/(updates|gallery)(?:[/?#]|$)/.test(url))return cinemaOrigin+url
 if(isCinema&&url.startsWith('/'))return mainOrigin+url
 return url
}
if(isCinema&&/^#(portfolio|qwenannex)(\/|$)/.test(location.hash))location.replace('/gallery'+location.hash)
if(!isCinema&&location.pathname==='/connect'&&location.hash==='#connect-join')location.replace('/newsletter#connect-join')
if(!isCinema&&location.pathname==='/connect'&&/^#connect-(intro|destinations|meet)$/.test(location.hash))location.replace('/newsletter'+location.hash)
if(!isCinema&&location.pathname==='/'&&location.hash.startsWith('#home-'))location.replace('/classic'+location.hash)
if(!isCinema&&location.pathname==='/'&&location.hash==='#contact')location.replace('/connect')
const repositoryMap={"VelDesk": "Vel-Labs/VelDesk", "CareSight": "Vel-Labs/CareSight", "yolo26-mlx-swift": "Vel-Labs/yolo26-mlx-swift", "vel-mcp": "Vel-Labs/vel-mcp", "ClearIntent": "Vel-Labs/ClearIntent", "thc-methodology": "Vel-Labs/thc-methodology", "project-scaffold": "Vel-Labs/project-scaffold", "thc-leaderboard": "Vel-Labs/thc-leaderboard", "Steve": "velcrafting/risqpost-steve", "GEO Lens": "Vel-Labs/GEOLens", "velGraphing": "Vel-Labs/velGraphing", "GodotBuddy": "Vel-Labs/GodotBuddy", "Daily Dash": "Vel-Labs/Devvit-Dash"};
// Only public release URLs pass this adapter. No Discord IDs or credentials.
const storyPath=id=>(id.startsWith('/writing/')?mainOrigin:cinemaOrigin)+'/updates/'+id.slice(9)
const releaseMedia=id=>cinemaOrigin+'/updates/'+id+'/media'
const activity=async path=>{
 const url=path==='site-feed'?'https://vel-story-desk.vercel.app/api/published':mainOrigin+'/'+path
 const res=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10500)})
 if(!res.ok)throw Error('Feed unavailable')
 return res.json()
}
function releases(items){
 const seen=new Set()
 return items.flatMap(({slug,lane,title,summary,project,media,featured,placement},index)=>{
  if(!/^[a-z0-9-]{1,55}-[a-f0-9]{16}$/.test(slug)||seen.has(slug)||!['vel-studio','vel-labs','practice','presents','challenges','writing'].includes(lane)||typeof title!=='string'||typeof summary!=='string')return []
  seen.add(slug)
  const video=media==='video'
  const slot=video?(['spotlight','hover','projectonly'].includes(placement)?placement:featured?'spotlight':'projectonly'):null
  const name=typeof project==='string'?project.trim():''
  return [{id:slug,title,caption:summary,project:/^after[\s_-]*hours$/i.test(name||title)?'AFTERHOURS':name,
   section:lane,article:lane==='writing',placement:slot,feature:!!featured||slot==='spotlight',
   listed:!video,ext:video?'mp4':media==='image'?'jpg':'',time:items.length-index}]
 })
}
function subscribe(apply){
 // Don't reload shared feeds per click or send the visitor's own credentials.
 let epoch=0
 async function refresh(){
  const id=++epoch
  try{const next=releases(await activity('site-feed'));if(id===epoch)apply(next)}
  catch{if(id===epoch)apply([])}
 }
 refresh()
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh()})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
}
function syncRepos(change){
 activity('repository-feed').then(({dates,checked})=>{
  for(const item of publicProjects){
   const key=repositoryMap[item.name]
   if(!key||!checked.some(a=>key.toLowerCase().startsWith(a.toLowerCase()+'/')))continue
   delete item.pushed
   delete item.repo
   if(dates[key.toLowerCase()]){
    item.repo='https://github.com/'+key
    item.pushed=dates[key.toLowerCase()]
   }
  }
  change()
  const label=document.querySelector('#freshness')
  if(label)label.textContent=checked.length===2?'GitHub · Both accounts checked hourly. Push dates reflect repository activity.':'GitHub · Some dates are from the last build.'
 }).catch(()=>{})
}
if(location.pathname==='/writing')subscribe(rows=>{
 const target=document.querySelector('.publishedWriting')
 if(!target)return
 target.replaceChildren()
 for(const row of rows.filter(r=>r.article)){
  const a=document.createElement('a'),h=document.createElement('h2'),p=document.createElement('p')
  a.href='/updates/'+row.id;h.textContent=row.title;p.textContent=row.caption
  a.dataset.topic=row.project||'Essays'
  const copy=document.createElement('div')
  copy.append(h,p);a.append(copy);target.append(a)
 }
 const select=document.querySelector('.mast select')
 if(!select)return
 const buttons=document.querySelector('.topics')
 const counts=new Map()
 const all=document.querySelectorAll('.essays [data-topic]')
 for(const el of all)counts.set(el.dataset.topic,(counts.get(el.dataset.topic)||0)+1)
 for(const opt of [...select.options])if(opt.value&&!counts.has(opt.value))opt.remove()
 for(const topic of counts.keys())if(![...select.options].some(o=>o.value===topic))select.add(new Option(topic,topic))
 const selected=new URL(location.href).searchParams.get('topic')
 select.value=counts.has(selected)?selected:''
 buttons.replaceChildren()
 for(const opt of select.options){
  const b=document.createElement('button'),n=document.createElement('span')
  b.type='button';b.value=opt.value;b.textContent=opt.text
  n.textContent=opt.value?counts.get(opt.value):all.length
  b.append(n);b.setAttribute('aria-pressed',String(b.value===select.value));buttons.append(b)
 }
 select.onchange=()=>{target.hidden=![...target.children].some(el=>!select.value||el.dataset.topic===select.value)}
 select.dispatchEvent(new Event('change'))
})
;const publicProjects=[{"name": "VelDesk", "lane": "agent-workbenches", "status": "active", "lead": "Native-feeling desktop workbench for a terminal-first coding agent, with PTY health, sessions, permission state, and receipts surfaced in the UI.", "proof": "A CLI agent can remain the execution source of truth while the operator gets a calmer cockpit for setup, runtime state, and diagnostics.", "tags": ["Electron", "React", "TypeScript", "PTY", "local receipts"], "repo": "https://github.com/Vel-Labs/VelDesk", "pushed": "2026-10-20"}, {"name": "CareSight", "lane": "local-first-ai", "status": "hackathon", "lead": "Local-first caregiver awareness prototype for home observations, human review, journaling, and bounded handoff paths.", "proof": "Sensitive care events can be modeled as local, inspectable records before any external alert or handoff is approved.", "tags": ["Python", "MLX", "SQLite", "local vision", "human review"], "repo": "https://github.com/Vel-Labs/CareSight", "pushed": "2026-10-21"}, {"name": "yolo26-mlx-swift", "lane": "local-first-ai", "status": "prototype", "lead": "Swift port work around YOLO26 MLX for Apple-platform local vision experiments.", "proof": "Local model capability can move closer to the app runtime instead of being treated as a remote service by default.", "tags": ["Swift", "MLX", "local vision", "Apple platforms"], "repo": "https://github.com/Vel-Labs/yolo26-mlx-swift", "pushed": "2026-05-20"}, {"name": "vel-mcp", "lane": "mcp-tooling", "status": "active", "lead": "Modular MCP tooling scaffold for local or cloud-backed senses: vision/OCR/grounding, control, brain, speech, and privacy gateway layers.", "proof": "Agent tools can be split by trust boundary so each capability has its own permission surface, worker lifecycle, artifacts, and audit trail.", "tags": ["TypeScript", "MCP", "local workers", "vision evals", "audit logs"], "repo": "https://github.com/Vel-Labs/vel-mcp", "pushed": "2026-06-17"}, {"name": "ClearIntent", "lane": "authority-governance", "status": "hackathon", "lead": "Authority layer for autonomous agents that turns intents into scoped, signable, auditable actions on EVM chains.", "proof": "Agent execution can be wrapped in intent schemas, policy checks, identity, signing surfaces, provider evidence, and explicit gaps.", "tags": ["TypeScript", "EVM", "EIP-712", "ENS", "0G", "KeeperHub"], "repo": "https://github.com/Vel-Labs/ClearIntent", "pushed": "2026-10-20"}, {"name": "thc-methodology", "lane": "authority-governance", "status": "active", "lead": "Project-agnostic reliability methodology for surfacing hidden trust in software systems, docs, and agentic workflows.", "proof": "Truth, Hardening, and Clarity can become a reusable review language for source-of-truth boundaries, claims, and operator readiness.", "tags": ["docs", "templates", "scorecards", "local audit skills"], "repo": "https://github.com/Vel-Labs/thc-methodology", "pushed": "2026-11-17"}, {"name": "project-scaffold", "lane": "authority-governance", "status": "active", "lead": "Reusable governance scaffold for fast-moving open-source, hackathon, and AI-assisted projects.", "proof": "A repo can start with contracts, decisions, audits, quality gates, and agent instructions before implementation pressure blurs authority.", "tags": ["TypeScript", "contracts", "templates", "quality gates"], "repo": "https://github.com/Vel-Labs/project-scaffold", "pushed": "2026-10-22"}, {"name": "thc-leaderboard", "lane": "authority-governance", "status": "indexed", "lead": "The Vel-Labs reliability leaderboard on GitHub.", "proof": "", "tags": ["TypeScript"], "repo": "https://github.com/Vel-Labs/thc-leaderboard", "pushed": "2026-10-20"}, {"name": "Steve", "repo": "https://github.com/velcrafting/risqpost-steve", "pushed": "2026-12-08"}, {"name": "velGraphing", "repo": "https://github.com/Vel-Labs/velGraphing", "pushed": "2026-10-25"}, {"name": "GEO Lens", "repo": "https://github.com/Vel-Labs/GEOLens", "pushed": "2026-10-23"}, {"name": "GodotBuddy", "repo": "https://github.com/Vel-Labs/GodotBuddy", "pushed": "2026-10-20"}, {"name": "Daily Dash", "repo": "https://github.com/Vel-Labs/Devvit-Dash", "pushed": "2026-10-20"}];// Public project descriptions captured from /projects. Private drafts never enter this list.
const lanes={'studio':'Vel-Studio','challenge':'Challenges','agent-workbenches':'Agent workbenches','local-first-ai':'Local-first AI / ML','simulation-systems':'Simulation systems','mcp-tooling':'MCP / tooling','authority-governance':'Authority / governance','trading-control-planes':'Trading / control planes','research':'Research','updates':'Recent work'}
const states={active:'Active',prototype:'Prototype',hackathon:'Hackathon build',indexed:'From the indexes',showcase:'Showcase',approved:'Approved update',live:'Live',draft:'Draft','local-only':'Local-only'}
function workShelf(exhibition,all,feed,match,link,esc){
 const groups={eve0:'challenge',art2:'challenge',lab1:'local-first-ai',lab2:'mcp-tooling',lab0:'research',lab3:'research',dash0:'simulation-systems'}
 const demos={lab0:'velgraphing',lab1:'qwenannex',lab2:'assets/plugins/pip/play/',lab3:'geo-lens',art3:'start-the-day'}
 const extras={VelDesk:'desk',ClearIntent:'intent','yolo26-mlx-swift':'swift','thc-methodology':'thc','project-scaffold':'scaffold'}
 const items=exhibition.map(([id,name,caption,pic])=>({
  id,name,caption,pic,lead:all[id].lead,lane:groups[id]||'studio',status:'showcase',
  url:'/cinema#inside-'+id, demo:demos[id]
 }))
 for(const row of publicProjects){
  const present=items.find(i=>i.name===row.name)
  if(present)Object.assign(present,row)
  else if(row.lane)items.push({...row,id:extras[row.name],url:null})
 }
 for(const r of [...feed.visible,...feed.projectVideos].sort((a,b)=>b.time-a.time)){
  if(r.article)continue
  const item=items.find(i=>(i.id&&match(r,i.id))||i.name.toLowerCase()===r.project?.trim().toLowerCase())
  const url='/updates#'+r.id
  const preview=r.placement==='hover'?releaseMedia(r.id):null
  if(item){
   item.latest??=url
   item.preview??=preview
   continue
  }
  items.push({name:r.project||r.title,caption:r.title,lead:r.caption,url,preview,status:'approved',lane:'updates'})
 }
 const options=(choices,key)=>Object.entries(choices).map(([k,v])=>'<option value="'+k+'">'+v+' ('+items.filter(i=>i[key]===k).length+')</option>').join('')
 return '<section class="shelf projectShelf"><aside><small>Vel-Labs　/　Vel-Studio</small><h1>Project index</h1>'+
 '<form id="browse"><label>Search<input id="projectQuery" type="search" name="q" placeholder="Try Swift, film or CareSight"></label>'+
 '<label>Lane<select name="lane"><option value="">All lanes</option>'+options(lanes,'lane')+'</select></label>'+
 '<label>Status<select name="status"><option value="">All statuses</option>'+options(states,'status')+'</select></label>'+
 '<label class="repoOnly"><input type="checkbox" name="code" value="1"> Has a GitHub repository</label>'+
 '<div><output aria-live="polite"></output><button type="button">Clear filters</button></div></form>'+
 '<p id="freshness">GitHub · Showing the last build until both accounts are checked.</p>'+
 link('/cinema','Rooftop Cinema →')+'　'+link('/classic/projects'+location.search,'Live repository index ↗')+'　'+link('/links','All links →')+'</aside><section class="shelfGrid" tabindex="0" aria-label="Project results">'+items.map(i=>
 '<div class="workCard" '+previewAttr(i.pic,i.preview)+' data-code="'+(i.repo?'1':'0')+'" data-lane="'+i.lane+'" data-status="'+i.status+'">'+
 (i.pic?link(i.url,'<img loading="lazy" src="/media/'+i.pic+'" alt="'+esc(i.name)+'">'):i.preview?link(i.latest||i.url,'<video muted playsinline class="clipPoster" preload="metadata" aria-label="'+esc(i.name)+'" src="'+i.preview+'#t=0.1"></video>'):'')+
 '<small>'+lanes[i.lane]+'　/　'+states[i.status]+'</small><h2>'+esc(i.name)+'</h2>'+
 (i.caption?'<b>'+esc(i.caption)+'</b>':'')+'<p>'+esc(i.lead||'')+'</p>'+
 (i.proof?'<details><summary>What it demonstrates</summary><p>'+esc(i.proof)+'</p></details>':'')+
 (i.pushed?'<small>Last push · '+esc(i.pushed)+'　/　'+esc(i.repo.split('/')[3])+'</small>':'')+
 (i.tags?'<small>'+i.tags.map(esc).join(' · ')+'</small>':'')+
 '<div>'+(i.url?link(i.url,i.status==='approved'?'Read update →':'Inside the project →'):'')+
 (i.latest?link(i.latest,'Latest update →'):'')+(i.repo?link(i.repo,'GitHub ↗'):'')+
 (i.demo?link('https://portfolio.velcrafting.com/'+i.demo,'Live project ↗'):'')+'</div></div>').join('')+
 '<p class="empty" hidden>No matches. Try a different search or clear the filters.</p></section></section>'
}
function bindShelf(main){
 const form=main.querySelector('#browse'), fields=form.elements
 const params=new URLSearchParams(location.search)
 for(const k of ['lane','status','q'])fields[k].value=params.get(k)||''
 fields.code.checked=params.get('code')==='1'
 function apply(){
  for(const key of ['lane','status']){
   for(const option of fields[key].options){
    if(!option.value)continue
    const n=main.querySelectorAll('.workCard[data-'+key+'="'+option.value+'"]').length
    option.textContent=(key==='lane'?lanes:states)[option.value]+' ('+n+')'
    option.hidden=!n&&!option.selected
   }
  }
  const url=new URL(location.href)
  for(const k of ['lane','status','q']){
   if(fields[k].value)url.searchParams.set(k,fields[k].value)
   else url.searchParams.delete(k)
  }
  if(fields.code.checked)url.searchParams.set('code','1')
  else url.searchParams.delete('code')
  history.replaceState(null,'',url)
  const terms=fields.q.value.toLowerCase().trim().split(/\s+/)
  const cards=main.querySelectorAll('.workCard')
  let count=0
  for(const c of cards){
   c.hidden=(fields.code.checked&&c.dataset.code!=='1')||['lane','status'].some(k=>fields[k].value&&fields[k].value!==c.dataset[k])||!terms.every(t=>c.textContent.toLowerCase().includes(t))
   if(!c.hidden)count++
  }
  form.querySelector('output').textContent=count+' of '+cards.length+' projects'
  main.querySelector('.empty').hidden=!!count
 }
 const resetResults=()=>{main.scrollTop=0;main.querySelector('.shelfGrid').scrollTop=0}
 form.oninput=e=>{stopPreview();apply();if(e.isTrusted)resetResults()}
 form.onsubmit=e=>{e.preventDefault();apply()}
 form.querySelector('button').onclick=()=>{form.reset();apply();resetResults();fields.q.focus()}
 apply()
}
function profileLinks(link){
 const live='https://www.velcrafting.com'
 const groups=[
 ['Meet Steven',[['/','Home'],['/experience','Career'],['/resume','Résumé'],['/Steven_Pajewski_Resume.pdf','Download PDF'],['/connect','Contact Steven'],['/steven-pajewski.vcf','Save contact'],[live+'/about','About ↗']]],
 ['Explore my work',[['/projects','Project index'],['/cinema','Rooftop Cinema'],['/updates','Recent work'],['/research','Research'],['/writing','Writing'],[live+'/issues','Issues ↗']]],
 ['More from Velcrafting',[['/blog','Blog'],['/newsletter#connect-join','Newsletter'],['/gallery','Portfolio gallery'],['/operations','Operations'],['/operations/privacy','Privacy'],['/classic','Original site'],['/classic/projects','Original projects'],['/classic/resume','Original résumé'],['/Steven_Pajewski_Previous.pdf','Previous résumé PDF']]],
 ['Code',[['/projects?code=1','Browse repositories'],['https://github.com/velcrafting','velcrafting ↗'],['https://github.com/Vel-Labs','Vel-Labs ↗']]],
 ['Tools and experiments',[['/tools','Tools'],[live+'/tools/qr-lab','QR Lab ↗'],['/arcade','Arcade'],[live+'/art','Art ↗'],['/classic/links','All destinations →']]]
 ]
 return '<section class="shelf"><aside><img class="hello" src="/media/portrait.webp" alt="Steven Pajewski"><small>Velcrafting　/　Links</small><h1>Steven Pajewski</h1><p>You can call me Vel. I build tools, make films and help teams explain how things work.</p><button id="shareLinks">Share public links ↗</button></aside><div class="linkGroups">'+groups.map(([h,rows])=>'<section><h2>'+h+'</h2>'+rows.map(([url,title])=>link(url,title)).join('')+'</section>').join('')+'</div></section>'
}
document.addEventListener('click',async e=>{
 if(e.target.id!=='shareLinks')return
 const url='https://www.velcrafting.com/links'
 if(navigator.share)try{await navigator.share({url,title:'Steven Pajewski'});return}catch(err){if(err.name==='AbortError')return}
 window.prompt('Copy public links page',url)
})
function playShelf(path,link){
 const game=path==='/arcade', live='https://www.velcrafting.com', lab='https://portfolio.velcrafting.com/'
 const rows=game?[
  ['Catch the blocks','Drag the paddle or use the arrow keys. Three misses end a run.','/arcade/reference-game.html','Play here'],
  ['Start the Day','Explore the project and try the live version.',lab+'start-the-day','Open live ↗'],
  ['Bouncing Universe','Open the interactive experiment in a new tab.',lab+'bouncing-universe','Open live ↗']
 ]:[
  ['QR Lab','Create a QR code on the live site.',live+'/tools/qr-lab','Launch QR Lab ↗'],
  ['Storyboard Studio','Plan a sequence of shots.',lab+'storyboard-studio/','Open studio ↗'],
  ['GodotBuddy','Try the plugin demo.',lab+'assets/plugins/pip/play/','Run demo ↗'],
  ['Skills','Browse the reusable workflows behind my projects.',lab+'skills','Browse skills ↗']
 ]
 document.title=(game?'Arcade':'Tools')+' · Velcrafting'
 return '<section class="shelf"><aside><small>Vel-Labs　/　Interactive</small><h1>'+(game?'Arcade':'Tools')+'</h1>'+link('/projects','Project index →')+'　'+link(game?'/tools':'/arcade',game?'Tools →':'Arcade →')+'<p>↗ opens the live site in a new tab.</p>'+link(live+path,'Full live catalog ↗')+'</aside><div class="linkGroups">'+rows.map(([title,body,url,label])=>'<section><h2>'+title+'</h2><p>'+body+'</p>'+link(url,label)+'</section>').join('')+'</div></section>'
}
const paths={
 start:['What brings you here?',['Hiring for a role','hire'],['I have a project','build'],['Just exploring','see'],['Community','meet']],
 hire:['Which part of my work would help you decide?',['Career timeline','/experience'],['Résumé and PDF','/resume'],['Technical delivery','tech'],['Strategic communications','comms'],['AI implementation','ai'],['Share a role','/connect']],
 build:['Where is your team stuck?',['Building a tool','tech'],['Explaining a change','comms'],['Putting AI to work','ai'],['Outline a project','/connect'],['Book a Google Meet ↗','https://calendar.google.com/calendar/appointments/schedules/AcZssZ3tGXZJoki5NJXdULcgXgWq9TNTE8ruD5w7X6iOToddzt8dBIVNOc4cYwDvmFw1pAvbSk_UqPkh']],
 tech:['See what I built and how it works.',['Source repositories','/projects?code=1'],['Engineering experience','/experience'],['Discuss a project','/connect']],
 comms:['See how I explain technical decisions.',['Communications essays','/writing?topic=Communications'],['Career stories','/experience'],['Contact Steven','/connect']],
 ai:['Start with a working example.',['CareSight','/cinema#inside-care0'],['Local AI projects','/projects?lane=local-first-ai'],['Research notes','/research'],['Talk through your workflow','/connect']],
 see:['Pick something to explore.',['Rooftop Cinema','/cinema'],['Project index','/projects'],['Writing','/writing'],['Tools','/tools'],['Arcade','/arcade']],
 meet:['Find me online or start a conversation.',['Links and profiles','/links'],['Contact Steven','/connect'],['Vel-Labs on GitHub ↗','https://github.com/Vel-Labs']]
}
try{const mode=localStorage.getItem('cutTheme');if(['light','dark'].includes(mode))document.documentElement.dataset.theme=mode}catch{}
function mountGuide(){
 const bar=document.querySelector('header')
 const open=document.createElement('button')
 open.className='openGuide';open.textContent='Guide';open.setAttribute('aria-haspopup','dialog')
 bar.lastElementChild.before(open)
 let box=document.getElementById('siteGuide')
 if(!box){
  box=document.createElement('dialog');box.id='siteGuide';box.setAttribute('aria-labelledby','guideTitle')
  document.body.append(box)
 }
 function show(step){
  const [title,...choices]=paths[step]
  box.innerHTML='<div><small>Velcrafting　/　Guide</small><button aria-label="Close guide">Close ×</button></div><h2 tabindex="-1" id="guideTitle"></h2>'
  box.querySelector('button').onclick=()=>box.close()
  box.querySelector('h2').textContent=title
  if(step!=='start')choices.push(['← Start over','start'])
  for(const [label,target] of choices){
   const branch=Object.hasOwn(paths,target)
   const el=document.createElement(branch?'button':'a')
   el.textContent=label
   if(branch)el.onclick=()=>show(target)
   else{el.href=siteHref(target);el.onclick=()=>box.close();if(target.startsWith('https:')){el.target='_blank';el.rel='noopener'}}
   box.append(el)
  }
  const select=document.createElement('select');select.setAttribute('aria-label','Theme')
  for(const [key,name] of [['','Page default'],['light','Light'],['dark','Dark']])select.add(new Option(name,key))
  select.value=document.documentElement.dataset.theme||''
  select.onchange=()=>{document.documentElement.dataset.theme=select.value;try{localStorage.setItem('cutTheme',select.value)}catch{}}
  const label=document.createElement('label');label.append('Theme ',select);box.append(label)
  if(!box.open)box.showModal()
  box.querySelector('h2').focus()
 }
 open.onclick=()=>show('start')
}
;// Use the existing topic options so new Story Desk categories appear automatically.
const filter=document.querySelector('.mast select')
if(filter){
 const group=document.createElement('div')
 group.className='topics'
 group.setAttribute('role','group')
 group.setAttribute('aria-label','Filter essays by topic')
 const cards=[...document.querySelectorAll('[data-topic]')]
 for(const option of filter.options){
  const button=document.createElement('button')
  button.type='button'
  button.value=option.value
  button.textContent=option.text
  const count=document.createElement('span')
  count.textContent=cards.filter(c=>!option.value||c.dataset.topic===option.value).length
  button.append(count)
  group.append(button)
 }
 filter.after(group)
 filter.hidden=true
 function applyTopic(){
  const value=new URL(location.href).searchParams.get('topic')||''
  filter.value=value
  filter.dispatchEvent(new Event('change'))
  for(const b of group.children)b.setAttribute('aria-pressed',b.value===filter.value)
 }
 group.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  const url=new URL(location.href)
  if(b.value)url.searchParams.set('topic',b.value)
  else url.searchParams.delete('topic')
  history.pushState(null,'',url)
  applyTopic()
  document.querySelector('main').scrollTop=0
 }
 window.addEventListener('pageshow',applyTopic)
 window.addEventListener('popstate',applyTopic)
}
let scene=0,shownFeature=null
function theCut(feed,esc,link){
 const latest=feed.featured[0]
 const scenes=[
  ['Steven','portrait.webp','Steven Pajewski  /  Velcrafting','I build tools.<br> <em>I tell stories.</em>','At Ledger, I turned recurring questions into a searchable FAQ. In my studio, I turned a Slack agent into a short film.','Explore my career','/experience'],
  ['Client work','role0.webp','Velcrafting LLC  /  Ledger','One question.<br> <em>One clear answer.</em>','When the same questions kept coming up, I built a place where people could find the answers our team had already checked.','Behind the FAQ','/experience#ledger1'],
  ['Vel-Labs','graph.webp','Vel-Labs  /  velGraphing','Show me<br> <em>the source.</em>','When an AI explains a codebase, I want to trace its answer back to the code. That’s the question behind velGraphing.','Explore the project','/cinema#inside-lab0'],
  ['Vel-Studio','roof.webp','Vel-Studio  /  AFTERHOURS','Watch the<br> <em>room react.</em>','A dancer hits a beat. Who moves first in the crowd? In AFTERHOURS, I’m testing how a room full of small reactions can tell a story without dialogue.','Inside AFTERHOURS','/cinema#inside-after'],
  ['Presents','steve.webp','Velcrafting Presents  /  eve Builder Challenge','Meet <em>Steve.</em>','I built a Slack agent to help a team decide when to respond. Then I gave him an office, a Christmas sweater and a mockumentary.','Watch the film','/cinema#eve0']
 ]
 const pick=feed.projectVideos.find(r=>r.placement==='spotlight')
 if(pick)scenes.push(['Featured',null,'Featured  /  '+esc(pick.project),esc(pick.title),esc(pick.caption),'Watch video','/updates#'+pick.id])
 if(pick&&shownFeature!==pick.id){scene=5;shownFeature=pick.id} if(scene>=scenes.length)scene=0
 const [label,file,credit,title,lead,action,url]=scenes[scene]
 const featured=label==='Featured'
 const studio=label==='Vel-Studio'||featured
 const hero=featured?'<video muted playsinline loop preload="metadata" src="'+releaseMedia(pick.id)+'#t=0.1" aria-label="'+title+'"></video>':studio?'<video muted playsinline loop preload="none" poster="/media/roof.webp" src="/media/after.mp4" aria-label="AFTERHOURS terrace movement study"></video>':'<img fetchpriority="high" alt="" src="/media/'+file+'">'
 return '<section class="cut s'+scene+'" aria-label="Selected work"><div class="still">'+hero+'</div>'+
 (studio?'<button class="filmToggle">Play clip</button>':'')+
 '<div class="synopsis" aria-live="polite"><small>'+credit+'</small><h1>'+title+'</h1><p>'+lead+'</p><div>'+link(url,action+' ↗','door')+link('/connect','Full-time or consulting','hire')+'</div></div>'+
 '<div class="deck"><div class="rubric"><a href="/projects">Project index →</a>'+
 (pick?'<button class="featureJump" data-scene="5">Featured · '+esc(pick.title)+' ↗</button>':latest?link(latest.article?'/writing/'+latest.id:'/updates#'+latest.id,'Latest · '+esc(latest.title)+' ↗'):'')+'</div>'+
 '<div class="cutFrames'+(pick?' withFeature':'')+'">'+scenes.map(([name,pic],i)=>'<button '+(i===scene?'':previewAttr(pic))+' data-scene="'+i+'" aria-pressed="'+(i===scene)+'">'+(pic?'<img src="/media/'+pic+'" alt="">':pick.renditions?'<img alt="" src="/clip/'+pick.id+'.poster.jpg">':'<video muted playsinline preload="metadata" aria-hidden="true" src="'+releaseMedia(pick.id)+'#t=0.1"></video>')+'<span>'+name+'</span></button>').join('')+'</div></div></section>'
}
function chooseScene(i){
 const buttons=document.querySelectorAll('.cutFrames button')
 if(!buttons.length)return
 const next=(i+buttons.length)%buttons.length
 if(next===scene)return
 scene=next
 const focus=document.activeElement?.matches('[data-scene]')
 document.dispatchEvent(new Event('cut-change'))
 if(focus)document.querySelector('.cutFrames [data-scene="'+scene+'"]').focus({preventScroll:true})
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-scene]')
 if(b)chooseScene(Number(b.dataset.scene))
})
document.addEventListener('keydown',e=>{
 if(!e.target.closest('.cutFrames'))return
 if(['ArrowRight','ArrowLeft'].includes(e.key))chooseScene(scene+(e.key==='ArrowRight'?1:-1))
})
let start
document.addEventListener('touchstart',e=>{start=e.target.closest('.cut')&&e.touches.length===1?e.touches[0]:null},{passive:true})
document.addEventListener('touchend',e=>{
 if(!start)return
 const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
 start=null
 if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5)chooseScene(scene+(dx<0?1:-1))
},{passive:true})

function cutContact(){
 return `<section class="slate">
 <div class="introCard"><div class="contactHeading"><img class="hello" src="/media/portrait.webp" alt="Steven Pajewski"><div><small>Steven Pajewski　/　Velcrafting</small>
 <h1>What can we <br><em>make together?</em></h1></div></div>
 <p>I'm based near The Woodlands, Texas. Tell me what you’re working on, or pick a time and we can talk it through.</p>
 <div class="contactActions"><button class="door" data-intent="General">Contact Steven ↗</button><a href="https://calendar.google.com/calendar/appointments/schedules/AcZssZ3tGXZJoki5NJXdULcgXgWq9TNTE8ruD5w7X6iOToddzt8dBIVNOc4cYwDvmFw1pAvbSk_UqPkh" target="_blank" rel="noopener">Book a Google Meet ↗</a></div>
 <a class="email" href="mailto:steven@velcrafting.com">steven@velcrafting.com</a>
 <nav class="contactLinks" aria-label="Contact resources">
 <div><small>Keep</small><a href="/steven-pajewski.vcf">Save contact ↓</a><button id="sharePublic">Share contact ↗</button><a href="/Steven_Pajewski_Resume.pdf">Résumé PDF ↓</a></div>
 <div><small>Explore</small><a href="https://portfolio.velcrafting.com/">Portfolio</a><a href="/writing">Writing</a><a href="/newsletter#connect-join">Newsletter ↗</a><a href="/links">All links →</a></div>
 </nav>
 </div>
 <div class="channels">
 <div><small>01　/　Full-time</small><h2>Joining your team</h2><p>Looking for someone who can translate between engineering, communications and leadership? Send me the role and the problem you’d like me to own.</p><button data-intent="Full-time role">Share a role →</button></div>
 <div><small>02　/　Consulting</small><h2>Working on a project</h2><p>Show me where your team gets stuck. We can start with a communications challenge, an AI workflow or a tool you need built.</p><button data-intent="Consulting">Outline a project →</button></div>
 <div class="assistant"><small>03　/　By phone</small><h2>Prefer a call?</h2><p>Send me a time that works for you and a little about what you’d like to discuss. I’ll confirm by email.</p><div class="pair"><button data-intent="Callback">Request a callback →</button></div></div>
 </div>
 <dialog id="note"><form method="dialog">
 <div><small>To Steven Pajewski</small><button type="button" aria-label="Close" id="closeNote">×</button></div>
 <h2>Contact Steven</h2>
 <section id="inquiry">
 <label>What’s this about?<select name="kind"><option>General</option><option>Full-time role</option><option>Consulting</option><option>Callback</option></select></label>
 <label>Your name<input name="sender" required maxlength="90" autocomplete="name"></label>
 <fieldset id="number" disabled hidden>
 <legend>Request a call with Steven</legend>
 <p>Your email app will open with a draft for Steven. No time is reserved and no call is triggered.</p>
 <label>Phone with country code<input name="phone" type="tel" autocomplete="tel" maxlength="40" required></label>
 <label>Preferred date<input name="day" type="date" required></label>
 <label>Preferred time<input name="hour" type="time" required></label>
 <label>Time zone<input name="zone" required maxlength="60"></label>
 <label class="optin"><input name="consent" type="checkbox" required> I’m requesting a call about this inquiry.</label>
 </fieldset>
 <label><span id="prompt">Message</span><textarea name="message" rows="4" maxlength="850" required></textarea></label>
 </section>
 <section id="recap" hidden><p id="brief"></p><button type="button" id="adjust">← Edit request</button></section>
 <p id="delivery">Opens a draft in your email app. Review it there and press Send. This page doesn’t store your message or place a call.</p>
 <button class="door">Open email draft ↗</button>
 <a href="mailto:steven@velcrafting.com">steven@velcrafting.com</a>
 </form></dialog>
 </section>`
}
document.addEventListener('click',async e=>{
 const dialog=document.querySelector('#note')
 if(!dialog)return
 const b=e.target.closest('[data-intent]')
 if(b){
  const form=dialog.querySelector('form'), fields=form.elements
  fields.kind.value=b.dataset.intent
  const intake=dialog.querySelector('#inquiry'), recap=dialog.querySelector('#recap'), submit=dialog.querySelector('.door')
  function review(active){
   intake.hidden=active
   recap.hidden=!active
   const call=fields.kind.value==='Callback'
   dialog.querySelector('#delivery').hidden=call&&!active
   submit.textContent=call&&!active?'Review callback request →':'Open email draft ↗'
   dialog.querySelector('h2').textContent=active?'Check your request':call?'Plan a callback':'Contact Steven'
   dialog.scrollTop=0
  }
  dialog.querySelector('#adjust').onclick=()=>review(false)
  function sync(){
   const call=fields.kind.value==='Callback'
   dialog.querySelector('#number').disabled=!call
   const now=new Date()
   fields.day.min=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
   if(!fields.zone.value)fields.zone.value=Intl.DateTimeFormat().resolvedOptions().timeZone||''
   review(false)
   dialog.querySelector('#number').hidden=!call
   dialog.querySelector('#prompt').textContent=({'Callback':'What does your team need help with?','Consulting':'Project, goal and timing','Full-time role':'Company, role and job link'})[fields.kind.value]||'Message'
  }
  fields.kind.onchange=sync
  sync()
  form.oninput=ev=>{ev.target.setCustomValidity('');fields.hour.setCustomValidity('')}
  form.onsubmit=event=>{
   event.preventDefault()
   const {kind,sender,message,phone}=fields
   const call=kind.value==='Callback'
   for(const f of call?[sender,phone,fields.zone,message]:[sender,message]){
    if(!f.value.trim()||(f===phone&&(!/^[+]?[0-9() .-]+$/.test(f.value.trim())||f.value.replace(/\D/g,'').length<7))){
     f.setCustomValidity(f===phone?'Enter a phone number.':'Please fill this in.')
     f.reportValidity()
     return
    }
   }
   const when=fields.day.value+'T'+fields.hour.value
   if(call&&fields.zone.value===Intl.DateTimeFormat().resolvedOptions().timeZone&&new Date(when)<=new Date()){
    fields.hour.setCustomValidity('Choose a future time.')
    fields.hour.reportValidity()
    return
   }
   const body=[sender.value.trim(),...(call?['I request a call with Steven.', 'Callback number: '+phone.value.trim(),'Preferred time: '+when.replace('T',' ')+' ('+fields.zone.value.trim()+'). Please confirm by email.']:[]),message.value.trim()].join('\n\n')
   if(call&&recap.hidden){
    dialog.querySelector('#brief').textContent=body
    review(true)
    return
   }
   dispatchEvent(new Event("vel-contact-draft"))
   location.href='mailto:steven@velcrafting.com?subject='+encodeURIComponent(kind.value+' inquiry')+'&body='+encodeURIComponent(body)
  }
  dialog.showModal()
 }
 
 if(e.target.id==='closeNote')dialog.close()
 if(e.target.id==='sharePublic'){
  const url='https://www.velcrafting.com/connect'
  if(navigator.share){try{await navigator.share({title:'Steven Pajewski',url});return}catch(err){if(err.name==='AbortError')return}}
  window.prompt('Copy Steven’s public contact link',url)
 }
})

function cutArt(poster,exhibition,notes){
 poster[0]='ledger'
 poster[1]='practice'
 const covers={eve0:'filmstill',art2:'babel',lab1:'qwenfull',lab2:'pipfull',art1:'vale',lab3:'geofull',art3:'filmfull',dash0:'dashfull'}
 const research={ledger3:'governance',lab1:'labframe',eve2:'studioframe',writing0:'workflow',writing1:'auditgeo',writing2:'commentary'}
 for(const row of exhibition)if(covers[row[0]])row[3]=covers[row[0]]+'.webp'
 for(const row of notes)if(research[row[0]])row[3]=research[row[0]]+'.webp'
}

function contactLinks(){
 const items=[
 ['GitHub','https://github.com/velcrafting/','M8 21v-3c-4 1-4-2-6-2m14 5v-4c0-1-.3-2-1-2 4-.6 6-2.5 6-6 0-1.4-.5-2.6-1.5-3.5.3-1 .3-2.2-.1-3.5-1.5 0-3 .7-4 1.5a14 14 0 0 0-6.8 0C7.5 2.7 6 2 4.6 2c-.5 1.3-.5 2.5-.1 3.5C3.5 6.4 3 7.6 3 9c0 3.5 2 5.4 6 6-.7.5-1 1.5-1 2'],
 ['LinkedIn','https://linkedin.com/in/spajewski','M3 9h3v12H3zM3 4a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0M10 21V9h3v2c2-4 8-3 8 2v8h-3v-7c0-3-5-3-5 0v7z'],
 ['Email Steven','mailto:steven@velcrafting.com','M2 5h20v14H2zM2 6l10 7 10-7'],
 ['Résumé','/resume','M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h6'],
 ['X','https://x.com/Velcrafting','M3 3h5l13 18h-5zM20 3l-6.8 7.5M3 21l7.7-8.4']
 ]
 return '<a class="client-login" href="https://client.velcrafting.com/">Client login</a><div class="socials" role="group" aria-label="Find Steven">'+items.map(([label,url,d])=>'<a href="'+siteHref(url)+'" aria-label="'+label+'" title="'+label+'"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><path d="'+d+'"/></svg></a>').join('')+'</div>'
}

function afterFilm(reel=false){
 const playback=reel?'preload="none" data-src':'preload="metadata" src'
 return '<video controls playsinline muted loop poster="/media/roof.webp" aria-label="AFTERHOURS · Happy Wan terrace study" '+playback+'="/media/after.mp4"></video>'
}
const hoverFilms=matchMedia('(min-width:761px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
function mountStudioFilm(root){
 const video=root.querySelector('.still video')
 if(!video)return
 const toggle=root.querySelector('.filmToggle')
 const play=()=>video.play().catch(()=>{})
 toggle.onclick=()=>video.paused?play():video.pause()
 video.onplaying=()=>toggle.textContent='Pause clip'
 video.onpause=()=>toggle.textContent='Play clip'
 if(hoverFilms.matches)play()
}
function previewAttr(pic,clip){
 const film=pic==='roof.webp'?'after':pic==='filmstill.webp'||pic==='steve.webp'?'steve':''
 const src=clip||(film?'/media/'+film+'-preview.mp4':'')
 return src?'data-preview="'+src+'"':''
}
let activeCard,previewTimer,previewVideo
function stopPreview(){
 clearTimeout(previewTimer)
 if(previewVideo){
  previewVideo.pause()
  previewVideo.removeAttribute('src')
  previewVideo.load()
  previewVideo.remove()
 }
 activeCard=previewVideo=null
}
document.addEventListener('pointerover',e=>{
 if(!hoverFilms.matches||e.pointerType==='touch')return
 const card=e.target.closest('[data-preview]')
 if(!card||card===activeCard)return
 const frame=card.querySelector('img,.clipPoster')?.parentElement
 if(!frame)return
 stopPreview()
 activeCard=card
 previewTimer=setTimeout(()=>{
  if(!card.isConnected||!card.matches(':hover'))return stopPreview()
  const v=previewVideo=document.createElement('video')
  v.className='hoverFilm'
  v.setAttribute('aria-hidden','true')
  v.muted=v.playsInline=v.loop=true
  v.onplaying=()=>v.classList.add('playing')
  v.ontimeupdate=()=>{if(v.currentTime>=5)v.currentTime=0}
  v.src=card.dataset.preview
  frame.append(v)
  v.play().catch(()=>{if(previewVideo===v)stopPreview()})
 },180)
})
document.addEventListener('pointerout',e=>{
 if(activeCard&&!activeCard.contains(e.relatedTarget))stopPreview()
})
hoverFilms.addEventListener('change',stopPreview)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPreview()})

;(()=>{
const resume='/resume'
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const link=(url,label,cls='')=>'<a class="'+cls+'" href="'+esc(siteHref(url))+'"'+(url.startsWith('https:')?' target="_blank" rel="noopener"':'')+'>'+label+'</a>'
const img=(file,alt='')=>'<img src="/media/'+file+'" alt="'+esc(alt)+'">'
function siteNavigation(path,show){
 if(/^\/(writing|blog)(\/|$)/.test(path))path='/writing'
 document.querySelector('header').innerHTML=link('/',img('vel.webp')+(show?'Velcrafting Presents':'Velcrafting'),'logo')+
 '<nav>'+[['/','Home'],['/experience','Career'],['/research','Research'],['/writing','Writing'],['/cinema','Portfolio']].map(([p,l])=>link(p,l,p===(show?'/cinema':path)?'on':'')).join('')+'</nav>'+link('/connect','Let’s talk ↗')
 if(window.mountGuide)mountGuide()
 document.querySelector('footer').innerHTML=link(window.contactLinks?'/links':'/','Steven<span class="surname"> Pajewski</span>','signature')+(window.contactLinks?window.contactLinks()+(path===resume?link('/experience','Career stories →'):''):(path===resume?link('/experience','Career stories →'):link(resume,'Résumé →')))
}
if(document.body.matches('.ce,.cv,.writing')){
 siteNavigation(location.pathname,false)
 const filter=document.querySelector('.mast select')
 if(filter){
  const apply=()=>document.querySelectorAll('[data-topic]').forEach(el=>{el.hidden=!!filter.value&&filter.value!==el.dataset.topic})
  filter.addEventListener('change',apply)
  window.addEventListener('pageshow',apply)
 }
 return
}
const {data,all,jobs,years,titles,stages,repo,take,contact}=library
const feed=portfolioUpdates(()=>''), main=document.querySelector('main')
const text=t=>t?'<p>'+esc(t)+'</p>':''
const actions=(...links)=>'<div class="actions">'+links.join('')+'</div>'
const source=r=>[r.ref,r.extra].filter(Boolean).map(([url,label])=>url.startsWith('https://www.velcrafting.com/blog/')?link(new URL(url).pathname.replace('/blog/','/writing/'),'Read the essay →'):link(url,label+' ↗')).join('')
const poster=['role0','bench','role5','role2','role3','role4']
const exhibition=[
 ['after','AFTERHOURS','Dance film · In development','roof.webp'],
 ['eve0','Steve','Slack agent × Short film','steve.webp'],
 ['art2','Knitted World','Higgsfield · Five entries','lend.webp'],
 ['lab1','QwenAnnex','Model research','qwen.jpeg'],
 ['lab2','GodotBuddy','Game development','pip.jpeg'],
 ['art1','Vale','AI Greenroom · Character creation','valeweb.webp'],
 ['care0','CareSight','Local AI · Caregiver tools','care.svg'],
 ['lab3','GEO Lens','AI discovery','geo.jpeg'],
 ['lab0','velGraphing','Code research','graph.webp'],
 ['art0','Crimson Odyssey','Manga','role1.webp'],
 ['art3','Start the Day','Film','film.jpeg'],
 ['dash0','Daily Dash','Community game','dash.webp']
]
const notes=[
 ['ledger3','When the brief expires','AI governance','role0.webp','/experience#ledger3','Ledger'],
 ['lab1','What the model saw','Model evaluation','qwen.jpeg','/cinema#lab1','QwenAnnex'],
 ['eve2','Directing with what I had','Production','set.webp','/cinema#eve0','Steve'],
 ['writing0','A useful handoff','Engineering operations','graph.webp','/experience#nutel1','NUTEL'],
 ['writing1','How AI finds an answer','Discovery','geo.jpeg','/cinema#lab3','GEO Lens'],
 ['writing2','When stories spread','Communications','slack.webp','/experience#ledger5','Launch workshops']
]
if(window.cutArt)window.cutArt(poster,exhibition,notes)
const match=(r,id)=>{
 const key=feed.project(r)
 if(id==='eve0')return ['steve','shoot','presents'].includes(key)
 if(id==='care0')return ['carefilm','care0'].includes(key)
 if(id==='lab1'&&r.project?.toLowerCase()==='qwenannex')return true
 if(id==='art1')return key==='art1'||isVale(r)
 return !!key&&(key===id||all[key]?.group===id)
}
const updates=rows=>rows.length?'<section class="updates"><small>Latest updates</small>'+rows.map(r=>link(r.article?'/writing/'+r.id:'/updates#'+r.id,(isCinema&&r.ext==='mp4'?'':feed.media(r))+'<span><strong>'+esc(r.title)+'</strong>'+esc(r.caption)+'</span> →')).join('')+'</section>':''
const projectRows=()=>[...feed.visible,...(window.theCut?feed.projectVideos:[])].sort((a,b)=>b.time-a.time)
function hoverFor(id){
 const clip=feed.projectVideos.find(r=>r.placement==='hover'&&match(r,id))
 return clip&&releaseMedia(clip.id)
}
const context=id=>updates(projectRows().filter(r=>r.placement!=='hover'&&match(r,id)&&(!jobs.includes(id)||!r.placement||r.ext==='mp4')))
function home(){
 if(window.theCut)return window.theCut(feed,esc,link)
 const feature=feed.featured[0]
 return '<div class="home"><div class="intro"><div><small>Steven Pajewski　/　Open Studio</small><h1>I build tools and tell <em>their stories.</em></h1></div><p>At Ledger, I turned recurring questions into a searchable FAQ. In my studio, I turned a Slack agent into a short film. Come see how I work.</p></div>'+
 '<div class="rooms"><img src="/media/studio.jpeg" width="1536" height="600" fetchpriority="high" alt="Open studio with a communications table, engineering bench and film set">'+
 [['/experience#ledger1','Communications'],['/research#lab1','AI & engineering'],['/cinema','Creative studio']].map(([url,t])=>link(url,'<span>'+t+'</span>')).join('')+'</div>'+
 '<div class="bridge">'+link('/experience','Explore my career →','pill')+link('/writing/systems/what-a-workflow-handoff-should-record','<span><small>Essay</small>What a handoff should record →</span>','homeEssay')+
 (feature?link(feature.article?'/writing/'+feature.id:'/updates#'+feature.id,feed.media(feature)+'<span><small>Featured</small>'+esc(feature.title)+' ↗</span>'):link('/cinema#eve0',img('steve.webp')+'From Slack agent to short film ↗'))+'</div></div>'
}
const milestones=job=>feed.timeline.filter(r=>({Ledger:'ledger',Velcrafting:'vel',NUTEL:'nutel',Maroone:'auto',Comcast:'comcast',Chase:'bank'})[r.role]===job)
 .map(r=>'<section><small>'+esc(r.project)+' · Career milestone</small>'+text(r.caption)+'</section>').join('')
function career(key){
 const id=jobs.some(j=>j===all[key]?.group)?key:'ledger1', row=all[id], job=row.group, i=jobs.indexOf(job)
 const list=(label,group)=>'<section><small>'+label+'</small>'+group.map(k=>{
  const n=jobs.indexOf(k)
  return link('/experience#'+k+(n===0?1:0),img(poster[n]+'.webp')+'<span>'+data[k][0]+'<small>'+years[n]+'</small></span>',i===n?'on':'')
 }).join('')+'</section>'
 const next=i===0?['/research#ledger3','Read the governance note']:i===1?['/cinema#eve0','Explore Steve']:['/experience#'+jobs[(i+1)%jobs.length]+'0','Next role']
 return '<div class="split"><aside class="roles">'+list('Current roles',jobs.slice(0,2))+list('Previous roles',jobs.slice(2))+link(resume,'View résumé →')+'</aside><article>'+
 '<small>'+data[job][0]+' / '+titles[i]+'</small>'+
 '<select aria-label="Career story">'+data[job][4].map(([name],j)=>'<option value="'+job+j+'" '+(job+j===id?'selected':'')+'>'+name+'</option>').join('')+'</select>'+
 '<h2>'+row.title+'</h2>'+img(poster[i]+'.webp')+text(row.lead)+milestones(job)+text(row.a)+text(row.b)+context(job)+actions(link('/experience#'+job+((Number(id.slice(-1))+1)%data[job][4].length),'Next story →','pill'),link(next[0],next[1]+' →'),source(row))+'</article></div>'
}
function research(key){
 const [id,title,topic,file,path,label]=notes.find(n=>n[0]===key)||notes[0],r=all[id]
 return '<div class="split journal"><aside><small>Research</small><h1>Working notes.</h1>'+notes.map(([k,t])=>link('/research#'+k,t+' →',k===id?'on':'')).join('')+link('/writing','Browse essays →')+'</aside><article><small>'+topic+'</small><h2>'+title+'</h2>'+img(file)+
 (id==='eve2'?text(stages[1][4])+text(stages[1][5]):text(r.lead)+text(r.a)+text(r.b))+text(take[id])+actions(link(path,'Explore '+label+' →','pill'),source(r))+updates(feed.inLane('writing'))+'</article></div>'
}
const phone=matchMedia('(max-width:760px)')
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const heartKey='vel-local-hearts-v1'
let hearts=new Set(),observer,loaded=false
try{hearts=new Set(JSON.parse(localStorage.getItem(heartKey)||'[]'))}catch{}
const greenroom='AI Greenroom is where I develop characters and plan shoots. I keep the references, script and takes together so I can return to a character or reuse the process for another film. I used the same tooling on Steve, with GPT as my studio manager and Claude and GPT helping me edit.'
const isVale=r=>/^(vale|ai ugc|ai greenroom)$/i.test(r.project?.trim()||'')&&(/vale/i.test(r.title)||/^vale$/i.test(r.project))
function steveFilm(reel=false){
 const playback=reel?'muted loop preload="none" data-src':'preload="metadata" src'
 return '<video controls playsinline poster="/media/steve.webp" aria-label="Steve · Slack agent film" '+playback+'="/media/steve.mp4"></video>'
}
function mobileReels(key){
 if(!loaded)return '<div class="page">Opening Rooftop Cinema…</div>'
 const movies=projectRows().filter(r=>r.placement!=='hover'&&r.ext==='mp4'&&!r.article)
 const items=exhibition.map(project=>({project,clips:movies.filter(r=>match(r,project[0]))}))
 for(const r of movies)if(!items.some(item=>item.clips.includes(r)))items.push({project:['post-'+r.id,r.project||r.title,r.section],clips:[r]})
 const first=items.findIndex(x=>x.clips.some(r=>r.feature))
 if(first>0)items.unshift(...items.splice(first,1))
 return '<div class="reels" aria-label="Portfolio projects">'+items.map(({project:[id,name,tag,file],clips},index)=>{
  const story=all[id],vale=id==='art1',url=story?'/cinema#inside-'+id:'/updates#'+clips[0].id
  const slides=[]
  function slide(label,html,like=id){slides.push('<section class="slide" data-like="'+like+'" aria-label="'+esc(label)+'">'+html+'</section>')}
  function photo(src,caption){
   slide(caption,'<button class="light" aria-label="Enlarge image"><img loading="lazy" src="/media/'+src+'" alt="'+esc(caption)+'"></button><div class="caption">'+esc(caption)+'</div>')
  }
  if(id==='eve0')slide('Steve · Slack agent film','<div class="steveFilm"><small>eve Builder Challenge · 1:45</small>'+steveFilm(true)+'<div class="caption">Who gets to hit send?</div>'+text(story.lead)+'</div>')
  if(id==='after'&&!clips.length&&window.afterFilm)slide('AFTERHOURS · Terrace study',window.afterFilm(true))
  for(const r of clips)slide(r.title,'<video playsinline muted loop controls preload="none" data-src="'+releaseMedia(r.id)+'" aria-label="'+esc(r.title)+'"></video>',r.id)
  if(vale){
   photo('rogue1.jpeg','Vale’s first choice was rogue.')
   photo('bard2.jpeg','Then she tried bard. “Bards get to dance.”')
   photo('bard3.jpeg','A character is more than a consistent face. What would she choose?')
  }else if(file&&id!=='after')photo(file,story.title)
  if(id==='eve0'){
   photo('slack.webp','The agent brings a draft into Slack.')
   photo('set.webp','Behind the camera for the eve challenge.')
  }
  const read=(label,heading,body,more)=>slide(label,'<div class="read"><small>'+esc(label)+'</small><h2>'+esc(heading)+'</h2>'+text(body)+more+'</div>')
  read(vale?'Vale · Character creation':'Project story',story?.title||esc(name),story?.a||story?.lead||clips[0].caption,link(url,'Full story →','pill'))
  if(vale)read('Production studio','AI Greenroom',greenroom,link('/cinema#inside-eve0','See how I made Steve →','pill'))
  const label=vale?'AI Greenroom　/　Vale':tag
  return '<div class="reel" data-id="'+id+'"><div class="frames">'+slides.join('')+'</div>'+
   '<div class="controls"><div class="identity"><small>'+esc(label)+'</small><strong>'+esc(clips[0]?.title||name)+'</strong></div>'+
   '<button class="heart" aria-label="Like on this device" aria-pressed="false">♡</button>'+
   '<div class="steps"><button data-step="-1" aria-label="Previous slide">‹</button><div class="pips">'+slides.map((_,j)=>'<i class="'+(j?'':'lit')+'"></i>').join('')+'</div><button data-step="1" aria-label="Next slide">›</button></div>'+
   link(url,'Read ↗')+'<button class="advance" aria-label="Next project">'+(index+1)+' / '+items.length+' ↓</button></div></div>'
 }).join('')+'</div>'
}
function mountReels(key){
 const box=main.querySelector('.reels')
 if(!box)return
 const rows=[...box.children]
 const initial=rows.find(x=>x.dataset.id===key||[...x.querySelectorAll('.slide')].some(s=>s.dataset.like===key))||rows[0]
 box.scrollTop=initial.offsetTop
 const chosen=[...initial.querySelectorAll('video')].find(v=>v.parentElement.dataset.like===key)?.parentElement
 if(chosen)initial.firstElementChild.scrollLeft=chosen.offsetLeft
 const active=()=>rows[Math.round(box.scrollTop/box.clientHeight)]||rows[0]
 function sync(row){
  const strip=row.firstElementChild,j=Math.round(strip.scrollLeft/strip.clientWidth)
  const slide=strip.children[j]||strip.children[0],like=slide.dataset.like
  const h=row.querySelector('.heart'),liked=hearts.has(like)
  h.textContent=liked?'♥':'♡'
  h.setAttribute('aria-pressed',String(liked))
  h.setAttribute('aria-label',liked?'Remove local like':'Like on this device')
  row.querySelectorAll('i').forEach((dot,i)=>dot.classList.toggle('lit',j===i))
  row.querySelector('strong').textContent=slide.querySelector('video')?.getAttribute('aria-label')||exhibition.find(x=>x[0]===row.dataset.id)?.[1]||slide.getAttribute('aria-label')
  if(loaded&&active()===row){
   const hash=slide.querySelector('video')?like:row.dataset.id
   history.replaceState(null,'','/#'+hash)
   document.title=row.querySelector('strong').textContent+' · Velcrafting Presents'
  }
  return like
 }
 observer=new IntersectionObserver(entries=>entries.forEach(({target:v,intersectionRatio})=>{
  if(!v.isConnected)return
  if(intersectionRatio<.75){v.pause();return}
  if(!v.hasAttribute('src')){v.muted=true;v.src=v.dataset.src;v.preload='metadata'}
  if(!reduced.matches&&v.dataset.src!=='/media/after.mp4')v.play().catch(()=>{})
 }),{root:box,threshold:[0,.75]})
 box.querySelectorAll('video').forEach(v=>observer.observe(v))
 const behavior=reduced.matches?'instant':'smooth'
 box.onscroll=()=>sync(active())
 rows.forEach((row,i)=>{
  const strip=row.firstElementChild
  strip.onscroll=()=>sync(row)
  row.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.classList.contains('heart')){
    const key=sync(row)
    if(hearts.has(key))hearts.delete(key);else hearts.add(key)
    try{localStorage.setItem(heartKey,JSON.stringify([...hearts]))}catch{}
    sync(row)
   }else if(b.dataset.step){
    const j=Math.round(strip.scrollLeft/strip.clientWidth)
    strip.scrollTo({left:((j+Number(b.dataset.step)+strip.children.length)%strip.children.length)*strip.clientWidth,behavior})
   }else if(b.classList.contains('advance'))box.scrollTo({top:rows[(i+1)%rows.length].offsetTop,behavior})
   else if(b.classList.contains('light')){
    const dialog=document.createElement('dialog')
    dialog.append(b.firstElementChild.cloneNode(true))
    dialog.insertAdjacentHTML('beforeend','<button>Close ×</button>')
    dialog.onclick=()=>dialog.close()
    dialog.onclose=()=>dialog.remove()
    main.append(dialog)
    dialog.showModal()
   }
  }
  sync(row)
 })
}

function cinema(key){
 if(phone.matches&&!key.startsWith('inside-')&&(!/^\d{17,20}$/.test(key)||projectRows().some(r=>r.id===key)))return mobileReels(key)
 if(/^\d{17,20}$/.test(key))return recent(key)
 const detail=key.startsWith('inside-'), id=detail?key.slice(7):key
 const selected=exhibition.find(x=>x[0]===id)||exhibition[0]
 const film=k=>{
  const clip=feed.projectVideos.find(r=>r.placement!=='hover'&&match(r,k))
  if(clip)return '<video controls playsinline preload="metadata" aria-label="'+esc(clip.title)+'" src="'+releaseMedia(clip.id)+'"></video>'
  return k==='eve0'?steveFilm():k==='after'&&window.afterFilm?window.afterFilm():''
 }
 const [k,name,tag,file]=selected,r=all[k],i=exhibition.indexOf(selected),start=i<6?0:6
 if(detail){
  const steve=k==='eve0'?stages.map(([,brand,part,title,lead,copy,caption,src])=>'<small>'+brand+' / '+part+'</small>'+(src?'<img src="'+src+'" alt="'+caption+'">':'')+(part==='The agent'?'':'<h3>'+title+'</h3>')+text(lead)+text(copy)).join('')+link(repo,'Inspect the agent ↗'):''
  const related=notes.find(n=>n[4]==='/cinema#'+k)
  return '<div class="split feature"><div>'+link('/cinema#'+k,'← Rooftop Cinema')+(film(k)||img(file,name))+'</div><article><small>'+name+' / '+tag+'</small><h2>'+r.title+'</h2>'+context(k)+text(r.lead)+ (steve||text(r.a)+text(r.b))+(k==='art1'?'<h3>AI Greenroom</h3>'+text(greenroom)+link('/cinema#inside-eve0','See how I made Steve →'):'')+text(take[k])+actions(source(r),related?link('/research#'+related[0],'Read the field note →'):'',link('/cinema#inside-'+exhibition[(i+1)%exhibition.length][0],'Next project →','pill'))+'</article></div>'
 }
 const latest=projectRows().find(row=>match(row,k)&&row.placement!=='hover')
 return '<div class="cinema"><div class="screen'+(film(k)?' screening':'')+'">'+(film(k)||img(file,name))+'<div><small>Rooftop Cinema / '+tag+'</small><h1>'+name+'</h1><p>'+r.title+'</p>'+actions(link('/cinema#inside-'+k,'Inside the project →','pill'),latest?link(latest.article?'/writing/'+latest.id:'/updates#'+latest.id,'Latest update →'):'')+'</div></div>'+
 '<div class="strip">'+exhibition.slice(start,start+6).map(([key,title,,pic])=>link('/cinema#'+key,(window.previewAttr?'<span class="stripPoster" '+previewAttr(pic,hoverFor(key))+'>'+img(pic)+'</span>':img(pic))+title,k===key?'on':'')).join('')+'</div>'+
 '<div class="bridge">'+link('/gallery','Full gallery →')+link('/updates','Recent work →')+(window.workShelf?link('/projects','Project index'):'')+link('/cinema#'+exhibition[start?0:6][0],start?'← First six':'More projects →')+'</div></div>'
}
function recent(key){
 const row=projectRows().find(r=>r.id===key)
 if(!key)return '<article class="page"><h1>Recent work</h1>'+(updates(feed.visible)||text('No updates are currently on display.'))+link('/cinema','← Rooftop Cinema')+'</article>'
 if(!loaded)return '<div class="page">Opening update…</div>'
 if(!row)return '<article class="page"><h2>This update is unavailable.</h2>'+link('/gallery','Full gallery →')+link('/updates','Recent work →')+'</article>'
 if(phone.matches&&row.ext==='mp4')return mobileReels(key)
 const project=exhibition.find(x=>match(row,x[0])),job=jobs.find(j=>match(row,j))
 return '<article class="page"><small>'+esc(row.project||row.section)+'</small><h2>'+esc(row.title)+'</h2>'+feed.media(row,true)+text(row.caption)+actions(project?link('/cinema#inside-'+project[0],'Explore '+project[1]+' →'):job?link('/experience#'+job+'0','View career →'):'',link('/gallery','Full gallery →')+link('/updates','Recent work →'))+updates(projectRows().filter(x=>row.project&&x.project===row.project&&x!==row))+'</article>'
}
function connect(){
 if(window.cutContact)return window.cutContact()
 return '<div class="split feature"><div>'+img('vel.webp','Steven Pajewski')+'</div><article><small>Steven Pajewski / Velcrafting LLC</small><h1>What’s on your mind?</h1><p>Maybe you’ve got a project in mind, or you’re looking for someone to join your team. I’d love to hear what you’re trying to figure out.</p>'+actions(link(contact,'Contact Steven ↗','pill'),link(resume,'Résumé →'),link('/experience','My career →'))+'</article></div>'
}
const pages={'/':home,'/experience':career,'/research':research,'/cinema':cinema,'/connect':connect,'/updates':recent}
if(window.workShelf){
 pages['/projects']=()=>workShelf(exhibition,all,feed,match,link,esc)
 pages['/links']=()=>profileLinks(link)
 for(const path of ['/tools','/arcade'])pages[path]=()=>playShelf(path,link)
 if(['/projects/','/links/','/tools/','/arcade/'].includes(location.pathname))history.replaceState(null,'',location.pathname.slice(0,-1)+location.search)
}
let previousHTML
function render(reset=true){
 const path=isCinema?'/cinema':location.pathname,show=path==='/cinema'||path==='/updates'
 document.body.className=show?'night':path==='/research'?'paper':''
 siteNavigation(path,show)
 const key=location.hash.slice(1)
 const html=pages[path](key)
 const immersive=html.startsWith('<div class="reels"')
 document.body.classList.toggle('immersive',immersive)
 if(immersive)document.querySelector('header').innerHTML=link('/','← Studio')+(window.workShelf?link('/projects','Project index'):'<b>Velcrafting Presents</b>')+link('/updates','Recent work')
 if(reset||previousHTML!==html){
  const pos=main.querySelector('article')?.scrollTop||0,mainPos=main.scrollTop
  observer?.disconnect()
  window.stopPreview?.()
  main.innerHTML=html
  window.mountStudioFilm?.(main)
  if(path==='/projects')bindShelf(main)
  if(!reset)main.scrollTop=mainPos
  previousHTML=html
  if(immersive)mountReels(key)
  if(reset){
   main.scrollTop=0
   main.focus({preventScroll:true})
   if(path==='/research'&&key&&phone.matches)main.querySelector('.journal article')?.scrollIntoView()
  }
  else if(main.querySelector('article'))main.querySelector('article').scrollTop=pos
 }
 if(!immersive)document.title=main.querySelector('h1,h2')?.textContent+' · Velcrafting'

}
document.addEventListener('click',e=>{
 const a=e.target.closest('a')
 if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.origin!==location.origin||a.pathname!==location.pathname||!Object.hasOwn(pages,a.pathname))return
 e.preventDefault()
 history.pushState(null,'',a.href)
 render()
})
main.onchange=e=>{if(e.target.matches('.roles + article select')){history.pushState(null,'','/experience#'+e.target.value);render()}}
phone.addEventListener('change',()=>render(!(window.cutContact&&location.pathname==='/connect')))
if(window.theCut)document.addEventListener('cut-change',()=>render(false))
window.onpopstate=()=>render()
render(false)
feed.watch(()=>{
 loaded=true
 if(location.pathname==='/projects'&&window.workShelf){
  const html=pages['/projects']()
  if(previousHTML!==html){
   const fragment=document.createElement('template')
   fragment.innerHTML=html
   main.querySelector('.shelfGrid').replaceChildren(...fragment.content.querySelector('.shelfGrid').children)
   previousHTML=html
   main.querySelector('#browse').dispatchEvent(new Event('input'))
  }
 }else render(false)
})
})()
