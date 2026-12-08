import {spawn} from 'node:child_process'
import {createHash} from 'node:crypto'
  const failure=(message,status)=>Object.assign(new Error(message),{status})
  function safeError(text){
    if(/authorization[_ ]pending|尚未完成授权|等待授权|用户尚未确认/i.test(text))return failure('正在等待即梦账号授权。',425)
    if(/用户已取消授权|access_denied|device.code.*expired|授权码.*过期/i.test(text))return failure('本次即梦授权已取消或过期。',410)
    if(/没有.*cli.*使用权限|cli.permission.denied/i.test(text))return failure('即梦账号已登录，但该账号暂未开通 CLI 使用权限。',403)
    if(/(?:not logged in|not[_ ]login|login required|please (?:run .*?login|log in)|未登录|请先登录|登录(?:状态|态)?(?:已)?(?:失效|过期)|unauthorized)/i.test(text))return failure('即梦登录已过期或尚未授权，请重新登录即梦账号。',401)
    if(/insufficient.*(?:credit|balance)|积分不足|余额不足/i.test(text))return failure('即梦账号的可用积分不足。',402)
    if(/permission.denied|vip.+(?:only|required)|会员权限|无权限/i.test(text))return failure('此即梦账号暂未获得所选模型的生成权限。',403)
    if(/rate.limit|concurren|并发|请求过于频繁/i.test(text))return failure('即梦账号的生成队列已满，请稍后重试。',429)
    if(/timed? ?out|deadline exceeded|network|connection refused|connectex|connection reset|no such host/i.test(text))return failure('本机连接即梦超时，请检查网络后再试。已提交任务可继续查询。',503)
    const reason=text.split(/\r?\n/).map(s=>s.trim()).find(s=>/error|失败|错误/i.test(s)&&!/(?:token|cookie|device_code|authorization|https?:\/\/|bearer|password|secret)/i.test(s))
    return failure(reason?`即梦返回：${reason.slice(0,200)}`:'即梦未完成本次操作，请检查账号授权及模型使用权限。',422)
  }
  function runCommand(command,args,timeout=150000,login=false){
    return new Promise((resolve,reject)=>{
      const child=spawn(command,args,{shell:false,windowsHide:true,stdio:['ignore','pipe','pipe']})
      let stdout='',stderr='',exceeded=false
      child.stdout.setEncoding('utf8');child.stderr.setEncoding('utf8')
      child.stdout.on('data',s=>{if(stdout.length<4_000_000)stdout+=s;else{exceeded=true;child.kill()}})
      child.stderr.on('data',s=>{stderr=(stderr+s).slice(-16000)})
      const timer=setTimeout(()=>{child.kill();reject(failure('即梦响应超时，请先检查任务记录，再决定是否重试生成。',504))},timeout)
      child.once('error',()=>{clearTimeout(timer);reject(failure('测试服务无法启动独立的即梦运行环境。',503))})
      child.once('close',code=>{
        clearTimeout(timer)
        if(exceeded){reject(failure('即梦返回的数据过大。',502));return}
        if(code!==0){reject(safeError(stdout+'\n'+stderr));return}
        resolve(login?stdout+'\n'+stderr:stdout.trim()||stderr.trim())
      })
    })
  }
  function readFields(text){
    const clean=text.replace(/\x1b\[[0-9;]*[a-z]/gi,'')
    const fields={}
    for(const name of ['verification_uri_complete','verification_uri','device_code','user_code','expires_in']){
      const match=clean.match(new RegExp('(?:^|[\\s{,])["\\\']?'+name+'["\\\']?\\s*[:=：]\\s*["\\\']?([^\\s,"\\\'\\x1b}]+)','im'))
      if(match)fields[name]=match[1]
    }
    return fields
  }
  function trustedVerification(value){
    const url=new URL(value)
    if(url.protocol!=='https:'||url.username||url.password||!/(^|\.)(jianying\.com|douyin\.com|capcut\.com|bytedance\.com|bytedance\.net)$/.test(url.hostname))throw failure('即梦返回的授权页地址无法验证。',502)
    return url.href
  }
  function accountService(run,ownership){
    let pending=null,starting=null,checking=null,cache=null,validUntil=0
    const publicLogin=p=>({state:'pending',verificationUrl:p.url,userCode:p.code,expiresAt:p.expires})
    async function status(fresh=false,approved=false){
      if(pending&&pending.expires>Date.now())return publicLogin(pending)
      pending=null
      const owner=await ownership.read()
      if(!owner&&!fresh)return {state:'signedOut'}
      if(!fresh&&cache&&validUntil>Date.now()&&owner)return cache
      let result
      try{result=await run(['user_credit'])}catch(err){if(err.status===401)return {state:'signedOut'};throw err}
      const first=result.indexOf('{'),last=result.lastIndexOf('}')
      let data
      try{data=JSON.parse(result.slice(first,last+1))}catch{throw failure('即梦未返回可识别的账号信息。',502)}
      if(data.has_cli_permission===false)throw failure('当前即梦账号尚未获得 CLI 使用权限，请在即梦查看账号权益。',403)
      if(typeof data.total_credit!=='number'||!data.user_id)throw failure('无法核对即梦账号，请重新授权。',502)
      const rawId=result.match(/"user_id"\s*:\s*(?:"([^"]+)"|(\d+))/)
      if(!rawId)throw failure('未能读取即梦账号标识。',502)
      const identity=createHash('sha256').update(rawId[1]||rawId[2]).digest('hex')
      if(owner!==identity){
        if(owner||!approved)throw failure('即梦账号与此次授权不匹配，生成已暂停。',403)
        await ownership.save(identity)
      }
      cache={state:'connected',credits:data.total_credit};validUntil=Date.now()+30000
      return cache
    }
    async function begin(){
      if(pending&&pending.expires>Date.now())return publicLogin(pending)
      const output=await run(['login','--headless'])
      if(/没有.*cli.*使用权限/i.test(output))throw safeError(output)
      const fields=readFields(output)
      if(!fields.device_code){
        if(!await ownership.read())throw failure('独立授权未建立，无法使用已有的机器登录状态。',403)
        return status(true)
      }
      if(!fields.verification_uri&&!fields.verification_uri_complete)throw failure('即梦未返回授权网址。',502)
      pending={device:fields.device_code,code:fields.user_code||'',url:trustedVerification(fields.verification_uri_complete||fields.verification_uri),expires:Date.now()+1000*(Number(fields.expires_in)||600)}
      cache=null
      return publicLogin(pending)
    }
    async function check(){
      const current=pending
      if(!current)return status()
      if(current.expires<=Date.now()){pending=null;return {state:'expired'}}
      try{
        const output=await run(['login','checklogin','--device_code='+current.device,'--poll=0'],45000)
        if(/(?:authorization[_ ]pending|not yet|pending|等待授权|尚未授权|未完成授权|未确认|未授权)/i.test(output))return publicLogin(current)
        if(/(?:expired|过期|denied|拒绝)/i.test(output)){pending=null;return {state:'expired'}}
        pending=null
        let verified
        try{verified=await status(true,true)}catch(error){if(error.status!==403)pending=current;throw error}
        if(verified.state==='signedOut'){pending=current;return publicLogin(current)}
        return verified
      }catch(err){
        if(err.status===425||/pending|等待|尚未授权|未完成授权/i.test(err.message))return publicLogin(current)
        if(err.status===403){pending=null;throw err}
        if(/expired|过期|denied|拒绝/i.test(err.message)){pending=null;return {state:'expired'}}
        throw err
      }
    }
    return {status,start:()=>starting??=(begin().finally(()=>{starting=null})),check:()=>checking??=(check().finally(()=>{checking=null}))}
  }

export {runCommand,accountService,readFields}
