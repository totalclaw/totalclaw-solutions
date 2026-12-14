import {accountRequest} from './jimeng-account.mjs'
import {pollDelay,verificationDue} from './generation-poll.mjs'

export const awaitingSound=job=>job&&!job.mediaKey&&['submitted','checking','unknown','done'].includes(job.state)
export const soundCheckDelay=(job,now)=>pollDelay(job,20000,job.state==='done',now)

export async function readSoundResult(job,forceVerify=false,call=accountRequest){
  job.checkedAt=Date.now()
  const verify=forceVerify||verificationDue(job,job.checkedAt)
  if(verify)job.verifiedAt=job.checkedAt
  // 回执记下了通道（自有模型 'own' / LibTV），查询和取文件按回执走
  const channel=job.channel==='own'?{channel:'own'}:{}
  const result=await call('libtvAudioStatus',{taskId:job.id,...(verify?{verify:true}:{})},channel)
  if(result.taskId!==job.id)throw new Error('音频回执与当前任务不匹配。')
  if(!['done','failed','submitted','unknown','checking','quoted'].includes(result.status))throw new Error('暂未读到音频状态，将继续核对原任务。')
  if(result.status!=='done')return result
  const file=await call('libtvAudioFile',{taskId:job.id},channel)
  if(!file.size||!file.type.startsWith('audio/'))throw new Error('正在取回可播放的音频，将继续核对原任务。')
  return {...result,file}
}
