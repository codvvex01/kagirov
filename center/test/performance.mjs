import {fixture} from './database.mjs'
import {read} from '../reports.js'
const {db,env}=fixture(true)
const q=new URLSearchParams({from:Date.now()-30*86400000,to:Date.now(),currency:'USD'})
console.log('SQLite in memory',db.prepare('SELECT (SELECT count(*) FROM subscriptions) subscriptions, count(*) requests FROM usage_logs').get())
for(const key of ['dashboard','users','models']){
 const values=[]
 let body
 for(let i=0;i<31;i++){
  const start=performance.now()
  body=JSON.stringify(await read(env,key,q))
  if(i)values.push(performance.now()-start)
 }
 values.sort((a,b)=>a-b)
 console.log(key,'ms p50/95/99',...[14,28,29].map(i=>values[i].toFixed(2)),'bytes',Buffer.byteLength(body))
}
