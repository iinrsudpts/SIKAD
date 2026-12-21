import {taxes} from './finance.mjs'
import {budgets,checkBudget} from './budget.mjs'
export const types=['Dana masuk','Belanja','Tarik tunai','Setor tunai','Setor pajak','Beri panjar','SPJ panjar','Kembali panjar']
export function state(events){
 let s={bank:0,cash:0,tax:0,advance:0,name:'',nip:'',bud:budgets(events).active,tx:[],checks:{},lock:'',events}
 for(let e of events){
 if(e.op==='Profil')Object.assign(s,{name:e.name,bankname:e.bankname,nip:e.nip,bank:e.bank,cash:e.cash,tax:e.tax,advance:e.advance,start:e.date})
 if(e.op==='Transaksi')s.tx.push({...e,file:e.docs?.[0]?.id||e.file,docs:[...(e.docs||[])]})
 if(e.op==='Batal')s.tx.find(t=>t.id===e.ref).void=e.reason
 if(e.op==='Bukti'){let a=s.tx.find(t=>t.id===e.ref);a.docs.push(...(e.docs||[]));a.place=e.place||a.place;a.file=a.docs[0]?.id||a.file}
 if(e.op==='Periksa')s.checks[e.date]=e
 if(e.op==='Tutup')s.lock=e.date
 }
 s.tx.sort((a,b)=>a.date.localeCompare(b.date));return s
}
export function calc(s,end='9999-99-99'){
 let {bank,cash,tax,advance}=s,spent=0,used={},rows=[],due={awal:tax},pan={awal:advance},income=0
 for(let t of s.tx){
 if(t.void||t.date>end)continue
 let {kind:k,amt:a,cut:p=0,id,ref,code}=t,db=0,dc=0,dt=0,dp=0,cost=0
 let move=n=>t.via==='Bank'?db+=n:dc+=n
 if(k===0){move(a);income+=a}
 if(k===1||k===6){cost=a;spent+=a;used[code]=(used[code]||0)+a}
 if(k===1){move(p-a);dt=p;due[id]=p}
 if(k===2){db=-a;dc=a}
 if(k===3){db=a;dc=-a}
 if(k===4){move(-a);dt=-a;due[ref]-=a}
 if(k===5){move(-a);dp=a;pan[id]=a}
 if(k===6||k===7){dp=-a;pan[ref]-=a;if(k===7)move(a)}
 bank+=db;cash+=dc;advance+=dp;tax+=dt
 let err=m=>{throw Error(t.no+' • '+m)}
 if(bank<0||cash<0)err('Saldo bank atau tunai tidak cukup')
 if(k===4&&!(due[ref]>=0)||k>=6&&!(pan[ref]>=0))err('Saldo referensi tidak mencukupi')
 if(cost&&!(used[code]<=s.bud[code]?.amt))err('Pagu terlampaui atau kode belum tersedia')
 if(!Number.isSafeInteger(bank+cash+spent+advance+tax))err('Periksa nominal')
 rows.push({...t,db,dc,dt,dp,cost,bank,cash,advance,tax,bal:bank+cash,incoming:Math.max(db+dc,0)+p,out:Math.max(-db-dc,0)+p})
 }
 return {bank,cash,tax,advance,spent,used,rows,due,pan,income,bal:bank+cash}
}
export function apply(events,e,y,legacy=false){
 const ok=(v,m)=>{if(!v)throw Error(m)},money=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e14
 let s=state(events)
 ok(!events.some(x=>x.id===e.id),'Catatan sudah tersimpan. Muat ulang buku.')
 ok(typeof e.date==='string'&&e.date.startsWith(y+'-')&&/^\d{4}-\d\d-\d\d$/.test(e.date)&&new Date(e.date).toISOString().slice(0,10)===e.date,'Tanggal tidak sesuai tahun buku')
 let month=e.date.slice(0,7)
 ok(month>s.lock,'Periode sudah ditutup')
 ok(e.op==='Profil'||s.start,'Atur saldo awal terlebih dahulu')
 if(s.start)ok(e.date>=s.start,'Sebelum tanggal awal')
 if(e.docs!==undefined)ok(['Bukti','Transaksi'].includes(e.op)&&Array.isArray(e.docs)&&e.docs.length<=5&&e.docs.every(d=>typeof d.name==='string'&&d.name.length<=180&&typeof d.id==='string'&&d.id.length<=64),'Lampiran tidak valid')
 if(e.taxes!==undefined)ok(e.op==='Transaksi'&&e.kind===1&&taxes(e.taxes)===e.cut,'Jumlah potongan berbeda')
 for(let [field,v] of Object.entries(e))if(!['docs','taxes'].includes(field))ok(typeof v==='number'||typeof v==='string'&&(v.length<=400||v===e.file&&v.length<7100000),'Data tidak valid')
 switch(e.op){
 case 'Master':ok(e.party||e.unit,'Isi minimal penyedia atau unit');break
 case 'Profil':ok(!s.start&&e.name&&[e.cash,e.bank,e.tax,e.advance].every(money)&&e.tax<=e.bank+e.cash,'Periksa profil dan saldo awal');break
 case 'Anggaran':if(!legacy||e.mode)checkBudget(s,e);ok(money(e.amt)&&/^\d[\d.]*$/.test(e.code)&&typeof e.desc==='string'&&e.desc.trim(),'Periksa kode dan anggaran');break
 case 'Transaksi':
 ok(types[e.kind]&&Number.isInteger(e.kind)&&money(e.amt)&&e.amt&&money(e.cut)&&e.cut<=e.amt&&(e.kind===1||!e.cut)&&e.desc&&e.no&&!e.void&&['Bank','Tunai'].includes(e.via),'Periksa nominal, metode dan uraian')
 ok(!s.tx.some(t=>t.no.toLowerCase()===e.no.toLowerCase()),'Nomor bukti sudah dipakai');break
 case 'Bukti':case 'Batal':ok(s.tx.some(t=>t.id===e.ref&&t.date===e.date&&!t.void)&&(e.op==='Batal'?e.reason:e.docs?.length||e.file||e.place),'Referensi atau alasan tidak valid');break
 case 'Periksa':case 'Tutup':{
 let c=calc(s,e.date),check=s.checks[e.date]
 ok(e.date===new Date(Date.UTC(+y,+month.slice(-2),0)).toISOString().slice(0,10),'Gunakan akhir bulan')
 if(e.op==='Periksa')ok(money(e.cash)&&money(e.bank),'Periksa nominal')
 else{
 ok(check&&c.bank===check.bank&&c.cash===check.cash,'Rekonsiliasi belum sesuai')
 ok(month===(s.lock?new Date(Date.UTC(+y,+s.lock.slice(5,7),1)).toISOString().slice(0,7):s.start.slice(0,7)),'Tutup bulan secara berurutan')
 ok(c.rows.every(t=>t.file||t.place),'Lengkapi arsip digital atau lokasi bukti fisik')
 }break}
 default:throw Error('Aksi tidak dikenal')
 }
 let all=[...events,e];let final=state(all);calc(final)
 if(e.op==='Transaksi'||e.op==='Anggaran'){
 let limits={},totals={},cancelled=new Set(final.tx.filter(x=>x.void).map(x=>x.id))
 for(let a of all.filter(x=>x.op==='Anggaran'||x.op==='Transaksi').sort((a,b)=>a.date.localeCompare(b.date)||(a.op===b.op?0:a.op==='Anggaran'?-1:1))){
 if(a.op==='Anggaran')limits[a.code]=a.amt
 else if([1,6].includes(a.kind)&&!cancelled.has(a.id))totals[a.code]=(totals[a.code]||0)+a.amt
 else continue
 ok((totals[a.code]||0)<=limits[a.code],'Pagu pada tanggal transaksi tidak cukup')
 }
 }
 return all
}
export function demo(){
let l=[],add=e=>{e.id='contoh'+l.length;e.at=e.date+'T03:00:00Z';l=apply(l,e,'2026');return e.id}
let date='2026-01-01'
add({op:'Profil',date,bank:130000000,cash:5000000,tax:0,advance:0,name:'Bendahara Contoh',nip:'—'})
;['Obat dan bahan medis','Jasa pelayanan','Operasional','Pemeliharaan'].forEach((desc,i)=>add({op:'Anggaran',note:'RBA simulasi',date,desc,code:'5.0'+i,amt:[480,360,240,120][i]*1e6}))
let tx=(d,kind,amt,desc,i=0,party='RSUD',cut=0)=>add({op:'Transaksi',date:'2026-'+d,no:'BK-'+String(l.length).padStart(4,'0'),kind,amt:amt*1e6,cut,via:'Bank',desc,party,code:kind===1?'5.0'+i:'',unit:['Farmasi','Pelayanan','Umum','IPSRS'][i],place:'Map simulasi '+d})
;[48,56,39,51,65,42,72,54,68,50,66,45].forEach((v,i)=>{
 let m=String(i+1).padStart(2,'0')
 tx(m+'-01',0,v+6,'Pemindahbukuan dana BLUD')
 tx(m+'-03',1,v*0.5,'Pengadaan obat rutin',0,'PT Farmasi Contoh')
 tx(m+'-05',1,Math.round(v*0.3),'Jasa pelayanan medis',1,'Tim pelayanan')
 tx(m+'-07',1,Math.round(v*0.2),'Kebutuhan operasional',2,'CV Contoh')
})
tx('12-10',2,3,'Penarikan kas operasional')
tx('12-12',5,4,'Panjar kegiatan pelatihan',1,'Tim Diklat')
tx('12-14',1,8.5,'Pemeliharaan alat kesehatan',3,'CV Teknik Contoh')
tx('12-15',1,12.5,'Pembelian bahan medis habis pakai',0,'PT Farmasi Contoh',250000)
return l}
