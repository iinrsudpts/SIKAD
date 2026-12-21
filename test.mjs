import assert from 'node:assert/strict'
import {state,apply,calc,demo} from './core.mjs'
import {report,reports} from './reports.mjs'
let events=[],date='2026-01-01'
const add=e=>{events=apply(events,{id:'e'+events.length,date,...e},'2026')}
add({op:'Profil',bank:1000,cash:0,tax:0,advance:0,name:'Uji'})
add({op:'Anggaran',code:'5.1',amt:800,desc:'Uji'})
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
