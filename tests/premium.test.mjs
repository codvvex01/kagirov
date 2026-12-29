import test from 'node:test'
import assert from 'node:assert/strict'
import * as rights from '../entitlement.js?v=kgrv-33-dev-e5aa9b8d02353ec5'
import {describe,allows,taskType,plan} from '../entitlement.js?v=kgrv-33-dev-e5aa9b8d02353ec5'
import {prepare} from '../ai/memory-tool.js?v=kgrv-33-dev-e5aa9b8d02353ec5'
import {presets} from '../themes.js?v=kgrv-33-dev-e5aa9b8d02353ec5'
const receipt={active:true,start:50,end:200}
test('Cached subscription survives offline and verification error only until the actual deadline',()=>{
 for(const phase of ['checking','error','']){
  for(const online of [true,false]){
   const live=describe(receipt,phase,150,online)
   assert.equal(live.remaining,50)
   assert.equal(live.paid,true)
   assert.equal(live.phase,online?phase||'active':'offline')
   assert.equal(describe(receipt,phase,200,online).paid,false)
  }
 }
})
test('No manufactured date, no local extension, server revocation wins',()=>{
 assert.equal(describe(null,'',100,true).phase,'free')
 assert.equal(describe({active:false,end:200},'',100,true).phase,'expired')
 assert.equal(describe({active:true,end:null},'',500,true).paid,true)
 for(const end of [NaN,undefined,'200',-5,Infinity])assert.equal(describe({active:true,end},'',100,true).paid,false)
 assert.equal(describe({active:true,end:200},'',100,true).start,undefined)
})
test('No preview adapter in production',()=>{
 assert.equal('trial' in rights,false)
 assert.equal('simulate' in rights,false)
 assert.equal(plan().paid,false)
})
test('Free program and media boundaries',()=>{
 assert.ok(allows('program',0)&&allows('edit',true))
 assert.ok(!allows('program',1)&&!allows('edit',false))
 for(const n of [0,1,9])assert.ok(allows('photo',n))
 for(const n of [-1,0.5,10,11,100,'2'])assert.ok(!allows('photo',n))
})
test('Free includes only Original, AMOLED and Light in the ten presets',()=>{
 assert.equal(Object.keys(presets).length,10)
 assert.deepEqual(Object.keys(presets).filter(k=>allows('themes',k)),['Original','AMOLED','Light'])
})
test('Task entitlement excludes goals and care. Unknown paid features cannot be granted by default',()=>{
 assert.deepEqual(['Привычка','Задача','Цель','Уход'].map(taskType),[true,true,false,false])
 for(const name of ['ai','tasks','recipes','vision','analytics','sounds','unknown','constructor'])assert.equal(allows(name),false)
})
test('Memory command is not a user fact, explicit durable instruction survives',()=>{
 const b={enabled:true,entries:[],disabled:[],rev:1}
 assert.ok(!prepare('Сохрани это в долговременной памяти',b,false)?.items)
 const q='Запомни, что я не люблю овсянку. Сохрани это в долговременной памяти. Всегда отвечай кратко.'
 const parts=prepare(q,b,false).items
 assert.deepEqual(parts.map(({start,length})=>q.slice(start,start+length)),['я не люблю овсянку','Всегда отвечай кратко'])
})
