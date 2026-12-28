"""Measure real role=switch controls in each type of host, including large text."""
import browser as app
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=app.shutil.which('chromium'))
 c=b.new_context(viewport=dict(width=320,height=660),has_touch=True,is_mobile=True,reduced_motion='reduce')
 p=c.new_page()
 p.set_default_timeout(10000)
 p.goto(app.url)
 p.wait_for_selector('#cal')
 js,click,loc=p.evaluate,p.click,p.locator
 js("""async()=>{
  window.colors=await import('./themes.js'+new URL(document.querySelector('script[type=module]').src).search)
  document.documentElement.style.fontSize='21px'
 }""")
 def check(scope):
  p.wait_for_selector(scope+' input[role=switch]')
  count=js("""scope=>{
   const nodes=[...document.querySelector(scope).querySelectorAll('input[role=switch]')].filter(n=>n.getBoundingClientRect().width)
   for(const name in colors.presets){
    colors.applyTheme(colors.presets[name])
    for(const n of nodes){
     const old=n.checked
     for(const value of [false,true]){
      n.checked=value
      const t=getComputedStyle(n,'::before'),r=n.getBoundingClientRect()
      const x=parseFloat(t.left)+new DOMMatrix(t.transform==='none'?undefined:t.transform).m41
      if(r.width!==46||r.height!==27||r.right>innerWidth||r.left<0||x!==(value?21:2)||parseFloat(t.width)!==23||parseFloat(t.height)!==23||parseFloat(t.top)!==2)throw Error([name,n.outerHTML,x,r.left,r.right,r.width,r.height].join(' '))
     }
     n.checked=old
    }
   }
   colors.applyTheme(colors.presets.Original)
   return nodes.length
  }""",scope)
  print('OK',scope,count,'controls in 10 themes, on/off')
 def tab(n):click('[data-tab="'+str(n)+'"]')
 def close():click('.sheetClose')
 tab(4);check('.preferences')
 click('#modules');check('.modulePrefs');close()
 click('#sounds');check('#studio');click('#studio header button:first-child')
 tab(2);click('[data-g=meal]');check('.dailyForm');close()
 tab(3);click('[data-g=create]')
 loc('#sheet [name=repeat]').select_option(label='Дни недели')
 check('.dailyForm');close()
 tab(0);click('.intelligence');click('[data-action=local]')
 click('[data-action=settings]');check('.aiPanel')
 click('[data-do=memory]');click('.evo details summary');check('.evo')
 click('[data-evo=new]');check('.evo');close()
 click('[data-action=tools]');click('[data-evo=rights]')
 js("document.querySelectorAll('.evo details').forEach(el=>el.open=true)")
 check('.evo')
 b.close()
app.server.shutdown()
