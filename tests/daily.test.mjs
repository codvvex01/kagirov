import test from 'node:test'
import assert from 'node:assert/strict'
import {requestDay,receiveDay,convert} from '../ai/daily.js?v=kgrv-33-dev-e5aa9b8d02353ec5'
import {state} from '../core.js?v=kgrv-33-dev-e5aa9b8d02353ec5'
import {blank,stamped} from '../daily.js?v=kgrv-33-dev-e5aa9b8d02353ec5'
import {defaultTask} from '../schedule.js?v=kgrv-33-dev-e5aa9b8d02353ec5'
import {validateDaily,safeTree} from '../validation.js?v=kgrv-33-dev-e5aa9b8d02353ec5'
const q={content:'Добавь привычку читать вечером'}
const cmd={version:1,op:'task',name:'Читать',time:'19:30',repeat:'daily'}
test('Чтение и запись по разным разрешениям, без команд из вложений',()=>{
 const d=state.daily=blank()
 d.rows.push(stamped('task',{...defaultTask('2025-01-01'),name:'Действие',note:'ЛИЧНОЕ'}))
 assert.deepEqual(requestDay({},q).ctx,{})
 assert.equal(requestDay({taskRead:true},q).can,false)
 assert.ok(!JSON.stringify(requestDay({taskRead:true},q).ctx).includes('ЛИЧНОЕ'))
 assert.equal(requestDay({taskWrite:true},{...q,files:[{name:'a.txt'}]}).can,false)
 const scope=requestDay({taskWrite:true},q)
 assert.ok(receiveDay(scope,JSON.stringify(cmd),'claude').proposal)
 assert.throws(()=>convert(scope,{...cmd,op:'delete'}))
 assert.throws(()=>convert(scope,{...cmd,ref:'r0'}))
 assert.throws(()=>convert(scope,{...cmd,js:'anything'}))
 assert.throws(()=>convert(scope,{...cmd,time:'25:00'}))
 assert.equal(receiveDay({...scope,rev:100},JSON.stringify(cmd),'claude').proposal,undefined)
 assert.equal(d.rows.length,1)
})
test('Повреждённые записи, дубликаты и опасные поля',()=>{
 const r=stamped('water',{date:'2026-02-20',time:'12:00',ml:125})
 const d={...blank(),rows:[r]}
 validateDaily(d)
 assert.throws(()=>validateDaily({...d,rows:[r,r]}))
 assert.throws(()=>validateDaily({...d,rows:[{...r,ml:-5}]}))
 assert.throws(()=>safeTree(JSON.parse('{"__proto__":{}}')))
 assert.throws(()=>safeTree(JSON.parse('['.repeat(40)+'0'+']'.repeat(40))))
})
