import test from 'node:test'
import assert from 'node:assert/strict'
import {portion,recipe,estimation,totals} from '../nutrition.js?v=kgrv-33-dev-e5aa9b8d02353ec5'
const label={name:'Молоко',unit:'мл',basis:'На 100',energy:'кДж',amount:'125,5',count:2,kcal:418.4,proteinG:4,fatG:'3,5',carbsG:7}
test('Десятичная запятая, кДж, порции и отсутствие промежуточного округления',()=>{
 const p=portion(label)
 assert.ok(Math.abs(p.kcal-251)<1e-8)
 assert.equal(p.fatG,3.5*2.51)
 for(const x of ['','-1','1e9','NaN','Infinity'])assert.throws(()=>portion({...label,amount:x}))
 assert.throws(()=>portion({...label,unit:'литр'}))
})
test('Рецепт масштабируется по выходу, день суммирует исходные записи',()=>{
 const p=portion({...label,unit:'г',amount:100,count:1})
 const x=recipe([p,p],120,60)
 assert.equal(totals([p,x]).proteinG,8)
})
test('Строгий ответ о еде, пустой, повреждённый или с инструкциями отклоняется',()=>{
 const item={name:'Рис',estimatedGrams:null,kcal:null,proteinG:1.5,fatG:1,carbsG:12}
 const pack={schemaVersion:1,dishName:'Рис',items:[item]}
 assert.deepEqual(estimation('```json\n'+JSON.stringify(pack)+'\n```').items,[item])
 for(const obj of [{}, {...pack,items:[]},{...pack,items:[{...item,kcal:-1}]},{...pack,ops:[]},{...pack,items:[{...item,name:''}]}])assert.throws(()=>estimation(JSON.stringify(obj)))
 assert.throws(()=>estimation('{"x"'))
})
