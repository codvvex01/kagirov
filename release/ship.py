"""One fixed production release. Fail closed. Never echo exceptions, HTTP bodies or IDs."""
import base64, gzip, hashlib, io, json, os, re, secrets, sqlite3, sys, time
from pathlib import Path
from email.parser import BytesParser
from email import policy
from urllib.request import build_opener, HTTPRedirectHandler, Request
from urllib.error import HTTPError
from urllib.parse import urlparse
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

BASE='480e7fdcf6be8dc256271fb7c59fb6803cbdffa7'
SITE='f1d2e4469877a2f4c41b4c0fb1c3edf7729d91ee'
BUILD='kgrv-33-23d6f9f5b18fcd07'
TEST='fde72196-4124-4355-bc2c-3abcafd4efd0'
ORIGIN='https://codvvex01.github.io'
HOST='.kagirovvv768.workers.dev'
API='kgrv-ai'
OWNER='kgrv-control'
VAULT='kgrv-vault-33'
TABLES=('promo_codes','subscriptions','sessions','rate_limits','usage_logs')
ROOT=Path(__file__).resolve().parents[1]
SCRIPT='/workers/scripts/'
D1='/d1/database/'
ENV=os.environ
area='start'
def step(tag):
    global area
    area=tag
    print(tag,flush=True)
def require(cond):
    if not cond: raise ValueError()
def uuid(x):
    require(re.fullmatch('[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}',x))
    return x
def secret(k):
    s=ENV[k]
    require(re.fullmatch('[A-Za-z0-9]{64}',s) and len(set(s))>=16)
    return s
def encode(b):return base64.b64encode(b).decode()
def decode(s):return base64.b64decode(s,validate=True)
def sha(b):return hashlib.sha256(b).hexdigest()
def pack(v):return json.dumps(v,sort_keys=True,separators=(',',':')).encode()
def migration():
    return b'\n'.join((ROOT/'center'/f).read_bytes() for f in ('live.sql','migration.sql'))
class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self,*args):return None
def http(url,method='GET',data=None,headers=None,limit=160*1024*1024):
    h={'User-Agent':'kgrv-release/3.3',**(headers or {})}
    if isinstance(data,(dict,list)):
        data=pack(data)
        h['Content-Type']='application/json'
    with build_opener(NoRedirect).open(Request(url,data=data,headers=h,method=method),timeout=75) as r:
        raw=r.read(limit+1)
        require(len(raw)<=limit)
        return raw,r.headers
def cf(path,body=None,method=None,raw=False,headers=None):
    account=ENV['CF_ACCOUNT_ID']
    require(re.fullmatch('[a-f0-9]{32}',account) and ENV['CF_TOKEN'])
    data,h=http('https://api.cloudflare.com/client/v4/accounts/'+account+path,method or ('GET' if body is None else 'POST'),body,
                {'Authorization':'Bearer '+ENV['CF_TOKEN'],**(headers or {})})
    if raw:return data,h
    obj=json.loads(data)
    require(obj['success'] is True)
    return obj['result']
def query(db,sql,*params):
    r=cf(D1+uuid(db)+'/query',{'sql':sql,'params':list(params)})
    require(len(r)==1 and r[0]['success'])
    return r[0]['results']
def active(name):
    d=cf(SCRIPT+name+'/deployments')['deployments'][0]
    v=d['versions']
    require(len(v)==1 and v[0]['percentage']==100)
    return uuid(v[0]['version_id'])
def binding_map(name):
    cfg=cf(SCRIPT+name+'/settings')
    return cfg,{b['name']:b for b in cfg['bindings']}
def model_ids():
    ids=re.findall(r"\['([a-z0-9.-]+)','(?:GPT-|Claude )",(ROOT/'ai/models.js').read_text())
    require(len(set(ids))==17)
    return set(ids)
def identify():
    step('ACCOUNT_AND_BINDINGS')
    require(cf('/workers/subdomain')['subdomain']=='kagirovvv768')
    require(cf(SCRIPT+API+'/subdomain')['enabled'])
    cfg,b=binding_map(API)
    require(b['DB']['type']=='d1')
    db=uuid(b['DB'].get('database_id') or b['DB'].get('id'))
    require(db!=TEST)
    info=cf(D1+db)
    require(not re.search('stage|vault|test',info['name'],re.I))
    require(all(b[k]['type']=='secret_text' for k in ('PROMO_SECRET','TRIKLZ_API_KEY')))
    require('MODEL_CONFIG' in b and 'STAGE' not in b)
    require(all(k=='DB' or v['type'] in ('secret_text','plain_text','json') for k,v in b.items()))
    if b['MODEL_CONFIG']['type']=='plain_text':
        require({m['id'] for m in json.loads(b['MODEL_CONFIG']['text'])}==model_ids())
    require(not query(db,"SELECT name FROM sqlite_master WHERE name='cc_isolated_stage_v1'"))
    return db
def vault_id(db):
    step('VAULT_ID')
    rows=cf('/d1/database?name='+VAULT)
    ids=[uuid(r['uuid']) for r in rows if r['name']==VAULT]
    require(len(ids)==1 and ids[0] not in (TEST,db))
    v=ids[0]
    require(cf(D1+v)['name']==VAULT)
    require(not query(v,"SELECT name FROM sqlite_master WHERE type='table' AND name NOT GLOB '_cf_*' AND name NOT GLOB 'sqlite_*' AND name NOT IN ('sealed33','manifest33')"))
    return v
def modules(blob):
    raw=decode(blob['body'])
    ct=blob['type']
    if ct.startswith('multipart/'):
        msg=BytesParser(policy=policy.default).parsebytes(b'Content-Type: '+ct.encode()+b'\r\n\r\n'+raw)
        parts={p.get_filename() or p.get_param('name',header='content-disposition'):p.get_payload(decode=True) for p in msg.iter_parts()}
        require(parts and not msg.defects)
        return parts
    require('javascript' in ct or 'text/plain' in ct or 'octet-stream' in ct)
    return {'index.js':raw}
def download(name):
    raw,h=cf(SCRIPT+name+'/content/v2',raw=True)
    obj={'type':h['Content-Type'],'entry':h.get('cf-entrypoint',''),'body':encode(raw)}
    parts=modules(obj)
    require(any(b'export' in src and len(src)>1000 for src in parts.values()))
    obj['digests']=sorted(sha(src) for src in parts.values())
    return obj
def worker_copy():
    step('WORKER_SOURCE_AND_VERSION')
    version=active(API)
    latest=cf(SCRIPT+API+'/versions')['items'][0]['id']
    require(latest==version)
    record={'version':version,'settings':cf(SCRIPT+API+'/settings'),
        'deployment':cf(SCRIPT+API+'/deployments')['deployments'][0],
        'versionInfo':cf(SCRIPT+API+'/versions/'+version),
        'domain':cf(SCRIPT+API+'/subdomain'),'schedules':cf(SCRIPT+API+'/schedules'),
        'script':download(API)}
    require(active(API)==version and record['script']['digests']==download(API)['digests'])
    return record
def signed(url):
    u=urlparse(url)
    require(u.scheme=='https' and u.hostname.endswith('.r2.cloudflarestorage.com') and not u.username and not u.password and u.port in (None,443))
    return url
def transfer(db,kind,params):
    for _ in range(300):
        r=cf(D1+uuid(db)+'/'+kind,params)
        require(r.get('success') is not False and r.get('status')!='error')
        if r['status']=='complete':return r
        params={'current_bookmark':r['at_bookmark'],**({'output_format':'polling'} if kind=='export' else {'action':'poll'})}
        time.sleep(1)
    raise TimeoutError()
def export(db):
    step('D1_EXPORT')
    result=transfer(db,'export',{'output_format':'polling'})
    data,_=http(signed(result['result']['signed_url']))
    require(data and result.get('at_bookmark'))
    return data,result['at_bookmark']
def counts(db):
    return query(db,'SELECT '+','.join('(SELECT COUNT(*) FROM '+t+') AS '+t for t in TABLES))[0]
def restore_test(data):
    # Load in memory only. Do not execute shell commands or extract archive paths.
    db=sqlite3.connect(':memory:')
    try:
        db.execute('PRAGMA trusted_schema=OFF')
        db.execute('PRAGMA temp_store=MEMORY')
        db.set_authorizer(lambda op,*args:sqlite3.SQLITE_DENY if op in
            (sqlite3.SQLITE_ATTACH,sqlite3.SQLITE_DETACH,sqlite3.SQLITE_CREATE_VTABLE) else sqlite3.SQLITE_OK)
        db.executescript(data.decode('utf-8-sig'))
        require(db.execute('PRAGMA integrity_check').fetchall()==[('ok',)] and not db.execute('PRAGMA foreign_key_check').fetchone())
        require(not db.execute("SELECT name FROM sqlite_master WHERE name GLOB 'cc_*'").fetchone())
        def snapshot():
            result={}
            for t in TABLES:
                h=hashlib.sha256()
                n=0
                for row in db.execute('SELECT * FROM '+t+' ORDER BY rowid'):
                    h.update(repr(row).encode()+b'\0')
                    n+=1
                result[t]=(n,h.hexdigest())
            return result
        before=snapshot()
        for _ in range(2):
            db.executescript(migration().decode())
            require(snapshot()==before and db.execute('PRAGMA quick_check').fetchone()==('ok',))
        return {k:x[0] for k,x in before.items()}
    finally:db.close()
def cipher():
    return AESGCM(hashlib.sha256(b'kgrv-vault-v1\0'+secret('VAULT_KEY').encode()).digest())
def aad(db,v,ident,kind):
    return pack(['kgrv33-v1',ENV['CF_ACCOUNT_ID'],db,v,ident,kind])
def get_record(db,v,kind,ident=None):
    if ident:
        rows=query(v,'SELECT * FROM manifest33 WHERE id=? AND kind=?',ident,kind)
    else:
        rows=query(v,'SELECT * FROM manifest33 WHERE kind=? ORDER BY rowid DESC LIMIT 1',kind)
    row=rows[0]
    require(1<=row['parts']<=512)
    data=b''.join(decode(query(v,'SELECT payload FROM sealed33 WHERE id=? AND part=?',row['id'],i)[0]['payload']) for i in range(row['parts']))
    require(sha(data)==row['checksum'])
    body=cipher().decrypt(data[:12],data[12:],aad(db,v,row['id'],kind))
    return row['id'],json.loads(gzip.decompress(body))
def persist(db,v,kind,obj):
    ident=secrets.token_hex(16)
    nonce=os.urandom(12)
    text=pack(obj)
    data=nonce+cipher().encrypt(nonce,gzip.compress(text),aad(db,v,ident,kind))
    require(len(data)<=512*128*1024 and db!=v and v!=TEST)
    query(v,'CREATE TABLE IF NOT EXISTS sealed33(id TEXT,part INTEGER,payload TEXT NOT NULL,PRIMARY KEY(id,part))')
    query(v,'CREATE TABLE IF NOT EXISTS manifest33(id TEXT PRIMARY KEY,kind TEXT,parts INTEGER,checksum TEXT)')
    chunks=[data[k:k+131072] for k in range(0,len(data),131072)]
    for i,c in enumerate(chunks):
        query(v,'INSERT INTO sealed33 VALUES(?,?,?)',ident,i,encode(c))
    query(v,'INSERT INTO manifest33 VALUES(?,?,?,?)',ident,kind,len(chunks),sha(data))
    _,recovered=get_record(db,v,kind,ident)
    require(pack(recovered)==text)
    return ident
def verify(db,v,ident=None):
    step('DECRYPT_AND_RESTORE')
    key,obj=get_record(db,v,'snapshot',ident)
    data=decode(obj['dump'])
    require(sha(data)==obj['sha'] and restore_test(data)==obj['counts'])
    script=obj['worker']['script']
    require(sorted(sha(b) for b in modules(script).values())==script['digests'])
    require(obj['worker']['version']==obj['worker']['deployment']['versions'][0]['version_id'])
    return key,obj
def backup(db,v):
    cipher()
    worker=worker_copy()
    dump,bookmark=export(db)
    step('LOCAL_SQLITE_RESTORE_AND_MIGRATION')
    stats=restore_test(dump)
    require(stats==counts(db) and active(API)==worker['version'])
    obj={'time':int(time.time()),'base':BASE,'worker':worker,'bookmark':bookmark,'dump':encode(dump),'sha':sha(dump),'counts':stats}
    step('ENCRYPT_AND_STORE')
    ident=persist(db,v,'snapshot',obj)
    return verify(db,v,ident)

def migrate(db):
    step('D1_IMPORT')
    data=migration()
    # Cloudflare's required upload ETag. Integrity of backups uses AES-GCM.
    etag=hashlib.md5(data,usedforsecurity=False).hexdigest()
    r=cf(D1+db+'/import',{'action':'init','etag':etag})
    if 'upload_url' in r:
        _,headers=http(signed(r['upload_url']),'PUT',data,{'Content-Type':'application/octet-stream'})
        require(headers['ETag'].strip('"')==etag)
        transfer(db,'import',{'action':'ingest','filename':r['filename'],'etag':etag})
    elif r.get('status')!='complete':
        transfer(db,'import',{'action':'poll','current_bookmark':r['at_bookmark']})
    require(query(db,'SELECT verified FROM cc_live_v33 WHERE id=1')==[{'verified':1}])
def bundle(name):
    if name==API:return (ROOT/'release/worker/api.js').read_bytes()
    require(name==OWNER)
    # No public assets route. The existing authenticated handler is the only reader.
    mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript',
          '.png':'image/png','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
    files={'/'+p.name:[mime[p.suffix],encode(p.read_bytes())] for p in sorted((ROOT/'center/ui').iterdir()) if p.is_file()}
    src=(ROOT/'release/worker/owner.js').read_text()
    old='export {\n  live_owner_default as default\n};'
    require(src.count(old)==1)
    return src.replace(old,'').encode()+b'\nconst uiFiles='+pack(files)+b""";
const privateUI={fetch(req){
 const path=new URL(req.url).pathname
 if(!Object.hasOwn(uiFiles,path))return new Response(null,{status:404})
 const [type,data]=uiFiles[path]
 return new Response(Uint8Array.from(atob(data),c=>c.charCodeAt(0)),{headers:{'Content-Type':type}})
}}
export default {
 fetch(req,env){return live_owner_default.fetch(req,{...env,DB:env.DB,SIGNER:env.SIGNER,ADMIN_RATE:env.ADMIN_RATE,ASSETS:privateUI})},
 scheduled(event,env){return live_owner_default.scheduled(event,env)}
};
"""
def metadata(name,db,old):
    bindings=[{'name':'DB','type':'d1','database_id':db}]
    obj={'main_module':'index.js','compatibility_date':'2026-01-15','bindings':bindings}
    if name==API:
        obj['keep_bindings']=['secret_text','plain_text','json']
        for field in ('compatibility_flags','observability','placement','limits','logpush','tail_consumers','tags'):
            if old.get(field) is not None:obj[field]=old[field]
        obj['compatibility_date']=max(old.get('compatibility_date') or '',obj['compatibility_date'])
    else:
        require(name==OWNER)
        bindings.extend([{'name':'SIGNER','type':'service','service':API,'entrypoint':'PromoSigner'},
          {'name':'ADMIN_RATE','type':'ratelimit','namespace_id':'3331','simple':{'limit':120,'period':60}},
          {'name':'STAGE','type':'plain_text','text':'production'}])
        for k in ('OWNER_KEY','SETUP_KEY'):
            bindings.append({'name':k,'type':'secret_text','text':secret(k)})
    return obj
def upload(name,db,old):
    mark=secrets.token_hex(24).encode()
    body=b'--'+mark+b'\r\nContent-Disposition: form-data; name="metadata"\r\nContent-Type: application/json\r\n\r\n'+pack(metadata(name,db,old))
    body+=b'\r\n--'+mark+b'\r\nContent-Disposition: form-data; name="index.js"; filename="index.js"\r\nContent-Type: application/javascript+module\r\n\r\n'+bundle(name)+b'\r\n--'+mark+b'--\r\n'
    cf(SCRIPT+name,body,'PUT',headers={'Content-Type':'multipart/form-data; boundary='+mark.decode()})
def code_ok(name):
    require(sha(bundle(name)) in download(name)['digests'])
def no_owner():
    try:binding_map(OWNER)
    except HTTPError as err:
        if err.code==404:return
        raise
    raise ValueError()
def probe(name,enrolled=False):
    base='https://'+name+HOST
    if name==API:
        h={'Origin':ORIGIN}
        _,cors=http(base+'/v1/activate','OPTIONS',headers={**h,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type'})
        require(cors['Access-Control-Allow-Origin']==ORIGIN and 'POST' in cors['Access-Control-Allow-Methods'])
        raw,headers=http(base+'/v1/config',headers=h)
        conf=json.loads(raw)
        require(headers['Access-Control-Allow-Origin']==ORIGIN and conf['test'] is False)
        models=conf['data']['models']
        require(len(models)==17 and {m['id'] for m in models if m['enabled']}==model_ids())
        require(conf['data']['price']==1200 and conf['data']['days']==30)
    else:
        html,h=http(base+'/')
        require(b'Owner Access' in html and 'no-store' in h['Cache-Control'])
        require(json.loads(http(base+'/api/options')[0])['setup']==(not enrolled))
        try:http(base+'/app.js')
        except HTTPError as err:
            require(err.code==401)
        else:raise ValueError()
def wait_for(check,seconds=75):
    end=time.monotonic()+seconds
    while True:
        try:return check()
        except Exception:
            if time.monotonic()>end:raise
            time.sleep(5)
def deploy(db,v):
    step('DEPLOY_PREFLIGHT')
    require(len({secret(k) for k in ('VAULT_KEY','SETUP_KEY','OWNER_KEY')})==3)
    no_owner()
    _,old=verify(db,v)
    require(active(API)==old['worker']['version'])
    ident,copy=backup(db,v)
    step('BACKUP_GATE_PASSED')
    previous=copy['worker']
    require(active(API)==previous['version']==old['worker']['version'] and copy['counts']==counts(db))
    require(time.time()-copy['time']<900)
    no_owner()
    migrate(db)
    step('VERIFY_MIGRATION')
    after=counts(db)
    require(all(after[k]>=copy['counts'][k] for k in TABLES if k!='rate_limits'))
    require(active(API)==previous['version'])
    step('UPDATE_API')
    upload(API,db,previous['settings'])
    wait_for(lambda:code_ok(API))
    require(identify()==db)
    step('CHECK_API')
    wait_for(lambda:probe(API))
    step('INSTALL_OWNER')
    no_owner()
    upload(OWNER,db,{})
    wait_for(lambda:code_ok(OWNER))
    cf(SCRIPT+OWNER+'/subdomain',{'enabled':True,'previews_enabled':False})
    cf(SCRIPT+OWNER+'/schedules',[{'cron':'27 * * * *'}],'PUT')
    step('CHECK_OWNER')
    wait_for(lambda:probe(OWNER))
    persist(db,v,'release',{'snapshot':ident,'api':active(API),'site':SITE,'owner':sha(bundle(OWNER))})
def ready(db,v):
    step('RELEASE_GATE')
    _,record=get_record(db,v,'release')
    verify(db,v,record['snapshot'])
    step('VERIFY_OWNER_AND_API')
    require(record['site']==SITE and record['api']==active(API) and record['owner']==sha(bundle(OWNER)))
    for n in (API,OWNER):code_ok(n)
    cfg,b=binding_map(OWNER)
    require('SETUP_KEY' not in b and b['OWNER_KEY']['type']=='secret_text')
    require((b['DB'].get('database_id') or b['DB'].get('id'))==db and b['SIGNER']['service']==API and b['SIGNER']['entrypoint']=='PromoSigner')
    require(query(db,'SELECT id FROM cc_identity WHERE id=1')==[{'id':1}])
    require(query(db,"SELECT 1 AS ok FROM cc_audit WHERE op='login' AND result='ok' LIMIT 1"))
    probe(OWNER,True)
    probe(API)
def git(path,method='GET',data=None):
    raw,_=http('https://api.github.com/repos/codvvex01/kagirov/'+path,method,data,{'Authorization':'Bearer '+ENV['GH_TOKEN'],'Accept':'application/vnd.github+json'})
    return json.loads(raw)
def refs():
    require(git('git/ref/heads/backup/pre-kgrv-3-3')['object']['sha']==BASE)
    require(git('git/ref/heads/release/kgrv-33-pages')['object']['sha']==SITE)
    return git('git/ref/heads/main')['object']['sha']
def pages():
    step('PAGES_GUARD')
    current=refs()
    require(current in (BASE,SITE))
    site=git('pages')
    require(site.get('source',{}).get('branch')=='main' and site['source']['path']=='/')
    if current==BASE:
        step('PAGES_FAST_FORWARD')
        git('git/refs/heads/main','PATCH',{'sha':SITE,'force':False})
    require(refs()==SITE)
    step('PAGES_BUILD')
    try:git('pages/builds','POST',{})
    except HTTPError as err:
        if err.code not in (403,409,422):raise
    base=ORIGIN+'/kagirov/'
    def published():
        sw=http(base+'sw.js?release='+BUILD)[0]
        require(sha(sw)==SW_HASH)
        return json.loads(re.search(rb'const INTEGRITY=(.*)',sw)[1])
    integrity=wait_for(published,240)
    require(len(integrity)==100)
    step('PAGES_ASSETS')
    for path,sri in integrity.items():
        require(re.fullmatch(r'[a-zA-Z0-9_./-]+',path) and '..' not in path and not path.startswith('/'))
        raw=http(base+path+'?v='+BUILD)[0]
        require(sri=='sha256-'+encode(hashlib.sha256(raw).digest()))
    require(refs()==SITE)
SW_HASH='bd957e0511480be06a83f7b656bfd04582919025c4c60237dd41d986c736003c'
def run(phase):
    require(phase in ('CHECK','BACKUP','VERIFY','DEPLOY','PUBLISH','PAGES'))
    if phase=='PAGES':return pages()
    step('SOURCE_BRANCHES')
    require(refs() in ((BASE,SITE) if phase in ('PUBLISH','VERIFY') else (BASE,)))
    db=identify()
    if phase=='CHECK':
        worker_copy()
        counts(db)
        return
    v=vault_id(db)
    if phase=='BACKUP':backup(db,v)
    if phase=='VERIFY':verify(db,v)
    if phase=='DEPLOY':deploy(db,v)
    if phase=='PUBLISH':ready(db,v)
if __name__=='__main__':
    try:run(sys.argv[1])
    except BaseException as e:
        # Never pass URLs, headers, SQL, response text or tracebacks to Actions.
        code=(' HTTP '+str(int(e.code))) if isinstance(e,HTTPError) else ''
        print('STOP '+area+code,flush=True)
        sys.exit(1)
    print('PASS',flush=True)
