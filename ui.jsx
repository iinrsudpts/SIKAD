import {Money,BudgetTable,Preview} from './components.jsx'
import {apply} from './core.mjs'
import {useState as use,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {LayoutDashboard,Wallet,ArrowLeftRight,BookOpen,Files,Scale,FileChartColumn,History,Settings,Plus,Menu,X,ChevronRight,Database,Printer,Download,Landmark,Coins,HandCoins,ReceiptText,CalendarDays,Search,Activity,Hospital,ShieldCheck,HardDrive,ArrowDownLeft,ArrowUpRight,Paperclip} from 'lucide-react'
import {state,calc,types} from './core.mjs'
import {access,append,restore,login,file as evidence,backup} from './storage.mjs'
import {reports,report} from './reports.mjs'
import {save,excel} from './excel.mjs'
const hospital='RSUD dr. Achmad Diponegoro Putussibau',names=['Ringkasan','Transaksi','Anggaran','Buku kas','Pajak & panjar','Arsip bukti','Tutup buku','Laporan','Riwayat','Pengaturan'],icons=[LayoutDashboard,ArrowLeftRight,Wallet,BookOpen,HandCoins,Files,Scale,FileChartColumn,History,Settings],months='Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' '),rp=n=>'Rp'+n.toLocaleString('id-ID'),pad=n=>String(n).padStart(2,'0'),short=n=>+(n/1e6).toFixed(2)+' jt',sum=(a,k)=>a.reduce((v,t)=>v+t[k],0)
function Table({data}){return <div className="scroll"><table><thead><tr>{data[0].map((v,i)=><th key={i}>{v}</th>)}</tr></thead><tbody>{data.slice(1).map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j} className={typeof v==='number'?'num':''}>{typeof v==='number'?rp(v):v}</td>)}</tr>)}</tbody></table>{data.length===1&&<p>Belum ada catatan pada periode ini.</p>}</div>}
function Field({n,l,v='',type='text',opt,optional,min,max,list}){if(type==='number')return <Money {...{n,l,v,min}}/>;return <label>{l}{opt?<select name={n} defaultValue={v} required={!optional}>{opt.map(([a,b])=><option key={a} value={a}>{b}</option>)}</select>:<input name={n} type={type} required={!optional} defaultValue={v} min={min??(type==='number'?0:undefined)} max={max} maxLength={300} list={list}/>}</label>}
function App(){
 let [book,B]=use('demo2026'),[m,M]=use(+(localStorage.lastMonth||12)),[ev,E]=use(null),[page,P]=use(0),[modal,D]=use(''),[k,K]=use(1),[t,T]=use({}),[query,Q]=use(''),[filter,F]=use(''),[r,R]=use(0),[yearly,Y]=use(false),[menu,U]=use(false),[busy,W]=use(false),[msg,G]=use(''),[draft,A]=use(null),[edit,setEdit]=use({})
 useEffect(()=>{let live=true;access(book).then(a=>live&&E(a)).catch(e=>alert(e.message));return()=>live=false},[book])
 function go(p,n=0){P(p);D('');U(false);Q('');F('');R(n);Y(false);window.scrollTo(0,0)}
 function change(b){if(b===book){go(0);return}E(null);B(b);localStorage.lastBook=b;go(0)}
 function period(i){M(i);localStorage.lastMonth=i}
 if(!ev)return <p>Memuat jurnal… <button onClick={()=>location.reload()}>Masuk ulang</button></p>
 let y=book.slice(-4),demo=book==='demo2026',s=state(ev),month=y+'-'+pad(m),end=new Date(Date.UTC(+y,m,0)).toISOString().slice(0,10),first=month+'-01',annual=yearly&&page===7,stop=annual?y+'-12-31':end,from=annual?y+'-01-01':first,periodName=annual?'Tahun '+y:months[m-1]+' '+y,c=calc(s,stop),b=calc(s,from.slice(0,7)+'-00'),rows=c.rows.filter(a=>a.date>=from),view={...s,bud:state(ev.filter(e=>e.op!=="Anggaran"||e.date<=stop)).bud},bud=Object.values(view.bud),pagu=sum(bud,'amt'),pct=pagu?c.spent/pagu*100:0,closed=month<=s.lock,check=s.checks[end],match=check&&check.bank===c.bank&&check.cash===c.cash,missing=c.rows.filter(a=>!a.file&&!a.place).length
 let data=report(r,view,c,b,rows,stop),title=reports[r],selected=s.tx.find(a=>a.id===t.id)||t
 function budget(mode,a={}){A(null);setEdit({mode,a});D('Anggaran')}
 function add(kind=1){K(kind);D(s.start?'Transaksi':'Profil')}
 function detail(a){T(a);D('Detail')}
 function notify(a){G(a);setTimeout(()=>G(''),3400)}
 async function submit(e){
 e.preventDefault();if(busy)return;W(true)
 try{
 if(draft){
 let a=await append(book,ev.length,draft);E(a);D('');A(null)
 notify(demo?'Simulasi sementara':'Tersimpan di Supabase')
 if(modal==='Profil'){period(+draft.date.slice(5,7));go(2)}
 return
 }
 let f=new FormData(e.currentTarget),o={op:modal,id:crypto.randomUUID(),at:new Date().toISOString(),date:first}
 for(let [key,v] of f)if(typeof v==='string')o[key]=['amt','cash','bank','advance','tax','cut','kind'].includes(key)?+v:v.trim()
 if(modal==='Buku'){period(+o.date.slice(5,7));change(o.date.slice(0,4));return}
 if(modal==='Pulihkan'){let x=JSON.parse(await f.get('upload').text())
 if(!/^20\d\d$/.test(x.year)||x.app!=='SIKAD1')throw Error('Berkas tidak sesuai')
 if(x.year!==book||ev.length)throw Error('Pilih buku kosong dengan tahun yang sama terlebih dahulu.')
 if(!confirm('Impor ke buku '+book+'? Periksa tahun dan asal cadangan.'))return
 let imported=await restore(book,x.events);E(imported);go(0);notify('Cadangan telah diimpor. Periksa saldo dan arsip.');return}
 if(modal==='Anggaran'){
 o.mode=edit.mode
 if(s.start>first)o.date=s.start
 if(edit.mode!=='Tambah'){
  o.code=edit.a.code;o.before=edit.a.amt;o.ref=edit.a.id
  if(edit.a.date>o.date)o.date=edit.a.date
  if(edit.mode==='Hapus'){o.desc=edit.a.desc;o.amt=0}
 }
 }
 if(['Profil','Periksa','Transaksi','Anggaran'].includes(modal)){
  o.note=o.note||''
  if(o.op==='Transaksi'&&k===1&&o.cut>o.amt)throw Error('Potongan melebihi nilai bruto')
 }
 if(modal==='Transaksi'){o.kind=k;o.cut=o.cut||0;o.via=o.via||'Bank'}
 if(modal==='Bukti'&&!f.get('upload')?.size&&t.file)o.file=t.file;if(['Bukti','Batal'].includes(modal)){o.ref=t.id;o.date=t.date}
 if(['Tutup','Periksa'].includes(modal))o.date=end
 if(['Profil','Periksa','Transaksi','Anggaran'].includes(modal)){
 apply(ev,o,y)
 }
 let file=f.get('upload')
 if(file?.size){
 if(file.size>5242880||!['image/jpeg','image/png','application/pdf'].includes(file.type))throw Error('Gunakan PDF, JPG atau PNG hingga 5 MB')
 o.file=await new Promise((yes,no)=>{let fr=new FileReader;fr.onload=()=>yes(fr.result);fr.onerror=no;fr.readAsDataURL(file)})
 }
 if(['Profil','Periksa','Transaksi','Anggaran'].includes(modal)){
   A(o);e.target.closest('section').scrollTop=0;return
 }
 if(modal==="Bukti" &&!o.place)o.place=t.place||"";let a=await append(book,ev.length,o);E(a);D('');notify(demo?'Simulasi sementara':'Tersimpan di Supabase')
 if(modal==='Profil'){period(+o.date.slice(5,7));go(2)}
 }catch(e){alert(e.message)}finally{W(false)}
 }
 let chart=months.map((_,i)=>{let a=c.rows.filter(t=>+t.date.slice(5,7)===i+1);return [sum(a.filter(t=>t.kind===0),'amt'),sum(a,'cost')]}),max=Math.max(4,Math.ceil(Math.max(...chart.flat())/4e6)*4)
 function table(list){return <div className="scroll"><table><thead><tr>{['Transaksi','No. bukti','Tanggal','Metode','Nominal','Arsip',''].map((v,i)=><th key={i}>{v}</th>)}</tr></thead><tbody>{list.map(a=><tr key={a.id} onClick={()=>detail(a)} className="click"><td><div className="line"><i className={a.kind===0?'green':'gray'}>{a.kind===0?<ArrowDownLeft/>:<ArrowUpRight/>}</i><div><strong>{a.desc}</strong><small>{types[a.kind]} {a.void?'• Dibatalkan':''}</small></div></div></td><td>{a.no}</td><td>{a.date.slice(8)} {months[+a.date.slice(5,7)-1].slice(0,3)} {y}</td><td>{['Bank → tunai','Tunai → bank'][a.kind-2]||(a.kind===6?'Nontunai SPJ':a.via)}</td><td className={a.kind===0?'positive':''}><strong>{rp(a.amt)}</strong></td><td><span className={a.file||a.place?'badge':'badge warn'}>{a.file?'Digital':a.place?'Fisik':'Belum ada'}</span></td><td><ChevronRight/></td></tr>)}</tbody></table>{!list.length&&<p>Belum ada transaksi yang sesuai.</p>}</div>}
 let filtered=s.tx.filter(a=>a.date.startsWith(month)&&(filter===''||a.kind===+filter)&&[a.no,a.desc,a.party,a.unit,a.place,a.code].join(' ').toLowerCase().includes(query.toLowerCase())).reverse()
 const panel=(heading,body,action)=><section><div className="row"><h3>{heading}</h3>{action}</div>{body}</section>
 let tools=<div className="line hide"><button onClick={()=>excel('SIKAD-'+month,[[hospital],[title,periodName,demo?'SIMULASI':'DRAF'],...data,['Bendahara',s.name,s.nip]])}><Download/> Excel</button><button onClick={()=>window.print()}><Printer/> Cetak / PDF</button></div>
 let output=<><div className="only"><h3>{hospital}</h3><h2>{title}</h2>{periodName} • {demo?'SIMULASI':'DRAF'}</div><Table data={data}/><div className="only sign">Bendahara Pengeluaran<br/><br/><br/><br/>{s.name}<br/>NIP {s.nip}</div></>
 let balances=<div className="stats">{[['Saldo kas',c.bal,Wallet,'Bank + tunai'],['Saldo bank',c.bank,Landmark,'Rekening bendahara'],['Kas tunai',c.cash,Coins,'Uang di tangan'],['Realisasi bulan ini',sum(rows,'cost'),ReceiptText,rows.filter(t=>t.cost).length+' transaksi belanja']].map(([l,v,I,h],i)=><section key={l} className={'stat st'+i}><div className="line"><i><I/></i>{l}</div><b>{rp(v)}</b><small>{h}</small></section>)}</div>
 let copies=[]
 return <><aside className={menu?'open':''}><div className="logo"><i><Activity/></i>SIKAD</div><div className="org"><Hospital/><div>RSUD dr. Achmad<br/>Diponegoro<small>Putussibau</small></div></div>
 <nav>{names.map((name,i)=>{let I=icons[i];return <div key={i}>{[0,3,8].includes(i)&&<small>{i===0?'UTAMA':i===3?'PEMBUKUAN':'SISTEM'}</small>}<button className={page===i?'active':''} onClick={()=>go(i)}><I/>{name}</button></div>})}</nav>
 <div className="user line"><i>BP</i><div>Bendahara<small>Pengeluaran BLUD</small></div></div></aside>
 {menu&&<div className="shade" onClick={()=>U(false)}/>}
 <main><header><div className="line"><button className="mobile" onClick={()=>U(true)}><Menu/></button><span className="desktop">Bendahara Pengeluaran</span><span className="badge"><HardDrive/> Online</span></div><div className="line"><select aria-label="Buku" value={book} onChange={e=>e.target.value==='new'?D('Buku'):change(e.target.value)}><option value="demo2026">Simulasi 2026</option>{[...new Set([2025,2026,2027,+y])].sort().map(a=><option key={a} value={a}>Buku {a}</option>)}{copies.map((a,i)=><option key={a} value={a}>Salinan {i+1} • {a.slice(-4)}</option>)}<option value="new">Buka tahun lain</option></select><button onClick={()=>location.reload()}>Keluar</button><button title="Cadangan dan pengaturan" onClick={()=>go(9)}><Database/></button></div></header>
 <article><div className="row heading"><div><h1>{page===0?'Ringkasan keuangan':names[page]}</h1><span>{demo?'Simulasi sementara • ':''}{closed?'Buku ditutup':'Buku terbuka'} · {periodName}</span></div><div className="line"><div className="date"><CalendarDays/><select aria-label="Bulan" value={m} onChange={e=>period(+e.target.value)}>{months.map((v,i)=><option key={v} value={i+1}>{v} {y}</option>)}</select></div><button className="primary" onClick={()=>add()} disabled={closed}><Plus/>{s.start?'Transaksi baru':'Atur saldo awal'}</button></div></div>
 {!s.start&&<section><h3>Mulai pembukuan {y}</h3><p>Isi identitas dan saldo awal, lalu tambahkan pagu RBA/DPA sebelum mencatat belanja. Gunakan data uji selama tahap pengembangan.</p><button onClick={()=>D('Pulihkan')}>Impor cadangan</button></section>}
 {page===0&&<>{balances}<div className="grid">{panel('Arus dana',<><div className="legend"><span>Dana masuk</span><span>Belanja</span><small>Dalam juta rupiah</small></div><div className="chart">{[4,3,2,1,0].map(a=><div key={a} className="tick" style={{bottom:a*25+'%'}}><span>{max*a/4}</span></div>)}{chart.map((pair,i)=><button key={i} title={months[i]+' • Masuk '+rp(pair[0])+' • Belanja '+rp(pair[1])} onClick={()=>period(i+1)}>{pair.map((v,j)=><em key={j} style={{height:v/1e6/max*100+'%'}}/>)}<small className={i+1===m?'positive':''}>{months[i].slice(0,3)}</small></button>)}</div></>,<small>Jan – {months[m-1].slice(0,3)} {y}</small>)}
 {panel('Realisasi anggaran',<><div className="donut" style={{background:'conic-gradient(#078577 '+pct+'%,#e8efef 0)'}}><div><b>{pct.toFixed(1).replace('.',',')}%</b><small>Terpakai</small></div></div><div className="row"><span>Realisasi</span><strong>{rp(c.spent)}</strong></div><div className="row"><span>Sisa pagu</span><strong>{rp(pagu-c.spent)}</strong></div></>,<button className="link" onClick={()=>go(2)}>Rincian</button>)}</div>
 {panel('Transaksi terbaru',table([...rows].reverse().slice(0,5)),<button className="link" onClick={()=>go(1)}>Lihat semua</button>)}
 {panel('Perlu ditinjau',<div className="line wrap"><button onClick={()=>go(4,12)}>Pajak {rp(c.tax)}</button><button onClick={()=>go(4,13)}>Panjar {rp(c.advance)}</button><button onClick={()=>go(5)}>{missing} tanpa bukti sampai bulan ini</button></div>)}</>}
 {(page===1||page===5)&&panel(page===1?'Daftar transaksi':'Bukti digital dan fisik',<><div className="line wrap"><input placeholder="Cari uraian, nomor, pihak, unit…" value={query} onChange={e=>Q(e.target.value)}/><select onChange={e=>F(e.target.value)} value={filter}><option value="">Semua jenis</option>{types.map((a,i)=><option key={i} value={i}>{a}</option>)}</select></div><p>Pilih baris untuk melihat dokumen, arsip atau membatalkan transaksi.</p>{table(filtered)}</>)}
 {page===2&&panel('Pagu RBA / DPA',<BudgetTable {...{s,view,c,closed,Table,stop}} edit={budget}/>,<button disabled={closed||!s.start||end<s.start} onClick={()=>budget('Tambah')}><Plus/> Tambah pagu</button>)}
 {[3,4,7].includes(page)&&panel(title,<><div className="line wrap hide"><select value={r} onChange={e=>R(+e.target.value)}>{reports.map((v,i)=>(page===7||page===3&&i<5||page===4&&[3,4,12,13].includes(i))&&<option key={i} value={i}>{v}</option>)}</select>{page===7&&<select value={+yearly} onChange={e=>Y(!!+e.target.value)}><option value={0}>Bulanan</option><option value={1}>Tahunan</option></select>}</div><p className="hide">Draf internal • {periodName} • Nilai dalam rupiah</p>{output}</>,tools)}
 {page===6&&panel('Rekonsiliasi akhir bulan',<><Table data={report(10,s,c,b,rows,end)}/><p>{match?'Saldo cocok':check?'Ada selisih kas atau bank':'Belum diperiksa'} · {missing} transaksi tanpa arsip sampai akhir bulan.</p><p>Tutup berurutan sejak bulan awal. Desember menutup tahun buku. Setelah ditutup, transaksi tidak bisa diubah.</p><div className="line wrap"><button disabled={closed||!s.start} onClick={()=>D('Periksa')}>Periksa kas dan bank</button><button disabled={!match||closed||!!missing} className="primary" onClick={()=>D('Tutup')}>Tutup {periodName}</button><button onClick={()=>go(7,10)}>Berita acara</button></div></>)}
 {page===8&&panel('Riwayat pencatatan',<Table data={[['Waktu pencatatan','Aksi','Tanggal buku','Rujukan','Keterangan'],...[...ev].reverse().map(a=>[new Date(a.at).toLocaleString('id-ID'),a.mode||a.op,a.date,a.no||a.code||s.tx.find(x=>x.id===a.ref)?.no||'—',[a.desc,a.before!==undefined?rp(a.before)+' menjadi '+rp(a.amt):a.amt?rp(a.amt):'',a.reason,a.note,a.place].filter(Boolean).join(' • ')])]}/>)}
 {page===9&&<>{panel('Buku dan cadangan',<><p>{hospital}<br/>{s.name||'Profil belum diisi'} · {s.nip||'—'} · {ev.length} catatan</p><p>Buku kerja disimpan di Supabase. Simulasi hilang setelah halaman dimuat ulang. Impor hanya ke buku kosong dengan tahun yang sama. Cadangan mencakup lampiran dan belum terenkripsi. Simpan di tempat aman.</p><div className="line wrap"><button onClick={()=>D('Buku')}>Pilih tahun</button><button className="primary" disabled={demo||!ev.length} onClick={async()=>{try{save('SIKAD-'+y+'-'+Date.now()+'.json',await backup(book))}catch(e){alert(e.message)}}}><Download/> Cadangkan buku</button><button onClick={()=>D('Pulihkan')}>Impor ke buku kosong</button></div>{demo&&<p>Cadangan hanya tersedia untuk buku kerja. Simulasi terpisah dari data kerja.</p>}</>)}{panel('Panduan singkat',<p>Pilih Buku {y} di kanan atas. Di Anggaran pilih Edit untuk koreksi atau Revisi untuk perubahan resmi. Periksa nominal dan terbilang sebelum menyimpan. Isi saldo awal dan pagu. Catat dana masuk, belanja, mutasi, pajak atau panjar lewat Transaksi baru. Pilih baris untuk mencetak bukti dan menambah lampiran. Periksa saldo akhir dengan rekening koran dan kas fisik sebelum menutup bulan. Semua format masih perlu validasi RSUD.</p>)}</>}
 </article></main>
 {msg&&<div className="toast">{msg}</div>}
 {modal&&<div className="overlay"><section className="modal"><div className="row hide"><h3>{{Profil:'Profil dan saldo awal',Buku:'Pilih bulan dan tahun',Transaksi:'Transaksi baru',Anggaran:edit.mode+' pagu',Batal:'Pembatalan transaksi',Bukti:'Tambah bukti',Tutup:'Konfirmasi tutup buku',Periksa:'Pemeriksaan kas',Pulihkan:'Impor cadangan'}[modal]||t.no}</h3><button disabled={busy} onClick={()=>{D('');A(null)}}><X/></button></div>
 {modal==='Detail'?<><h3>{hospital}</h3><h2>{t.kind===1?'Kuitansi pembayaran':types[t.kind]}</h2><p>{demo?'SIMULASI':'DRAF'} • {t.no} • {t.date}</p><Table data={[['Keterangan','Rincian'],['Uraian',t.desc],['Pihak',t.party],['Unit',t.unit],['Kode rekening',t.code],['Referensi',s.tx.find(x=>x.id===t.ref)?.no||t.ref],['Nilai',t.amt],['Potongan pajak',t.cut],['Neto',t.amt-t.cut],['Arsip fisik',t.place],['Status',t.void?'Batal • '+t.void:'Tercatat']]}/><p className="only sign">Bendahara Pengeluaran<br/><br/><br/>{s.name}</p><div className="line wrap hide"><button onClick={()=>window.print()}><Printer/> Cetak bukti</button>{selected.file&&<button onClick={async()=>{try{let u=await evidence(book,selected.file),el=document.createElement('a');el.href=u;el.download=t.no+'.'+u.split(';')[0].split('/')[1];el.click()}catch(e){alert(e.message)}}}>Unduh bukti</button>}{!closed&&!t.void&&<><button onClick={()=>D('Bukti')}>Arsipkan</button><button onClick={()=>D('Batal')}>Batalkan transaksi</button></>}</div></>:<><form hidden={!!draft} onSubmit={submit}>
 {modal==='Profil'&&<><p>Isi sekali untuk tahun {y}. Periksa kembali sebelum menyimpan.</p><Field n="name" l="Nama bendahara"/><Field n="nip" l="NIP" optional/><Field n="date" l="Tanggal awal" type="date" v={first} min={y+'-01-01'} max={y+'-12-31'}/>{['bank','cash','tax','advance'].map((a,i)=><Field key={a} n={a} type="number" v="0" l={['Saldo bank','Kas tunai','Pajak dalam saldo kas','Panjar di luar kas'][i]}/>)}</>}
 {modal==='Buku'&&<Field n="date" type="month" l="Periode" v={month} min="2000-01" max="2099-12"/>}
 {modal==='Anggaran'&&<>
 <small>{periodName} • {demo?'Simulasi':book}</small>
 {edit.mode==='Tambah'?<Field n="code" l="Kode rekening (angka dan titik)"/>:<div className="preview">{edit.a.code} • {edit.a.desc}<b>{rp(edit.a.amt)}</b><small>Realisasi hingga bulan ini {rp(c.used[edit.a.code]||0)}</small></div>}
 {edit.mode!=='Hapus'&&<><Field n="desc" l="Nama rekening" v={edit.a.desc}/><Field n="amt" l={edit.mode==='Tambah'?'Pagu tahun ini':'Pagu pengganti (nilai total)'} type="number" v={edit.a.amt}/></>}
 <Field n="note" l={{Tambah:'Dasar penetapan',Koreksi:'Alasan koreksi salah input',Revisi:'Nomor dan dasar dokumen revisi',Hapus:'Alasan penghapusan'}[edit.mode]}/>
 </>}
 {modal==='Transaksi'&&<><label>Jenis transaksi<select value={k} onChange={e=>K(+e.target.value)}>{types.map((v,i)=><option key={i} value={i}>{v}</option>)}</select></label>
 <div className="pair"><Field n="date" type="date" l="Tanggal" min={first} max={end} v={new Date().toLocaleDateString('sv-SE').startsWith(month)?new Date().toLocaleDateString('sv-SE'):first}/><Field n="no" l="Nomor bukti" v={'BK-'+y+'-'+String(s.tx.length+1).padStart(4,'0')}/></div>
 {[4,6,7].includes(k)&&<Field key={'ref'+k} n="ref" l="Referensi dan sisa" opt={Object.entries(k===4?c.due:c.pan).filter(([,v])=>v>0).map(([id,v])=>[id,(s.tx.find(t=>t.id===id)?.no||'Saldo awal')+' • '+rp(v)])}/>}
 {[1,6].includes(k)&&<Field n="code" l="Rekening belanja" opt={bud.length?bud.map(a=>[a.code,a.code+' • '+a.desc+' • sisa '+rp(a.amt-(c.used[a.code]||0))]):[['','Tambahkan pagu di menu Anggaran']]}/>}
 <Field n="desc" l="Uraian transaksi"/>
 <div className="pair">{['party','unit'].map((a,i)=><div key={i}><Field n={a} l={i?'Unit':'Pihak / penyedia'} optional={![1,5,6].includes(k)} list={a}/><datalist id={a}>{[...new Set(s.tx.map(t=>t[a]).filter(Boolean))].map(v=><option key={v}>{v}</option>)}</datalist></div>)}</div>
 {![2,3,6].includes(k)&&<Field n="via" l="Metode" opt={['Bank','Tunai'].map(x=>[x,x])}/>}
 <div className="pair"><Field n="amt" type="number" min={1} l="Nilai bruto (Rp)"/>{k===1&&<Field n="cut" type="number" l="Potongan pajak (Rp)" v="0"/>}</div>
 {k===4&&<Field n="note" l="Jenis pajak dan NTPN"/>}</>}
 {['Bukti','Transaksi'].includes(modal)&&<><Field n="place" l="Lokasi arsip fisik (opsional)" optional v={modal==='Bukti'?t.place:''}/><label>Lampiran PDF, JPG atau PNG hingga 5 MB<input type="file" name="upload" accept=".pdf,.jpg,.jpeg,.png"/></label></>}
 {modal==='Periksa'&&<><Field type="number" n="bank" l="Saldo rekening koran (Rp)"/><Field type="number" n="cash" l="Kas fisik (Rp)"/><Field n="party" l="Nama pemeriksa"/><Field n="note" l="Catatan" optional/></>}
 {modal==='Tutup'&&<><p>{periodName} akan dikunci permanen. Pastikan cadangan sudah dibuat.</p><Field n="note" l="Catatan penutupan"/></>}
 {modal==='Batal'&&<><p>{t.no} • {t.desc}. Riwayat tetap tersedia. Untuk koreksi, masukkan transaksi pengganti dengan nomor baru.</p><Field n="reason" l="Alasan pembatalan"/></>}
 {modal==='Pulihkan'&&<label>Cadangan JSON dari SIKAD<input type="file" required name="upload" accept=".json"/></label>}
 <button className="primary" disabled={busy}>{busy?'Memproses…':modal==='Tutup'?'Kunci periode':modal==='Batal'?'Konfirmasi pembatalan':modal==='Buku'?'Buka buku':['Anggaran','Transaksi','Profil','Periksa'].includes(modal)?'Periksa dahulu':'Simpan'}</button>
 </form>{draft&&<form onSubmit={submit}><Preview o={draft} busy={busy} onBack={()=>A(null)}/></form>}</>}</section></div>}
 </>
}

function Gate(){
 let [ready,set]=use(false),[error,err]=use(''),[busy,wait]=use(false)
 if(ready)return <App/>
 return <div className="login"><section><div className="logo"><i><Activity/></i>SIKAD</div><h3>Bendahara Pengeluaran BLUD</h3><p>{hospital}</p>
 <form onSubmit={async e=>{e.preventDefault();let f=new FormData(e.currentTarget);wait(true);err('');try{await login(f.get('email'),f.get('password'));set(true)}catch(ex){err(ex.message)}finally{wait(false)}}}>
 <Field n="email" l="Email bendahara" type="email"/><Field n="password" l="Kata sandi" type="password"/>
 {error&&<p role="alert">{error}</p>}<button disabled={busy} className="primary">{busy?'Memeriksa…':'Masuk'}</button><small>Versi uji 0.3 • Gunakan data fiktif</small></form></section></div>
}
createRoot(document.getElementById('app')).render(<Gate/>)
