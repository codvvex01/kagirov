"""Chromium / loopback only. Supply two static Pages directories in order."""
import os,sys,shutil,json,threading,math
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def translate_path(self,path):
  local=Path(super().translate_path(path))
  base=Path.cwd()/'kgrv-ai-test'
  return str(folder/local.relative_to(base)) if local.is_relative_to(base) else str(folder/'missing')
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
site=f'http://127.0.0.1:{server.server_port}/kgrv-ai-test/'
def quant(a):
 a=sorted(a)
 return [round(a[math.ceil(q*len(a))-1],1) for q in [.5,.95,.99]]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-precise-memory-info'])
 for path in sys.argv[1:]:
  folder=Path(path).resolve()
  c=b.new_context(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
  c.route('https://**',lambda route:route.abort())
  p=c.new_page()
  p.add_init_script("""window.long=[];new PerformanceObserver(x=>long.push(...x.getEntries().map(r=>r.duration))).observe({type:'longtask'})""")
  p.goto(site)
  p.wait_for_selector('#cal')
  js=p.evaluate
  cold=js("performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd")
  js('navigator.serviceWorker.ready')
  p.reload()
  p.wait_for_selector('#cal')
  js("""async()=>{
    window.v=new URL(document.querySelector('script[type=module]').src).searchParams.get('v')
    const db=await import('./ai/store.js?v='+v)
    const chat=db.newChat('claude')
    chat.count=600
    const messages=Array.from({length:600},(_,i)=>[i,{role:i%2?'assistant':'user',content:'Тест '.repeat(120),time:Date.now()}])
    await db.saveChat(chat,messages)
    window.tick=()=>new Promise(requestAnimationFrame)
    window.sample=async(n)=>{let r=[],a=await tick();while(n--){const b=await tick();r.push(b-a);a=b}return r}
  }""")
  boot=js("performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd")
  tabs=js("""async()=>{
   let times=[]
   for(let i=0;i<30;i++){
    const el=document.querySelector('[data-tab="'+((i+1)%5)+'"]')
    const t=performance.now()
    el.click()
    while(!document.querySelector(['#cal','.tr-days','.intake','.agenda','#modules'][(i+1)%5])){if(performance.now()-t>2500)throw Error('tab');await tick()}
    await tick();times.push(performance.now()-t)
   }
   return times
  }""")
  p.wait_for_timeout(600)
  box=p.locator('.nav-rail').bounding_box()
  x,y=box['x']+box['width']*.1,box['y']+box['height']/2
  p.mouse.move(x,y);p.mouse.down()
  js('()=>{window.drag=sample(80)}')
  p.mouse.move(x+box['width']*.08,y,steps=80)
  p.mouse.up()
  drag=js('drag')
  p.wait_for_timeout(400)
  p.click('[data-tab="0"]')
  p.wait_for_selector('.intelligence')
  opening=js("""async()=>{const out=[];for(let i=0;i<20;i++){
   const t=performance.now();document.querySelector('.intelligence').click();await tick()
   while(!document.querySelector('[data-action=local]:enabled')){if(performance.now()-t>5000)throw Error('gate');await tick()}
   await tick()
   out.push(performance.now()-t)
   document.querySelector('[data-action=back]').click();await tick()
  }return out}""")
  chat=js("""async()=>{const out=[];for(let i=0;i<10;i++){
    document.querySelector('.intelligence').click()
    while(!document.querySelector('[data-action=local]:enabled'))await tick()
    const t=performance.now();document.querySelector('[data-action=local]').click()
    while(!document.querySelector('.aiReply')){if(performance.now()-t>5000)throw Error('chat');await tick()}
    await tick();out.push(performance.now()-t)
    if(i<9){document.querySelector('[data-action=back]').click();await tick()}
  }return out}""")
  p.wait_for_selector('.aiReply')
  scroll=js("""async()=>{const el=document.querySelector('.aiScroll'),s=sample(80)
   for(let n=0;n<80;n++){el.scrollTop-=10;await tick()}return s}""")
  print(json.dumps(dict(build=js('v'),cold=round(cold,1),warm=round(boot,1),chat=quant(chat),maxTask=js('Math.max(0,...long)'),tabs=quant(tabs),drag=quant(drag),open=quant(opening),scroll=quant(scroll),long=js('long.length'),heapMB=round(js('performance.memory.usedJSHeapSize')/1e6,1),articles=p.locator('article').count())))
  c.close()
 b.close()
server.shutdown()
