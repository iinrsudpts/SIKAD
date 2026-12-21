import {useEffect,useState} from 'react'
import {Smartphone} from 'lucide-react'
let promptEvent
const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;window.dispatchEvent(new Event('install-ready'))})
window.addEventListener('appinstalled',()=>{promptEvent=null;window.dispatchEvent(new Event('install-ready'))})
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).catch(()=>console.warn('Panduan offline belum tersedia'))
export function Install(){
 const [,set]=useState(0),[show,toggle]=useState(false)
 useEffect(()=>{let update=()=>set(i=>i+1);window.addEventListener('install-ready',update);return()=>window.removeEventListener('install-ready',update)},[])
 if(installed())return <small>SIKAD • Mode aplikasi</small>
 async function install(){
  if(!promptEvent){toggle(!show);return}
  const p=promptEvent;promptEvent=null
  try{await p.prompt();await p.userChoice}catch{toggle(true)}
 }
 return <div className="install"><button type="button" onClick={install}><Smartphone/> Pasang SIKAD</button>
 {show&&<div><p><strong>iPhone atau iPad</strong> • Buka di Safari, ketuk Bagikan, pilih Tambahkan ke Layar Utama, aktifkan Buka sebagai App Web bila tersedia, lalu Tambah.</p>
 <p><strong>Android atau komputer</strong> • Di Chrome atau Edge, buka menu browser dan pilih Instal aplikasi atau Tambahkan ke layar utama jika tersedia.</p>
 <small>Buka sekali dengan koneksi internet. Panduan dapat dibaca offline setelah berhasil disimpan. Data keuangan tetap online.</small></div>}</div>
}
