import {standard,validate} from '../policy.js'
export const day=86400000, id=()=>crypto.randomUUID()
export function check(value,message='Проверьте параметры',status=400){if(!value)throw Object.assign(new Error(message),{status})}
export const sql=(e,q,...args)=>args.length?e.DB.prepare(q).bind(...args):e.DB.prepare(q)
export const one=(...args)=>sql(...args).first()
export const all=async(...args)=>(await sql(...args).all()).results
export const run=(...args)=>sql(...args).run()
export const hex=b=>Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('')
const bytes=x=>new TextEncoder().encode(x)
export const hash=async v=>hex(await crypto.subtle.digest('SHA-256',bytes(v)))
export async function promoHash(e,code){
 if(e.promoDigest)return e.promoDigest(code)
 check(e.PROMO_SECRET?.length>=32,'Секрет не настроен',503)
 const key=await crypto.subtle.importKey('raw',bytes(e.PROMO_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign'])
 return hex(await crypto.subtle.sign('HMAC',key,bytes('promo:'+code)))
}
export async function config(e,version){
 const r=await one(e,'SELECT * FROM cc_config '+(version?'WHERE version=?':'ORDER BY version DESC LIMIT 1'),...(version?[version]:[]))
 if(!r){check(!version);return {version:0,data:standard,at:null}}
 return {...r,data:validate(JSON.parse(r.data))}
}
export async function issue(e,area,code,version='3.3',browser='—',device='—'){
 const t=Date.now(),key=[area,code,version,browser,device].join(':')
 return run(e,'INSERT INTO cc_issue VALUES(?,?,?,?,?,?,?,?,1,0) ON CONFLICT(id) DO UPDATE SET last=excluded.last,n=n+1,resolved=0',key,area,code,version,browser,device,t,t)
}
export async function body(req){
 check(req.headers.get('content-type')?.split(';')[0]==='application/json')
 const reader=req.body?.getReader();check(reader)
 const decoder=new TextDecoder();let s='',n=0
 while(true){const {done,value}=await reader.read();if(done)break
 n+=value.length;if(n>32768){await reader.cancel();check(false,'Слишком большой запрос',413)}
 s+=decoder.decode(value,{stream:true})}
 try{const b=JSON.parse(s+decoder.decode());if(b&&typeof b==='object'&&!Array.isArray(b))return b}catch{}
 check(false,'Некорректный JSON')
}
