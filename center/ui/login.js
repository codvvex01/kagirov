import {proof,validatePassword} from './password.js'
const view=document.querySelector('#view'),error=document.querySelector('#error')
const field=(name,title,auto='off',extra='',type='password')=>'<label>'+title+'<input required name="'+name+'" type="'+type+'" autocomplete="'+auto+'" '+extra+'></label>'
const link=(text)=>'<button type="button" class="alt">'+text+'</button>'
const code=field('code','Код из приложения','one-time-code','inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="000000"','text')
const message='Сервис временно недоступен. Проверьте сеть и лимиты Free.'
let timer
async function api(name,data){
 const r=await fetch('/api/'+name,{method:data?'POST':'GET',headers:data?{'Content-Type':'application/json','X-Control':'1'}:{},body:data?JSON.stringify(data):undefined,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(18000)})
 const result=await r.json().catch(()=>({error:message}))
 if(!r.ok||result.error)throw Error(result.error||message)
 return result
}
function page(label,inner,caption,send,other,alternate){
 error.textContent=''
 view.innerHTML='<form method="post"><h2>'+label+'</h2>'+inner+'<button>'+caption+'</button>'+(other?link(other):'')+'</form>'
 if(other)view.querySelector('.alt').onclick=alternate
 const form=view.firstChild
 form.onsubmit=async ev=>{
  ev.preventDefault()
  const button=form.querySelector('button')
  if(button.disabled)return
  button.disabled=true;error.textContent=''
  try{await send(Object.fromEntries(new FormData(form)))}
  catch(err){error.textContent=err instanceof TypeError?message:err.message}
  finally{button.disabled=false}
 }
}
function enter(){location.replace('/')}
function done({codes}){
 if(!codes)return enter()
 clearTimeout(timer);timer=setTimeout(enter,300000)
 page('Резервные коды','<p>Сохраните их в менеджере паролей отдельно от аутентификатора. Каждый код действует один раз. Через 5 минут окно закроется.</p><pre></pre>','Коды сохранены · Открыть панель',enter)
 view.querySelector('pre').textContent=codes.join('\n')
}
async function enroll({secret}){
 const qr=(await import('./qr.js')).default(0,'M')
 qr.addData('otpauth://totp/kgrv:Owner?secret='+secret+'&issuer=kgrv&algorithm=SHA1&digits=6&period=30')
 qr.make()
 clearTimeout(timer);timer=setTimeout(enter,600000)
 page('Подключите аутентификатор','<canvas role="img" aria-label="QR-код настройки"></canvas><p>Отсканируйте QR-код. На одном телефоне выберите «Ввести ключ настройки» в Google Authenticator и укажите ключ ниже. Тип — по времени.</p><code></code>'+code,'Подтвердить код',async b=>done(await api('factor',b)),'Начать заново',enter)
 view.querySelector('code').textContent=secret
 const canvas=view.querySelector('canvas'),ctx=canvas.getContext('2d')
 const n=qr.getModuleCount()
 canvas.width=canvas.height=(n+8)*6
 ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#000'
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(qr.isDark(i,j))ctx.fillRect((j+4)*6,(i+4)*6,6,6)
}
function verify(recover=false){
 page(recover?'Восстановление':'Двухфакторный вход',
 recover?'<p>Понадобится новый ключ аутентификатора. После проверки резервного кода все сеансы завершатся.</p>'+field('recovery','Одноразовый резервный код','off','maxlength="40"'):code,
 recover?'Заменить аутентификатор':'Войти',async b=>{
  if(recover)b.recovery=b.recovery.trim().toLowerCase()
  const result=await api('factor',b)
  if(result.step==='enroll')return enroll(result)
  done(result)
 },recover?'Вернуться к коду':'Использовать резервный код',()=>verify(!recover))
}
async function start(){
 try{
  const {setup,salt}=await api('options')
  const intro=setup?field('key','Одноразовый ключ настройки','off','maxlength="256"'):''
  const credentials=field('login','Логин','username','autocapitalize="none" spellcheck="false" maxlength="80"','text')+field('password',setup?'Пароль · от 15 символов':'Пароль',setup?'new-password':'current-password','maxlength="256"')
  page(setup?'Настройка владельца':'Вход',intro+credentials+(setup?field('repeat','Повторите пароль','new-password'):''),'Продолжить',async b=>{
   if(setup)validatePassword(b.password,b.repeat)
   const payload={login:b.login.trim(),proof:await proof(b.password,salt)}
   if(setup)return enroll(await api('setup',{...payload,salt,key:b.key.trim()}))
   await api('login',payload);timer=setTimeout(enter,180000);verify()
  })
 }catch{page('Вход недоступен','<p>'+message+'</p>','Повторить',enter)}
}
window.addEventListener('pagehide',()=>view.replaceChildren())
window.addEventListener('pageshow',e=>{if(e.persisted)enter()})
window.addEventListener('offline',()=>{clearTimeout(timer);view.replaceChildren();error.textContent=message})
window.addEventListener('online',enter)
start()
