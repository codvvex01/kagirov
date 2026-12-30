"""Install an active program image pack, restart offline, then complete a set."""
from pathlib import Path
import sys
exec(Path(__file__).with_name('library-browser.py').read_text().split('with sync_playwright() as pw:')[0])
point(build)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which("chromium"))
 c=b.new_context(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
 c.route('https://**',lambda route:route.fulfill(status=503,body='{}',headers={'Access-Control-Allow-Origin':'*'}))
 p=c.new_page()
 p.set_default_timeout(12000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 def app():
  p.goto(url)
  p.wait_for_selector('#cal')
  p.evaluate("""async()=>{
    window.v=new URL(document.querySelector('script[type=module]').src).search
    window.core=await import('./core.js'+v)
    await navigator.serviceWorker.ready
  }""")
 app()
 p.evaluate("""async()=>{
    const s=core.state,plan=s.programs[0]
    const {exercise}=await import('./catalog.js'+v)
    const {rows,gear}=await (await import('./library/search.js'+v)).catalogData()
    s.activeId=plan.id
    plan.days=plan.days.slice(0,1)
    plan.days[0].exercises=['Жим гантелей лёжа','Махи в стороны'].map(name=>{
     const x=rows.find(y=>y.name===name)
     const e=exercise({name,muscle:x.group,equipment:gear[x.tools[0]],libraryId:x.id,mode:x.mode})
     e.sets[0].weight=10
     return e
    })
    await core.save()
    await (await import('./library/view.js'+v)).openLibrary()
 }""")
 p.locator('[data-menu]').click()
 def txt(t):p.get_by_text(t,exact=True).filter(visible=True).first.click()
 txt('Скачать изображения')
 p.locator('.ex-page:not([hidden]) select').select_option(label='Активная программа')
 txt('Скачать')
 expect(p.locator('.ex-page:not([hidden]) output')).to_contain_text('Загружено · 10',timeout=20000)
 print('PASS active program 10 WebP files',flush=True)
 p.close()
 c.set_offline(True)
 p=c.new_page()
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_default_timeout(12000)
 app()
 p.evaluate("""async()=>{
    const plan=core.state.programs[0]
    await (await import('./training.js'+v)).startWorkout(plan.days[0],undefined,plan.id)
 }""")
 def photos(name):
  expect(p.locator('.tr-pair button:enabled')).to_have_count(2)
  assert all(name in x for x in p.locator('.tr-pair img').evaluate_all('(imgs)=>imgs.map(i=>i.alt)'))
 photos('Жим гантелей лёжа')
 p.locator('.tr-pair button').first.click()
 p.locator('.tr-photo-zoom img').evaluate('(img)=>img.decode()')
 p.locator('.tr-photo-zoom button').click()
 txt('Завершить подход')
 photos('Махи в стороны')
 assert p.evaluate("core.state.session.exercises[0].sets[0].done")
 assert not errors,errors
 print('PASS offline start, zoom, set completion and automatic image change',flush=True)
 b.close()
