import {spawn,execFile} from 'node:child_process'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('./',import.meta.url))
const url='http://127.0.0.1:'+(process.env.ATELIER_PORT||43821)
function openBrowser(){
  if(process.platform==='win32')execFile('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true},()=>{})
  console.log('工作台地址 '+url)
}
async function isReady(){
  try{const r=await fetch(url,{signal:AbortSignal.timeout(1800)});return r.ok&&(await r.text()).includes('FORMA · 戒指设计工作台')}catch{return false}
}
if(await isReady())openBrowser()
else{
  const child=spawn(process.execPath,['server.mjs'],{cwd:root,stdio:['inherit','pipe','inherit']})
  child.stdout.on('data',chunk=>{process.stdout.write(chunk);if(chunk.toString().includes(url))openBrowser()})
  child.on('exit',code=>{process.exitCode=code||0})
  process.on('SIGINT',()=>child.kill())
}
