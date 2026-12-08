import assert from 'node:assert/strict'
import test from 'node:test'
import {applyFinishedImage,submitAssetImage} from '../public/asset-images.mjs'
import {lookSignature} from '../public/character-looks.mjs'
import {verifiedMarkRegionVersion} from '../public/brief-product.mjs'

const chest='左胸白色「ALTO」字标',sleeve='右袖灰色「ALTO」字标'
const previous='衣领黑色「OLD」字标',other='耳柄银色「OTHER」字标'
const inspected=(...labels)=>({markRegionVersion:verifiedMarkRegionVersion,markRegions:labels.map((label,i)=>({
  label,kind:'logo',box:[.1,.1+.3*i,.3,.2+.3*i]}))})
function fixture(){
  const role={id:'role',type:'character',name:'林',details:previous,description:'人物设定。',shotIds:['s1'],
    url:'role-sheet',imageRevision:'role-v1',look:{identity:'林',state:'羽绒服',order:1,wearableIds:['brief-ref-jacket']}}
  const jacket={id:'brief-ref-jacket',type:'prop',name:'羽绒服',url:'display-padded',shotIds:['s1'],custom:true,
    descriptionSource:'photo',description:previous,details:previous,markPhoto:{image:'new-original',...inspected(chest,sleeve)}}
  const earbuds={id:'buds',type:'prop',name:'耳机',url:'other-photo',custom:true,markPhoto:{image:'other-photo',...inspected(other)},shotIds:['s1']}
  const heroPhoto={id:'jacket',kind:'product',name:'羽绒服',url:'original-at-step-one',description:previous,...inspected(previous)}
  const assets=[role,jacket,earbuds],project={brief:'羽绒服商业广告',assets,briefPhotos:[heroPhoto],shots:[{id:'s1'}]}
  return {role,jacket,assets,project}
}
async function send(f,options={}){
  let sent
  await submitAssetImage(f.role,{assets:f.assets,project:f.project,redraw:true,save:async()=>{},readReference:async a=>a.url,
    call:async(_method,input,id)=>{sent=input;return {taskId:id,status:'submitted'}},...options})
  return sent
}

test('普通重绘与反馈重绘都把替换原图上的两处新字标送入最终生图请求',async()=>{
  for(const correcting of [false,true]){
    const f=fixture()
    const correction=correcting?{lookCorrection:{sourceRevision:'role-v1',signature:lookSignature(f.role,f.assets),
      feedback:'保留现有穿搭，只调整手臂的角度。',prompt:'手臂略微放松。衣领保留「OLD」字标。'}}:{}
    const input=await send(f,correction)
    assert.deepEqual(input.references,['role-sheet','new-original'])
    for(const label of [chest,sleeve])assert.ok(input.prompt.includes(label))
    assert.doesNotMatch(input.prompt,/OLD|OTHER/)
    if(correcting)assert.match(input.prompt,/手臂略微放松/)
  }
})

test('换装首次及重新打开后再次重绘沿用新照片的识别结果，没有裁切框时也保留已读字标',async()=>{
  const f=fixture()
  f.role.wardrobeDraft={part:'上装',targetId:f.jacket.id,photo:'wardrobe-photo',note:'按上传的单品换装。',item:{
    name:'轻量羽绒服',description:'哑光面料',visibleMarks:['左袖银色「AER」刺绣字标','背领小型山峰图形徽标']}}
  const input=await send(f,{wardrobe:f.role.wardrobeDraft})
  assert.deepEqual(input.references,['role-sheet','wardrobe-photo'])
  const assertWardrobe=prompt=>{
    assert.match(prompt,/左袖银色「AER」刺绣字标/)
    assert.match(prompt,/背领小型山峰图形徽标/)
    assert.doesNotMatch(prompt,/ALTO|OLD|OTHER/)
  }
  assertWardrobe(input.prompt)
  const job=f.role.job
  delete f.role.job
  applyFinishedImage(f.role,'changed-role',f.assets,job)
  assert.deepEqual(f.jacket.garmentReference.visibleMarks,['左袖银色「AER」刺绣字标','背领小型山峰图形徽标'])
  delete f.role.imagePreviewPending
  delete f.jacket.lookRefreshRequired
  const reopened=structuredClone(f.project)
  const second=await send({project:reopened,assets:reopened.assets,role:reopened.assets[0]})
  assertWardrobe(second.prompt)
})

test('实物图核对为空或用户明确去标时，重绘不复活其它来源的旧商品字标',async()=>{
  for(const hide of [false,true]){
    const f=fixture()
    if(hide)f.project.brief='羽绒服去标'
    else Object.assign(f.jacket.markPhoto,inspected(),{visibleMarks:[chest]})
    const input=await send(f)
    assert.doesNotMatch(input.prompt,/OLD|ALTO|OTHER/)
  }
})

test('第一步对原商品的保留要求不带到换款，当前明确要求自定义的新文案仍可保留',async()=>{
  const f=fixture()
  f.project.brief='羽绒服原来衣领要保留「OLD」字标；左袖另加印「TEAM」字标。'
  f.project.brandMarkSource='保留「OLD」字标'
  const input=await send(f)
  assert.doesNotMatch(input.prompt,/OLD|OTHER/)
  assert.ok(input.prompt.includes(chest))
  assert.ok(input.prompt.includes(sleeve))
  assert.match(input.prompt,/左袖另加印「TEAM」字标/)
  assert.match(input.prompt,/仅在相应部位可见的视图还原/)
})

test('同一品牌换了印字部位时，第一步和旧人物描述里的部位都随原图更新',async()=>{
  const f=fixture(),old='衣领黑色「ALTO」字标'
  Object.assign(f.project.briefPhotos[0],inspected(old),{description:old})
  f.role.details=old
  f.project.brief='保留羽绒服衣领黑色「ALTO」字标。'
  const input=await send(f)
  assert.doesNotMatch(input.prompt,/衣领黑色/)
  for(const label of [chest,sleeve])assert.ok(input.prompt.includes(label))
})
