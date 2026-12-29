// Run only using local Wrangler bundles and Miniflare. Never forward a request.
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {TOTP} from 'otpauth'
import {newSalt,proof} from '../ui/password.js'
import {standard} from '../../policy.js'
import assert from 'node:assert/strict'
const {Miniflare,Response}=createRequire(resolve(process.env.TEST_TOOLS||'.','package.json'))('miniflare')
const txt=f=>readFileSync(f,'utf8')
const models=standard.models.map(({id,label})=>({id,label,efforts:[]}))
const bindings={TRIKLZ_API_KEY:newSalt(),PROMO_SECRET:newSalt(),KGRV_ACCESS_TOKEN:newSalt(),MODEL_CONFIG:JSON.stringify(models)}
const sent=[]
let redirect=false
const setup=newSalt()
const common={modules:true,compatibilityDate:'2026-01-15',d1Databases:{DB:'migration-only'},outboundService:()=>{throw Error('Network disabled')}}
const admin='https://kgrv-control.kagirovvv768.workers.dev',api='https://kgrv-ai.kagirovvv768.workers.dev',site='https://codvvex01.github.io'
const mf=new Miniflare({workers:[
 {...common,name:'owner',routes:['kgrv-control.kagirovvv768.workers.dev/*'],script:txt('.live/out-owner/live-owner.js'),bindings:{STAGE:'production',OWNER_KEY:newSalt(),SETUP_KEY:setup},
  ratelimits:{ADMIN_RATE:{namespace_id:'3331',simple:{limit:120,period:60}}},
  serviceBindings:{ASSETS:req=>new Response(new URL(req.url).pathname),SIGNER:{name:'api',entrypoint:'PromoSigner'}}},
 {...common,name:'api',routes:['kgrv-ai.kagirovvv768.workers.dev/*'],script:txt('.live/out-api/live-api.js'),bindings,
  outboundService:async req=>{
    assert.equal(new URL(req.url).origin,'https://triklz27.ru')
    if(redirect){
     assert(req.url.endsWith('/models'))
     redirect='sent'
     return Response.redirect('https://redirect.invalid/',302)
    }
    if(req.url.endsWith('/models'))return Response.json({data:models})
    assert(req.url.endsWith('/chat/completions'))
    sent.push((await req.json()).model)
    return Response.json({choices:[{message:{content:'fixture'}}],usage:{prompt_tokens:2,completion_tokens:1}})
  }},
 {...common,name:'old',script:txt(process.argv[2]),bindings}
]})
try{
 const db=await mf.getD1Database('DB','owner')
 const old=await mf.getWorker('old'),client=await mf.getWorker('api')
 const call=async(w,path,body,token,status=200)=>{
  const r=await w.fetch(api+path,{method:body?'POST':'GET',headers:{'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined})
  if(r.status!==status)console.error('failure',(await r.clone().json()).error)
  assert.equal(r.status,status,path+' '+r.status)
  return r.json()
 }
 await db.exec(txt('test/base.sql'))
 const create=async()=>await call(old,'/admin/promos',{duration_days:38},bindings.KGRV_ACCESS_TOKEN,201)
 const first=await create(),spare=await create()
 const existing=await call(old,'/v1/activate',{code:first.code},null,201)
 await call(old,'/v1/status',null,existing.token)
 await call(client,'/v1/config',null,null,503)
 const migrate=()=>db.batch(txt('.live/upgrade.sql').replace(/^--.*$/gm,'').split(';').map(s=>s.trim()).filter(Boolean).map(s=>db.prepare(s)))
 const snapshot=async()=>Promise.all(['sessions','subscriptions','promo_codes','usage_logs','rate_limits'].map(async name=>(await db.prepare('SELECT * FROM '+name+' ORDER BY rowid').all()).results))
 const before=await snapshot()
 await db.prepare('CREATE TABLE cc_isolated_stage_v1(id INTEGER PRIMARY KEY)').run()
 await assert.rejects(migrate())
 assert.equal(await db.prepare("SELECT name FROM sqlite_master WHERE name='cc_live_v33'").first(),null)
 await call(client,'/v1/config',null,null,503)
 await db.prepare('DROP TABLE cc_isolated_stage_v1').run()
 await migrate();await migrate()
 assert.deepEqual(await snapshot(),before)
 const options=await mf.dispatchFetch(api+'/v1/activate',{method:'OPTIONS',headers:{Origin:site,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type'}})
 assert.equal(options.status,204)
 assert.equal(options.headers.get('access-control-allow-origin'),site)
 assert.equal((await mf.dispatchFetch(api+'/v1/config',{headers:{Origin:'https://unrelated.invalid'}})).status,403)
 assert.equal((await mf.dispatchFetch(api+'/admin')).status,404)
 console.log('PASS production origin preflight, foreign origin denied, legacy admin route absent')
 const config=await call(client,'/v1/config')
 assert.equal(config.test,false)
 assert.equal(config.data.models.length,17)
 assert.equal((await call(client,'/v1/status',null,existing.token)).expires_at,existing.expires_at)
 await call(client,'/v1/activate',{code:spare.code},null,201)
 console.log('PASS stage rejected atomically, legacy data identical after two migrations, old token, expiry and unused promo preserved')
 let cookie=''
 const auth=async(path,payload,status=200)=>{
  const r=await mf.dispatchFetch(admin+'/api/'+path,{method:payload?'POST':'GET',headers:{origin:admin,'X-Control':'1','Content-Type':'application/json',cookie},body:payload?JSON.stringify(payload):undefined})
  const obj=await r.json()
  assert.equal(r.status,status,path+' '+r.status+' '+obj.error)
  if(r.headers.has('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0]
  return obj
 }
 assert.equal(await (await mf.dispatchFetch(admin+'/')).text(),'/login.html')
 await auth('session',{},401)
 const {salt}=await auth('options')
 const credentials={login:'test-owner',salt,proof:await proof(newSalt(),salt)}
 const {secret}=await auth('setup',{...credentials,key:setup})
 await auth('session',{},401)
 const start=await auth('factor',{code:new TOTP({secret}).generate()})
 assert.equal(start.codes.length,8)
 assert.equal((await auth('session',{})).test,false)
 const change=async(op,value,target='')=>{
  const command={op,value,target,reason:'Проверка'}
  const {ticket}=await auth('command',{command})
  return auth('command',{command,ticket,proof:credentials.proof})
 }
 const {codes}=await change('promo',{uses:1,count:1,days:10,end:null})
 const token=await call(client,'/v1/activate',{code:codes[0]},null,201)
 await call(client,'/v1/activate',{code:codes[0]},null,400)
 await change('extend',{days:7},token.subscription_id)
 assert.equal((await call(client,'/v1/status',null,token.token)).expires_at,token.expires_at+7*86400000)
 await change('revoke',{},token.subscription_id)
 await call(client,'/v1/status',null,token.token,401)
 console.log('PASS first owner TOTP, named service binding, issue, activation, duplicate rejected, extension and revocation')
 const list=await call(client,'/v1/models',null,existing.token)
 assert.equal(list.data.length,17)
 for(const {id} of models)await call(client,'/v1/chat/completions',{model:id,messages:[{role:'user',content:'test'}]},existing.token)
 assert.deepEqual(sent,models.map(m=>m.id))
 redirect=true
 const blocked=await call(client,'/v1/models',null,existing.token,502)
 assert.equal(redirect,'sent')
 assert.equal(blocked.error,'upstream_error')
 console.log('PASS provider redirect refused without forwarding credentials')
 await auth('logout',{})
 await auth('session',{},401)
 assert.equal((await call(old,'/v1/status',null,existing.token)).expires_at,existing.expires_at)
 console.log('PASS all 17 provider calls intercepted, logout, rollback with original subscription')
}finally{await mf.dispose()}
