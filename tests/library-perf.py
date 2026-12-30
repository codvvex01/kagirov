"""Local Chromium measurements for two generated TEST sites. No external traffic."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import os,json,threading,sys,tempfile,shutil,statistics
from pathlib import Path
from playwright.sync_api import sync_playwright
versions=list(map(lambda s:Path(s).resolve(),sys.argv[1:]))
work=tempfile.TemporaryDirectory()
os.chdir(work.name)
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(server.server_port)+'/kgrv-ai-test/'
def quant(a):
 a=sorted(a)
 return [round(a[int(q*(len(a)-1))],2) for q in [.5,.95,.99,1]]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which("chromium"))
 for site in versions:
  cold=[];sport=[]
  for i in range(5):
   tmp=Path('next');tmp.symlink_to(site,target_is_directory=True);tmp.replace('kgrv-ai-test')
   p=b.new_page(viewport=dict(width=390,height=844),service_workers='block',has_touch=True,is_mobile=True)
   p.route('https://**',lambda route:route.fulfill(status=503,body='{}',headers={'Access-Control-Allow-Origin':'*'}))
   p.add_init_script("""window.longTasks=[];new PerformanceObserver(l=>longTasks.push(...l.getEntries().map(e=>e.duration))).observe({type:'longtask'})""")
   p.goto(url,wait_until='domcontentloaded')
   p.wait_for_selector('#cal')
   cold.append(p.evaluate('performance.now()'))
   sport.append(p.evaluate("""async()=>{
    const now=performance.now()
    document.querySelector('[data-tab="1"]').click()
    while(!document.querySelector('.tr-head'))await new Promise(r=>requestAnimationFrame(r))
    return performance.now()-now
   }"""))
   if i<4:p.context.close()
  print(site.name,'n=5 cold',cold,'sport',sport,flush=True)
  if '34-test' in p.evaluate("document.querySelector('script[type=module]').src"):
   print('library open',p.evaluate("""async()=>{
    window.v=new URL(document.querySelector('script[type=module]').src).search
    const t=performance.now()
    await (await import('./library/view.js'+v)).openLibrary()
    return performance.now()-t
   }"""),flush=True)
   result=p.evaluate("""async()=>{
    const l=await (await import('./library/search.js'+v)).library()
    const samples=[],input=[],qs=['Жим лёжа','тяга блока','Бенч пресс','сгибание','press','Молотки','верх груди','пронация','присед','гирей','жим гантлей','V-Squat','Приседания со штангой','Армрестлинг','Жим штанги','предплечья']
    const frame=()=>new Promise(r=>requestAnimationFrame(r))
    for(let i=0;i<160;i++){
     if(!(i%5))await frame()
     const t=performance.now()
     l.searchExercises(qs[i%qs.length])
     samples.push(performance.now()-t)
    }
    const el=document.querySelector('.ex-lib input')
    for(let i=0;i<48;i++){
     await frame()
     const t=performance.now()
     el.value=qs[i%qs.length];el.dispatchEvent(new Event('input'))
     input.push(performance.now()-t)
    }
    el.value='';el.dispatchEvent(new Event('input'))
    const root=document.querySelector('.ex-page')
    let last=await frame(),d=[]
    for(let i=0;i<120;i++){
     root.scrollTop+=46
     const now=await frame()
     d.push(now-last);last=now
    }
    return {samples,input,d,longTasks,tiles:document.querySelectorAll('.ex-tile').length}
   }""")
   print({k:quant(a) if k in ['d','samples','input'] else a for k,a in result.items()},flush=True)
  p.context.close()
 b.close()
