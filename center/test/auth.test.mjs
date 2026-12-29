import test from 'node:test'
import assert from 'node:assert/strict'
import {harness,setup} from './auth-harness.mjs'
import {proof,newSalt,validatePassword} from '../ui/password.js'
import {readFileSync} from 'node:fs'
import {pbkdf2Sync} from 'node:crypto'

test('No public registration, bootstrap locked after use, no enrollment before proof',async()=>{
 const h=harness()
 assert.equal((await h.call('options')).setup,true)
 await h.call('setup',{...h.credentials,key:newSalt()},401)
 assert.equal(h.db.prepare('select count(*) n from cc_identity').get().n,0)
 await setup(h)
 assert.equal((await h.call('options')).setup,false)
 await h.call('setup',{...h.credentials,key:h.env.SETUP_KEY},401)
 assert.equal(h.db.prepare('select count(*) n from cc_identity').get().n,1)
})
test('PBKDF2 compatibility, distinct salts, invalid password confirmation',async()=>{
 const pass=newSalt(),salt=newSalt()
 assert.throws(()=>validatePassword('short','short'))
 assert.throws(()=>validatePassword(pass,''))
 assert.equal(await proof(pass,salt),pbkdf2Sync(pass,Buffer.from(salt,'hex'),600000,32,'sha256').toString('hex'))
 assert.notEqual(await proof(pass,newSalt()),await proof(pass,salt))
})
test('Verified password grants no session until TOTP; incorrect login, challenge expiry and replay',async()=>{
 const h=harness();await setup(h)
 await h.call('logout',{})
 await h.call('login',{...h.credentials,proof:newSalt()},401)
 await h.call('login',{...h.credentials,login:'other'},401)
 await h.call('login',h.credentials)
 await h.call('session',{},401)
 await h.call('factor',{code:'bad'},401)
 const step=h.db.prepare('select step from cc_identity').get().step
 if(step===Math.floor(Date.now()/30000))await h.call('factor',{code:h.totp()},401)
 h.db.exec('update cc_factor set until=0')
 await h.call('factor',{code:h.totp(1)},401)
 await h.call('login',h.credentials)
 const c=h.cookie
 const code=h.totp(1)
 await h.call('factor',{code})
 await h.call('session',{})
 h.cookie=c
 await h.call('factor',{code},401)
 await h.call('login',h.credentials)
 await h.call('factor',{code},401)
})
test('Recovery replaces TOTP after password, requires new factor, retires old codes and sessions',async()=>{
 const h=harness();await setup(h)
 const sid=h.cookie,old=h.codes,secret=h.secret
 h.cookie=''
 await h.call('factor',{recovery:old[0]},401)
 await h.call('login',h.credentials)
 const start=await h.call('factor',{recovery:old[0]})
 assert.notEqual(secret,start.secret)
 await h.call('session',{},401)
 h.secret=start.secret
 const r=await h.call('factor',{code:h.totp()})
 assert.equal(r.codes.length,8)
 h.cookie=sid;await h.call('session',{},401)
 await h.call('login',h.credentials)
 for(const recovery of old.slice(0,2))await h.call('factor',{recovery},401)
})
test('All writes require password on confirmation and cannot be replayed',async()=>{
 const h=harness();await setup(h)
 const command={op:'promo',reason:'Контроль',value:{count:1,days:12,uses:1,end:null}}
 const {ticket}=await h.call('command',{command})
 await h.call('command',{command,ticket},422)
 await h.call('command',{command,ticket,proof:newSalt()},422)
 assert.equal(h.db.prepare('select count(*) n from promo_codes').get().n,0)
 const body={command,ticket,proof:h.credentials.proof}
 await h.call('command',body)
 await h.call('command',body,409)
})
test('Password change invalidates every session and pending second factor',async()=>{
 const h=harness();await setup(h)
 const first=h.cookie
 await h.call('login',h.credentials)
 const challenge=h.cookie
 h.cookie=first
 await h.call('password',{proof:newSalt()},422)
 const next=newSalt(),salt=newSalt()
 await h.call('password',{proof:h.credentials.proof,salt,next})
 h.cookie=first;await h.call('session',{},401)
 h.cookie=challenge;await h.call('factor',{code:h.totp(1)},401)
 await h.call('login',h.credentials,401)
 await h.call('login',{...h.credentials,proof:next})
 await h.call('factor',{code:h.totp(1)})
})
test('Owner can revoke all sessions. Logout is scoped. Hard timeout cannot be renewed',async()=>{
 const h=harness();await setup(h)
 const first=h.cookie
 await h.call('login',h.credentials)
 await h.call('factor',{code:h.totp(1)})
 const second=h.cookie
 h.cookie=first
 await h.call('revoke',{proof:h.credentials.proof})
 for(const value of [first,second]){h.cookie=value;await h.call('session',{},401)}
 const j=harness();await setup(j)
 j.db.exec('UPDATE cc_session_auth SET deadline=1')
 await j.call('session',{},401)
 const x=harness();await setup(x)
 const token=x.cookie
 await x.call('logout',{})
 x.cookie=token;await x.call('session',{},401)
})
test('Persistent login throttle and failure audit do not disclose secrets',async()=>{
 const h=harness();await setup(h)
 const b={...h.credentials,proof:newSalt()}
 for(let i=0;i<10;i++)await h.call('login',b,401)
 await h.call('login',h.credentials,429)
 const logs=h.db.prepare('select * from cc_audit').all()
 assert(logs.some(r=>r.op==='throttle'))
 for(const table of ['cc_identity','cc_audit','cc_recovery','cc_factor','cc_owner','cc_session_auth']){
  const rows=JSON.stringify(h.db.prepare('select * from '+table).all())
  for(const s of [h.secret,h.env.SETUP_KEY,h.env.OWNER_KEY,b.proof,h.credentials.proof,...h.codes])assert.equal(rows.includes(s),false)
 }
})
test('Two concurrent first logins create only one owner; old cookies do not grant rights',async()=>{
 const h=harness()
 const a=await h.call('setup',{...h.credentials,key:h.env.SETUP_KEY})
 const first=h.cookie
 const b=await h.call('setup',{...h.credentials,key:h.env.SETUP_KEY})
 h.secret=b.secret
 await h.call('factor',{code:h.totp()})
 h.secret=a.secret;h.cookie=first
 await h.call('factor',{code:h.totp()},401)
 h.db.exec('DELETE FROM cc_session_auth')
 await h.call('session',{},401)
})
test('Only public login assets before authentication, no-secret browser distribution',async()=>{
 const h=harness()
 h.env.ASSETS={fetch:req=>new Response(new URL(req.url).pathname)}
 for(const file of ['','index.html','login.js','login.css','qr.js','password.js','icon192.png','manifest.webmanifest','sw.js']){
  const r=await h.raw('/'+file)
  assert.equal(r.status,200)
  assert.match(r.headers.get('cache-control'),/no-store/)
  const path=await r.text()
  if(!file||file==='index.html')assert.equal(path,'/login.html')
  if(path.endsWith('.js')||path.endsWith('.html'))assert.doesNotMatch(readFileSync('ui'+path,'utf8'),/SETUP_KEY|OWNER_KEY|PROMO_SECRET|cloudflareaccess|cdn-cgi\/access/)
 }
})
