const VERSION='kgrv-31-9106c6b226c799d9'
const FILES=[
  "ai/memory-tool.js","ai/context.js","ai/hub.js","ai/memory.js","ai/tools.js","ai/agent.js","ai/access.js","ai/intent.js","ai/diagnostics.js","ai/insights.js","ai/routing.js",
  "update.js",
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
const INTEGRITY={"OFL.txt": "sha256-W5MhpCmM/razQ1QWShw6/D2xFFaZhMUCubNdmI/VjFc=", "ai/access.js": "sha256-S/4/uRyhO5w06LNQYSLm3QzlkqheLlYgqSZzdEXdpTQ=", "ai/agent.js": "sha256-Co70sQKcMNC8rwkK7rJjtQqbRwXIIeckxrPoTOftPxU=", "ai/api.js": "sha256-ZeKDsk+8GRyv/84OFcxFWTecDjs/gRaZctmBBovgpjw=", "ai/attachments.js": "sha256-wgfqlaedj+taAEZN54mTddLRvkXLYUIBCAyuS89ElVc=", "ai/chat.css": "sha256-lhGilypw4Cf2OBrdEa43USm0FbeFstCUl7veG4jROt4=", "ai/chat.js": "sha256-Uo1TPOK9dN2zWbjHm9wpSmp2/rW/erDagxCyFmnzLZc=", "ai/claude.svg": "sha256-fCMvyA0KfoYeScK6/vqaZE93WLXF6crAJ4qGu/MIt64=", "ai/clipboard.js": "sha256-tJWFrUhirFpIhna/Z0I5e+mTWqa1d/pDfSXguWfQ9Xg=", "ai/commands.js": "sha256-WSFpeQyVduLuEStRR53ShcQtvmt9VwESBO2jChcUV10=", "ai/context.js": "sha256-UXs84Z6UCcqLU9Z2dEWSWl82RUubKcmemAoRohbzYQI=", "ai/daily.js": "sha256-FYOe+d/XAahzchCUqCVTWzGxhT54OrtLyNwpW+Rc7+Y=", "ai/diagnostics.js": "sha256-14mq6OQoNI4kvZbfd7lgCKfusk/s6gfP3g5OMh9hNmM=", "ai/documents.js": "sha256-l/adRiEpro4ne8Sm4Uq3v+ii3QNH3TLPoMmeJatgdxE=", "ai/files.js": "sha256-e0DCxE6NkIbAV936fNO28NYFryPeHWKwHdqhzlU1Awk=", "ai/hub.js": "sha256-q0G2aq7DdYMnCfiCjdgwI3HqGAu0SfHz5ABjshj0D20=", "ai/insights.js": "sha256-unpjKXWxvLZFry1QCw9MKJqVApORCpn/MzNybN1Skk8=", "ai/intent.js": "sha256-yXx/Z4W4hzDmiOuPcImDDD/Owas4TenoaKFPaeyxR2I=", "ai/memory-tool.js": "sha256-Stm6yXq4TpZmZBi55S0+gonVKhrAezKEqqoSAq8Q+BM=", "ai/memory.js": "sha256-9HdT27xJ9HuoMkyq4hccTxTrJviWUa0jcG27HkvxJPk=", "ai/models.js": "sha256-6r3GZsyf5uExC6r+Uh52AzJBs99O7H6PkVjfaiv8+hI=", "ai/openai.svg": "sha256-V3GqmYMuoD+czaLX7Oz1hGTLQCF/wSoTIefM0XDXOuA=", "ai/panels.js": "sha256-5pUxRydGkZ04Fw7HUEVL1QechiePoSIh5vk7aA3Bgr4=", "ai/proposal.js": "sha256-zZJLvHTNpZoRL3Z31w96uzpKuMRiqzhoK3JccbwowqE=", "ai/render.js": "sha256-yZCn41RC3KXwiQxuAKEHESveGvb0jYn4uDh1/Pr/CFU=", "ai/routing.js": "sha256-p3nCYGLhB62Dgi5gRts8x8W2XVeiYSWZwj1HxDiY9+Q=", "ai/shell.js": "sha256-JsVhYxjBMhT4u5Cn+7Gl1q1ioT6pjshq8peHdn4BgaE=", "ai/store.js": "sha256-2Fze1HMg6ZuYgAm23bRAWIj/df3Y4EEJmoD6M9WKJZE=", "ai/tools.js": "sha256-1bgZsHDLK6P1FhyL7tU3Pep7ilfMgnguRwM4G0Oqebc=", "ai/vendor/DOCUMENT-LICENSES.txt": "sha256-/9D5O5atT+UaXPTg1EwbxG8BIzcx4dAK46TYMo8u43o=", "ai/vendor/LICENSES.txt": "sha256-HWwXggADkpgdvMDk98HNRVzUA1LJ83TRWrTVj0Qb0uo=", "ai/vendor/office.js": "sha256-jwg8y8wX1cqYqbLaLVn4dx7aFpJA12rikhv9oFZtENQ=", "ai/vendor/pdf.js": "sha256-JGsIj0FDWWN+ZAN1Oh6BXKpL0g6cZFvkte9MifQFqvo=", "ai/vendor/pdf.worker.js": "sha256-iLKaZW7PCxBMLvG2IL4JnFI74qV/J/u4pCvaxrjJpMA=", "ai/vendor/text.js": "sha256-f6K6ZfgZ/5Ri/bJGsIUfQoy9zhTM9ZW7Go3wCqk25sk=", "ai/workout.js": "sha256-z4zKY8v0gPoLuODc+EXn65jN+h639fZfBBbSIRdVNnw=", "alert.wav": "sha256-2mg+qMEvSqTPf3U/BGwBVfG9UKmGRzflXjfXFAwD1gk=", "app.js": "sha256-Y84PUn1VgYkO3iYQtCMjwtLApS1aK7prrj0Ux7pF8h8=", "appearance.js": "sha256-HKv8JBJvyX7nGBaZMTpaFuYCi9v3Dg4AQxYBo6+hZMA=", "apple-touch-icon.png": "sha256-CBdGsycukGb2XQRPGnn1P9QiNIZzWXra06Bpw8SDjNI=", "backup-codec.js": "sha256-MgerGulD75LnKVE67JQb2FlS2mJ974PKJUnbwzTO7p8=", "backup.js": "sha256-n21DKGSpjehUgr+T5rBtbsvFVYBlZB/9OIO+ZrXxvWU=", "bar.svg": "sha256-eYGo2USMughMelk6vVO4V8dqrLrbXzg1reqayT0Bh+s=", "base.css": "sha256-AepQvBOpQ/8uJVZX8/wNnrOaOAV1og7nek/iVyWjFdo=", "calendar.js": "sha256-ueWCF3X60PZJPSuaXpVsKBhjFAMr6DEzGfxf+ygywYs=", "catalog.js": "sha256-zMrZFfTEBGAqe5hvGPKjQJT4jMRLjUYGfN6Foi4OoRE=", "chrome.webp": "sha256-FWnN/eJiqHmQqPVAOFm1aV8HmggF6gXV9n+K5RYSRd8=", "controls.js": "sha256-Lg8/r4HkDRSaiGWtleMuZCRqR5c0REpm6jAf8C/N/8A=", "core.js": "sha256-JbGpaPM23yVy5Qzu+/226gXdGiDe3k1OvK0GHXsja1Y=", "cyrillic.woff2": "sha256-Htz9AK3SSrfT1WFcWB68/LBfGEkGeQktJe05VR26CGw=", "daily.js": "sha256-IoYNxYy2Vh8pHrWZL8f3zLfsQg1PrM5t03dR72CsuVI=", "detail.css": "sha256-O1zU9pz/qhjP+A381hQ/99d8ATUddTD9M5EW7vDGCLI=", "diary-photos.svg": "sha256-KhwSf1pHgf3fvlDCVNGCGFZxyrdPz232hotQsNttc8w=", "diary-tape.svg": "sha256-h85PAriPOxcQYjBTOBOcfk0LTOol8iOUSHkDepz+MS0=", "diary.css": "sha256-/9sIXIqQLAzKoA7HxrOCAqLW/8s6DrIwp5oQ1+q+SQA=", "diary.js": "sha256-paDhSMEJDSntvckXDdiCo3HBaRBsjoxCOzsLrseUrQ0=", "editor.js": "sha256-LrrFadDVJSs9MROmrQONeEXW/84MLgMDGsfp97XfwIk=", "food.js": "sha256-Irq8o9eEgpWc1E9RDsXmeMh6GZj8YR9phmBgNQgkziE=", "forge-192.png": "sha256-dODqHA5jaT0YK/GhVvP6ZrJuuntsT23oYAJe/nbkQT8=", "forge-512.png": "sha256-Jf1v/S15pR5G1EItx5YqqEYbbwTz4u8nzUHpT6Xuz3s=", "forge.webp": "sha256-7BXXSm7VOuStwQrUG/hEcvNqRQxI+1+koBGRL9NGfhY=", "genesis.css": "sha256-5M/LNzccBBQa9QlHUn5wEnbgNDofPqtIvCDVdHvewSM=", "glass.js": "sha256-HO0PLf9LT/ICUpcBZjJemOwqHkkMmVpY1Lzt0xe5UfE=", "history.js": "sha256-IFY+abeBMbG1IgaXmqaJ+xlsnc5baNm11cNb5jeLhIE=", "home.css": "sha256-fensSxrXWekfU9auT2AL97btpy/5VG3Azav6m69lbYY=", "home.js": "sha256-08tEggJmrl2a9JepH+AfucAZ8e2K+eoU6XgvcWFKVcY=", "icons.js": "sha256-vir5br2ztMMZw+9k2+oGen9iPKgSVVor+V7cvUQu368=", "index.html": "sha256-4t5tHtenzYwj/PB3NQ2zAcIE/d+5xMBPjM84XIAYdDY=", "latin.woff2": "sha256-dgc1Txx8Ov+qg9XvvHCzVSjV9KnSl29VN8IaX/ycqpA=", "life.js": "sha256-m/n5b5yggkIKh6zn115hkdlIPwRc6EXQaWrYka5desk=", "manifest.webmanifest": "sha256-REskOHjpk14w65pEp5xXzX7G+MLMPIjtGaApgH1qGIU=", "maskable.png": "sha256-wZQmeNFYLJcHAz3pWDGa1idBWzY2QaVpy+XQ8n+mQd8=", "nav.css": "sha256-/RQERrwtm9vuv8YMCL1PwB+byAVV2RN5Kh4kbBrq0Gw=", "nav.js": "sha256-daVHhXjnYoK83JFoWpTCvBR4WITp+Fs/WuBKm4NXruo=", "nutrition.js": "sha256-ACUgoDDMsezVvG8f9FqpWBOydbjxfMpYsWhUe5E89QM=", "optics.js": "sha256-OmuUCOiI91dsA85cqsA8TSzdhyEVdSmSIBmi+m45a8I=", "overview.js": "sha256-g69MXb+3mL8NtEot6bCJPuhG2XZ3CFFNQ53aRcNun24=", "palette.css": "sha256-YByC+iUkNQE7yf8dOinY8voau2BiqhS17hZ8Di7A7/I=", "picker.js": "sha256-pkbp9iXiCyfwYZkTeZFzF3rEn9D3kaqZOgBeGUNXZfo=", "profile.js": "sha256-f1UDyo2SER3jTTP09zIaYIYhcow14FYyoJH9tUe8Rbk=", "recovery.webp": "sha256-JhieEATrhQB4U3U9Bfi66cWLvK8zeRCYvC9AfAIrLYQ=", "schedule.js": "sha256-FImGb9CUUNUXrczkUn3zR6VQdvSjQfBiKIzbzTx9YMs=", "signals.js": "sha256-GlCx6MxcDKlfpinv94jjvjfsQlvznId+MWp3dATCb7o=", "solver.js": "sha256-Udi0yVHqtiM2zbztDZ65eeavIvSYk42Xg665JhYF7qU=", "stats.js": "sha256-15FyVNyb4T5PFi2e1PMpQTv0uiKWst1X+3bgyxlwLdc=", "studio.css": "sha256-Q2TDxXgoOG95Sm3fCStm0e5d3Joz7u/jLUt7pxlYiv4=", "studio.js": "sha256-Fx6gqR3eGVNTA4Eua6KlfEeowopdITC2ZYVq8lHkrZU=", "themes.js": "sha256-mLvlu781+h0bp6VKeJO+fIaZN+5UBP4apcweUT03BO8=", "tools.js": "sha256-c43Q1OCTyuHWHnrnaO+917Gi6iOkPrhGRp6TF1+YUDY=", "training.css": "sha256-g+XiHyGwEy49JZHLUcFryvHRXryzu+8Hdqe7dJVMB7s=", "training.js": "sha256-EZJYrBbolX8KQR1Q8aZ+YUJqFakHijdTwbIfrDCz7xI=", "trend.svg": "sha256-/4PzYqi06644vNLXxDNiu0kkCn7n9CrMsbvyVaFoqu8=", "update.js": "sha256-zNdhma1cYMupJ4WTnxdBZJ7aJXMzSLc/MoKuq5OFVw4=", "validation.js": "sha256-w/VVz12vTN8BPoxqGTkKgO1423p6gxmOxJ8j7ET0wq8=", "vision.js": "sha256-RkcvU1iuuqUFXd3qQcTcSG0p39OOtN57tKS+RvYx500="}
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
