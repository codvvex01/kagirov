import {labels,energy,page,type View} from './domain'
export function mount(host:HTMLElement):View{
 host.innerHTML=`<section class="stack"><h2>Главная</h2><button id="options">Карточки главной</button><dialog><h2>Карточки главной</h2>${labels.map((v,i)=>`<label class="pref between">${v}<input type="checkbox" name="p${i}" checked></label>`).join('')}<button>Закрыть</button></dialog><textarea placeholder="Написать сообщение"></textarea><output>0</output><input id="grams" value="50"><b>255 ккал</b><ol></ol></section>`
 const title=host.querySelector('h2')!,modal=host.querySelector('dialog')!
 host.querySelector<HTMLButtonElement>('#options')!.onclick=()=>modal.showModal()
 modal.querySelector('button')!.onclick=()=>modal.close()
 const draft=host.querySelector('textarea')!,grams=host.querySelector<HTMLInputElement>('#grams')!
 const count=host.querySelector('output')!,total=host.querySelector('b')!
 draft.oninput=()=>count.value=String(draft.value.length)
 grams.oninput=()=>total.textContent=energy(grams.value)
 const list=host.querySelector('ol')!
 const cells=page(0).map(v=>{const el=document.createElement('li');el.textContent=v;list.append(el);return el})
 return {select(i){title.textContent=labels[i]!;page(i).forEach((v,n)=>cells[n]!.textContent=v)},dispose(){host.replaceChildren()}}
}