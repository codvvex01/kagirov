import {fixture} from './database.mjs'
import owner from '../owner.js'
import {TOTP} from 'otpauth'
import {newSalt} from '../ui/password.js'
import assert from 'node:assert/strict'
export function harness(){
 const {env,db,migrate}=fixture()
 migrate()
 Object.assign(env,{SETUP_KEY:newSalt(),OWNER_KEY:newSalt()})
 const h={db,env,cookie:'',credentials:{login:'operator',salt:newSalt(),proof:newSalt()}}
 h.raw=async(path,data,extra={})=>{
  const origin='https://owner.invalid'
  const r=await owner.fetch(new Request(origin+path,{method:data?'POST':'GET',headers:{cookie:h.cookie,Origin:origin,'Content-type':'application/json','X-Control':'1',...extra},body:data?JSON.stringify(data):undefined}),env)
  if(r.headers.has('set-cookie'))h.cookie=r.headers.get('set-cookie').split(';')[0]
  return r
 }
 h.call=async(path,data,expected=200)=>{
  const r=await h.raw('/api/'+path,data)
  const d=await r.json()
  assert.equal(r.status,expected,path+' '+d.error)
  return d
 }
 h.totp=(delta=0)=>new TOTP({secret:h.secret}).generate({timestamp:Date.now()+delta*30000})
 return h
}
export async function setup(h){
 const q=await h.call('setup',{...h.credentials,key:h.env.SETUP_KEY})
 h.secret=q.secret
 const r=await h.raw('/api/factor',{code:h.totp()})
 const data=await r.json()
 assert.equal(r.status,200,data.error)
 h.codes=data.codes
 return r
}
