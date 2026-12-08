import {createHash,randomUUID} from 'node:crypto'
import {mkdir,readFile,writeFile,rename,unlink} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {accountService} from './account.mjs'
import {sandboxRunner} from './isolation.mjs'
import * as generation from './generation.mjs'

const failure=(message,status)=>Object.assign(new Error(message),{status})
const hash=value=>createHash('sha256').update(value).digest('hex')
async function load(path) {
  try{return JSON.parse(await readFile(path,'utf8'))}
  catch(error){if(error.code==='ENOENT')return null;throw error}
}
async function save(path,data) {
  const next=path+'.'+randomUUID()
  await writeFile(next,JSON.stringify(data),{mode:0o600,flag:'wx'})
  await rename(next,path)
}
export function createService({root,runner=sandboxRunner,media=generation,accounts=accountService,samples}) {
  const clients=new Map()
  async function client(actor){
    const folder=resolve(root,actor)
    const profile=join(folder,'home'), records=join(folder,'jobs'),binding=join(folder,'account.json')
    await Promise.all([mkdir(profile,{recursive:true,mode:0o700}),mkdir(records,{recursive:true,mode:0o700})])
    const run=runner(profile)
    const owner={read:()=>load(binding),save:id=>save(binding,id)}
    let account=accounts(run,owner)
    let draftOperations
    async function submit(kind,input,id,identity){
      if(typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id))throw failure('任务请求编号无效。',400)
      const path=join(records,'request-'+id+'.json')
      const signature=hash(JSON.stringify([identity,kind,input]))
      const record=await load(path)
      if(record){
        if(record.signature!==signature)throw failure('该请求已被使用，请重新确认任务。',409)
        if(!record.result)throw failure('上次提交结果尚未确认。请先在即梦任务记录中核对，避免重复扣费。',409)
        await save(join(records,'task-'+hash(record.result.taskId)+'.json'),{identity,kind})
        return record.result
      }
      const receipt={signature,identity,kind,...(kind==='image'?{modelVersion:'5.0Pro'}:{})}
      await writeFile(path,JSON.stringify(receipt),{flag:'wx',mode:0o600})
      let result
      try{result=await media.submit(kind,input,run)}
      catch(err){if([400,401,402,403,429].includes(err.status)||(kind==='image'&&err.status===422))await unlink(path);throw err}
      await save(path,{...receipt,result})
      await save(join(records,'task-'+hash(result.taskId)+'.json'),{identity,kind})
      return result
    }
    async function handle({action,input={},requestId}){
      if(action.startsWith('sample')){
        if(!samples)throw failure('生成服务尚未接入即梦画布样片。',503)
        draftOperations??=samples(profile,records)
        return draftOperations({action,input,requestId})
      }
      if(action==='status')return account.status()
      if(action==='login')return account.start()
      if(action==='checkLogin')return account.check()
      if(action==='logout'){
        await run(['logout'])
        if(await owner.read())await unlink(binding)
        account=accounts(run,owner)
        return {state:'signedOut'}
      }
      const kind=action.startsWith('image')?'image':'video'
      if(!['image','video','imageStatus','imageRequestStatus','videoStatus','imageFile','videoFile'].includes(action))throw failure('未知的生成操作。',400)
      if(!await owner.read())throw failure('请先授权自己的即梦账号。',401)
      if((await account.status(true)).state!=='connected')throw failure('请重新授权自己的即梦账号。',401)
      const identity=await owner.read()
      if(action==='imageRequestStatus'){
        if(typeof input.requestId!=='string'||!/^[a-f0-9-]{36}$/.test(input.requestId))throw failure('任务请求编号无效。',400)
        const record=await load(join(records,'request-'+input.requestId+'.json'))
        if(!record)return {status:'not_submitted'}
        if(!record.result)return {status:'unconfirmed'}
        const taskPath=join(records,'task-'+hash(record.result.taskId)+'.json')
        const ownerRecord=record.identity?record:await load(taskPath)
        if(ownerRecord?.identity!==identity||ownerRecord.kind!=='image')throw failure('当前账号无权访问此任务。',404)
        if(!await load(taskPath))await save(taskPath,{identity,kind:'image'})
        return {...record.result,modelVersion:record.modelVersion}
      }
      if(kind===action)return submit(kind,input,requestId,identity)
      if(typeof input.taskId!=='string'||input.taskId.length>160)throw failure('任务编号无效。',400)
      const job=await load(join(records,'task-'+hash(input.taskId)+'.json'))
      if(!job||job.identity!==identity||job.kind!==kind)throw failure('当前账号无权访问此任务。',404)
      return action.endsWith('Status')?media.query(kind,input.taskId,run):media.download(kind,input.taskId,run)
    }
    return {handle,tail:Promise.resolve()}
  }
  return async(actor,body)=>{
    if(!/^[0-9a-f]{64}$/.test(actor))throw failure('访问会话无效。',403)
    if(!clients.has(actor))clients.set(actor,client(actor).catch(err=>{clients.delete(actor);throw err}))
    const state=await clients.get(actor)
    const pass=state.tail.then(()=>state.handle(body))
    state.tail=pass.catch(()=>{})
    return pass
  }
}

