const VERSION='kgrv-32-654eb4bbc68cd3f7'
const FILES=[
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
const INTEGRITY={"OFL.txt": "sha256-W5MhpCmM/razQ1QWShw6/D2xFFaZhMUCubNdmI/VjFc=", "ai/access.js": "sha256-S/4/uRyhO5w06LNQYSLm3QzlkqheLlYgqSZzdEXdpTQ=", "ai/agent.js": "sha256-cJZKTddf/AbB0GnfBWRHEortu1K4+QLZiPaT9eRCPJI=", "ai/api.js": "sha256-FVhS/ARi1bBvDj8itrYWxVSY/eFOtYEFt0X+LRhi9cc=", "ai/attachments.js": "sha256-DGvYj0i3uIggMksIHLG1DZYkRH0QZebsQ6Ebf9LPBac=", "ai/chat.css": "sha256-lhGilypw4Cf2OBrdEa43USm0FbeFstCUl7veG4jROt4=", "ai/chat.js": "sha256-t9BI303452Xz9fyqN/K9dlBVB0IzC57g4fH7aQhUUgI=", "ai/claude.svg": "sha256-fCMvyA0KfoYeScK6/vqaZE93WLXF6crAJ4qGu/MIt64=", "ai/clipboard.js": "sha256-tfT74L76F13zvobrNuCmuiHIjgUW2ddYHZThFCt49zo=", "ai/commands.js": "sha256-j5QtV7PZEV3sz9y/dIT0PzLevmyk9zUEvGuk9pmb88o=", "ai/context.js": "sha256-SWIF4QEf4DGarM6JJ+Pf8ggbX8NhDhSiH2+js/2xB2g=", "ai/daily.js": "sha256-MhWZPU1iECH7y5YVWvW+DOYBXrgaBdvuioCGpmxXWMU=", "ai/diagnostics.js": "sha256-XWg2NsZbwuDIpDTTwhB32EttLXe1g4UfYi+HPg8lxXQ=", "ai/documents.js": "sha256-HfbLuEfht6OwfqHHt93zb3VyMnQSr6G8CL9oeGpgvJE=", "ai/files.js": "sha256-xmPK/pTchNdvvkFbbZLyu68lIJG11dsGr8iyfGGRJl8=", "ai/hub.js": "sha256-Ml3PbdeTH9oWJtZ8w1xeuVe/l2Dx28/aZ+YYWexWafA=", "ai/insights.js": "sha256-Thct0Craz9ZMqQSZY5ZBKbPDgScwAo+56e3fw0vXS5M=", "ai/intent.js": "sha256-JvTfTpUAXTKX1uthKTiJ6B7zlFbfoMvcAAbkMaOFXBk=", "ai/memory-tool.js": "sha256-kMtAbRohhgA+Oei8Eo1q6m1+pHZWA+xA25x6vAhNHqY=", "ai/memory.js": "sha256-brOrBP5yyxa+JDBAK88Se3UJ8JEkY/gc84dmvKxw0WA=", "ai/models.js": "sha256-6r3GZsyf5uExC6r+Uh52AzJBs99O7H6PkVjfaiv8+hI=", "ai/openai.svg": "sha256-V3GqmYMuoD+czaLX7Oz1hGTLQCF/wSoTIefM0XDXOuA=", "ai/panels.js": "sha256-oZQuELlVMwf7hlU89ATMDDPZf48PvpuDPCfWtWmKS/w=", "ai/proposal.js": "sha256-wP2YxsOv/xbty97qcxwBJNI+qi/ngqjd92ySeyxahKo=", "ai/render.js": "sha256-9VcpAvqxB13qBZqk0BMdh3oxAbTaa0KMxAXPnGERxNI=", "ai/routing.js": "sha256-SI1hHOwBVFJj0aGfbUNr3Quc97zvIyI0v0T/LT5JbFw=", "ai/shell.js": "sha256-BBqlcjKwDr2zqAkVGuJjoQt1cTZbpuBrj3gYUWYykhI=", "ai/store.js": "sha256-rzKgcFIoYm56oFgJS39EXIYElqvDGEiC3IBWP/UmAcc=", "ai/tools.js": "sha256-CGanBa+cX0eq4JmML32KrTn3hX+q6DX2MenjEmpO6Ds=", "ai/vendor/DOCUMENT-LICENSES.txt": "sha256-/9D5O5atT+UaXPTg1EwbxG8BIzcx4dAK46TYMo8u43o=", "ai/vendor/LICENSES.txt": "sha256-HWwXggADkpgdvMDk98HNRVzUA1LJ83TRWrTVj0Qb0uo=", "ai/vendor/office.js": "sha256-jwg8y8wX1cqYqbLaLVn4dx7aFpJA12rikhv9oFZtENQ=", "ai/vendor/pdf.js": "sha256-JGsIj0FDWWN+ZAN1Oh6BXKpL0g6cZFvkte9MifQFqvo=", "ai/vendor/pdf.worker.js": "sha256-iLKaZW7PCxBMLvG2IL4JnFI74qV/J/u4pCvaxrjJpMA=", "ai/vendor/text.js": "sha256-f6K6ZfgZ/5Ri/bJGsIUfQoy9zhTM9ZW7Go3wCqk25sk=", "ai/workout.js": "sha256-j1wdxOi8EFix7+pr0msUWLmbrQ81kXd3sqSqEBU4Ez0=", "alert.wav": "sha256-2mg+qMEvSqTPf3U/BGwBVfG9UKmGRzflXjfXFAwD1gk=", "app.js": "sha256-WbFftZSDkq44/6T1bhgrulOZGimmY6MlzQGJui1rLHw=", "appearance.js": "sha256-WPv/03CE+qmxQIptg2uF/nKIuR/cUyyVJMCv2RSyMOc=", "apple-touch-icon.png": "sha256-CBdGsycukGb2XQRPGnn1P9QiNIZzWXra06Bpw8SDjNI=", "backup-codec.js": "sha256-MgerGulD75LnKVE67JQb2FlS2mJ974PKJUnbwzTO7p8=", "backup.js": "sha256-DKCl0LoXy5llo3ATCZ0HTDrHqi7LWZUiC0cjr9GCQMM=", "bar.svg": "sha256-eYGo2USMughMelk6vVO4V8dqrLrbXzg1reqayT0Bh+s=", "base.css": "sha256-AepQvBOpQ/8uJVZX8/wNnrOaOAV1og7nek/iVyWjFdo=", "calendar.js": "sha256-nsqcfNR/9LTSzKGoWIec4GQnzyTp09pTBjjwOCXnxcA=", "catalog.js": "sha256-xchQEZYod/MPiv8ucLmIKx6qMXLgUwmoWSnBfiRY2Gs=", "chrome.webp": "sha256-FWnN/eJiqHmQqPVAOFm1aV8HmggF6gXV9n+K5RYSRd8=", "controls.js": "sha256-YMe2tM0TnywylFitNcGhXyjksSVDNEGt7H/ijv/B/p0=", "core.js": "sha256-AQmadSpsi0ehv511h2h4/l+Ncl+U889ah6UXipmK8io=", "cyrillic.woff2": "sha256-Htz9AK3SSrfT1WFcWB68/LBfGEkGeQktJe05VR26CGw=", "daily.js": "sha256-e+kAjktq+GAsf/84wQXtUkdav7OH/kxJM+rMVzq+mpw=", "detail.css": "sha256-O1zU9pz/qhjP+A381hQ/99d8ATUddTD9M5EW7vDGCLI=", "diary-photos.svg": "sha256-KhwSf1pHgf3fvlDCVNGCGFZxyrdPz232hotQsNttc8w=", "diary-tape.svg": "sha256-h85PAriPOxcQYjBTOBOcfk0LTOol8iOUSHkDepz+MS0=", "diary.css": "sha256-/9sIXIqQLAzKoA7HxrOCAqLW/8s6DrIwp5oQ1+q+SQA=", "diary.js": "sha256-dk3PUK46tsGfiTX32d0w6jsefhtiaggP9dxyuu5dBKg=", "editor.js": "sha256-u39u+bSTTXa8Oi/32lmxtjq+EzHrfpxvMWMHMkCqPKI=", "entitlement.js": "sha256-yM9vrlAmLievYuFUYvykET2mNsLjebWvODUwrg/oW80=", "food.js": "sha256-rq3hnafiC0u5S8c+V7Wk72CgTx8omifAPN9fQvFfv8o=", "forge-192.png": "sha256-dODqHA5jaT0YK/GhVvP6ZrJuuntsT23oYAJe/nbkQT8=", "forge-512.png": "sha256-Jf1v/S15pR5G1EItx5YqqEYbbwTz4u8nzUHpT6Xuz3s=", "forge.webp": "sha256-7BXXSm7VOuStwQrUG/hEcvNqRQxI+1+koBGRL9NGfhY=", "genesis.css": "sha256-5M/LNzccBBQa9QlHUn5wEnbgNDofPqtIvCDVdHvewSM=", "glass.js": "sha256-HO0PLf9LT/ICUpcBZjJemOwqHkkMmVpY1Lzt0xe5UfE=", "history.js": "sha256-kW9WHO2lCYE9bGUEHGJ3FtaQCNKjfpXbjsodw33n0Nk=", "home.css": "sha256-fensSxrXWekfU9auT2AL97btpy/5VG3Azav6m69lbYY=", "home.js": "sha256-ZAFyWsWS5zSz7yzCiuUBRyexUYlXaLBWg7D4QRDbTog=", "icons.js": "sha256-vir5br2ztMMZw+9k2+oGen9iPKgSVVor+V7cvUQu368=", "index.html": "sha256-uogfUP2mHytuDixi4l+QF6nTuTTQ7mMBJ5OBMX8E+Mg=", "latin.woff2": "sha256-dgc1Txx8Ov+qg9XvvHCzVSjV9KnSl29VN8IaX/ycqpA=", "life.js": "sha256-+LXdOyAqZDRXfzVaLd1FgViBbIB8kaDHNc5WjJIuOto=", "manifest.webmanifest": "sha256-REskOHjpk14w65pEp5xXzX7G+MLMPIjtGaApgH1qGIU=", "maskable.png": "sha256-wZQmeNFYLJcHAz3pWDGa1idBWzY2QaVpy+XQ8n+mQd8=", "nav.css": "sha256-/RQERrwtm9vuv8YMCL1PwB+byAVV2RN5Kh4kbBrq0Gw=", "nav.js": "sha256-1uIlZUG/0c2j69OK1w0iwcTH8GQH5rfdk+Gxgv/cb70=", "nutrition.js": "sha256-Xnc7xknI9myZE+QKN2byKqojQhUfU6Tqy1NJqCronLg=", "optics.js": "sha256-OmuUCOiI91dsA85cqsA8TSzdhyEVdSmSIBmi+m45a8I=", "overview.js": "sha256-xAnPdmdPM3L5QLmRue5lU53hDDChis8V8vyj08xqd4U=", "palette.css": "sha256-YByC+iUkNQE7yf8dOinY8voau2BiqhS17hZ8Di7A7/I=", "picker.js": "sha256-uBKMKf9kTFFT4Itxz5HfmPRE7fM+wtQqaPxcrrKdx28=", "premium.css": "sha256-VXodfzDiC+KwUhTd8b/Zm4LSf5x0CWatpXuJeMnHLls=", "premium.js": "sha256-YW3N+QW7Ye/kJeLTmTmbnfuV0XobZPe3VkcPdkuzbGM=", "profile.js": "sha256-WctLBduSQLaKd9gXGv9/cQIQERBx4AMWNd4hUHdhOo0=", "recovery.webp": "sha256-JhieEATrhQB4U3U9Bfi66cWLvK8zeRCYvC9AfAIrLYQ=", "schedule.js": "sha256-lkP7fNPKyBfcYalkslJsCctwf/EmYHOY2sXt39dX1/I=", "signals.js": "sha256-WJ/loryKplYo6ucYUuAfBCFGspY6fqeOAHI+6kqUvAg=", "solver.js": "sha256-Udi0yVHqtiM2zbztDZ65eeavIvSYk42Xg665JhYF7qU=", "stats.js": "sha256-NjDc25OK1+SdYMqN2KXMyeCJMdcfNaIFV2YhmCGSTD4=", "studio.css": "sha256-Q2TDxXgoOG95Sm3fCStm0e5d3Joz7u/jLUt7pxlYiv4=", "studio.js": "sha256-ioCxJNlij+ztQ/7T+BLSC2LSa3bl1VzjX3HZetBGhmU=", "themes.js": "sha256-mLvlu781+h0bp6VKeJO+fIaZN+5UBP4apcweUT03BO8=", "tools.js": "sha256-YEfJcsUrJ+pOYEznl4Bel1q9TvoIbK8a5v+BaTRz6ak=", "training.css": "sha256-g+XiHyGwEy49JZHLUcFryvHRXryzu+8Hdqe7dJVMB7s=", "training.js": "sha256-WMyFMBI3hCeoQlf7JYXwOZbHEKefIKtZfMAbMQ4WOkw=", "trend.svg": "sha256-/4PzYqi06644vNLXxDNiu0kkCn7n9CrMsbvyVaFoqu8=", "update.js": "sha256-40Br62DzUyBNtpw7pr4+4lz7IYgCrR06M5W+J30PtIs=", "validation.js": "sha256-pdv2NuyceHGeEhGL++jTbifTet6NmoKbyHQyUb7nWAg=", "vision.js": "sha256-MM31WjWimgrHy6u2ndcAgu7MlZ3REMUFcld62hxtbTE="}
const documents=new Map()
const valid=v=>typeof v==='string'&&/^kgrv-[a-z0-9-]{1,72}$/.test(v)
function asset(path,version=VERSION){
 const url=new URL(path,ROOT)
 if(/\.(html|js|css)$/.test(path))url.searchParams.set('v',version)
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
