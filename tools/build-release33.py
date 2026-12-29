"""Generate production web assets outside the repository. No server artifacts."""
from pathlib import Path
import base64, hashlib, json, re, sys, shutil
root=Path(__file__).resolve().parents[1]
out=Path(sys.argv[1]).resolve()
if out.name!='kagirov' or root in out.parents or out.exists():raise SystemExit('Pass a new directory named kagirov outside the source tree')
sw=(root/'sw.js').read_text()
files=re.findall('"([^"]+)"',sw.split(']')[0])+re.findall("'([^']+)'",sw.split('parsers=[')[1].split(']')[0])+['sw.js','ai/vendor/DOCUMENT-LICENSES.txt','ai/vendor/LICENSES.txt']
digest=hashlib.sha256(Path(__file__).read_bytes())
for name in sorted(files):
    digest.update(name.encode()+b'\0'+hashlib.sha256((root/name).read_bytes()).digest())
version='kgrv-33-'+digest.hexdigest()[:16]
dev=sw.split("'")[1]
assert dev.startswith('kgrv-33-dev-') and len(files)==len(set(files))
out.mkdir(parents=True)
(out/'.nojekyll').touch()
for name in files:
    a,b=root/name,out/name
    b.parent.mkdir(parents=True,exist_ok=True)
    if 'vendor/' in name or a.suffix not in ('.js','.html','.css','.webmanifest'):
        shutil.copyfile(a,b)
        continue
    s=a.read_text().replace(dev,version)
    if name=='sw.js':s=re.sub(r'^const INTEGRITY=.*$', 'const INTEGRITY={}',s,flags=re.M)
    if name!='sw.js':
        s=re.sub(r"""(['"])(\.{1,2}/[\w/.-]+\.(?:js|css))\1""",lambda m:m[0] if m[2]=='./sw.js' else m[1]+m[2]+'?v='+version+m[1],s)
    if name=='remote.js':
        s=s.replace('test=value.test===true','if(value.test!==false)throw Error()')
    for banned in ['kgrv-ai-test','control-stage','kgrv-client-stage','stage_no_generation','data-sim','kgrv-33-dev-','kgrv-32-','kgrv-33-test-']:
        assert banned not in s,(name,banned)
    b.write_text(s)
for name in ['index.html','remote.js','ai/api.js']:
    assert 'https://kgrv-ai.kagirovvv768.workers.dev' in (out/name).read_text()
assert "open('FORGE',1)" in (out/'core.js').read_text()
for key in ["open('kgrv-ai',3)","sessionKey='session'","planKey='premium:1:status'"]:
    assert key in (out/'ai/store.js').read_text()
assert 'https://t.me/kgrv091' in (out/'premium.js').read_text()
integrity={name:'sha256-'+base64.b64encode(hashlib.sha256((out/name).read_bytes()).digest()).decode()
           for name in files if name!='sw.js'}
worker=out/'sw.js'
assert 'const INTEGRITY={}' in worker.read_text()
worker.write_text(worker.read_text().replace('const INTEGRITY={}', 'const INTEGRITY='+json.dumps(integrity,sort_keys=True)))
print(version,len(files))
