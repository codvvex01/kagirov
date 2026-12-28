"""Real UI and IndexedDB, deterministic intercepted model responses, no subscription required."""
import browser as app
import json,os
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=app.shutil.which('chromium'))
 c=b.new_context(viewport={'width':375,'height':770},has_touch=True,is_mobile=True,reduced_motion='reduce')
 c.route(app.worker+'**',app.mock)
 p=c.new_page()
 p.on('pageerror',lambda e:(app.failures.append(str(e)),print('ERROR',e,e.stack)))
 p.set_default_timeout(12000)
 click,js,loc=p.click,p.evaluate,p.locator
 def tool(k):click('[data-evo="'+k+'"]')
 def act(k):click('[data-action='+k+']')
 def ok():click('#confirm [value=ok]')
 def send(q,reply):
  app.reply=reply if isinstance(reply,str) else json.dumps(reply,ensure_ascii=False)
  p.wait_for_selector('#sheet',state='hidden')
  p.fill('.aiComposer textarea',q)
  n=loc('.aiReply').count()
  act('send')
  p.wait_for_function('n=>document.querySelectorAll(".aiReply:not(.waiting)").length>n',arg=n)
  expect(loc('.aiFailure')).to_have_count(0)
 def run():
  click('[data-run]');ok()
  expect(loc('[data-rollback]')).to_be_visible()
 def undo():
  click('[data-rollback]');ok()
  expect(loc('[data-rollback]')).to_have_count(0)
 def state():return js('core.state')
 def switch(m):
  act('model');click('[data-id="'+m+'"]')
  p.wait_for_function('()=>!document.querySelector("#sheet").open||document.querySelector("#confirm").open')
  if loc("#confirm[open]").count():ok()
  p.wait_for_selector('#sheet',state='hidden')
 def init():
  p.wait_for_selector('#cal')
  return js("""async()=>{
    const v=new URL(document.querySelector('script[type=module]').src).search
    window.db=await import('./ai/store.js'+v)
    window.core=await import('./core.js'+v)
    window.cal=await import('./calendar.js'+v)
    return [core.today(),cal.add(core.today(),1)]
  }""")
 p.goto(app.url);date,tomorrow=init()
 js("""async()=>{
  await db.setToken('test-session')
  await db.savePrefs('claude',{model:'claude-sonnet-5',changes:true,taskWrite:true,foodWrite:true,sleepWrite:true,careWrite:true,calendarWrite:true})
 }""")
 app.models.append(dict(id='gpt-6.3-astra',efforts=[]))
 orig=state()
 click('.intelligence');act('tools');tool('agent')
 plan=dict(target='new',ops=[dict(op='create',name='Отдельная',days=[dict(weekday=1,name='Верх',exercises=[dict(name='Жим',sets=3,reps=8,rest=60)])])])
 for model in ['claude-sonnet-5','gpt-6.3-astra']:
  switch(model)
  reply={'version':1,'reason':'Новая программа','steps':[dict(op='program',command=plan)]}
  if model.startswith('claude'):reply='\x60\x60\x60kgrv\n'+json.dumps(plan)+'\n\x60\x60\x60'
  send('Создай отдельную тренировочную программу. Основную оставь активной',reply)
  assert app.sent[-1]['model']==model
  assert 'Команды сейчас недоступны' not in str(app.sent[-1])
  run()
  assert state()['activeId']==orig['activeId'] and state()['programs'][:-1]==orig['programs']
  undo()
  assert state()==orig
 print('OK Sonnet 5 and Astra 6.3 formats, isolated new programs, active unchanged and undo')
 send('Создай новую программу',{'steps':[dict(op='program',command=plan)]})
 n=len(app.sent)
 send('Отмени план','Не должно уйти в сеть')
 assert n==len(app.sent)
 expect(loc('.aiPlan').last).to_contain_text('План отменён')
 send('Запиши 200 мл воды','На какую дату?')
 assert 'Отдельная' not in str(app.sent[-1]) and 'Создай' not in str(app.sent[-1])
 before=app.sent[-1]['messages'][-1]['content'].split()[1]
 send('Сегодня','Во сколько?')
 assert '200 мл' in str(app.sent[-1])
 p.reload();init();click('.intelligence');switch('claude-sonnet-5')
 send('В 09:20',dict(steps=[dict(op='water',time='09:20')]))
 after=app.sent[-1]['messages'][-1]['content']
 assert before in after and '200 мл' in after and 'Сегодня' in after and '09:20' in after
 expect(loc('[name=ml]')).to_have_value('200')
 run()
 assert state()['daily']['rows'][-1]['ml']==200
 undo()
 assert state()==orig
 print('OK cancelled plan excluded, 3-turn clarification after reload and cross-model switch')
 act('new');act('tools');tool('agent')
 q='Создай привычку “Чтение” на каждый день в 20:00, добавь задачу “Купить продукты” на завтра в 17:00 и запиши 200 мл воды за сегодня в 09:20. Существующие данные не изменяй'
 parts=[dict(type='create_habit',params=dict(date=date,name='Чтение',time='20:00',repeat='daily')),dict(type='create_task',params=dict(title='Купить продукты',date='tomorrow',time='17:00')),dict(op='add_water',date=date,time='9:20',amountMl=200)]
 send(q,dict(actions=parts[:-1]))
 expect(loc('.aiReply').last).to_contain_text('Неполный план')
 assert not loc('[data-run]').count() and state()==orig
 send(q,dict(actions=parts))
 expect(loc('[data-step]')).to_have_count(3)
 expect(loc('[data-run]')).to_have_count(1)
 if os.getenv('PREVIEW'):
  loc('.aiPlan').last.screenshot(path=os.path.join(os.environ['PREVIEW'],'batch.png'))
 run()
 rows=state()['daily']['rows']
 assert [(r['kind'],r['date'],r['time']) for r in rows]==[('task',date,'20:00'),('task',tomorrow,'17:00'),('water',date,'09:20')]
 assert rows[0]['repeat']=='daily' and rows[0]['type']=='Привычка' and rows[1]['name']=='Купить продукты' and rows[2]['ml']==200
 p.reload();init();click('.intelligence')
 assert state()['daily']['rows']==rows
 undo()
 assert state()==orig
 print('OK Android example, full preview, exact dates and times, atomic commit, persisted receipt, undo')
 send('Создай привычку «Чтение» на каждый день в 20:00',dict(steps=[dict(op='habit',date=date,name='Чтение',time='20:00',repeat='daily')]))
 assert 'Купить продукты' not in str(app.sent[-1])
 click('[data-run]')
 js("()=>db.savePrefs('chatgpt',{taskWrite:false})")
 ok()
 expect(loc('.aiPlan [role=status]').last).to_contain_text('Нет разрешения')
 assert state()==orig
 click('[data-decline]')
 act('tools');tool('rights')
 loc('details').filter(has_text='Ограничить отдельную модель').locator('summary').click()
 loc('[name=limited]').select_option('gpt-6.3-astra')
 click('[data-blocks] [name=food]')
 tool('save');ok()
 p.wait_for_selector('#sheet',state='hidden')
 switch('gpt-6.3-astra')
 n=len(app.sent)
 send('Запиши 200 мл воды за сегодня в 09:20','Нельзя отправить')
 expect(loc('.aiReply').last).to_contain_text('Нет разрешения')
 assert n==len(app.sent)
 switch('claude-sonnet-5')
 send('Запиши 200 мл воды за сегодня в 09:20',dict(steps=[parts[2]]))
 expect(loc('[data-run]')).to_be_visible()
 click('[data-decline]')
 act('tools');tool('activity')
 with p.expect_download() as ev:tool('diagnose')
 diag=ev.value.path().read_text()
 assert 'permission' in diag and 'Чтение' not in diag and 'test-session' not in diag and 'Купить' not in diag
 print('OK permission revoked in another family, per-model deny and redacted diagnostics')
 click('.sheetClose')
 act('new');act('tools');tool('memory')
 click('[name=enabled]');ok()
 p.wait_for_selector('[name=enabled]:checked:enabled')
 click('.sheetClose')
 send('Запомни, что я не люблю овсянку',dict(v=1,op='save',items=[dict(index=0,category='avoid')]))
 expect(loc('[data-category]')).to_have_value('food')
 loc('[data-category]').select_option('preferences')
 click('[data-memory-apply]');ok()
 expect(loc('.memoryCard')).to_contain_text('Изменения сохранены')
 assert js("async()=>(await db.loadRecord('memory')).entries[0].category")=='preferences'
 print('OK wrong AI memory label corrected, user override persisted')
 assert not app.failures
 b.close()
app.server.shutdown()
