"""Generate a scope-locked static test deployment into a separate directory."""
from pathlib import Path
import base64,hashlib,json,re,sys,shutil

root=Path(__file__).resolve().parents[1]
out=Path(sys.argv[1]).resolve()
assert root!=out and root not in out.parents and out.name=='kgrv-ai-test'
sw=(root/'sw.js').read_text()
files=re.findall('"([^"]+)"',sw.split(']')[0])+re.findall("'([^']+)'",sw.split('parsers=[')[1].split(']')[0])+['sw.js','ai/vendor/DOCUMENT-LICENSES.txt','ai/vendor/LICENSES.txt']
# The worker, builder and all shipped assets contribute to this release.
# Changing any of them invalidates the module graph without a manual bump.
digest=hashlib.sha256(Path(__file__).read_bytes())
index=json.loads((root/'library/manifest.json').read_text())
for path,(size,sha) in index['media'].items():
    assert re.fullmatch(r'[a-f0-9]{20}-(208|640|1080)\.webp',path)
    data=(root/'library/media'/path).read_bytes()
    assert len(data)==size and hashlib.sha256(data).hexdigest()==sha
digest.update((root/'library/manifest.json').read_bytes())
for name in sorted(files):
    digest.update(name.encode()+b'\0'+hashlib.sha256((root/name).read_bytes()).digest())
if len(sys.argv)!=3:raise SystemExit('Pass an isolated API URL ending with /v1/')
from urllib.parse import urlparse
same=sys.argv[2]=='same-origin'
pages=sys.argv[2]=='https://kgrv-control-stage.kagirovvv768.workers.dev/v1/'
api=urlparse('https://stage.invalid/v1/' if same else sys.argv[2])
assert api.path=='/v1/' and api.hostname and not api.username and not api.password and not api.query and not api.fragment
assert api.hostname!='kgrv-ai.kagirovvv768.workers.dev' and (api.scheme=='https' or api.scheme=='http' and api.hostname.startswith('127.'))
digest.update(sys.argv[2].encode())
version='kgrv-34-test-'+digest.hexdigest()[:16]
out.mkdir(parents=True,exist_ok=True)
(out/'.nojekyll').touch()
for name in files:
    a,b=root/name,out/name
    b.parent.mkdir(parents=True,exist_ok=True)
    if 'vendor/' in name or a.suffix not in ('.js','.html','.webmanifest'):
        shutil.copyfile(a,b)
        continue
    s=a.read_text()
    if len(sys.argv)>2 and name in ("ai/api.js","remote.js"):s=s.replace("https://kgrv-ai.kagirovvv768.workers.dev/v1/","/v1/" if same else sys.argv[2])
    if pages and name=='ai/api.js':
        # No uploads or generation on the Pages activation stand.
        s=s.replace(" if(path!=='activate'&&!bearer)", """ if(path==='chat/completions')throw new ApiError(503,'Генерация отключена на тестовом стенде.')
 if(path!=='activate'&&!bearer)""")
        start=s.index("  if(path==='activate'&&response.status===400)")
        end=s.index('  throw await serverError(response,path)',start)
        s=s[:start]+"""  if(path==='activate'&&response.status!==429){
   const code=response.status===400?await response.json().then(x=>x?.error,()=>null):null
   if(code==='invalid_promo')throw new ApiError(400,'Проверьте код Control Center. Он может быть недействителен, отключён, просрочен или уже использован.')
   throw new ApiError(response.status,'Тестовый сервер активации недоступен (HTTP '+response.status+'). Проверьте сборку kgrv-control-stage и подключение тестовой D1.')
  }
"""+s[end:]
    if pages and name=='premium.js':
        s=s.replace('Введите код доступа','Код из Control Center 3.3').replace('Напишите владельцу в Telegram, оплатите вручную и активируйте полученный промокод.', 'Тестовый стенд · Только коды Control Center 3.3. Оплата не нужна. Генерация ИИ отключена.')
        s=re.sub(r' <a class="prGet" href="https://t.me/kgrv091".*?</a>', ' <p class="small">Тест · Control Center 3.3</p>',s)
    if name=='remote.js':s=s.replace('if(value.test!==false)throw Error()','test=value.test===true')
    if name=='manifest.webmanifest':
        m=json.loads(s)
        m.update(id='/kgrv-ai-test/',scope='/kgrv-ai-test/',start_url='/kgrv-ai-test/',name='kgrv · Тест',short_name='kgrv Тест')
        s=json.dumps(m,ensure_ascii=False,indent=2)
    if name=='index.html':
        old_api="https://kgrv-ai.kagirovvv768.workers.dev"
        s=s.replace(" "+old_api,"") if same else s.replace(old_api,api.scheme+'://'+api.netloc)
        s=s.replace('<head>','<head>\n<meta name="robots" content="noindex,nofollow,noarchive">').replace('>kgrv</title>','>kgrv · Тест</title>').replace('content="kgrv"','content="kgrv · Тест"')
    if name=='app.js':
        s=s.replace('const pane=',"""const testRoot=new URL('/kgrv-ai-test/',location.origin)
if(new URL('./',import.meta.url).href!==testRoot.href||![testRoot.pathname,testRoot.pathname+'index.html'].includes(location.pathname))throw Error('Неверный путь тестовой версии')
const pane=""")
    if name=='sw.js':
        s=re.sub(r'^const INTEGRITY=.*$', 'const INTEGRITY={}',s,flags=re.M)
        s=s.replace("const PREFIX='forge:'+ROOT+':'","if(ROOT!==new URL('/kgrv-ai-test/',self.location.origin).href)throw Error('Неверная область тестового кэша')\nconst PREFIX='kgrv-ai-test:'+ROOT+':'")
    if name=='core.js':
        s=s.replace("open('FORGE',1)","open('kgrv-ai-test.training',1)").replace("a.download=filename","a.download='test-'+filename")
    if name=='ai/store.js':
        if pages:
            # 3.2 test used the real subscription service. Never forward its token.
            s=s.replace("const sessionKey='session'","const sessionKey='control-stage:v1:session'").replace("const planKey='premium:1:status'","const planKey='control-stage:v1:plan'")
        s=s.replace("open('kgrv-ai',3)","open('kgrv-ai-test.chats',3)").replace("'kgrv-ai'","'kgrv-ai-test'")
    if name in ['backup.js','editor.js']:
        s=s.replace("'FORGE'","'KGRV_AI_TEST'")
    if name=='profile.js':
        s=s.replace('kgrv · 3.4 · Exercise Library','kgrv · 3.4 · Exercise Library · Тест')
    s=s.replace('kgrv-34-9765b59e5250356d',version)
    if name!='sw.js':
        s=re.sub(r"""(['"])(\.{1,2}/[\w/.-]+\.(?:js|css))\1""",lambda m:m[0] if m[2]=='./sw.js' else m[1]+m[2]+'?v='+version+m[1],s)
    b.write_text(s)
assert 'kgrv-ai-test.training' in (out/'core.js').read_text()
assert 'kgrv-ai-test.chats' in (out/'ai/store.js').read_text()
if pages:
    assert "const sessionKey='control-stage:v1:session'" in (out/'ai/store.js').read_text()
    assert "const planKey='control-stage:v1:plan'" in (out/'ai/store.js').read_text()
    assert 'Control Center 3.3' in (out/'premium.js').read_text()
    assert "if(path==='chat/completions')throw" in (out/'ai/api.js').read_text()
    for name in ('ai/api.js','remote.js','index.html'):
        source=(out/name).read_text()
        assert 'kgrv-ai.kagirovvv768.workers.dev' not in source and api.netloc in source
if same:
    for name in ('ai/api.js','remote.js'):
        content=(out/name).read_text()
        assert "='/v1/'" in content and 'same-origin' not in content and 'kgrv-ai.kagirovvv768.workers.dev' not in content
integrity={name:'sha256-'+base64.b64encode(hashlib.sha256((out/name).read_bytes()).digest()).decode()
           for name in files if name!='sw.js'}
worker=out/'sw.js'
assert 'const INTEGRITY={}' in worker.read_text()
worker.write_text(worker.read_text().replace('const INTEGRITY={}', 'const INTEGRITY='+json.dumps(integrity,sort_keys=True)))
shutil.copytree(root/'library/media',out/'library/media',dirs_exist_ok=True)
shutil.copyfile(root/'library/manifest.json',out/'library/manifest.json')
print(version,len(files))
