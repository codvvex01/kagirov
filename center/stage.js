import {pages} from './pages.js'
import owner,{problem,serve} from './owner.js'
import {setupAllowed} from './auth.js'
import {body,check,one,sql} from './db.js'

// The phone deployment will neither initialize nor use a legacy/production DB.
async function installed(e){
 return !!await one(e,"SELECT 1 FROM sqlite_master WHERE type='table' AND name='cc_isolated_stage_v1'")
}
export function isolated(schema){
 return {
  async fetch(req,e){
   try{
    const u=new URL(req.url)
    if(u.pathname.startsWith('/v1/'))return await pages(req,e)
    check((await e.ADMIN_RATE.limit({key:req.headers.get('cf-connecting-ip')||'unknown'})).success,'Повторите позже',429)
    if(['/app.js','/design.css','/charts.js'].includes(u.pathname)&&!req.headers.get('cookie')?.includes('__Host-kgrv33='))check(false,'Требуется вход',401)
    if(u.pathname.startsWith('/api/')||req.headers.has('cookie')&&['/','/index.html'].includes(u.pathname)){
     check(e.STAGE==='test'&&e.DB&&e.OWNER_KEY?.length>=32&&e.PROMO_SECRET?.length>=32,'Стенд не настроен',503)
     if(!await installed(e)){
      if(req.method==='GET'&&u.pathname==='/api/options'){
       check(e.SETUP_KEY?.length>=32,'Стенд не настроен',503)
       return Response.json({setup:true,salt:crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','')},{headers:{'Cache-Control':'no-store'}})
      }
      check(req.method==='POST'&&u.pathname==='/api/setup'&&req.headers.get('origin')===u.origin&&req.headers.get('X-Control')==='1','Требуется настройка',403)
      check((await e.BOOT_RATE.limit({key:'bootstrap'})).success,'Повторите через минуту',429)
      check(await setupAllowed(e,(await body(req.clone())).key),'Ключ не принят',401)
      check(!await one(e,"SELECT 1 FROM sqlite_master WHERE type='table' AND name NOT GLOB '_cf_*' AND name NOT GLOB 'sqlite_*' LIMIT 1"),'Для стенда нужна новая пустая D1',409)
      await e.DB.batch(schema.map(q=>sql(e,q)))
     }
    }
    return await serve(req,e)
   }catch(err){return problem(err)}
  },
  async scheduled(ev,e){if(await installed(e))await owner.scheduled(ev,e)}
 }
}
