import test from 'node:test'
import assert from 'node:assert/strict'
import {serverError,readReply} from '../ai/api.js'
import {sections,overrides,fields,presets,readTheme,resolve,validLook,defaultLook} from '../themes.js'

test('all seven primary scopes and 46 controls round-trip across ten presets',()=>{
 assert.deepEqual(Object.keys(sections),['global','home','sport','nutrition','life','profile','intelligence'])
 assert.equal(Object.keys(fields).length,46)
 for(const preset of Object.values(presets)){
  const theme=structuredClone(preset)
  for(const key of Object.keys(sections).slice(1)){
   const values=theme.sections[key]={}
   for(const [k,[,v]] of Object.entries(fields))values[k]=typeof v==='string'?'#078932':36
   const loaded=readTheme(JSON.stringify({version:1,format:'kgrv-theme',theme,name:'Тема'}))
   for(const [k,v] of Object.entries(values))assert.equal(resolve(loaded.theme,key)[k],v)
  }
  assert.deepEqual(resolve(theme,'global'),resolve(preset,'global'))
 }
})
test('legacy colours merge without mutation and reset inherits without resurrecting overrides',()=>{
 const theme={colors:{accent:'#102030'},sections:{chatgpt:{accent:'#ff0000',text:'#aabbcc',dock:0},claude:{accent:'#0000ff',chat:'#111111'}}}
 const saved=structuredClone(theme)
 const look={...defaultLook(),current:theme,themes:[{name:'Моя',theme}]}
 assert(validLook(look))
 const v=resolve(theme,'intelligence')
 assert.deepEqual([v.accent,v.chat,v.text,v.dock],['#0000ff','#111111','#aabbcc',0])
 assert.deepEqual(theme,saved)
 theme.sections.intelligence=overrides(theme,'intelligence')
 delete theme.sections.intelligence.accent
 const copy=readTheme(JSON.stringify({version:1,format:'kgrv-theme',name:'Моя',theme})).theme
 assert.equal(resolve(copy,'intelligence').accent,'#102030')
 for(const k of ['chatgpt','claude'])assert.deepEqual(copy.sections[k],saved.sections[k])
})
test('old training theme survives and nutrition and life stop borrowing unrelated colours',()=>{
 const t={colors:{accent:'#101010'},sections:{training:{accent:'#202020'},home:{accent:'#303030'},diary:{accent:'#404040'}}}
 for(const [k,v] of Object.entries({sport:'#202020',progress:'#202020',life:'#101010',nutrition:'#101010',diary:'#404040'}))assert.equal(resolve(t,k).accent,v)
 t.sections.sport={}
 assert.equal(resolve(t,'sport').accent,'#101010')
})
test('429 source and operation are separate and raw error messages stay private',async()=>{
 for(const [path,error,reason] of [['models','rate_limited',/Проверка моделей.*защита/],['activate','rate_limited',/попыток активации/],['chat/completions','quota_exceeded',/Генерация.*kgrv/],['models','upstream_rate',/Проверка моделей.*Поставщик/],['chat/completions','upstream_rate',/Генерация.*Поставщик/]]){
  const e=await serverError(Response.json({error,message:'PRIVATE'},{status:429}),path)
  assert.equal(e.status,429)
  assert.match(e.message,reason)
  assert.doesNotMatch(e.message,/PRIVATE/)
 }
})
test('proxy HTML, unknown and oversized responses do not falsely attribute a 429',async()=>{
 for(const raw of ['<html>PRIVATE</html>',JSON.stringify({error:'PRIVATE'}),' '.repeat(8300)+'{"error":"quota_exceeded"}']){
  const e=await serverError(new Response(raw,{status:429}),'chat/completions')
  assert.match(e.message,/не указал источник/)
  assert.doesNotMatch(e.message,/PRIVATE|kgrv/)
 }
})
test('midstream provider rejection does not complete the message',async()=>{
 const r=new Response('data: {"error":{"code":"rate_limit_exceeded"}}\n\ndata: [DONE]\n\n',{headers:{'content-type':'text/event-stream'}})
 await assert.rejects(readReply(r,'model',()=>assert.fail()),e=>e.status===429&&e.message.includes('Поставщик'))
})
