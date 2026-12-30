const VERSION='kgrv-33-23d6f9f5b18fcd07'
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
const INTEGRITY={"OFL.txt": "sha256-W5MhpCmM/razQ1QWShw6/D2xFFaZhMUCubNdmI/VjFc=", "ai/access.js": "sha256-S/4/uRyhO5w06LNQYSLm3QzlkqheLlYgqSZzdEXdpTQ=", "ai/agent.js": "sha256-SR2KITpDbTYcZWSIclB3h0ZvIKym7MBiQjMyT2+H8Ek=", "ai/api.js": "sha256-0103HeiF5VWYdHDk2eVEKUIizk/i5sbjZ1xtow1xb40=", "ai/attachments.js": "sha256-5QdHmjEDRPYHSCuJlJNGNtfyl+RqaTjL9BiqkT7lPE4=", "ai/chat.css": "sha256-lhGilypw4Cf2OBrdEa43USm0FbeFstCUl7veG4jROt4=", "ai/chat.js": "sha256-ESau4AcPn4mHJNDlIu+qO1C8OkTYM4ts4zbpbKpGD3U=", "ai/claude.svg": "sha256-fCMvyA0KfoYeScK6/vqaZE93WLXF6crAJ4qGu/MIt64=", "ai/clipboard.js": "sha256-VYXRRFgOUCwVGMjLKsfVKdLBveLtLVlLY0iQcAbsdqQ=", "ai/commands.js": "sha256-WysSVaDQf/cwfhmHds+F8hLc16DMvEoGPdnJVzidafA=", "ai/context.js": "sha256-JSW5w0kW1KL9rC/FqEg6oDnEw58H18vMRAwhj73xhyA=", "ai/daily.js": "sha256-5AhsNNGp0xJmR2UIMKlhE4ppBlYDFZ+H2z7ryE9VD40=", "ai/diagnostics.js": "sha256-02053olCzvo5tDA598OLjz+3sG9jPjcvR1ByG8wpi9c=", "ai/documents.js": "sha256-NCbos6XdOmaxQFCqoe7P+Q4JibyYhGMdaM1Vyl2bLqI=", "ai/files.js": "sha256-foQsbRc0NmBPXUau5hpIDnxLZ9l02Ma/rAI/CRmenDA=", "ai/hub.js": "sha256-KQICyitO3FS/LErB+OvS9U0SQ+iCzLUl7cAej4mz7f8=", "ai/insights.js": "sha256-cPdtxQbGxZ97DMI4Q6MtI9sTnYDrgnTcmAILSTi7ftg=", "ai/intent.js": "sha256-v/HzDeb22k6++rr1ILlaqJoQsf+qu3wN7OXWDUQNw2s=", "ai/memory-tool.js": "sha256-FLmgcIolMbKgJOcgvou6ghRWRfO5CR8Cn9KMkGyzsRI=", "ai/memory.js": "sha256-G45bv/7V48mUIGJGy/UtaI/NgrQpJ8vbFOSj/x10TUM=", "ai/models.js": "sha256-6r3GZsyf5uExC6r+Uh52AzJBs99O7H6PkVjfaiv8+hI=", "ai/openai.svg": "sha256-V3GqmYMuoD+czaLX7Oz1hGTLQCF/wSoTIefM0XDXOuA=", "ai/panels.js": "sha256-iG/9Tkvh5BvbxFAV2Aot68PKr1ZJlF1dqCaVj5UKMwI=", "ai/proposal.js": "sha256-w424Z1QZ2hs757AeDRua75nLMGBu0XaKBBR1gTQTl4w=", "ai/render.js": "sha256-/EYY9tSjopfE9sxhJ+ifMfM5Q2+WHU0KY5W828OTLug=", "ai/routing.js": "sha256-H6jF5ZhboQQn8U04uFejHi+J9DJzxOEqqdK5c+NrPec=", "ai/shell.js": "sha256-gGm39fFFSNpkvtLND19YvX3twOkCBB+n5mbHjR8awVI=", "ai/store.js": "sha256-zsE1NYOZ/R8Fhq7tcIaKWhahlG99lbsaQd4AQV1LIYs=", "ai/tools.js": "sha256-HyqmLZt80lU0AtwrqOvvPrDOV24Xhpe1oYuUUoQ60Kk=", "ai/vendor/DOCUMENT-LICENSES.txt": "sha256-/9D5O5atT+UaXPTg1EwbxG8BIzcx4dAK46TYMo8u43o=", "ai/vendor/LICENSES.txt": "sha256-HWwXggADkpgdvMDk98HNRVzUA1LJ83TRWrTVj0Qb0uo=", "ai/vendor/office.js": "sha256-jwg8y8wX1cqYqbLaLVn4dx7aFpJA12rikhv9oFZtENQ=", "ai/vendor/pdf.js": "sha256-JGsIj0FDWWN+ZAN1Oh6BXKpL0g6cZFvkte9MifQFqvo=", "ai/vendor/pdf.worker.js": "sha256-iLKaZW7PCxBMLvG2IL4JnFI74qV/J/u4pCvaxrjJpMA=", "ai/vendor/text.js": "sha256-f6K6ZfgZ/5Ri/bJGsIUfQoy9zhTM9ZW7Go3wCqk25sk=", "ai/workout.js": "sha256-/AUCZHdRlHSxpf13I1QdmH3pfnKgAz6Dh16O6ahRNFE=", "alert.wav": "sha256-2mg+qMEvSqTPf3U/BGwBVfG9UKmGRzflXjfXFAwD1gk=", "app.js": "sha256-b5WWfQ+sSsrQvtqEFvQMPxyZn4bhLVocmfS1BLUC5UY=", "appearance.js": "sha256-Xd8YFyga8nmfGgCpBh2ELjg/Dr5UcfixH0EJylMfvvc=", "apple-touch-icon.png": "sha256-CBdGsycukGb2XQRPGnn1P9QiNIZzWXra06Bpw8SDjNI=", "backup-codec.js": "sha256-MgerGulD75LnKVE67JQb2FlS2mJ974PKJUnbwzTO7p8=", "backup.js": "sha256-3j7H7/ZwaSOzB/mUE+kpMpWlxItWO8dsh9GL+zV7ngg=", "bar.svg": "sha256-eYGo2USMughMelk6vVO4V8dqrLrbXzg1reqayT0Bh+s=", "base.css": "sha256-wZxOUaQ2JI0CWk9DOaTfhbsKAiwXJp7pCYC2panyhPs=", "calendar.js": "sha256-TGebkMo7QA6srUmau2qepqbJxlL/sL/V4Vxg1H/hL3w=", "catalog.js": "sha256-knY8V4lVQEH+3pJ4IHOziriU6kYGn8HNJB4NULAxQuo=", "chrome.webp": "sha256-FWnN/eJiqHmQqPVAOFm1aV8HmggF6gXV9n+K5RYSRd8=", "controls.js": "sha256-kg7Q9Yo/Qwkt5ypXdD19Gej95I93GgT9r+9K1hw51Jo=", "core.js": "sha256-sEWdu9JdO1oKrrg4JNUIBWrgfFqP9GFxX5L6WvmvZpY=", "cyrillic.woff2": "sha256-Htz9AK3SSrfT1WFcWB68/LBfGEkGeQktJe05VR26CGw=", "daily.js": "sha256-2Bv3+x+2l78refV/0rBUBtNUuMJW7pb/ZcsEjdK63Nc=", "detail.css": "sha256-O1zU9pz/qhjP+A381hQ/99d8ATUddTD9M5EW7vDGCLI=", "diary-photos.svg": "sha256-KhwSf1pHgf3fvlDCVNGCGFZxyrdPz232hotQsNttc8w=", "diary-tape.svg": "sha256-h85PAriPOxcQYjBTOBOcfk0LTOol8iOUSHkDepz+MS0=", "diary.css": "sha256-/9sIXIqQLAzKoA7HxrOCAqLW/8s6DrIwp5oQ1+q+SQA=", "diary.js": "sha256-cx8P8TSBP438biSPB5yH3/lGHfALIe2916e0KIRIDjM=", "editor.js": "sha256-OUxdtBXBM2ZEpqTor0KeCNmV3xEdQNxm8ESagzPpgPU=", "entitlement.js": "sha256-fNyeUEOZbehN/mS0f1ksA5olkPDFB3U56/2JmHIYj5s=", "food.js": "sha256-0i7sBFOD8Y4fJO8LfDOGSKxWNymwf0qI5TOfskWEHcE=", "forge-192.png": "sha256-dODqHA5jaT0YK/GhVvP6ZrJuuntsT23oYAJe/nbkQT8=", "forge-512.png": "sha256-Jf1v/S15pR5G1EItx5YqqEYbbwTz4u8nzUHpT6Xuz3s=", "forge.webp": "sha256-7BXXSm7VOuStwQrUG/hEcvNqRQxI+1+koBGRL9NGfhY=", "genesis.css": "sha256-5M/LNzccBBQa9QlHUn5wEnbgNDofPqtIvCDVdHvewSM=", "glass.js": "sha256-HO0PLf9LT/ICUpcBZjJemOwqHkkMmVpY1Lzt0xe5UfE=", "history.js": "sha256-T/xOHQ/T/Oz4SuP5PWeBHh/Xc+4JLUoyzZuT60auPoE=", "home.css": "sha256-fensSxrXWekfU9auT2AL97btpy/5VG3Azav6m69lbYY=", "home.js": "sha256-dLF0W91BSCrW4iV+VopvYAMqBmYSUn9oB7cvpeZBC/c=", "icons.js": "sha256-vir5br2ztMMZw+9k2+oGen9iPKgSVVor+V7cvUQu368=", "index.html": "sha256-r7Y2F6KeMua1ic8QhJYUIw7NNnNCEBWZwJUr901J2aU=", "latin.woff2": "sha256-dgc1Txx8Ov+qg9XvvHCzVSjV9KnSl29VN8IaX/ycqpA=", "life.js": "sha256-yT2/1SN541lDo76WYUmF1cLU2DMQvrFo5EFgmAznfmQ=", "manifest.webmanifest": "sha256-REskOHjpk14w65pEp5xXzX7G+MLMPIjtGaApgH1qGIU=", "maskable.png": "sha256-wZQmeNFYLJcHAz3pWDGa1idBWzY2QaVpy+XQ8n+mQd8=", "nav.css": "sha256-/RQERrwtm9vuv8YMCL1PwB+byAVV2RN5Kh4kbBrq0Gw=", "nav.js": "sha256-IjjDmTam6Fd+rkGKKfo3kcsF9Uv5ZgGbdqbVjHZGg30=", "nutrition.js": "sha256-cxyrymsPSWgEur0vxrU1MFRHMlEaCky4Cx+Z8RFWyFY=", "optics.js": "sha256-OmuUCOiI91dsA85cqsA8TSzdhyEVdSmSIBmi+m45a8I=", "overview.js": "sha256-IMCcryEe/j3QmYW7RIZHEol9GNKi2hRVrbwz1xbG5hQ=", "palette.css": "sha256-YByC+iUkNQE7yf8dOinY8voau2BiqhS17hZ8Di7A7/I=", "picker.js": "sha256-U02Y5GO0AMQ3ozokWdpBFo9CaVzW8cesvrV/sAFEv0M=", "policy.js": "sha256-UrGaqBCZWORIx2hIGo/wTkLxNCsDpauSFLPKQwDW46M=", "premium.css": "sha256-VXodfzDiC+KwUhTd8b/Zm4LSf5x0CWatpXuJeMnHLls=", "premium.js": "sha256-1VJpfQJCo35FBcX1StETjjDtDYa94OVJa0HL7DDInHg=", "profile.js": "sha256-ikwJFmLgq2YrPuDRHLET54E5iSalLd9bGXTgBFcVhZk=", "recovery.webp": "sha256-JhieEATrhQB4U3U9Bfi66cWLvK8zeRCYvC9AfAIrLYQ=", "remote.js": "sha256-lkPOPBHwUiOPDjo2wNTKgImKQmVnrrLa3J91AkJk3lc=", "schedule.js": "sha256-XYACiDnpXgtqC4Nt6hbzG5jowcVngu7ypALJUQ59+Lg=", "signals.js": "sha256-+fgK7esaYstk6EDOMAQirn1yQ9Z7BGFuvOZc9CGuQV0=", "solver.js": "sha256-Udi0yVHqtiM2zbztDZ65eeavIvSYk42Xg665JhYF7qU=", "stats.js": "sha256-bTbdrfFuUA5taLxk6R7Zi2Pqhx9o+tsFTyDM9OakpXE=", "studio.css": "sha256-Q2TDxXgoOG95Sm3fCStm0e5d3Joz7u/jLUt7pxlYiv4=", "studio.js": "sha256-qwn1hsnWdRKMYJ+/02ml3M9f/4VjNjYdUqSKvmwy4yI=", "themes.js": "sha256-mLvlu781+h0bp6VKeJO+fIaZN+5UBP4apcweUT03BO8=", "tools.js": "sha256-zZvl7l/tRTpDczTKtuJDz/9klo3hXRDfmx466Y8m7mY=", "training.css": "sha256-g+XiHyGwEy49JZHLUcFryvHRXryzu+8Hdqe7dJVMB7s=", "training.js": "sha256-EyvWIMjeNX0PL8kNEkagyDlh8HqLHYQAM0yCgoceyOk=", "trend.svg": "sha256-/4PzYqi06644vNLXxDNiu0kkCn7n9CrMsbvyVaFoqu8=", "update.js": "sha256-O6z7yrsyKmfj7c23zXkoVY/QQY2vEdRhjrDx2TOlE4I=", "validation.js": "sha256-7jW98Fxycip5vTQZEbcA0YwVhLWm7vvArUzG2qmPFEA=", "vision.js": "sha256-OXBXPsuutMxF9MKMM7MFAGRYHwftS8GDQD7zvPgXGEU="}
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
