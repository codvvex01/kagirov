"""Usage: python engine/profile.py legacy2 legacy3 /tmp/kgrv-ai-test"""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import sys,os,shutil,tempfile,threading,statistics,json,gzip
from pathlib import Path
from playwright.sync_api import sync_playwright
from collections import Counter
out=Path('out').resolve()
out.mkdir(exist_ok=True)
roots=[Path(arg).resolve() for arg in sys.argv[1:]]
work=tempfile.TemporaryDirectory()
os.chdir(work.name)
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/kgrv-ai-test/'
def run(browser,root,idx):
 dest=Path('kgrv-ai-test')
 dest.unlink(missing_ok=True)
 dest.symlink_to(root,target_is_directory=True)
 version=(root/'sw.js').read_text().split("'")[1]
 context=browser.new_context(viewport=dict(width=360,height=680),is_mobile=True,has_touch=True,device_scale_factor=1.5)
 p=context.new_page()
 p.set_default_timeout(10000)
 p.on('pageerror',lambda e:print('PAGE',e))
 context.route('https://**',lambda route:route.abort())
 js=p.evaluate
 p.add_init_script("""window.longTasks=[];new PerformanceObserver(l=>longTasks.push(...l.getEntries().map(e=>e.duration))).observe({type:'longtask',buffered:true})""")
 m={}
 for phase in ['cold','warm']:
  p.goto(url)
  p.wait_for_selector('#cal')
  m[phase]=js('performance.now()')
  m[phase+'DCL']=js('performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd')
  js('navigator.serviceWorker.ready')
  if phase=='cold':
   m.update(js("""async version=>{
    const {state,id,save,today}=await import('./core.js'+(version.includes('22-test')?'':'?v='+version))
    for(let i=0;i<500;i++){
     const item=structuredClone(state.programs[0].days[0])
     Object.assign(item.exercises[0].sets[0],{weight:27.5,done:true})
     state.history.push({...item,id:id(),date:today(),started:Date.now()-i*86400000,duration:45})
    }
    const start=performance.now();await save()
    const write=performance.now()-start
    return {write,storage:(await navigator.storage.estimate()).usage,rows:state.history.length}
   }""",version))
 session=context.new_cdp_session(p)
 trace=[]
 done=[]
 if idx==0:
  session.on('Tracing.dataCollected',lambda e:trace.extend(e['value']))
  session.on('Tracing.tracingComplete',lambda e:done.append(True))
  session.send('Tracing.start',{'categories':'devtools.timeline,blink.user_timing,v8,cc','transferMode':'ReportEvents'})
 js("""()=>{
  window.framesMs=[];window.timings={};let last=0
  requestAnimationFrame(function tick(t){if(last)framesMs.push(t-last);last=t;requestAnimationFrame(tick)})
  addEventListener('click',e=>{const key=e.target.closest('[data-tab]')?'tabs':'other',at=performance.now()
   requestAnimationFrame(()=>requestAnimationFrame(()=>(timings[key]??=[]).push(performance.now()-at)))
  },true)
 }""")
 for i in [1,2,3,4,0]*2:
  p.click('[data-tab="'+str(i)+'"]')
  p.wait_for_timeout(90)
 p.click('#cal')
 p.wait_for_timeout(300)
 p.click('.sheetClose')
 js("async()=>{const el=document.querySelector('#app');for(let i=0;i<32;i++){el.scrollTop=i*25;await new Promise(requestAnimationFrame)}el.scrollTop=0}")
 r=p.locator('.nav-rail').bounding_box()
 x=r['x']+.1*r['width'];y=r['y']+r['height']/2
 p.mouse.move(x,y);p.mouse.down()
 p.mouse.move(x+r['width']*.45,y,steps=50)
 p.mouse.move(x,y,steps=10);p.mouse.up()
 p.wait_for_timeout(300)
 p.click('[data-tab="0"]')
 p.click('[data-ai=claude]' if '22-test' in version else '.intelligence')
 p.click('[data-action=local]')
 p.wait_for_selector('.aiComposer textarea:enabled')
 m['empty']=js("()=>{const t=document.querySelector('.aiComposer textarea');return [t.clientWidth,t.scrollHeight,t.clientHeight]}")
 m['input']=js("""async()=>{
  let t=document.querySelector('.aiComposer textarea'),times=[]
  for(let i=1;i<=35;i++){let s=performance.now();t.value+='строка ';t.dispatchEvent(new Event('input',{bubbles:true}));await new Promise(requestAnimationFrame);times.push(performance.now()-s)}
  return times
 }""")
 p.click('[data-action=back]')
 m['decode']=js("""async()=>{
 const canvas=document.createElement('canvas');canvas.width=2800;canvas.height=1900
 const b=await new Promise(ok=>canvas.toBlob(ok,'image/jpeg'))
 const start=performance.now(),image=await createImageBitmap(b);image.close();return performance.now()-start
 }""")
 m.update(js("()=>({frames:framesMs,longTasks,timings,heap:performance.memory.usedJSHeapSize,nodes:document.querySelectorAll('*').length})"))
 if idx==0:
  session.send('Tracing.end')
  for _ in range(100):
   if done:break
   p.wait_for_timeout(50)
  assert done and trace
  totals=Counter()
  for e in trace:
   if e.get('dur') and e['name'] in ['Layout','UpdateLayoutTree','Paint','CompositeLayers','Commit','MinorGC','MajorGC','RasterTask','DrawFrame']:totals[e['name']]+=e['dur']/1000
  m['traceMs']=dict(totals)
  with gzip.open(out/(version+'.json.gz'),'wt') as f:json.dump({'traceEvents':trace},f)
 context.close()
 return m
report={r.name:[] for r in roots}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-precise-memory-info'])
 for i in range(3):
  for root in roots[i:]+roots[:i]:
   m=run(b,root,i)
   report[root.name].append(m)
   print('PROFILE',root.name,i,m['empty'])
   (out/'measurements.json').write_text(json.dumps(report,indent=2))
 b.close()
server.shutdown()
for name,rows in report.items():
 samples=sorted(t for r in rows for t in r['frames'])
 pct=lambda p:round(samples[int((len(samples)-1)*p)],2)
 print('METRIC',name,{k:round(statistics.median(r[k] for r in rows),2) for k in ('cold','warm','write','heap','decode')},'p50/p95/p99',pct(.5),pct(.95),pct(.99),'over25',sum(x>25 for x in samples),len(samples),'longTasks',sum(len(r['longTasks']) for r in rows))
