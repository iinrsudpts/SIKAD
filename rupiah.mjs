const small=['','satu','dua','tiga','empat','lima','enam','tujuh','delapan','sembilan','sepuluh','sebelas']
function say(n){
 if(n<12)return small[n]
 if(n<20)return small[n-10]+' belas'
 if(n<100)return small[Math.floor(n/10)]+' puluh '+small[n%10]
 for(const [v,label] of [[1e12,'triliun'],[1e9,'miliar'],[1e6,'juta'],[1e3,'ribu'],[100,'ratus']]){
   if(n>=v)return ((n<2*v&&v<=1000?'se'+label:say(Math.floor(n/v)).trim()+' '+label)+' '+say(n%v)).trim()
 }
}
export function words(n){
 if(!Number.isSafeInteger(n)||n<0)return ''
 let text=(say(n).trim()||'nol')+' rupiah'
 return text[0].toUpperCase()+text.slice(1)
}
export function digits(raw){
 const s=raw.trim().replace(/^rp\.?\s*/i,'')
 if(!s)return ''
 if(!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,00)?$/.test(s))throw Error('Masukkan rupiah bulat, misalnya 50.000.000')
 const v=Number(s.replace(/,00$/,'').replaceAll('.',''))
 if(v>1e14)throw Error('Maksimum Rp100.000.000.000.000')
 return String(v)
}
export const format=v=>v===''?'':Number(v).toLocaleString('id-ID')
