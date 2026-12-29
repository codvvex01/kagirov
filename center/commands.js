import {check,day,id,hash,hex,promoHash,sql,one,run,config} from './db.js'
import {standard,validate} from '../policy.js'
const word=(s,n=180,min=0)=>{
 check(typeof s==='string'&&s.trim().length>=min&&s.length<=n&&!/[\x00-\x09\x0b-\x1f]/.test(s))
 return s.trim()
}
const secret=()=>hex(crypto.getRandomValues(new Uint8Array(16))).toUpperCase()
const num=(n,min,max)=>{check(Number.isSafeInteger(n)&&n>=min&&n<=max);return n}
const date=t=>t==null?'без срока':new Date(t).toISOString()
const stamp=t=>num(t,1,8640000000000000)
export const audit=(e,actor,op,target,detail,reason='',result='ok',key=id())=>sql(e,'INSERT INTO cc_audit VALUES(?,?,?,?,?,?,?,?)',key,Date.now(),actor,op,target,detail,reason,result)
async function prepare(e,b,at){
 check(b&&typeof b==='object')
 const {op,target='',value:v}=b,reason=word(b.reason,160,1)
 check(!/(?:bearer |sk-[a-z0-9]|[0-9a-f]{48}|[A-Z0-9]{16,}|(?:пароль|password|token|промокод)\s*[:=])/i.test(reason),'Не указывайте коды и секреты в журнале')
 check(typeof op==='string'&&v&&typeof v==='object')
 word(target,200)
 const rows=[],codes=[]
 const add=(...a)=>rows.push(sql(e,...a))
 const guard=(q,...args)=>add('INSERT INTO cc_guard VALUES(?,('+q+'))',id(),...args)
 let detail,object=target,view
 if(['extend','grant','setEnd','revoke','pause','resume','note','claim'].includes(op)){
  const s=await one(e,'SELECT s.*,p.active valid FROM subscriptions s JOIN promo_codes p ON p.id=s.promo_id WHERE s.id=?',target)
  check(s,'Нет записи',404)
  guard('SELECT EXISTS(SELECT 1 FROM subscriptions WHERE id=? AND active=? AND expires_at IS ?)',target,s.active,s.expires_at)
  if(['extend','grant','setEnd'].includes(op)){
   check(s.valid,'Исходный код отозван старой системой. Выдайте новый код.')
   check(op==='setEnd'||s.expires_at!==null||!s.active,'Подписка уже бессрочна')
   const end=stamp(op==='setEnd'?v.end:Math.max(s.expires_at||0,at)+day*num(v.days,1,3650))
   check(end>Date.now(),'Укажите будущую дату')
   detail=date(s.expires_at)+' → '+date(end)
   add('UPDATE subscriptions SET expires_at=?,active=1 WHERE id=?',end,target)
   add('UPDATE sessions SET expires_at=? WHERE subscription_id=? AND expires_at>?',Math.min(end,at+365*day),target,Date.now())
   if(!(await one(e,'SELECT 1 FROM sessions WHERE subscription_id=? AND expires_at>?',target,Date.now())))detail+=' · понадобится код привязки'
  }else if(op==='revoke'){
   add('UPDATE subscriptions SET active=0 WHERE id=?',target)
   add('DELETE FROM sessions WHERE subscription_id=?',target)
   add('DELETE FROM cc_claim WHERE sub=?',target)
   detail='Отозвать подписку и завершить сессии'
  }else if(op==='claim'){
   check(s.active&&s.valid&&(!s.expires_at||s.expires_at>Date.now()),'Сначала восстановите подписку')
   const code=secret()
   add('INSERT INTO cc_claim VALUES(?,?,?) ON CONFLICT(sub) DO UPDATE SET hash=excluded.hash,until=excluded.until',await promoHash(e,code),target,at+day)
   codes.push(code);detail='Одноразовый код привязки до '+date(at+day)+' · заменит предыдущий код привязки'
  }else if(op==='note'){
   add('INSERT INTO cc_profile(id,note) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET note=excluded.note',target,word(v.text,500))
   detail='Заметка изменена';view=v.text
  }else{
   add('INSERT INTO cc_profile(id,paused) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET paused=excluded.paused',target,Number(op==='pause'))
   detail=op==='pause'?'Приостановить доступ к ИИ':'Вернуть доступ к ИИ'
  }
 }else if(op==='promo'){
  const count=num(v.count,1,25),days=num(v.days,1,3650),uses=num(v.uses,1,10000)
  if(v.end!==null)check(stamp(v.end)>Date.now())
  if(v.code)check(count===1&&typeof v.code==='string'&&/^[A-Z0-9-]{16,80}$/.test(v.code),'Код от 16 до 80 символов A–Z, 0–9 и дефис')
  const ids=[]
  for(let i=0;i<count;i++){
   const code=v.code||secret(),k=id()
   add('INSERT INTO promo_codes(id,code_hash,duration_days,max_uses,uses,active,created_at,expires_at,note) VALUES(?,?,?,?,0,1,?,?,?)',k,await promoHash(e,code),days,uses,at,v.end,'')
   codes.push(code);ids.push(k)
  }
  detail=count+' × '+days+' дн. · активаций на код '+uses+' · '+date(v.end)
  object=ids.join(',')
 }else if(['enable','disable','retire'].includes(op)){
  const c=await one(e,'SELECT p.*,a.retired FROM promo_codes p LEFT JOIN cc_promo a ON a.id=p.id WHERE p.id=?',target)
  check(c&&c.active&&!c.retired,'Код недоступен')
  if(op==='retire')guard('SELECT uses=0 FROM promo_codes WHERE id=?',target)
  add('INSERT INTO cc_promo VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET enabled=excluded.enabled,retired=excluded.retired',target,+(op==='enable'),+(op==='retire'))
  detail={enable:'Включить код',disable:'Остановить новые активации',retire:'Отозвать неиспользованный код'}[op]
 }else if(['draft','publish','rollback'].includes(op)){
  const current=await config(e)
  check(v.base===current.version,'Версия уже изменилась',409)
  const data=op==='rollback'?(v.version===0?{data:standard}:await config(e,num(v.version,1,current.version-1))).data:validate(v.data)
  const value=JSON.stringify(data)
  const draft=await one(e,'SELECT * FROM cc_draft WHERE id=1')
  check((draft?.at||0)===v.draftAt,'Черновик изменён, обновите страницу',409)
  if(op==='draft'){
   add('INSERT OR REPLACE INTO cc_draft VALUES(1,?,?,?)',v.base,value,at)
   detail='Сохранить черновик на основе v'+v.base
  }else{
   add('INSERT INTO cc_config VALUES(?,?,?)',v.base+1,at,value)
   add('DELETE FROM cc_draft WHERE id=1')
   detail=(op==='rollback'?'Вернуть v'+v.version:'Опубликовать')+' → v'+(v.base+1)
  }
  object='v'+v.base
  view=data
 }else if(op==='money'){
  const {kind,cents,currency,sub,ref}=v
  check(['payment','pending','gift','refund','adjust','api','hosting','expense'].includes(kind))
  check(['USD','EUR','RUB','KZT','UAH','GBP','BYN'].includes(currency))
  num(cents,kind==='adjust'?-1e10:kind==='gift'?0:1,1e10)
  check(kind==='gift'?cents===0:cents!==0)
  stamp(v.at);check(v.at<=Date.now())
  if(sub)check(await one(e,'SELECT id FROM subscriptions WHERE id=?',sub),'Подписка не найдена')
  if(['payment','pending','gift'].includes(kind))check(sub,'Нужен ID подписки')
  if(kind==='refund'||kind==='adjust'){
   const tx=await one(e,"SELECT * FROM cc_ledger WHERE id=? AND kind='payment' AND currency=?",ref,currency)
   check(tx&&tx.sub===sub&&v.at>=tx.at,'Нужен исходный платёж в той же валюте и подписке')
   const a=await one(e,'SELECT coalesce(sum(cents),0) n FROM cc_ledger WHERE ref=?',ref)
   check(tx.cents+a.n+(kind==='refund'?-cents:cents)>=0,'Сумма превышает остаток')
  }else if(ref){
   check(kind==='payment'&&await one(e,"SELECT id FROM cc_ledger WHERE id=? AND kind='pending' AND sub=? AND currency=? AND NOT EXISTS(SELECT 1 FROM cc_ledger WHERE ref=?)",ref,sub,currency,ref),'Не найден открытый платёж')
  }
  object=id()
  add('INSERT INTO cc_ledger VALUES(?,?,?,?,?,?,?,?)',object,v.at,kind,kind==='refund'?-cents:cents,currency,sub||null,ref||null,word(v.note,300))
  detail=kind+' · '+cents/100+' '+currency+' · '+date(v.at);view=v
 }else if(op==='news'){
  check(['all','free','premium'].includes(v.audience)&&['update','info','maintenance','outage','important'].includes(v.type)&&stamp(v.start)<stamp(v.end)&&v.end>Date.now())
  object=id()
  add('INSERT INTO cc_news VALUES(?,?,?,?,?,?,?,1)',object,v.type,v.audience,word(v.title,100,1),word(v.body,1200,1),v.start,v.end)
  detail='Публикация · '+v.audience+' · '+date(v.start)+' — '+date(v.end);view=v
 }else if(op==='cancel'||op==='resolve'){
  const table=op==='cancel'?'cc_news':'cc_issue'
  guard('SELECT EXISTS(SELECT 1 FROM '+table+' WHERE id=?)',target)
  add('UPDATE '+table+' SET '+(op==='cancel'?'live=0':'resolved=1')+' WHERE id=?',target)
  detail=op==='cancel'?'Отменить публикацию':'Отметить решённой'
 }else check(false,'Неизвестная операция')
 return {op,object,detail,view,reason,rows,codes}
}

export async function execute(e,owner,b){
 const sid=owner.sid,now=Date.now(),ticket=b.ticket||id(),digest=await hash(JSON.stringify(b.command))
 const state=await one(e,'SELECT revision FROM cc_meta WHERE id=1')
 if(!b.ticket){
  const {detail,view}=await prepare(e,b.command,now)
  await run(e,'INSERT INTO cc_preview VALUES(?,?,?,?,?)',ticket,sid,digest,state.revision,now)
  return {ticket,detail,view}
 }
 const prev=await one(e,'SELECT * FROM cc_preview WHERE id=? AND sid=?',ticket,sid)
 check(prev&&prev.at+120000>now&&digest===prev.digest&&prev.revision===state.revision,'Подтверждение устарело. Откройте заново.',409)
 const a=await prepare(e,b.command,prev.at)
 try{
  await e.DB.batch([
   sql(e,'INSERT INTO cc_guard VALUES(?,(SELECT revision=? AND EXISTS(SELECT 1 FROM cc_owner WHERE sid=? AND until>?) AND EXISTS(SELECT 1 FROM cc_preview WHERE id=?) FROM cc_meta WHERE id=1))',ticket,prev.revision,sid,now,ticket),
   ...a.rows,audit(e,owner.actor,a.op,a.object,a.detail,a.reason,'ok',ticket),
   sql(e,'UPDATE cc_meta SET revision=revision+1'),sql(e,'DELETE FROM cc_preview WHERE id=?',ticket),sql(e,'DELETE FROM cc_guard')
  ])
 }catch{check(false,'Конфликт данных или ошибка транзакции. Изменения не подтверждены.',409)}
 return {saved:true,codes:a.codes}
}
