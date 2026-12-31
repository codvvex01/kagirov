"""Usage: python tests/production34.py <3.3 checkout> <generated 3.4 Pages site>"""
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
 tmp.replace('kagirov')
source_version=(base/'sw.js').read_text().split("'")[1]
assert source_version.startswith('kgrv-33-')
target_version=(build/'sw.js').read_text().split("'")[1]
assert target_version.startswith('kgrv-34-')
point(base)
class Handler(SimpleHTTPRequestHandler):
 # Checkout timestamps can be newer than the generated build. Simulate a
 # changed ETag, not a local If-Modified-Since false positive.
 def do_GET(self):
  if 'If-Modified-Since' in self.headers:del self.headers['If-Modified-Since']
  if self.path.endswith('/sw.js'):print('serving',Path('kagirov/sw.js').read_text().splitlines()[0])
  super().do_GET()
 def log_message(self,*a):pass
s=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=s.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(s.server_port)+'/kagirov/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'))
 c=b.new_context(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
 c.route('https://**',lambda route:route.abort())
 p=c.new_page()
 p.set_default_timeout(30000)
 p.on('console',lambda msg:print('console',msg.text[:120]) if msg.type in ('error','warning') else None)
 p.on('pageerror',lambda e:print('error',e))
 c.on('requestfailed',lambda r:print('failed',r.url[:110]))
 c.on('response',lambda r:print('status',r.status,r.url[:110]) if r.status>=400 else None)
 p.goto(url)
 p.wait_for_selector('#cal')
 p.evaluate('navigator.serviceWorker.ready')
 p.reload()
 p.wait_for_selector('#cal')
 p.evaluate('v=>window.suffix=v', '?v='+source_version)
 before=p.evaluate("""async()=>{
  const {state,saveMedia,id,today}=await import('./core.js'+window.suffix)
  const {defaultLook,presets}=await import('./themes.js'+window.suffix)
  const look=state.settings.look=defaultLook()
  look.current=structuredClone(presets.Light)
  look.current.colors.accent='#000000'
  look.current.colors.dock=57
  look.current.sections={claude:{accent:'#215ad1'},chatgpt:{accent:'#076644',chat:'#feffff'},training:{number:'#124512'}}
  look.selected=''
  look.favorites=['#404040']
  state.profile.name='Запись'
  state.settings.step=1.25
  state.custom.push({id:id(),name:'Тяга 3.3',mode:'weight',muscle:'Спина',equipment:'Блок'})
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
  const db=await import('./ai/store.js?v='+(window.current||window.suffix.slice(3)))
  const chat=db.newChat('claude')
  Object.assign(chat,{title:'Сохранить',count:1,last:Date.now()})
  await db.saveChat(chat,[[0,{role:'user',time:Date.now(),content:'Старое сообщение'}]])
 }''')
 p.evaluate("""async()=>{
   const d=await import('./daily.js'+window.suffix)
   await d.change(n=>n.rows.push(d.stamped('water',{date:'2026-03-19',time:'12:00',ml:300})))
 }""")
 end=p.evaluate('Date.now()+123456789')
 p.evaluate('''async end=>{
  const db=await import('./ai/store.js'+window.suffix)
  await db.setToken('local-session-fixture')
  await (await import('./entitlement.js'+window.suffix)).confirmed('local-session-fixture',{active:true,expires_at:end})
  await (await import('./ai/shell.js'+window.suffix)).openAssistant('claude')
 }''',end)
 p.fill('.aiComposer textarea','Старый черновик')
 p.click('[data-action=back]')
 p.wait_for_timeout(300)
 assert source_version in str(p.evaluate('caches.keys()'))
 sentinel=p.evaluate('''async()=>{
   const key='kgrv-ai-test:'+location.origin+'/kgrv-ai-test/:kgrv-34-test-9765b59e5250356d'
   await caches.open(key)
   return key
 }''')
 p.evaluate("""async()=>{
  const db=await import('./ai/store.js?v='+(window.current||window.suffix.slice(3)))
  const chat=db.newChat('chatgpt')
  const file={id:'fixture',name:'план.txt',type:'text/plain',size:4}
  Object.assign(chat,{title:'Мой чат',count:1,last:Date.now(),draft:'Черновик GPT'})
  await db.saveChat(chat,[[0,{role:'user',time:Date.now(),content:'Файл',files:[file]}]],{add:[{...file,blob:new Blob(['text'])}]})
  await db.savePrefs('chatgpt',{model:'gpt-6.3-astra',training:true,foodWrite:true,taskWrite:true,enabled:true,memory:{goals:'Сила'}})
  await db.savePrefs('claude',{foodWrite:true,taskWrite:false,training:false})
 }""")
 def db_snapshot():
  return p.evaluate("""async()=>{
   const db=await import('./ai/store.js?v='+(window.current||window.suffix.slice(3)))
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
 assert json.loads(old)['payload']['version']==2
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
  window.dispatchEvent(new Event('online'))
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
 print('OK common grant retained, conflicting grants disabled')
 assert p.evaluate("document.documentElement.dataset.plan")== 'premium'
 assert p.evaluate("async()=> (await import('./entitlement.js?v='+window.current)).plan().end")==end
 calls=[]
 def status(r):
  h={'Access-Control-Allow-Origin':url.split('/kagirov')[0],'Access-Control-Allow-Headers':'Authorization','Access-Control-Allow-Methods':'GET, OPTIONS'}
  if r.request.method=='OPTIONS':return r.fulfill(status=204,headers=h)
  assert r.request.headers.get('authorization')=='Bearer local-session-fixture'
  calls.append('status')
  r.fulfill(json={'active':True,'expires_at':end},headers=h)
 c.route('https://kgrv-ai.kagirovvv768.workers.dev/v1/status',status)
 c.set_offline(False)
 p.wait_for_selector('html[data-plan=premium]')
 assert p.evaluate("async()=> (await import('./entitlement.js?v='+window.current)).plan().end")==end
 p.wait_for_timeout(1200)
 assert calls==['status'] and db_snapshot()==chats
 c.set_offline(True)
 print('OK 3.3 session verified after reconnect, original server deadline, no promo')
 print('OK 3.3 to 3.4 offline restart with identical chat history, attachments, drafts, preferences, memory and session')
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
 assert p.evaluate("async()=>{const r=await navigator.serviceWorker.ready;return r.updateViaCache==='none'&&r.scope===location.origin+'/kagirov/'}")
 assert p.evaluate("async()=> (await (await fetch('./library/index.json?v='+window.current)).json()).rows.length")==1516
 print('OK legacy full export, 3.4 inspect and checksum rejection')
 print('updated caches',p.evaluate('caches.keys()'))
 for attempt in range(60):
  keys=p.evaluate('caches.keys()')
  assert sentinel in keys
  if [k for k in keys if k.startswith('forge:'+url+':')]==['forge:'+url+':'+target_version]:break
  p.wait_for_timeout(100)
 else:raise AssertionError(p.evaluate('caches.keys()'))
 c.set_offline(True)
 p.reload()
 p.evaluate("v=>window.current=v",target_version)
 p.click('[data-tab="0"]')
 p.evaluate("async()=> (await import('./ai/shell.js?v='+window.current)).openAssistant('claude')")
 p.wait_for_selector('html[data-plan=premium] .aiComposer')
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
 print('OK offline PWA on /kagirov/ after upgrade, original DB/media unchanged')
 # Serve the original files again to simulate an application rollback.
 point(base)
 p.close()
 c.set_offline(False)
 p=c.new_page()
 p.goto(url)
 p.evaluate('''async v=>{
   const reg=await navigator.serviceWorker.ready
   await reg.update()
   for(let i=0;i<200;i++){
    if((await caches.keys()).some(k=>k.endsWith(v)) && !reg.installing && !reg.waiting)return
    await new Promise(r=>setTimeout(r,150))
   }
   throw Error('Rollback worker timeout')
 }''',source_version)
 p.close()
 c.set_offline(True)
 p=c.new_page()
 p.goto(url)
 p.wait_for_selector('html[data-plan=premium]')
 assert source_version in p.locator('script[type=module]').get_attribute('src')
 p.evaluate('v=>window.current=v',source_version)
 assert p.evaluate("async()=> (await import('./entitlement.js?v='+window.current)).plan().end")==end
 assert p.evaluate("async()=> (await import('./core.js?v='+window.current)).state")==json.loads(before)
 assert db_snapshot()==chats
 print('OK rollback 3.4 to 3.3, Premium, training and chats preserved')
 b.close()
s.shutdown()
