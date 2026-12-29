import {createRemoteJWKSet,jwtVerify} from 'jose'
import {check,hash,id,one,run,sql,body,day} from './db.js'
import {execute,audit} from './commands.js'
import {read} from './reports.js'
const jwks=new Map()
export async function identity(req,e){
 check(/^https:\/\/[\w-]+\.cloudflareaccess\.com$/.test(e.ACCESS_ISSUER)&&e.ACCESS_AUD&&e.OWNER_EMAIL,'Нет конфигурации Access',503)
 if(!jwks.has(e.ACCESS_ISSUER))jwks.set(e.ACCESS_ISSUER,createRemoteJWKSet(new URL('/cdn-cgi/access/certs',e.ACCESS_ISSUER)))
 const token=req.headers.get('Cf-Access-Jwt-Assertion')
 check(token,'Требуется Cloudflare Access',401)
 const {payload}=await jwtVerify(token,jwks.get(e.ACCESS_ISSUER),{issuer:e.ACCESS_ISSUER,audience:e.ACCESS_AUD,algorithms:['RS256'],requiredClaims:['sub','exp','iat','email']})
 check(payload.email.toLowerCase()===e.OWNER_EMAIL.toLowerCase()&&payload.sub,'Нет доступа',403)
 return {actor:(await hash(payload.sub)).slice(0,20),exp:payload.exp*1000}
}
const headers={'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; manifest-src 'self'; connect-src 'self'; worker-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"}
const json=(obj,status=200,h={})=>Response.json(obj,{status,headers:{...headers,...h}})
const cookie=(s,t)=>({'Set-Cookie':'__Host-kgrv33='+s+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+t})
export async function serve(req,e,who){
 const url=new URL(req.url),path=url.pathname.slice(5),post=req.method==='POST'
 check(who.exp>Date.now(),'Сессия истекла',401)
 if(!url.pathname.startsWith('/api/')){
  check(req.method==='GET'&&/^\/(?:index.html|app.js|charts.js|design.css|manifest.webmanifest|sw.js|icon(?:192|512).png|latin.woff2|cyrillic.woff2)?$/.test(url.pathname),'Нет страницы',404)
  const asset=await e.ASSETS.fetch(req)
  const r=new Response(asset.body,asset)
  for(const [k,v] of Object.entries(headers))r.headers.set(k,v)
  return r
 }
 check(!req.headers.has('origin')||req.headers.get('origin')===url.origin,'Источник не разрешён',403)
 if(post)check(req.headers.get('origin')===url.origin&&req.headers.get('X-Control')==='1','Подтвердите источник',403)
 check(post||req.method==='GET','Недопустимый метод',405)
 const sid=await hash(req.headers.get('cookie')?.match(/(?:^|; )__Host-kgrv33=([\da-f-]+)/)?.[1]||'')
 const owner=await one(e,'SELECT * FROM cc_owner WHERE sid=? AND actor=? AND until>?',sid,who.actor,Date.now())
 if(post&&path==='session'){
  if(owner)return json({until:owner.until,test:e.STAGE==='test'})
  const token=id(),until=Math.min(Date.now()+1800000,who.exp)
  await e.DB.batch([sql(e,'INSERT INTO cc_owner VALUES(?,?,?)',await hash(token),who.actor,until),audit(e,who.actor,'login','owner','Вход')])
  return json({until,test:e.STAGE==='test'},200,cookie(token,Math.floor((until-Date.now())/1000)))
 }
 check(owner,'Откройте сеанс заново',401)
 if(post&&path==='logout'){
  await e.DB.batch([sql(e,'DELETE FROM cc_owner WHERE sid=?',sid),audit(e,who.actor,'logout','owner','Выход')])
  return json({ok:true},200,cookie('',0))
 }
 if(post){
  check(path==='command','Нет маршрута',404)
  try{return json(await execute(e,owner,await body(req)))}
  catch(err){
   await audit(e,who.actor,'deny','command','Запрос не выполнен','','error').run()
   throw err
  }
 }
 return json(await read(e,path,url.searchParams))
}
export function problem(err){
 const known=Number.isInteger(err.status)&&err.status>=400&&err.status<=503
 return json({error:known?err.message:'Операция недоступна'},known?err.status:503)
}
export default {
 async fetch(req,e){
  try{
   check((await e.ADMIN_RATE.limit({key:req.headers.get('cf-connecting-ip')||'unknown'})).success,'Повторите позже',429)
   const user=await identity(req,e).catch(()=>null)
   if(!user)return json({error:'Требуется учётная запись владельца'},403)
   return await serve(req,e,user)
  }catch(err){return problem(err)}
 },
 async scheduled(event,e){
  const now=Date.now()
  for(const [table,column,age] of [['cc_owner','until',0],['cc_preview','at',120000],['cc_claim','until',0],['cc_issue','last',90*day],['cc_audit','at',365*day]]){
   await run(e,'DELETE FROM '+table+' WHERE rowid IN (SELECT rowid FROM '+table+' WHERE '+column+'<? LIMIT 2000)',now-age)
  }
 }
}
