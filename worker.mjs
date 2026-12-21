import {apply} from './core.mjs'
const json=(x,status=200)=>Response.json(x,{status,headers:{'cache-control':'private, no-store','X-Content-Type-Options':'nosniff'}})
const uuid=/^[a-f0-9-]{36}$/i
function parse(raw,actor){
 let e={actor,at:new Date().toISOString()}
 for(let k of 'id op date mode address identity paybank account holder bankname before name nip no place code unit desc reason party via note ref bank cash advance tax amt cut kind'.split(' ')){
 if(raw[k]!==undefined)e[k]=raw[k]
 }
 if(['party','unit','account','paybank','address','holder','identity','bankname','no','desc','note','place'].some(k=>e[k]!==undefined&&typeof e[k]!=='string'))throw Error('Periksa teks isian')
 if(!uuid.test(e.id)||typeof e.id!=='string'||e.ref!==undefined&&e.ref!=='awal'&&!uuid.test(e.ref)||e.op==='Transaksi'&&typeof e.no!=='string')throw Error('Identitas transaksi tidak sesuai')
 if(raw.taxes!==undefined)e.taxes=raw.taxes.map(({type,value,rate,base})=>rate===undefined?{type,value}:{type,value,rate,base})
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
 let storage='/storage/v1/object/sikad-bukti/uji-v4/'+user+'/'+book+'/'
 if(path==='/api/file'&&req.method==='GET'){
 let id=q.get('id')
 if(!uuid.test(id))return json('ID tidak sesuai',400)
 let f=await admin(storage+id)
 if(!f.ok)return json('Bukti tidak ditemukan',404)
 return new Response(f.body,{headers:{'Content-Type':f.headers.get('Content-Type')||'application/octet-stream','Cache-Control':'no-store','Content-Disposition':'attachment','X-Content-Type-Options':'nosniff'}})
 }
 if(path!=='/api/book'||!['GET','POST'].includes(req.method))return json('Rute tidak tersedia',404)
 let events=[],table='/rest/v1/sikad_uji_bendahara'
 for(;;){
 let r=await admin(table+'?select=seq,payload&actor=eq.'+user+'&book=eq.'+book+'&order=seq.asc&limit=500&offset='+events.length)
 if(!r.ok)return json('Jurnal uji belum dapat dibuka. Periksa UJI-BENDAHARA.sql dan akses Supabase.',502)
 let batch=await r.json()
 if(!batch.length)break
 for(let x of batch){if(x.seq!==events.length+1)throw Error();events.push(x.payload)}
 }
 if(req.method==='GET')return json(events)
 let {version,items}=await req.json()
 if(version!==events.length)return json('Buku berubah. Muat ulang dan periksa nomor bukti.',409)
 if(req.headers.get('content-length')>24000000)return json('Ukuran permintaan terlalu besar',413)
 if(!Array.isArray(items)||!items.length||items.length>(version?1:500))return json('Jumlah catatan tidak sesuai',400)
 let records=[],uploads=[]
 try{
 for(let raw of items){
 let e=parse(raw,user)
 if(e.op==='Bukti'&&!raw.docs?.length&&!e.place)throw Error('Pilih berkas atau isi lokasi arsip')
 if(raw.docs!==undefined){
 if(!Array.isArray(raw.docs)||raw.docs.length>5)throw Error('Maksimal 5 lampiran per penyimpanan')
 e.docs=[]
 let totalBytes=0
 for(let doc of raw.docs){
 if(typeof doc.name!=='string'||!doc.name.trim()||doc.name.length>180||typeof doc.data!=='string')throw Error('Data berkas tidak sesuai')
 let m=/^data:(application\/pdf|image\/(?:png|jpeg));base64,/.exec(doc.data)
 if(!m||doc.data.length>7000000)throw Error('Berkas tidak sesuai')
 let bin=atob(doc.data.slice(m[0].length))
 totalBytes+=bin.length
 if(totalBytes>10485760)throw Error('Maksimal 10 MB sekali unggah')
 if(bin.length>5242880||!bin.startsWith({'application/pdf':'%PDF-','image/jpeg':'\xff\xd8\xff','image/png':'\x89PNG'}[m[1]]))throw Error('Periksa isi lampiran')
 let id=crypto.randomUUID()
 e.docs.push({id,name:doc.name})
 uploads.push([id,m[1],Uint8Array.from(bin,c=>c.charCodeAt(0))])
 }
 }
 if(raw.file)throw Error('Gunakan cadangan uji versi 0.4')
 if(e.op==='Transaksi'&&e.kind===1&&e.cut&&!e.taxes?.length)throw Error('Rincian potongan wajib diisi')
  events=apply(events,e,book)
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
