import {config,issue,all,promoHash} from './db.js'
import {flagOK} from '../policy.js'
const API = "https://triklz27.ru/v1";
const SITE = "https://client-stage.invalid";
const DAY = 86_400_000;
const enc = new TextEncoder();
const dec = new TextDecoder();
const LIMITS = { inputBytes: 24000, output: 2048 };
const DEFAULT_MODELS = [{ id: "claude-fable-5", label: "Claude Fable 5", efforts: [] }];
const EFFORTS = ["none","minimal","low","medium","high","xhigh"];
const MODEL_LABELS = new Set(["Claude Fable 5","Claude Haiku 4.5","Claude Opus 4.6","Claude Opus 4.7","Claude Opus 4.8","Claude Opus 5","Claude Sonnet 4.6","Claude Sonnet 5","GPT-5.6 Luna","GPT-6 Astra","GPT-6 Luna","GPT-6 Sol","GPT-6.1 Sol","GPT-6.1 Terra","GPT-6.2 Astra","GPT-6.2 Sol","GPT-6.3 Astra"]);

class ApiError extends Error {
  constructor(status, code, message) { super(message); this.status=status; this.code=code; }
}
const fail = (status,code,message) => { throw new ApiError(status,code,message); };
const hex = b => Array.from(new Uint8Array(b), x=>x.toString(16).padStart(2,"0")).join("");
const random = (n=32) => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha = async s=>hex(await crypto.subtle.digest("SHA-256",enc.encode(s)));
async function hmac(secret,value) {
  const key=await crypto.subtle.importKey("raw",enc.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  return hex(await crypto.subtle.sign("HMAC",key,enc.encode(value)));
}
function bearer(req) {
  const v=req.headers.get("Authorization")||"";
  return /^Bearer [^\s]{1,512}$/.test(v)?v.slice(7):"";
}
export function models(env) {
  let list=DEFAULT_MODELS;
  if(env.MODEL_CONFIG) {
    try { list=JSON.parse(env.MODEL_CONFIG); } catch { fail(503,"bad_config","Некорректная конфигурация моделей."); }
  }
  if(!Array.isArray(list)||list.length>17||list.some(m=>!m||typeof m.id!=="string"||!/^[a-zA-Z0-9._:/-]{1,120}$/.test(m.id)||!MODEL_LABELS.has(m.label)||!Array.isArray(m.efforts)||m.efforts.some(e=>!EFFORTS.includes(e)))||new Set(list.map(m=>m.id)).size!==list.length||new Set(list.map(m=>m.label)).size!==list.length) fail(503,"bad_config","Некорректная конфигурация моделей.");
  return list;
}
const p=(env,sql,...args)=>env.DB.prepare(sql).bind(...args);
const changes=r=>Number(r.meta?.changes||0);
function configured(env) {
  if(!env.DB||(env.STAGE!=="test"&&!env.TRIKLZ_API_KEY)||!env.PROMO_SECRET||env.PROMO_SECRET.length<32) fail(503,"not_configured","Сервер не настроен.");
}
async function readJson(req,max=LIMITS.inputBytes+4096) {
  if(!/^application\/json(?:;|$)/i.test(req.headers.get("Content-Type")||"")) fail(415,"content_type","Нужен application/json.");
  if(Number(req.headers.get("Content-Length"))>max) fail(413,"too_large","Запрос слишком большой.");
  const reader=req.body?.getReader();
  if(!reader) fail(400,"invalid_json","Пустой запрос.");
  const chunks=[]; let size=0;
  try {
    while(true) {
      const {done,value}=await reader.read(); if(done) break;
      size+=value.byteLength;
      if(size>max) { await reader.cancel(); fail(413,"too_large","Запрос слишком большой."); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes=new Uint8Array(size); let off=0;
  for(const chunk of chunks){bytes.set(chunk,off);off+=chunk.byteLength;}
  let body; try{body=JSON.parse(dec.decode(bytes));}catch{fail(400,"invalid_json","Некорректный JSON.");}
  if(!body||typeof body!=="object"||Array.isArray(body)) fail(400,"invalid_json","Ожидается JSON-объект.");
  return body;
}
async function rate(env,req,type,limit,windowMs) {
  // D1 atomic UPSERT; IP comes from Cloudflare, not a client-supplied forwarding header.
  const now=Date.now(), bucket=Math.floor(now/windowMs);
  const ip=req.headers.get("CF-Connecting-IP")||"unknown";
  const key=await hmac(env.PROMO_SECRET,"rate:"+type+":"+ip);
  const row=await p(env,`INSERT INTO rate_limits (key,bucket,hits,expires_at) VALUES (?,?,1,?)
    ON CONFLICT(key,bucket) DO UPDATE SET hits=hits+1 WHERE hits<?
    RETURNING hits`,key,bucket,(bucket+2)*windowMs,limit).first();
  if(!row) fail(429,"rate_limited","Слишком много попыток. Попробуйте позже.");
  if(crypto.getRandomValues(new Uint8Array(1))[0]<8) await p(env,"DELETE FROM rate_limits WHERE rowid IN (SELECT rowid FROM rate_limits WHERE expires_at<? LIMIT 200)",now).run();
}
function normalizeCode(raw) {
  if(typeof raw!=="string") return "";
  const v=raw.trim().toUpperCase();
  return /^[A-Z0-9-]{16,80}$/.test(v)?v:"";
}
async function activate(req,env) {
  await rate(env,req,"activate",5,15*60_000);
  const b=await readJson(req,2048), code=normalizeCode(b.code);
  if(!code) fail(400,"invalid_promo","Промокод недействителен или уже использован.");
  const digest=await promoHash(env,code);
  const id=crypto.randomUUID(), token=random(), hash=await sha(token), now=Date.now();
  const claim=await p(env,'SELECT sub FROM cc_claim WHERE hash=? AND until>?',digest,now).first()
  if(claim){
    const [bound]=await env.DB.batch([
     p(env,`INSERT INTO sessions(token_hash,subscription_id,created_at,expires_at)
       SELECT ?,s.id,?,MIN(COALESCE(s.expires_at,?),?) FROM cc_claim c JOIN subscriptions s ON s.id=c.sub
       JOIN promo_codes pc ON pc.id=s.promo_id WHERE c.hash=? AND c.until>? AND s.active=1 AND pc.active=1 AND (s.expires_at IS NULL OR s.expires_at>?)`,hash,now,now+365*DAY,now+365*DAY,digest,now,now),
     p(env,'DELETE FROM cc_claim WHERE hash=?',digest)
    ])
    if(!changes(bound))fail(400,'invalid_promo','Код недействителен')
    const sub=await p(env,'SELECT expires_at FROM subscriptions WHERE id=?',claim.sub).first()
    return {token,subscription_id:claim.sub,expires_at:sub.expires_at}
  }
  const [created]=await env.DB.batch([
    p(env,`INSERT INTO subscriptions (id,promo_id,activated_at,expires_at,active)
      SELECT ?,id,?,CASE WHEN duration_days IS NULL THEN NULL ELSE ?+duration_days*86400000 END,1
      FROM promo_codes WHERE code_hash=? AND active=1 AND NOT EXISTS(SELECT 1 FROM cc_promo c WHERE c.id=promo_codes.id AND c.enabled=0) AND uses<max_uses AND (expires_at IS NULL OR expires_at>?)`,id,now,now,digest,now),
    p(env,`UPDATE promo_codes SET uses=uses+1 WHERE id=(SELECT promo_id FROM subscriptions WHERE id=?)`,id),
    p(env,`INSERT INTO sessions(token_hash,subscription_id,created_at,expires_at)
      SELECT ?,id,?,MIN(COALESCE(expires_at,?),?) FROM subscriptions WHERE id=?`,hash,now,now+365*DAY,now+365*DAY,id)
  ]);
  if(changes(created)!==1) fail(400,"invalid_promo","Промокод недействителен или уже использован.");
  const sub=await p(env,"SELECT expires_at FROM subscriptions WHERE id=?",id).first();
  return {token,subscription_id:id,expires_at:sub.expires_at};
}
async function session(req,env) {
  const t=bearer(req);
  if(!/^[a-f0-9]{64}$/.test(t)) fail(401,"unauthorized","Активируйте промокод.");
  const hash=await sha(t), now=Date.now();
  const sub=await p(env,`SELECT s.id,s.expires_at,a.expires_at AS session_expires_at
    FROM sessions a JOIN subscriptions s ON s.id=a.subscription_id
    JOIN promo_codes c ON c.id=s.promo_id
    WHERE a.token_hash=? AND a.expires_at>? AND s.active=1 AND c.active=1
    AND (s.expires_at IS NULL OR s.expires_at>?)`,hash,now,now).first();
  if(!sub) fail(401,"subscription_inactive","Доступ истёк, отозван или не активирован.");
  return {...sub,hash};
}
async function status(req,env) {
  const s=await session(req,env), now=Date.now();
  if(s.session_expires_at<now+180*DAY && s.expires_at===null)
    await p(env,"UPDATE sessions SET expires_at=? WHERE token_hash=? AND expires_at>?",now+365*DAY,s.hash,now).run();
  await p(env,'INSERT INTO cc_profile(id,last_seen) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET last_seen=excluded.last_seen WHERE cc_profile.last_seen IS NULL OR cc_profile.last_seen<?',s.id,now,now-300000).run()
  const counts=await p(env,"SELECT COUNT(*) AS n FROM usage_logs WHERE subscription_id=? AND created_at>=?",s.id,utcDay(now)).first();
  return {active:true,subscription_id:s.id,expires_at:s.expires_at,requests_today:counts.n,limits:LIMITS};
}
const utcDay=now=>Math.floor(now/DAY)*DAY;
async function reserve(env,sub,model) {
  const n=Date.now();
  const row=await p(env,`INSERT INTO usage_logs(subscription_id,model,input_tokens,output_tokens,created_at)
    SELECT ?,?,NULL,NULL,?
    WHERE EXISTS (SELECT 1 FROM sessions a JOIN subscriptions s ON s.id=a.subscription_id JOIN promo_codes c ON c.id=s.promo_id
      WHERE NOT EXISTS(SELECT 1 FROM cc_profile u WHERE u.id=s.id AND u.paused=1) AND a.token_hash=? AND s.id=? AND a.expires_at>? AND s.active=1 AND c.active=1 AND (s.expires_at IS NULL OR s.expires_at>?))
    RETURNING id`,sub.id,model,n,sub.hash,sub.id,n,n).first();
  if(!row) fail(401,"subscription_inactive","Доступ истёк, отозван или не активирован.");
  return row.id;
}
async function upstream(env,path,body) {
  if(env.STAGE==='test'){
    if(body)fail(503,'stage_no_generation','В тестовой среде генерация выключена')
    return Response.json({data:models(env)})
  }
  let res;
  try { res=await fetch(API+path,{
    method:body?"POST":"GET",redirect:"manual",signal:AbortSignal.timeout(180_000),
    headers:{Authorization:"Bearer "+env.TRIKLZ_API_KEY,"Content-Type":"application/json","Accept":body?.stream?"text/event-stream":"application/json"},
    ...(body?{body:JSON.stringify(body)}:{})
  }); }catch{fail(502,"upstream_unavailable","Сервис ИИ недоступен или превышено время ожидания.");}
  if(!res.ok) {
    await res.body?.cancel().catch(()=>{});
    if(res.status===429) fail(429,"upstream_rate","Поставщик ограничил запросы.");
    if(res.status===402) fail(503,"upstream_balance","Доступ к ИИ временно недоступен.");
    if(res.status===401||res.status===403) fail(503,"upstream_auth","Ошибка подключения поставщика ИИ.");
    fail(502,"upstream_error","Поставщик ИИ отклонил запрос.");
  }
  return res;
}
async function available(env) {
  const result=await (await upstream(env,"/models")).json();
  if(!Array.isArray(result.data)) fail(502,"upstream_format","Некорректный список моделей поставщика.");
  const ids=result.data.filter(m=>m&&typeof m.id==="string").map(m=>m.id);

  return {object:"list",data:env.policy.models.filter(m=>m.enabled&&ids.includes(m.id)&&models(env).some(x=>x.id===m.id)).map(m=>{const x=models(env).find(x=>x.id===m.id);return {object:"model",id:m.id,label:m.label,efforts:x.efforts,vision:x.vision===true}})};
}
function validUsage(u){
  const valid=n=>Number.isSafeInteger(n)&&n>=0;
  return u&&valid(u.prompt_tokens)&&valid(u.completion_tokens)?[u.prompt_tokens,u.completion_tokens]:null;
}
async function saveUsage(env,id,usage){
  const v=validUsage(usage); if(v) await p(env,"UPDATE usage_logs SET input_tokens=?,output_tokens=? WHERE id=?",...v,id).run();
}
// Only accept re-encoded inline JPEG data, never URLs, remote fetches or arbitrary file parts.
const IMAGE_PREFIX="data:image/jpeg;base64,";
const IMAGE_BODY_LIMIT=4*1024*1024+LIMITS.inputBytes+4096;
function imagePart(part) {
  const invalid=()=>fail(400,"invalid_image","Ожидается изображение JPEG до 2048 пикселей.");
  const url=part?.image_url?.url;
  if(part?.type!=="image_url"||typeof url!=="string"||!url.startsWith(IMAGE_PREFIX))invalid();
  const base=url.slice(IMAGE_PREFIX.length);
  if(base.length>1048576)fail(413,"image_too_large","Изображение больше 768 КБ.");
  if(base.length%4||!/^[A-Za-z0-9+/]+={0,2}$/.test(base))invalid();
  let jpeg;
  try {jpeg=atob(base);}catch{invalid();}
  const u8=i=>jpeg.charCodeAt(i),u16=i=>u8(i)*256+u8(i+1);
  if(u16(0)!==0xffd8||u16(jpeg.length-2)!==0xffd9)invalid();
  let frame=false,scan=false;
  for(let i=2;i<jpeg.length-2;) {
    if(u8(i)!==255)invalid();
    const marker=u8(i+1),len=u16(i+2);
    if(!(len>=2)||i+2+len>jpeg.length-2)invalid();
    if(marker===0xc0||marker===0xc2){
      const h=u16(i+5),w=u16(i+7);
      if(frame||len<11||!w||!h||w>2048||h>2048)invalid();
      frame=true;
    }else if(marker===0xda){
      if(!frame||len<8||i+2+len>=jpeg.length-2)invalid();
      scan=true;
      break;
    }else if(![0xc4,0xdb,0xdd].includes(marker)&&!(marker>=0xe0&&marker<=0xef))invalid();
    i+=2+len;
  }
  if(!scan)invalid();
  return {type:"image_url",image_url:{url}};
}
function checkedMessages(b,model) {
  const invalid=()=>fail(400,"invalid_messages","Некорректные сообщения.");
  if(!Array.isArray(b.messages)||!b.messages.length||b.messages.length>100)invalid();
  let images=[];
  const messages=b.messages.map((m,i)=>{
    if(!m||!["system","user","assistant"].includes(m.role))invalid();
    if(typeof m.content==="string")return {role:m.role,content:m.content};
    if(model.vision!==true)fail(400,"vision_disabled","Изображения для модели не подтверждены.");
    const parts=m.content;
    if(m.role!=="user"||i!==b.messages.length-1||!Array.isArray(parts)||parts.length<2||parts.length>5||
       parts[0]?.type!=="text"||typeof parts[0].text!=="string")invalid();
    images=parts.slice(1);
    return {role:"user",content:parts[0].text};
  });
  if(enc.encode(JSON.stringify(messages)).byteLength>LIMITS.inputBytes) fail(413,"too_large","Слишком длинный контекст.");
  if(images.length){
    const last=messages[messages.length-1];
    last.content=[{type:"text",text:last.content},...images.map(imagePart)];
  }
  return messages;
}
async function chat(req,env,headers) {
  const sub=await session(req,env);
  const b=await readJson(req,models(env).some(m=>m.vision===true)?IMAGE_BODY_LIMIT:LIMITS.inputBytes+4096);
  const rule=env.policy.models.find(x=>x.enabled&&x.id===b.model)
  if(!rule)fail(403,'model_disabled','Модель выключена')
  if(b.purpose==='food'&&!flagOK(env.policy,'vision',true,env.STAGE==='test'))fail(403,'food_disabled','Анализ фото выключен')
  const model=models(env).find(m=>m.id===b.model);
  if(!model) fail(400,"model_not_allowed","Модель не настроена или недоступна.");
  const messages=checkedMessages(b,model);
  if(b.stream!==undefined&&typeof b.stream!=="boolean") fail(400,"invalid_stream","Некорректный stream.");
  const max=b.max_tokens??LIMITS.output;
  if(!Number.isSafeInteger(max)||max<1||max>LIMITS.output) fail(400,"invalid_max_tokens","max_tokens должен быть от 1 до "+LIMITS.output+".");
  const outgoing={model:model.id,messages,stream:b.stream===true,max_tokens:max};
  if(b.reasoning_effort!==undefined) {
    if(!model.efforts.includes(b.reasoning_effort)) fail(400,"effort_not_supported","Режим рассуждений не подтверждён для этой модели.");
    outgoing.reasoning_effort=b.reasoning_effort;
  }
  const rid=await reserve(env,sub,model.id);
  const start=Date.now()
  const finish=async(ok,u)=>{
    try{
      const used=validUsage(u)
      const cost=used&&rule.input!=null&&rule.output!=null?(rule.input*used[0]+rule.output*used[1])/1e6:null
      await env.DB.batch([p(env,'INSERT INTO cc_result VALUES(?,?,?,?,?,?)',rid,start,model.id,+ok,Date.now()-start,cost),
        p(env,'INSERT INTO cc_daily VALUES(?,?,?,?) ON CONFLICT(day,model) DO UPDATE SET ok=ok+excluded.ok,errors=errors+excluded.errors',utcDay(start),model.id,+ok,+!ok)])
    }catch{}
  }
  try{
  const res=await upstream(env,"/chat/completions",outgoing);
  if(outgoing.stream) {
    if(!res.headers.get("Content-Type")?.includes("text/event-stream")) {await res.body?.cancel().catch(()=>{});fail(502,"upstream_format","Поставщик не вернул поток SSE.");}
    let done=false,pending="", usage=null, decoder=new TextDecoder(), tooLong=false;
    const transform=new TransformStream({
      transform(chunk,controller) {
        controller.enqueue(chunk);
        pending+=decoder.decode(chunk,{stream:true});
        const lines=pending.split("\n"); pending=lines.pop();
        for(const line of lines){
          if(tooLong){tooLong=false;continue;}
          if(!line.startsWith("data:"))continue;
          if(line.slice(5).trim()==="[DONE]")done=true;try{const item=JSON.parse(line.slice(5).trim());if(validUsage(item.usage))usage=item.usage;}catch{}
        }
        if(pending.length>262144){pending="";tooLong=true;}
      },
      async flush(){await finish(done,usage); if(usage) { try{await saveUsage(env,rid,usage);}catch{} } }
    });
    return new Response(res.body.pipeThrough(transform),{headers:{...headers,"Content-Type":"text/event-stream; charset=utf-8","Cache-Control":"no-store"}});
  }
  const data=await res.json();
  if(!data||typeof data!=="object"||!Array.isArray(data.choices)) fail(502,"upstream_format","Некорректный ответ поставщика.");
  await finish(true,data.usage);try{await saveUsage(env,rid,data.usage);}catch{}
  return new Response(JSON.stringify(data),{headers:{...headers,"Content-Type":"application/json; charset=utf-8"}});
  }catch(err){await finish(false);throw err}
}
export default {
  async fetch(req,env) {
    const url=new URL(req.url), origin=req.headers.get("Origin");
    const headers={"Cache-Control":"no-store","Vary":"Origin","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"};
    const allowed=!origin||origin===(env.SITE||SITE)||origin===url.origin;
    if(origin&&allowed)Object.assign(headers,{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"Authorization, Content-Type","Access-Control-Max-Age":"600"});
    const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{...headers,"Content-Type":"application/json; charset=utf-8"}});
    try {
      if(!allowed)fail(403,"forbidden_origin","Источник запроса не разрешён.");
      if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
      if(url.pathname==="/"&&req.method==="GET")return json({service:"kgrv-ai",status:"online"});
      configured(env);
      if(req.method==='GET'&&url.pathname==='/v1/config'){
        const {version,data:stored,at}=await config(env)
        const data={...stored}
        const now=Date.now()
        data.models=data.models.map(m=>({...m,input:null,output:null}))
        const news=await all(env,'SELECT * FROM cc_news WHERE live=1 AND start<=? AND end>? ORDER BY start DESC LIMIT 20',now,now)
        return json({version,at,data,news,test:env.STAGE==='test'})
      }
      if(req.method==='POST'&&url.pathname==='/v1/diagnostic'){
        await rate(env,req,'diagnostic',15,3600000)
        const {area,browser,device}=await readJson(req,512)
        if(!['ui','pwa','performance','config'].includes(area)||!['Chromium','Safari','Firefox','Other'].includes(browser)||!['mobile','desktop'].includes(device))fail(400,'bad_diagnostic','Недопустимая категория')
        await issue(env,area,'client','3.3',browser,device)
        return json({ok:true})
      }
      if(req.method==="POST"&&url.pathname==="/v1/activate")return json(await activate(req,env),201);
      if(req.method==="GET"&&url.pathname==="/v1/status")return json(await status(req,env));
      if(req.method==="POST"&&url.pathname==="/v1/logout"){
        const s=await session(req,env);await p(env,"DELETE FROM sessions WHERE token_hash=?",s.hash).run();return json({ok:true});
      }
      if(['/v1/models','/v1/chat/completions'].includes(url.pathname)){
        const sub=await session(req,env),policy=(await config(env)).data
        if(!flagOK(policy,'ai',true,env.STAGE==='test')||await p(env,'SELECT 1 FROM cc_profile WHERE id=? AND paused=1',sub.id).first())fail(403,'service_paused','Доступ к ИИ приостановлен')
        env={...env,DB:env.DB,policy}
      }
      if(req.method==="GET"&&url.pathname==="/v1/models"){return json(await available(env));
      }
      if(req.method==="POST"&&url.pathname==="/v1/chat/completions")return await chat(req,env,headers);
      fail(404,"not_found","Маршрут не найден.");
    } catch(e) {
      if(e.status!==404&&e.status!==429)try{await issue(env,e.status===401?'auth':e.code==='invalid_promo'?'promo':url.pathname==='/v1/status'?'subscription':e.code?.startsWith('upstream')?'api':'worker',e instanceof ApiError?e.code:'internal')}catch{}
      if(e instanceof ApiError)return json({error:e.code,message:e.message},e.status);
      console.error("kgrv internal failure");
      return json({error:"internal_error",message:"Ошибка сервера. Попробуйте позже."},500);
    }
  }
};
