// Private loopback test harness. No Cloudflare bindings or provider network.
import http from 'node:http'
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs'
import {resolve,extname,join,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {fixture} from './database.mjs'
import {serve,problem} from '../owner.js'
import gateway from '../api.js'
import {randomBytes,timingSafeEqual} from 'node:crypto'
const home=dirname(fileURLToPath(import.meta.url))
const {env}=fixture(true)
const root=mkdtempSync(resolve(home,'../../../cc-fixture-'))
const publicDir=join(root,'kgrv-ai-test')
const host='127.0.0.1',base='http://'+host+':3000',site='http://127.0.0.2:3001'
const password=randomBytes(24).toString('hex')
const file=process.env.CC_KEY_FILE||join(root,'owner.txt')
writeFileSync(file,password,{mode:0o600})
const tickets=new Map()
function staticFile(dir,path){
 if(!/^\/[\w./-]*$/.test(path)||path.includes('..'))return new Response(null,{status:404})
 const filename=join(dir,path==='/'?'index.html':path)
 try{return new Response(readFileSync(filename),{headers:{'Content-Type':({'.js':'text/javascript','.css':'text/css','.html':'text/html; charset=utf-8','.webmanifest':'application/manifest+json','.woff2':'font/woff2','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.wav':'audio/wav'})[extname(filename)]||'text/plain'}})}
 catch{return new Response(null,{status:404})}
}
env.ASSETS={fetch:req=>staticFile(resolve(home,'../ui'),new URL(req.url).pathname)}
env.SITE=site
execFileSync('python3',['../../tools/stage-genesis.py',publicDir,site+'/v1/'],{cwd:home,env:{...process.env,PYTHONIOENCODING:'utf-8'}})
for(const port of [3000,3001]){
 const origin=port===3000?base:site
 http.createServer(async(req,res)=>{
  try{
   if(req.headers.host!==origin.split('//')[1]||!req.url.startsWith('/')||req.url.startsWith('//')){res.writeHead(400);return res.end()}
   const chunks=[];let n=0
   for await(const b of req){n+=b.length;if(n>12582912){res.writeHead(413);return res.end()}chunks.push(b)}
   const url=new URL(origin+req.url),path=url.pathname
   const payload=Buffer.concat(chunks)
   const request=new Request(url,{method:req.method,headers:req.headers,body:payload.length?payload:undefined})
   let out
   if(port===3001){
    out=path.startsWith('/v1/')?await gateway.fetch(request,env):path.startsWith('/kgrv-ai-test/')?staticFile(publicDir,path.slice(13)):new Response(null,{status:404})
   }else{
    const token=req.headers.cookie?.match(/cc_local=([a-f0-9]+)/)?.[1],exp=tickets.get(token)
    if(path==='/cdn-cgi/access/logout'){
     tickets.delete(token);res.writeHead(303,{Location:'/'});return res.end()
    }
    if(path==='/enter'&&req.method==='POST'&&req.headers.origin===base){
     const key=Buffer.from(new URLSearchParams(payload.toString()).get('key')||'')
     if(key.length===password.length&&timingSafeEqual(key,Buffer.from(password))){
      const t=randomBytes(24).toString('hex')
      tickets.set(t,Date.now()+1800000)
      res.writeHead(303,{'Set-Cookie':'cc_local='+t+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=1800',Location:'/'});return res.end()
     }
    }
    if(!(exp>Date.now())){
     res.writeHead(401,{'Cache-Control':'no-store','Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; form-action 'self'"})
     return res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><body style="background:black;color:#ffca73;font:16px system-ui;display:grid;place-items:center"><form method="post" action="/enter"><h2>kgrv control center</h2><p>Закрытый тест · локальные данные</p><input type="password" name="key" placeholder="Ключ из файла owner.txt" required style="padding:12px;border-radius:12px"><button style="padding:12px;background:#ffca73;border-radius:12px">Войти</button></form></body>')
    }
    request.headers.set('cookie',(request.headers.get('cookie')||'').replace('local_kgrv33','__Host-kgrv33'))
    try{out=await serve(request,env,{actor:'local-owner',exp})}catch(err){if(!err.status)console.error(err.message);out=problem(err)}
   }
   const headers=Object.fromEntries(out.headers)
   // These cookies are only for the loopback HTTP harness.
   if(headers['set-cookie'])headers['set-cookie']=headers['set-cookie'].replace('__Host-kgrv33','local_kgrv33').replace('Secure; ','')
   res.writeHead(out.status,headers);res.end(Buffer.from(await out.arrayBuffer()))
  }catch(err){console.error(err.message);res.writeHead(500);res.end()}
 }).listen(port,port===3000?host:'127.0.0.2',()=>console.log(port===3000?base+' owner file '+file:site+'/kgrv-ai-test/'))
}
