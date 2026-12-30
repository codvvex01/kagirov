import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync as file} from 'node:fs'
import {createHash} from 'node:crypto'
import {createLibrary} from '../library/search.js?v=kgrv-33-23d6f9f5b18fcd07'
import {identity,comparable} from '../library/identity.js?v=kgrv-33-23d6f9f5b18fcd07'
import {replacement} from '../library/view.js?v=kgrv-33-23d6f9f5b18fcd07'
import {catalog,modes,seed,description} from '../catalog.js?v=kgrv-33-23d6f9f5b18fcd07'
import {validProgram} from '../editor.js?v=kgrv-33-23d6f9f5b18fcd07'
import {planChange} from '../ai/commands.js?v=kgrv-33-23d6f9f5b18fcd07'
import {fresh} from '../core.js?v=kgrv-33-23d6f9f5b18fcd07'
import {volume} from '../stats.js?v=kgrv-33-23d6f9f5b18fcd07'
const read=f=>JSON.parse(file('library/'+f+'.json'))
const data=read('index'),lib=createLibrary(data,read('technique')),manifest=read('manifest')
const first=q=>lib.searchExercises(q)[0]
test('Versioned index, labels, modes and technique references',()=>{
 assert.equal(data.schema,1)
 assert.equal(lib.rows.length,manifest.count)
 assert.equal(new Set(lib.rows.map(x=>x.id)).size,lib.rows.length)
 for(const x of lib.rows){
  assert.match(x.name,/[а-яё]|Squat/i)
  assert.ok(x.en&&x.motion&&x.primary.length&&x.tools.length&&modes[x.mode])
  for(const key of x.tools)assert.ok(lib.gear[key])
  for(const key of [...x.primary,...x.secondary])assert.ok(lib.mus[key])
  assert.equal(lib.getExerciseById(x.id),x)
 }
})
test('All licensed frames and all three renditions match verified checksums',()=>{
 const {frames,credit}=read('media'),seen=new Set()
 assert.equal(credit.license,'CC0 1.0')
 for(const x of lib.rows.filter(x=>x.media))for(const [i,f] of frames[x.media].entries()){
  assert.ok(!seen.has(f.sha256));seen.add(f.sha256)
  for(const k of i?['standard','full']:['thumb','standard','full']){
   const [path,bytes,hash]=f[k]
   assert.match(path,/^[0-9a-f]{20}-(208|640|1080)\.webp$/)
   const buf=file('library/media/'+path)
   assert.equal(buf.length,bytes)
   assert.equal(buf.subarray(8,12).toString(),'WEBP')
   assert.equal(createHash('sha256').update(buf).digest('hex'),hash)
   assert.deepEqual(manifest.media[path],[bytes,hash])
  }
 }
 assert.equal(seen.size,manifest.frames)
})
test('Russian, English, aliases, transliteration, typos and morphology',()=>{
 for(const q of ['Жим лёжа','Жим лежа','Bench press','Бенч пресс','Жим штанги','zhim lezha','жим штангм лежа'])assert.equal(first(q)?.name,'Жим штанги лёжа',q)
 for(const q of ['Верх груди','Средняя дельта','Тяга блока','Молотки','Hammer curl','V-Squat','Супер присед','Пронация','Армрестлинг','Предплечья','Упражнения с гирей','жим гантлей'])assert.ok(first(q),q)
 assert.equal(first('Hammer curl'),first('Молотки'))
 assert.equal(first('Предплечья').group,'Предплечья')
 assert.equal(first('Упражнения с гирей').equipment,'Гиря')
 assert.equal(first('xyznonexistent'),undefined)
})
test('Category + muscle + equipment queries and alternatives',()=>{
 const bench=first('bench press'),other=lib.getExerciseAlternatives(bench)
 assert.ok(other.includes(first('Жим гантелей лёжа')))
 assert.ok(other.includes(first('Жим лёжа в Смите')))
 assert.ok(!other.includes(bench))
 assert.ok(lib.getExercisesByMuscle('pecs').includes(bench))
 assert.ok(lib.getExercisesByEquipment('bb').includes(bench))
 const results=lib.searchExercises('жим',x=>x.equipment==='Гантели'&&x.group==='Грудь')
 assert.ok(results.length>3&&results.every(x=>x.equipment==='Гантели'&&x.group==='Грудь'))
})
test('Legacy resolution is unambiguous and read-only; variants and unknown IDs stay distinct',()=>{
 const p=seed(),snapshot=structuredClone(p)
 for(let i=0;i<2;i++)for(const d of p.days)for(const e of d.exercises){
  if(e.name.includes('или лёжа'))assert.equal(lib.resolve(e),undefined)
  else assert.ok(lib.resolve(e),e.name)
 }
 assert.deepEqual(snapshot,p)
 assert.equal(catalog.filter(x=>identity(x)).length,catalog.length-1)
 const ex=p.days[0].exercises[0]
 assert.equal(comparable(ex),comparable({...ex,libraryId:first('bench press').id}))
 assert.notEqual(comparable(ex),comparable({...ex,libraryId:first('Жим лёжа в Смите').id}))
 ex.libraryId='future-1'
 assert.equal(lib.resolve(ex),undefined)
 assert.ok(validProgram(JSON.parse(JSON.stringify(p))))
 ex.libraryId='../test'
 assert.equal(validProgram(p),false)
})
test('Swap copies prescription only; incompatible dimensions, times and records stay separate',()=>{
 const old=seed().days[0].exercises[0];old.sets[0].weight=67
 const x=replacement(first('Жим гантелей лёжа'),old,true)
 assert.equal(x.sets.length,old.sets.length)
 assert.equal(x.sets[0].rest,old.sets[0].rest)
 assert.equal(x.sets[0].weight,null)
 assert.notEqual(x.sets[0].id,old.sets[0].id)
 const hold=replacement(first('Удержание гантелей'),old,true)
 assert.equal(hold.sets[0].reps,30)
 Object.assign(hold.sets[0],{done:true,weight:18})
 assert.equal(volume([hold]),0)
 assert.match(description(hold,hold.sets[0]),/сек/)
 assert.equal(old.sets[0].weight,67)
})
test('Custom collision, local history, exclusion of warmups and separate units',()=>{
 const e=seed().days[0].exercises[0],x=first('Жим лёжа')
 const local=createLibrary(data,read('technique'),[{...e,id:'mytest'}])
 assert.equal(local.getCustomExercises().length,1)
 assert.notEqual(local.getCustomExercises()[0].id,x.id)
 assert.equal(local.resolve({...e,libraryId:'local-mytest'}).local,'mytest')
 const h={date:'2026-01-03',exercises:[e]}
 e.sets[0].done=e.sets[1].done=e.sets[1].warmup=true
 assert.equal(lib.getUserExerciseHistory(x,[h])[0].sets.length,1)
 assert.equal(lib.getUserExerciseHistory(first('Жим лёжа в Смите'),[h]).length,0)
})
test('Exact catalog name inside proposal; no side effects or model-supplied identifiers',()=>{
 const state=fresh(),snapshot=structuredClone(state)
 const e={name:'Молотки',sets:2,reps:9,rest:75}
 const command={target:'new',ops:[{op:'create',name:'Тест',days:[{name:'День',weekday:2,exercises:[e]}]}]}
 const result=planChange(command,'',state,[])
 assert.ok(JSON.stringify(result).includes(first('Молотки').id))
 assert.deepEqual(state,snapshot)
 e.name='Отсутствующее движение'
 assert.throws(()=>planChange(command,'',state,[]),/не найдено/)
 e.name='Молотки'
 e.libraryId='fake'
 assert.throws(()=>planChange(command,'',state,[]))
})
test('Retired ids redirect to the same record; a manual link requires the matching snapshot and id',async()=>{
 const {signature}=await import('../library/identity.js?v=kgrv-33-23d6f9f5b18fcd07')
 for(const [k,v] of Object.entries(data.redirects)){
  assert.equal(identity({libraryId:k}),v)
  assert.equal(lib.getExerciseById(k),lib.getExerciseById(v))
 }
 const e={id:'legacy',name:'Подъём ног в висе или лёжа',mode:'body',equipment:'Собственный вес',muscle:'Корпус'}
 const prefs={links:[{ref:e.id,signature:signature(e),to:first('Подъём ног в висе').id}]}
 assert.equal(identity(e,prefs),prefs.links[0].to)
 assert.equal(identity({...e,id:'different'},prefs),undefined)
 assert.equal(identity({...e,name:'Другой вариант'},prefs),undefined)
})
test('Portable export enriches known records only; second pass retains ids and snapshots',async()=>{
 const {portable}=await import('../editor.js?v=kgrv-33-23d6f9f5b18fcd07')
 const p=seed(),snapshot=structuredClone(p)
 const converted=portable(p)
 assert.equal(converted.days[0].exercises[0].libraryId,first('bench press').id)
 assert.deepEqual(portable(converted),converted)
 assert.deepEqual(p,snapshot)
 assert.ok(validProgram(converted))
})
test('Local assistant selection respects training permission and excludes local photos and notes',async()=>{
 const {suggestions}=await import('../library/assistant.js?v=kgrv-33-23d6f9f5b18fcd07')
 const {state}=await import('../core.js?v=kgrv-33-23d6f9f5b18fcd07')
 const saved=globalThis.fetch
 globalThis.fetch=async input=>new Response(file('library/'+new URL(input).pathname.split('/').pop()))
 try{
  state.custom=[{id:'one',name:'Сгибание уникальное',mode:'body',equipment:'Мяч',muscle:'Бицепс',notes:'private',pics:['secret']}]
  const q='Мои упражнения сгибание уникальное'
  assert.deepEqual(await suggestions(q,{}),[])
  const common=await suggestions(q,{training:true})
  assert.ok(!common.some(x=>x.custom))
  const extra=await suggestions(q,{training:true,library:true})
  assert.ok(extra.length<=6&&extra.some(x=>x.custom))
  assert.doesNotMatch(JSON.stringify(extra),/private|secret/)
 }finally{state.custom=[];globalThis.fetch=saved}
})

test('3.4 exercise identities, names, modes, muscles and equipment survive expansion',()=>{
 const snapshots=data.rows.slice(0,556).map(x=>[x.id,x.name,x.mode,x.group,x.tools])
 assert.equal(createHash('sha256').update(JSON.stringify(snapshots)).digest('hex'),
  'c7f3e4bff6109e6589ac944ae5dd27cd4b3827e6416101eab1a1e0713c6c4161')
 const audit=file('tools/library/review.tsv','utf8').trim().split('\n').slice(1)
 assert.equal(audit.length,448)
 assert.equal(new Set(audit.map(x=>x.split('\t')[0])).size,448)
 assert.equal(audit.filter(x=>x.endsWith('\tдобавлено')).length,313)
 assert.equal(new Set(data.rows.map(x=>x.name.toLowerCase().replaceAll('ё','е'))).size,data.rows.length)
})
test('Every real exercise image has a source, author, allowed license and pinned mirror',()=>{
 const {sources,frames}=read('media'),used=new Set()
 for(const x of data.rows.filter(x=>x.photo)){
  assert.equal(x.media,'ref-'+x.id)
  const slides=frames[x.media],key=slides[0].ref,m=sources[key]
  assert.ok(!used.has(key))
  used.add(key)
  assert.ok(slides.every(s=>s.ref===key))
  assert.equal(m.kind,x.photo)
  assert.ok(['photo','still'].includes(x.photo))
  assert.ok(m.author&&m.title)
  assert.match(m.license,/^(CC[- ]BY([- ]SA)?[- ][234]\.[05]|public domain( \(US\))?)$/i)
  assert.match(m.licenseUrl,/^https:/)
  assert.match(m.mirror,/\/blob\/[0-9a-f]{40}\//)
  assert.match(m.source,/^https:/)
  assert.match(m.sourceDigest,/^[a-f0-9]{64}$/)
  if(slides.length>1){
   assert.equal(slides[0].phase,'start')
   assert.equal(slides.at(-1).phase,'end')
  }
 }
 assert.equal(used.size,Object.keys(sources).length)
 assert.equal(data.rows.filter(x=>x.photo==='photo').length,manifest.photos)
 assert.equal(data.rows.filter(x=>x.photo==='still').length,manifest.stills)
 assert.equal(data.rows.filter(x=>x.media&&!x.photo).length,manifest.illustrated)
})
test('Bench press variants carry distinct equipment cues and no substitution by family',()=>{
 const [barbell,dumbbell,smith]=[0,1,14].map(i=>lib.rows[i])
 assert.match(barbell.cue,/гриф/)
 assert.match(dumbbell.cue,/гантел/)
 assert.match(smith.cue,/стопор/)
 assert.notEqual(dumbbell.media,barbell.media)
 assert.ok(!smith.photo)
})
test('The offline manifest covers originals, stills and retained fallback files',()=>{
 const wanted=new Set()
 for(const slides of Object.values(read('media').frames))for(const slide of slides)
  for(const [name] of [slide.thumb,slide.standard,slide.full].filter(Boolean))wanted.add(name)
 assert.deepEqual(new Set(Object.keys(manifest.media)),wanted)
})
