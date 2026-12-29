import {WorkerEntrypoint} from 'cloudflare:workers'
import api,{models} from './api.js'
import {promoHash} from './db.js'
import {standard} from '../policy.js'
import {instance} from './live-db.js'

function bindings(e){
 if(!e.TRIKLZ_API_KEY || !e.MODEL_CONFIG || !e.PROMO_SECRET || e.PROMO_SECRET.length<32)throw Error('Missing bindings')
 const list=models(e)
 if(list.length!==17||standard.models.some(m=>!list.some(x=>x.id===m.id)))throw Error('Check MODEL_CONFIG')
 return {DB:e.DB,STAGE:'production',SITE:'https://codvvex01.github.io',TRIKLZ_API_KEY:e.TRIKLZ_API_KEY,
  MODEL_CONFIG:e.MODEL_CONFIG,PROMO_SECRET:e.PROMO_SECRET}
}
// Named RPC entrypoint only. There is no HTTP signing route.
export class PromoSigner extends WorkerEntrypoint {
 async digest(id,code){
  if(id!==await instance(this.env)||typeof code!=='string'||!/^[A-Z0-9-]{16,80}$/.test(code))throw Error('Check deployment')
  return promoHash(bindings(this.env),code)
 }
}
export default {
 async fetch(req,e){
  try{
   if(new URL(req.url).hostname!=='kgrv-ai.kagirovvv768.workers.dev')return new Response(null,{status:404})
   if(req.method!=='OPTIONS')await instance(e)
   return await api.fetch(req,bindings(e))
  }catch{
   return Response.json({error:'not_configured'},{status:503,headers:{'Cache-Control':'no-store','Access-Control-Allow-Origin':'https://codvvex01.github.io'}})
  }
 }
}
