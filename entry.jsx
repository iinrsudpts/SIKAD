import {useState} from 'react'
import {Money} from './components.jsx'
import {taxTypes,compute,directory,impact,nextNo} from './finance.mjs'
import {types} from './core.mjs'
import {words,format} from './rupiah.mjs'
import {Plus,Paperclip,Download} from 'lucide-react'
const rp=v=>'Rp'+format(v)
export function Contact({Field,a={}}){
 return <><Field n="address" l="Alamat" v={a.address} optional/><div className="pair"><Field n="identity" l="Identitas pajak uji" v={a.identity} optional/><Field n="paybank" l="Bank penerima" v={a.paybank} optional/><Field n="account" l="Nomor rekening penerima" v={a.account} optional/><Field n="holder" l="Atas nama" v={a.holder} optional/></div></>
}
export function Master({s,show,closed}){
 const {map,units}=directory(s)
 const [q,Q]=useState('')
 return <section><div className="row"><h3>Penyedia dan unit</h3><button className="primary" disabled={!s.start||closed} onClick={()=>show({})}><Plus/> Tambah data</button></div>
 <p>Nama dari transaksi otomatis tersedia di sini. Lengkapi data sekali agar terisi pada pembayaran berikutnya. Perubahan berlaku untuk transaksi baru.</p>
 <input placeholder="Cari penyedia…" value={q} onChange={e=>Q(e.target.value)}/>
 {[...map.values()].filter(a=>a.party.toLowerCase().includes(q.toLowerCase())).map(a=><div key={a.party} className="person"><div><strong>{a.party}</strong><small>{a.unit||'Unit belum dipilih'} · {a.paybank||'Bank belum diisi'} {a.account}</small></div><button disabled={closed} onClick={()=>show(a)}>Lengkapi / edit</button></div>)}
 <h3 style={{marginTop:24}}>Unit yang tersedia</h3><p>{units.join(' • ')||'Belum ada unit.'}</p></section>
}
function TaxLines({lines,set}){
 function update(i,p){set(lines.map((x,j)=>i===j?{...x,...p}:x))}
 return <div className="tax"><div className="row"><strong>Potongan pajak</strong><button type="button" disabled={lines.length>=6} onClick={()=>set([...lines,{key:crypto.randomUUID(),type:taxTypes.find(t=>!lines.some(x=>x.type===t)),value:0}])}><Plus/>Tambah potongan</button></div>
 {!lines.length&&<small>Lewati bila tidak ada potongan.</small>}
 {lines.map((x,i)=><div key={x.key} className="taxitem"><div className="pair"><label>Jenis<select value={x.type} onChange={e=>update(i,{type:e.target.value})}>{taxTypes.map(t=><option key={t} disabled={lines.some(a=>a.type===t&&a!==x)}>{t}</option>)}</select></label>
 <label>Metode<select value={x.auto?'auto':'manual'} onChange={e=>update(i,{auto:e.target.value==='auto',value:0,base:0,rate:''})}><option value="manual">Isi nominal</option><option value="auto">Hitung dari dasar dan tarif</option></select></label></div>
 {x.auto?<div className="pair"><Money l="Dasar pengenaan" onValue={base=>update(i,{base})}/><label>Tarif (%)<input required inputMode="decimal" value={x.rate||''} placeholder="Contoh 1,5" onChange={e=>update(i,{rate:e.target.value})}/></label></div>:<Money l="Nilai potongan" onValue={value=>update(i,{value})}/>}
 <div className="row"><strong>{rp(lineValue(x))}</strong><button type="button" className="danger" onClick={()=>set(lines.filter(v=>v!==x))}>Hapus baris</button></div></div>)}
 {lines.length>0&&<small>Gunakan tarif sesuai dokumen uji. Hasil otomatis dibulatkan ke rupiah terdekat.</small>}</div>
}
function lineValue(x){try{return x.auto?compute(x):x.value}catch{return 0}}
export function Entry({s,c,view,Field,k,y,first,end,month}){
 const {map,units}=directory(s),bud=Object.values(view.bud)
 const [party,P]=useState(''),[unit,U]=useState(''),[via,V]=useState('Bank'),[amt,A]=useState(0),[lines,L]=useState([]),[q,Q]=useState(''),[code,C]=useState(bud[0]?.code||'')
 const choices=bud.filter(a=>(a.code+' '+a.desc).toLowerCase().includes(q.toLowerCase()))
 const selected=choices.find(a=>a.code===code)||choices[0],a=map.get(party)
 const tax=lines.map(x=>({type:x.type,value:lineValue(x),...(x.auto?{base:x.base,rate:x.rate}:{})}))
 const cut=tax.reduce((v,t)=>v+t.value,0),z=impact(c,view.bud,selected?.code,via,amt,cut)
 const today=new Date().toLocaleDateString('sv-SE'),min=s.start>first?s.start:first
 return <><div className="pair"><Field n="date" type="date" l="Tanggal" min={min} max={end} v={today>=min&&today<=end?today:min}/><Field n="no" l="Nomor bukti" v={nextNo(s,y)}/></div>
 {[4,6,7].includes(k)&&<Field n="ref" l="Referensi dan sisa" opt={[['','Pilih transaksi asal'],...Object.entries(k===4?c.due:c.pan).filter(([,v])=>v>0).map(([id,v])=>[id,(s.tx.find(t=>t.id===id)?.no||'Saldo awal')+' • '+rp(v)])]}/>}
 {[1,6].includes(k)&&<><label>Cari rekening<input value={q} onChange={e=>Q(e.target.value)} placeholder="Kode atau nama rekening"/></label><label>Rekening belanja<select name="code" required value={selected?.code||''} onChange={e=>C(e.target.value)}>{choices.length?choices.map(x=><option key={x.code} value={x.code}>{x.code} • {x.desc} • sisa {rp(x.amt-(c.used[x.code]||0))}</option>):<option value="">Tidak ada rekening yang sesuai</option>}</select></label></>}
 <Field n="desc" l="Uraian transaksi"/>
 <div className="pair"><label>Pihak / penyedia<input required={[1,5,6].includes(k)} name="party" list="parties" value={party} onChange={e=>{let v=e.target.value;P(v);if(map.get(v)?.unit)U(map.get(v).unit)}}/><datalist id="parties">{[...map.keys()].map(v=><option key={v}>{v}</option>)}</datalist></label>
 <label>Unit<input required={[1,5,6].includes(k)} name="unit" value={unit} onChange={e=>U(e.target.value)} list="units"/><datalist id="units">{units.map(v=><option key={v}>{v}</option>)}</datalist></label></div>
 {k===1&&a&&<div className="preview"><small>Data penyedia • {a.paybank||'Bank belum diisi'} {a.account} {a.holder}</small>{['account','holder','address','identity','paybank'].map(key=><input type="hidden" key={key} name={key} value={a[key]||''}/>)}</div>}
 {![2,3,6].includes(k)&&<label>Metode pembayaran<select name="via" value={via} onChange={e=>V(e.target.value)}><option value="Bank">Bank {s.bankname||''}</option><option>Tunai</option></select></label>}
 <Money n="amt" l={k===1?'Nilai bruto':'Nilai transaksi'} onValue={A}/>
 {k===1&&<><TaxLines lines={lines} set={L}/><input type="hidden" name="taxes" value={JSON.stringify(tax)}/><input type="hidden" name="cut" value={cut}/>
 <div className="preview live" aria-live="polite"><small>Neto dibayarkan</small><b>{rp(z.net)}</b>
 {[['Potongan',rp(cut)],['Sisa pagu',rp(z.available)+' → '+rp(z.remaining)],['Saldo '+via.toLowerCase(),rp(z.balance)+' → '+rp(z.after)]].map(([l,v])=><div key={l} className="row"><span>{l}</span><strong>{v}</strong></div>)}
 {Math.min(z.remaining,z.after,z.net)<0&&<strong className="danger">Periksa potongan, saldo dan sisa pagu.</strong>}</div></>}
 {k===4&&<Field n="note" l="Jenis pajak dan NTPN"/>}</>
}
export function Attachments({Field,place}){
 const [names,N]=useState([])
 return <><Field n="place" l="Lokasi arsip fisik (opsional)" optional v={place}/><label>Lampiran digital • PDF, JPG, PNG<input type="file" multiple name="upload" accept=".pdf,.jpg,.jpeg,.png" onChange={e=>N([...e.target.files].map(f=>f.name))}/><small>Maksimal 5 berkas, 5 MB per berkas, total 10 MB. Lampiran sebelumnya tetap tersedia.</small></label>{names.map((n,i)=><small key={i}><Paperclip/> {n}</small>)}</>
}
export async function readDocs(files){
 const list=files.filter(f=>f.size)
 if(list.length>5||list.reduce((a,f)=>a+f.size,0)>10485760)throw Error('Maksimal 5 berkas dan total 10 MB. Tambahkan sisanya melalui Arsipkan.')
 return Promise.all(list.map(async f=>{
 if(f.size>5242880||!['image/jpeg','image/png','application/pdf'].includes(f.type))throw Error('Gunakan PDF, JPG atau PNG hingga 5 MB per berkas')
 let data=await new Promise((resolve,reject)=>{let r=new FileReader;r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f)})
 return {name:f.name,id:crypto.randomUUID(),data}
 }))
}
export function Document({t,s,Table,book,evidence}){
 async function get(d){try{let link=document.createElement('a');link.href=await evidence(book,d.id);link.download=d.name;link.click()}catch(e){alert(e.message)}}
 return <><h3>RSUD dr. Achmad Diponegoro Putussibau</h3><h2>{t.kind===1?'Kuitansi pembayaran':types[t.kind]}</h2><p>DRAF UJI • {t.no} • {t.date}</p>
 <Table data={[['Keterangan','Rincian'],['Uraian',t.desc],['Pihak',t.party],['Unit',t.unit],['Kode rekening',t.code],['Metode',t.kind===2?'Tarik tunai':t.kind===3?'Setor tunai':t.kind===6?'SPJ':t.via],...(t.account?[['Rekening penerima',[t.paybank,t.account,t.holder].filter(Boolean).join(' • ')]]:[]),['Referensi',s.tx.find(x=>x.id===t.ref)?.no||t.ref],['Nilai',t.amt],...(t.taxes||[]).map(x=>[x.type,x.value]),['Potongan pajak',t.cut],['Neto',t.amt-t.cut],['Terbilang neto',words(t.amt-t.cut)],['Arsip fisik',t.place],['Berkas',t.docs.map(d=>d.name).join(', ')],['Status',t.void?'Batal • '+t.void:'Tercatat']]}/>
 <div className="only signatures"><div>Penerima<br/><br/><br/>{t.party}</div><div>Bendahara Pengeluaran<br/><br/><br/>{s.name}<br/>{s.nip}</div></div>
 <div className="hide downloads">{t.docs.map(d=><button key={d.id} onClick={()=>get(d)}><Download/>{d.name}</button>)}</div></>
}
