import {currentVideoAppearance,fingerprint} from './asset-appearance.mjs'
import {brandContext,stripBrandRule} from './brand-marks.mjs'
import {shotBrandBody,shotBrandContext,withStillBrand} from './shot-brand.mjs'
import {needsMarkVerification,planMarkDetails,renderMarkDetails,verifyMarkLocations} from './product-mark-details.mjs'
import {shotWithPromptFraming} from './shot-cuts.mjs'
import {withoutPropBackdrop} from './studio-backdrop.mjs'
import {markFidelityRule,markOriginal,markOriginalBasis,markOriginalNames,readMarkReference,uploadedOriginal,withoutMarkBacking} from './mark-originals.mjs'
import {isHighEndProject,projectCreativeCategory} from './creative-category.mjs'
import {premiumImageDirection,stripVideoDirection} from './creative-direction.mjs'
import {environmentScene,projectCharacterNames,projectPropNames,propTerms} from './scene-contents.mjs'
import {stripVoiceAnchors} from './soundtrack.mjs'
import {appearanceAssetIds,reviewedShot,reviewedVideoText,shotAssetSignature,videoReferences} from './video-prompts.mjs'

export const storyboardPending = shot => ['draw','poll','video'].includes(shot.storyboardRun?.phase)
const planVersion=4

// The provider refused this exact picture. Account, quota and transport
// failures say nothing about the content, so they keep the written prompt.
const accountFailure=/积分不足|算力|创建任务失败|余额|额度|登录|授权|权限|并行|上限|超时|网络|连接|画布|绑定|模型配置|\b(?:credit|quota|login|timeout|network)/iu
const contentFailed=run=>!!run?.imageFailed&&!accountFailure.test(run.failReason||'')
function imageFailure(run,reason,refs){
  const count=(run.previousFailure?.count||0)+1
  const cause=String(reason||'分镜参考图生成失败').replace(/[，,]?\s*请(?:稍后再试|重新生成此镜头)[。.]?$/u,'').replace(/[。.]$/u,'')
  if(accountFailure.test(cause))return reason
  if(count<2)return cause+'。再点「生成视频」会换一种画面写法，不会原样重交。'
  if(run.skippedAssetIds?.length)return '分镜参考图连续 '+count+' 次生成失败（'+cause+'），已换过写法，也试过减少参考图。请编辑提示词简化画面，或更换参考图：'+refs.map(a=>a.name).join('、')+'。'
  return '分镜参考图连续 '+count+' 次生成失败（'+cause+'），换过写法仍未通过，多半不是网络问题。请编辑提示词简化画面，或更换参考图：'+(refs.map(a=>a.name).join('、')||'无')+'。'
}

// Old pending jobs store only a digest. Recreate that digest locally to prevent
// a paid frame from before a wardrobe or framing change being used for the new
// take. This migration text is never submitted to either generation service.
function legacySignature(project,shot,refs){
  const approved=stripVoiceAnchors(reviewedVideoText(project,shot,refs,stripVideoDirection(shot.review.prompt)))
  const blocks=approved.split(/\n\s*---\s*\n/).filter(block=>!block.trimStart().startsWith('前一个分镜描述：'))
  const visuals=blocks.map(block=>{
    if(!block.trimStart().startsWith('当前分镜的分段描述：'))return block
    const nextBeat=block.search(/^\s*(?:[1-9]\d*(?:\.\d+)?|0\.\d*[1-9]\d*)\s*[–—~-]\s*\d+(?:\.\d+)?\s*秒/mu)
    return nextBeat<0?block:block.slice(0,nextBeat)
  }).join('\n').split('\n').filter(line=>!/^\s*(?:音效|本镜对白[／/]旁白|对白旁白|台词|切出尾帧)[：:]/u.test(line))
    .join('\n').replace(/\{\{Mixed (\d+)\}\}/g,'图$1')
  const oldPrompt=[isHighEndProject(project)&&premiumImageDirection,
    '绘制本镜一张可直接剪入广告的静帧，遵守本镜的切入首帧、景别和裁切。按下方已复核的取景与动作，选择一个清楚的瞬间，不把不同时间的动作同时画出。',
    '只输出一幅连续画面。参考图用于还原已经确认的主体与环境，不复制参考图的白底、网格或多视图排版。所有导演指令、镜号和时间码都留在画外。',
    '项目画幅：'+project.ratio,visuals].filter(Boolean).join('\n')
  return fingerprint(JSON.stringify([1,project.ratio,shotAssetSignature(project,shot,refs),approved,oldPrompt]))
}

// The provider never says which input it refused. After a rewrite also fails,
// leave out one scenery or prop picture at a time, then all of them; the prompt
// still describes them and the video still receives every picture. People,
// uploaded logos, user pictures and marked products are never left out.
const maxAutoRetries=4
function skippableSets(project,refs,marking){
  const marked=new Set(marking.productMarks.map(row=>row.name))
  const ids=refs.filter(a=>a.type!=='character'&&!a.custom&&!markOriginal(project,a)&&!marked.has(a.name))
    .sort((a,b)=>Number(b.type==='prop')-Number(a.type==='prop')).map(a=>a.id)
  return [...ids.map(id=>[id]),...(ids.length>1?[ids]:[])]
}
// Refunded refusals continue by themselves within the one image the user
// authorized. Anything that may have been charged waits for the user.
function retryRefusedFrame(project,shot,run){
  const count=(run.previousFailure?.count||0)+1
  if(!/(?:返还|退还|退回)/u.test(run.failReason)||accountFailure.test(run.failReason)||
    (run.autoRetries||0)>=maxAutoRetries||count>=2+(run.skippableCount||0))return false
  Object.assign(run,{previousFailure:{count,prompt:run.stillPrompt},autoRetries:(run.autoRetries||0)+1,
    frameId:crypto.randomUUID(),phase:'draw',stillPrompt:'',frameReady:false,frameSubmitted:false})
  for(const key of ['binding','unboundSignature','skippedAssetIds','imageFailed','failReason'])delete run[key]
  run.signature=storyboardPlan(project,shot).signature
  return true
}

export function stillPromptBasis(project,shot){
  return fingerprint(JSON.stringify([brandContext(project),projectCreativeCategory(project),project.ratio,
    shot.id,shot.title,shot.visual,shot.framing,shot.lighting,shot.camera,shot.beats,shot.direction,shot.edit,shot.wardrobeChanges,...(shot.cuts?[shot.cuts]:[])]))
}

// Reviewed staging can change the first crop without rewriting the original
// cut list. Use the same opening for the writer and for mark visibility.
function openingFrame(shot){
  const segment=shot.review.prompt.split('当前分镜的分段描述：')[1]?.split(/\n\s*---\s*\n/)[0]||''
  const next=segment.search(/^\s*(?:[1-9]\d*(?:\.\d+)?|0\.\d*[1-9]\d*)\s*[–—~-]\s*[\d.]+\s*秒\s*$/mu)
  const first=next<0?segment:segment.slice(0,next)
  const original=shot.cuts?.[0]||shot.beats?.[0]||shot
  return {
    visual:first.match(/^画面[：:]([^\n]+)/m)?.[1]?.trim()||original.visual||shot.visual,
    framing:first.match(/^景别[：:]([^\n]+)/m)?.[1]?.trim()||original.framing||shot.framing,
    lighting:first.match(/^光影[：:]([^\n]+)/m)?.[1]?.trim()||shot.lighting,
    cues:first.split('\n').filter(line=>/^(?:切入首帧|画面|景别|光影|站位与朝向|穿戴取景边界)[：:]/.test(line)).join('\n')
  }
}

export function storyboardPlan(project,shot,confirmed,binding=shot.storyboardRun?.binding){
  const refs=videoReferences(project,shot)
  if(refs.length>9)throw new Error('每镜需要为分镜参考图预留一个位置，最多可关联 9 张资产图。')
  if(!reviewedShot(project,shot,refs))throw new Error('请先完成分镜提示词与参考图复核。')
  const basis=stillPromptBasis(project,shot)
  const staged=shotWithPromptFraming(shot)
  const opening=openingFrame(staged)
  const first={...staged,opening}
  // Discovering another inscription on the very same upload updates the frame
  // references below. Only an edit to the authored shot or asset invalidates consent.
  const originalMarks=shotBrandContext(project,first,refs,true,undefined,[],{includeCropEvidence:false})
  const marks=markOriginalBasis(project,shot,refs)
  const sourceSignature=fingerprint(JSON.stringify([2,basis,shot.stillPrompt,shotAssetSignature(project,shot,refs),
    shot.review.prompt,shot.review.coverage?.opening,...(originalMarks.productMarks.length?[originalMarks.productMarks]:[]),
    ...(marks.length?[{markOriginals:marks}]:[])]))
  if(confirmed&&(!project.shots.includes(shot)||confirmed.sourceSignature!==sourceSignature)){
    throw new Error('分镜或参考资产已更新，请按最新内容重新生成。')
  }
  const old=shot.storyboardRun
  const rewrite=contentFailed(old)&&old.sourceSignature===sourceSignature
  if(rewrite||binding?.sourceSignature!==sourceSignature||typeof binding.prompt!=='string'||!Array.isArray(binding.assetIds))binding=undefined
  const frameRefs=binding?refs.filter(ref=>binding.assetIds.includes(ref.id)):undefined
  if(frameRefs&&frameRefs.length!==binding.assetIds.length)throw new Error('分镜画面引用的资产已更新，请按最新内容重新生成。')
  const openingDetails=planMarkDetails(project,shot,frameRefs??refs,frameRefs?10-frameRefs.length:Infinity,{forStill:true})
  const marking=shotBrandContext(project,first,frameRefs??refs,true,undefined,openingDetails)
  const signature=fingerprint(JSON.stringify([planVersion,sourceSignature,binding?.prompt,binding?.assetIds,openingDetails]))
  const original=shot.stillPromptBasis===basis&&!shot.promptDraft&&!shot.promptChanged&&!shot.review.coverage?.opening&&
    !appearanceAssetIds(project,shot,refs).length&&(!marking.productMarks.length||
      shot.stillPrompt&&withStillBrand(shot.stillPrompt,marking)===shot.stillPrompt)
  const prompt=rewrite?'':binding?.prompt||(old?.planVersion===planVersion&&old.sourceSignature===sourceSignature?old.stillPrompt:'')||
    (original?shot.stillPrompt:'')
  return {refs,frameRefs,binding,sourceSignature,signature,marking,opening,openingDetails,reviewedOpening:staged.review.coverage?.opening,prompt}
}

function stillCandidates(project,refs){
  const terms=propTerms(projectPropNames(project.assets)),people=projectCharacterNames(project.assets)
  return refs.map(asset=>{
    const {id,type,name,description,details,style}={...asset,...currentVideoAppearance(asset)}
    return environmentScene(withoutPropBackdrop({id,type,name,description,details,style}),terms,people)
  })
}

function stillWriterInput(project,shot,{refs,marking,opening,reviewedOpening}){
  // Time ranges supply just the first visible moment. Explicit notes and
  // corrected asset descriptions can also occur outside the timeline.
  const sections=stripBrandRule(stripVoiceAnchors(stripVideoDirection(shot.review.prompt))).split(/\n\s*---\s*\n/)
  const reviewedPrompt=sections.map(section=>{
    const block=section.trim()
    if(/^当前分镜的分段描述[：:]/u.test(block))return opening.cues
    if(/^(?:前一个分镜描述|资产图锚定|本镜出镜与用图)[：:]/u.test(block))return ''
    if(shot.cuts?.length>1&&!/^用户(?:分镜)?补充[：:]/u.test(block))return ''
    return block.split('\n').filter(line=>!/^\s*(?:音效|本镜原声|画外旁白|本镜对白[／/]旁白|对白旁白|台词|运镜|运镜与切点|本镜主运镜)[：:]/u.test(line)).join('\n')
  }).filter(Boolean).join('\n')
  const {visual,framing,lighting}=opening
  const {id,title,stillPrompt}=shot,exactMarks=markOriginalNames(project,refs)
  return {...brandContext(project),planReferences:true,creativeCategory:projectCreativeCategory(project),ratio:project.ratio,
    shot:{id,title,visual,framing,lighting,opening:reviewedOpening,stillPrompt:stillPrompt&&withStillBrand(stillPrompt,marking)},
    reviewedPrompt:shotBrandBody(reviewedPrompt,marking),assets:stillCandidates(project,refs),productMarks:marking.productMarks,
    ...(marking.markSubjects?{markSubjects:marking.markSubjects}:{}),
    ...(exactMarks.length?{exactMarks}:{}),...(shot.storyboardRun?.previousFailure?.prompt?{previousFailedPrompt:shot.storyboardRun.previousFailure.prompt}:{})}
}

// Image and video have separate durable request IDs. A retry can also reuse
// the written prompt after a transport error or a failed image.
export function authorizeStoryboard(shot,plan){
  const old=shot.storyboardRun
  if(storyboardPending(shot)&&old.signature===plan.signature)return old
  const reuse=old?.signature===plan.signature&&!old.imageFailed
  const ready=!!(reuse&&old.frameReady),submitted=!!(reuse&&old.frameSubmitted)
  const startedAt=Math.max(Date.now(),(old?.updatedAt||0)+1)
  const previousFailure=contentFailed(old)&&old.sourceSignature===plan.sourceSignature?
    {count:(old.previousFailure?.count||0)+1,prompt:old.stillPrompt||''}:undefined
  return shot.storyboardRun={
    planVersion,sourceSignature:plan.sourceSignature,signature:plan.signature,stillPrompt:plan.prompt,binding:plan.binding,frameId:reuse?old.frameId:crypto.randomUUID(),videoId:crypto.randomUUID(),
    // 沿用已提交的分镜图时，通道（LibTV / 自有模型）跟着原回执
    ...(reuse&&old.channel?{channel:old.channel}:{}),
    frameReady:ready,frameSubmitted:submitted,phase:ready?'video':submitted?'poll':'draw',
    ...(previousFailure?{previousFailure}:{}),
    startedAt,updatedAt:startedAt,previousSampleId:shot.sample?.id,
  }
}

export async function advanceStoryboard(project,shot,run,{call,writeStill,selectReferences,markOptions,readReference,crop,save,makeVideo,projectName,checkCurrent}){
  let plan=storyboardPlan(project,shot)
  const legacy=(run.planVersion||1)<planVersion
  const authorizedSignature=legacy&&!run.planVersion?legacySignature(project,shot,plan.refs):run.signature
  const check=()=>{
    checkCurrent()
    if(shot.storyboardRun!==run||(legacy?authorizedSignature!==run.signature:run.signature!==plan.signature)||storyboardPlan(project,shot).signature!==plan.signature)
      throw new Error('分镜或参考资产已更新，请按最新内容重新生成。')
  }
  check()
  if(run.phase==='draw'||run.phase==='poll'){
    let result
    if(run.phase==='draw'&&!legacy){
      if(!run.stillPrompt){
        const written=await writeStill(stillWriterInput(project,shot,plan))
        check()
        if(typeof written?.stillPrompt!=='string'||!written.stillPrompt.trim())throw new Error('未收到本镜的画面提示词，请重新生成此镜头。')
        run.stillPrompt=written.stillPrompt.trim()
        await save()
      }
      if(!plan.binding){
        const stillPrompt=run.stillPrompt
        const assets=stillCandidates(project,plan.refs)
        const {assetIds}=assets.length?await selectReferences({stillPrompt,assets}):{assetIds:[]}
        check()
        if(!Array.isArray(assetIds)||new Set(assetIds).size!==assetIds.length||assetIds.some(id=>!plan.refs.some(ref=>ref.id===id)))throw new Error('分镜画面与参考资产未能逐一对应，请重新核对。')
        const chosen=plan.refs.filter(ref=>assetIds.includes(ref.id))
        const sets=skippableSets(project,chosen,plan.marking),failures=run.previousFailure?.count||0
        const skipped=failures>=2&&sets.length?sets[Math.min(failures-2,sets.length-1)]:[]
        const selected=chosen.filter(ref=>!skipped.includes(ref.id))
        run.skippableCount=sets.length
        if(skipped.length)run.skippedAssetIds=skipped
        else delete run.skippedAssetIds
        const binding={sourceSignature:plan.sourceSignature,prompt:stillPrompt,assetIds:selected.map(ref=>ref.id)}
        // A fresh photo scan may legitimately change the detail inventory. A
        // concurrent edit to the shot, source photo or active take may not.
        await verifyMarkLocations(project,shot,selected,{...markOptions,readReference,forStill:true})
        checkCurrent()
        if(shot.storyboardRun!==run||stillPrompt!==run.stillPrompt)throw new Error('分镜或参考资产已更新，请按最新内容重新生成。')
        plan=storyboardPlan(project,shot,plan,binding)
        run.unboundSignature=run.signature
        run.binding=binding
        run.signature=plan.signature
        await save()
      }
      check()
      if(needsMarkVerification(project,shot,plan.frameRefs,{forStill:true}))throw new Error('商品参考图的完整标识还未核对，请按当前商品原图重新生成这一镜。')
      const references=await Promise.all(plan.frameRefs.map(async asset=>({
        id:asset.id,name:asset.name,image:await readMarkReference(project,shot,asset,readReference),
        ...(plan.openingDetails.length?{type:asset.type}:{}),
        ...(!uploadedOriginal(project,asset)&&!asset.custom&&asset.imageRevision&&asset.lastImageRequest?.id===asset.imageRevision?{taskId:asset.imageRevision}:{})
      })))
      const details=await renderMarkDetails(project,plan.frameRefs,plan.openingDetails,crop)
      for(const {assetId,label,kind,box,image} of details){
        const owner=plan.frameRefs.find(asset=>asset.id===assetId)
        const siteKey=box.join(',')
        references.push({id:'mark-'+fingerprint(JSON.stringify([assetId,label,kind,siteKey])),
          name:owner.name+' · '+(kind==='logo'?'Logo':'文字')+'细节',image,markDetail:{assetId,kind,label,siteKey}})
      }
      check()
      result=await call('libtvImageSubmit',{mode:'storyboard',confirmed:true,projectId:project.id,projectName,
        title:shot.title,ratio:project.ratio,prompt:[withoutMarkBacking(project,shot,plan.frameRefs,withStillBrand(plan.binding.prompt,plan.marking)),markFidelityRule(project,shot,plan.frameRefs)].filter(Boolean).join('\n'),references,storyboardBindings:{assetIds:plan.binding.assetIds,
          markSites:plan.openingDetails.map(({assetId,box})=>({assetId,siteKey:box.join(',')}))}},{requestId:run.frameId,...(run.channel?{channel:run.channel}:{})})
    }else{
      // An older tab may already have submitted the image before its receipt was saved.
      try{result=await call('libtvImageStatus',{taskId:run.frameId,verify:true},run.channel?{channel:run.channel}:{})}
      catch(error){
        if(!legacy||error.status!==404)throw error
        throw new Error('未找到旧分镜图回执，请核对账号后重新生成此镜头。')
      }
    }
    check()
    if(result.taskId!==run.frameId)throw new Error('分镜参考图回执与当前镜头不一致。')
    if(result.status==='failed'){
      run.imageFailed=true
      run.failReason=result.reason||''
      if(!legacy&&retryRefusedFrame(project,shot,run)){
        await save()
        return
      }
      throw new Error(imageFailure(run,result.reason,run.skippedAssetIds?.length?plan.refs:plan.frameRefs||plan.refs))
    }
    if(legacy&&result.status==='quoted')throw new Error('此镜头的旧分镜图尚未提交，请重新生成此镜头以使用新的画面提示词。')
    run.frameReady=result.status==='done'
    run.frameSubmitted=result.status!=='quoted'
    run.phase=run.frameReady?'video':run.frameSubmitted?'poll':'draw'
    await save()
  }
  if(run.phase==='video'){
    check()
    if(legacy){
      if(shot.sample?.id===run.videoId&&['submitted','done','checking','unknown'].includes(shot.sample.state)){
        run.phase='complete'
        await save()
        return
      }
      throw new Error('这张旧分镜图尚未按画面文案核对参考图，请重新生成这一镜。')
    }
    await makeVideo(run,check)
    check()
    run.phase='complete'
    await save()
  }
}
