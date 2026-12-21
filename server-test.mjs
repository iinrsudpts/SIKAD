import worker from './dist/_worker.js'
import assert from 'node:assert/strict'
let uid=crypto.randomUUID(),env={SUPABASE_URL:'https://example.supabase.co',SUPABASE_SECRET_KEY:'fake-secret',SUPABASE_PUBLISHABLE_KEY:'fake-pub',SIKAD_USER_ID:uid},rows=[],files=new Map()
global.fetch=async(url,o)=>{
 let u=new URL(url)
 if(u.pathname==='/auth/v1/user')return Response.json({id:o.headers.Authorization==='Bearer good'?uid:'other'})
 if(u.pathname==='/auth/v1/token')return Response.json({user:{id:uid},access_token:'good',expires_in:600})
 assert.equal(o.headers.apikey,'fake-secret')
 if(u.pathname.startsWith('/storage/')){
 assert(u.pathname.includes('/uji-v4/'+uid+'/2026/'))
 if(o.method==='POST')files.set(url,o.body)
 return new Response(files.get(url))
 }
 assert.equal(u.pathname,'/rest/v1/sikad_uji_bendahara')
 if(o.method!=='POST')assert.equal(u.searchParams.get('actor'),'eq.'+uid)
 if(o.method==='POST'){rows.push(...JSON.parse(o.body));return new Response(null,{status:201})}
 return Response.json(rows.slice(+u.searchParams.get('offset')))
}
let send=(body,token='good',path='book?book=2026')=>worker.fetch(new Request('https://app.test/api/'+path,{method:body?'POST':'GET',headers:{Origin:'https://app.test',Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)}),env)
assert.equal((await send({},'','login')).status,200)
assert.equal((await send(undefined,'bad')).status,401)
let event=(op,extra)=>({op,date:'2026-01-01',id:crypto.randomUUID(),...extra})
let init={version:0,items:[event('Profil',{bank:5000,cash:0,tax:0,advance:0,name:'Tes'}),event('Anggaran',{code:'5',desc:'ATK',note:'RBA',amt:4000})]}
assert.equal((await send(init)).status,200)
assert.equal((await send(init)).status,409)
let data={version:2,items:[event('Transaksi',{no:'A1',kind:1,desc:'ATK',amt:5000,cut:0,via:'Bank',code:'5',docs:[{name:'tes.pdf',data:'data:application/pdf;base64,JVBERi0='},{name:'nota.pdf',data:'data:application/pdf;base64,JVBERi0='}]})]}
assert.equal((await send(data)).status,422)
data.items[0].amt=2000
assert.equal((await send(data)).status,200)
let list=await (await send()).json()
assert.equal(list.length,3)
assert.equal(await (await send(undefined,'good','file?book=2026&id='+list[2].docs[0].id)).text(),'%PDF-')
console.log('Simulasi API berhasil')
let chg=event('Anggaran',{mode:'Koreksi',code:'5',desc:'ATK',note:'Uji',amt:5000,before:4000,ref:list[1].id})
assert.equal((await send({version:3,items:[chg]})).status,200)
assert.equal((await send({version:4,items:[event('Anggaran',{mode:'Hapus',code:'5',desc:'ATK',note:'Uji',amt:0,before:5000,ref:chg.id})]})).status,422)
assert.equal(rows.length,4)
assert.equal(list[2].docs.length,2)
assert.notEqual(list[2].docs[0].id,list[2].docs[1].id)
assert.equal(list[2].docs[0].data,undefined)
let extra=event('Bukti',{ref:list[2].id,docs:[{name:'tambahan.pdf',data:'data:application/pdf;base64,JVBERi0='}]})
assert.equal((await send({version:4,items:[extra]})).status,200)
assert.equal((await send({version:5,items:[event('Bukti',{ref:list[2].id,docs:[{name:'rusak.pdf',data:'data:application/pdf;base64,YWJj'}]})]})).status,422)
assert.equal(rows.length,5)
console.log('Pemisahan data, tambah berkas dan penolakan berkas rusak lolos')
