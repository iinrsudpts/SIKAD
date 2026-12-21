import {useState} from 'react'
import {digits,words,format} from './rupiah.mjs'
import {blocked,budgets} from './budget.mjs'
const rp=n=>'Rp'+format(n)
export function Money({n,l,v='',min=0,onValue}){
 const [value,set]=useState(String(v)),[error,fail]=useState('')
 function update(el,raw,position){
   try{
    const x=digits(raw)
    onValue?.(+x);set(x);fail('');el.setCustomValidity('')
    const str=format(x)
    el.value=str
    let i=str.length
    for(let count=position;count>0&&i>0;){if(/\d/.test(str[--i]))count--}
    el.setSelectionRange(i,i)
   }catch(e){onValue?.(0);fail(e.message);el.setCustomValidity(e.message);set('');el.value=''}
 }
 return <label>{l.replace(' (Rp)','')}
 <span className="money">Rp<input type="text" inputMode="numeric" autoComplete="off" required placeholder="0" defaultValue={format(v)}
 onFocus={e=>{if(e.target.value==='0')e.target.select()}}
 onPaste={e=>{e.preventDefault();update(e.target,e.clipboardData.getData('text'),0)}}
 onChange={e=>{let el=e.target,raw=el.value
 let right=raw.slice(el.selectionStart).replace(/\D/g,'').length
 update(el,/^[\d.]*$/.test(raw)?raw.replaceAll('.',''):raw,right)}}/></span>
 <small className={error?'error':''} aria-live="polite">{error||(value===''?'Masukkan nominal':words(+value))}</small>
 <input type="hidden" name={n} value={value}/></label>
}
export function BudgetTable({s,view,c,closed,edit,Table,stop}){
 const [key,filter]=useState('')
 const matches=a=>(a.code+' '+a.desc).toLowerCase().includes(key.toLowerCase())
 let list=Object.values(view.bud).filter(matches),history=budgets(s.events,stop).rows.filter(matches).reverse()
 return <>
 <p>Gunakan Edit untuk koreksi salah input dan Revisi untuk perubahan berdasarkan dokumen resmi. Pilih bulan berlakunya perubahan.</p>
 <input type="search" onChange={e=>filter(e.target.value)} placeholder="Cari kode atau nama rekening" style={{marginBottom:14}}/><div className="budgetlist"><Table data={[['Kode','Rekening','Pagu','Realisasi','Sisa','Tindakan'],...list.map(a=>{
 let used=c.used[a.code]||0,reason=blocked(s,a.code),locked=closed||a.id!==s.bud[a.code]?.id
 return [a.code,a.desc,a.amt,used,a.amt-used,locked?<small>{closed?'Bulan terkunci':'Pilih periode terbaru'}</small>:<><div className="actions">{['Koreksi','Revisi','Hapus'].map(mode=><button type="button" key={mode} className={mode==='Hapus'?'danger':''} disabled={mode==='Hapus'&&!!reason} onClick={()=>edit(mode,a)}>{mode==='Koreksi'?'Edit':mode}</button>)}</div>{reason&&<small>Hapus terkunci • Sudah digunakan</small>}</>]
 })]}/></div>
 <h3 style={{marginTop:28}}>Riwayat pagu</h3><p>Perubahan hingga periode terpilih. Rekening yang dihapus tetap tercatat di sini.</p>
 <Table data={[['Tanggal berlaku','Kode','Tindakan','Sebelum','Sesudah','Dasar / alasan','Waktu WIB','Pengguna'],...history.map(a=>[a.date,a.code,a.mode,a.before,a.amt,a.note||'—',new Date(a.at).toLocaleString('id-ID',{timeZone:'Asia/Pontianak'}),s.name+' • '+(a.actor||'').slice(0,8)])]}/>
 </>
}
export function Preview({o,onBack,busy}){
 let labels={bank:'Bank',cash:'Tunai',advance:'Panjar',tax:'Pajak',amt:o.mode?'Pagu baru':'Nilai bruto',cut:'Potongan pajak'}
 return <><h3>Periksa sebelum menyimpan</h3><p>{o.date} · {o.mode||o.op} {o.code||o.no||''}</p><p>{o.desc||o.name||o.party} {o.note&&' • '+o.note}</p>
  {o.op==='Transaksi'&&<div className="preview"><strong>{o.party||'Mutasi kas'} • {o.unit} {o.kind===6?'':o.kind===2?'Bank ke tunai':o.kind===3?'Tunai ke bank':o.via}</strong><small>{o.no} • {o.docs.length} lampiran {o.place}</small>{o.docs.map(d=><small key={d.id}>{d.name}</small>)}{o.taxes?.map(x=><p key={x.type}>{x.type} • {rp(x.value)}</p>)}</div>}
 {o.before!==undefined&&<p>Pagu sebelumnya <strong>{rp(o.before)}</strong></p>}
 {o.mode==='Hapus'?<p className="danger">Rekening akan dihapus dari daftar aktif. Riwayatnya tetap tersimpan.</p>:Object.keys(labels).filter(k=>o[k]!==undefined&&(k!=='cut'||o.kind===1)).map(k=><div className="preview" key={k}>{labels[k]}<b>{rp(o[k])}</b><small>{words(o[k])}</small></div>)}
 {o.before!==undefined&&o.mode!=='Hapus'&&<p>Selisih {o.amt>=o.before?'+':'−'}{rp(Math.abs(o.amt-o.before))}</p>}
 {o.kind===1&&<p>Pembayaran bersih <strong>{rp(o.amt-o.cut)}</strong></p>}
 <div className="budget-actions"><button type="button" disabled={busy} onClick={onBack}>Kembali</button><button type="submit" disabled={busy} className="primary">{busy?'Menyimpan…':o.mode==='Hapus'?'Ya, hapus':'Ya, simpan'}</button></div></>
}
