const colors=['#ffc16c','#97a8ce','#67d9b2','#ff8b89']
export function draw(host,items,keys,period){
 let count=Math.min(items.length,62),start=items.length-count,hover=-1,drag,frame
 const lines=Object.keys(keys),active=new Set(lines)
 host.innerHTML='<div class="row"><select aria-label="Вид графика" class="mini"><option>Линии</option><option>Столбцы</option><option>Накопление</option></select>'+['←','−','+','→'].map((l,i)=>'<button class="mini" aria-label="'+['Назад','Уменьшить','Увеличить','Вперёд'][i]+'">'+l+'</button>').join('')+'</div><div class="legend">'+lines.map((key,i)=>'<button aria-pressed="true"><svg><circle cx="5" cy="5" r="4" fill="'+colors[i]+'"/></svg>'+keys[key]+'</button>').join('')+'</div><div class="plot"><canvas aria-label="График по датам" tabindex="0"></canvas><div hidden class="tip"></div></div>'
 const c=host.querySelector('canvas'),tip=host.querySelector('.tip'),g=c.getContext('2d'),kind=host.querySelector('select')
 const format=t=>new Date(t).toISOString().slice(0,period===3600000?16:10).replace('T',' ')
 function paint(){
  const view=items.slice(start,start+count),w=c.clientWidth,h=c.clientHeight,d=Math.min(devicePixelRatio,2)
  if(!w||!view.length)return
  if(c.width!==Math.floor(w*d)||c.height!==Math.floor(h*d)){c.width=w*d;c.height=h*d}
  g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h)
  const bar=kind.selectedIndex,stack=bar===2,show=lines.filter(x=>active.has(x))
  const max=Math.max(1,...view.map(a=>stack?show.reduce((v,k)=>v+Math.max(a[k],0),0):Math.max(0,...show.map(k=>a[k]))))
  const min=Math.min(0,...view.flatMap(a=>show.map(k=>a[k]||0))),gap=(w-50)/count
  const x=i=>43+gap*(i+.5),y=v=>h-29-(v-min)/(max-min)*(h-46)
  g.font='11px Inter, sans-serif';g.lineWidth=1;g.fillStyle='#95959e';g.textAlign='left'
  for(let i=0;i<5;i++){
   const v=min+(max-min)*i/4
   g.fillText(Number(v.toPrecision(3)).toLocaleString('ru'),0,y(v)+3,39)
   g.strokeStyle='#ffffff15';g.beginPath();g.moveTo(43,y(v));g.lineTo(w,y(v));g.stroke()
  }
  g.textAlign='center'
  for(let i=0;i<count;i+=Math.max(1,Math.ceil(count/Math.max(2,Math.floor(w/86))))){
   g.fillText(period===3600000?format(view[i].t).slice(11):format(view[i].t).slice(5),Math.min(w-22,x(i)),h-6)
  }
  const pos=view.map(()=>0)
  for(const [j,key] of show.entries()){
   const col=colors[lines.indexOf(key)]
   g.fillStyle=g.strokeStyle=col;g.lineWidth=2.3;g.lineJoin='round'
   if(bar){
    const size=gap*.78/(stack?1:show.length)
    view.forEach((v,i)=>{const a=stack&&v[key]>0?pos[i]:0
     g.fillRect(x(i)-gap*.39+(stack?0:j*size),y(a),size,y(a+v[key])-y(a))
     if(stack&&v[key]>0)pos[i]+=v[key]
    })
   }else{
    let last=-1,first=0
    const end=()=>{if(last<0)return
     g.stroke()
     if(!j){const grad=g.createLinearGradient(0,5,0,h);grad.addColorStop(0,col+'44');grad.addColorStop(1,col+'00');g.fillStyle=grad;g.lineTo(x(last),y(0));g.lineTo(x(first),y(0));g.fill()}
     if(last===first){g.fillStyle=col;g.beginPath();g.arc(x(last),y(view[last][key]),3,0,7);g.fill()}
     last=-1}
    view.forEach((v,i)=>{if(v[key]==null){end();return}
     if(last<0){g.beginPath();first=i;g.moveTo(x(i),y(v[key]))}else g.lineTo(x(i),y(v[key]))
     last=i
    });end()
   }
  }
  tip.hidden=!view[hover]
  if(!tip.hidden){
   g.strokeStyle='#ffffff70';g.lineWidth=1;g.beginPath();g.moveTo(x(hover),0);g.lineTo(x(hover),h-24);g.stroke()
   const v=view[hover]
   tip.textContent=[format(v.t)+' UTC',...show.map(k=>keys[k]+' · '+(v[k]?.toLocaleString('ru')??'нет данных'))].join('\n')
   tip.style.left=Math.max(0,Math.min(w-tip.offsetWidth,x(hover)+(x(hover)>w/2?-tip.offsetWidth-6:6)))+'px'
  }
 }
 const refresh=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)}
 const move=i=>{start=Math.min(items.length-count,Math.max(0,i));refresh()}
 host.querySelectorAll('.row button').forEach((b,i)=>b.onclick=()=>{
  const mid=start+count/2
  if(i===1||i===2)count=Math.min(items.length,Math.max(2,Math.round(count*(i===1?2:.5))))
  move(i===0?start-Math.ceil(count/3):i===3?start+Math.ceil(count/3):Math.round(mid-count/2))
 })
 host.querySelectorAll('.legend button').forEach((b,i)=>b.onclick=()=>{
  if(active.has(lines[i])){if(active.size===1)return;active.delete(lines[i])}else active.add(lines[i])
  b.setAttribute('aria-pressed',active.has(lines[i]));refresh()
 })
 kind.onchange=refresh
 c.onpointermove=e=>{
  const px=e.clientX-c.getBoundingClientRect().left
  hover=Math.min(count-1,Math.max(0,Math.floor((px-43)*count/(c.clientWidth-50))))
  if(drag&&e.pointerType==='mouse')move(drag.start+Math.round((drag.x-e.clientX)*count/c.clientWidth))
  refresh()
 }
 c.onpointerenter=c.onpointermove
 c.onmousemove=e=>{if(!drag)c.onpointermove(e)}
 c.onclick=e=>c.onpointermove(e)
 c.onpointerdown=e=>{drag={x:e.clientX,start};c.setPointerCapture(e.pointerId);c.onpointermove(e)}
 c.onpointerup=c.onpointercancel=()=>{drag=null}
 c.onpointerleave=e=>{if(e.pointerType==='mouse'){hover=-1;refresh()}}
 c.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){hover=Math.min(count-1,Math.max(0,hover+(e.key==='ArrowLeft'?-1:1)));refresh()}}
 const observer=new ResizeObserver(refresh);observer.observe(c);paint()
 return ()=>{observer.disconnect();cancelAnimationFrame(frame)}
}
