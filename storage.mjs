const sessionLock=f=>navigator.locks?navigator.locks.request('sikad-auth',f):f()
async function request(path,body){
 try{
  return await fetch('/api/'+path,{method:body?'POST':'GET',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Sikad':'1'},body:body?JSON.stringify(body):undefined,cache:'no-store'})
 }catch{throw Error('Koneksi terputus. Periksa jaringan dan jurnal sebelum mengulang transaksi.')}
}
export function session(){
 return sessionLock(async()=>{
  let r=await request('session',{})
  if(r.status===401||r.status===403)return false
  if(!r.ok)throw Error('Belum dapat memeriksa sesi. Coba lagi.')
  return (await r.json()).active===true
 })
}
function end(){window.dispatchEvent(new Event('sikad-end'))}
window.addEventListener('storage',e=>{if(e.key==='sikad-logout')end()})
export async function logout(){
 try{
  let r=await sessionLock(()=>request('logout',{}))
  if(!r.ok)throw Error('Server tidak dapat menghapus sesi.')
  const x=await r.json()
  end()
  localStorage.setItem('sikad-logout',Date.now())
  if(!x.revoked)alert('Cookie lokal dihapus. Pencabutan sesi di Supabase belum terkonfirmasi.')
 }catch{alert('Belum berhasil keluar. Sambungkan internet dan klik Keluar kembali.')}
}
async function call(path,body,file=false){
 let r=await request(path,body)
 if(r.status===401){
  if(await session())r=await request(path,body)
  if(r.status===401){end();throw Error('Sesi berakhir. Masuk kembali.')}
 }
 if(!r.ok)throw Error(await r.json())
 return file?r.blob():r.json()
}
export function login(email,password,remember){
 return sessionLock(async()=>{
  let r=await request('login',{email,password,remember})
  if(!r.ok)throw Error(await r.json())
  return r.json()
 })
}
export function access(book){return call('book?book='+book)}
export async function append(book,n,e){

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
 for(let e of a)for(let d of e.docs||[])d.data=await file(book,d.id)
 return JSON.stringify({app:'SIKAD-UJI4',year:book,events:a})
}
