import test from 'node:test'
import assert from 'node:assert/strict'
import {exportJWK,SignJWT,generateKeyPair} from 'jose'
import owner,{serve} from '../owner.js'
import gateway from '../api.js'
import {day,hash} from '../db.js'
import {execute} from '../commands.js'
import {read} from '../reports.js'
import {fixture} from './database.mjs'
import {standard} from '../../policy.js'
import {readFileSync,readdirSync} from 'node:fs'
const root='https://owner.invalid',who={actor:'owner',exp:Date.now()+day}
function init(){
 const {env,db,migrate}=fixture()
 migrate()
 const me={...who,sid:'one'}
 db.prepare('INSERT INTO cc_owner VALUES(?,?,?)').run(me.sid,me.actor,me.exp)
 const prep=async(op,value={},target='')=>{
  const command={op,value,target,reason:'Проверка'}
  const {ticket,detail}=await execute(env,me,{command})
  return {detail,apply:()=>execute(env,me,{command,ticket}),command,ticket}
 }
 const change=async(...args)=>(await prep(...args)).apply()
 async function api(path,token,body,status=200){
  const res=await gateway.fetch(new Request('https://api.invalid/v1/'+path,{method:body?'POST':'GET',headers:{Authorization:token?'Bearer '+token:'','Content-Type':'application/json'},body:body?JSON.stringify(body):undefined}),env)
  const d=await res.json();assert.equal(res.status,status,d.error)
  return d
 }
 const issue=async(days=30)=>{
  const {codes}=await change('promo',{count:1,days,uses:1,end:null})
  const result=await api('activate',null,{code:codes[0]},201)
  return {...result,code:codes[0],sub:result.subscription_id,promo:db.prepare('SELECT id FROM promo_codes').get().id}
 }
 return {db,env,prep,change,api,issue,me}
}
const query=()=>new URLSearchParams({from:0,to:Date.now()+1000,currency:'USD'})
test('additive D1 migration twice preserves legacy hashes, paid dates and promo settings',()=>{
 const {db,migrate}=fixture()
 db.exec("INSERT INTO subscriptions VALUES('s','p',1,4577777777777,1);INSERT INTO promo_codes VALUES('p','hash',30,1,1,1,1,NULL,'');INSERT INTO sessions VALUES('x','s',1,5555555555555);")
 const get=()=>['subscriptions','promo_codes','sessions'].map(t=>db.prepare('select * from '+t).all())
 const before=get();migrate();migrate();assert.deepEqual(get(),before)
})
test('Access verifies issuer, audience, owner, signed expiry and denies unauthenticated assets',async t=>{
 const {env}=init()
 const {privateKey,publicKey}=await generateKeyPair('RS256')
 const issuer='https://test.cloudflareaccess.com'
 Object.assign(env,{ACCESS_ISSUER:issuer,ACCESS_AUD:'cc',OWNER_EMAIL:'owner@example.invalid',ADMIN_RATE:{limit:()=>({success:true})}})
 const key=await exportJWK(publicKey)
 t.mock.method(globalThis,'fetch',async u=>{assert.equal(String(u),issuer+'/cdn-cgi/access/certs');return Response.json({keys:[{...key,kid:'id'}]})})
 const token=(email=env.OWNER_EMAIL,exp='5m',aud='cc')=>new SignJWT({email}).setProtectedHeader({alg:'RS256',kid:'id'}).setIssuedAt().setExpirationTime(exp).setIssuer(issuer).setAudience(aud).setSubject('subject').sign(privateKey)
 const login=jwt=>owner.fetch(new Request(root+'/api/session',{method:'POST',headers:{'Cf-Access-Jwt-Assertion':jwt,'X-Control':'1',Origin:root}}),env)
 for(const jwt of ['',await token('client@example.invalid'),await token(undefined,1),await token(undefined,'5m','wrong')])assert.equal((await login(jwt)).status,403)
 assert.equal((await owner.fetch(new Request(root+'/'),env)).status,403)
 const r=await login(await token());assert.equal(r.status,200);assert.match(r.headers.get('Set-Cookie'),/HttpOnly; Secure; SameSite=Strict/)
})
test('Session csrf, TTL, logout and no-store',async()=>{
 const {env,db}=init()
 const post=(path,cookie,origin=root)=>serve(new Request(root+'/api/'+path,{method:'POST',headers:{origin,'X-Control':'1',cookie}}),env,who)
 await assert.rejects(post('session','','https://invalid.invalid'),{status:403})
 const r=await post('session',''),cookie=r.headers.get('Set-Cookie').split(';')[0]
 const read=()=>serve(new Request(root+'/api/config',{headers:{cookie}}),env,who)
 assert.match((await read()).headers.get('cache-control'),/no-store/)
 await post('logout',cookie);await assert.rejects(read(),{status:401})
 const c=(await post('session','')).headers.get('Set-Cookie')
 db.exec('UPDATE cc_owner SET until=1')
 await assert.rejects(post('command',c),{status:401})
})
test('Single-use promo, preview, paid term extension and session preserved',async()=>{
 const {issue,api,prep}=init(),x=await issue()
 await api('activate',null,{code:x.code},400)
 const c=await prep('extend',{days:8},x.sub)
 assert.match(c.detail,new RegExp(new Date(x.expires_at+8*day).toISOString()))
 await c.apply()
 assert.equal((await api('status',x.token)).expires_at,x.expires_at+8*day)
 await assert.rejects(c.apply(),{status:409})
})
test('disable future redemptions independently from paid rights, batch and retire',async()=>{
 const {issue,api,change,db}=init(),x=await issue()
 await change('disable',{},x.promo);await api('status',x.token)
 const {codes}=await change('promo',{count:3,uses:2,days:10,end:null})
 assert.equal(new Set(codes).size,3)
 const k=db.prepare('select id from promo_codes order by rowid desc').get().id
 await change('disable',{},k);await api('activate',null,{code:codes.at(-1)},400)
 await change('enable',{},k);await change('retire',{},k)
 await assert.rejects(change('enable',{},k))
})
test('Pause, resume and revoke enforce server policy',async()=>{
 const {issue,api,change}=init(),x=await issue()
 await change('pause',{},x.sub);await api('models',x.token,null,403);await api('status',x.token)
 await change('resume',{},x.sub);assert.equal((await api('models',x.token)).data.length,17)
 await change('revoke',{},x.sub);await api('status',x.token,null,401)
})
test('Expired subscription starts at confirmation preview, single-use binding keeps paid end',async()=>{
 const {issue,change,api,db}=init(),x=await issue()
 db.exec('UPDATE subscriptions SET expires_at=1;UPDATE sessions SET expires_at=1')
 await change('grant',{days:7},x.sub)
 const {codes}=await change('claim',{},x.sub)
 const y=await api('activate',null,{code:codes[0]},201)
 assert.equal(y.subscription_id,x.sub);assert.ok(Math.abs(y.expires_at-Date.now()-7*day)<5000)
 await api('activate',null,{code:codes[0]},400)
 await api('status',x.token,null,401)
})
test('Concurrent edits, changed command and failed batch do not apply',async()=>{
 const {issue,prep,db,me,env}=init(),x=await issue()
 const a=await prep('extend',{days:7},x.sub),b=await prep('note',{text:'ok'},x.sub)
 await assert.rejects(execute(env,me,{ticket:a.ticket,command:b.command}))
 await b.apply();await assert.rejects(a.apply())
 const c=await prep('extend',{days:8},x.sub)
 db.exec("CREATE TRIGGER fail BEFORE INSERT ON cc_audit BEGIN SELECT RAISE(ABORT,'rollback'); END;")
 await assert.rejects(c.apply())
 assert.equal(db.prepare('SELECT expires_at FROM subscriptions').get().expires_at,x.expires_at)
})
test('Versioned draft, flags, model order, disabled model, no paid Free, rollback',async()=>{
 const {api,change,issue,env}=init(),x=await issue()
 const d=structuredClone(standard);d.price=1245;d.days=9;d.flags.tasks.mode='all';d.models[1].enabled=false
 d.models.reverse();d.models[0].label='Модель';d.primary=d.models[0].id
 const value={data:d,base:0,draftAt:0}
 await change('draft',value);assert.equal((await api('config')).data.price,1200)
 const snapshot=await read(env,'config',query());value.draftAt=snapshot.draft.at
 await change('publish',value)
 const m=await api('models',x.token)
 assert.equal(m.data.length,16);assert.equal(m.data[0].label,'Модель')
 assert.equal((await api('status',x.token)).expires_at,x.expires_at)
 await api('chat/completions',x.token,{model:d.models[15].id},403)
 await api('chat/completions','',{model:d.primary},401)
 d.flags.ai.mode='all';await assert.rejects(change('publish',{...value,base:1}))
 await change('rollback',{base:1,version:0,draftAt:0})
 assert.equal((await api('config')).version,2)
 assert.equal((await api('config')).data.price,1200)
})
test('Announcements publish/cancel, hidden service credentials',async()=>{
 const {change,api,db}=init()
 await change('news',{type:'info',audience:'premium',start:Date.now()-day,end:Date.now()+day,title:'A',body:'B'})
 const x=await api('config');assert.equal(x.news.length,1);assert(!JSON.stringify(x).includes('PROMO_SECRET'))
 await change('cancel',{},x.news[0].id);assert.deepEqual((await api('config')).news,[])
 assert.equal(db.prepare('select count(*) n from cc_audit').get().n,2)
})
test('Finance counts only confirmed amounts, rejects excess refunds, keeps currencies separate',async()=>{
 const {change,env,db,issue}=init(),x=await issue()
 const pay=(kind,cents,ref='',currency='USD')=>change('money',{kind,cents,currency,ref,at:Date.now(),sub:x.sub,note:''})
 await pay('pending',2500);await pay('payment',1200)
 const ref=db.prepare("SELECT id FROM cc_ledger WHERE kind='payment'").get().id
 await pay('refund',200,ref);await pay('adjust',-100,ref);await pay('api',75);await pay('gift',0);await pay('payment',1500,'','EUR')
 await assert.rejects(pay('refund',901,ref))
 const {finance:f}=await read(env,'dashboard',query())
 assert.deepEqual([f.revenue,f.api,f.paid,f.gifts],[900,75,1,1])
})
test('17 simulated generations, latency, no private text, provider error and token estimate',async t=>{
 const {change,env,db,api,issue}=init(),x=await issue()
 env.STAGE='isolated';env.TRIKLZ_API_KEY=crypto.randomUUID()
 const d=structuredClone(standard)
 d.models[0].input=1;d.models[0].output=2
 await change('publish',{data:d,base:0,draftAt:0})
 let fail=false
 t.mock.method(globalThis,'fetch',async()=>fail?new Response('',{status:429}):Response.json({choices:[{}],usage:{prompt_tokens:100,completion_tokens:10}}))
 const messages=[{role:'user',content:'PRIVATE_CHAT_MARKER'}]
 for(const m of d.models)await api('chat/completions',x.token,{model:m.id,messages})
 fail=true;await api('chat/completions',x.token,{model:d.primary,messages},429)
 const {results}=await read(env,'models',query())
 assert.equal(results.length,17)
 assert.equal(results.find(r=>r.model===d.primary).estimate,0.00012)
 assert.equal(db.prepare('SELECT sum(errors) n FROM cc_daily').get().n,1)
 for(const table of ['cc_profile','cc_audit','cc_result','usage_logs','cc_issue'])assert(!JSON.stringify(db.prepare('SELECT * FROM '+table).all()).includes('PRIVATE_CHAT_MARKER'))
})
test('Paginated server data, per-record privacy and aggregate previous period',async()=>{
 const {env}=fixture(true)
 const q=query();q.set('from',Date.now()-6*day)
 for(const k of ['users','promos','subscriptions','money','issues','audit','news','history']){
  const rows=await read(env,k,q)
  assert(rows.rows.length<=20)
  assert(!/code_hash|token_hash|PROMO_SECRET/.test(JSON.stringify(rows)))
 }
 const dash=await read(env,'dashboard',q)
 assert(dash.points.some((v,i)=>i>0&&v.previous>0))
})
test('Owner UI bundle contains no secret bindings or persistent cache',()=>{
 for(const file of readdirSync('ui').filter(f=>/\.(js|html|css)$/.test(f))){
  assert.doesNotMatch(readFileSync('ui/'+file,'utf8'),/PROMO_SECRET|TRIKLZ_API_KEY|KGRV_ACCESS_TOKEN|localStorage|caches\.open|indexedDB/)
 }
})
