"""Run after npm run build, from repository root."""
import json,shutil,threading,statistics
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
results={'dom':[],'solid':[]}
def measure(page,kind):
 page.goto('http://127.0.0.1:'+str(server.server_port)+'/engine/dist/?'+kind)
 page.wait_for_selector('[data-ready]')
 page.wait_for_timeout(350)
 return page.evaluate("""()=>{
 const q=s=>document.querySelector(s),data={}
 data.ready=performance.getEntriesByName('mounted')[0].startTime
 data.bytes=performance.getEntriesByType('resource').reduce((n,r)=>n+r.encodedBodySize,0)
 const type=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))}
 const text=q('textarea'),grams=q('#grams'),tabs=[...document.querySelectorAll('[data-tab]')]
 const options=q('#options'),close=q('dialog button')
 const tests={draft:i=>type(text,'я'.repeat(i*10)),mass:i=>type(grams,String(i+1)),list:i=>tabs[i%5].click(),dialog:i=>i%2?close.click():options.click()}
 for(const [name,fn] of Object.entries(tests)){
  const samples=[]
  for(let i=0;i<120;i++){
   const start=performance.now();fn(i);void document.body.offsetHeight
   if(i>=20)samples.push(performance.now()-start)
  }
  data[name]=samples.sort((a,b)=>a-b)[94]
 }
 if(q('li').textContent!=='Тренировка 201'||q('output').textContent!=='1190'||q('b').textContent!=='612 ккал'||q('dialog').open)throw Error('Different output')
 data.heap=performance.memory.usedJSHeapSize
 return data
}""")
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-precise-memory-info'])
 for i in range(5):
  for kind in (['dom','solid'] if i%2 else ['solid','dom']):
   p=b.new_page(viewport=dict(width=360,height=680),is_mobile=True,has_touch=True,device_scale_factor=1.5)
   p.set_default_timeout(6000)
   p.on('pageerror',lambda e:print(e))
   results[kind].append(measure(p,kind))
   p.close()
 b.close()
server.shutdown()
Path('out/experiment.json').write_text(json.dumps(results,indent=2))
for kind,runs in results.items():
 print('TRIAL',kind,{k:round(statistics.median(r[k] for r in runs),3) for k in runs[0]})
