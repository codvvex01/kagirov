import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {standard} from '../../policy.js'
import {day} from '../db.js'
export function fixture(seed=false){
 const db=new DatabaseSync(':memory:')
 const migrate=()=>db.exec(readFileSync(new URL('../migration.sql',import.meta.url),'utf8'))
 db.exec(readFileSync(new URL('./base.sql',import.meta.url),'utf8'))
 const DB={prepare(q){
  const stmt=db.prepare(q)
  const bind=(...args)=>({bind,first:()=>stmt.get(...args)||null,run:()=>({meta:stmt.run(...args)}),all:()=>({results:stmt.all(...args),meta:db.prepare('SELECT changes() changes').get()})})
  return bind()
 },batch(rows){db.exec('BEGIN');try{const result=rows.map(s=>s.all());db.exec('COMMIT');return result}catch(err){db.exec('ROLLBACK');throw err}}}
 const env={STAGE:'test',DB,PROMO_SECRET:crypto.randomUUID(),MODEL_CONFIG:JSON.stringify(standard.models.map(({id,label})=>({id,label,efforts:['high']})))}
 if(seed){
  migrate()
  const t=Date.now()
  db.prepare('UPDATE cc_meta SET started=?').run(t-90*day)
  const put=(table,n)=>db.prepare('INSERT INTO '+table+' VALUES('+Array(n).fill('?').join()+')')
  const s=put('subscriptions',5),p=put('promo_codes',9),l=put('cc_ledger',8),u=put('usage_logs',6),r=put('cc_result',6)
  const ids=[]
  db.exec('BEGIN')
  let j=0
  for(let i=89;i>=0;i--){
   const a=t-i*day
   for(let k=0;k<1+Math.floor(Math.abs(Math.cos(i*13))*5);k++){
    const sub=crypto.randomUUID(),c=crypto.randomUUID()
    p.run(c,crypto.randomUUID(),30,1,1,1,a,null,'')
    s.run(sub,c,a,a+30*day,1);ids.push(sub)
    l.run(crypto.randomUUID(),a,k?'payment':'gift',k?1200:0,'USD',sub,null,'')
   }
   l.run(crypto.randomUUID(),a,'api',300+i%6*70,'USD',null,null,'')
   for(let k=0;k<75+Math.round(35*Math.cos(i*.47)+30*Math.sin(i*1.6)+40*(90-i)/90);k++){
    const m=standard.models[k%17],ok=+(k%33!==0)
    u.run(++j,ids.at(-1-k%Math.min(ids.length,30)),m.id,ok?500:null,ok?217:null,a)
    r.run(j,a,m.id,ok,520+j%741,null)
   }
  }
  put('cc_issue',10).run('api:upstream','api','upstream_rate','3.3','—','—',t-day,t,4,0)
  put('cc_news',8).run(crypto.randomUUID(),'info','all','Обновление 3.3','Пример завершённого объявления',t-day*5,t-day*4,0)
  db.exec('COMMIT')
 }
 return {db,env,migrate}
}
