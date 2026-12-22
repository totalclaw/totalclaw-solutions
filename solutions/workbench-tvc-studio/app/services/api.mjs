import { identifyProduct, identifyAssetPhoto, verifyProductMarkCrops, generateStories, generateShots, generateShotDirections, generateStillPrompt, selectStillReferences, generateAssets, reviewAssets, reviewPrompts, refineSceneStyle, reviseLookPrompt, generateNarration } from './writer.mjs'
import { submitImage, getImage, submitVideo, getVideo } from './jimeng.mjs'
import {generationError} from '../public/story-progress.mjs'
import {numberStoryScript} from '../public/story-numbering.mjs'
import {polishStory,polishShot,polishSound,polishBrief} from './polish.mjs'

// Review quotes and resumable checkpoints refer to the writer's exact draft.
// Format only approved scripts for delivery, in both JSON and streaming responses.
async function numberedStories(options,progress){
  const result=await generateStories(options,progress)
  return {...result,stories:result.stories.map(story=>({...story,script:numberStoryScript(story.script,options.brief)}))}
}

const json = (body,status=200) => Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})
const storyDraftOnFailure=(action,error)=>action==='stories'&&([402,429].includes(error.status)||error.status>=500)&&error.storyDraft?
  {storyDraft:error.storyDraft,...(error.retryStoryReview&&{retryStoryReview:true})}:{}
function errorBody(action,error,fallback){
  return {error:error.publicMessage||(error.status?error.message:fallback),...storyDraftOnFailure(action,error),
    ...(action==='reviewPrompts'&&error.status===422&&(error.reviewIssue||error.publicMessage)?{reviewIssue:String(error.reviewIssue||error.message).slice(0,500)}:{})}
}
function generationStream(action,generate,options){
  const abort=new AbortController(),encoder=new TextEncoder()
  const signal=AbortSignal.any([options.signal,abort.signal])
  const stream=new ReadableStream({
    start(controller){
      const send=event=>{if(!abort.signal.aborted)controller.enqueue(encoder.encode(JSON.stringify(event)+'\n'))}
      generate({...options,signal},progress=>send({progress}))
        .then(result=>send({result}),error=>send({...errorBody(action,error,generationError(action)),status:error.status||502}))
        .finally(()=>{if(!abort.signal.aborted)controller.close()})
    },
    cancel(){abort.abort()}
  })
  return new Response(stream,{headers:{'Content-Type':'application/x-ndjson; charset=utf-8','Cache-Control':'no-store, no-transform','X-Content-Type-Options':'nosniff'}})
}
export async function api(request) {
  if (request.method!=='POST') return json({error:'请使用 POST 请求。'},405)
  const origin=request.headers.get('origin')
  if(origin && origin !== new URL(request.url).origin) return json({error:'请求来源无效。'},403)
  if(!request.headers.get('content-type')?.includes('application/json')) return json({error:'请发送 JSON。'},415)
  let action
  try {
    const payload=await request.json()
    action=payload.action
    const {credentials={},input={}}=payload
    if (['stories','shots'].includes(action) && (!Number.isInteger(input.duration)||input.duration<4||input.duration>600||typeof input.brief!=='string'||input.brief.length>2000)) return json({error:'请输入 4–600 秒的整数时长及 2000 字以内的创意。每张视频生成卡至少 4 秒。'},400)
    const writerOptions={...input,apiKey:credentials.apiKey,signal:request.signal}
    async function visualResult(generate){
      const result=await generate(writerOptions)
      if(input.brandMarkSource===undefined&&typeof writerOptions.brandMarkSource==='string')result.brandMarkSource=writerOptions.brandMarkSource
      return json(result)
    }
    switch(action) {
      case 'identifyProduct': return json(await identifyProduct(writerOptions))
      case 'identifyReference': return json(await identifyProduct(writerOptions,true))
      case 'identifyAssetPhoto': return json(await identifyAssetPhoto(writerOptions))
      case 'verifyProductMarkCrops': return json(await verifyProductMarkCrops(writerOptions))
      case 'reviseLookPrompt': return json(await reviseLookPrompt(writerOptions))
      // AI 润色：只改这一个模块的文字，结果给页面预览，用户点「采用」才保存
      case 'polishStory': return json(await polishStory(writerOptions))
      case 'polishShot': return json(await polishShot(writerOptions))
      case 'polishSound': return json(await polishSound(writerOptions))
      case 'polishBrief': return json(await polishBrief(writerOptions))
      case 'stories':
      case 'shots':
      case 'assets':
      case 'reviewAssets':
      case 'reviewPrompts': {
        const generate={stories:numberedStories,shots:generateShots,assets:generateAssets,reviewAssets,reviewPrompts}[action]
        return request.headers.get('accept')?.includes('application/x-ndjson')?generationStream(action,generate,writerOptions):json(await generate(writerOptions))
      }
      case 'narration': return json(await generateNarration(writerOptions))
      case 'shotDirections': return await visualResult(generateShotDirections)
      case 'stillPrompt': return await visualResult(generateStillPrompt)
      case 'stillReferences': return json(await selectStillReferences(writerOptions))
      case 'refineSceneStyle': return await visualResult(refineSceneStyle)
      case 'image': return json(await submitImage(credentials,input))
      case 'imageStatus': return json(await getImage(credentials,input.taskId))
      case 'video': return json(await submitVideo(credentials,input))
      case 'videoStatus': return json(await getVideo(credentials,input.taskId))
      case 'videoFile': {
        const result=await getVideo(credentials,input.taskId)
        if(result.status!=='done') return json({error:'视频仍在生成。'},409)
        const file=await fetch(result.url,{redirect:'manual'})
        if(file.status>=300 && file.status<400) return json({error:'视频下载地址发生重定向，请重新查询任务。'},502)
        if(!file.ok) return json({error:'分镜下载链接已失效。'},410)
        return new Response(file.body,{headers:{'Content-Type':'video/mp4','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})
      }
      default: return json({error:'未知的制作操作。'},400)
    }
  } catch(error) {
    if(error instanceof SyntaxError) return json({error:'请求数据格式有误。'},400)
    const status=Number(error.status)
    return json(errorBody(action,error,'本次请求未完成，请检查配置并重试。'),status>=400&&status<=599?status:500)
  }
}
