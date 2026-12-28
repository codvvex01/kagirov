import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

// Both modules imported from each staged directory with exactly its PWA pin.
for(const folder of process.argv.slice(2)){
 const file=name=>pathToFileURL(resolve(folder,name))
 const build=readFileSync(file('sw.js'),'utf8').split("'")[1]
 const load=name=>import(file('ai/'+name+'.js').href+'?v='+build)
 const {retrieve,pickMemory}=await load('memory'),{prepare}=await load('agent')
 const entries=Array.from({length:5000},(_,i)=>({category:i%2?'food':'training',text:'Заметка '+i+': '+(i%2?'Я не люблю овсянку':'Я предпочитаю силовые тренировки'),priority:2,updated:Date.now()-i}))
 const steps=Array.from({length:10},(_,i)=>({op:'habit',name:'Действие '+i,date:'2026-03-19',time:'19:30',repeat:'daily'}))
 const sample=(run,n)=>{
  run()
  const t=[]
  for(let i=0;i<n;i++){
   const start=performance.now()
   run()
   t.push(performance.now()-start)
  }
  t.sort((a,b)=>a-b)
  return [.5,.95,.99].map(q=>+t[Math.ceil(q*n)-1].toFixed(2))
 }
 const memory=sample(()=>assert.equal(retrieve({entries,enabled:true,disabled:[]},{},'Тренировка',()=>true).length,6),24)
 const plan=sample(()=>assert.equal(prepare({taskWrite:true},{allowed:['habit'],events:{}},steps,true).length,10),200)
 const slices=[],totals=[]
 for(let i=0;i<8;i++){
  const start=performance.now()
  let prev=start
  const tick=()=>{const t=performance.now();slices.push(t-prev);prev=t}
  const timer=setInterval(tick,1)
  try{
   const data=await (pickMemory||retrieve)({entries,enabled:true,disabled:[]},{},'Тренировка',()=>true)
   assert.equal(data.length,6)
   tick()
   totals.push(performance.now()-start)
  }finally{clearInterval(timer)}
 }
 const stats=values=>[.5,.95,.99].map(q=>+values.sort((a,b)=>a-b)[Math.ceil(q*values.length)-1].toFixed(2))
 console.log(JSON.stringify({build,memory,plan,elapsed:stats(totals),eventLoopGaps:stats(slices)}))
}
