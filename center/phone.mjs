// Browser-managed Workers Builds. No account API or secret is used at build time.
import {mkdirSync,writeFileSync,readFileSync,cpSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {mkdtempSync} from 'node:fs'
import {standard} from '../policy.js'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const [type,db]=process.argv.slice(2)
if(!['owner','client'].includes(type)||!/^([a-f0-9]{8}-([a-f0-9]{4}-){3}[a-f0-9]{12})$/i.test(db))throw Error('Use owner or client and the UUID of a new, empty test D1')
const admin=type==='owner',name=admin?'kgrv-control-stage':'kgrv-client-stage'
const dir='.phone/'+type
mkdirSync(dir,{recursive:true})
const config={
 name,main:'index.js',compatibility_date:'2026-01-15',workers_dev:true,preview_urls:false,
 keep_vars:true,vars:{STAGE:'test'},observability:{enabled:false},
 assets:{directory:admin?'../../ui':'./public',binding:'ASSETS',html_handling:'none',run_worker_first:admin?true:['/v1/*','/kgrv-ai-test/','/']},
 d1_databases:[{binding:'DB',database_name:'kgrv-control-stage',database_id:db}]
}
const write=(k,v)=>writeFileSync(dir+'/'+k,v)
if(admin){
 const schema=['test/base.sql','migration.sql'].flatMap(f=>readFileSync(f,'utf8').replace(/^--.*$/gm,'').split(';').map(s=>s.trim()).filter(Boolean))
 schema.push('CREATE TABLE cc_isolated_stage_v1 (id INTEGER PRIMARY KEY)')
 if(schema.length>41)throw Error('Split setup before exceeding D1 Free statement limits')
 write('schema.js','export default '+JSON.stringify(schema))
 config.triggers={crons:['17 * * * *']}
 config.ratelimits=[{name:'ADMIN_RATE',namespace_id:'3301',simple:{limit:120,period:60}},{name:'BOOT_RATE',namespace_id:'3302',simple:{limit:5,period:60}}]
 write('index.js',"import {isolated} from '../../stage.js';import schema from './schema.js';export default isolated(schema)")
}else{
 const temp=mkdtempSync(resolve(tmpdir(),'kgrv-free-'))
 execFileSync('python3',['../tools/stage-genesis.py',temp+'/kgrv-ai-test','same-origin'],{stdio:'inherit'})
 cpSync(temp,dir+'/public',{recursive:true})
 config.vars.MODEL_CONFIG=JSON.stringify(standard.models.map(({id,label})=>({id,label,efforts:[]})))
 write('index.js',`import api from '../../api.js'
export default {async fetch(req,e){
 const u=new URL(req.url)
 if(u.pathname==='/')return Response.redirect(u.origin+'/kgrv-ai-test/',302)
 if(u.pathname==='/kgrv-ai-test/')return e.ASSETS.fetch(new Request(u.origin+'/kgrv-ai-test/index.html',req))
 if(!u.pathname.startsWith('/v1/'))return e.ASSETS.fetch(req)
 try{
  await e.DB.prepare('SELECT id FROM cc_isolated_stage_v1 LIMIT 1').first()
  return await api.fetch(req,{DB:e.DB,STAGE:'test',SITE:u.origin,MODEL_CONFIG:e.MODEL_CONFIG,PROMO_SECRET:e.PROMO_SECRET})
 }catch{return Response.json({error:'Тестовая база временно недоступна'},{status:503,headers:{'Cache-Control':'no-store'}})}
}}`)
}
write('wrangler.json',JSON.stringify(config,null,2))
console.log('Stage ready:',name)
