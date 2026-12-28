"""Loopback staged site only. Complete a previously approved reply after expiry."""
import browser as app
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=app.shutil.which('chromium'))
 c=b.new_context(viewport={'width':375,'height':760},is_mobile=True,reduced_motion='reduce')
 c.route('https://**',lambda r:r.abort())
 c.route(app.worker+'**',app.mock)
 p=c.new_page()
 p.set_default_timeout(12000)
 p.goto(app.url)
 p.wait_for_selector('#cal')
 app.reply='Тест завершён'
 p.evaluate("""async()=>{
  const v=new URL(document.querySelector('script[type=module]').src).search
  const db=await import('./ai/store.js'+v)
  await db.setToken('test-session')
  await db.savePrefs('claude',{model:'claude-sonnet-5'})
  window.access=await import('./entitlement.js'+v)
  await access.verifyPlan(true)
  const fetch=window.fetch
  window.fetch=async(...args)=>{
    const r=await fetch(...args)
    if(args[0].endsWith?.('chat/completions'))await new Promise(ok=>window.done=ok)
    return r
  }
 }""")
 p.click('.intelligence')
 p.fill('.aiComposer textarea','Привет')
 p.click('[data-action=send]')
 p.wait_for_function('()=>!!window.done')
 p.evaluate("""async()=>{
  await access.confirmed('test-session',{active:true,expires_at:Date.now()+350})
 }""")
 p.wait_for_selector('html[data-plan=free]')
 p.evaluate('done()')
 expect(p.locator('.aiReply .aiText')).to_have_text(app.reply)
 p.fill('.aiComposer textarea','После завершения')
 expect(p.locator('[data-action=send]')).to_be_disabled()
 assert len(app.sent)==1
 print('OK one authorized reply completed after expiry. Follow-up disabled.')
 b.close()
