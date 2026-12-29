// Public test client only. Never route a Pages request to the owner API or pass
// an owner cookie, credentials or bindings to a model provider.
import gateway from './api.js'
import {standard} from '../policy.js'

const site='https://codvvex01.github.io'
const methods=new Map([['/v1/activate','POST'],['/v1/status','GET'],['/v1/logout','POST'],
 ['/v1/config','GET'],['/v1/models','GET']])
const catalog=JSON.stringify(standard.models.map(({id,label})=>({id,label,efforts:[]})))
const cors={'Cache-Control':'no-store','Access-Control-Allow-Origin':site,'Vary':'Origin',
 'Access-Control-Allow-Headers':'Authorization, Content-Type','X-Content-Type-Options':'nosniff'}
export async function pages(req,e){
 const u=new URL(req.url)
 const method=methods.get(u.pathname)
 const fail=(status,error)=>Response.json({error},{status,headers:cors})
 if(req.headers.get('Origin')!==site||req.headers.has('cookie'))
  return new Response(null,{status:403,headers:{'Cache-Control':'no-store'}})
 if(!method||u.search)return fail(404,'stage_route')
 if(req.method==='OPTIONS'){
  if(req.headers.get('Access-Control-Request-Method')!==method)return fail(405,'stage_method')
  return new Response(null,{status:204,headers:{...cors,'Access-Control-Allow-Methods':method,'Access-Control-Max-Age':'600'}})
 }
 if(req.method!==method)return fail(405,'stage_method')
 if(e.STAGE!=='test'||!e.DB||!e.PROMO_SECRET||e.PROMO_SECRET.length<32)return fail(503,'stage_unavailable')
 try{
  // Fail closed on missing test marker. Never initialize or migrate D1 here.
  await e.DB.prepare('SELECT id FROM cc_isolated_stage_v1 LIMIT 1').first()
  return await gateway.fetch(req,{DB:e.DB,STAGE:'test',SITE:site,MODEL_CONFIG:catalog,PROMO_SECRET:e.PROMO_SECRET})
 }catch{return fail(503,'stage_unavailable')}
}
