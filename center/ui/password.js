export const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
export const newSalt=()=>hex(crypto.getRandomValues(new Uint8Array(32)))
export async function proof(password,salt){
 if(!password||password.length>256||!/^[a-f0-9]{64}$/.test(salt))throw Error('Проверьте пароль')
 const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits'])
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:Uint8Array.from(salt.match(/../g),v=>parseInt(v,16)),iterations:600000,hash:'SHA-256'},base,256))
}
export function validatePassword(password,confirm){
 if(password.length<15||password.length>256||password.trim().length<15||new Set(password).size<6)throw Error('Используйте уникальный пароль от 15 до 256 символов.')
 if(password!==confirm)throw Error('Пароли не совпадают')
}
