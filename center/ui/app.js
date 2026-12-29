import {proof,newSalt,validatePassword} from './password.js'
import {draw} from './charts.js'
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)]
const main=$('#content'),modal=$('dialog'),rail=$('aside')
const esc=v=>String(v??'').replace(/[<>"'&]/g,k=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'})[k])
const labels={dashboard:'Обзор',users:'Пользователи',subscriptions:'Подписки',promos:'Промокоды',money:'Финансы',plans:'Тарифы',models:'Intelligence',flags:'Функции',news:'Объявления',health:'Инфраструктура',issues:'Диагностика',audit:'Журнал'}
const paths={dashboard:'M3 3h7v10H3z M14 3h7v6h-7z M3 17h7v4H3z M14 13h7v8h-7z',users:'M2 21v-2a6 6 0 0112 0v2 M12 7a4 4 0 11-8 0 4 4 0 118 0 M16 4q6 3 0 7 M17 14q5 1 5 7',subscriptions:'M3 5h18v14H3z M3 10h18 M6 15h5',promos:'M3 5h18v5a2 2 0 000 4v5H3v-5a2 2 0 000-4z M14 6v2m0 3v2m0 3v2',money:'M4 20V9m6 11V4m6 16v-7m5 7H2',plans:'M3 6l9-4 9 4-9 4z M3 12l9 4 9-4 M3 18l9 4 9-4',models:'M10 3Q10 12 2 13q8 1 8 9 1-8 9-9-8-1-9-10z M19 2v6 M16 5h6',flags:'M3 6h7m4 0h7 M3 17h11m4 0h3 M14 6a2 2 0 11-4 0 2 2 0 114 0 M18 17a2 2 0 11-4 0 2 2 0 114 0',news:'M3 8h6l11-5v16L9 14H3z M6 14l2 7h4l-2-6 M9 8v6',health:'M3 3h18v7H3z M3 14h18v7H3z M6 6h2 M6 17h2',issues:'M1 12h5l4-9 4 18 4-9h5',audit:'M4 6a10 10 0 11-1 10 M4 2v5h5 M12 7v5l4 2',logout:'M10 4H4v16h6 M10 12h12l-5-5m5 5-5 5',reload:'M4 6a10 10 0 11-1 10 M4 2v5h5',menu:'M3 6h18 M3 12h18 M3 18h18'}
const icon=k=>'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
const logo='<div class="brand"><div class="mark"><svg width="27" height="27" viewBox="0 0 42 36"><path fill="currentColor" d="M1 33 12 3h9L10 33zM19 17 31 3h11L27 19l6 14H22l-5-12z"/></svg></div><div>kgrv<small>Control center</small></div></div>'
const button=(k,t,cls='')=>'<button type="button" class="'+cls+'" data-act="'+k+'">'+t+'</button>'
const tag=(s,c='')=>'<span class="tag '+c+'">'+esc(s)+'</span>'
const pair=(s,v)=>'<div class="pair"><span>'+esc(s)+'</span><b>'+esc(v??'Нет данных')+'</b></div>'
const tile=(k,s,v,n)=>'<div class="tile"><div class="row">'+esc(s)+icon(k)+'</div><strong>'+esc(v??'—')+'</strong><small>'+esc(n)+'</small></div>'
const box=(title,content,tail='')=>'<section class="box"><div class="heading"><h2>'+esc(title)+'</h2>'+tail+'</div>'+content+'</section>'
const options=(obj,value)=>Object.entries(obj).map(([k,t])=>'<option value="'+esc(k)+'" '+(k===String(value)?'selected':'')+'>'+esc(t)+'</option>').join('')
const select=(key,obj,value)=>'<select name="'+key+'">'+options(obj,value)+'</select>'
const field=(key,label,value='',type='text',more='')=>'<label>'+label+'<input name="'+key+'" type="'+type+'" value="'+esc(value)+'" '+more+'></label>'
const check=(key,title,on)=>'<label class="inline"><input name="'+key+'" type="checkbox" '+(on?'checked':'')+'>'+esc(title)+'</label>'
const date=t=>t?new Date(t).toISOString().slice(0,16).replace('T',' ')+' UTC':'—'
const iso=t=>new Date(t).toISOString().slice(0,10)
const stamp=s=>Date.parse(s+'Z')
const day=86400000,today=()=>Date.parse(iso(Date.now()))
const number=n=>n==null?'Нет данных':n.toLocaleString('ru-RU',{maximumFractionDigits:2})
const currencies=Object.fromEntries(['USD','EUR','RUB','KZT','UAH','GBP','BYN'].map(x=>[x,x]))
let currency='USD',period='30',custom=[],page=0,query='',mode='',sort='new',order='desc',section,version=0,session,table,config,draft,dispose,timer,alertTimer,locked=false
const money=c=>c==null?'Нет данных':new Intl.NumberFormat('ru-RU',{style:'currency',currency,maximumFractionDigits:2}).format(c/100)
const periods={'1':'Сегодня',y:'Вчера','7':'7 дней','30':'30 дней','90':'90 дней','365':'Год',all:'Всё время',range:'Свой период'}
function range(){
 const t=today()
 return period==='range'?custom:period==='y'?[t-day,t]:[period==='all'?0:t-(+period-1)*day,t+day]
}
function toast(t){
 if(modal.open){$('.message',modal).textContent=t;return}
 const el=$('[role=status]');el.hidden=false;el.textContent=t;clearTimeout(alertTimer);alertTimer=setTimeout(()=>el.hidden=true,4500)
}
function close(){modal.close();modal.replaceChildren()}
modal.oncancel=close
function show(title,html){
 modal.innerHTML='<div class="heading"><h2>'+esc(title)+'</h2>'+button('close','Закрыть','mini')+'</div>'+html+'<p class="danger message" role="alert"></p>'
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
let expires=0
const disconnect=globalThis.BroadcastChannel?new BroadcastChannel('kgrv-owner'):null
if(disconnect)disconnect.onmessage=end
function clear(){
 locked=true;version++;dispose?.();clearTimeout(timer);close();main.replaceChildren();rail.replaceChildren();$('header').replaceChildren();$('[role=status]').hidden=true;table=config=draft=session=undefined
}
function end(){clear();main.innerHTML=box('Сеанс завершён',button('again','Войти заново'))}
async function request(path,data){
 const r=await fetch('/api/'+path,{method:data?'POST':'GET',headers:data?{'Content-Type':'application/json','X-Control':'1'}:{},body:data?JSON.stringify(data):undefined,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(16000)})
 if([401,403].includes(r.status)){end();throw Error('Требуется вход владельца')}
 const result=await r.json().catch(()=>({error:'Сервис временно недоступен. Проверьте лимиты Free.'}))
 const left=Number(r.headers.get('X-Session-Left'))
 if(left>0&&!locked){expires=Date.now()+left;clearTimeout(timer);timer=setTimeout(end,left)}
 if(!r.ok)throw Error(result.error||'Ошибка сервера')
 if(locked)throw Error('Войдите заново')
 return result
}
function params(extra={}){
 const [from,to]=range()
 return new URLSearchParams({from,to,currency,page,q:query,filter:mode,sort,order,...extra})
}
function nav(){
 rail.innerHTML=logo+Object.entries(labels).map(([key,title],i)=>([0,5,9].includes(i)?'<div class="cap">'+({0:'Управление',5:'Продукт',9:'Система'})[i]+'</div>':'')+button('go:'+key,icon(key)+title,key===section?'active':'')).join('')+'<div class="spacer"></div><div class="cap">Владелец · v3.3</div>'+button('security',icon('health')+'Безопасность')+button('logout',icon('logout')+'Выйти')
 $('header').innerHTML=button('menu',icon('menu'),'mobile')+'<h1>'+labels[section]+'</h1><div class="spacer"></div>'+tag(session.test?'Тестовая среда':'Владелец',session.test?'':'good')+'<span class="hint"></span>'+button('refresh',icon('reload'))
 $('[data-act=refresh]').title='Обновить';$('[data-act=menu]').title='Меню'
}
const actions={users:['promo','Выдать по коду'],subscriptions:['promo','Новый код'],promos:['promo','Создать коды'],money:['money','Добавить запись'],news:['news','Объявление']}
const states={active:'Активна',expired:'Истекла',revoked:'Отозвана',soon:'До 7 дней',free:'Free после Premium',paused:'Пауза ИИ',disabled:'Отключён',used:'Использован',retired:'Отозван',resolved:'Решено',open:'Открыто'}
const categories={ui:'Интерфейс',api:'API',auth:'Авторизация',worker:'Worker',subscription:'Подписки',promo:'Промокоды',config:'Конфигурация',performance:'Скорость',pwa:'Обновление PWA'}
const filters={users:['active','expired','revoked','paused','free'],subscriptions:['active','expired','revoked','soon','free'],promos:['active','expired','disabled','retired','used'],issues:['open','resolved',...Object.keys(categories)]}
const listViews=['users','subscriptions','promos','money','issues','news','audit']
function tools(){
 let s=''
 if(['dashboard','money','models'].includes(section)){
  s+=select('period',periods,period)
  if(period==='range')s+=field('from','С',iso(custom[0]),'date')+field('to','По',iso(custom[1]-day),'date')+button('dates','Применить')
  if(section!=='models')s+=select('currency',currencies,currency)
  s+='<small>UTC</small>'
 }
 if(listViews.includes(section)){
  s+='<input type="search" placeholder="Поиск · Enter" value="'+esc(query)+'" aria-label="Поиск">'
  if(filters[section])s+=select('filter',{'':'Все',...Object.fromEntries(filters[section].map(k=>[k,states[k]||categories[k]]))},mode)
  if(['users','subscriptions'].includes(section))s+=select('sort',{new:'По дате',end:'По сроку',requests:'По запросам'},sort)
  s+=button('order',order==='desc'?'↓':'↑')+button('export','Экспорт JSON')
 }
 if(actions[section])s+=button(...actions[section],'primary')
 return s?'<div class="tools">'+s+'</div>':''
}
const ring=(a,b)=>'<div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="51" fill="none" stroke="#34343a" stroke-width="9"/><circle cx="60" cy="60" r="51" fill="none" stroke="#ffbf62" stroke-width="9" stroke-linecap="round" pathLength="100" stroke-dasharray="'+(a?100*a/(a+b):0)+' 101"/></svg><div><span class="big">'+number(a+b)+'</span><small>Подписок</small></div></div>'
function overview(x){
 const f=x.finance,cost=(f.hosting||0)+(f.api||0)+(f.expense||0),active=x.total.premium||0
 const tail='<div class="tiles">'+tile('money','Поступления',money(f.revenue||0),'С учётом возвратов')+tile('health','Расходы',money(cost),'Зарегистрированные')+tile('money','Результат',money((f.revenue||0)-cost),'Поступления − расходы')+tile('subscriptions','Платежи',number(f.paid||0),'Подписок · '+f.payers)+'</div>'
 const graph=box(section==='money'?'Движение средств':'Активность ИИ','<div id="chart"></div><p>Интервал · '+(x.step===3600000?'час':x.step===day?'день':'30 дней')+' UTC. Для перемещения используйте стрелки.</p>')
 if(section==='money')return tail+'<div class="split">'+graph+box('Баланс · '+currency,pair('Подарки',f.gifts||0)+pair('API',money(f.api||0))+pair('Инфраструктура',money(f.hosting||0))+pair('Прочее',money(f.expense||0))+pair('Средний доход / подписку',f.payers?money(f.revenue/f.payers):null)+pair('Расходы / активную сейчас',active?money(cost/active):null)+pair('Оценка API · USD',x.err.priced?number(x.err.estimate)+' $':null)+'<p>Оценка по '+x.err.priced+' ответам не включена в баланс. Учитываются только записи выбранной валюты.</p>')+'</div>'
 return '<div class="tiles">'+tile('subscriptions','Premium',number(active),'Действуют сейчас')+tile('models','Запросы ИИ',number(x.usage.n),'ID подписок · '+x.usage.clients)+tile('money','Поступления',money(f.revenue||0),'Подтверждённые, нетто')+tile('issues','Ошибки ИИ',x.err.measured?number(x.err.errors):'Нет данных','Из '+x.err.measured+' известных исходов')+'</div><div class="split">'+graph+box('Подписки сейчас',ring(active,x.total.n-active)+pair('Premium',active)+pair('Истекли или отозваны',x.total.n-active))+'</div><div class="duo">'+box('Изменения за период',pair('Активации',x.fresh.n)+pair('Продления по журналу',x.renew.n)+pair('Истекли без продления',x.expired.n)+pair('Использовано разных кодов',x.fresh.promos))+box('Финансы',pair('Расходы на API',money(f.api||0))+pair('Все расходы',money(cost))+pair('Разница',money((f.revenue||0)-cost))+pair('Оценка API · USD',x.err.priced?number(x.err.estimate)+' $':null),button('go:money','Детали →','mini'))+'</div>'+box('Состояние системы',pair('Control Center · D1','Запрос выполнен')+pair('Учёт исходов с',date(x.meta.started))+pair('Люди · всего / активные / Free',null)+'<p>Сервер различает подписки по ID. Установки и локальные профили не учитываются. Запрос — запись в журнале до отправки провайдеру. Продления учитываются за срок хранения журнала.</p>',button('go:health','Проверить сервисы','mini'))
}
const names={...states,extend:'Продлить',grant:'Выдать Premium',setEnd:'Изменить срок',revoke:'Отозвать',pause:'Пауза ИИ',resume:'Вернуть ИИ',note:'Заметка',claim:'Код привязки',enable:'Включить',disable:'Отключить',retire:'Отозвать код',promo:'Создать коды',news:'Объявление',cancel:'Снять с публикации',resolve:'Отметить решённой',draft:'Сохранить черновик',publish:'Опубликовать',rollback:'Откатить',money:'Финансовая запись',login:'Вход',logout:'Выход',deny:'Отказ'}
const kinds={payment:'Оплата подтверждена',pending:'Ожидание оплаты',gift:'Бесплатная активация',refund:'Возврат',adjust:'Поправка дохода ±',api:'Расходы API',hosting:'Инфраструктура',expense:'Другие расходы'}
const audiences={all:'Все',free:'Free',premium:'Premium'}
const types={update:'Обновление',info:'Информация',maintenance:'Техработы',outage:'Недоступность',important:'Важное'}
const status=r=>tag(states[r.status],r.status==='active'?'good':'dim')
function tableHTML(head,rows){
 return rows.length?'<div class="tablebox"><table><thead><tr>'+head.map(t=>'<th>'+esc(t)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':'<div class="empty">Нет записей по заданным условиям</div>'
}
function listing(x){
 table=x
 const spec={
 users:[['ID подписки','Тариф','Сервис ИИ','Последний запрос','Запросы'],r=>[r.id.slice(0,12),r.status==='active'?'Premium':'Free',r.paused?'Пауза':status(r),date(r.last_request),r.requests]],
 subscriptions:[['Подписка','Статус','Активация','Окончание'],r=>[r.id.slice(0,12),status(r),date(r.activated_at),r.expires_at?date(r.expires_at):'Бессрочно']],
 promos:[['ID кода','Статус','Дни','Активации','До'],r=>[r.id.slice(0,12),status(r),r.duration_days||'∞',r.uses+' / '+r.max_uses,date(r.expires_at)]],
 issues:[['Категория','Событие','Повторы','Последнее','Статус'],r=>[esc(categories[r.area]),esc(r.code),r.n,date(r.last),r.resolved?'Решено':'Открыто']],
 audit:[['Дата','Действие','Объект','Итог'],r=>[date(r.at),esc(names[r.op]||r.op),esc(r.target.slice(0,14)),r.result==='ok'?'Успешно':'Отказ']],
 news:[['Объявление','Для кого','Начало','Публикация'],r=>[esc(r.title),audiences[r.audience],date(r.start),!r.live?'Снято':r.end<Date.now()?'Завершено':r.start>Date.now()?'Ожидает':'Активно']],
 money:[['Дата','Операция','Сумма','Подписка'],r=>[date(r.at),esc(kinds[r.kind]),money(r.cents),esc(r.sub?.slice(0,12))]]
 }[section]
 const title={users:'Серверные записи',money:'Операции',audit:'Журнал · 365 дней'}[section]||labels[section]
 const hint={users:'Каждая запись — ID подписки. Данных о людях и отдельных Free-установках нет.',promos:'Поиск по ID. Сам код показывается только при выпуске.',audit:'Поиск по ID объекта или типу операции. Время указано в UTC.',issues:'Группы по категории, версии и типу устройства. Содержимое запросов не собирается.'}[section]
 return box(title,(hint?'<p>'+hint+'</p>':'')+tableHTML([...spec[0],''],x.rows.map((r,i)=>[...spec[1](r),button('view:'+i,'Открыть','mini')]))+'<div class="row">'+button('prev','←','mini')+number(page+1)+' / '+Math.max(1,Math.ceil(x.total/20))+button('next','→','mini')+'</div>',tag(x.total+' записей','dim'))
}
const fieldNames={id:'ID',activated_at:'Создана',expires_at:'Срок до',promo_id:'ID промокода',status:'Состояние',paused:'Пауза ИИ',note:'Заметка',last_seen:'Проверка статуса',requests:'Запросы',last_request:'Последний запрос',uses:'Активации',max_uses:'Всего мест',created_at:'Создан',duration_days:'Дни',at:'Дата',op:'Действие',target:'Объект',actor:'Владелец',detail:'Изменение',reason:'Причина',result:'Результат',first:'Впервые',last:'Последний раз',n:'Повторения',device:'Устройство',browser:'Браузер',area:'Категория',code:'Код',resolved:'Решено',version:'Версия',sub:'Подписка',ref:'Основание',kind:'Тип',cents:'Сумма',currency:'Валюта',title:'Заголовок',body:'Текст',type:'Тип',audience:'Получатели',live:'Публикация включена',start:'Начало',end:'Конец'}
function details(r){
 const map={op:names,kind:kinds,type:types,audience:audiences,status:states,area:categories}
 return Object.entries(r).map(([k,v])=>pair(fieldNames[k]||k,['start','end','first','last','last_request','last_seen','at','expires_at','activated_at','created_at'].includes(k)?date(v):['resolved','paused','live'].includes(k)?v?'Да':'Нет':k==='cents'?money(v):map[k]?.[v]||v)).join('')
}
function view(i){
 const r=table.rows[i]
 const ops={users:[r.status==='active'?'extend':'grant','setEnd',r.paused?'resume':'pause','note',...(r.status==='active'?['claim','revoke']:[])],
 promos:['retired','used','expired'].includes(r.status)?[]:[r.status==='disabled'?'enable':'disable',...(!r.uses?['retire']:[])],
 news:r.live?['cancel']:[],issues:r.resolved?[]:['resolve'],money:r.kind==='payment'?['refund','adjust']:r.kind==='pending'?['payment']:[]}
 show(labels[section],details(r)+'<br><div class="row">'+(ops[section==='subscriptions'?'users':section]||[]).map(k=>button('op:'+k+':'+i,names[k]||kinds[k],['retire','revoke'].includes(k)?'danger':'')).join('')+button('history:'+i,'История')+button('copy:'+i,'Копировать ID')+'</div>')
}
const datetime=(k,l,t,required=true)=>field(k,l+' · UTC',t?new Date(t).toISOString().slice(0,16):'','datetime-local',required?'required':'')
const amount=(k,l,v,max=3650,min=1)=>field(k,l,v,'number','min="'+min+'" max="'+max+'" required')
const reason=()=>field('reason','Причина для журнала · без личных данных','','text','required maxlength="160"')
function form(op,r={},payload){
 const back=['adjust','refund','payment'].includes(op)
 if(back)op='money'
 const now=Date.now(),days=config?.draft?.data.days||config?.current.data.days||30
 const forms={
 promo:amount('count','Количество',1,25)+amount('uses','Активаций на код',1,10000)+amount('days','Дней Premium',config?.current.data.days||30)+datetime('end','Действует до',null,false)+field('code','Свой код или оставьте пустым','','text','minlength="16" maxlength="80" placeholder="Автоматически"'),
 grant:amount('days','Дней Premium',days),extend:amount('days','Добавить дней',days),
 setEnd:datetime('end','Новый срок',r.expires_at||now+days*day),
 note:field('text','Внутренняя заметка',r.note||'','text','maxlength="500"'),
 news:select('type',types,'info')+select('audience',audiences,'all')+field('title','Заголовок','','text','required maxlength="100"')+'<label class="full">Текст<textarea name="body" required maxlength="1200"></textarea></label>'+datetime('start','Начало',now)+datetime('end','Окончание',now+day),
 money:select('kind',kinds,payload||'payment')+select('currency',currencies,currency)+field('amount','Сумма',back?r.cents/100:'','number','step="0.01" required')+datetime('at','Дата',now)+field('sub','ID подписки',r.sub||'')+field('ref','ID исходной записи',r.id||'')+field('note','Заметка','','text','maxlength="300"')
 }
 show(names[op],'<form><div class="fields">'+(forms[op]||'')+'</div>'+reason()+'<br><button class="primary">Предпросмотр →</button></form>')
 $('form',modal).onsubmit=async ev=>{
  ev.preventDefault()
  const data=Object.fromEntries(new FormData(ev.target)),why=data.reason
  delete data.reason
  for(const k of ['days','uses','count'])if(k in data)data[k]=Number(data[k])
  for(const k of ['at','start','end'])if(k in data)data[k]=data[k]?stamp(data[k]):null
  if('amount' in data){data.cents=Math.round(Number(data.amount)*100);delete data.amount}
  if(data.code)data.code=data.code.toUpperCase()
  const command={op,reason:why,target:op==='money'?'':r.id||'',value:op!=='money'&&payload?payload:data}
  ev.submitter.disabled=true
  try{
   const preview=await request('command',{command})
   const code=command.value.code
   let detail=preview.view?'<pre>'+esc(typeof preview.view==='string'?preview.view:JSON.stringify(preview.view,null,2))+'</pre>':''
   if(op==='news')detail='<h3>'+esc(data.title)+'</h3><p>'+esc(data.body)+'</p>'
   show('Подтвердите действие','<h3>'+esc(names[op])+'</h3><p>'+esc(command.target)+'</p><p>'+esc(preview.detail)+'</p>'+(code?'<p>'+esc(code)+'</p>':'')+detail+'<p>Причина · '+esc(why)+'</p>'+passwordField+button('confirm','Подтвердить','primary'))
   $('[data-act=confirm]').onclick=async ev=>{
    ev.currentTarget.disabled=true
    try{
     const pass=$('[name=reauth]',modal)
     const digest=await proof(pass.value,session.salt)
     pass.value=''
     const result=await request('command',{ticket:preview.ticket,command,proof:digest})
     close()
     if(result.codes.length){
      show('Сохраните сейчас','<p>Коды не будут показаны повторно. Передайте их только получателям.</p><pre>'+esc(result.codes.join('\n'))+'</pre>'+button('copyCodes','Скопировать')+' '+button('saveCodes','Скачать'))
      $('[data-act=copyCodes]').onclick=()=>copy(result.codes.join('\n'))
      $('[data-act=saveCodes]').onclick=()=>save(result.codes,'codes')
     }else toast('Изменения применены')
     await load()
    }catch(err){toast(err.message+' Проверьте журнал перед повтором.');const btn=$('[data-act=confirm]');if(btn)btn.disabled=false}
   }
  }catch(err){toast(err.message);if(ev.submitter)ev.submitter.disabled=false}
 }
}
function modelList(x){
 const data=tableHTML(['Модель','Запросы','Успешно','Ошибки','Среднее · мс','P50 / P95 / P99','Вход / выход','Оценка USD','Динамика'],draft.models.map(m=>{
  const l=x.logs.find(r=>r.model===m.id),r=x.results.find(r=>r.model===m.id)
  return [esc(m.label),l?.n||0,r?.ok??'—',r?.errors??'—',r?.avg??'—',r?[r.p50,r.p95,r.p99].join(' / '):'—',l?.measured?number(l.input)+' / '+number(l.output):'—',r?.priced?'≈ '+r.estimate.toFixed(5):'—',l?button('trend:'+m.id,'График','mini'):'—']
 }))
 return box('Использование',data+'<p>Задержка до завершения запроса, включая поток. Показаны только полученные токены и зарегистрированные исходы. Оценка по тарифам на момент ответа.</p>')
}
function editor(x,hist){
 const flags={premium:'Premium',all:'Все',off:'Выключено',test:'Тестовая среда'}
 let html
 if(section==='models'){
  table=x
  html=modelList(x)+box('Каталог моделей','<p>Настройки публикации. Реальную доступность возвращает поставщик. Стоимость в USD за миллион токенов, пустое поле означает отсутствие оценки.</p>'+draft.models.map((m,i)=>'<details data-model="'+i+'"><summary>'+esc(m.label)+' · '+(m.enabled?'Включена':'Отключена')+'</summary><p>'+esc(m.id)+'</p><div class="fields">'+field('label','Название',m.label)+amount('position','Позиция',i+1,17)+field('input','Вход',m.input,'number','step="any" min="0"')+field('output','Выход',m.output,'number','step="any" min="0"')+check('enabled','Включена',m.enabled)+check('auto','Автовыбор',m.auto)+'</div></details>').join('')+'<br><label>По умолчанию'+select('primary',Object.fromEntries(draft.models.map(m=>[m.id,m.label])),draft.primary)+'</label>')
 }else if(section==='flags'){
  html=box('Правила доступа','<p>Сетевые функции ИИ требуют подписки. Режим теста работает только на отдельном тестовом API.</p><br>'+Object.entries(config.groups).map(([k,title])=>'<div class="fields" data-flag="'+k+'"><label>'+title+select('mode',['ai','vision'].includes(k)?{premium:flags.premium,test:flags.test,off:flags.off}:flags,draft.flags[k].mode)+'</label>'+field('reason','Пояснение',draft.flags[k].reason)+'</div>').join(''))
 }else{
  html='<div class="duo">'+box('kgrv Free','<div class="fields">'+amount('program','Программы',draft.program,10000)+amount('photo','Фото',draft.photo,100000)+'</div><h3>Готовые темы</h3>'+config.palette.map(k=>check('theme',k,draft.themes.includes(k))).join(''))+box('kgrv Premium','<div class="fields">'+field('price','Стоимость · USD',draft.price/100,'number','step="0.01" min="0.01"')+amount('days','Дней для новых кодов',draft.days)+'</div><p>Действующие подписки и ранее выданные коды сохранят условия. Покупка через Telegram без автопродления.</p>'+button('go:flags','Настроить функции →','mini'))+'</div>'
 }
 const v=config.current.version
 return '<div class="heading">'+tag('Опубликовано · v'+v,'good')+'<small>'+date(config.current.at)+'</small>'+(config.draft?tag('Общий черновик · '+date(config.draft.at)):'')+'</div>'+html+
 box('Конфигурация','<p>Тарифы, функции и модели публикуются вместе. Сохраните черновик перед сменой раздела.</p><br><div class="row">'+button('draft','Сохранить черновик')+button('publish','Предпросмотр и публикация','primary')+'</div>')+
 box('История публикаций',hist.rows.map(r=>'<div class="pair">v'+r.id+' · '+date(r.at)+button('revision:'+r.id,'Просмотреть','mini')+'</div>').join('')+'<div class="row">'+button('prev','←','mini')+(page+1)+button('next','→','mini')+button('revision:0','Исходная v0','mini')+'</div>')
}
function readEditor(){
 const get=k=>$('[name='+k+']',main).value
 const d=structuredClone(draft)
 if(section==='plans'){
  d.price=Math.round(+get('price')*100)
  for(const k of ['days','photo','program'])d[k]=Number(get(k))
  d.themes=$$('[name=theme]:checked',main).map(el=>el.parentElement.textContent)
 }else if(section==='flags'){
  for(const row of $$('[data-flag]'))d.flags[row.dataset.flag]={mode:$('select',row).value,reason:$('input',row).value}
 }else{
  d.primary=get('primary')
  const rows=$$('[data-model]')
  const moves=[]
  rows.forEach((row,i)=>{
   const m=d.models[i]
   for(const el of $$('input',row)){
    const k=el.name
    if(k==='position'){if(!el.checkValidity()||!el.value)throw Error('Проверьте позицию');if(+el.value!==i+1)moves.push([m,+el.value]);continue}
    m[k]=el.type==='checkbox'?el.checked:el.type==='number'?el.value===''?null:+el.value:el.value
   }
  })
  for(const [m,i] of moves){d.models.splice(d.models.indexOf(m),1);d.models.splice(i-1,0,m)}
 }
 return d
}
function health(x){
 return '<div class="duo">'+box('Control Center · 3.3',pair('D1 · конфигурация','v'+x.version)+pair('Чтение D1',x.ms+' мс')+pair('Изменена',date(x.at))+pair('Провайдер · последний успех',date(x.success))+pair('Последний результат',date(x.last)))+box('Доступность',...[
 [['api','Worker'],['app','GitHub Pages']].map(([k,title])=>{const s=x.services[k];return pair(title,s?s.status+(s.ms!=null?' · '+s.ms+' мс':''):null)+(s?.version?pair('Версия',s.version):'')+(s?.status===200?pair('Проверено',date(s.at)):'')}).join('')+'<p>Нет фонового опроса. Для внешних проверок укажите адреса в настройках Worker. Метрики аккаунта Cloudflare не подключены.</p>'])+'</div>'
}
let pages=1
async function load(){
 const seq=++version
 dispose?.();nav()
 main.innerHTML='<div class="empty">Загрузка…</div>'
 const get=path=>request(path+'?'+params())
 try{
  const [x,list,c,hist]=await Promise.all([
   ['dashboard','money'].includes(section)?get('dashboard'):['models','health'].includes(section)?get(section):null,
   listViews.includes(section)?get(section):null,
   ['models','plans','flags','promos','users','subscriptions'].includes(section)?get('config'):null,
   ['models','plans','flags'].includes(section)?get('history'):null
  ])
  if(seq!==version)return
  config=c;draft=c?.draft?.data||c?.current.data
  pages=Math.ceil((list||hist)?.total/20)||1
  main.innerHTML=tools()+(x?.points?overview(x):'')+(list?listing(list):hist?editor(x,hist):section==='health'?health(x):'')
  if(x?.points)dispose=draw($('#chart'),x.points,section==='money'?{revenue:'Поступления',cost:'Расходы'}:{requests:'Запросы',previous:'Прошлый период',errors:'Ошибки',new:'Активации'},x.step)
  if($('[data-act=prev]')){$('[data-act=prev]').disabled=!page;$('[data-act=next]').disabled=page>=pages-1}
  $('header .hint').textContent='Обновлено '+new Date().toLocaleTimeString('ru')
 }catch(e){if(version===seq)main.innerHTML=box('Данные недоступны','<p>'+esc(e.message)+'</p>'+button('refresh','Повторить'))}
}
function save(rows,key){
 const url=URL.createObjectURL(new Blob([JSON.stringify(rows,null,2)],{type:'application/json'}))
 const a=document.createElement('a');a.href=url;a.download='kgrv-'+key+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
async function copy(text){try{await navigator.clipboard.writeText(text);toast('Скопировано')}catch{toast('Выделите и скопируйте вручную')}}
function navigate(){
 close();rail.classList.remove('open')
 section=Object.hasOwn(labels,location.hash.slice(1))?location.hash.slice(1):'dashboard'
 mode=query='';sort='new';order='desc';page=0;window.scrollTo(0,0);load()
}
const passwordField='<label>Текущий пароль<input name="reauth" type="password" maxlength="256" autocomplete="current-password" required></label>'
function account(change){
 show(change?'Изменить пароль':'Завершить все сеансы','<p>На всех устройствах потребуется заново пройти оба этапа входа.</p><form>'+passwordField+(change?'<label>Новый пароль<input name="password" type="password" required maxlength="256" autocomplete="new-password"></label><label>Повторите пароль<input name="repeat" type="password" required maxlength="256" autocomplete="new-password"></label>':'')+'<button class="primary">Подтвердить</button></form>')
 $('form',modal).onsubmit=async ev=>{
  ev.preventDefault()
  const form=ev.target,b=Object.fromEntries(new FormData(form))
  const btn=$('button',form)
  if(btn.disabled)return
  btn.disabled=true
  try{
   const data={proof:await proof(b.reauth,session.salt)}
   if(change){
    validatePassword(b.password,b.repeat)
    if(b.password===b.reauth)throw Error('Выберите другой пароль')
    data.salt=newSalt()
    data.next=await proof(b.password,data.salt)
   }
   await request(change?'password':'revoke',data)
   disconnect?.postMessage('logout');clear();location.replace('/')
  }catch(err){toast(err.message);btn.disabled=false}
 }
}
async function act([k,x,i]){
 if(k==='again')return location.reload()
 if(locked)return
 if(k==='logout'){
  await request('logout',{})
  disconnect?.postMessage('logout');clear();location.replace('/');return
 }
 if(k==='security')rail.classList.remove('open')
 if(k==='security')return show('Безопасность','<p>Сеанс действует до 30 минут. При отсутствии запросов в течение 10 минут вход закроется.</p>'+button('changePass','Изменить пароль')+' '+button('terminate','Завершить все сеансы'))
 if(k==='changePass'||k==='terminate')return account(k==='changePass')
 if(k==='menu')return rail.classList.toggle('open')
 if(k==='close')return close()
 if(k==='go'){if(x===section)navigate();else location.hash=x;return}
 if(k==='view')return view(x)
 if(k==='copy')return copy(table.rows[x].id)
 if(k==='op')return form(kinds[x]?'money':x,table.rows[i],kinds[x]?x:undefined)
 if(['news','promo','money'].includes(k))return form(k)
 if(k==='history'){query=table.rows[x].id;close();mode='';page=0;history.replaceState(null,'','#audit');section='audit';return load()}
 if(k==='revision'){
  const r=x==='0'?null:await request('version?v='+x)
  return show('Версия '+x,'<pre>'+esc(JSON.stringify(r?.data||config.initial,null,2))+'</pre>'+(+x<config.current.version?button('rollback:'+x,'Вернуть эту версию'):''))
 }
 if(['draft','publish','rollback'].includes(k))return form(k,{},{
  base:config.current.version,draftAt:config.draft?.at||0,...(k==='rollback'?{version:+x}:{data:readEditor()})})
 if(k==='trend'){
  const step=range()[1]-range()[0]<=90*day?day:30*day
  show(x,'<div id="trend"></div><p>Интервалы с запросами · '+step/day+' дн.</p>')
  const free=draw($('#trend'),table.trend.filter(r=>r.model===x).map(r=>({t:r.i*step,n:r.n})),{n:'Запросы'},step)
  modal.addEventListener('close',free,{once:true});return
 }
 if(k==='export'){
  const current=version,rows=[]
  const total=pages
  for(let j=0;j<total;j++){
   const r=await request(section+'?'+params({page:j}))
   if(version!==current)return
   rows.push(...r.rows)
  }
  save(rows,section);return
 }
 if(k==='dates'){
  const a=Date.parse($('[name=from]').value),b=Date.parse($('[name=to]').value)+day
  if(!(b>a&&a>=0&&b<=today()+day))throw Error('Проверьте даты')
  custom=[a,b];page=0
 }else if(k==='next'||k==='prev')page+=k==='next'?1:-1
 else if(k==='order'){order=order==='asc'?'desc':'asc';page=0}
 else if(k!=='refresh')return
 await load()
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]')
 if(rail.classList.contains('open')&&!rail.contains(e.target)){rail.classList.remove('open');return}
 if(el)act(el.dataset.act.split(':')).catch(err=>toast(err.message))
})
main.onchange=e=>{
 const {name,value}=e.target
 if(name==='period'){
  if(value==='range'&&!custom.length)custom=range()
  period=value
 }else if(name==='sort')sort=value
 else if(name==='filter')mode=value
 else if(name==='currency')currency=value
 else return
 page=0;load()
}
main.onkeydown=e=>{if(e.key==='Enter'&&e.target.type==='search'){query=e.target.value;page=0;load()}}
window.onhashchange=()=>{if(!locked)navigate()}
window.onpagehide=clear
window.onpageshow=e=>{if(e.persisted)location.reload()}
window.addEventListener('offline',end)
document.addEventListener('visibilitychange',()=>{if(session&&expires<=Date.now())end()})
try{
 session=await request('session',{})

 navigator.serviceWorker?.register('/sw.js',{updateViaCache:'none'}).catch(()=>{})
 navigate()
}catch{end()}
