// Private loopback test harness. No Cloudflare bindings or provider network.
import http from 'node:http'
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs'
import {resolve,extname,join,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {fixture} from './database.mjs'
import owner from '../owner.js'
import gateway from '../api.js'
import {randomBytes} from 'node:crypto'
const home=dirname(fileURLToPath(import.meta.url))
const {env}=fixture(true)
const root=mkdtempSync(resolve(home,'../../../cc-fixture-'))
const publicDir=join(root,'kgrv-ai-test')
const host='127.0.0.1',base='http://'+host+':3000',site='http://127.0.0.2:3001'
const password=randomBytes(24).toString('hex')
const file=process.env.CC_KEY_FILE||join(root,'owner.txt')
writeFileSync(file,password,{mode:0o600})
env.SETUP_KEY=password
env.OWNER_KEY=randomBytes(32).toString("hex")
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
    request.headers.set('cookie',(request.headers.get('cookie')||'').replace('local_kgrv33','__Host-kgrv33'))
    out=await owner.fetch(request,env)
   }
   const headers=Object.fromEntries(out.headers)
   // These cookies are only for the loopback HTTP harness.
   if(headers['set-cookie'])headers['set-cookie']=headers['set-cookie'].replace('__Host-kgrv33','local_kgrv33').replace('Secure; ','')
   res.writeHead(out.status,headers);res.end(Buffer.from(await out.arrayBuffer()))
  }catch(err){console.error(err.message);res.writeHead(500);res.end()}
 }).listen(port,port===3000?host:'127.0.0.2',()=>console.log(port===3000?base+' owner file '+file:site+'/kgrv-ai-test/'))
}
