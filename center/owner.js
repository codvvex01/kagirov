import {check,run,body,day} from './db.js'
import {execute,audit} from './commands.js'
import {read} from './reports.js'
import {login,options,session,sidOf,reauth,security} from './auth.js'

const headers={'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; manifest-src 'self'; connect-src 'self'; worker-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"}
const json=(obj,status=200,h={})=>Response.json(obj,{status,headers:{...headers,...h}})
const answer=({data,headers})=>json(data,200,headers)
export async function serve(req,e){
 const url=new URL(req.url),path=url.pathname.slice(5),post=req.method==='POST'
 check(post||req.method==='GET','Недопустимый метод',405)
 const sid=await sidOf(req)
 if(!url.pathname.startsWith('/api/')){
  let file=url.pathname
  check(!post&&/^\/(?:index.html|app.js|charts.js|design.css|manifest.webmanifest|sw.js|icon(?:192|512).png|latin.woff2|cyrillic.woff2|login.js|login.css|password.js|qr.js)?$/.test(file),'Нет страницы',404)
  if(file==='/'||file==='/index.html'){
   file='/index.html'
   if(!req.headers.get('cookie')?.includes('__Host-kgrv33='))file='/login.html'
   else try{await session(e,sid)}catch(err){if(err.status!==401)throw err;file='/login.html'}
  }else if(['/app.js','/charts.js','/design.css'].includes(file))await session(e,sid)
  const asset=await e.ASSETS.fetch(new Request(url.origin+file))
  const r=new Response(asset.body,asset)
  for(const [k,v] of Object.entries(headers))r.headers.set(k,v)
  return r
 }
 check(!req.headers.has('origin')||req.headers.get('origin')===url.origin,'Источник не разрешён',403)
 if(post)check(req.headers.get('origin')===url.origin&&req.headers.get('X-Control')==='1','Подтвердите источник',403)
 if(path==='options'&&!post)return json(await options(e))
 if(post&&['setup','login','factor'].includes(path))return answer(await login(req,e,path,await body(req),sid))
 const owner=await session(e,sid)
 let result
 if(post&&path==='session')result=json({until:owner.deadline,salt:owner.salt,test:e.STAGE==='test'})
 else if(post&&['logout','password','revoke'].includes(path))return answer(await security(req,e,owner,path,await body(req)))
 else if(post){
  check(path==='command','Нет маршрута',404)
  const b=await body(req)
  if(b.ticket)await reauth(req,e,owner,b.proof)
  try{result=json(await execute(e,owner,b))}
  catch(err){
   await audit(e,owner.actor,'deny','command','Запрос не выполнен','','error').run()
   throw err
  }
 }else result=json(await read(e,path,url.searchParams))
 result.headers.set('X-Session-Left',String(Math.max(0,owner.until-Date.now())))
 return result
}
export function problem(err){
 const known=Number.isInteger(err.status)&&err.status>=400&&err.status<500
 return json({error:known?err.message:'Сервис временно недоступен. Проверьте конфигурацию и лимиты Free.'},known?err.status:503)
}
export default {
 async fetch(req,e){
  try{
   if(e.ADMIN_RATE)check((await e.ADMIN_RATE.limit({key:req.headers.get('cf-connecting-ip')||'unknown'})).success,'Повторите позже',429)
   return await serve(req,e)
  }catch(err){return problem(err)}
 },
 async scheduled(event,e){
  const now=Date.now()
  for(const [table,column,age] of [['cc_owner','until',0],['cc_session_auth','deadline',0],['cc_factor','until',0],['cc_throttle','until',0],['cc_preview','at',120000],['cc_claim','until',0],['cc_issue','last',90*day],['cc_audit','at',365*day]]){
   await run(e,'DELETE FROM '+table+' WHERE rowid IN (SELECT rowid FROM '+table+' WHERE '+column+'<? LIMIT 2000)',now-age)
  }
 }
}
