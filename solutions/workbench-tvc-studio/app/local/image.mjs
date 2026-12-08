import {serviceMessage} from '/display-copy.mjs'
import {showImagePreview} from '/image-viewer.mjs'
import {accountRequest} from '/jimeng-account.mjs'

const el=id=>document.getElementById(id)
const storage='frame-personal-image-task-v1'
let job=null,connected=false,busy=false,preview,loginTimer
try{job=JSON.parse(localStorage.getItem(storage))}catch{}
if(job)el('prompt').value=job.prompt
function save(){localStorage.setItem(storage,JSON.stringify(job))}
function controls(){
  el('generate').disabled=busy||!connected||!el('prompt').value.trim()||!!job&&!job.finished
  el('resume').hidden=!job||job.finished&&!job.ready
  el('resume').textContent=job?.ready?'查看上次结果':'继续当前任务'
  el('resume').disabled=busy||!connected
  el('prompt').disabled=busy||!!job&&!job.finished
}
function message(value,error=false){
  el('feedback').textContent=serviceMessage(value)
  el('feedback').className=error?'error':'subtle'
}
async function account(action='status'){
  clearTimeout(loginTimer)
  try{
    const info=await accountRequest(action)
    connected=info.state==='connected'
    el('account').toggleAttribute('data-connected',connected)
    el('loginArea').hidden=connected
    el('authorize').hidden=info.state!=='pending'
    el('login').hidden=info.state==='pending'
    if(connected)el('account').textContent='已连接本机生成账号'+(Number.isFinite(info.credits)?' · 账号余额 '+info.credits:'')
    else if(info.state==='pending'){
      el('account').textContent='请在授权页核对设备码 '+info.userCode
      el('authorize').href=info.verificationUrl
      loginTimer=setTimeout(()=>account('checkLogin'),5000)
    }else el('account').textContent=info.state==='expired'?'此次设备码已过期，请重新连接。':'当前电脑的生成账号需要授权。'
  }catch(err){
    connected=false
    el('account').removeAttribute('data-connected')
    el('account').textContent=serviceMessage(err.message)
    el('loginArea').hidden=false;el('login').hidden=false;el('authorize').hidden=true
  }
  controls()
}
async function generate(resume){
  if(busy||!connected)return
  if(!resume)job={prompt:el('prompt').value.trim(),requestId:crypto.randomUUID(),taskId:'',finished:false}
  if(!job?.prompt)return
  busy=true;controls()
  try{
    save()
    if(!job.taskId){
      message('正在提交图片任务…')
      const result=await accountRequest('image',{prompt:job.prompt},{requestId:job.requestId})
      job.taskId=result.taskId;save()
    }
    for(let i=0;i<150;i++){
      const result=await accountRequest('imageStatus',{taskId:job.taskId})
      if(result.status==='done'){
        const file=await accountRequest('imageFile',{taskId:job.taskId})
        if(!file.type.startsWith('image/')||!file.size)throw new Error('原图暂时不可用，请继续当前任务。')
        if(preview)URL.revokeObjectURL(preview)
        preview=URL.createObjectURL(file)
        el('result').src=preview;el('viewResult').hidden=false
        el('download').href=preview;el('download').download='测试图.'+file.type.split('/')[1];el('download').hidden=false
        job.finished=true;job.ready=true;save();message('图片已生成。');return
      }
      if(result.status==='awaiting_result'){message('队列已结束，等待图片结果。可稍后继续查询原任务。');return}
      message(result.status==='queued'?'已提交，正在排队。':result.status==='submitted'?'任务已提交，等待更新。':'正在生成图片…')
      await new Promise(resolve=>setTimeout(resolve,4000))
    }
    message('图片仍在生成，可稍后继续查询。')
  }catch(err){
    if((!job.taskId&&[400,401,402,403,429].includes(err.status))||(job.taskId&&err.status===422)){job.finished=true;save()}
    message(err.message,true)
  }finally{busy=false;controls();if(job.finished)await account()}
}
el('login').onclick=()=>account('login')
el('generate').onclick=()=>generate(false)
el('resume').onclick=()=>generate(true)
el('viewResult').onclick=()=>showImagePreview(el('result'),el('download').download)
el('prompt').addEventListener('input',controls)
await account()

