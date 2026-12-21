const A='__Host-sikad-a',R='__Host-sikad-r'
function get(req,key){
 const entry=(req.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(key+'='))
 return entry?decodeURIComponent(entry.slice(key.length+1)):''
}
function cookie(res,key,val,ttl){
 res.headers.append('Set-Cookie',key+'='+encodeURIComponent(val)+'; Path=/; Secure; HttpOnly; SameSite=Lax'+(ttl==null?'':'; Max-Age='+ttl))
}
function clear(res){
 cookie(res,A,'',0);cookie(res,R,'',0);return res
}
export async function authorize(req,path,user,auth,json){
 const access=get(req,A),raw=get(req,R),now=Math.floor(Date.now()/1000)
 const deadline=Number(raw.split(':')[0])||0
 const refresh=raw.slice(raw.indexOf(':')+1)
 const post=req.method==='POST'
 const issue=(x,end)=>{
   if(!x.access_token||!x.refresh_token||x.user?.id!==user)return clear(json('Akun tidak diizinkan.',403))
   let response=json({active:true})
   const ttl=end?Math.max(0,end-now):null
   cookie(response,A,x.access_token,end?Math.min(x.expires_in,ttl):null)
   cookie(response,R,end+':'+x.refresh_token,ttl)
   return response
 }
 const exchange=(mode,body)=>auth('token?grant_type='+mode,{method:'POST',body:JSON.stringify(body)})
 const renew=()=>exchange('refresh_token',{refresh_token:refresh})
 if(post&&path==='/api/login'){
   const {email,password,remember}=await req.json()
   let r=await exchange('password',{email,password})
   if(!r.ok)return json('Masuk gagal. Periksa akun atau coba lagi nanti.',r.status===429?429:401)
   return issue(await r.json(),remember===true?now+7*86400:0)
 }
 if(post&&path==='/api/logout'){
   let revoked=false
   try{
    let token=access
    const revoke=t=>auth('logout?scope=local',{method:'POST',headers:{Authorization:'Bearer '+t}})
    if(token)revoked=(await revoke(token)).ok
    if(!revoked&&refresh){
      const r=await renew()
      if(r.ok)revoked=(await revoke((await r.json()).access_token)).ok
    }
   }catch{}
   return clear(json({active:false,revoked}))
 }
 if(deadline&&deadline<=now)return clear(json('Sesi berakhir.',401))
 if(access){
   const info=await auth('user',{headers:{Authorization:'Bearer '+access}})
   if(info.ok){
    if((await info.json()).id!==user)return clear(json('Akun tidak diizinkan.',401))
    if(path==='/api/session')return json({active:true})
    return null
   }
   if(info.status>=500||info.status===429)return json('Autentikasi sedang tidak tersedia.',503)
 }
 if(post&&path==='/api/session'&&refresh){
   const r=await renew()
   if(r.ok)return issue(await r.json(),deadline)
   if(r.status>=500||r.status===429)return json('Coba sambungkan lagi.',503)
   return clear(json('Sesi berakhir. Masuk kembali.',401))
 }
 return json('Silakan masuk.',401)
}
