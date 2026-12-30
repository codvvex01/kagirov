"""Additional editor and cache flow on synthetic test state in Chromium."""
from pathlib import Path
import sys
exec(Path(__file__).with_name('library-browser.py').read_text().split('with sync_playwright() as pw:')[0])
point(build)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which("chromium"))
 c=b.new_context(viewport=dict(width=360,height=790),is_mobile=True,has_touch=True)
 c.route('https://**',lambda route:route.fulfill(status=503,body='{}',headers={'Access-Control-Allow-Origin':'*'}))
 p=c.new_page()
 p.set_default_timeout(6500)
 p.on('pageerror',lambda e:print('ERROR',e))
 p.goto(url)
 p.wait_for_selector('#cal')
 p.evaluate("""async()=>{
  window.v=new URL(document.querySelector('script[type=module]').src).search
  window.core=await import('./core.js'+v)
  core.state.programs=[];core.state.activeId=''
  await core.save()
 }""")
 def txt(t):p.get_by_text(t,exact=True).filter(visible=True).first.click()
 def sel(q):return p.locator('.ex-page:not([hidden]) '+q)
 def back():sel('[data-back]').click()
 def find(s):
  sel('input[type=search]').fill(s)
  sel('[data-pick]').first.click()
 p.locator('[data-tab="1"]').click()
 txt('Новая программа')
 p.get_by_placeholder('Введите название').fill('Новая')
 txt('Добавить день')
 txt('Добавить упражнения')
 find('Жим лёжа')
 find('Молотки')
 sel('[data-submit]').click()
 assert p.evaluate('core.state.programs.length')==0
 p.get_by_text('Жим штанги лёжа',exact=False).first.click()
 p.locator('.tr-fields input').first.fill('65')
 txt('Добавить подход')
 txt('Готово')
 p.get_by_label('Заменить упражнение',exact=True).first.click()
 find('Жим гантелей лёжа')
 txt('Сохранить подходы и отдых')
 assert p.locator('.tr-fields input').first.input_value()==''
 assert p.locator('.tr-fields').count()==2
 txt('Готово')
 p.get_by_label('Выше',exact=True).first.click()
 txt('Готово')
 txt('Сохранить программу')
 txt('Библиотека упражнений')
 sel('[data-star]').first.click()
 sel('[data-menu]').click()
 txt('Скачать иллюстрации')
 txt('Скачать')
 p.get_by_text('Загружено · ',exact=False).wait_for()
 back();back();back()
 assert p.evaluate('core.state.programs[0].days[0].exercises[0].name')=='Молотки'
 p.evaluate("""async()=>{
  const {startWorkout}=await import('./training.js'+v)
  const {startRest}=await import('./tools.js'+v)
  const plan=core.state.programs[0]
  await startWorkout(plan.days[0],undefined,plan.id)
  startRest(130)
 }""")
 p.locator('.tr-weight input').first.fill('12')
 before=p.evaluate('[core.state.session.current,core.state.rest.end,core.state.programs,core.state.session.exercises[0].sets[0].draft]')
 p.locator('.tr-active h2 button').first.click()
 sel('.ex-film button').first.click()
 sel('.ex-zoom').click()
 back();back()
 assert p.evaluate('[core.state.session.current,core.state.rest.end,core.state.programs,core.state.session.exercises[0].sets[0].draft]')==before
 txt('Добавить упражнение')
 find('Планка')
 find('Подтягивания')
 sel('[data-submit]').click()
 p.wait_for_selector('.ex-lib',state='detached')
 assert p.evaluate('core.state.session.exercises.length')==4
 assert p.evaluate('core.state.programs')==before[2]
 print('PASS create, multi, sets, replace, reorder, cache download, zoom, current, draft, rest, add without template mutation')
 b.close()
