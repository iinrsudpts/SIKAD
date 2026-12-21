import {apply} from './core.mjs'
const json=(x,status=200)=>Response.json(x,{status,headers:{'cache-control':'private, no-store','X-Content-Type-Options':'nosniff'}})
const uuid=/^[a-f0-9-]{36}$/i
function parse(raw,actor){
 let e={actor,at:new Date().toISOString()}
 for(let k of 'id op date mode before name nip no place code unit desc reason party via note ref bank cash advance tax amt cut kind'.split(' ')){
 if(raw[k]!==undefined)e[k]=raw[k]
 }
 if(!uuid.test(e.id)||typeof e.id!=='string'||e.ref!==undefined&&e.ref!=='awal'&&!uuid.test(e.ref)||e.op==='Transaksi'&&typeof e.no!=='string')throw Error('Identitas transaksi tidak sesuai')
 return e
}
async function run(req,env){
 let {pathname:path,origin,searchParams:q}=new URL(req.url)
 if(!path.startsWith('/api/')){
 let r=await env.ASSETS.fetch(req)
 let h=new Headers(r.headers)
 h.set('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
 h.set('X-Content-Type-Options','nosniff');h.set('Referrer-Policy','no-referrer')
 return new Response(r.body,{status:r.status,headers:h})
 }
 const {SUPABASE_URL:base,SUPABASE_PUBLISHABLE_KEY:pub,SUPABASE_SECRET_KEY:secret,SIKAD_USER_ID:user}=env
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(base)||!pub||!secret||!uuid.test(user))return json('Konfigurasi server belum lengkap.',503)
 if(req.method==='POST'&&(req.headers.get('origin')!==origin||!req.headers.get('content-type')?.startsWith('application/json')))return json('Permintaan ditolak',403)
 let auth=(route,opts={})=>fetch(base+'/auth/v1/'+route,{...opts,headers:{apikey:pub,'Content-Type':'application/json',...opts.headers}})
 let token=req.headers.get('authorization')
 if(path==='/api/login'&&req.method==='POST'){
 let {email,password}=await req.json()
 let r=await auth('token?grant_type=password',{method:'POST',body:JSON.stringify({email,password})})
 if(!r.ok)return json('Masuk gagal. Periksa akun atau coba lagi nanti.',401)
 let x=await r.json()
 if(x.user?.id!==user)return json('Akun tidak diizinkan.',403)
 return json({token:x.access_token,ttl:x.expires_in})
 }
 if(!token?.startsWith('Bearer '))return json('Silakan masuk.',401)
 let info=await auth('user',{headers:{Authorization:token}})
 if(!info.ok||(await info.json()).id!==user)return json('Sesi berakhir. Masuk kembali.',401)
 let book=q.get('book')
 if(!/^20\d\d$/.test(book))return json('Periksa tahun.',400)
 let admin=(p,opts={})=>fetch(base+p,{...opts,headers:{apikey:secret,...opts.headers}})
 let storage='/storage/v1/object/sikad-bukti/'+book+'/'
 if(path==='/api/file'&&req.method==='GET'){
 let id=q.get('id')
 if(!uuid.test(id))return json('ID tidak sesuai',400)
 let f=await admin(storage+id)
 if(!f.ok)return json('Bukti tidak ditemukan',404)
 return new Response(f.body,{headers:{'Content-Type':f.headers.get('Content-Type')||'application/octet-stream','Cache-Control':'no-store','Content-Disposition':'attachment','X-Content-Type-Options':'nosniff'}})
 }
 if(path!=='/api/book'||!['GET','POST'].includes(req.method))return json('Rute tidak tersedia',404)
 let events=[],table='/rest/v1/sikad_journal'
 for(;;){
 let r=await admin(table+'?select=seq,payload&book=eq.'+book+'&order=seq.asc&limit=500&offset='+events.length)
 if(!r.ok)throw Error()
 let batch=await r.json()
 if(!batch.length)break
 for(let x of batch){if(x.seq!==events.length+1)throw Error();events.push(x.payload)}
 }
 if(req.method==='GET')return json(events)
 let {version,items}=await req.json()
 if(version!==events.length)return json('Buku berubah. Muat ulang dan periksa nomor bukti.',409)
 if(!Array.isArray(items)||!items.length||items.length>(version?1:500))return json('Jumlah catatan tidak sesuai',400)
 let records=[],uploads=[]
 try{
 for(let raw of items){
 let e=parse(raw,user)
 if(raw.file){
 if(!['Transaksi','Bukti'].includes(e.op))throw Error('Jenis bukti tidak sesuai')
 if(uuid.test(raw.file)&&events.some(t=>t.file===raw.file&&(t.id===e.ref||t.ref===e.ref&&e.ref)))e.file=raw.file
 else{
 let m=/^data:(application\/pdf|image\/(?:png|jpeg));base64,/.exec(raw.file)
 if(!m||raw.file.length>7000000)throw Error('Berkas tidak sesuai')
 let bin=atob(raw.file.slice(m[0].length))
 if(bin.length>5242880||!bin.startsWith({'application/pdf':'%PDF-','image/jpeg':'\xff\xd8\xff','image/png':'\x89PNG'}[m[1]]))throw Error('Periksa isi lampiran')
 e.file=crypto.randomUUID()
 uploads.push([e.file,m[1],Uint8Array.from(bin,c=>c.charCodeAt(0))])
 }
 }
 events=apply(events,e,book,version===0&&items.length>1)
 records.push({book,actor:user,seq:events.length,payload:e})
 }
 }catch(e){return json(e.message,422)}
 for(let [id,type,body] of uploads){
 let r=await admin(storage+id,{method:'POST',headers:{'Content-Type':type},body})
 if(!r.ok)return json('Lampiran gagal tersimpan. Jurnal belum diperbarui.',502)
 }
 let result=await admin(table,{method:'POST',headers:{'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(records)})
 if(result.status===409)return json('Konflik atau transaksi ganda. Muat ulang buku.',409)
 if(!result.ok)throw Error()
 return json(events)
}
export default {async fetch(req,env){try{return await run(req,env)}catch{return json('Server tidak dapat memastikan hasil. Muat ulang dan cek jurnal sebelum mengulang.',502)}}}
