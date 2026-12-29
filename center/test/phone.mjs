import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {TOTP} from 'otpauth'
import {newSalt,proof} from '../ui/password.js'
import assert from 'node:assert/strict'
const {Miniflare}=createRequire(resolve(process.env.TEST_TOOLS||'.','package.json'))('miniflare')
const setup=newSalt(),promo=newSalt()
function worker(name){
 const cfg=JSON.parse(readFileSync('.phone/'+name+'/wrangler.json'))
 return {name,modules:true,script:readFileSync('.phone/'+name+'/.phone/out-'+name+'/index.js','utf8'),compatibilityDate:cfg.compatibility_date,
  outboundService:()=>{throw Error('Network disabled')},
  d1Databases:{DB:'free-auth-local'},bindings:{...cfg.vars,PROMO_SECRET:promo,...(name==='owner'?{OWNER_KEY:newSalt(),SETUP_KEY:setup}:{})},
  ratelimits:name==='owner'?Object.fromEntries(cfg.ratelimits.map(({name,...v})=>[name,v])):undefined,
  serviceBindings:{ASSETS:req=>new Response(new URL(req.url).pathname)}
 }
}
const mf=new Miniflare({workers:[worker('owner'),worker('client')]})
try{
 const db=await mf.getD1Database('DB','owner')
 const w={fetch:(...args)=>mf.dispatchFetch(...args)},client=await mf.getWorker('client')
 let cookie=''
 const origin='https://owner.invalid'
 async function call(path,payload,status=200){
  const r=await w.fetch(origin+'/api/'+path,{method:payload?'POST':'GET',headers:{origin,'X-Control':'1','Content-Type':'application/json',cookie},body:payload?JSON.stringify(payload):undefined})
  const obj=await r.json()
  assert.equal(r.status,status,path+' '+obj.error)
  if(r.headers.has('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0]
  return obj
 }
 assert.equal(await (await w.fetch(origin+'/')).text(),'/login.html')
 const {salt}=await call('options')
 const credentials={login:'tester',salt,proof:await proof(newSalt(),salt)}
 await call('setup',{...credentials,key:newSalt()},401)
 await db.prepare('CREATE TABLE unrelated(a INTEGER)').run()
 await call('setup',{...credentials,key:setup},409)
 await db.prepare('DROP TABLE unrelated').run()
 console.log('PASS workerd setup refuses foreign DB')
 const {secret}=await call('setup',{...credentials,key:setup})
 const totp=new TOTP({secret})
 const start=await call('factor',{code:totp.generate()})
 assert.equal(start.codes.length,8)
 assert.equal(await (await w.fetch(origin+'/',{headers:{cookie}})).text(),'/index.html')
 await call('session',{})
 const command={op:'promo',reason:'Контроль',value:{count:1,days:12,uses:1,end:null}}
 const {ticket}=await call('command',{command})
 await call('command',{command,ticket},422)
 const {codes}=await call('command',{command,ticket,proof:credentials.proof})
 const activate=await client.fetch('https://client.invalid/v1/activate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code:codes[0]})})
 assert.equal(activate.status,201)
 console.log('PASS isolated Workers + D1 first enrollment, session, reauth, activation')
 const site='https://codvvex01.github.io'
 const preflight=await w.fetch(origin+'/v1/activate',{method:'OPTIONS',headers:{origin:site,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type'}})
 assert.equal(preflight.status,204)
 assert.equal(preflight.headers.get('access-control-allow-origin'),site)
 const next=await call('command',{command})
 const result=await call('command',{command,ticket:next.ticket,proof:credentials.proof})
 const redeem=()=>w.fetch(origin+'/v1/activate',{method:'POST',headers:{origin:site,'content-type':'application/json'},body:JSON.stringify({code:result.codes[0]})})
 const first=await redeem()
 assert.equal(first.status,201)
 const receipt=await first.json()
 assert.equal((await redeem()).status,400)
 const state=await w.fetch(origin+'/v1/status',{headers:{origin:site,authorization:'Bearer '+receipt.token}})
 assert.equal((await state.json()).subscription_id,receipt.subscription_id)
 assert.equal((await db.prepare('SELECT sum(uses) n FROM promo_codes').first()).n,2)
 console.log('PASS Pages OPTIONS, issue via owner, redeem, deny duplicate, confirm same D1')
 await call('logout',{})
 await call('session',{},401)
 await call('login',credentials)
 await call('factor',{code:totp.generate({timestamp:Date.now()+30000})})
 await call('revoke',{proof:credentials.proof})
 await call('session',{},401)
 console.log('PASS logout, password + OTP login, revocation')
}finally{await mf.dispose()}
