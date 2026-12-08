const json=(error,status)=>Response.json({error},{status,headers:{'Cache-Control':'no-store'}})
const bytes=new TextEncoder()
const hex=buffer=>Array.from(new Uint8Array(buffer),n=>n.toString(16).padStart(2,'0')).join('')
const cookieName='__Host-frame-jimeng'

export async function accountProxy(request,env,upstream=fetch){
  const origin=request.headers.get('origin')
  if(request.method!=='POST')return json('请使用 POST 请求。',405)
  if((origin&&origin!==new URL(request.url).origin)||request.headers.get('X-Frame-Studio')!=='1')return json('访问来源无效。',403)
  if(request.headers.get('Content-Type')?.split(';')[0]!=='application/json')return json('请提交 JSON 请求。',415)
  if(Number(request.headers.get('Content-Length'))>90*1024*1024)return json('参考图超过传输限制。',413)
  const key=env.JIMENG_SERVICE_TOKEN
  let endpoint
  try{endpoint=new URL(env.JIMENG_SERVICE_URL)}catch{}
  if(!endpoint||endpoint.protocol!=='https:'||endpoint.username||endpoint.password||!key||key.length<32)return json('站点管理员尚未接入即梦账号生成服务。',503)
  const signing=await crypto.subtle.importKey('raw',bytes.encode(key),{name:'HMAC',hash:'SHA-256'},false,['sign'])
  const sign=async value=>hex(await crypto.subtle.sign('HMAC',signing,bytes.encode(value)))
  const user=request.headers.get('oai-authenticated-user-id')
  let setCookie,actor
  if(user){
    actor=await sign('site-user:'+user)
  }else{
    let cookie=(request.headers.get('cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName+'='))?.slice(cookieName.length+1)
    let [id,mac]=String(cookie||'').split('.')
    if(!/^[a-f0-9]{64}$/.test(id)||mac!==await sign('session:'+id)){
      id=hex(crypto.getRandomValues(new Uint8Array(32)))
      cookie=id+'.'+await sign('session:'+id)
      setCookie=cookieName+'='+cookie+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=2592000'
    }
    actor=await sign('browser:'+id)
  }
  try{
    const response=await upstream(new URL('/rpc',endpoint),{
      method:'POST',redirect:'manual',headers:{Authorization:'Bearer '+key,'X-Frame-Actor':actor,'Content-Type':'application/json'},
      body:request.body,signal:request.signal,duplex:'half'
    })
    const type=response.headers.get('Content-Type')||''
    if(response.status>=300&&response.status<400||!(/^(application\/json|image\/(png|jpeg|webp)|video\/mp4)(;|$)/i.test(type)))return json('即梦生成服务返回了无效响应。',502)
    const headers={'Content-Type':type,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}
    if(setCookie)headers['Set-Cookie']=setCookie
    if(response.status===401&&response.headers.get('X-Frame-Service-Auth')==='failed')return json('即梦生成服务的站点认证配置有误。',503)
    return new Response(response.body,{status:response.status,headers})
  }catch{return json('即梦生成服务暂时离线，请稍后重试。',503)}
}

