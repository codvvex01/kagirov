// Uses a local Worker bundle and an ephemeral D1 only. Run from center/.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
const {Miniflare}=createRequire(resolve(process.env.TEST_TOOLS||'.','package.json'))('miniflare')
if(!process.argv[2])throw Error('Pass the local api.js bundle built with wrangler deploy --dry-run')
import {readFileSync} from 'node:fs'
import {execute} from '../commands.js'
import {read} from '../reports.js'
import assert from 'node:assert/strict'
import {standard} from '../../policy.js'
const secret=crypto.randomUUID()
const mf=new Miniflare({modules:true,outboundService:()=>{throw Error('Unexpected network request')},script:readFileSync(process.argv[2],'utf8'),compatibilityDate:'2026-01-15',d1Databases:{DB:'cc33'},bindings:{STAGE:'test',PROMO_SECRET:secret,MODEL_CONFIG:JSON.stringify(standard.models.map(({id,label})=>({id,label,efforts:[]})))}})
try{
const DB=await mf.getD1Database('DB')
const env={DB,PROMO_SECRET:secret}
const me={actor:'owner',sid:'owner'}
for(const f of ['test/base.sql','migration.sql','migration.sql']){
 const src=readFileSync(f,'utf8').replace(/^--.*$/gm,'').trim()
 await DB.exec(src)
}
console.log('PASS workerd setup + migration x 2')
await DB.prepare("INSERT INTO cc_owner VALUES ('owner','owner',?)").bind(Date.now()+1e6).run()
const cmd=async(op,value,target='')=>{
 const command={op,value,target,reason:'Проверка'}
 const {ticket}=await execute(env,me,{command})
 return execute(env,me,{command,ticket})
}
const r=await cmd('promo',{uses:1,days:15,count:1,end:null})
const res=await mf.dispatchFetch('https://api.invalid/v1/activate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:r.codes[0]})})
assert.equal(res.status,201)
const s=await res.json()
await cmd('extend',{days:10},s.subscription_id)
const check=await mf.dispatchFetch('https://api.invalid/v1/status',{headers:{authorization:'Bearer '+s.token}})
assert.equal((await check.json()).expires_at,s.expires_at+864000000)
console.log('PASS workerd promo creation, activation, extension and status')
const q=new URLSearchParams({from:0,to:Date.now()+10000})
for(const type of ['users','promos','subscriptions','dashboard','money','issues','audit','news','history','models','config','health']){
 await read(env,type,q)
 console.log('PASS D1',type)
}
await cmd('publish',{base:0,data:{...standard,days:34},draftAt:0})
const cfg=await mf.dispatchFetch('https://api.invalid/v1/config')
assert.equal((await cfg.json()).data.days,34)
console.log('PASS workerd config')
}finally{await mf.dispose()}
