import test from 'node:test'
import assert from 'node:assert/strict'
import {isolated} from '../stage.js'
import {fixture} from './database.mjs'
import {execute} from '../commands.js'

const origin='https://codvvex01.github.io',host='https://kgrv-control-stage.kagirovvv768.workers.dev'
function client(){
 const {env,db,migrate}=fixture()
 migrate()
 db.exec('CREATE TABLE cc_isolated_stage_v1 (id INTEGER PRIMARY KEY)')
 const w=isolated([])
 const req=(path,method='GET',headers={},body)=>w.fetch(new Request(host+path,{method,headers:{origin,...headers},body}),env)
 const activate=code=>req('/v1/activate','POST',{'Content-Type':'application/json'},JSON.stringify({code}))
 const owner={sid:'local',actor:'owner'}
 db.prepare('INSERT INTO cc_owner VALUES(?,?,?)').run(owner.sid,owner.actor,Date.now()+60000)
 const apply=async(op,value,target='')=>{
  const command={op,value,target,reason:'Проверка'}
  const {ticket}=await execute(env,owner,{command})
  return execute(env,owner,{command,ticket})
 }
 const promo=async()=> (await apply('promo',{uses:1,count:1,days:30,end:null})).codes[0]
 return {env,db,req,activate,apply,promo}
}
test('Pages API accepts only test origin, without owner cookies, admin CORS or generation',async()=>{
 const {env,db,req}=client()
 const preflight=await req('/v1/activate','OPTIONS',{'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type'})
 assert.equal(preflight.status,204)
 assert.equal(preflight.headers.get('access-control-allow-origin'),origin)
 assert.equal(preflight.headers.get('access-control-allow-credentials'),null)
 assert.equal((await req('/v1/config','GET',{origin:'https://other.invalid'})).status,403)
 assert.equal((await req('/v1/config','GET',{cookie:'__Host-kgrv33=invalid'})).status,403)
 assert.equal((await req('/v1/chat/completions','POST')).status,404)
 assert.equal((await req('/v1/activate')).status,405)
 assert.equal((await req('/v1/status')).status,401)
 const data=await (await req('/v1/config')).json()
 assert.equal(data.test,true)
 assert.equal(data.data.models.length,17)
 assert(!JSON.stringify(data).includes(env.PROMO_SECRET))
 env.OWNER_KEY=crypto.randomUUID()
 env.ADMIN_RATE={limit:()=>({success:true})}
 const admin=await req('/api/session','POST',{'X-Control':'1'},'{}')
 assert.equal(admin.status,403)
 assert.equal(admin.headers.get('access-control-allow-origin'),null)
 db.exec('DROP TABLE cc_isolated_stage_v1')
 assert.equal((await req('/v1/config')).status,503)
})
test('Control Center to Pages uses the same D1, key and HMAC. Single use, status and logout',async()=>{
 const {db,req,activate,promo}=client()
 const code=await promo()
 const [a,b]=await Promise.all([activate(' '+code.toLowerCase()+' '),activate(code)])
 assert.deepEqual([a.status,b.status].sort(),[201,400])
 const result=a.status===201?a:b
 assert.equal(result.headers.get('access-control-allow-origin'),origin)
 assert.equal(result.headers.get('cache-control'),'no-store')
 const {token,subscription_id,expires_at}=await result.json()
 assert.equal(db.prepare('SELECT uses FROM promo_codes').get().uses,1)
 assert.equal(db.prepare('SELECT count(*) n FROM subscriptions').get().n,1)
 const auth={authorization:'Bearer '+token}
 const status=await (await req('/v1/status','GET',auth)).json()
 assert.equal(status.subscription_id,subscription_id)
 assert.equal(status.expires_at,expires_at)
 assert.equal(status.active,true)
 assert.equal((await (await req('/v1/models','GET',auth)).json()).data.length,17)
 assert.equal((await req('/v1/logout','POST',auth)).status,200)
 assert.equal((await req('/v1/status','GET',auth)).status,401)
})
test('Invalid, disabled and expired codes, missing configuration or wrong environment cannot consume a promo',async()=>{
 const {env,db,promo,activate,apply}=client()
 const code=await promo()
 const id=db.prepare('SELECT id FROM promo_codes').get().id
 const key=env.PROMO_SECRET
 env.PROMO_SECRET=''
 assert.equal((await activate(code)).status,503)
 env.PROMO_SECRET=key
 env.STAGE='other'
 assert.equal((await activate(code)).status,503)
 env.STAGE='test'
 await apply('disable',{},id)
 assert.equal((await activate(code)).status,400)
 await apply('enable',{},id)
 db.prepare('UPDATE promo_codes SET expires_at=1').run()
 assert.equal((await activate(code)).status,400)
 assert.equal((await (await activate('bad')).json()).error,'invalid_promo')
 assert.equal(db.prepare('SELECT uses FROM promo_codes').get().uses,0)
})
