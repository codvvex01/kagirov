import {Index,For,createSignal} from 'solid-js'
import {render} from 'solid-js/web'
import {createStore} from 'solid-js/store'
import {labels,energy,page,type View} from './domain'
export function mount(host:HTMLElement):View{
 const [tab,select]=createSignal(0)
 const [chars,count]=createSignal(0)
 const [value,setValue]=createSignal('50')
 const [checks,toggle]=createStore(labels.map(()=>true))
 let modal!:HTMLDialogElement
 const dispose=render(()=><section class="stack"><h2>{labels[tab()]}</h2>
  <button id="options" onClick={()=>modal.showModal()}>Карточки главной</button>
  <dialog ref={modal}><h2>Карточки главной</h2>
   <For each={labels}>{(label,i)=><label class="pref between">{label}
    <input type="checkbox" name={'p'+i()} checked={checks[i()]} onChange={e=>toggle(i(),e.currentTarget.checked)}/>
   </label>}</For>
   <button onClick={()=>modal.close()}>Закрыть</button>
  </dialog>
  <textarea placeholder="Написать сообщение" onInput={e=>count(e.currentTarget.value.length)}/>
  <output>{chars()}</output><input id="grams" value={value()} onInput={e=>setValue(e.currentTarget.value)}/>
  <b>{energy(value())}</b><ol><Index each={page(tab())}>{v=><li>{v()}</li>}</Index></ol>
 </section>,host)
 return {select,dispose}
}