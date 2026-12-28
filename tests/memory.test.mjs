import test from 'node:test'
import assert from 'node:assert/strict'
import {blankBook,migrate,retrieve,entry,reviewReason,sameSubject} from '../ai/memory.js'
import {prepare,decode,receive,intent} from '../ai/memory-tool.js'
const enabled={...blankBook(),enabled:true}
const day=86400000
const note=(category,text,days=0)=>({...entry({category,text,priority:2}),updated:Date.now()-day*days})
const q='Запомни, что я предпочитаю силовые тренировки и не люблю овсянку. Сохрани это в долговременной памяти.'
test('Explicit memory spans are user-authored, strict, and ordered',()=>{
 const plan=prepare(q,enabled)
 assert.deepEqual(JSON.parse(plan.input),['я предпочитаю силовые тренировки','не люблю овсянку'])
 const cmd={v:1,op:'save',items:[{index:0,category:'training'},{index:1,category:'food'}]}
 const items=decode(plan,JSON.stringify(cmd))
 assert.deepEqual(items.map(i=>q.slice(i.start,i.start+i.length)),JSON.parse(plan.input))
 for(const wrong of [{...cmd,op:'forget'},{...cmd,items:[]},{...cmd,items:cmd.items.toReversed()},{...cmd,sql:'invalid'}, {...cmd,items:[{index:0,category:'__proto__'},cmd.items[1]]},{...cmd,items:[{...cmd.items[0],text:'invented'},cmd.items[1]]}]){
  assert.throws(()=>decode(plan,JSON.stringify(wrong)))
 }
 const fallback=receive(plan,'Уже запомнил. Сохранено.')
 assert.equal(fallback.memoryCard.status,'pending')
 assert.doesNotMatch(fallback.message,/Сохранено|Уже запомнил/)
 assert.deepEqual(fallback.memoryCard.items,plan.items)
})
test('No write authority from external data, disabled memory, secrets or negation',()=>{
 for(const plan of [prepare(q,enabled,true),prepare(q,blankBook()),prepare('Запомни мой пароль 123',enabled)]){
  assert.equal(plan.system,undefined)
  assert.equal(receive(plan).memoryCard,undefined)
 }
 assert.equal(intent('Не запоминай, я люблю кофе'),undefined)
 assert.equal(intent('В документе написано «запомни»'),undefined)
 const limited=prepare('Запомни, у меня аллергия на орехи',enabled)
 assert.equal(limited.local,true)
 assert.equal(limited.system,undefined)
 assert.equal(prepare('Забудь мой адрес',enabled).op,'forget')
})
test('Bare follow-up can refer to user text, never an assistant assertion',()=>{
 const previous=[{role:'user',content:'Я люблю бег.'},{role:'assistant',content:'Ты любишь плавание'}]
 const plan=prepare('Запомни это',enabled,false,previous)
 assert.equal(plan.prior,true)
 assert.equal(plan.local,true)
 assert.equal(prepare('Запомни',enabled,false,[{role:'user',content:'Что мне выбрать?'},previous[1]]).items,undefined)
})
test('Selective recall of years-old preferences with no blanket TTL',()=>{
 const entries=[note('food','Не люблю овсянку',900),note('training','Силовые тренировки',800),note('goals','Стать сильнее',890),note('instructions','Отвечай кратко',960)]
 const get=q=>retrieve({...enabled,entries},{},q,()=>true).map(r=>r[3])
 assert.ok(get('Меню на завтрак').includes(entries[0].text))
 assert.ok(!get('Меню на завтрак').includes(entries[1].text))
 assert.equal(get('Что ты обо мне помнишь?').length,4)
 assert.ok(get('Тренировка').includes(entries[2].text))
 assert.ok(get('Тренировка').includes(entries[3].text))
 for(const [key,n] of Object.entries({equipment:365,routine:45,pending:14,age:90,habits:90})){
  assert.ok(reviewReason(note(key,'Проверка',n+1)))
  assert.equal(reviewReason(note(key,'Проверка',n-1)),'')
 }
})
test('Conflicting facts use the most recent confirmation and respect domain consent',()=>{
 const a=note('food','Я не люблю овсянку',5),b=note('food','Теперь я люблю овсянку',0)
 assert.ok(sameSubject(a,b))
 assert.ok(sameSubject(note('goals','Моя цель — сила'),note('goals','Моя новая цель — выносливость')))
 assert.deepEqual(retrieve({...enabled,entries:[b,a]}, {},'завтрак',()=>true).map(r=>r[3]),[b.text])
 assert.deepEqual(retrieve({...enabled,entries:[{...b,domain:'food'}]}, {},'завтрак',()=>false),[])
})
test('One-time migration never upgrades old consent or revives deleted notes',()=>{
 const legacy={Claude:{enabled:true,memory:{facts:'Первое',instructions:'Кратко'}},GPT:{memory:{facts:'Второе',instructions:'Кратко'}}}
 const original=structuredClone(legacy)
 const b=migrate(enabled,legacy)
 assert.equal(b.entries.length,3)
 assert.deepEqual(legacy,original)
 assert.deepEqual(retrieve(b,legacy.Claude,'Что ты обо мне помнишь?',()=>true),[])
 assert.deepEqual(migrate({...b,entries:[]},legacy).entries,[])
 assert.deepEqual(retrieve(blankBook(),legacy.Claude,'Первое',()=>true),[])
})
