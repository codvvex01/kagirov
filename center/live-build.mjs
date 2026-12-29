// Build configuration only, no migration, no deployment, no embedded secrets.
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const [db,name]=process.argv.slice(2)
if(!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(db||'')||db==='fde72196-4124-4355-bc2c-3abcafd4efd0'||!name||!/^[a-zA-Z0-9_-]+$/.test(name)||/stage|test/i.test(name))throw Error('Use the verified DB binding of the production Worker')
const dir='.live'
mkdirSync(dir,{recursive:true})
const common={compatibility_date:'2026-01-15',preview_urls:false,workers_dev:true,keep_vars:true,
 d1_databases:[{binding:'DB',database_name:name,database_id:db}]}
const owner={...common,name:'kgrv-control',main:'../live-owner.js',vars:{STAGE:'production'},
 services:[{binding:'SIGNER',service:'kgrv-ai',entrypoint:'PromoSigner'}],
 assets:{directory:'../ui',binding:'ASSETS',html_handling:'none',run_worker_first:true},
 ratelimits:[{name:'ADMIN_RATE',namespace_id:'3331',simple:{limit:120,period:60}}],triggers:{crons:['27 * * * *']}}
const api={...common,name:'kgrv-ai',main:'../live-api.js'}
for(const [key,value] of Object.entries({api,owner}))writeFileSync(dir+'/'+key+'.json',JSON.stringify(value,null,2))
const migration=['live.sql','migration.sql'].map(f=>readFileSync(f,'utf8')).join('\n')
writeFileSync(dir+'/upgrade.sql',migration)
