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
for name in sorted(files):
    digest.update(name.encode()+b'\0'+hashlib.sha256((root/name).read_bytes()).digest())
version='kgrv-32-test-'+digest.hexdigest()[:16]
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
const pane=""")
    if name=='sw.js':
        s=re.sub(r'^const INTEGRITY=.*$', 'const INTEGRITY={}',s,flags=re.M)
        s=s.replace("const PREFIX='forge:'+ROOT+':'","if(ROOT!==new URL('/kgrv-ai-test/',self.location.origin).href)throw Error('Неверная область тестового кэша')\nconst PREFIX='kgrv-ai-test:'+ROOT+':'")
    if name=='core.js':
        s=s.replace("open('FORGE',1)","open('kgrv-ai-test.training',1)").replace("a.download=filename","a.download='test-'+filename")
    if name=='ai/store.js':
        s=s.replace("open('kgrv-ai',3)","open('kgrv-ai-test.chats',3)").replace("'kgrv-ai'","'kgrv-ai-test'")
    if name in ['backup.js','editor.js']:
        s=s.replace("'FORGE'","'KGRV_AI_TEST'")
    if name=='entitlement.js':
        # The production module has no preview adapter or URL switch.
        s=s.replace('export const trial=null',"""const previewKey='kgrv-ai-test:preview'
export const trial={
 read(){try{const mode=localStorage.getItem(previewKey);return ['free','premium'].includes(mode)?mode:''}catch{return ''}},
 set(mode){if(mode)localStorage.setItem(previewKey,mode);else localStorage.removeItem(previewKey)}
}""")
    if name=='profile.js':
        s=s.replace('kgrv · 3.2','kgrv · 3.2 · Тест · отдельные локальные данные')
    s=s.replace('kgrv-31-9106c6b226c799d9',version)
    if name!='sw.js':
        s=re.sub(r"""(['"])(\.{1,2}/[\w/.-]+\.(?:js|css))\1""",lambda m:m[0] if m[2]=='./sw.js' else m[1]+m[2]+'?v='+version+m[1],s)
    b.write_text(s)
assert 'kgrv-ai-test.training' in (out/'core.js').read_text()
assert 'kgrv-ai-test.chats' in (out/'ai/store.js').read_text()
integrity={name:'sha256-'+base64.b64encode(hashlib.sha256((out/name).read_bytes()).digest()).decode()
           for name in files if name!='sw.js'}
worker=out/'sw.js'
assert 'const INTEGRITY={}' in worker.read_text()
worker.write_text(worker.read_text().replace('const INTEGRITY={}', 'const INTEGRITY='+json.dumps(integrity,sort_keys=True)))
print(version,len(files))
