"""Generate a scope-locked static test deployment into a separate directory."""
from pathlib import Path
import json,re,sys,shutil

root=Path(__file__).resolve().parents[1]
out=Path(sys.argv[1]).resolve()
assert root!=out and root not in out.parents and out.name=='kgrv-ai-test'
version='kgrv-30-test-3'
sw=(root/'sw.js').read_text()
files=re.findall('"([^"]+)"',sw.split(']')[0])+re.findall("'([^']+)'",sw.split('parsers=[')[1].split(']')[0])+['sw.js','ai/vendor/DOCUMENT-LICENSES.txt','ai/vendor/LICENSES.txt']
out.mkdir(parents=True,exist_ok=True)
(out/'.nojekyll').touch()
for name in files:
    a,b=root/name,out/name
    b.parent.mkdir(parents=True,exist_ok=True)
    if 'vendor/' in name or a.suffix not in ('.js','.html','.webmanifest'):
        shutil.copyfile(a,b)
        continue
    s=a.read_text()
    if name=='manifest.webmanifest':
        m=json.loads(s)
        m.update(id='/kgrv-ai-test/',scope='/kgrv-ai-test/',start_url='/kgrv-ai-test/',name='kgrv · Тест',short_name='kgrv Тест')
        s=json.dumps(m,ensure_ascii=False,indent=2)
    if name=='index.html':
        s=s.replace('<head>','<head>\n<meta name="robots" content="noindex,nofollow,noarchive">').replace('>kgrv</title>','>kgrv · Тест</title>').replace('content="kgrv"','content="kgrv · Тест"')
    if name=='app.js':
        s=s.replace('const pane=',"""const testRoot=new URL('/kgrv-ai-test/',location.origin)
if(new URL('./',import.meta.url).href!==testRoot.href||![testRoot.pathname,testRoot.pathname+'index.html'].includes(location.pathname))throw Error('Неверный путь тестовой версии')
const pane=""").replace("register('./sw.js',{updateViaCache:'none'})","register(new URL('sw.js',testRoot),{scope:testRoot.href,updateViaCache:'none'})")
    if name=='sw.js':
        s=s.replace("const PREFIX='forge:'+ROOT+':'","if(ROOT!==new URL('/kgrv-ai-test/',self.location.origin).href)throw Error('Неверная область тестового кэша')\nconst PREFIX='kgrv-ai-test:'+ROOT+':'")
    if name=='core.js':
        s=s.replace("open('FORGE',1)","open('kgrv-ai-test.training',1)").replace("a.download=filename","a.download='test-'+filename")
    if name=='ai/store.js':
        s=s.replace("open('kgrv-ai',3)","open('kgrv-ai-test.chats',3)").replace("'kgrv-ai'","'kgrv-ai-test'")
    if name in ['backup.js','editor.js']:
        s=s.replace("'FORGE'","'KGRV_AI_TEST'")
    if name=='ai/chat.js':
        s=s.replace('<div class="aiPrice','<p class="small">Тестовый сайт использует действующий сервер. Активация расходует промокод.</p><div class="aiPrice')
    if name=='profile.js':
        s=s.replace('kgrv · 3.0','kgrv · 3.0 · Тест · отдельные локальные данные')
    s=s.replace('kgrv-2-2-1',version)
    if name!='sw.js':
        s=re.sub(r"""(['"])(\.{1,2}/[\w/.-]+\.(?:js|css))\1""",lambda m:m[0] if m[2]=='./sw.js' else m[1]+m[2]+'?v='+version+m[1],s)
    b.write_text(s)
assert 'kgrv-ai-test.training' in (out/'core.js').read_text()
assert 'kgrv-ai-test.chats' in (out/'ai/store.js').read_text()
print(version,len(files))
