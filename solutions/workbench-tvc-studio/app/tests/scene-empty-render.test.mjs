import test from 'node:test'
import assert from 'node:assert/strict'
import {applyReviewedScene,normalizeSceneSettings,sceneStyleInput,submitAssetImage} from '../public/asset-images.mjs'
import {assetText} from '../public/templates.mjs'
import {defaultVideoPrompt} from '../public/video-prompts.mjs'

function desertProject(){
  const shot={id:'shot',title:'迎风',visual:'林沙站在坡顶。细沙掠过沙脊。',lighting:'女孩的裙摆逆光透亮。沙丘边缘受侧光照亮。',duration:6}
  const role={id:'hero',type:'character',name:'林沙 · 沙漠造型',look:{identity:'林沙',wearableIds:[]},shotIds:[shot.id]}
  const scene={id:'dunes',type:'scene',name:'沙丘',description:'沙丘向地平线延伸。林沙站在坡顶。',details:'远景：沙脊与天空。',
    style:'远近关系：前景为沙脊波纹细沙，中景为女孩与沙丘斜面，远景为层叠沙丘与天空。',referenceIds:['brief-ref-location'],shotIds:[shot.id]}
  scene.original=assetText(scene)
  scene.imageRevision='original'
  scene.videoAppearance={revision:'original',fields:{description:'斜面上有一名女孩。沙丘受光。',details:'',style:'暖光'}}
  return {brief:'林沙跑过沙丘。暖色斜光。',brandMarkSource:'',assets:[role,scene],shots:[shot],briefPhotos:[
    {id:'location',number:1,kind:'scene',name:'沙海',description:'远处沙丘层叠。女孩在坡顶。',url:'location.jpg'},
    {id:'hero-ref',number:2,kind:'character',name:'林沙',description:'长发女孩',url:'hero.jpg'}]}
}

test('legacy fields, image observation, refine input and submitted scene redraw describe only the location',async()=>{
  const p=desertProject(),[role,scene]=p.assets,originalRole=structuredClone(role)
  scene.url='previous-scene.jpg'
  const copied=structuredClone(scene)
  let submitted
  await submitAssetImage(copied,{assets:p.assets,briefPhotos:p.briefPhotos,branding:p,redraw:true,save:async()=>{},
    call:async(_action,input,taskId)=>{submitted=input;return {status:'submitted',taskId}}})
  assert.doesNotMatch(submitted.prompt,/女孩|林沙|人物|角色|裙摆|服饰|人影/)
  assert.match(submitted.prompt,/中景为沙丘斜面/)
  assert.deepEqual(submitted.references,['location.jpg'])
  assert.equal(normalizeSceneSettings(p.assets),true)
  assert.equal(scene.original,assetText(scene))
  assert.equal(scene.url,'previous-scene.jpg')
  assert.doesNotMatch(assetText(scene)+JSON.stringify(scene.videoAppearance),/女孩|林沙/)
  assert.equal(normalizeSceneSettings(p.assets),false)
  const {name,description,details,style}=copied
  const input=sceneStyleInput(p,{name,description,details,style},scene.shotIds,scene.referenceIds)
  assert.doesNotMatch(JSON.stringify([input.scene,input.shots,input.briefReferences,input.brief]),/女孩|林沙|裙摆|hero-ref/)
  assert.match(input.shots[0].lighting,/沙丘边缘受侧光照亮/)
  assert.deepEqual(input.briefReferences.map(r=>r.id),['brief-ref-location'])
  assert.deepEqual(role,originalRole)
  assert.match(defaultVideoPrompt(p,p.shots[0]),/林沙站在坡顶/)
})

test('inventory review applies only corrected scene fields and keeps the editable baseline and current photo aligned',()=>{
  const p=desertProject(),scene=p.assets[1]
  scene.url='existing.jpg'
  const sent={name:scene.name,description:scene.videoAppearance.fields.description,details:scene.details,style:scene.style}
  const result={...sent,style:'远近关系：沙脊波纹向地平线延伸。'}
  const previousDescription=scene.description
  assert.equal(applyReviewedScene(scene,sent,result),true)
  assert.equal(scene.description,previousDescription)
  assert.equal(scene.videoAppearance.fields.description,sent.description)
  assert.equal(scene.style,result.style)
  assert.equal(scene.videoAppearance.fields.style,result.style)
  assert.equal(scene.original,assetText(scene))
  assert.deepEqual(scene.shotIds,['shot'])
})
