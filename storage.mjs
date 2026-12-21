import {apply,demo} from './core.mjs'
let token='',sample
async function call(path,body,file=false){
 let r=await fetch('/api/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store'})
 if(r.status===401&&token){location.reload();throw Error('Sesi berakhir')}
 if(!r.ok)throw Error(await r.json())
 return file?r.blob():r.json()
}
export async function login(email,password){
 let x=await call('login',{email,password});token=x.token
 setTimeout(()=>location.reload(),x.ttl*1000)
}
export function access(book){return book==='demo2026'?Promise.resolve(sample??=demo()):call('book?book='+book)}
export async function append(book,n,e){
 if(book==='demo2026')return sample=apply(sample,e,'2026')
 return call('book?book='+book,{version:n,items:[e]})
}
export async function restore(book,list){
 if(!Array.isArray(list)||!list.length||JSON.stringify(list).length>16000000)throw Error('Impor dibatasi 16 MB untuk uji awal.')
 return call('book?book='+book,{version:0,items:list})
}
export async function file(book,id){
 if(id.startsWith('data:'))return id
 let blob=await call('file?book='+book+'&id='+id,null,true)
 return new Promise((resolve,reject)=>{let r=new FileReader;r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(blob)})
}
export async function backup(book){
 let a=await access(book)
 for(let e of a)if(e.file)e.file=await file(book,e.file)
 return JSON.stringify({app:'SIKAD1',year:book,events:a})
}
