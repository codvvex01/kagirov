const VERSION='kgrv-33-dev-e5aa9b8d02353ec5'
const FILES=[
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
const INTEGRITY={"OFL.txt": "sha256-W5MhpCmM/razQ1QWShw6/D2xFFaZhMUCubNdmI/VjFc=", "ai/access.js": "sha256-S/4/uRyhO5w06LNQYSLm3QzlkqheLlYgqSZzdEXdpTQ=", "ai/agent.js": "sha256-VJoiYXhxDIsMFFiIHNDnyWpRhxnGR+vkcGgcRJMDT1w=", "ai/api.js": "sha256-uKxp9e7w7Tf8smKyaTaKILaX8aPLpAWaahGi2zwrvSE=", "ai/attachments.js": "sha256-K1A5dllD2zjlkZUVVsNaEt29z5HxjBqSh2xm0bWfg6E=", "ai/chat.css": "sha256-lhGilypw4Cf2OBrdEa43USm0FbeFstCUl7veG4jROt4=", "ai/chat.js": "sha256-LMXiKpYXk1KIevuCOFLWH0OkI/1jOrXiEwGDL58YN8o=", "ai/claude.svg": "sha256-fCMvyA0KfoYeScK6/vqaZE93WLXF6crAJ4qGu/MIt64=", "ai/clipboard.js": "sha256-BgqNTrZtFJcru9mtyMbPPNihd/EX1KafqHJK28fHtic=", "ai/commands.js": "sha256-gQiN17cqUa12GhfNDe0M76ygeK8I9iZdYUMKaEkzSrY=", "ai/context.js": "sha256-I+tfgt1EF6RcvoY9YJbQFntI/lLnDPE36PHEXRQK9x0=", "ai/daily.js": "sha256-kYNS2oB5K8PYnkPNb1N10nfMaeHn8xEdIHvLGkFXXrU=", "ai/diagnostics.js": "sha256-fUmfF85YtYzHR/lVlz0qLfX93GOYxdMDSEcH3/PsoZQ=", "ai/documents.js": "sha256-X12Xjf6WkRj5IE2om35Rr9Ig45ZoeMluXAQvlBCB5Ao=", "ai/files.js": "sha256-1M1g0f77NxZYjbABMmsf7nlrAwxA6mN6AVA//PcN0RU=", "ai/hub.js": "sha256-55PNQtZjsl+VPb35EbjGjXJx3lQdk5t25TXbLXj75oU=", "ai/insights.js": "sha256-yBXwF11ljscS52hqHWSZOqhtj6ofyohbRrJ0sW18CXY=", "ai/intent.js": "sha256-yVS5exFiAi4Sp7OrFBb3jJ+8MmXlpqN402xeK4dYWok=", "ai/memory-tool.js": "sha256-/RnDbgk94HZ2QKGXrfKlbm8U/xzIEPXrlJfW35dmuQc=", "ai/memory.js": "sha256-dk4EIMnC5kntZxosRuBXe8Vhg4AYMIm+UCdvYaOZGfY=", "ai/models.js": "sha256-6r3GZsyf5uExC6r+Uh52AzJBs99O7H6PkVjfaiv8+hI=", "ai/openai.svg": "sha256-V3GqmYMuoD+czaLX7Oz1hGTLQCF/wSoTIefM0XDXOuA=", "ai/panels.js": "sha256-Cu2Nacev7AUOV06jTDN+VIJg/vz17hm29FnFkjuxHgY=", "ai/proposal.js": "sha256-kkVGzstri2QheTS1B/1giyIVFbnvV8wTkLojgtRR/Ps=", "ai/render.js": "sha256-GSBN/vSguYco8G082odxK7123d61T35f213yj+l/UIw=", "ai/routing.js": "sha256-6Bv7TmD99N1WmT1fUQk+2SRZxG+TFHxrYXge1S8TkbE=", "ai/shell.js": "sha256-mb6+8ZEqK7P7OgfclnaWndyG+0Ma1Sry5RZ2PtM9SV4=", "ai/store.js": "sha256-QbU1wY3wgKnC9r/a1xVHgZG2/FhS2vAIF6E2LLlqjj4=", "ai/tools.js": "sha256-oGuFqq1wat8h+44prSmtumNMGiAiFYyTlr9WvH8LdG8=", "ai/vendor/DOCUMENT-LICENSES.txt": "sha256-/9D5O5atT+UaXPTg1EwbxG8BIzcx4dAK46TYMo8u43o=", "ai/vendor/LICENSES.txt": "sha256-HWwXggADkpgdvMDk98HNRVzUA1LJ83TRWrTVj0Qb0uo=", "ai/vendor/office.js": "sha256-jwg8y8wX1cqYqbLaLVn4dx7aFpJA12rikhv9oFZtENQ=", "ai/vendor/pdf.js": "sha256-JGsIj0FDWWN+ZAN1Oh6BXKpL0g6cZFvkte9MifQFqvo=", "ai/vendor/pdf.worker.js": "sha256-iLKaZW7PCxBMLvG2IL4JnFI74qV/J/u4pCvaxrjJpMA=", "ai/vendor/text.js": "sha256-f6K6ZfgZ/5Ri/bJGsIUfQoy9zhTM9ZW7Go3wCqk25sk=", "ai/workout.js": "sha256-AXr5ODGvNhx+RGlVwPIQt1L3JlzkD3UPXzT5jUsrMtc=", "alert.wav": "sha256-2mg+qMEvSqTPf3U/BGwBVfG9UKmGRzflXjfXFAwD1gk=", "app.js": "sha256-COECkklQlWM24ka8KALDY24qNtDyPKTQ1W6cLPByJJ4=", "appearance.js": "sha256-IZe4Dkw4dXq1whrvkJgtQUoQbkMBVRZE5hPl3i1xoGE=", "apple-touch-icon.png": "sha256-CBdGsycukGb2XQRPGnn1P9QiNIZzWXra06Bpw8SDjNI=", "backup-codec.js": "sha256-MgerGulD75LnKVE67JQb2FlS2mJ974PKJUnbwzTO7p8=", "backup.js": "sha256-M9pUcpjsywx1U8x4FNolv+3wT1UrNt1dZ7pIlcgWQEg=", "bar.svg": "sha256-eYGo2USMughMelk6vVO4V8dqrLrbXzg1reqayT0Bh+s=", "base.css": "sha256-wZxOUaQ2JI0CWk9DOaTfhbsKAiwXJp7pCYC2panyhPs=", "calendar.js": "sha256-BJRgr6catGH4yX7K54uBJal5bYackw3EjEYuXidJn4s=", "catalog.js": "sha256-3SidNfijl5c9dTha3+5wbQFW07dgcNVILGg/US7u++k=", "chrome.webp": "sha256-FWnN/eJiqHmQqPVAOFm1aV8HmggF6gXV9n+K5RYSRd8=", "controls.js": "sha256-aQgQETZOMqG3VVBLu1gOWOwjaiI9fpi73sLM5eC5qg8=", "core.js": "sha256-WCQ9m+dPFgbUff3aja/nsrpX3TmuSLMTSCQU6UIvboU=", "cyrillic.woff2": "sha256-Htz9AK3SSrfT1WFcWB68/LBfGEkGeQktJe05VR26CGw=", "daily.js": "sha256-GHKAwfDY4hvITYjAUMh4kjQzM0l5G7RZX8qndoXWZrw=", "detail.css": "sha256-O1zU9pz/qhjP+A381hQ/99d8ATUddTD9M5EW7vDGCLI=", "diary-photos.svg": "sha256-KhwSf1pHgf3fvlDCVNGCGFZxyrdPz232hotQsNttc8w=", "diary-tape.svg": "sha256-h85PAriPOxcQYjBTOBOcfk0LTOol8iOUSHkDepz+MS0=", "diary.css": "sha256-/9sIXIqQLAzKoA7HxrOCAqLW/8s6DrIwp5oQ1+q+SQA=", "diary.js": "sha256-08XaDIWjyue9UM/M2Y+55aIhUHidFfVGWgQjKbCtCXg=", "editor.js": "sha256-v3eBKMkbZsm999xdgUkj4TDeXPt6axNjBCxy5vqqSBI=", "entitlement.js": "sha256-mXHtHaPmzKyMRKn+yeasJu3nCHX6D6uUHW6tjMM/8/o=", "food.js": "sha256-4iyxdMrT0cIqeOl6UPPulDOTM94uzZS5wteZDeGPo48=", "forge-192.png": "sha256-dODqHA5jaT0YK/GhVvP6ZrJuuntsT23oYAJe/nbkQT8=", "forge-512.png": "sha256-Jf1v/S15pR5G1EItx5YqqEYbbwTz4u8nzUHpT6Xuz3s=", "forge.webp": "sha256-7BXXSm7VOuStwQrUG/hEcvNqRQxI+1+koBGRL9NGfhY=", "genesis.css": "sha256-5M/LNzccBBQa9QlHUn5wEnbgNDofPqtIvCDVdHvewSM=", "glass.js": "sha256-HO0PLf9LT/ICUpcBZjJemOwqHkkMmVpY1Lzt0xe5UfE=", "history.js": "sha256-rlyKwPb7tDtRALsTDwEHVcKhMv/mnXBbiTRvw4VoCKg=", "home.css": "sha256-fensSxrXWekfU9auT2AL97btpy/5VG3Azav6m69lbYY=", "home.js": "sha256-JyfuA0YCbAVXP86OqitSgzojcSvckCvc0lQ4nf/EUQ8=", "icons.js": "sha256-vir5br2ztMMZw+9k2+oGen9iPKgSVVor+V7cvUQu368=", "index.html": "sha256-r5mj9VQRGGWBP0uXlKmKg76vYZLK06eSN6A2TV1EVcI=", "latin.woff2": "sha256-dgc1Txx8Ov+qg9XvvHCzVSjV9KnSl29VN8IaX/ycqpA=", "life.js": "sha256-GGUDrYqghzepdtnl0Kku+BkmCqMEpndsvNUR3HEHuNU=", "manifest.webmanifest": "sha256-REskOHjpk14w65pEp5xXzX7G+MLMPIjtGaApgH1qGIU=", "maskable.png": "sha256-wZQmeNFYLJcHAz3pWDGa1idBWzY2QaVpy+XQ8n+mQd8=", "nav.css": "sha256-/RQERrwtm9vuv8YMCL1PwB+byAVV2RN5Kh4kbBrq0Gw=", "nav.js": "sha256-tEPeEvNBl9liUqeZx+rx8hPklG8L1xQNDpwwc1ebrzE=", "nutrition.js": "sha256-bYLqRBTLRu32vc9nzHrz+i38tnkYr/QAb/TJWaz73s0=", "optics.js": "sha256-OmuUCOiI91dsA85cqsA8TSzdhyEVdSmSIBmi+m45a8I=", "overview.js": "sha256-4MNLZ1C38vteL2JsWPi1F1MQJVc6US+1dZlSNPXlu5E=", "palette.css": "sha256-YByC+iUkNQE7yf8dOinY8voau2BiqhS17hZ8Di7A7/I=", "picker.js": "sha256-P2iGpU4LH/ecUt32gz3V4gkQNazb4/t+ZtiNTe8WreA=", "policy.js": "sha256-cY/GhqD9Ct4eIyKUxNUZSoKj/+oeAoZgcGUO9U/bFk8=", "premium.css": "sha256-VXodfzDiC+KwUhTd8b/Zm4LSf5x0CWatpXuJeMnHLls=", "premium.js": "sha256-KiG2JDvDrC8kRCjAXtL7kcj0H9pHSecvSKM2JqvN25M=", "profile.js": "sha256-tKqTYMbvIFMuMKiyalj35GmI+/NDNBZzpHjFJkpt50k=", "recovery.webp": "sha256-JhieEATrhQB4U3U9Bfi66cWLvK8zeRCYvC9AfAIrLYQ=", "remote.js": "sha256-KnGzzwfmqRPE8sBF5Izqr/0mWmQKziEGtHk9IJCe0lA=", "schedule.js": "sha256-9zgRxlqipb4Z6oX9u/l4XWeaU48D74pMMyB+eMOGOoM=", "signals.js": "sha256-P1f87TAq4jDkm053Zz6YUsUIpc6pD6PVpqO2ra2sg3g=", "solver.js": "sha256-Udi0yVHqtiM2zbztDZ65eeavIvSYk42Xg665JhYF7qU=", "stats.js": "sha256-e3BrGAQoFclgjAfCdTFxl3uDIueeS0zT2IcHm1/piuk=", "studio.css": "sha256-Q2TDxXgoOG95Sm3fCStm0e5d3Joz7u/jLUt7pxlYiv4=", "studio.js": "sha256-0MpFmv3mNKsIZTsB2s8RUgyVm4aHkKhcJ3Q0eGEts4o=", "themes.js": "sha256-mLvlu781+h0bp6VKeJO+fIaZN+5UBP4apcweUT03BO8=", "tools.js": "sha256-TAvM/4pYLopsombgoDND31JvoKz18RgSBPY3/bYUfJg=", "training.css": "sha256-g+XiHyGwEy49JZHLUcFryvHRXryzu+8Hdqe7dJVMB7s=", "training.js": "sha256-pfpNmFl0GQq9AUmw17sWBrQvsdbVaQrFWAYVmiROHPQ=", "trend.svg": "sha256-/4PzYqi06644vNLXxDNiu0kkCn7n9CrMsbvyVaFoqu8=", "update.js": "sha256-cwgHcyahPmTGH5ULkD286b9QsnttXslSIP5H85zmPf4=", "validation.js": "sha256-LUk2jDzkzQOoG0u5qdxOKSQMLbD7CFv9zZA5D8WlDtQ=", "vision.js": "sha256-sDWujOc5HWsYgJFuMKaOa/bkZVjOo7hI9VqhLp+Fikw="}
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
