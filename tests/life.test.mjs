import test from 'node:test'
import assert from 'node:assert/strict'
import {hours,exception,eventsFor,defaultTask,validLife} from '../schedule.js?v=kgrv-33-dev-e5aa9b8d02353ec5'
import {stamped} from '../daily.js?v=kgrv-33-dev-e5aa9b8d02353ec5'
test('Сон через полночь, разные смещения и пустая запись',()=>{
 assert.equal(hours('2026-03-01T22:30','2026-03-02T06:30'),8)
 assert.equal(hours('2026-03-01T22:30+01:00','2026-03-02T06:30+02:00'),7)
 assert.throws(()=>hours('2026-03-01T22:30','2026-03-01T06:30'))
 assert.equal(hours('',''),null)
})
test('Перенос только одного экземпляра, независимые отметки и отсутствие дубликатов',()=>{
 const d='2026-03-02',next='2026-03-03'
 const task=stamped('task',{...defaultTask(d),name:'Тест',repeat:'week',days:[1]})
 assert.ok(validLife(task))
 const current=eventsFor(d,[task])[0]
 const moved=exception(current,{moved:next,status:1})
 assert.equal(eventsFor(d,[moved]).length,0)
 assert.equal(eventsFor(next,[moved]).length,1)
 assert.equal(eventsFor('2026-03-09',[moved])[0].status,0)
 assert.equal(eventsFor(next,[exception(eventsFor(next,[moved])[0],{deleted:true})]).length,0)
})
