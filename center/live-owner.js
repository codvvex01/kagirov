import owner,{problem,serve} from './owner.js'
import {instance} from './live-db.js'
import {check} from './db.js'
export default {
 async fetch(req,e){
  try{
   const url=new URL(req.url)
   if(url.hostname!=='kgrv-control.kagirovvv768.workers.dev'||url.protocol!=='https:')return new Response(null,{status:404})
   check(e.STAGE==='production'&&e.ADMIN_RATE&&e.SIGNER&&e.OWNER_KEY?.length>=32, 'Нет конфигурации',503)
   check((await e.ADMIN_RATE.limit({key:req.headers.get('cf-connecting-ip')||'unknown'})).success,'Повторите позже',429)
   const id=await instance(e)
   return await serve(req,{DB:e.DB,STAGE:'production',ASSETS:e.ASSETS,OWNER_KEY:e.OWNER_KEY,SETUP_KEY:e.SETUP_KEY,
    promoDigest:code=>e.SIGNER.digest(id,code)})
  }catch(err){return problem(err)}
 },
 async scheduled(event,e){
  if(e.STAGE!=='production')return
  await instance(e)
  return owner.scheduled(event,e)
 }
}
