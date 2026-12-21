// Only public guide assets. Never read or cache authenticated API requests.
const key='sikad-guide-__REVISION__'
const assets=['/panduan','/panduan.js','/style.css','/offline.html','/icon-192.png','/icon-512.png','/icon-180.png','/maskable.png','/manifest.webmanifest']
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(cache=>cache.addAll(assets))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('sikad-guide-')&&name!==key)await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url)
 if(req.method!=='GET'||u.origin!==self.location.origin||u.pathname.startsWith('/api/'))return
 const path=u.pathname==='/panduan.html'||u.pathname==='/panduan/'?'/panduan':u.pathname
 if(!assets.includes(path)&&req.mode!=='navigate')return
 e.respondWith(fetch(req).catch(async()=>{
  const c=await caches.open(key)
  return (await c.match(assets.includes(path)?path:'/offline.html'))||Response.error()
 }))
})
