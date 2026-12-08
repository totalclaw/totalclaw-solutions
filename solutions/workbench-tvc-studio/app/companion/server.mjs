import http from 'node:http'
import {timingSafeEqual,createHash} from 'node:crypto'
import {createReadStream} from 'node:fs'
import {stat} from 'node:fs/promises'
import {pipeline} from 'node:stream/promises'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createService} from './service.mjs'
import {verifyIsolation} from './preflight.mjs'
import {canvasCommand} from './isolation.mjs'
import {canvasDrafts,canvasRunner} from './canvas-drafts.mjs'

function digest(value){return createHash('sha256').update(value).digest()}
function json(res,status,body){
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'})
  res.end(JSON.stringify(body))
}
export function serviceServer({token,dispatch}){
  if(typeof token!=='string'||token.length<32)throw new Error('请为站点和生成服务配置相同的 JIMENG_SERVICE_TOKEN（至少 32 字符）。')
  const handle=rpcHandler(dispatch)
  const secret=digest('Bearer '+token)
  return http.createServer({requestTimeout:180000},async(req,res)=>{
    if(req.url==='/health'&&req.method==='GET')return json(res,200,{ready:true})
    if(req.url!=='/rpc'||req.method!=='POST')return json(res,404,{error:'未知地址。'})
    if(!timingSafeEqual(secret,digest(req.headers.authorization||''))){
      res.setHeader('X-Frame-Service-Auth','failed');return json(res,401,{error:'站点认证失败。'})
    }
    const actor=req.headers['x-frame-actor']
    if(typeof actor!=='string'||!/^([a-f0-9]{64})$/.test(actor))return json(res,403,{error:'访问会话无效。'})
    return handle(req,res,actor)
  })
}
export function rpcHandler(dispatch){
  let busy=0
  return async(req,res,actor)=>{
    const json=(status,body)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(body))}
    if(!req.headers['content-type']?.startsWith('application/json'))return json(415,{error:'请使用 JSON。'})
    if(busy>=6)return json(429,{error:'生成服务正在处理其他请求，请稍后重试。'})
    busy++
    try{
      const chunks=[]
      let size=0
      for await(const part of req){
        size+=part.length
        if(size>90*1024*1024)return json(413,{error:'单次请求的参考图过大。'})
        chunks.push(part)
      }
      let body
      try{body=JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{return json(400,{error:'请求格式无效。'})}
      if(!body||typeof body.action!=='string'||(body.input!=null&&(typeof body.input!=='object'||Array.isArray(body.input))))return json(400,{error:'请求参数无效。'})
      const result=await dispatch(actor,body)
      if(!result?.cleanup)return json(200,result)
      try{
        const info=await stat(result.path)
        res.writeHead(200,{'Content-Type':result.contentType,'Content-Length':info.size,'Cache-Control':'no-store'})
        await pipeline(createReadStream(result.path),res)
      }finally{await result.cleanup()}
    }catch(err){
      if(res.headersSent){res.destroy();return}
      const status=Number(err.status)
      if(status>=400&&status<=599)return json(status,{error:err.message})
      json(500,{error:'生成服务未能完成操作，请联系站点管理员。'})
    }finally{busy--}
  }
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    const root=process.env.JIMENG_DATA_DIR
    if(!root)throw new Error('需要配置 JIMENG_DATA_DIR。')
    const canvasBin=process.env.FRAME_CANVAS_LINUX_BIN
    const samples=(home,records)=>canvasDrafts(resolve(records,'samples'),canvasRunner(canvasBin,args=>canvasCommand(home,canvasBin,args)))
    const service=serviceServer({token:process.env.JIMENG_SERVICE_TOKEN,dispatch:createService({root,samples})})
    await verifyIsolation(root)
    if(process.argv.includes('--check'))console.log('两个独立即梦设备授权已通过自检。')
    else service.listen(Number(process.env.PORT||47831),'127.0.0.1',()=>console.log('即梦账号服务已就绪。'))
  }catch(err){console.error('服务启动失败。'+err.message);process.exitCode=1}
}

