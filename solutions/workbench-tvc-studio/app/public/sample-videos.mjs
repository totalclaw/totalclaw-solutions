import {accountRequest} from './jimeng-account.mjs'
import {stripVideoDirection} from './creative-direction.mjs'
import {premiumPromptNarrationMode} from './premium-audio.mjs'
import {magiVideoPrompt,videoBindingVersion,videoPrompt,videoReferences,reviewedShot,shotAssetSignature} from './video-prompts.mjs'
import {projectName} from './projects.mjs'
import {shotVoices,voiceOwnerFor,shotSpeechSignature,externalNarrationCue,noNarrationCue} from './soundtrack.mjs'
import {outfitBlocker} from './character-looks.mjs'
import {pollDelay,verificationDue} from './generation-poll.mjs'
import {fingerprint} from './asset-appearance.mjs'
import {getMarkDetails,markDetailVideoPrompt,planMarkDetails,videoMarkAssetIds} from './product-mark-details.mjs'

export const sampleCheckDelay=(sample,now)=>pollDelay(sample,20000,sample.state==='done',now)

// The personal workstation runs the official LibTV login callback on loopback.
export const localMagi=document.documentElement.hasAttribute('data-local-studio')
const service=sample=>sample.provider==='libtv'?'libtv':'sample'
const detailCapacity=(linked,storyboard)=>Math.max(0,10-linked.length-Number(Boolean(storyboard)))
const detailSlots=(descriptors,linked)=>descriptors.map(d=>({kind:d.kind,label:d.label,sourceIndex:linked.findIndex(a=>a.id===d.assetId)+1}))
const detailKey=details=>details.length?fingerprint(JSON.stringify(details.map(({assetId,label,kind,box,sourceRevision})=>
  [assetId,label,kind,box,sourceRevision]))):''
function detailPlanKey(project,shot,linked,storyboard){
  return detailKey(planMarkDetails(project,shot,linked,detailCapacity(linked,storyboard)))
}
function magiPromptWithDetails(project,shot,linked,base,details,storyboard){
  const prompt=details.length?markDetailVideoPrompt(project,shot,linked,base,details):base
  magiVideoPrompt(prompt,linked,!!storyboard,detailSlots(details,linked))
  return prompt
}

// Older drafts also saved the normal "no result yet" receipt in shot.error.
export function sampleIssue(state,reason){
  const stale=/未找到节点\s*[（(]\s*--left\s*[（(]\s*第\s*(\d+)\s*项/.exec(reason||'')
  if(stale)return '第 '+stale[1]+' 个参考素材的绑定已失效。'+(['submitted','checking','unknown'].includes(state)?'工作台会自动核对视频结果。':'再次生成此镜头时，工作台会重新绑定参考素材。')
  if(state==='failed')return reason||'视频生成失败。'
  if(['submitted','checking','unknown','done'].includes(state)&&
    /(?:尚未返回视频，可继续查询此节点或打开画布查看|暂未返回可播放的视频，请再查一次原任务|^请查看原任务记录)[。.]?$/.test(reason||''))return ''
  return reason||''
}

export function validateVideoInputs(project,shot,{storyboard=false}={}){
  const blocked=outfitBlocker(project.assets)
  if(blocked)throw new Error(blocked)
  const linked=videoReferences(project,shot)
  if(!reviewedShot(project,shot,linked))throw new Error('请先完成分镜提示词与参考图复核。')
  const limit=localMagi?10:30
  if(linked.length>limit)throw new Error('此镜头的参考图超过模型支持的 '+limit+' 张。')
  for(const asset of linked){
    if(!asset.url)throw new Error('请先完成参考图「'+asset.name+'」。')
  }
  const voices=localMagi?shotVoices(project,linked,true,shot):[]
  if(voices.length>5)throw new Error('每个分镜最多支持 5 个音色。')
  if(storyboard){
    const details=localMagi?planMarkDetails(project,shot,linked,detailCapacity(linked,true)):[]
    const base=videoPrompt(project,shot,linked,true)
    magiPromptWithDetails(project,shot,linked,base,details,true)
  }
  return {linked,voices}
}

async function inputFor(project,shot,linked,voices,readReference,prompt){
  const reviewedAssetIds=shot.review.assetIds
  const references=[]
  for(const asset of linked){
    const owner=localMagi&&asset.type==='character'&&asset.look?.identity&&voiceOwnerFor(project.assets,asset)
    references.push({id:asset.id,name:asset.name,...(localMagi?{type:asset.type}:{}),
      ...(owner&&owner.id!==asset.id?{voiceOwnerId:owner.id}:{}),image:await readReference(asset)})
  }
  return {projectId:project.id,projectName:projectName(project),title:shot.title,
    prompt,duration:Math.max(4,shot.duration),ratio:project.ratio,references,reviewedAssetIds,...(voices.length?{voices}:{})}
}

export async function prepareSample(project,shot,readReference,save,storyboard,detailOptions){
  const assetSignature=shotAssetSignature(project,shot)
  const {linked,voices}=validateVideoInputs(project,shot,{storyboard:!!storyboard})
  const voiceTasks=voices.map(v=>v.taskId).join(',')
  const review=shot.review
  const authoredPrompt=()=>JSON.stringify([shot.review?.prompt,shot.direction,shotSpeechSignature(project,shot),project.ratio,shot.duration])
  const beforeScan=authoredPrompt()
  const capacity=detailCapacity(linked,storyboard)
  const details=localMagi?await getMarkDetails(project,shot,linked,capacity,detailOptions):[]
  if(shot.review!==review||beforeScan!==authoredPrompt()||assetSignature!==shotAssetSignature(project,shot)||!reviewedShot(project,shot)){
    throw new Error('参考资产已更新，请按最新资产复核本镜提示词。')
  }
  // The scan can be the first to transcribe an inscription. Build the final
  // prompt from the verified inventory, then pin both for the provider request.
  const base=videoPrompt(project,shot,linked,localMagi)
  const prompt=localMagi?magiPromptWithDetails(project,shot,linked,base,details,storyboard):base
  const detailBasis=detailKey(details)
  const detailSignature=details.length?fingerprint(JSON.stringify([videoBindingVersion,detailKey(details),details.map(d=>fingerprint(d.image))])):''
  const input=await inputFor(project,shot,linked,voices,readReference,prompt)
  if(localMagi)input.bindingVersion=videoBindingVersion
  if(details.length)input.markDetails=details.map(({assetId,kind,label,image,box})=>({assetId,kind,label,image,siteKey:box.join(',')}))
  if(storyboard){
    const markAssetIds=videoMarkAssetIds(project,shot,linked)
    input.storyboardReference={id:'storyboard-'+shot.id,name:'分镜构图参考',image:storyboard.image,frameId:storyboard.frameId,markAssetIds}
  }
  function checkReferences(){
    storyboard?.check()
    if(assetSignature!==shotAssetSignature(project,shot)||!reviewedShot(project,shot)||base!==videoPrompt(project,shot,undefined,localMagi)||
      localMagi&&(detailBasis!==detailPlanKey(project,shot,linked,storyboard)||voiceTasks!==shotVoices(project,linked,false,shot).map(v=>v.taskId).join(','))){
      throw new Error('参考资产已更新，请按最新资产复核本镜提示词。')
    }
  }
  checkReferences()
  const provider=localMagi?'libtv':'jimeng'
  const replacedVoices=shot.sample&&(shot.sample.voiceTasks||'')!==voiceTasks
  const replacedDetails=shot.sample&&(shot.sample.detailSignature||'')!==detailSignature
  const oldBindings=localMagi&&shot.sample&&shot.sample.bindingVersion!==videoBindingVersion
  const narrationMode=premiumPromptNarrationMode(base)
  const promptChanged=shot.sample&&stripVideoDirection(shot.sample.prompt||'')!==base
  if((replacedDetails||replacedVoices||oldBindings||promptChanged)&&storyboard&&shot.sample.id===storyboard.videoId){
    if(!['preparing','quoted','unstarted'].includes(shot.sample.state)||!storyboard.renewQuote)throw new Error('请先核对原视频回执，再按最新设置准备视频。')
    storyboard.videoId=storyboard.renewQuote()
  }
  if(!shot.sample||['failed','done'].includes(shot.sample.state)||promptChanged||shot.sample.assetSignature!==assetSignature||(shot.sample.provider||'jimeng')!==provider||replacedVoices||replacedDetails||oldBindings||
    (storyboard&&shot.sample.id!==storyboard.videoId)){
    shot.sample={id:storyboard?.videoId||crypto.randomUUID(),provider,state:'preparing',prompt:base,voiceTasks,assetSignature,speechReferenceVersion:1,
      speechTextSignature:shotSpeechSignature(project,shot),
      ...(narrationMode?{narrationMode}:{}),
      ...(localMagi?{bindingVersion:videoBindingVersion}:{}),...(detailSignature?{detailSignature}:{}),
      ...(storyboard?{frameId:storyboard.frameId}:{}),
      ...(shot.review.appearanceReviewVersion?{appearanceReviewVersion:shot.review.appearanceReviewVersion}:{}),
      ...(shot.review.coverage?{coverage:shot.review.coverage}:{})}
  }
  const sample=shot.sample
  if(detailBasis)sample.detailBasis=detailBasis
  else delete sample.detailBasis
  shot.sourceDuration=input.duration
  await save()
  checkReferences()
  if(shot.sample!==sample)return
  const result=await accountRequest(service(sample)+'Prepare',input,{requestId:sample.id})
  if(shot.sample!==sample)return
  checkReferences()
  Object.assign(sample,{state:result.status,credits:result.credits,projectUrl:result.projectUrl,referenceCount:result.referenceCount??(input.references.length+details.length+Number(Boolean(storyboard))),voiceCount:input.voices?.length||0})
  delete shot.promptChanged
  if(result.status==='failed')shot.error=result.reason||'视频生成失败，请查看任务记录。'
  else delete shot.error
  await save()
}

export async function submitSample(project,shot,sample,save){
  function checkQuote(){
    const refs=videoReferences(project,shot)
    const magi=sample.provider==='libtv'
    if(shot.sample===sample&&reviewedShot(project,shot,refs)&&sample.assetSignature===shotAssetSignature(project,shot,refs)&&
      stripVideoDirection(sample.prompt||'')===videoPrompt(project,shot,refs,magi)&&
      (!magi||sample.bindingVersion===videoBindingVersion&&(sample.detailBasis||'')===detailPlanKey(project,shot,refs,sample.frameId)&&
        (sample.voiceTasks||'')===shotVoices(project,refs,false,shot).map(v=>v.taskId).join(',')))return
    if(shot.sample===sample){
      delete shot.sample
      shot.promptChanged=true
    }
    throw new Error('参考资产已更新，请按最新资产复核本镜提示词。')
  }
  checkQuote()
  const resumeUnstarted=sample.state==='unstarted'
  // Persist the recovery ID before calling the operation that can spend credits.
  sample.state='checking'
  sample.submittedAt=Math.max(Date.now(),(sample.checkedAt||0)+1,(sample.verifiedAt||0)+1)
  delete sample.checkedAt
  delete sample.verifiedAt
  await save()
  checkQuote()
  let result
  try{
    result=await accountRequest(service(sample)+'Run',{taskId:sample.id,credits:sample.credits,confirmed:true,...(resumeUnstarted?{resumeUnstarted:true}:{})})
  }catch(err){
    if(sample.provider==='libtv'&&[400,401,402,403,404,409,422,429].includes(err.status))sample.state='failed'
    shot.error=err.message;await save()
    throw err
  }
  sample.state=result.status
  const issue=sampleIssue(sample.state,result.reason)
  if(issue)shot.error=issue
  else delete shot.error
  await save()
}

export async function fetchSample(shot,saveFile,forceVerify=false){
  const sample=shot.sample
  const prefix=service(sample)
  sample.checkedAt=Date.now()
  const verify=forceVerify||verificationDue(sample,sample.checkedAt)
  if(verify)sample.verifiedAt=sample.checkedAt
  const result=await accountRequest(prefix+'Status',{taskId:sample.id,...(verify&&prefix==='libtv'?{verify:true}:{})})
  if(prefix==='libtv'&&result.taskId!==sample.id)throw new Error('视频回执与当前镜头的任务编号不匹配。')
  if(result.status==='done'){
    sample.state='done'
    const blob=await accountRequest(prefix+'File',{taskId:sample.id})
    if(!blob.size||!blob.type.startsWith('video/'))throw new Error('暂未返回可播放的视频，请再查一次原任务。')
    await saveFile(shot,blob)
    const narrationMode=sample.narrationMode||premiumPromptNarrationMode(sample.prompt)
    const separateSpeech=!sample.speechReferenceVersion&&(narrationMode?narrationMode!=='shot':[externalNarrationCue,noNarrationCue].some(cue=>sample.prompt?.includes(cue)))
    shot.video={taskId:sample.id,mode:prefix==='libtv'?'magi-2':'sample',
      ...(sample.speechReferenceVersion&&{speechReferenceVersion:sample.speechReferenceVersion,voiceTasks:sample.voiceTasks||'',
        speechTextSignature:sample.speechTextSignature}),
      ...(narrationMode?{narrationMode}:{}),...(separateSpeech?{externalNarration:true}:{})}
  }
  sample.state=result.status
  if(result.status==='quoted')sample.credits=result.credits
  const issue=sampleIssue(result.status,result.reason)
  if(issue)shot.error=issue
  else delete shot.error
}
