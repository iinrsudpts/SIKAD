import {types} from './core.mjs'
export const reports=['Buku Kas Umum','Buku Pembantu Bank','Buku Pembantu Tunai','Buku Pembantu Pajak','Buku Pembantu Panjar','Realisasi RBA / DPA','Belanja per unit','Belanja per penyedia','Register SPJ','LPJ Bendahara','Berita acara pemeriksaan kas','Register tutup buku','Pajak belum disetor','Panjar belum selesai','Register arsip','Rincian potongan pajak','Belanja per rekening','Daftar bukti bank']
export function report(n,s,c,b,rows,end){
 let sum=k=>rows.reduce((a,t)=>a+t[k],0),check=s.checks[end],all=Object.values(s.bud)
 if(n===15)return [['Tanggal','Bukti','Penerima','Jenis','Dasar','Tarif (%)','Potongan'],...rows.flatMap(t=>(t.taxes||[]).map(x=>[t.date,t.no,t.party,x.type,x.base??'Manual',x.rate||'—',x.value]))]
 if(n===16)return [['Tanggal','Bukti','Kode','Rekening','Uraian','Realisasi'],...rows.filter(t=>t.cost).sort((a,b)=>a.code.localeCompare(b.code)).map(t=>[t.date,t.no,t.code,s.bud[t.code]?.desc,t.desc,t.cost])]
 if(n===17)return [['Tanggal','No. bukti','Pihak','Bank tujuan','Rekening','Atas nama','Neto'],...rows.filter(t=>t.kind===1&&t.via==='Bank').map(t=>[t.date,t.no,t.party,t.paybank,t.account,t.holder,t.amt-t.cut])]
 if(n<5){
 let key=['bal','bank','cash','tax','advance'][n],delta=['','db','dc','dt','dp'][n],r=rows.filter(t=>!n||t[delta])
 return [['Tanggal','No. bukti','Kode','Uraian','Masuk','Keluar','Saldo'],['','','','Saldo awal',0,0,b[key]],...r.map(t=>[t.date,t.no,t.code,t.desc,n?Math.max(0,t[delta]):t.incoming,n?Math.max(0,-t[delta]):t.out,t[key]]),['','','','Saldo akhir',r.reduce((a,t)=>a+(n?Math.max(0,t[delta]):t.incoming),0),r.reduce((a,t)=>a+(n?Math.max(0,-t[delta]):t.out),0),c[key]]]
 }
 if(n===5)return [['Kode','Uraian','Pagu','Realisasi kumulatif','Sisa'],...all.map(t=>[t.code,t.desc,t.amt,c.used[t.code]||0,t.amt-(c.used[t.code]||0)])]
 if(n===6||n===7){let m=new Map;for(let t of rows)if(t.cost){let k=t[n===6?'unit':'party']||'Lainnya';m.set(k,(m.get(k)||0)+t.cost)}return [[n===6?'Unit':'Penyedia','Realisasi'],...m]}
 if(n===8||n===14)return [['Tanggal','Nomor','Jenis','Uraian','Pihak','Nilai','Digital','Lokasi'],...rows.filter(t=>n===14||t.cost).map(t=>[t.date,t.no,types[t.kind],t.desc,t.party,t.amt,t.docs?.map(x=>x.name).join(', ')||'—',t.place])]
 if(n===9)return [['Komponen','Rupiah'],['Saldo awal bank dan tunai',b.bal],['Penerimaan termasuk potongan',sum('incoming')],['Pengeluaran bruto termasuk setoran',sum('out')],['Saldo akhir bank dan tunai',c.bal],['Bank',c.bank],['Tunai',c.cash],['Panjar tersisa di luar kas',c.advance],['Pajak belum disetor dalam kas',c.tax],['Realisasi belanja periode ini',sum('cost')],['Realisasi tahun berjalan',c.spent]]
 if(n===10)return [['Posisi kas','Pembukuan','Aktual','Selisih'],...['bank','cash'].map((k,i)=>[i?'Tunai':'Bank',c[k],check?.[k]??'—',check?check[k]-c[k]:'—']),['Pemeriksa',check?.party],['Catatan',check?.note]]
 if(n===11)return [['Periode','Waktu tutup','Catatan'],...s.events.filter(e=>e.op==='Tutup'&&e.date<=end).map(e=>[e.date,e.at,e.note])]
 return [['Nomor','Uraian','Sisa'],...Object.entries(n===12?c.due:c.pan).filter(([,v])=>v>0).map(([k,v])=>{let t=c.rows.find(t=>t.id===k);return [t?.no||'Awal',t?.desc||'Saldo awal',v]})]
}
