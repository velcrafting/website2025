// Public sites only. Never pass form values, arbitrary URLs or fragments to Google.
;(() => {
  const id = 'G-KQS86CGNV2'
  const hosts = ['www.velcrafting.com', 'velcrafting.com', 'portfolio.velcrafting.com']
  const eligible = () => hosts.includes(location.hostname) && location.protocol === 'https:' &&
    !/^\/(admin|api|preview|client|portal|auth|private|unsubscribe|login)(\/|$)/i.test(location.pathname)
  if (window.velMeasurement || !eligible() || !/^G-[A-Z0-9]+$/.test(id)) return
  window.velMeasurement = true
  const projects = {after:'afterhours',eve0:'steve',art2:'knitted-world',lab1:'qwenannex',lab2:'godotbuddy',art1:'vale',care0:'caresight',lab3:'geo-lens',lab0:'velgraphing',art0:'crimson-odyssey',art3:'start-the-day',dash0:'daily-dash'}
  const choice = () => document.cookie.match(/(?:^|; *)vel_stats=(yes|no)(?:;|$)/)?.[1]
  const blocked = navigator.globalPrivacyControl || navigator.doNotTrack === '1'
  const enabled = () => eligible() && !blocked && choice() === 'yes'
  const dl = window.dataLayer = window.dataLayer || []
  function tag(){ dl.push(arguments) }
  window.gtag = tag
  let started = false, previous = ''
  function event(name, path = location.pathname) {
    if (!started || !enabled()) return
    tag('event', name, {send_to:id, page_location:location.origin + path, page_title:path, page_referrer:''})
  }
  function view(){
    if (!enabled()) return
    const slug = Object.getOwnPropertyDescriptor(projects, location.hash.replace(/^#(inside-)?/, ''))?.value
    const key = location.pathname + (slug ? '#' + slug : '')
    if (previous === key) return
    if (previous.split('#')[0] !== location.pathname) event('page_view')
    previous = key
    if (slug && location.hostname === hosts[2]) event('project_view','/project/' + slug)
  }
  function start(){
    if (started || !enabled()) return
    started = true
    window['ga-disable-' + id] = false
    tag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'})
    tag("set",{send_page_view:false,page_location:location.origin+location.pathname,page_title:location.pathname,page_referrer:""})
    tag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,
      page_location:location.origin+location.pathname,page_title:location.pathname,page_referrer:'',cookie_domain:'velcrafting.com'})
    tag("js",new Date())
    const script = document.createElement('script')
    script.referrerPolicy = 'no-referrer'
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id
    document.head.append(script)
    view()
  }
  const panel = document.createElement('dialog')
  panel.style.cssText = 'position:fixed;inset:auto 0 4rem;margin:auto;max-width:min(26rem,90vw);padding:1rem;background:Canvas;color:CanvasText;border:1px solid;border-radius:8px;font:15px/1.45 system-ui;z-index:9999'
  panel.setAttribute('aria-label','Analytics preferences')
  panel.textContent = blocked ? 'Analytics is off because of your browser privacy setting.' :
    'Allow Google Analytics cookies on Velcrafting and its portfolio? They help me measure visits, project interest, résumé requests and contact clicks. Both sites work without them.'
  const actions = document.createElement('div')
  actions.style.cssText = 'display:flex;gap:1rem;margin-top:8px'
  panel.append(actions)
  document.body.append(panel)
  function choose(value){
    document.cookie = 'vel_stats='+value+'; Domain=velcrafting.com; Path=/; Secure; SameSite=Lax; Max-Age=15552000'
    panel.close()
    if (value === 'yes') return start()
    window['ga-disable-' + id] = true
    for (const item of document.cookie.split(';')) {
      const key = item.trim().split('=')[0]
      if (/^_ga(_[A-Z0-9]+)?$/.test(key)) document.cookie = key+'=; Domain=velcrafting.com; Path=/; Max-Age=0; Secure'
    }
    if (started) location.reload()
  }
  for (const label of blocked ? ['Close'] : ['Decline','Allow']){
    const btn = document.createElement('button')
    btn.textContent = label
    btn.style.cssText = 'padding:10px 16px;color:inherit;background:transparent;border:1px solid;border-radius:5px;cursor:pointer;font:inherit'
    btn.onclick = () => blocked ? panel.close() : choose(label === 'Allow' ? 'yes' : 'no')
    actions.append(btn)
  }
  const manage = document.createElement('button')
  manage.textContent = 'Analytics'
  manage.style.cssText = 'font:12px system-ui;color:inherit;background:transparent;border:0;text-decoration:underline;cursor:pointer;padding:4px'
  manage.onclick = () => panel.showModal()
  function mount(){
    if (manage.isConnected) return
    const footer = document.querySelector('footer')
    if (footer) footer.append(manage)
    else {document.body.append(manage);manage.style.cssText += ';position:fixed;bottom:4px;left:4px;background:Canvas;color:CanvasText;z-index:90'}
  }
  mount()
  if (!choice() && !blocked) panel.show()
  start()
  document.addEventListener('click',e=>{
    const a = e.target.closest('a[href]')
    if (!a) return
    if (a.protocol === 'mailto:') event('contact_click')
    else if (a.hostname === 'calendar.google.com' && a.pathname.startsWith('/calendar/appointments/')) event('booking_click')
    else if (hosts.includes(a.hostname) && /resume.*\.(pdf|txt)$/i.test(a.pathname)) event('resume_download')
    else if (a.hostname === hosts[2] && location.hostname !== hosts[2]) event('portfolio_click')
  },true)
  addEventListener('vel-contact-draft',()=>event('contact_draft'))
  for (const name of ['hashchange','popstate','pageshow']) addEventListener(name,()=>{mount();view()})
  if (window.navigation) navigation.addEventListener('navigatesuccess',()=>{mount();view()})
})()
