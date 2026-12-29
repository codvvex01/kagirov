"""Production paths with a strictly mocked Worker and disposable Chromium data."""
import browser as app
import json
from playwright.sync_api import sync_playwright,expect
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
 def rows(k):return js("async k=>(await import('./daily.js?v=kgrv-33-dev-e5aa9b8d02353ec5')).rows(k)",k)

 js("""async()=>await (await import('./ai/store.js?v=kgrv-33-dev-e5aa9b8d02353ec5')).savePrefs('claude',{model:'claude-sonnet-5',taskWrite:true})""")
 app.reply=json.dumps(dict(version=1,op='task',name='Читать',time='19:30',repeat='daily'))
 click('.intelligence')
 def ask():
  p.fill('.aiComposer textarea','Добавь привычку читать вечером')
  click('button[data-action=send]')
  expect(loc('[data-save]')).to_have_count(1)
 ask()
 assert not rows('task')
 click('[data-save]');click('#confirm [value=ok]')
 p.wait_for_selector('[data-revert]')
 assert len(rows('task'))==1
 click('[data-action=back]')
 p.reload()
 click('.intelligence')
 click('[data-revert]')
 expect(loc('.aiPlan')).to_contain_text('Восстановлено')
 assert not rows('task')
 ask()
 click('[data-reject]')
 expect(loc('.aiPlan').last).to_contain_text('Отменено')
 assert not rows('task')
 ask()
 js("async()=>await (await import('./daily.js?v=kgrv-33-dev-e5aa9b8d02353ec5')).change(d=>{d.water=false})")
 click('[data-save]');click('#confirm [value=ok]')
 expect(loc('#notice')).to_contain_text('изменились')
 assert not rows('task')
 print('OK proposal preview, save, offline storage, restart, undo, rejection, stale proposal')
 click('[data-action=back]')
 def consent(flag):
  js("async flag=>await (await import('./ai/store.js?v=kgrv-33-dev-e5aa9b8d02353ec5')).savePrefs('claude',{foodRead:flag})",flag)
  click('.intelligence')
 consent(True)
 app.reply='Тестовая выборка 98765'
 p.fill('.aiComposer textarea','Покажи питание за сегодня')
 click('button[data-action=send]')
 click('#confirm [value=ok]')
 expect(loc('.aiText').last).to_contain_text('98765')
 click('[data-action=back]')
 consent(False)
 app.reply='Обычный ответ'
 p.fill('.aiComposer textarea','Что нового?')
 click('button[data-action=send]')
 expect(loc('.aiText').last).to_contain_text('Обычный ответ')
 assert '98765' not in json.dumps(app.sent[-1])
 print('OK revoked access excludes private reply')
 assert not app.failures
 b.close()
