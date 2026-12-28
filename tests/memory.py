"""Real UI and IndexedDB with an intercepted Worker. No paid traffic."""
import json, os
import browser as app
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=app.shutil.which('chromium'))
 c=b.new_context(viewport={'width':360,'height':750},has_touch=True,is_mobile=True,reduced_motion='reduce')
 c.route(app.worker+'**',app.mock)
 p=c.new_page()
 p.set_default_timeout(10000)
 p.on('pageerror',lambda e:(app.failures.append(str(e)),print('ERROR',e)))
 click,js,loc=p.click,p.evaluate,p.locator
 def tool(k):click('[data-evo="'+k+'"]')
 def act(k):click('[data-action='+k+']')
 def ok():click('#confirm [value=ok]')
 def close():click('.sheetClose')
 def section():act('tools');tool('memory');p.wait_for_selector('[data-list]')
 def init():
  p.wait_for_selector('#cal')
  return js("""async()=>{
    window.v=new URL(document.querySelector('script[type=module]').src).search
    window.db=await import('./ai/store.js'+v)
    window.mem=await import('./ai/memory.js'+v)
    window.colors=await import('./themes.js'+v)
    return Object.values((await import('./ai/models.js'+v)).models).flat().map(x=>x[0])
  }""")
 def book():return js('mem.book()')
 def screen(name):
  if os.getenv('PREVIEW'):p.screenshot(path=os.path.join(os.environ['PREVIEW'],name+'.png'))
 def send(text,answer='Ответ'):
  app.reply=answer
  p.fill('.aiComposer textarea',text)
  expect(loc('[data-action=send]')).to_be_enabled()
  before=loc('.aiReply').count()
  act('send')
  p.wait_for_function('n=>document.querySelectorAll(".aiReply:not(.waiting)").length>n',arg=before)
  expect(loc('.aiFailure')).to_have_count(0)
 def command(*cats,op='save'):
  return json.dumps(dict(v=1,op=op,items=[dict(index=i,category=k) for i,k in enumerate(cats)]))
 def apply():
  click('[data-memory-apply]');ok()
  expect(loc('.memoryCard').last).to_contain_text('общей памяти.')
 def geometry():
  assert js("""()=>[...document.querySelectorAll('input[role=switch]')].filter(n=>n.offsetWidth).every(n=>{
   const t=getComputedStyle(n,'::before'),r=n.getBoundingClientRect(),x=parseFloat(t.left)+new DOMMatrix(t.transform==='none'?undefined:t.transform).m41
   return r.width===46&&r.height===27&&x>=1&&x+parseFloat(t.width)<=45&&parseFloat(t.top)+parseFloat(t.height)<=26&&r.right<=innerWidth
  })""")
 p.goto(app.url);models=init()
 app.models[:]=[dict(id=m,efforts=[]) for m in models]
 assert len(app.models)==17
 js("""async()=>{
  await db.setToken('test-session')
  await db.savePrefs('claude',{model:'claude-sonnet-5',enabled:true,memory:{instructions:'Архив1'}})
  await db.savePrefs('chatgpt',{enabled:true,memory:{instructions:'Архив2'}})
 }""")
 click('.intelligence');section()
 assert len(book()['entries'])==2 and all(e['review'] for e in book()['entries'])
 click('[name=enabled]');click('#confirm [value=cancel]')
 expect(loc('[name=enabled]')).not_to_be_checked()
 click('[name=enabled]');ok()
 p.wait_for_function('async()=>(await mem.book()).enabled')
 screen('switch')
 for theme in js('Object.keys(colors.presets)'):
  js('t=>colors.applyTheme(colors.presets[t])',theme);geometry()
 js("colors.applyTheme(colors.presets.Original)")
 click('.evo details summary');geometry()
 click('[name=decisions]')
 p.wait_for_function("async()=>(await mem.book()).disabled.includes('decisions')")
 close()
 q='Запомни, что я предпочитаю силовые тренировки и не люблю овсянку. Сохрани это в долговременной памяти.'
 send(q,command('training','food'))
 expect(loc('.memoryCard textarea')).to_have_count(2)
 assert 'команда memory' in str(app.sent[-1]) and 'Архив' not in str(app.sent[-1])
 assert len(book()['entries'])==2
 screen('proposal')
 apply()
 assert len(book()['entries'])==4
 section()
 expect(loc('[data-list]')).to_contain_text('не люблю овсянку')
 close()
 act('new')
 send('Что ты обо мне помнишь?')
 assert all(t in str(app.sent[-1]) for t in ['не люблю овсянку','силовые тренировки'])
 assert 'Архив' not in str(app.sent[-1])
 print('OK exact Android request, two notes, commit only after consent, recall in new chat, ten palettes')
 for m in models:
  act('new');act('model');click('[data-id="'+m+'"]')
  p.wait_for_selector('#sheet',state='hidden')
  send('Что я предпочитаю?')
  assert app.sent[-1]['model']==m and 'не люблю овсянку' in str(app.sent[-1]),m
 print('OK actual outgoing shared context for all 17 model IDs (simulated API)')
 p.reload();init();click('.intelligence');act('new')
 send('Что приготовить на завтрак?')
 assert 'не люблю овсянку' in str(app.sent[-1]) and 'Архив' not in str(app.sent[-1])
 assert book()['disabled']==['decisions']
 act('tools');tool('temporary')
 send('Что ты обо мне помнишь?')
 assert 'овсянку' not in str(app.sent[-1])
 n=len(app.sent)
 send('Запомни, я люблю кофе')
 assert len(app.sent)==n and len(book()['entries'])==4
 act('tools');tool('temporary');section();click('[name=enabled]')
 p.wait_for_function('async()=>!(await mem.book()).enabled')
 close();act('new');send('Что ты обо мне помнишь?')
 assert 'овсянку' not in str(app.sent[-1]) and 'Архив' not in str(app.sent[-1])
 section();click('[name=enabled]');ok()
 p.wait_for_function('async()=>(await mem.book()).enabled')
 close()
 print('OK persisted after reload, category state, memory off and temporary chat')
 send('Запомни, я люблю овсянку','Я уже сохранил это.')
 expect(loc('.memoryCard [data-old]')).to_be_visible()
 loc('.memoryCard [data-old]').select_option('0')
 apply()
 assert len(book()['entries'])==4
 act('new');send('Что мне нравится?')
 assert 'я люблю овсянку' in str(app.sent[-1]) and 'не люблю овсянку' not in str(app.sent[-1])
 send('Забудь про овсянку')
 loc('.memoryCard [data-old]').select_option('0')
 apply()
 assert len(book()['entries'])==3 and 'овсянку' not in str(book())
 send('Я обычно тренируюсь по субботам.')
 click('[data-memory-cancel]')
 expect(loc('.memoryCard').last).to_contain_text('отменены')
 n=len(app.sent)
 send('Запомни, что у меня аллергия на орехи')
 click('[data-memory-apply]');ok();click('#confirm [value=cancel]')
 assert len(app.sent)==n and len(book()['entries'])==3
 click('[data-memory-cancel]')
 print('OK invalid response fallback, conflict selection, replacement, deletion, suggestion and sensitive consent')
 act('new');send('Запомни, я люблю бег',command('training'))
 click('[data-memory-apply]')
 js("async()=>mem.changeBook(await mem.book(),{enabled:false})")
 ok()
 expect(loc('.memoryCard [role=status]')).to_contain_text('изменилась')
 assert len(book()['entries'])==3
 section();tool('clear');ok()
 expect(loc('[data-list]')).to_contain_text('Нет записей')
 p.reload();init()
 assert not book()['entries'] and js("(async()=>(await db.preferences('chatgpt')).memory.instructions)()")=='Архив2'
 print('OK conflict abort and no resurrection after clear, original data intact')
 assert not app.failures
 b.close()
app.server.shutdown()
