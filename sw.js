const VERSION='kgrv-34-9765b59e5250356d'
const FILES=[
  "library/session.js","library/redirects.js","library/legacy.js","library/identity.js","library/assistant.js","library/index.json","library/media.json","library/technique.json","library/search.js","library/images.js","library/map.js","library/view.css","library/view.js",
  "policy.js","remote.js",
  "ai/memory-tool.js","ai/context.js","ai/hub.js","ai/memory.js","ai/tools.js","ai/agent.js","ai/access.js","ai/intent.js","ai/diagnostics.js","ai/insights.js","ai/routing.js",
  "update.js","premium.js","premium.css","entitlement.js",
  "backup-codec.js","validation.js","life.js","schedule.js","overview.js","daily.js","genesis.css","food.js","nutrition.js","vision.js",
  "themes.js","palette.css","signals.js","studio.js","studio.css","picker.js",
  "ai/api.js","ai/daily.js",
  "ai/attachments.js",
  "ai/files.js",
  "ai/documents.js",
  "ai/chat.css",
  "ai/chat.js",
  "ai/claude.svg",
  "ai/clipboard.js",
  "ai/models.js",
  "ai/openai.svg",
  "ai/panels.js",
  "ai/render.js",
  "ai/shell.js",
  "ai/store.js",
  "ai/vendor/text.js",
  "ai/workout.js",
  "ai/commands.js",
  "ai/proposal.js",

  "OFL.txt",
  "alert.wav",
  "app.js",
  "appearance.js",
  "apple-touch-icon.png",
  "backup.js",
  "bar.svg",
  "base.css",
  "calendar.js",
  "catalog.js",
  "chrome.webp",
  "controls.js",
  "core.js",
  "cyrillic.woff2",
  "detail.css",
  "diary-photos.svg",
  "diary-tape.svg",
  "diary.css",
  "diary.js",
  "editor.js",
  "forge-192.png",
  "forge-512.png",
  "forge.webp",
  "glass.js",
  "history.js",
  "home.css",
  "home.js",
  "icons.js",
  "index.html",
  "latin.woff2",
  "manifest.webmanifest",
  "maskable.png",
  "nav.css",
  "nav.js",
  "optics.js",
  "profile.js",
  "recovery.webp",
  "solver.js",
  "stats.js",
  "tools.js",
  "training.css",
  "training.js",
  "trend.svg"
]
// Cache document parsers only on first use. Saved previews never depend on these.
const parsers=['ai/vendor/pdf.js','ai/vendor/pdf.worker.js','ai/vendor/office.js']
const ROOT=self.registration.scope
const PREFIX='forge:'+ROOT+':'
const CACHE=PREFIX+VERSION
// Populated by the Pages builder. Cache.addAll commits the complete release
// in one batch only after all responses pass their integrity checks.
const INTEGRITY={"OFL.txt": "sha256-W5MhpCmM/razQ1QWShw6/D2xFFaZhMUCubNdmI/VjFc=", "ai/access.js": "sha256-S/4/uRyhO5w06LNQYSLm3QzlkqheLlYgqSZzdEXdpTQ=", "ai/agent.js": "sha256-JkH5FfmPe3uoIp2IWlQ39nv5ywZrVILACReGabnXMsU=", "ai/api.js": "sha256-cDyhtHpCA2zr60exOPd7Zvyqmim8hFD+pxnj+bYNqoE=", "ai/attachments.js": "sha256-CFJcQXap7EJaSq+HWvY7Fw3lZNvwZ0bz05TTzscd8Gc=", "ai/chat.css": "sha256-lhGilypw4Cf2OBrdEa43USm0FbeFstCUl7veG4jROt4=", "ai/chat.js": "sha256-+fAKcvTMZFPD78ZkkvCtL161+eH9UUs0djV+OghiIOw=", "ai/claude.svg": "sha256-fCMvyA0KfoYeScK6/vqaZE93WLXF6crAJ4qGu/MIt64=", "ai/clipboard.js": "sha256-z1hV514+IbfkY0Pax2UYNHmPiqrzFy1u2b+mvEaE300=", "ai/commands.js": "sha256-KixL/8hgIQrrabnKP749no6ZSoMy+PZMcHVUpBJaqKQ=", "ai/context.js": "sha256-kQqhvsNWu3W7kB2FJiz9ARs6+C3aX4h4ECzLpiurAg8=", "ai/daily.js": "sha256-EXCA7nC2wh90vCuhQP294EAGeeRqfFOFnODvGZSVeOg=", "ai/diagnostics.js": "sha256-T3CN8p8qIOZI7LyG/ZTz0U5nWs1dEYA7inrifTTWeRk=", "ai/documents.js": "sha256-AQ7D6d4oE8xdypx4TwMk9FcvGqdsDoVyFdUfJbSNcyE=", "ai/files.js": "sha256-VHuZxQaqg0VTqJLTwpp8UZMDmBB9CXQahlC1Moa99/U=", "ai/hub.js": "sha256-7vkT9zQxHLBAKhbYXKnyDyIFfuEF+kFlBZDfoLEyxnk=", "ai/insights.js": "sha256-5wj6Sj+HqFHnlAgUwkUYfh4coh0rkiueXRdgTMl7Otw=", "ai/intent.js": "sha256-G+jdboY79XGKIl0j7td8EtX3bVciyQz3CkiPf32RnGk=", "ai/memory-tool.js": "sha256-S3ki4/a8au8VCUUoegZsozzTixDGcTpPo2mPL03Prmg=", "ai/memory.js": "sha256-ioZIFl0WnrD/4PC7w6DNItBnS1JrBQPHLQr/8fIe4zM=", "ai/models.js": "sha256-6r3GZsyf5uExC6r+Uh52AzJBs99O7H6PkVjfaiv8+hI=", "ai/openai.svg": "sha256-V3GqmYMuoD+czaLX7Oz1hGTLQCF/wSoTIefM0XDXOuA=", "ai/panels.js": "sha256-YKRb7zAZ6d/imaI3U/IYcIdYe0HXUpXo1agZCAWAlMY=", "ai/proposal.js": "sha256-mAeXdCBSwfFDvCHRmjn4Hr0xrsFCRU2Y3xG4MEGTxGw=", "ai/render.js": "sha256-p6Ur1KSZ63WImr/cgoqMcPEMaLb99Vl78SWzxLN4MBU=", "ai/routing.js": "sha256-sCgQbuhYa2dRW1Ur184ZnZLBqAHEYbqIIqk1IPy8y8g=", "ai/shell.js": "sha256-MD9RRmv75OlEf9vT2Fjp7wfgjn1zqppgx1fRVCcptsU=", "ai/store.js": "sha256-lkzlXYLF6XESjK4gCVvF6sp6g78Pzat+zWYVKUX/5Ys=", "ai/tools.js": "sha256-/LZa6uwlYmNlqYg4khwuOq0PVQShKrrSRY/dWc2BYLo=", "ai/vendor/DOCUMENT-LICENSES.txt": "sha256-/9D5O5atT+UaXPTg1EwbxG8BIzcx4dAK46TYMo8u43o=", "ai/vendor/LICENSES.txt": "sha256-HWwXggADkpgdvMDk98HNRVzUA1LJ83TRWrTVj0Qb0uo=", "ai/vendor/office.js": "sha256-jwg8y8wX1cqYqbLaLVn4dx7aFpJA12rikhv9oFZtENQ=", "ai/vendor/pdf.js": "sha256-JGsIj0FDWWN+ZAN1Oh6BXKpL0g6cZFvkte9MifQFqvo=", "ai/vendor/pdf.worker.js": "sha256-iLKaZW7PCxBMLvG2IL4JnFI74qV/J/u4pCvaxrjJpMA=", "ai/vendor/text.js": "sha256-f6K6ZfgZ/5Ri/bJGsIUfQoy9zhTM9ZW7Go3wCqk25sk=", "ai/workout.js": "sha256-3AAj2dOhSoccbtZjbExWF+yDHSpLldOKIDKp9F4HKg4=", "alert.wav": "sha256-2mg+qMEvSqTPf3U/BGwBVfG9UKmGRzflXjfXFAwD1gk=", "app.js": "sha256-Fy74fQceaA9MGA6Rwnee1uPFIWIeEWvJ2bcNqE0LBlg=", "appearance.js": "sha256-mdugebkQgs4g6euZzfE+zR33FU3O/z9Op/68xbT7Uig=", "apple-touch-icon.png": "sha256-CBdGsycukGb2XQRPGnn1P9QiNIZzWXra06Bpw8SDjNI=", "backup-codec.js": "sha256-MgerGulD75LnKVE67JQb2FlS2mJ974PKJUnbwzTO7p8=", "backup.js": "sha256-BVoBjzQC108nuyWft1paBn1AaNFfzBWk/UKXGlbF+1k=", "bar.svg": "sha256-eYGo2USMughMelk6vVO4V8dqrLrbXzg1reqayT0Bh+s=", "base.css": "sha256-wZxOUaQ2JI0CWk9DOaTfhbsKAiwXJp7pCYC2panyhPs=", "calendar.js": "sha256-8kKB3wV+PptEjEy7VK1ZP/Cm9LSQDEX4yGGxrNJCq4k=", "catalog.js": "sha256-f6PIsHw+51wOXIMt4R9B2XhwMtW5/RLyrRkq2R1yui8=", "chrome.webp": "sha256-FWnN/eJiqHmQqPVAOFm1aV8HmggF6gXV9n+K5RYSRd8=", "controls.js": "sha256-14H6YJ55N2FGz7c/ectYO1oXZN0FPoV9xaANEsHdpU4=", "core.js": "sha256-K3LWjbGjr6EQPXhH9wqqpv+IpQVqGXcVZx6t2xS/Dms=", "cyrillic.woff2": "sha256-Htz9AK3SSrfT1WFcWB68/LBfGEkGeQktJe05VR26CGw=", "daily.js": "sha256-/n+GvcHfl8z3g93klru+DomwZjZdyQ3/Lr6FkjnLQiY=", "detail.css": "sha256-O1zU9pz/qhjP+A381hQ/99d8ATUddTD9M5EW7vDGCLI=", "diary-photos.svg": "sha256-KhwSf1pHgf3fvlDCVNGCGFZxyrdPz232hotQsNttc8w=", "diary-tape.svg": "sha256-h85PAriPOxcQYjBTOBOcfk0LTOol8iOUSHkDepz+MS0=", "diary.css": "sha256-/9sIXIqQLAzKoA7HxrOCAqLW/8s6DrIwp5oQ1+q+SQA=", "diary.js": "sha256-wwRlMZhpkx+NGgbKGSU5yuL+luhedmCaP7V6fvuQNQs=", "editor.js": "sha256-5hYAaUGftvQ6CEG2g+pPLefxwShEgj3hTragdTA4j40=", "entitlement.js": "sha256-mkWtaYuRtg8bIT3riojGu1+j3RmGHYmz3ggyCxeDg/E=", "food.js": "sha256-DUEtOUeLIGE075jgwxH+4ZfcWYS7EDIdmFJvv/Gx0pw=", "forge-192.png": "sha256-dODqHA5jaT0YK/GhVvP6ZrJuuntsT23oYAJe/nbkQT8=", "forge-512.png": "sha256-Jf1v/S15pR5G1EItx5YqqEYbbwTz4u8nzUHpT6Xuz3s=", "forge.webp": "sha256-7BXXSm7VOuStwQrUG/hEcvNqRQxI+1+koBGRL9NGfhY=", "genesis.css": "sha256-5M/LNzccBBQa9QlHUn5wEnbgNDofPqtIvCDVdHvewSM=", "glass.js": "sha256-HO0PLf9LT/ICUpcBZjJemOwqHkkMmVpY1Lzt0xe5UfE=", "history.js": "sha256-f6DLZ0cQWNZakxrhypXh60qcTpqg7/Ysm18SjRcJej8=", "home.css": "sha256-fensSxrXWekfU9auT2AL97btpy/5VG3Azav6m69lbYY=", "home.js": "sha256-am18DlbxU51Z8Oj8YCfOJnap9qo5R/QGBX+cDkNQOjc=", "icons.js": "sha256-vir5br2ztMMZw+9k2+oGen9iPKgSVVor+V7cvUQu368=", "index.html": "sha256-0a52PoPCPAcbbUC/OUmZmTwPYF7r0na1jVNk17+oJR0=", "latin.woff2": "sha256-dgc1Txx8Ov+qg9XvvHCzVSjV9KnSl29VN8IaX/ycqpA=", "library/assistant.js": "sha256-MljoifFFz1O3quHOFhOiZ7+tKU+vMMOsvAp7GyDTETQ=", "library/identity.js": "sha256-Vg/6eSEVtPFgjUHRhMLBSCUJ0sCu5qpCTG+xwhBzf0E=", "library/images.js": "sha256-K3057Som9DxYIRg3ywTpQolk1ieU1Af2iUPOJT9trUQ=", "library/index.json": "sha256-QHwHH7vwLubNQ+ZKOkog/EaVfgDtNqTHiWBK2ZHG5Lo=", "library/legacy.js": "sha256-u52ycGIHx5fSq7BT/0P8ZYtzkBKMmjXgPBcERVX/PY8=", "library/map.js": "sha256-HFcO0Yj7JTDPdkKplsHHC3BRP9A7pRtakq0g7V6qa/I=", "library/media.json": "sha256-Lg1LnxhJ1wKBm0NdfdLMZlqphFJ5yBFC1CTSYWCgZ6Q=", "library/redirects.js": "sha256-Nv9BsBKT9Ngew4pehxnagiQB2Q/2ZC3Zq1KhvyCi/Po=", "library/search.js": "sha256-HTUw00NU4hDGeuKbNvBibc3KRImhq0/Fo2NQn7kBWt0=", "library/session.js": "sha256-4E1WmqQfxaaAS68BH5N8OhV/R5fBkUlFO93q9HvR5fU=", "library/technique.json": "sha256-t+igyyWj0pVlh5mGWCBCX/9bldj4C46us9ZjgeffvH8=", "library/view.css": "sha256-W2qOsaWcSNDW9E+Qu2PbpeH3Os2lrk3pyjZ2XW8HF+A=", "library/view.js": "sha256-LNhKB5I4/0hV6aViwP05fiTG0BCtkm8YojSgG6Ldmk4=", "life.js": "sha256-LYj8Qnifn91NgZ5wYEoTBOOOs4OJm+ZHI8d9e+GmaEM=", "manifest.webmanifest": "sha256-REskOHjpk14w65pEp5xXzX7G+MLMPIjtGaApgH1qGIU=", "maskable.png": "sha256-wZQmeNFYLJcHAz3pWDGa1idBWzY2QaVpy+XQ8n+mQd8=", "nav.css": "sha256-/RQERrwtm9vuv8YMCL1PwB+byAVV2RN5Kh4kbBrq0Gw=", "nav.js": "sha256-vGsBmJcjv5CiTvHhybXjY4Y+Pc8OkZkJ1ZVXXhwBh6g=", "nutrition.js": "sha256-qyrIveHopVufLT3GXsw+YbqCRz6I3d+VMdrbHWdCV54=", "optics.js": "sha256-OmuUCOiI91dsA85cqsA8TSzdhyEVdSmSIBmi+m45a8I=", "overview.js": "sha256-m3BXfHa57U8Kwo+vPFYC6ZqA00h3MqK1u4QDrnuwCmk=", "palette.css": "sha256-YByC+iUkNQE7yf8dOinY8voau2BiqhS17hZ8Di7A7/I=", "picker.js": "sha256-zJhAMrzUIHd6grPqJSn7LCZF5kBV9hW+ms052jRNc98=", "policy.js": "sha256-gF5oF+UF1BEAK3TRypQSbv6nlZGast66cMg6AyQEIew=", "premium.css": "sha256-VXodfzDiC+KwUhTd8b/Zm4LSf5x0CWatpXuJeMnHLls=", "premium.js": "sha256-QJVn0ctV70wz2m/2MZrdcHjMQB9ffBYd3UeLB+qu2iw=", "profile.js": "sha256-pGA7dpmu1zTXyfnmmEsHWayup9V9QZ8WqVBJfZ5MOvo=", "recovery.webp": "sha256-JhieEATrhQB4U3U9Bfi66cWLvK8zeRCYvC9AfAIrLYQ=", "remote.js": "sha256-82u1zSFYKR3UrakloZJYP0dqL3siHp+mN0QjDfG1N0Q=", "schedule.js": "sha256-B8nCZwcAt+sx4yKED4in+ruR/917xF3EEMsiSWTz+wI=", "signals.js": "sha256-J/XEOIoENrE9nDr0x3qKRrI9w0nrZW6+ookr3md0lKQ=", "solver.js": "sha256-Udi0yVHqtiM2zbztDZ65eeavIvSYk42Xg665JhYF7qU=", "stats.js": "sha256-BacZoasydTYpv89+Z3IqFZtFhpCAyD5fk+OOdnhpR5M=", "studio.css": "sha256-Q2TDxXgoOG95Sm3fCStm0e5d3Joz7u/jLUt7pxlYiv4=", "studio.js": "sha256-ngmx5SNuGHnhf5cG14TTTAWiuH5mm/1s12CZt2DLoJQ=", "themes.js": "sha256-mLvlu781+h0bp6VKeJO+fIaZN+5UBP4apcweUT03BO8=", "tools.js": "sha256-LGlm+KYZEGAEa05WcOrWkgT31X1ki9WibmGqexFKgX8=", "training.css": "sha256-y3V4dIrab04zf+Jk0Lp/4z7mqT8jEbU0tL84vIpQiHI=", "training.js": "sha256-i3j3fgvvc/1JQIXztd7pOJ1Cx5wtcoEMSidRhjyQTw0=", "trend.svg": "sha256-/4PzYqi06644vNLXxDNiu0kkCn7n9CrMsbvyVaFoqu8=", "update.js": "sha256-RiPrjU3Kjj8nIieToY+2GsufIfijI5U/EOYSZuYOtOk=", "validation.js": "sha256-0Pn2Fg6eVEFB32OfLHc45wztjimQfDpz8j2aeMLPJW4=", "vision.js": "sha256-rIMZLwjBKW0FQPDP0YVSLKLvDjpIAbvzAKSByzDmaN4="}
const documents=new Map()
const valid=v=>typeof v==='string'&&/^kgrv-[a-z0-9-]{1,72}$/.test(v)
function asset(path,version=VERSION){
 const url=new URL(path,ROOT)
 if(/\.(html|js|css|json)$/.test(path))url.searchParams.set('v',version)
 return url.href
}
const resource=path=>new Request(asset(path),{
 cache:'reload',redirect:'error',credentials:'omit',integrity:INTEGRITY[path]||''
})
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE)
 await cache.addAll(FILES.map(resource))
 const index=await cache.match(asset('index.html'))
 if(!(await index.text()).includes('./app.js?v='+VERSION+'"'))throw Error('Несовместимая версия страницы')
 await self.skipWaiting()
})()))

// Unidentified windows include pre-coordinator builds. Their lazy imports
// must continue to resolve to their own release, even while offline.
async function collect(){
 const keys=await caches.keys()
 const old=keys.filter(k=>k!==CACHE&&k.startsWith(PREFIX)&&valid(k.slice(PREFIX.length)))
 if(!old.length)return
 const live=(await self.clients.matchAll({includeUncontrolled:true,type:'window'}))
  .filter(c=>c.url.startsWith(ROOT))
 const ids=new Set(live.map(c=>c.id))
 for(const id of documents.keys())if(!ids.has(id))documents.delete(id)
 // The worker may have been evicted between checks. Ask still-open apps
 // to reidentify. Older releases do not reply, so retain their assets.
 const unknown=live.filter(c=>!documents.has(c.id))
 if(unknown.length){
  for(const client of unknown)client.postMessage({type:'kgrv:identify',scope:ROOT})
  return
 }
 const needed=new Set(live.map(c=>PREFIX+documents.get(c.id)))
 if(self.registration.installing||self.registration.waiting)return
 await Promise.all(old.filter(k=>!needed.has(k)).map(k=>caches.delete(k)))
}
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim()
 await collect()
})()))
self.addEventListener('message',event=>{
 const c=event.source,m=event.data
 if(!c?.url?.startsWith(ROOT)||m?.type!=='kgrv:document'||!valid(m.version))return
 documents.set(c.id,m.version)
 c.postMessage({type:'kgrv:active',scope:ROOT,version:VERSION})
 event.waitUntil(collect())
})

// Never introduce a newer index into an older module graph. Try a fresh
// navigation with a bounded wait, falling back to the last complete shell.
async function navigate(cache){
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),1500)
 try{
  const fresh=await fetch(new URL('index.html',ROOT),{cache:'no-store',redirect:'error',credentials:'omit',signal:controller.signal})
  if(fresh.ok&&fresh.headers.get('Content-Type')?.includes('text/html')){
   const html=await fresh.clone().text()
   if(html.includes('./app.js?v='+VERSION+'"')&&html===await (await cache.match(asset('index.html')))?.text())return fresh
  }
 }catch{}finally{clearTimeout(timer)}
 return await cache.match(asset('index.html'))||fetch(resource('index.html'))
}
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||req.headers.has('Authorization')||req.cache==='no-store'||!req.url.startsWith(ROOT))return
 const path=req.url.slice(ROOT.length).split(/[?#]/)[0]||'index.html'
 if(!FILES.includes(path)&&!parsers.includes(path))return
 event.respondWith((async()=>{
  if(path==='index.html'&&req.mode==='navigate')return navigate(await caches.open(CACHE))
  const version=new URL(req.url).searchParams.get('v')
  if(valid(version)&&version!==VERSION){
   const old=await caches.match(asset(path,version),{cacheName:PREFIX+version})
   return old||fetch(req)
  }
  const cache=await caches.open(CACHE)
  const hit=await cache.match(asset(path))
  if(!hit){
   const response=await fetch(resource(path))
   if(response.ok)await cache.put(asset(path),response.clone()).catch(()=>{})
   return response
  }
  const range=req.headers.get('Range')?.match(/^bytes=(\d+)-(\d*)$/)
  if(range){
   const data=await hit.arrayBuffer(),a=Number(range[1]),b=range[2]?Math.min(+range[2],data.byteLength-1):data.byteLength-1
   if(a>b)return new Response(null,{status:416})
   return new Response(data.slice(a,b+1),{status:206,headers:{'Content-Range':'bytes '+a+'-'+b+'/'+data.byteLength,'Content-Length':String(b-a+1),'Content-Type':hit.headers.get('Content-Type'),'Accept-Ranges':'bytes'}})
  }
  return hit
 })())
})
