import {Secret,TOTP} from 'otpauth'
import {hash,hex,check,one,sql,run,id} from './db.js'
import {audit} from './commands.js'

const enc=new TextEncoder(), bytes=x=>enc.encode(x)
const rand=(n=32)=>hex(crypto.getRandomValues(new Uint8Array(n)))
const bin=s=>Uint8Array.from(s.match(/../g),v=>parseInt(v,16))
const idle=10*60000, lifetime=30*60000
const unavailable='Сервис временно недоступен. Проверьте конфигурацию и лимиты Free.'
const denied='Проверьте данные входа и время на устройстве.'
const actor='owner'
const log=(e,op,text,ok=true)=>audit(e,ok?actor:'guest',op,'owner',text,'',ok?'ok':'error')
export const cookie=(s,t)=>({'Set-Cookie':'__Host-kgrv33='+s+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+t})
export const sidOf=async req=>hash(req.headers.get('cookie')?.match(/(?:^|; *)__Host-kgrv33=([0-9a-f]{64})(?:;|$)/)?.[1]||'')
const validKey=s=>typeof s==='string'&&s.length>=32&&s.length<=256&&new Set(s).size>=10

// A browser sends a password-equivalent PBKDF2 result over TLS. The verifier
// and the AEAD key are independently derived from a Workers Secret, never D1.
async function key(e,purpose){
 check(validKey(e.OWNER_KEY)&&e.OWNER_KEY!==e.SETUP_KEY&&e.OWNER_KEY!==e.PROMO_SECRET,unavailable,503)
 const input=await crypto.subtle.importKey('raw',bytes(e.OWNER_KEY),'HKDF',false,['deriveKey'])
 const aes=purpose==='totp'
 return crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:bytes('kgrv-control/v1'),info:bytes(purpose)},input,
  aes?{name:'AES-GCM',length:256}:{name:'HMAC',hash:'SHA-256',length:256},false,aes?['encrypt','decrypt']:['sign','verify'])
}
const tag=async(e,purpose,value)=>hex(await crypto.subtle.sign('HMAC',await key(e,purpose),bytes(value)))
const matches=async(e,purpose,value,digest)=>crypto.subtle.verify('HMAC',await key(e,purpose),bin(digest),bytes(value))
export async function setupAllowed(e,value){
 if(!validKey(e.SETUP_KEY)||e.SETUP_KEY===e.PROMO_SECRET||typeof value!=='string')return false
 return matches(e,'setup',value,await tag(e,'setup',e.SETUP_KEY))
}
async function seal(e,seed){
 const iv=crypto.getRandomValues(new Uint8Array(12))
 return hex(iv)+hex(await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(e,'totp'),bytes(seed)))
}
async function open(e,box){
 return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bin(box.slice(0,24))},await key(e,'totp'),bin(box.slice(24))))
}
const isProof=p=>typeof p==='string'&&/^[a-f0-9]{64}$/.test(p)
function material(salt,proof){
 check(isProof(proof)&&isProof(salt),'Не удалось проверить пароль')
 return salt+':'+proof
}
const identity=e=>one(e,'SELECT * FROM cc_identity WHERE id=1')
const purge=e=>['cc_owner','cc_session_auth','cc_preview','cc_factor'].map(t=>sql(e,'DELETE FROM '+t))
const guard=(e,q,...args)=>sql(e,'INSERT INTO cc_guard VALUES(?,EXISTS('+q+'))',id(),...args)
async function atomic(e,rows){
 try{await e.DB.batch([...rows,sql(e,'DELETE FROM cc_guard')])}
 catch(err){
  if(/constraint|unique/i.test(err.message))check(false,'Данные уже изменены или код использован. Войдите заново.',409)
  throw err
 }
}
async function throttle(req,e,area){
 const now=Date.now(),end=(Math.floor(now/600000)+1)*600000
 const ip=await hash(req.headers.get('cf-connecting-ip')||'local')
 const rows=await e.DB.batch([ip,'global'].map(k=>sql(e,
  'INSERT INTO cc_throttle VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 WHERE hits<41 RETURNING hits',
  area+':'+k+':'+end,end)))
 if((rows[0].results[0]?.hits??42)>10||(rows[1].results[0]?.hits??42)>40){
  if(rows[0].results[0]?.hits===11||rows[1].results[0]?.hits===41)await log(e,'throttle','Пауза входа',false).run()
  check(false,'Слишком много попыток. Повторите через 10 минут.',429)
 }
}
export async function options(e){
 const user=await one(e,'SELECT salt FROM cc_identity WHERE id=1')
 return {setup:!user,salt:user?.salt||rand()}
}
async function challenge(e,generation,pending=null){
 const token=rand(),ttl=pending?600:180
 await run(e,'INSERT INTO cc_factor VALUES(?,?,?,?)',await hash(token),generation,Date.now()+ttl*1000,pending&&JSON.stringify(pending))
 return {headers:cookie(token,ttl),data:{step:pending?'enroll':'verify'}}
}
async function enroll(e,generation,props){
 const secret=new Secret({size:20})
 const pending={...props,seed:await seal(e,secret.base32)}
 const out=await challenge(e,generation,pending)
 out.data.secret=secret.base32
 return out
}
function totp(seed,code){
 check(typeof code==='string'&&/^\d{6}$/.test(code),denied,401)
 const time=Date.now()
 const delta=new TOTP({algorithm:'SHA1',digits:6,period:30,secret:Secret.fromBase32(seed)}).validate({token:code,window:1,timestamp:time})
 check(delta!==null,denied,401)
 return Math.floor(time/30000)+delta
}
async function factor(e,b,sid){
 const c=await one(e,'SELECT * FROM cc_factor WHERE digest=? AND until>?',sid,Date.now())
 check(c,'Время входа вышло. Начните заново.',401)
 const u=await identity(e)
 check((u?.generation||0)===c.generation,denied,401)
 const pending=c.pending&&JSON.parse(c.pending)
 if(!pending&&b.recovery){
  check(typeof b.recovery==='string'&&/^[a-f0-9]{32}$/.test(b.recovery),denied,401)
  const recovery=await tag(e,'recovery',b.recovery)
  check(await one(e,'SELECT 1 FROM cc_recovery WHERE digest=?',recovery),denied,401)
  // Grant enrollment only. Old sessions and in-flight login challenges are invalidated.
  await atomic(e,[
   guard(e,'SELECT 1 FROM cc_factor JOIN cc_identity ON cc_identity.generation=cc_factor.generation WHERE digest=? AND until>?',sid,Date.now()),
   guard(e,'SELECT 1 FROM cc_recovery WHERE digest=?',recovery),
   sql(e,'DELETE FROM cc_recovery WHERE digest=?',recovery),...purge(e),
   sql(e,'UPDATE cc_identity SET generation=generation+1'),log(e,'recover','Использован резервный код')])
  return enroll(e,u.generation+1,{})
 }
 const step=totp(await open(e,pending?.seed||u.seed),b.code)
 if(!pending)check(step>u.step,'Этот код использован. Дождитесь следующего кода.',401)
 const rows=[guard(e,'SELECT 1 FROM cc_factor WHERE digest=? AND until>?',sid,Date.now())]
 let codes,generation=c.generation
 if(pending){
  generation++
  if(u){
   guardGeneration(e,rows,c.generation)
   rows.push(sql(e,'UPDATE cc_identity SET seed=?,step=?,generation=?',pending.seed,step,generation))
  }else{
   check(validKey(e.SETUP_KEY)&&await matches(e,'setup',e.SETUP_KEY,pending.binding),denied,401)
   rows.push(sql(e,'INSERT INTO cc_identity VALUES(1,?,?,?,?,?,1)',pending.login,pending.salt,pending.verifier,pending.seed,step))
  }
  codes=Array.from({length:8},()=>rand(16))
  const hashes=await Promise.all(codes.map(v=>tag(e,'recovery',v)))
  rows.push(...purge(e),sql(e,'DELETE FROM cc_recovery'),...hashes.map(h=>sql(e,'INSERT INTO cc_recovery VALUES(?)',h)),log(e,'enroll',u?'Заменён второй фактор':'Создан владелец'))
 }else{
  rows.push(guard(e,'SELECT 1 FROM cc_identity WHERE generation=? AND step<?',generation,step),
   sql(e,'UPDATE cc_identity SET step=?',step),sql(e,'DELETE FROM cc_factor WHERE digest=?',sid))
 }
 const token=rand(),session=await hash(token),now=Date.now()
 await atomic(e,[...rows,sql(e,'INSERT INTO cc_owner VALUES(?,?,?)',session,actor,now+idle),
  sql(e,'INSERT INTO cc_session_auth VALUES(?,?,?)',session,generation,now+lifetime),log(e,'login','Вход с TOTP')])
 return {headers:cookie(token,lifetime/1000),data:{step:'done',codes}}
}
function guardGeneration(e,rows,g){
 rows.push(guard(e,'SELECT 1 FROM cc_identity WHERE generation=?',g))
}
export async function login(req,e,path,b,sid){
 await throttle(req,e,path)
 try{
  if(path==='factor')return await factor(e,b,sid)
  const u=await identity(e)
  if(path==='setup'){
   check(!u&&await setupAllowed(e,b.key),denied,401)
   check(typeof b.login==='string'&&/^[\p{L}\p{N}_.@-]{3,80}$/u.test(b.login),'Логин от 3 до 80 символов')
   const verifier=await tag(e,'password',material(b.salt,b.proof))
   await log(e,'setup','Подтверждён ключ настройки').run()
   return await enroll(e,0,{login:b.login,salt:b.salt,verifier,binding:await tag(e,'setup',b.key)})
  }
  const ok=await matches(e,'password',material(u?.salt||rand(),b.proof),u?.verifier||rand())
  check(ok&&u&&u.login===b.login,denied,401)
  await log(e,'password','Первый этап входа').run()
  return await challenge(e,u.generation)
 }catch(err){
  await log(e,'failed','Отказ · '+path,false).run()
  throw err
 }
}
export async function session(e,sid){
 const now=Date.now()
 const u=await one(e,`SELECT a.sid,a.actor,a.until,s.deadline,s.generation,i.salt FROM cc_owner a
  JOIN cc_session_auth s ON s.sid=a.sid JOIN cc_identity i ON s.generation=i.generation
  WHERE a.sid=? AND a.until>? AND s.deadline>?`,sid,now,now)
 check(u,'Войдите заново',401)
 if(u.until<now+idle-30000){
  u.until=Math.min(now+idle,u.deadline)
  await run(e,'UPDATE cc_owner SET until=max(until,?) WHERE sid=? AND until>?',u.until,sid,now)
 }
 return u
}
export async function reauth(req,e,u,proof){
 const cutoff=(Math.floor(Date.now()/600000)+1)*600000
 check(!await one(e,"SELECT 1 FROM cc_throttle WHERE bucket=? AND hits>=10","reauth:global:"+cutoff),"Слишком много попыток. Повторите через 10 минут.",429)
 const user=await identity(e)
 if(!isProof(proof)||user?.generation!==u.generation||!await matches(e,'password',material(u.salt,proof),user.verifier)){
  await throttle(req,e,'reauth')
  await log(e,'denied','Повторная проверка не пройдена',false).run()
  check(false,'Повторно введите текущий пароль.',422)
 }
}
export async function security(req,e,u,path,b){
 const sid=u.sid
 if(path==='logout'){
  await e.DB.batch([sql(e,'DELETE FROM cc_owner WHERE sid=?',sid),sql(e,'DELETE FROM cc_session_auth WHERE sid=?',sid),
   sql(e,'DELETE FROM cc_preview WHERE sid=?',sid),log(e,'logout','Выход')])
 }else{
  await reauth(req,e,u,b.proof)
  const rows=[guard(e,'SELECT 1 FROM cc_owner WHERE sid=? AND until>?',sid,Date.now())]
  guardGeneration(e,rows,u.generation)
  if(path==='password'){
   check(isProof(b.salt)&&b.salt!==u.salt,'Требуется новая соль')
   rows.push(sql(e,'UPDATE cc_identity SET salt=?,verifier=?',b.salt,await tag(e,'password',material(b.salt,b.next))))
  }
  await atomic(e,[...rows,...purge(e),sql(e,'UPDATE cc_identity SET generation=generation+1'),
   log(e,path,path==='password'?'Пароль изменён, все сеансы закрыты':'Все сеансы закрыты')])
 }
 return {headers:cookie('',0),data:{ok:true}}
}
