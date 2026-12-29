import test from 'node:test'
import assert from 'node:assert/strict'
import {mergeAccess,forModel,readable,writable} from '../ai/access.js'
import {requested,constraints} from '../ai/intent.js'
import {receiveAgent,prepare,instructions,documentJSON} from '../ai/agent.js'
import {workoutRequest} from '../ai/workout.js'
import {readReply} from '../ai/api.js'
import {category,decode,prepare as memory} from '../ai/memory-tool.js'
import {programRevision,state} from '../core.js?v=kgrv-33-dev-e5aa9b8d02353ec5'
import {models} from '../ai/models.js'
const q='Создай привычку “Чтение” на каждый день в 20:00, добавь задачу “Купить продукты” на завтра в 17:00 и запиши 200 мл воды за сегодня в 09:20. Существующие данные не изменяй'
const base='2026-03-19'
const prefs={taskWrite:true,foodWrite:true,changes:true,sleepWrite:true,careWrite:true,calendarWrite:true}
const steps=[
 {op:'habit',name:'Чтение',date:base,time:'20:00',repeat:'daily'},
 {op:'task',name:'Купить продукты',date:'2026-03-20',time:'17:00',repeat:'once'},
 {op:'water',ml:200,date:base,time:'09:20'}
]
function build(text=q,p=prefs){
 const question={content:text}
 const {system,scope}=workoutRequest(p,question,[],text,5100,true)
 const job={params:constraints(text,base),task:{base}}
 const prompt=instructions(scope,p,question,job)
 return {scope,system:system+prompt}
}
test('Android example has three required steps, independent dates, no contradictory workout format',()=>{
 const {scope,system}=build()
 assert.deepEqual(requested(q),['habit','task','water'])
 assert.deepEqual(scope.agent.params.water,{ml:200,date:base,time:'09:20'})
 assert.equal(scope.agent.params.task.date,'2026-03-20')
 assert.deepEqual(scope.agent.required,['habit','task','water'])
 assert.doesNotMatch(system,/Команды сейчас недоступны|блок Markdown|кавычек с меткой/)
 const before=JSON.stringify(state)
 const ok=receiveAgent(scope,JSON.stringify({version:1,reason:'План',steps}),'claude',prefs)
 assert.deepEqual(ok.proposal.steps,steps)
 assert.equal(JSON.stringify(state),before)
})
test('Complete JSON, fences, provider aliases, nested args and defaults normalize to one validated plan',()=>{
 const {scope}=build()
 const doc=JSON.stringify({version:'1',actions:[
  {type:'create_habit',params:{date:base,title:'Чтение'}},
  {action:'create_task',args:{date:'tomorrow',title:'Купить продукты'}},
  {op:'add_water',date:'today',time:'9:20',amountMl:200}]})
 const fence=String.fromCharCode(96).repeat(3)
 for(const label of ['JSON','json','kgrv','','application/json']){
  const r=receiveAgent(scope,fence+label+'\r\n'+doc+'\n'+fence,'claude',prefs)
  assert.deepEqual(r.proposal?.steps,steps,r.message)
 }
 for(const s of ['Ответ '+doc,doc+doc,'{"__proto__":{}}',fence+'js\n'+doc+'\n'+fence])assert.throws(()=>documentJSON(s))
})
test('Deny mismatches, missing steps, oversized water, unknown tools and revoked permissions',()=>{
 const {scope}=build()
 const result=parts=>receiveAgent(scope,JSON.stringify({steps:parts}),'claude',prefs)
 assert.equal(result(steps.slice(0,2)).code,'incomplete')
 assert.equal(result([...steps.slice(0,2),{...steps[2],ml:500}]).code,'conflict')
 assert.equal(result([...steps,{op:'program'}]).code,'unsupported')
 assert.equal(result([...steps,{op:'execute'}]).code,'unsupported')
 assert.equal(result([...steps,{op:'task',time:'21:10'}]).code,'missing')
 assert.equal(build(q,{taskWrite:true}).scope.blocked.code,'permission')
 assert.equal(build('Удали историю тренировок').scope.blocked.code,'unsupported')
 assert.throws(()=>prepare(prefs,scope.agent,[...steps.slice(0,2),{...steps[2],ml:10001}]))
 assert.throws(()=>prepare({...prefs,foodWrite:false},scope.agent,steps,true))
 assert.equal(receiveAgent({...scope,rev:programRevision()+1},'{}','claude',prefs).code,'conflict')
})
test('Batch covers health, sleep, nutrition, care, calendar and water with day uniqueness',()=>{
 const health={op:'health',date:base,start:'2026-03-18T23:00',end:base+'T07:00',quality:4,mood:3}
 const full=[...steps,health,{...steps[1],op:'care',name:'Уход'},{...steps[1],op:'calendar',name:'Кино'},
 {op:'meal',name:'Обед',grams:250,kcal:320,proteinG:25,carbsG:30,fatG:11,time:'13:10',date:base}]
 const s={allowed:full.map(x=>x.op),events:{}}
 assert.equal(prepare(prefs,s,full,true)[3].row.hours,8)
 assert.throws(()=>prepare(prefs,s,[health,health]))
 assert.throws(()=>prepare(prefs,s,[{...health,mood:10}]))
 assert.throws(()=>prepare(prefs,s,[{...health,end:'2026-03-18T07:00'}]))
})
test('Every registered model gets a single command protocol, no implicit activation',()=>{
 const {system,scope}=build('Создай отдельную тренировочную программу. Основную оставь активной')
 assert.doesNotMatch(system,/блок Markdown|Команды сейчас недоступны/)
 const cmd={target:'new',ops:[{op:'create',name:'Сила',days:[{name:'Верх',weekday:1,exercises:[{name:'Жим лёжа',sets:3,reps:8,rest:90}]}]}]}
 const ids=Object.values(models).flat()
 assert.equal(ids.length,17)
 for(const [model] of ids){
  const key=model.startsWith('gpt')?'chatgpt':'claude'
  const r=receiveAgent({...scope,model},JSON.stringify(cmd),key,prefs)
  assert.equal(r.proposal?.model,model,r.message)
  assert.equal(r.proposal.steps[0].command.target,'new')
 }
 cmd.ops.push({op:'activate'})
 assert.equal(receiveAgent(scope,JSON.stringify(cmd),'claude',prefs).code,'conflict')
})
test('SSE detects length, truncation, incomplete frames and mismatched models',async()=>{
 const stream=data=>new Response(data,{headers:{'content-type':'text/event-stream'}})
 const frame=c=>'data: '+JSON.stringify({model:'m',choices:[c]})+'\r\n\r\n'
 const part=frame({delta:{content:'{"steps":'}})
 for(const data of [part,part+'data: {',part+frame({finish_reason:'length'}),part+frame({finish_reason:'max_tokens'})])
  await assert.rejects(readReply(stream(data),'m',()=>{}),e=>e.code==='truncated')
 await assert.rejects(readReply(stream(part),'other',()=>{}),e=>e.status===409)
 let output=''
 await readReply(stream(part+frame({delta:{content:[{type:'text',text:'[]}' }]},finish_reason:'stop'})+'data: [DONE]\n\n'),'m',x=>output+=x)
 assert.equal(output,'{"steps":[]}')
})
test('Only common grants survive migration. Per-model limits can only narrow them',()=>{
 const a={training:true,foodRead:true,taskWrite:true,changes:true,policy:{food:{send:false}}}
 const b={foodRead:true,changes:true}
 const p=mergeAccess(a,b)
 assert.ok(p.reviewRights.includes('training'))
 assert.ok(!p.training&&!p.taskWrite&&!readable(p,'food'))
 assert.ok(writable(p,'training'))
 p.denied={one:['training','memory']}
 assert.ok(!writable(forModel(p,'one'),'training'))
 assert.ok(forModel(p,'one').noMemory)
 assert.ok(writable(forModel(p,'two'),'training'))
 assert.equal(mergeAccess(a,{}).foodRead,false)
})
test('Memory checks the object and ignores a wrong exercise category from the API',()=>{
 for(const [q,expected] of [
  ['Не люблю овсянку','food'],['Люблю приседания','likes'],['Не люблю жим лёжа','avoid'],
  ['Моя цель — увеличить жим','goals'],['Встаю в 7 утра','routine'],['Дома есть гантели','equipment'],
  ['Всегда учитывай выходные','instructions'],['Я предпочитаю тишину','preferences'],['пока не знаю','facts']
 ])assert.equal(category(q,'avoid'),expected,q)
 const m=memory('Запомни, что я не люблю овсянку и люблю приседания и встаю в семь',{enabled:true})
 assert.deepEqual(decode(m,JSON.stringify({v:1,op:'save',items:m.items.map((_,index)=>({index,category:'avoid'}))})).map(x=>x.category),['food','likes','routine'])
})
