"""Loopback only. Browser status and activation intercepted with fixtures."""
import os,time
from pathlib import Path
if 'SHOTS' in os.environ:os.environ['SHOTS']=str(Path(os.environ['SHOTS']).resolve())
import browser as app
from playwright.sync_api import sync_playwright,expect
images=Path(os.environ['SHOTS']).resolve() if 'SHOTS' in os.environ else None
assert 'kgrv-32-' in Path('sw.js').read_text()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=app.shutil.which('chromium'))
 c=b.new_context(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True,reduced_motion='reduce',locale='ru-RU')
 c.route('https://**',lambda r:r.abort())
 calls=[]
 errors=[]
 broken=False
 def mock(r):
  calls.append(r.request.url[len(app.worker):])
  if broken:return r.abort()
  return app.mock(r)
 c.route(app.worker+'**',mock)
 c.add_init_script("""window.mod=n=>import('./'+n+'.js'+new URL(document.querySelector('script[type=module]').src).search)""")
 p=c.new_page()
 p.on('pageerror',lambda e:(errors.append(str(e)),print('ERROR',e,e.stack)))
 p.set_default_timeout(6000)
 click,js,loc,fill,wait=p.click,p.evaluate,p.locator,p.fill,p.wait_for_selector
 def shot(name):
  if images:
   p.wait_for_timeout(300)
   p.screenshot(path=images/(name+'.png'))
 def tab(i):click('[data-tab="'+str(i)+'"]')
 def tier(paid,page=p):page.wait_for_selector('html[data-plan="'+('premium' if paid else 'free')+'"]')
 def verify():js("async()=> (await mod('entitlement')).verifyPlan(true)")
 def subscription(active):
  app.status.update(active=active)
  verify();tier(active)
 p.goto(app.url);wait('.intelligence');js('navigator.serviceWorker.ready')
 tier(False)
 tab(4);wait('.prCard');shot('free')
 click('.prCard');wait('.prFull');shot('premium')
 assert loc('a.prGet').get_attribute('href')=='https://t.me/kgrv091'
 expect(loc('.prPrice b')).to_have_text('$12')
 click('.prClose');click('#colors');expect(loc('[data-free]')).to_have_count(3)
 for name in ['AMOLED','Light','Original']:
  click('[data-free="'+name+'"]')
  if name=='Light':
   click('#studio header button');click('.prCard');shot('light');click('.prClose');click('#colors')
 click('[data-premium]');wait('.prShort');click('.prClose');click('#studio header button')
 click('#sounds');wait('[data-volume=master]');expect(loc('[data-add]')).to_have_count(0);click('#studio header button')
 tab(2);click('[data-g=photo]');wait('.prShort');shot('lock');click('.prClose')
 click('[data-g=meal]')
 for k,v in dict(name='Хлеб',kcal='240',proteinG='8',fatG='4',carbsG='43').items():fill('#sheet [name='+k+']',v)
 click('#sheet [type=submit]');wait('[data-entry]')
 click('[data-g=water]');click('#sheet [data-g=ml]');click('#sheet [type=submit]');expect(loc('[data-entry]')).to_have_count(2)
 click('[data-g=library]');click('.prClose')
 tab(3);click('[data-g=plan]');shot('tasks');click('.prClose')
 print('OK Free themes, audio, meals, water, contextual gates')
 click('[data-g=photos]');wait('[data-slots]')
 def photo(n):
  loc('.dj-import input').first.set_input_files('forge-192.png')
  click('.dj-form button[type=submit]')
  expect(loc('.dj-tile')).to_have_count(n)
 for i in range(1,11):photo(i)
 click('.dj-pick');click('.prClose')
 assert js("async()=> (await mod('core')).state.photos.length")==10
 print('OK 10 photos saved, 11th blocked')
 tab(1);p.get_by_text('Программы',exact=True).first.click()
 wait('[aria-label="Дублировать"]')
 click('[aria-label="Дублировать"]');click('.prClose')
 click('[aria-label="Новая программа"]');click('.prClose')
 with p.expect_download() as ev: click('[aria-label="Экспорт программы"]')
 program=ev.value.path()
 click('[aria-label="Удалить программу"]');click('#confirm [value=ok]')
 expect(loc('[aria-label="Редактировать"]')).to_have_count(0)
 click('[aria-label="Новая программа"]');wait('[aria-label="Применить изменения"]');click('[aria-label="Назад"]')
 loc('.tr input[type=file]').set_input_files(program);click('#confirm [value=ok]')
 expect(loc('[aria-label="Редактировать"]')).to_have_count(1)
 loc('.tr input[type=file]').set_input_files(program);click('.prClose')
 print('OK Free delete, new editor, first program import, repeat import blocked')
 click('[aria-label="Редактировать"]');click('[aria-label="Применить изменения"]')
 wait('[aria-label="Дублировать"]')
 tab(0);click('.intelligence');wait('.prGate');shot('gate')
 click('[data-action=local]');fill('.aiComposer textarea','Черновик Free')
 expect(loc('[data-action=send]')).to_be_disabled()
 click('[data-action=back]')
 assert not calls,calls
 tab(4);wait('.prCard')
 assert not loc('[data-sim],.prTest').count()
 click('.prCard');click('.prCode summary');fill('[name=promo]','test-only');click('.prCode button')
 tier(True);wait('.prFull',state='hidden')
 click('#colors');expect(loc('#studio [data-index]')).to_have_count(10)
 for i in range(10):click('#studio [data-index="'+str(i)+'"]')
 click('#studio [data-index="8"]')
 click('[data-mode="2"]');wait('[data-zone-select]');click('#studio header button')
 click('#sounds');expect(loc('[data-tone]')).to_have_count(13);click('#studio header button')
 tab(1);p.get_by_text('Программы',exact=True).first.click();click('[aria-label="Дублировать"]')
 expect(loc('[aria-label="Дублировать"]')).to_have_count(2)
 tab(3);click('[data-g=photos]');photo(11)
 tab(3);wait('.agenda')
 for name in ['Задача','Привычка']:
  js("async name=>(await mod('life')).editTask((await mod('core')).today(),name)",name)
  fill('#sheet [name=name]',name)
  click('#sheet [type=submit]');wait('#sheet',state='hidden')
 assert js("async()=> (await mod('daily')).rows('task').length")==2
 tab(4);subscription(False)
 assert js("async()=> (await mod('core')).state.settings.look.selected")=='Gold'
 tab(3);click('[data-g=photos]');expect(loc('.dj-tile')).to_have_count(11)
 tab(1);p.get_by_text('Программы',exact=True).first.click()
 loc('[aria-label="Редактировать"]').last.click();click('.prClose')
 p.get_by_text('Сделать активной',exact=True).last.click()
 expect(loc('[aria-label="Дублировать"]')).to_have_count(2)
 tab(4)
 with p.expect_download() as ev:click('#backup')
 loc('#file').set_input_files(ev.value.path())
 click('#replace')
 with p.expect_navigation():click('#confirm [value=ok]')
 wait('.prCard');tier(False)
 assert js("async()=>{const {state,media}=await mod('core');return [state.photos.length,state.programs.length,state.daily.rows.length,(await media(state.photos[10].id)).size>0]}")==[11,2,4,True]
 print('OK restore over Free limits incl. media')
 subscription(True);click('[data-restore]')
 js("async()=>await (await mod('ai/api')).logout()");tier(False)
 print('OK server status fixture, 10 themes, 12 sounds, multiple programs, tasks, habits, archived media, restoration')
 q=c.new_page();q.goto(app.url);q.wait_for_selector('#cal');tier(False,q)
 click('.prCard');click('.prCode summary');fill('[name=promo]','test-only');click('.prCode button')
 tier(True);tier(True,q);wait('.prFull',state='hidden')
 app.status.update(expires_at=int(time.time()*1000)+29*86400*1000)
 verify();expect(loc('.prCard')).to_contain_text('осталось')
 js("document.querySelector('#app').scrollTop=0;document.querySelector('#dailyUndo')?.remove()");shot('active')
 broken=True;verify();tier(True);wait('[data-recheck]');broken=False
 c.set_offline(True);p.reload();wait('.prCard');tier(True)
 expect(loc('.prCard')).to_contain_text('Без сети')
 c.set_offline(False);verify()
 js("async()=>{const {state}=await mod('core');await (await mod('training')).startWorkout(state.programs[0].days[0],undefined,state.programs[0].id)}")
 app.status.update(expires_at=int(time.time()*1000)+1700);verify();tier(True);tier(False);tier(False,q)
 assert js("async()=>!!(await mod('core')).state.session")
 app.status.update(expires_at=int(time.time()*1000)+30*86400*1000);verify();tier(True);tier(True,q)
 tab(0);click('.intelligence');wait('.aiComposer textarea:enabled')
 fill('.aiComposer textarea','Новый черновик')
 app.status.update(expires_at=int(time.time()*1000)+1000);verify();tier(False)
 expect(loc('[data-action=send]')).to_be_disabled()
 expect(loc('.aiComposer textarea')).to_have_value('Новый черновик')
 click('[data-action=back]')
 app.mode='revoked';verify();tier(False);tier(False,q)
 assert js("async()=>Boolean(await (await mod('ai/store')).token())") is False
 assert 'chat/completions' not in calls
 assert not errors,errors
 print('OK activation, multi-tab, error, offline cached restart, actual expiry timer during workout, renewal, revocation')
 b.close()
