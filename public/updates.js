// Only approved visitor fields enter these components. Section routing lives here.
function portfolioUpdates(button){
 const lanes={
  writing:['writing','Writing & research'],
  practice:['practice','Velcrafting LLC'],
  'vel-studio':['studio','Vel-Studio'],
  'vel-labs':['labs','Vel-Labs'],
  'presents':['showcase','Velcrafting Presents'],
  'challenges':['showcase','Hackathons & Challenges']
 }
 const projects=new Map([
  ['velcrafting llc','vel0'],['company os','ledger2'],['crimson odyssey','art0'],['risqpost','risk'],['vel glasses','glasses'],['relay','relay'],['vel-skills','skills'],['clearintent','intent'],['daily dash','dash0'],['veldesk','desk'],['start the day','art3'],['nutel solutions','nutel0'],['orcastrata max','max'],['project scaffold','scaffold'],['yolo26 mlx swift','swift'],['thc methodology','thc'],['ledger','ledger'],['mike maroone auto','auto0'],['comcast','comcast0'],['j.p. morgan chase','bank0'],['afterhours','after'],['velgraphing','lab0'],['knitted world','art2'],
  ['godotbuddy','lab2'],['geo lens','lab3'],['qwen annex','lab1'],['vale','art1'],['ai ugc','ugc']
 ])
 const project=r=>{
  const name=(r.project??r.title).trim().normalize('NFKC').toLowerCase()
  if(name==='steve')return ({studio:'shoot',labs:'steve',showcase:'presents'})[lane(r)]||'steve'
  if(name==='caresight')return lane(r)==='studio'?'carefilm':'care0'
  return projects.get(name)||(r.project&&listed(r)?'project-'+encodeURIComponent(name):undefined)
 }
 const lane=r=>lanes[r.section][0], name=r=>lanes[r.section][1]
 const text=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const route=r=>'item-'+r.id
 let rows=[],ready=false
 const listed=r=>r.feature||r.listed
 const inLane=k=>rows.filter(r=>r.placement!=='timeline'&&listed(r)&&lane(r)===k)
 function media(r,full=false){
  if(!r.ext)return ''
  const src=releaseMedia(r.id)
  if(!full&&r.renditions)return '<img loading="lazy" alt="" src="/clip/'+r.id+'.poster.jpg">'
  if(r.ext==='mp4')return '<video muted playsinline preload="metadata" '+(full?'controls aria-label="Project video"':'aria-hidden="true"')+' src="'+src+'#t=0.1"></video>'
  return '<img alt="" src="'+src+'">'
 }
 const label=r=>name(r)+(r.project?' · '+text(r.project):'')
 function tile(r){
  return button(route(r),media(r)+'<span>'+(r.project?'<small>'+text(r.project)+'</small>':'')+'<strong>'+text(r.title)+'</strong><span>'+text(r.caption)+'</span></span>','tile fresh')
 }
 function chips(key,defaults){
  const latest=inLane(key).find(r=>r.feature)
  const options=latest?[[route(latest),text(latest.title)],...defaults.filter(([id])=>id!==project(latest))]:defaults
  return options.slice(0,2).map(([id,t])=>button(id,t)).join('')
 }
 function card(r){
  return button(route(r),'<span class="jart">'+media(r)+'</span><span class="tagline">'+label(r)+'</span><span class="jcopy"><strong>'+text(r.title)+'</strong><span class="excerpt">'+text(r.caption)+'</span></span>','jacket')
 }
 function detail(key,back){
  if(key.startsWith('project-')){
   const group=rows.filter(r=>listed(r)&&r.project&&'project-'+encodeURIComponent(r.project.normalize('NFKC').toLowerCase())===key)
   if(group.length)return '<div class="deck"><div class="dr">'+back+'</div><div class="dh"><h1>'+text(group[0].project)+'</h1><small>Project updates · '+group.length+'</small></div><div class="jackets latest">'+group.map(card).join('')+'</div><div class="df">'+button('contact','Get in touch')+'</div></div>'
  }
  const r=rows.find(r=>route(r)===key)
  if(!r)return '<section class="shelf">'+back+'<h1>'+(ready?'This update is unavailable.':'Opening update…')+'</h1>'+button('start','Return to Steven’s portfolio →')+'</section>'
  const parent=project(r)
  return '<article class="folio"><div class="fr">'+back+button(lane(r),name(r)+' ↗')+'</div><div class="update-body">'+
   (r.ext?'<figure>'+media(r,true)+'</figure>':'')+
   '<div><small>'+label(r)+' · '+new Date(r.time).toLocaleDateString('en-US',{dateStyle:'medium'})+'</small><h1>'+text(r.title)+'</h1><p>'+text(r.caption)+'</p><div class="acts">'+
   (parent?button(parent,'Explore the project →','primary'):'')+button(lane(r),'Browse '+name(r)+' →')+button('contact','Get in touch')+'</div></div></div></article>'
 }
 function context(key){
  const row=rows.find(r=>r.placement!=='timeline'&&listed(r)&&project(r)===key)
  return row?button(route(row),'Latest update →','primary'):''
 }
 function watch(change){ready=true;change()
  if(location.pathname==='/projects')syncRepos(change)
  if(location.pathname!=='/connect'&&location.pathname!=='/links')subscribe(next=>{rows=next;change()})}
 return {get projectVideos(){return rows.filter(r=>r.ext==='mp4'&&['spotlight','hover','projectonly'].includes(r.placement))},
  get timeline(){return rows.filter(r=>r.placement==='timeline')},get visible(){return rows.filter(r=>listed(r)&&r.placement!=='timeline')},project,media,chips,card,detail,tile,watch,inLane,context,article:k=>rows.some(r=>r.article&&route(r)===k)?"/writing/"+k.slice(5):null,isItem:k=>k.startsWith('project-')||/^item-\d{17,20}$/.test(k),
  isProject:k=>[...projects.values(),'shoot','presents','steve','carefilm','care0'].includes(k),
  get featured(){return rows.filter(r=>r.feature)}}
}
