import {groups,palette,standard} from '../policy.js'
import {one,all,check,config,day} from './db.js'
const range=q=>{
 const from=Number(q.get('from')),to=Number(q.get('to'))
 check(Number.isSafeInteger(from)&&Number.isSafeInteger(to)&&from>=0&&to>from&&to<=Date.now()+day)
 return [from,to]
}
const money=`sum(case when kind in ('payment','refund','adjust') then cents else 0 end) revenue,
sum(kind='payment') paid,count(distinct case when kind='payment' then sub end) payers,sum(kind='gift') gifts,
sum(case when kind='hosting' then cents else 0 end) hosting,sum(case when kind='api' then cents else 0 end) api,
sum(case when kind='expense' then cents else 0 end) expense`
async function dashboard(e,q){
 const [a,b]=range(q),now=Date.now(),prev=Math.max(0,2*a-b)
 const currency=q.get('currency')||'USD',max=b-a
 const step=max<=day?3600000:max<=366*day?day:30*day
 const bucket=t=>'('+t+'-'+a+')/'+step
 const d=await e.DB.batch([
  sql(e,'SELECT started FROM cc_meta'),
  sql(e,'SELECT count(*) n,sum(s.active=1 AND p.active=1 AND (s.expires_at IS NULL OR s.expires_at>?)) premium FROM subscriptions s JOIN promo_codes p ON p.id=s.promo_id',now),
  sql(e,'SELECT count(*) n,count(distinct promo_id) promos FROM subscriptions WHERE activated_at>=? AND activated_at<?',a,b),
  sql(e,'SELECT count(*) n FROM subscriptions WHERE expires_at>=? AND expires_at<? AND expires_at<=? AND active=1',a,b,now),
  sql(e,"SELECT count(*) n FROM cc_audit WHERE op='extend' AND result='ok' AND at>=? AND at<?",a,b),
  sql(e,'SELECT count(*) n,count(distinct subscription_id) clients FROM usage_logs WHERE created_at>=? AND created_at<?',a,b),
  sql(e,'SELECT count(*) measured,sum(1-ok) errors,sum(estimate) estimate,count(estimate) priced FROM cc_result WHERE at>=? AND at<?',a,b),
  sql(e,'SELECT '+money+' FROM cc_ledger WHERE at>=? AND at<? AND currency=?',a,b,currency),
  sql(e,'SELECT '+bucket('created_at')+' i,count(*) n FROM usage_logs WHERE created_at>=? AND created_at<? GROUP BY i',a,b),
  sql(e,'SELECT '+bucket('created_at').replace('-'+a,'-'+prev)+' i,count(*) n FROM usage_logs WHERE created_at>=? AND created_at<? GROUP BY i',prev,a),
  sql(e,'SELECT '+bucket('activated_at')+' i,count(*) n FROM subscriptions WHERE activated_at>=? AND activated_at<? GROUP BY i',a,b),
  sql(e,'SELECT '+bucket('at')+' i,sum(1-ok) n FROM cc_result WHERE at>=? AND at<? GROUP BY i',a,b),
  sql(e,'SELECT '+bucket('at')+' i,'+money+' FROM cc_ledger WHERE at>=? AND at<? AND currency=? GROUP BY i',a,b,currency),
  sql(e,'SELECT min(created_at) at FROM usage_logs')
 ])
 const [meta,total,fresh,expired,renew,usage,err,finance]=d.map(r=>r.results[0])
 const series=d.slice(8,13).map(r=>new Map(r.results.map(v=>[v.i,v])))
 const points=[]
 const first=a===0?Math.min(...series.map(m=>Math.min(...m.keys())),Math.floor((now-a)/step)):0
 for(let i=first;i<Math.ceil(max/step);i++){
  const [u,p,n,r,f]=series.map(m=>m.get(i))
  const t=a+step*i
  points.push({t,requests:t+step>=(d[13].results[0].at||meta.started)?u?.n||0:null,previous:prev&&prev+step*(i+1)>=(d[13].results[0].at||meta.started)?p?.n||0:null,
   new:n?.n||0,errors:t+step>=meta.started?r?.n||0:null,revenue:(f?.revenue||0)/100,cost:f?(f.api+f.hosting+f.expense)/100:0})
 }
 return {meta,total,fresh,expired,renew,usage,err,finance,step,points,now}
}
import {sql} from './db.js'
async function models(e,q){
 const [a,b]=range(q)
 const logs=await all(e,'SELECT model,count(*) n,sum(input_tokens) input,sum(output_tokens) output,count(input_tokens) measured FROM usage_logs WHERE created_at>=? AND created_at<? GROUP BY model',a,b)
 const results=await all(e,`WITH metrics AS (SELECT *,row_number() OVER(PARTITION BY model ORDER BY ms) r,count(*) OVER(PARTITION BY model) n FROM cc_result WHERE at>=? AND at<?)
 SELECT model,sum(ok) ok,sum(1-ok) errors,round(avg(ms)) avg,sum(estimate) estimate,count(estimate) priced,
 min(case when r*100>=50*n then ms end) p50,min(case when r*100>=95*n then ms end) p95,min(case when r*100>=99*n then ms end) p99 FROM metrics GROUP BY model`,a,b)
 const trend=await all(e,`SELECT model,created_at/? i,count(*) n FROM usage_logs WHERE created_at>=? AND created_at<? GROUP BY model,i ORDER BY i`,b-a<=90*day?day:30*day,a,b)
 return {logs,results,trend}
}
export async function read(e,path,q){
 if(path==='dashboard')return dashboard(e,q)
 if(path==='models')return models(e,q)
 if(path==='config'){
  const draft=await one(e,'SELECT * FROM cc_draft WHERE id=1')
  return {groups,palette,initial:standard,current:await config(e),draft:draft&&{...draft,data:JSON.parse(draft.data)},test:e.STAGE==='test'}
 }
 if(path==='version')return config(e,Number(q.get('v')))
 if(path==='health'){
  const start=Date.now(),current=await config(e),ms=Date.now()-start
  const last=await one(e,'SELECT max(at) last,max(case when ok=1 then at end) success FROM cc_result')
  const services={}
  for(const [name,url] of [['app',e.APP_URL],['api',e.API_URL]]){
   if(!url)continue
   try{
    const t=Date.now(),res=await fetch(url,{signal:AbortSignal.timeout(3500),redirect:'error',cache:'no-store'})
    const content=await res.text()
    services[name]={status:res.status,ms:Date.now()-t,at:Date.now(),version:content.match(/app\.js\?v=([\w-]+)/)?.[1]}
   }catch{services[name]={status:'Ошибка'}}
  }
  return {ms,version:current.version,at:current.at,...last,services}
 }
 const n=Date.now(),mode=q.get('filter'),time=q.get('order')==='asc'?' ASC':' DESC'
 const args=[],filters=[]
 const filter=(expr,...v)=>{filters.push(expr);args.push(...v)}
 let from,cols,order,search,sort
 if(path==='users'||path==='subscriptions'){
  const active='s.active=1 AND p.active=1 AND (s.expires_at IS NULL OR s.expires_at>'+n+')'
  const state=`CASE WHEN p.active=0 OR s.active=0 THEN 'revoked' WHEN ${active} THEN 'active' ELSE 'expired' END`
  from='subscriptions s JOIN promo_codes p ON s.promo_id=p.id LEFT JOIN cc_profile u ON s.id=u.id'
  cols=`s.id,s.activated_at,s.expires_at,s.promo_id,${state} status,coalesce(u.paused,0) paused,u.note,u.last_seen,(SELECT count(*) FROM usage_logs WHERE subscription_id=s.id) requests,(SELECT max(created_at) FROM usage_logs WHERE subscription_id=s.id) last_request`
  search='s.id||s.promo_id';sort=q.get('sort')
  order=sort==='end'?'s.expires_at':sort==='requests'?'requests':'s.activated_at'
  if(mode==='soon')filter(active+' AND s.expires_at<=?',n+7*day)
  else if(mode==='free')filter('NOT ('+active+')')
  else if(mode==='paused')filter('u.paused=1')
  else if(mode)filter(state+'=?',mode)
 }else if(path==='promos'){
  from='promo_codes p LEFT JOIN cc_promo c ON p.id=c.id'
  const state=`CASE WHEN p.active=0 OR c.retired THEN 'retired' WHEN c.enabled=0 THEN 'disabled' WHEN p.uses>=p.max_uses THEN 'used' WHEN p.expires_at<=${n} THEN 'expired' ELSE 'active' END`
  cols='p.id,p.uses,p.max_uses,p.created_at,p.expires_at,p.duration_days,'+state+' status'
  order='p.created_at';search='p.id'
  if(mode)filter(state+'=?',mode)
 }else{
  const tables=new Map([['history',['cc_config','version id,at','version','version']],['news',['cc_news','*','start','title']],['audit',['cc_audit','*','at','target||op']],['issues',['cc_issue','*','last','area||code']],['money',['cc_ledger','*','at','coalesce(sub,0)||id']]])
  check(tables.has(path),'Нет раздела',404)
  ;[from,cols,order,search]=tables.get(path)
  if(path==='issues'&&mode)filter(mode==='resolved'?'resolved=1':mode==='open'?'resolved=0':'area=?',...(['resolved','open'].includes(mode)?[]:[mode]))
  if(path==='money'){const [a,b]=range(q);filter('at>=? AND at<? AND currency=?',a,b,q.get('currency')||'USD')}
 }
 if(q.get('q'))filter('instr(lower('+search+'),lower(?))>0',q.get('q').slice(0,128))
 const clause=' FROM '+from+(filters.length?' WHERE '+filters.join(' AND '):'')
 const page=Number(q.get('page')||0);check(Number.isSafeInteger(page)&&page>=0&&page<1e6)
 const [count,rows]=await e.DB.batch([sql(e,'SELECT count(*) n'+clause,...args),sql(e,'SELECT '+cols+clause+' ORDER BY '+order+time+',1 LIMIT 20 OFFSET ?',...args,page*20)])
 return {total:count.results[0].n,rows:rows.results,page}
}
