"""Local subscription and theme checks. No external traffic or real clipboard."""
import browser as app
import os
from playwright.sync_api import sync_playwright,expect

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=app.shutil.which('chromium'))
    c=b.new_context(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,reduced_motion='reduce')
    p=c.new_page()
    p.set_default_timeout(10000)
    p.add_init_script("Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copied=text}})")
    external=[]
    def intercept(route):
        external.append(route.request.url)
        route.fulfill(status=200,content_type='text/plain',body='Fixture')
    c.route('https://t.me/kgrv091',intercept)
    p.goto(app.url)
    p.wait_for_selector('#cal')
    p.evaluate("""async()=>{
      const v=new URL(document.querySelector('script[type=module]').src).search
      window.palette=await import('./themes.js'+v)
      const sections={home:{accent:'#112233'},life:{accent:'#221122'},nutrition:{accent:'#334455'},training:{accent:'#445566'},claude:{accent:'#338811'},chatgpt:{accent:'#552233',chat:'#220011'}}
      palette.applyTheme({colors:{accent:'#665544'},sections})
    }""")
    for i,zone,col in [(1,'sport','#445566'),(2,'nutrition','#334455'),(3,'life','#221122'),(4,'profile','#665544'),(0,'home','#112233')]:
        p.click(f'[data-tab="{i}"]')
        p.wait_for_selector(f'html[data-zone={zone}]')
        assert p.evaluate("document.documentElement.style.getPropertyValue('--p-accent')")==col
    print('OK legacy training, independent sport/nutrition/life and global fallback')
    for key in ['claude','chatgpt']:
        app.family(p,key)
        p.wait_for_selector('.aiOwner')
        assert p.evaluate("document.documentElement.dataset.zone")=='intelligence'
        assert p.evaluate("getComputedStyle(document.querySelector('#aiSpace')).getPropertyValue('--accent')")=='#338811'
        assert p.evaluate("getComputedStyle(document.querySelector('#aiSpace')).backgroundColor")=='rgb(34, 0, 17)'
        p.click('[data-action=back]')
    p.evaluate('palette.applyTheme(palette.presets.Original)')
    p.click('.intelligence')
    a=p.locator('.aiPrice a')
    expect(a).to_have_text('Получить Premium')
    expect(a).to_have_attribute('href','https://t.me/kgrv091')
    expect(p.locator('.aiPrice b')).to_have_text('$12')
    expect(p.locator('.aiPrice strong')).to_have_text('За 30 дней')
    assert all(t not in p.locator('.aiGate').inner_text() for t in ['$10','Срок и лимиты','Одна подписка для'])
    for theme in p.evaluate('Object.keys(palette.presets)'):
        p.evaluate('name=>palette.applyTheme(palette.presets[name])',theme)
        app.check_size(p)
        if os.getenv('PREVIEW') and theme in ['Light','Original']:
            p.screenshot(path=os.path.join(os.environ['PREVIEW'],theme+'.png'))
    for width in [320,375,430,768]:
        p.set_viewport_size(dict(width=width,height=640))
        app.check_size(p)
    p.click('.aiOwner')
    assert p.evaluate('window.copied')=='@kgrv091'
    with c.expect_page() as tab:
        a.click()
    tab.value.wait_for_url('https://t.me/kgrv091',timeout=8000)
    assert external==['https://t.me/kgrv091'],external
    assert tab.value.evaluate('window.opener===null')
    print('OK all presets, 320–768, $12 for 30 days, copy handle, isolated Telegram click')
    rejection='rate_limited'
    calls=[]
    def limited(route):
        path=route.request.url[len(app.worker):]
        if route.request.method!='OPTIONS':
            calls.append(path)
            if path==('models' if rejection=='rate_limited' else 'chat/completions'):
                return route.fulfill(status=429,json={'error':rejection,'message':'PRIVATE'},
                  headers={'Access-Control-Allow-Origin':app.origin})
        app.mock(route)
    p.route(app.worker+'**',limited)
    p.click('[data-action=back]')
    p.evaluate('''async()=>{
        const v=new URL(document.querySelector('script[type=module]').src).search
        await (await import('./ai/store.js'+v)).setToken('test-session')
    }''')
    p.click('.intelligence')
    expect(p.locator('.aiConnection')).to_contain_text('Проверка моделей')
    assert calls.count('chat/completions')==0
    rejection='quota_exceeded'
    p.click('[data-action=connect]')
    p.click('[data-action=model]')
    p.click('[data-id=claude-sonnet-5]')
    expect(p.locator('[data-action=model]')).to_contain_text('Claude Sonnet 5')
    p.wait_for_selector('#sheet',state='hidden')
    p.fill('.aiComposer textarea','Дальше')
    expect(p.locator('[data-action=send]')).to_be_enabled()
    p.evaluate('''()=>{const send=document.querySelector('[data-action=send]');send.click();send.click()}''')
    expect(p.locator('.aiFailure')).to_contain_text('Сервер kgrv')
    assert calls.count('chat/completions')==1
    rejection='upstream_rate'
    p.click('[data-action=retry]')
    expect(p.locator('.aiFailure')).to_contain_text('Поставщик ИИ')
    assert calls.count('chat/completions')==2
    assert 'PRIVATE' not in p.locator('#aiSpace').inner_text()
    expect(p.locator('.aiUser')).to_have_count(1)
    print('OK catalogue 429 on open, quota on double submit, upstream 429 on manual retry, no duplication')
    b.close()
app.server.shutdown()
