"""Usage: python tests/upgrade.py <archived 2.2 test site> <generated Genesis test site>"""
import json,os,threading,shutil
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import sys,tempfile
base=Path(sys.argv[1]).resolve()
build=Path(sys.argv[2]).resolve()
assert (base/'sw.js').is_file() and (build/'sw.js').is_file()
work=tempfile.TemporaryDirectory()
os.chdir(work.name)
def point(dest):
 tmp=Path('next')
 tmp.symlink_to(dest,target_is_directory=True)
 tmp.replace('kgrv-ai-test')
source_version=(base/'sw.js').read_text().split("'")[1]
genesis=source_version.startswith(('kgrv-30-test-','kgrv-31-test-'))
target_version=(build/'sw.js').read_text().split("'")[1]
premium=target_version.startswith('kgrv-32-test-')
point(base)
class Handler(SimpleHTTPRequestHandler):
 # Checkout timestamps can be newer than the generated build. Simulate a
 # changed ETag, not a local If-Modified-Since false positive.
 def do_GET(self):
  if 'If-Modified-Since' in self.headers:del self.headers['If-Modified-Since']
  if self.path.endswith('/sw.js'):print('serving',Path('kgrv-ai-test/sw.js').read_text().splitlines()[0])
  super().do_GET()
 def log_message(self,*a):pass
s=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=s.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(s.server_port)+'/kgrv-ai-test/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'))
 c=b.new_context(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
 p=c.new_page()
 p.set_default_timeout(10000)
 p.on('console',lambda msg:print('console',msg.text[:120]) if msg.type in ('error','warning') else None)
 p.on('pageerror',lambda e:print('error',e))
 c.on('requestfailed',lambda r:print('failed',r.url[:110]))
 c.on('response',lambda r:print('status',r.status,r.url[:110]) if r.status>=400 else None)
 p.goto(url)
 p.wait_for_selector('#cal')
 p.evaluate('navigator.serviceWorker.ready')
 p.reload()
 p.wait_for_selector('#cal')
 p.evaluate('v=>window.suffix=v', '?v='+source_version if genesis else '')
 before=p.evaluate("""async()=>{
  const {state,saveMedia,id,today}=await import('./core.js'+window.suffix)
  const {defaultLook,presets}=await import('./themes.js')
  const look=state.settings.look=defaultLook()
  look.current=structuredClone(presets.Light)
  look.current.colors.accent='#000000'
  look.current.colors.dock=57
  look.current.sections={claude:{accent:'#215ad1'},chatgpt:{accent:'#076644',chat:'#feffff'},training:{number:'#124512'}}
  look.selected=''
  look.favorites=['#404040']
  state.profile.name='Запись'
  state.settings.step=1.25
  const plan=state.programs[0]
  plan.name='Мой план'
  const item=structuredClone(plan.days[0])
  Object.assign(item.exercises[0].sets[0],{weight:27.5,done:true})
  state.history.push({...item,id:id(),date:today(),started:Date.now(),duration:45})
  state.measurements.push({id:id(),date:today(),note:'',values:{mass:77}})
  const k=id()
  state.photos.push({id:k,thumb:k+'-small',angle:'Спереди',date:today(),note:'photo'})
  const blob=await new Promise(r=>document.createElement('canvas').toBlob(r,'image/jpeg'))
  await saveMedia({put:[[k,blob],[k+'-small',blob]]})
  return JSON.stringify(state)
 }""")
 p.evaluate('''async()=>{
  const db=await import('./ai/store.js')
  const chat=db.newChat('claude')
  Object.assign(chat,{title:'Сохранить',count:1,last:Date.now()})
  await db.saveChat(chat,[[0,{role:'user',time:Date.now(),content:'Старое сообщение'}]])
 }''')
 if genesis:
  p.evaluate("""async()=>{
    const d=await import('./daily.js'+window.suffix)
    await d.change(n=>n.rows.push(d.stamped('water',{date:'2026-03-19',time:'12:00',ml:300})))
  }""")
 p.click('[data-ai=unified]' if genesis else '[data-ai=claude]')
 p.click('[data-action=local]')
 p.fill('.aiComposer textarea','Старый черновик')
 p.click('[data-action=back]')
 p.wait_for_timeout(300)
 assert source_version in str(p.evaluate('caches.keys()'))
 p.evaluate("""async()=>{
  const db=await import('./ai/store.js')
  const chat=db.newChat('chatgpt')
  const file={id:'fixture',name:'план.txt',type:'text/plain',size:4}
  Object.assign(chat,{title:'Мой чат',count:1,last:Date.now(),draft:'Черновик GPT'})
  await db.saveChat(chat,[[0,{role:'user',time:Date.now(),content:'Файл',files:[file]}]],{add:[{...file,blob:new Blob(['text'])}]})
  await db.savePrefs('chatgpt',{model:'gpt-6.3-astra',training:true,foodWrite:true,taskWrite:true,enabled:true,memory:{goals:'Сила'}})
  await db.savePrefs('claude',{foodWrite:true,taskWrite:false,training:false})
  await db.setToken('local-session-fixture')
 }""")
 def db_snapshot():
  return p.evaluate("""async()=>{
   const db=await import('./ai/store.js')
   const out=[]
   for(const k of ['chatgpt','claude']){
    const chat=await db.latest(k)
    const messages=await db.messages(chat)
    out.push([chat,messages,await (db.rawPrefs||db.preferences)(k)])
    if(k==='chatgpt')out.push(await (await db.attachment(chat,messages[0].files[0])).blob.text())
   }
   if((await db.token())!=='local-session-fixture')throw Error('session lost')
   return out
  }""")
 with p.expect_download(timeout=10000) as ev:
  p.evaluate("async()=>await (await import('./backup.js'+window.suffix)).exportBackup(true)")
 old=ev.value.path().read_text()
 assert json.loads(old)['payload']['version']==(2 if genesis else 1)
 chats=db_snapshot()
 before=p.evaluate("""async()=>{const {state}=await import('./core.js'+window.suffix)
 await (await import('./training.js'+window.suffix)).startWorkout(state.programs[0].days[0],undefined,state.programs[0].id)
 return JSON.stringify(state)}""")
 assert json.loads(before)['session']
 c.route('https://**',lambda route:route.abort())
 point(build)
 print('starting update',base)
 p.evaluate("""async()=>{
  const reg=await navigator.serviceWorker.ready
  const change=new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',()=>resolve(true),{once:true}))
  await reg.update()
  await Promise.race([change,new Promise((_,no)=>setTimeout(()=>no(Error("activation timeout")),20000))])
 }""")
 p.wait_for_timeout(300)
 assert p.evaluate("async()=>JSON.stringify((await import('./core.js'+window.suffix)).state)")==before
 assert any(key.endswith(source_version) for key in p.evaluate("caches.keys()"))
 p.close()
 p=c.new_page()
 p.wait_for_timeout(500)
 c.set_offline(True)
 p.goto(url)
 p.evaluate("v=>window.current=v",target_version)
 p.click('[data-tab="0"]')
 p.wait_for_selector('[data-ai=unified]')
 assert p.evaluate("getComputedStyle(document.querySelector('.nav-lens')).backgroundColor").startswith('rgba(0, 0, 0, 0)')
 assert db_snapshot()==chats
 assert p.evaluate('''async()=>{
   const db=await import('./ai/store.js?v='+window.current)
   const left=await db.preferences('chatgpt'),right=await db.preferences('claude')
   return [left,right].every(p=>!p.training&&!p.taskWrite&&p.foodWrite)
 }''')
 if not source_version.startswith('kgrv-31-test-'):
  assert p.evaluate("""async()=>{
    const db=await import('./ai/store.js?v='+window.current)
    const p=await db.preferences('chatgpt')
    return p.reviewRights.includes('training')&&p.reviewRights.includes('taskWrite')
  }""")
 print('OK common grant retained, conflicting grants disabled')
 if premium:
  # No 3.2 snapshot exists yet. The first successful verification reuses
  # the 3.1 session. The fixture never contacts the real Worker.
  assert p.evaluate("document.documentElement.dataset.plan")== 'free'
  end=p.evaluate('Date.now()+123456789')
  calls=[]
  def status(r):
   h={'Access-Control-Allow-Origin':url.split('/kgrv-ai-test')[0],'Access-Control-Allow-Headers':'Authorization','Access-Control-Allow-Methods':'GET, OPTIONS'}
   if r.request.method=='OPTIONS':return r.fulfill(status=204,headers=h)
   assert r.request.headers.get('authorization')=='Bearer local-session-fixture'
   calls.append('status')
   r.fulfill(json={'active':True,'expires_at':end},headers=h)
  c.route('https://kgrv-ai.kagirovvv768.workers.dev/v1/status',status)
  c.set_offline(False)
  p.wait_for_selector('html[data-plan=premium]')
  assert p.evaluate("async()=> (await import('./entitlement.js?v='+window.current)).plan().end")==end
  assert calls==['status'] and db_snapshot()==chats
  c.set_offline(True)
  print('OK 3.1 session verified after reconnect, original server deadline, no promo')
 print('OK legacy to Genesis offline restart with identical chat history, attachments, drafts, preferences, memory and session')
 if not premium:p.evaluate("async()=> (await import('./ai/store.js')).forgetToken('local-session-fixture')")
 assert p.evaluate("""async()=>{const {state,media}=await import('./core.js?v='+window.current)
 const ph=state.photos[0];return (await media(ph.id)).size>0&&(await media(ph.thumb)).size>0}""")
 assert p.evaluate("async()=> (await import('./core.js?v='+window.current)).state")==({'daily':None,**json.loads(before)})
 assert p.evaluate("""async old=>{
  const {inspect}=await import('./backup.js?v='+window.current)
  const result=await inspect(old)
  const bad=JSON.parse(old)
  bad.payload.data.photos=[]
  try{await inspect(JSON.stringify(bad));return false}catch{}
  return result.put.length===2&&result.data.profile.name==='Запись'&&(result.data.daily?.rows.length===1||!result.data.daily)
 }""",old)
 print('OK legacy full export, 3.0 inspect and checksum rejection')
 print('updated caches',p.evaluate('caches.keys()'))
 for attempt in range(60):
  if p.evaluate("async()=> (await caches.keys()).every(k=>k.endsWith(window.current))"):break
  p.wait_for_timeout(100)
 else:raise AssertionError(p.evaluate('caches.keys()'))
 c.set_offline(True)
 p.reload()
 p.evaluate("v=>window.current=v",target_version)
 p.click('[data-tab="0"]')
 p.evaluate("async()=> (await import('./ai/shell.js?v='+window.current)).openAssistant('claude')")
 if not premium:p.click('[data-action=local]')
 else:p.wait_for_selector('html[data-plan=premium] .aiComposer')
 assert p.evaluate("document.documentElement.style.getPropertyValue('--p-accent')")=='#215ad1'
 assert p.evaluate("document.documentElement.style.getPropertyValue('--p-chat')")=='#feffff'
 p.wait_for_selector('.aiComposer textarea:enabled')
 expect(p.locator('.aiComposer textarea')).to_have_value('Старый черновик')
 expect(p.locator('.aiText')).to_have_text('Старое сообщение')
 p.focus('.aiComposer textarea')
 p.set_viewport_size(dict(width=375,height=386))
 p.wait_for_timeout(400)
 assert p.evaluate("()=>document.querySelector('.aiComposer').getBoundingClientRect().bottom<=visualViewport.height")
 p.click('[data-action=attach]')
 p.wait_for_selector('.aiFileMenu button')
 assert p.evaluate('''async()=>{
  const {book}=await import('./ai/memory.js?v='+window.current)
  const {preferences}=await import('./ai/store.js?v='+window.current)
  const migrated=await book()
  return migrated.entries.some(e=>e.category==='goals'&&e.text==='Сила'&&e.review)&&
   (await preferences('chatgpt')).memory.goals==='Сила'&&(await book()).rev===migrated.rev
 }''')
 print('OK offline legacy note migrated once, awaiting approval, original unchanged')
 print('OK offline PWA on /kgrv-ai-test/ after upgrade, original DB/media unchanged')
 b.close()
s.shutdown()
