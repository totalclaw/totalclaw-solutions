import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {Miniflare} from 'miniflare'
import {creativeRoles,legacyVideoRole,premiumImageDirection,storyboardFrameDirection} from '../public/creative-direction.mjs'
import {highEndCategory} from '../public/creative-category.mjs'

const services = new URL('../services/', import.meta.url)
const modules = [{type:'ESModule',path:fileURLToPath(new URL('test-entry.mjs', services)),contents:"import {api} from './api.mjs'; export default { fetch: api }"}]
for (const file of ['api.mjs','writer.mjs','director-card.mjs','inventory-final.mjs','review-policy.mjs','storyboard-mark-finding.mjs','writer-review.mjs','story-repair.mjs','story-audio-patch.mjs','story-formats.mjs','story-review.mjs','story-review-batch.mjs','review-text-edit.mjs','review-content.mjs','still-prompt.mjs','scene-atmosphere.mjs','jimeng.mjs','prompt-review.mjs','prompt-patches.mjs','appearance-review.mjs','camera-coverage.mjs','cut-framing.mjs','edit-plan.mjs','card-planning.mjs','../public/shot-cuts.mjs','../public/creative-category.mjs','../public/premium-audio.mjs','../public/creative-direction.mjs','../public/story-progress.mjs','../public/story-numbering.mjs','../public/brief-product.mjs','../public/mark-crop.mjs','../public/prop-views.mjs','../public/brand-marks.mjs','../public/asset-brand.mjs','../public/shot-brand.mjs','../public/video-prompts.mjs','../public/asset-appearance.mjs','../public/templates.mjs','../public/soundtrack.mjs','../public/narration-delivery.mjs','../public/shot-direction.mjs','../public/dressing-shots.mjs','../public/character-looks.mjs','../public/body-inserts.mjs','../public/featured-items.mjs','../public/scene-contents.mjs']) {
  const url = new URL(file, services)
  modules.push({type:'ESModule',path:fileURLToPath(url),contents:await readFile(url,'utf8')})
}
const storyInput = {brief:'运动鞋广告',platform:'抖音',ratio:'16:9',duration:15}
const credentials = {apiKey:'test-only-not-a-real-key'}

test('the deployed Worker request path reaches providers and refuses redirects',async t=>{
  const calls=[]
  let reply=()=>Response.json({error:{message:'Invalid API key'}},{status:401})
  const worker=new Miniflare({
    modules,modulesRoot:fileURLToPath(new URL('../',services)),compatibilityDate:'2026-05-15',
    outboundService:async request=>{calls.push(new URL(request.url));return reply(request)}
  })
  t.after(()=>worker.dispose())
  async function run(action,input){
    const res=await worker.dispatchFetch('https://studio.test/api/studio',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,input,credentials})})
    return {status:res.status,body:await res.json()}
  }
  const denied=await run('stories',storyInput)
  assert.equal(denied.status,401,JSON.stringify(denied.body))
  assert.equal(calls.length,1)
  assert.equal(calls[0].href,'https://api.deepseek.com/chat/completions')

  reply=()=>Response.redirect('https://other.example/redirect-target',307)
  const redirected=await run('stories',storyInput)
  assert.equal(redirected.status,502)
  assert.match(redirected.body.error,/重定向/)
  assert.equal(calls.length,2)

  const badImage=await run('image',{prompt:'白底产品参考图'})
  assert.equal(badImage.status,502)
  assert.match(badImage.body.error,/重定向/)
  assert.equal(calls.length,3)

  reply=request=>request.url.includes('/contents/generations/tasks/')
    ? Response.json({status:'succeeded',content:{video_url:'https://media.example/video.mp4'}})
    : Response.redirect('https://other.example/redirect-target',302)
  const media=await run('videoFile',{taskId:'test-123'})
  assert.equal(media.status,502)
  assert.equal(calls.length,5)
  assert.ok(calls.every(url=>url.hostname!=='other.example'))

  const videoPrompt='压下喷头，侧逆光照亮雾滴。'
  reply=async request=>{
    assert.equal((await request.json()).content[0].text,videoPrompt)
    return Response.json({id:'test-video-123'})
  }
  const video=await run('video',{prompt:legacyVideoRole+'\n'+storyboardFrameDirection+'\n\n'+videoPrompt,duration:5})
  assert.equal(video.status,200,JSON.stringify(video.body))

  const imagePrompts=[]
  reply=async request=>{
    imagePrompts.push((await request.json()).prompt)
    return Response.json({data:[{url:'https://media.example/scene.jpg'}]})
  }
  const original='前景为沙脊波纹细沙，中景为女孩与沙丘斜面，远景为层叠沙丘与天空。'
  const legacyLayout='\n构图规范：高质量专业场景设定图'
  for(const input of [{assetType:'scene',prompt:original},{prompt:original+legacyLayout},{assetType:'character',prompt:original}]){
    assert.equal((await run('image',input)).status,200)
  }
  for(const scenePrompt of imagePrompts.slice(0,2)){
    assert.doesNotMatch(scenePrompt,/女孩/)
    assert.match(scenePrompt,/沙脊波纹细沙/)
    assert.match(scenePrompt,/中景为沙丘斜面/)
    assert.match(scenePrompt,/单幅空景底图/)
  }
  assert.equal(imagePrompts[2],creativeRoles.art+'\n'+original)
  assert.equal((await run('image',{assetType:'scene',creativeCategory:highEndCategory,prompt:premiumImageDirection+'\n'+original})).status,200)
  assert.equal(imagePrompts[3].split(premiumImageDirection).length,2)
  assert.ok(imagePrompts[3].startsWith(premiumImageDirection+'\n'))
  assert.match(imagePrompts[3],/单幅空景底图/)

  const stillPrompt='9:16 竖幅，国际4A级高端商业服装摄影，电影质感。暖橘色薄雾中的岩台上，纯黑色羽绒服的胸前绗缝占满画面。虚化的橘色花瓣衬在左下角，远处灰岩朦胧。侧逆光勾出黑色哑光面料与银色抽绳扣的轮廓。'
  reply=async request=>{
    const {messages}=await request.json()
    assert.ok(messages[0].content.includes(premiumImageDirection))
    assert.match(messages[1].content,/银色抽绳扣/)
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({stillPrompt})}}]})
  }
  const still=await run('stillPrompt',{ratio:'9:16',brief:'高端羽绒服宣传',brandMarkSource:'',creativeCategory:highEndCategory,
    shot:{id:'shot-1',title:'绗缝',visual:'暖雾中岩石平台上的羽绒服。',framing:'胸前特写。',lighting:'侧逆光。'},
    assets:[{id:'coat',type:'prop',name:'黑色羽绒服',description:'哑光衣料，领口有银色抽绳扣。'}]})
  assert.equal(still.status,200,JSON.stringify(still.body))
  assert.equal(still.body.stillPrompt.replace(/^9:16\s*/,''),stillPrompt.slice('9:16 '.length))
})
