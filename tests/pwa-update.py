"""Start with an actual previously published site in a persistent profile.
Usage: python tests/pwa-update.py /path/to/old/gh-pages
Only loopback is used. No direct update() or skipWaiting() calls from tests.
"""
import os, shutil, sys, tempfile, subprocess, threading, time, json
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright,expect

repo=Path(__file__).resolve().parents[1]
old=Path(sys.argv[1]).resolve()
work=tempfile.TemporaryDirectory()
root=Path(work.name)
os.chdir(root)
def build(label):
    src=root/label/'src'
    shutil.copytree(repo,src,ignore=shutil.ignore_patterns('.git','node_modules','__pycache__','out'))
    with (src/'profile.js').open('a') as f:f.write('\n// '+label+'\n')
    target=src.parent/'kgrv-ai-test'
    subprocess.run([sys.executable,src/'tools/stage-genesis.py',target],check=True)
    return target
def version(folder):return (folder/'sw.js').read_text().split("'")[1]
a,b,c,d=map(build,['first','second','third','fourth'])
assert len({version(a),version(b),version(c)})==3
def deploy(folder):
    link=root/'next'
    link.symlink_to(folder,target_is_directory=True)
    link.replace(root/'kgrv-ai-test')
deploy(old)
requests=[]
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
    def do_GET(self):
        requests.append(self.path)
        if 'If-Modified-Since' in self.headers:del self.headers['If-Modified-Since']
        super().do_GET()
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
site=f'http://127.0.0.1:{server.server_port}/kgrv-ai-test/'
def current(p):
    return p.evaluate("new URL(document.querySelector('script[type=module]').src).searchParams.get('v')")
def wait(page,fn):
    for _ in range(220):
        try:
            if fn():return
        except Exception as err:
            if 'context was destroyed' not in str(err):raise
        page.wait_for_timeout(100)
    raise AssertionError((page.url,requests[-6:],page.evaluate('caches.keys()')))
def active(p,v):
    wait(p,lambda:p.evaluate("""async v=>{
     const reg=await navigator.serviceWorker.getRegistration()
     return !reg.installing&&!reg.waiting&&!!reg.active&&reg.active===navigator.serviceWorker.controller&&
       (await caches.keys()).some(k=>k.endsWith(v)&&k.includes('/kgrv-ai-test/'))
    }""",v))
def launch(pw):
    return pw.chromium.launch_persistent_context(root/'profile',headless=True,executable_path=shutil.which('chromium'),
            viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
def pages(ctx):
    ctx.set_default_timeout(12000)
    ctx.route('https://**',lambda route:route.abort())
    ctx.add_init_script("""if(location.pathname.startsWith('/kgrv-ai-test/')){
      navigator.serviceWorker.addEventListener('message',e=>{
       if(e.source===navigator.serviceWorker.controller&&e.data?.type==='kgrv:active')window.observedVersion=e.data.version
      })
      window.opens=+(sessionStorage.getItem('counter')||'0')+1
      sessionStorage.setItem('counter',opens)
    }""")
    p=ctx.new_page()
    p.goto(site)
    p.wait_for_selector('#cal')
    return p
with sync_playwright() as pw:
    ctx=launch(pw)
    p=pages(ctx)
    p.evaluate('navigator.serviceWorker.ready')
    p.reload()
    p.wait_for_selector('#cal')
    assert current(p)==version(old)
    p.evaluate("""async()=>{
      localStorage.setItem('sentinel','keep')
      for(const name of ['forge:'+location.origin+'/kagirov/:kgrv-2-2-1','another-cache']){
       const cache=await caches.open(name)
       await cache.put('./sentinel',new Response('keep'))
      }
    }""")
    ctx.close()
    deploy(a)
    requests.clear()
    ctx=launch(pw)
    p=pages(ctx)
    print('Reopened persistent profile',current(p))
    active(p,version(a))
    if (old/'update.js').exists():
        # A controlled Genesis window supports the activation handshake.
        wait(p,lambda:current(p)==version(a))
        p.wait_for_selector('#cal')
        p.wait_for_timeout(600)
        assert p.evaluate('opens') in (1,2)
        print('OK Genesis startup on current version, openings',p.evaluate('opens'))
    else:
        assert p.evaluate('opens')==1
    # The archived page predates update listeners. Let it keep its UI.
    if current(p)==version(old):
        ctx.set_offline(True)
        p.click('[data-tab="4"]')
        p.wait_for_selector('#modules')
        ctx.set_offline(False)
    q=ctx.new_page()
    q.goto(site)
    q.wait_for_selector('#cal')
    assert current(q)==version(a)
    # A persistent Chrome profile can reopen its last tab independently.
    # An unmodified legacy window must keep its own cache until it closes.
    for tab in ctx.pages:
        if tab!=q and tab.url.startswith(site):tab.close()
    assert q.evaluate("localStorage.sentinel==='keep'")
    print('OK archived PWA, old lazy module and new window coexist')
    # A legitimate 200 response with stale module contents must fail installation.
    bad=root/'bad'
    shutil.copytree(b,bad)
    (bad/'profile.js').write_bytes((a/'profile.js').read_bytes())
    deploy(bad)
    requests.clear()
    q.evaluate("dispatchEvent(new Event('online'))")
    wait(q,lambda:any(s.startswith('/kgrv-ai-test/profile.js?v='+version(b)) for s in requests))
    wait(q,lambda:q.evaluate('navigator.serviceWorker.ready.then(r=>!r.installing&&!r.waiting)'))
    assert q.evaluate('opens')==1 and current(q)==version(a)
    ctx.set_offline(True)
    q.reload()
    q.wait_for_selector('#cal')
    assert current(q)==version(a)
    print('OK mixed response rejected, previous complete version starts offline')
    deploy(b)
    ctx.set_offline(False)
    wait(q,lambda:current(q)==version(b))
    q.wait_for_selector('#cal')
    q.wait_for_timeout(800)
    count=q.evaluate('opens')
    assert count==3,count
    q.evaluate("dispatchEvent(new Event('online')); dispatchEvent(new Event('online'))")
    q.wait_for_timeout(800)
    assert q.evaluate('opens')==count
    print('OK reconnect, exactly one automatic reload, no loop')
    q.click('.intelligence')
    q.click('[data-action=local]')
    q.fill('.aiComposer textarea','Незавершённый черновик')
    deploy(c)
    fresh=ctx.new_page()
    fresh.goto(site)
    wait(fresh,lambda:current(fresh)==version(c))
    fresh.wait_for_selector('#cal')
    active(q,version(c))
    wait(q,lambda:q.evaluate('window.observedVersion')==version(c))
    assert q.evaluate('opens')==count and current(q)==version(b)
    expect(q.locator('.aiComposer textarea')).to_have_value('Незавершённый черновик')
    assert fresh.evaluate('opens') in (1,2)
    assert any(k.endswith(version(b)) for k in q.evaluate('caches.keys()'))
    ctx.set_offline(True)
    q.click('[data-action=back]')
    q.click('[data-tab="4"]')
    q.wait_for_selector('#modules')
    q.close()
    fresh.reload()
    fresh.wait_for_selector('#cal')
    wait(fresh,lambda:len(fresh.evaluate('caches.keys()'))==3)
    assert fresh.evaluate("""async()=>localStorage.sentinel==='keep'&&
      (await (await caches.open('forge:'+location.origin+'/kagirov/:kgrv-2-2-1')).match('./sentinel')).text().then(t=>t==='keep')""")
    assert 'another-cache' in fresh.evaluate('caches.keys()')
    fresh.click('.intelligence')
    fresh.click('[data-action=local]')
    expect(fresh.locator('.aiComposer textarea')).to_have_value('Незавершённый черновик')
    print('OK automatic startup, two live versions, persisted draft, scoped cleanup and offline restart')
    fresh.click('[data-action=back]')
    ctx.set_offline(False)
    workout=ctx.new_page()
    workout.goto(site)
    workout.wait_for_selector('#cal')
    before=workout.evaluate("""async v=>{
      const {state}=await import('./core.js?v='+v)
      await (await import('./training.js?v='+v)).startWorkout(state.programs[0].days[0],undefined,state.programs[0].id)
      return state.session.id
    }""",version(c))
    assert before
    deploy(d)
    workout.evaluate("dispatchEvent(new Event('online'))")
    active(workout,version(d))
    # A cache key exists as soon as installation starts. Require a reply
    # from the real controller before cutting connectivity.
    wait(workout,lambda:workout.evaluate('window.observedVersion')==version(d))
    workout.wait_for_timeout(500)
    assert workout.evaluate('opens')==1 and current(workout)==version(c)
    assert workout.evaluate("async v=>(await import('./core.js?v='+v)).state.session.id",version(c))==before
    ctx.set_offline(True)
    workout.reload()
    workout.wait_for_selector('.tr-session')
    assert current(workout)==version(d)
    assert workout.evaluate("async v=>(await import('./core.js?v='+v)).state.session.id",version(d))==before
    print('OK workout protected during activation, recovered offline on new build')
    ctx.close()
server.shutdown()
