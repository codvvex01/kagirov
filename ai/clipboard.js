import {toast} from '../core.js?v=kgrv-33-23d6f9f5b18fcd07'
export async function copy(text){
 try{await navigator.clipboard.writeText(text);toast('Скопировано','success')}
 catch{toast('Нет доступа к буферу обмена. Выделите текст для копирования.')}
}
