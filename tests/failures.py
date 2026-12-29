"""Production paths with a strictly mocked Worker and disposable Chromium data."""
import browser as app
import io
from PIL import Image
from playwright.sync_api import sync_playwright,expect
app.models[0]['vision']=True
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=app.shutil.which('chromium'))
 c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
 c.route(app.worker+'**',app.mock)
 p=c.new_page()
 p.on('pageerror',lambda e: (app.failures.append(str(e)),print('ERROR',e)))
 p.set_default_timeout(10000)
 js,click,loc=p.evaluate,p.click,p.locator
 p.goto(app.url)
 p.wait_for_selector('#cal')
 js('navigator.serviceWorker.ready')
 p.reload()
 p.wait_for_selector('#cal')
 assert loc('.intelligence').inner_text()=='kgrv intelligence'
 js("async()=>await (await import('./ai/store.js?v=kgrv-33-dev-e5aa9b8d02353ec5')).setToken('test-session')")
 def tab(i):click('[data-tab="'+str(i)+'"]')
 def g(s):click('[data-g="'+s+'"]')
 def rows(k):return js("async k=>(await import('./daily.js?v=kgrv-33-dev-e5aa9b8d02353ec5')).rows(k)",k)
 tab(2)


 # Failure injection in this isolated browser, never in the app.
 js("""() => {
   const native=window.setTimeout
   window.setTimeout=(cb,ms,...a)=>native(cb,window.simulateTimeout&&ms===150000?1:ms,...a)
 }""")
 g('photo')
 model=loc('#sheet select')
 expect(model.locator('option')).to_have_count(2)
 model.select_option(index=1)
 bio=io.BytesIO()
 Image.new('RGB',(64,64),'red').save(bio,format='JPEG')
 loc('[type=file][multiple]').set_input_files(dict(name='fruit.jpg',mimeType='image/jpeg',buffer=bio.getvalue()))
 expect(loc('.dishes img')).to_have_count(1)
 status=loc('#sheet [role=status]')
 for code,reason in [(429,'Лимит'),(500,'недоступен'),('ok','оценку')]:
  app.mode=code
  app.reply='{'
  before=len(app.sent)
  g('send')
  expect(status).to_contain_text(reason)
  assert len(app.sent)==before+1 and not rows('meal')
  expect(loc('.dishes img')).to_have_count(1)
 js("window.simulateTimeout=true")
 g('send')
 expect(status).to_contain_text('истекло')
 js("window.simulateTimeout=false")
 app.models[0]['vision']=False
 before=len(app.sent)
 g('send')
 expect(status).to_contain_text('не подтвердил')
 assert len(app.sent)==before
 app.models[0]['vision']=True
 app.mode=401
 g('send')
 expect(status).to_contain_text('Сессия')
 assert not rows('meal')
 c.set_offline(True)
 expect(loc('[data-g=send]')).to_be_disabled()
 click('.sheetClose')
 g('photo')
 expect(loc('.dishes img')).to_have_count(1)
 expect(loc('[data-g=send]')).to_be_disabled()
 click('.sheetClose')
 print('OK 429, 500, invalid JSON, simulated timeout, loss of vision, 401, offline draft, no automatic retry')
 assert js("""async()=>{
   const {change,data}=await import('./daily.js?v=kgrv-33-dev-e5aa9b8d02353ec5')
   const before=JSON.stringify(data())
   const original=IDBDatabase.prototype.transaction
   IDBDatabase.prototype.transaction=function(names,mode,...args){
    if(mode==='readwrite')throw new DOMException('test','QuotaExceededError')
    return original.call(this,names,mode,...args)
   }
   let failed=false
   try{await change(d=>{d.water=false})}catch(e){failed=e.name==='QuotaExceededError'}
   finally{IDBDatabase.prototype.transaction=original}
   if(!failed||JSON.stringify(data())!==before)return false
   await change(d=>{d.water=false})
   return !data().water
 }""")
 p.reload()
 p.wait_for_selector('.intake')
 assert not rows('meal') and not loc('[data-g=water]').count()
 assert not app.failures
 print('OK simulated quota rollback, retry and offline reload')
 b.close()
