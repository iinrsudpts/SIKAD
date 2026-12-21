export const taxTypes=['PPN','PPh 21','PPh 22','PPh 23','PPh Final','Lainnya']
export function compute(line){
 const {base,rate}=line
 if(!Number.isSafeInteger(base)||base<=0||base>1e14||typeof rate!=='string'||!/^\d{1,3}([.,]\d{1,4})?$/.test(rate))throw Error('Periksa dasar dan persentase pajak')
 let [a,b='']=rate.replace(',','.').split('.')
 const units=+a*10000+Number(b.padEnd(4,'0'))
 if(units<=0||units>1000000)throw Error('Tarif harus lebih dari 0 hingga 100%')
 return Number((BigInt(base)*BigInt(units)+500000n)/1000000n)
}
export function taxes(items){
 if(!Array.isArray(items)||items.length>6||new Set(items.map(x=>x.type)).size!==items.length)throw Error('Pilih jenis pajak yang berbeda untuk setiap baris')
 return items.reduce((s,x)=>{
 if(!taxTypes.includes(x.type)||!Number.isSafeInteger(x.value)||x.value<=0||x.value>1e14||x.rate!==undefined&&compute(x)!==x.value)throw Error('Periksa jenis dan nilai setiap potongan')
 return s+x.value
 },0)
}
export function directory(s){
 let map=new Map(),units=new Set()
 for(let a of s.events){
 if(a.op!=='Master'&&a.op!=='Transaksi')continue
 if(a.unit)units.add(a.unit)
 if(a.party&&(a.op==='Master'||!map.has(a.party)))map.set(a.party,a)
 }
 return {map,units:[...units].sort()}
}
export function nextNo(s,year){
 let n=s.tx.length+1
 let seen=new Set(s.tx.map(t=>t.no.toLowerCase()))
 while(seen.has('bk-'+year+'-'+String(n).padStart(4,'0')))n++
 return 'BK-'+year+'-'+String(n).padStart(4,'0')
}
export function impact(c,accounts,code,via,amt,cut){
 const balance=via==='Bank'?c.bank:c.cash
 const available=(accounts[code]?.amt||0)-(c.used[code]||0)
 return {available,remaining:available-amt,net:amt-cut,balance,after:balance-amt+cut}
}
