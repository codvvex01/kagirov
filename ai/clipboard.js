import {toast} from '../core.js?v=kgrv-33-dev-e5aa9b8d02353ec5'
export async function copy(text){
 try{await navigator.clipboard.writeText(text);toast('Скопировано','success')}
 catch{toast('Нет доступа к буферу обмена. Выделите текст для копирования.')}
}
