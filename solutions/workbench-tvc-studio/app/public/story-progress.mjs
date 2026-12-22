// Allow longer timelines additional writing and review batches.
// 文本由宿主主模型写（qiye-app，关不掉思考、单次 1–3 分钟）时整体时限放宽一倍；本机服务和页面用同一个判断
export const writerPace=()=>globalThis.process?.env?.FRAME_WRITER_BASE||globalThis.document?.documentElement?.hasAttribute?.('data-host-writer')?3:1
// 单次写稿请求的时限：宿主转发口自己最多等 180 秒，这里稍长一点，让它先报出看得懂的原因
export const writerAttemptMs=()=>writerPace()>1?305000:90000
export const storyboardTimeoutMs=seconds=>(180000+Math.ceil(Math.max(0,seconds-32)/48)*90000)*writerPace()
export const inventoryTimeoutMs=shotCount=>(180000+Math.min(18,Math.floor(Math.max(0,shotCount-1)/8))*60000)*writerPace()
export const promptReviewTimeoutMs=(targetCount=1)=>(180000+Math.max(0,Math.ceil(targetCount/6)-1)*90000)*writerPace()
// 故事阶段（三个方案并行撰写 + 复核）的总时限：60 秒以内 10 分钟，长片每多 1 分钟加 90 秒
export const storyDeadlineMs=seconds=>600000+Math.ceil(Math.max(0,(Number(seconds)||0)-60)/60)*90000
// 单个故事方案的输出预算：长片脚本镜头多，每多 1 分钟加 1024，最多 12288
export const storyDraftBudget=seconds=>Math.min(12288,4096+Math.ceil(Math.max(0,(Number(seconds)||0)-60)/60)*1024)
// 长片故事的写法要求：段落推进、镜头数量与每镜篇幅，避免一份脚本写得过长
export function longStoryRule(seconds){
  const total=Number(seconds)
  if(!Number.isInteger(total)||total<=60)return ''
  const minutes=Math.round(total/6)/10
  return '本片总长 '+total+' 秒（约 '+minutes+' 分钟），属于长片。按「开场—若干段发展—收束」组织 '+Math.max(3,Math.min(8,Math.round(total/75)))+' 个左右的段落，每段有明确的场景和事件推进，相邻段落不重复同一卖点或同一画面。'+
    '镜头数量约 '+Math.round(total/15)+'–'+Math.round(total/10)+' 镜，单镜按 10–15 秒的事件量写。为控制篇幅，每镜画面只写一句、不超过 40 字，旁白写实际要念的句子；景别、运镜和细节留给分镜阶段逐章展开。旁白总量按每秒约 3 个汉字估算，段落之间可以留白。'
}
export const isInventoryAction=action=>action==='assets'||action==='reviewAssets'

export function generationError(action,timedOut=false){
  if(action==='reviewPrompts')return timedOut?'提示词复核等待超时。已通过的镜头已保留，可继续复核。':'提示词复核连接中断。已通过的镜头已保留，可继续复核。'
  if(isInventoryAction(action))return timedOut?'资产清单等待超时，分镜和已有资产已保留。请稍后重试。':'资产清单生成中断，分镜和已有资产已保留。请稍后重试。'
  if(action==='shots')return timedOut?'分镜生成等待超时，已保留故事和原有分镜。请稍后再试。':'分镜生成中断，已保留故事和原有分镜。请稍后再试。'
  return timedOut?'故事生成等待超时，创意和参考图已保留。请稍后再试。':'故事生成中断，请稍后再试。'
}

// Both streaming and regular HTTP errors can carry a review checkpoint.
export function generationFailure(action,event,status=event.status){
  const error=Object.assign(new Error(event.error||'服务暂时不可用。'),{status})
  if(action==='reviewPrompts'&&status===422&&typeof event.reviewIssue==='string'&&event.reviewIssue)error.reviewIssue=event.reviewIssue
  const draft=event.storyDraft
  if(action==='stories'&&([402,429].includes(status)||status>=500)&&draft?.version===1&&Array.isArray(draft.stories)&&draft.stories.length===3){
    const partial=draft.phase==='drafting'
    const valid=draft.stories.every((story,index)=>partial&&story===null||story?.id==='story-'+(index+1)&&
      (partial?typeof story.title==='string'&&story.title.trim():typeof story.script==='string'&&story.script.trim()))
    if(valid&&draft.stories.some(Boolean)){
      error.storyDraft=draft
      if(event.retryStoryReview===true&&(status===502||status===504))error.retryStoryReview=true
    }
  }
  return error
}

// A JSON line can span network chunks, including a split inside a Chinese character.
export async function readGenerationProgress(response,onProgress,action='stories'){
  let pending=''
  for await (const chunk of response.body.pipeThrough(new TextDecoderStream())){
    const lines=(pending+chunk).split('\n')
    pending=lines.pop()
    for(const line of lines){
      if(!line.trim())continue
      const event=JSON.parse(line)
      if(event.error)throw generationFailure(action,event)
      const result=event.result
      if(action==='reviewPrompts'){
        if(Array.isArray(result?.reviews)&&result.reviews.length)return result
      }else if(isInventoryAction(action)){
        if(Array.isArray(result?.assets)&&(action==='reviewAssets'||result.inventoryReviewed===true))return result
      }else{
        const rows=result?.[action]
        if(Array.isArray(rows)&&(action==='shots'?rows.length>0:rows.length===3))return result
      }
      if(typeof event.progress==='string')onProgress(event.progress)
    }
  }
  throw new Error(generationError(action))
}
export {readGenerationProgress as readStoryProgress}
