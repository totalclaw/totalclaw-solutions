import test from 'node:test'
import assert from 'node:assert/strict'
import {checkEditExecution,readEditPlan} from '../services/edit-plan.mjs'
import {premiumTreatmentRule} from '../public/creative-category.mjs'

test('tracking can keep a fixed pitch or adjust tilt and focus without changing the planned path',()=>{
  const edit={move:'横移',detail:''}
  for(const camera of [
    '沿绗线横移，保持俯仰角不变。','镜头横移，同时轻微上摇露出领口。',
    '固定俯仰角，向左横移。','锁定机位的俯仰角，沿产品横移。','镜头横移，避免横移时抖动。',
    '镜头先横移，随后固定机位两秒。',
    '俯仰','微微上摇','移焦至拉链。','横移收束后，切至下一镜的固定机位。'
  ])assert.doesNotThrow(()=>checkEditExecution(edit,[],[camera]),camera)
  assert.doesNotThrow(()=>checkEditExecution(edit,['镜头轻微上摇。'],[]))
  assert.doesNotThrow(()=>checkEditExecution(edit,[],['再缓慢推近。'],'机位先横移，滑到拉链左侧后推近。'))
  assert.doesNotThrow(()=>checkEditExecution({move:'俯仰',detail:''},[],['固定机位，镜头上摇。']))
})

test('review still detects substituted paths, exclusive movements and missing product details',()=>{
  const edit={move:'横移',detail:''}
  for(const camera of ['主运镜改为推近。','改用俯仰。','镜头全程只做俯仰。','机位完全静止。',
    '镜头横移，同时完全锁定机位。','从上一镜的横移切入，镜头缓缓推近。','不横移，改用俯仰。']){
    assert.throws(()=>checkEditExecution(edit,[],[camera],'沿绗线横移。'),/本镜已安排「横移」/,camera)
  }
  assert.throws(()=>checkEditExecution({move:'固定',detail:''},[],['慢推到喷口。']),/已安排「固定」.*「推近」/)
  assert.throws(()=>checkEditExecution({...edit,detail:'袖边回弹贴住手腕。'},['仅见整衣平铺。'],['横移，上摇。']),/功能或材质特写/)
})

test('a detail can be filmed with the movement of a later cut and card-level primary paths remain distinct',()=>{
  const detail='镜头推进，绗线间的绒面受压回弹。'
  const rows=[{move:'横移',detail,cuts:[{camera:'横移'},{camera:'推近'}]},{move:'环绕',detail:''}]
  assert.deepEqual(readEditPlan({productShowcase:true,plan:rows}),[{move:'横移',detail},{move:'环绕',detail:''}])
  assert.throws(()=>readEditPlan({productShowcase:true,plan:[rows[0],{...rows[1],move:'侧移'}]}),/运镜.*重复/)
})

test('product detail matching tolerates enclosing quotes and retains spelling and action direction',()=>{
  const edit={move:'固定',detail:'盒盖向下闭合，正面「A.B JEANS」可见。'}
  for(const name of ['“A.B JEANS”',"'A.B JEANS'",'A.B JEANS']){
    assert.doesNotThrow(()=>checkEditExecution(edit,['盒盖向下闭合，正面'+name+'可见。'],['固定']))
  }
  for(const wrong of ['禁止出现“'+edit.detail+'”','盒盖向上打开，正面「A.B JEANS」可见。','盒盖向下闭合，正面「AB JEANS」可见。','盒盖向下闭合，正面「A.BJEANS」可见。']){
    assert.throws(()=>checkEditExecution(edit,[wrong],['固定']),/功能或材质特写/)
  }
})

test('selected premium treatments determine the product evidence check including films with a model',()=>{
  const plan=[{move:'横移',detail:''}]
  for(const premiumTreatment of ['inUse','productOnly']){
    assert.throws(()=>readEditPlan({productShowcase:false,plan},{premiumTreatment}),e=>{
      assert.deepEqual(e.reviewPath,['productShowcase'])
      return true
    })
    assert.throws(()=>readEditPlan({productShowcase:true,plan},{premiumTreatment}),/缺少.*特写/)
  }
  assert.doesNotThrow(()=>readEditPlan({productShowcase:false,plan},{premiumTreatment:'narrative'}))
  assert.doesNotThrow(()=>readEditPlan({productShowcase:false,plan}))
})

test('suggested camera wording passes its original check and preserves the neighbouring moves',()=>{
  for(const original of ['横移','无效拍法']){
    const plan=['横移',original,'固定'].map(move=>({move,detail:''}))
    let error
    try{readEditPlan({productShowcase:false,plan})}catch(e){error=e}
    assert.deepEqual(error.reviewPath,['plan',1,'move'])
    const fix=/改为「([^」]+)」/u.exec(error.message)[1]
    plan[1].move=fix
    assert.deepEqual(readEditPlan({productShowcase:false,plan}).map(e=>e.move),['横移',fix,'固定'])
  }
})

test('a pure product film can pull back to a close-up and track sideways within that scale',()=>{
  const detail='充电仓盖缝下方的指示灯亮起。'
  const [pull,track]=readEditPlan({productShowcase:true,plan:[{move:'快拉',detail},{move:'横移',detail:''}]},{premiumTreatment:'productOnly'})
  const brief=premiumTreatmentRule('productOnly')
  assert.match(brief,/从微距快拉到正面特写/)
  assert.match(brief,/同一景别横移/)
  assert.doesNotThrow(()=>checkEditExecution(pull,[detail],['从指示灯微距快拉至充电仓正面特写，停稳看清指示灯与盖缝的位置关系。']))
  assert.doesNotThrow(()=>checkEditExecution(track,['充电接口从盒边露出。'],['保持特写景别横移至盒侧，焦点停在接口。']))
})

test('only an explicitly locked premium camera can repeat a fixed setup across the film',()=>{
  const value={productShowcase:true,plan:[{move:'固定',detail:'侧光照清缝线的细密针脚。'},{move:'固定',detail:''}]}
  const selected={premiumTreatment:'productOnly',brief:'羽绒服 TVC，全片固定机位。'}
  assert.doesNotThrow(()=>readEditPlan(value,selected))
  assert.throws(()=>readEditPlan({...value,plan:[{move:'推近',detail:'侧光照清缝线的细密针脚。'}]},selected),/全片固定机位/)
  for(const brief of ['首镜固定机位，随后切侧移。','全片不用固定机位','Only the first shot has no camera movement','羽绒服 TVC']){
    assert.throws(()=>readEditPlan(value,{...selected,brief}),/运镜.*重复/)
  }
})

test('fast in/out and whip transitions retain their timed trajectory while the plan tracks principal families',()=>{
  const plan=['快进快出','甩摇转场','快速横移'].map(move=>({move,detail:''}))
  const edits=readEditPlan({productShowcase:false,plan})
  assert.deepEqual(edits.map(e=>e.move),['推近','摇摄','横移'])
  const pushPull='镜头快推至领口，接着快拉到衣身全貌，停稳在肩线。'
  assert.doesNotThrow(()=>checkEditExecution(edits[0],[],['快推揭示拉链。','快拉展示肩线。'],pushPull))
  assert.doesNotThrow(()=>checkEditExecution(edits[1],[],['机位甩摇穿过前景，在胸前绗线落稳。']))
  assert.doesNotThrow(()=>checkEditExecution(edits[2],[],['快速横移，在扣件占满画面时接甩镜转场。']))
  assert.throws(()=>readEditPlan({productShowcase:false,plan:[plan[1],{move:'摇摄',detail:''}]}),/运镜.*重复/)
  const locked={move:'固定',detail:'',lockedCamera:true}
  for(const camera of ['机位固定，随后甩摇到锁扣。','摄像机快进快出。','镜头在原位滚转。']){
    assert.throws(()=>checkEditExecution(locked,[],[camera]),/本镜已安排「固定」/)
  }
  assert.doesNotThrow(()=>checkEditExecution(locked,[],['机位固定，羽绒服自行绕转，后期模拟甩镜转场。']))
})
