import {readFileSync as read} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
const manifest=JSON.parse(read('dist/manifest.webmanifest'))
assert.equal(manifest.display,'standalone')
assert.match(read('dist/index.html','utf8'),/manifest.webmanifest/)
for(const {src,sizes} of manifest.icons){
 const png=read('dist'+src)
 assert.equal(png.readUInt32BE(16)+'x'+png.readUInt32BE(20),sizes)
}
const events={},origin='https://app.test',cached=new Set()
const cache={addAll(paths){for(const path of paths){
 assert(!path.startsWith('/api/'))
 read('dist'+(path==='/panduan'?'/panduan.html':path))
 cached.add(path)
}},match:path=>cached.has(path)?path:null}
runInNewContext(read('dist/sw.js','utf8'),{URL,Response,self:{location:{origin},addEventListener:(name,f)=>events[name]=f},caches:{open:async()=>cache},fetch:async()=>{throw Error('offline')}})
let done
events.install({waitUntil:p=>done=p})
await done
function offline(path,method='GET'){
 let result
 events.fetch({request:{method,url:origin+path,mode:'navigate'},respondWith:p=>result=p})
 return result
}
assert.equal(await offline('/'),'/offline.html')
assert.equal(await offline('/panduan'),'/panduan')
assert.equal(offline('/api/file'),undefined)
assert.equal(offline('/api/login','POST'),undefined)
console.log('Ikon, manifest, panduan offline dan pengecualian API lolos')
