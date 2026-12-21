import assert from 'node:assert/strict'
import {state,apply,calc,demo} from './core.mjs'
import {report,reports} from './reports.mjs'
let events=[],date='2026-01-01'
const add=e=>{events=apply(events,{id:'e'+events.length,date,...e},'2026')}
add({op:'Profil',bank:1000,cash:0,tax:0,advance:0,name:'Uji'})
add({op:'Anggaran',note:'Uji',code:'5.1',amt:800,desc:'Uji'})
function tx(kind,amt,cut=0,ref='',no='N'+events.length){add({op:'Transaksi',kind,amt,cut,ref,no,place:'Map',code:'5.1',desc:'Tes',via:'Bank'})}
tx(0,500);tx(1,500,50);tx(2,200);tx(3,100);tx(4,50,0,'e3');tx(5,300);tx(6,200,0,'e7');tx(7,100,0,'e7')
assert.throws(()=>tx(4,10,0,'e3'))
assert.throws(()=>tx(1,200))
assert.throws(()=>tx(0,500,0,'','N2'))
assert.throws(()=>tx(3,500))
assert.throws(()=>add({op:'Batal',ref:'e7',reason:'uji'}))
let c=calc(state(events))
assert.deepEqual([c.bank,c.cash,c.tax,c.advance,c.spent],[700,100,0,0,700])
date='2026-01-31'
assert.throws(()=>add({op:'Tutup'}))
add({op:'Periksa',bank:700,cash:100});add({op:'Tutup'})
assert.throws(()=>tx(0,100))
let s=state(demo()),a=calc(s)
for(let i=0;i<reports.length;i++)assert(report(i,s,a,calc(s,'2026-01-00'),a.rows,'2026-12-31').length)
console.log('OK')
import {digits,words,format} from './rupiah.mjs'
import {budgets} from './budget.mjs'
for(const [raw,typed,text] of [
 ['5000000','5.000.000','Lima juta rupiah'],['Rp50.000.000','50.000.000','Lima puluh juta rupiah'],['100.150.000,00','100.150.000','Seratus juta seratus lima puluh ribu rupiah'],['1011','1.011','Seribu sebelas rupiah'],['0','0','Nol rupiah'],['100000000000000','100.000.000.000.000','Seratus triliun rupiah']
]){
 assert.equal(format(digits(raw)),typed)
 assert.equal(words(+digits(raw)),text)
}
for(const raw of ['-20','1,5','12.3','5 juta','1e6','100000000000001'])assert.throws(()=>digits(raw))
let prior=[{op:'Profil',date:'2025-01-01',bank:100000000,cash:5000000,advance:0,tax:0,name:'Tes',id:'p'},{date:'2025-12-01',op:'Anggaran',code:'5.1',amt:5000000,desc:'ATK',note:'RBA',id:'old'}]
let action={...prior[1],id:'new',mode:'Koreksi',amt:50000000,before:5000000,ref:'old',note:'Salah input'}
const post=(a,e)=>apply(a,e,'2025')
let correct=post(prior,action)
assert.equal(state(correct).bud['5.1'].amt,50000000)
assert.equal(budgets(correct).rows.at(-1).before,5000000)
assert.throws(()=>post(correct,action))
assert.throws(()=>post(prior,{...action,mode:'Tambah'}))
assert.throws(()=>post(prior,{...action,note:''}))
let del={...action,id:'d',ref:'new',before:50000000,mode:'Hapus',amt:0,note:'Duplikat'}
let removed=post(correct,del)
assert.equal(state(removed).bud['5.1'],undefined)
assert.equal(budgets(removed).rows.length,3)
assert.equal(state(post(removed,{...prior[1],id:'replace',mode:'Tambah'})).bud['5.1'].amt,5000000)
let txs=post(correct,{op:'Transaksi',kind:1,code:'5.1',amt:10000000,cut:150000,date:'2025-12-10',via:'Bank',no:'BK-0001',desc:'ATK',id:'t'})
let result=calc(state(txs))
assert.deepEqual([result.bank,result.bal,result.tax,result.spent],[90150000,95150000,150000,10000000])
assert.throws(()=>post(txs,del),/aktif/)
assert.throws(()=>post(txs,{...del,mode:'Revisi',amt:5000000}))
assert.equal(state(post(txs,{...del,mode:'Revisi',amt:42000000})).bud['5.1'].amt,42000000)
assert.throws(()=>apply(events,{...action,date:'2026-01-01'},'2026'),/ditutup/)
console.log('Koreksi 5 juta ke 50 juta, nominal, hapus, pagu dan penguncian berhasil')
