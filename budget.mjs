export function budgets(events,until='9999-12-31'){
 const latest={},rows=[]
 for(const e of events){
  if(e.op!=='Anggaran'||e.date>until)continue
  const old=latest[e.code]
  const mode=e.mode||(old?'Perubahan lama':'Pagu awal')
  rows.push({...e,mode,before:e.before??old?.amt??0})
  if(!old||old.date<=e.date)latest[e.code]=e
 }
 const active=Object.fromEntries(Object.entries(latest).filter(([,e])=>e.mode!=='Hapus'))
 return {active,rows}
}
export function blocked(s,code){
 if(s.tx.some(t=>!t.void&&t.code===code&&[1,6].includes(t.kind)))return 'Ada belanja atau SPJ aktif pada rekening ini.'
 return ''
}
export function checkBudget(s,e){
 const old=s.bud[e.code],mode=e.mode||'Tambah'
 const check=(v,m)=>{if(!v)throw Error(m)}
 check(['Tambah','Koreksi','Revisi','Hapus'].includes(mode),'Pilih tindakan pagu yang sesuai')
 check(typeof e.code==='string'&&/^\d+(?:\.\d+)*$/.test(e.code),'Kode rekening tidak valid')
 check(typeof e.note==='string'&&e.note.trim(),'Isi dasar atau alasan perubahan')
 const last=s.events.filter(x=>x.op==='Anggaran'&&x.code===e.code).sort((a,b)=>a.date.localeCompare(b.date)).at(-1)
 check(!last||last.date<=e.date,'Pilih periode perubahan terakhir atau sesudahnya')
 if(mode==='Tambah'){
  check(!old,'Kode sudah ada. Gunakan Edit atau Revisi di baris rekening.')
  check(e.amt>0,'Pagu awal harus lebih dari nol')
  return
 }
 check(old&&old.id===e.ref&&old.amt===e.before,'Pagu sudah berubah. Muat ulang buku.')
 if(mode==='Hapus'){
  const reason=blocked(s,e.code)
  check(!reason,reason)
  check(e.amt===0&&e.desc===old.desc,'Data hapus tidak sesuai')
 }else{
  check(e.amt!==old.amt||e.desc!==old.desc,'Belum ada perubahan')
  check(mode!=='Revisi'||e.amt!==old.amt,'Masukkan pagu baru sesuai dokumen revisi')
  check(mode!=='Koreksi'||e.amt>0,'Gunakan Hapus untuk menghapus rekening')
 }
}
