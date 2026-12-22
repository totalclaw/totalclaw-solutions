import test from 'node:test'
import assert from 'node:assert/strict'
import {mixedUpCut} from '../public/cut-match.mjs'
import {reviewVideoPrompts} from '../services/prompt-review.mjs'
import {reviewInput,withPropInteractions} from '../public/video-prompts.mjs'

// 2026-12-22：两张深色界面，复核把第一段“广告视频工作台”整段写成了第二段的珠宝界面
const ad='广告视频创作工作台，顶部相机镜头横幅，快速下摇至故事设定表单，右侧汽车、香氛灵感卡片点亮。'
const ring='硬切至深色珠宝戒指设计工作台，左侧款式参数区，右侧蓝紫宝石戒指预览被冷色聚光扫亮。'
const cuts=[{duration:3,storyShotIds:[1],visual:ad,framing:'全景，界面占满画面。',camera:'下摇。'},{duration:2,storyShotIds:[2],visual:ring,framing:'全景，三栏入画。',camera:'微推。'}]
const refs=[{name:'广告工作台界面'},{name:'珠宝工作台界面'}]
const text=(first,second=ring)=>'当前分镜的分段描述：\n0–3 秒\n剪辑：切入\n画面：'+first+'\n\n3–5 秒\n剪辑：硬切\n画面：'+second

test('a segment rewritten as another cut or an image given another name is found',()=>{
  assert.equal(mixedUpCut({cuts},text(ad)),undefined)
  assert.equal(mixedUpCut({cuts},text('镜头横幅下，故事设定表单逐项清晰，右侧汽车与香氛灵感卡片亮起。')),undefined)
  assert.equal(mixedUpCut({cuts},text('一只猫走过窗台，阳光落在它的背上。')),undefined)
  assert.equal(mixedUpCut({cuts},text(ring,ad)),undefined) // 只是换了先后
  assert.deepEqual(mixedUpCut({cuts},text('深色珠宝戒指设计工作台，左侧款式参数区，右侧蓝紫宝石戒指预览被聚光扫亮。')),{cut:1,used:2,visual:ad})
  assert.equal(mixedUpCut({cuts},text(ad)+'\n场景「珠宝工作台界面」 {{Mixed 1}}：全屏',refs).ref,'广告工作台界面')
  assert.equal(mixedUpCut({cuts},text(ad)+'\n场景「广告工作台界面」 {{Mixed 1}}：全屏\n场景「珠宝工作台界面」 {{Mixed 2}}：全屏',refs),undefined)
})

test('review sends a mixed-up segment back with the cut it must show',async()=>{
  const shot={id:'s',title:'案例',duration:5,visual:ad+ring,framing:'全景',camera:'下摇',cuts,beats:cuts.map(({visual,camera})=>({visual,camera}))}
  const project={shots:[shot],assets:refs.map((r,i)=>({id:'a'+i,type:'scene',name:r.name,description:'界面',details:'',style:'',shotIds:['s'],url:'data:'+i}))}
  const row={id:'s',subjects:refs.map((r,i)=>({type:'scene',name:r.name,assetId:'a'+i,direction:'全屏呈现。'})),patches:[]}
  let seen
  const {reviews:[review]}=await reviewVideoPrompts({...reviewInput(project),shotId:'s'},async(_o,_r,input,_b,validate)=>{
    if(!input.catalog)return validate({productShowcase:false,plan:[{id:'s',move:'下摇',detail:''}]})
    const line=input.targets[0].editableLines.find(l=>l.text===ad)
    const wrong={...row,patches:[{lineId:line.id,to:'深色珠宝戒指设计工作台，左侧款式参数区，右侧蓝紫宝石戒指预览被聚光扫亮。'}]}
    assert.throws(()=>validate({shots:[wrong]}),error=>{seen=String(error.message)+JSON.stringify(error);return true})
    return validate({shots:[row]})
  })
  assert.match(seen,/第 1 个卡内镜头写成了第 2 个镜头的内容/)
  assert.ok(review.prompt.includes('画面：'+ad))
})

// 2026-12-22：复核已把第一段改对，终稿外观核对却把这一行标成“要改”又给不出可用改法，整镜反复失败
test('an unusable wording change on a correct line keeps that line instead of blocking the shot',async()=>{
  for(const broken of [text=>text,text=>text.replace('「广告工作台界面」','「珠宝工作台界面」'),text=>text.replace(' {{Mixed 1}}','')]){
    const shot={id:'s',title:'案例',duration:5,visual:ad+ring,framing:'全景',camera:'下摇',cuts,edit:{move:'下摇',detail:''},appearanceAssetIds:['a0'],beats:cuts.map(({visual,camera})=>({visual,camera}))}
    const project={shots:[shot],assets:refs.map((r,i)=>({id:'a'+i,type:'scene',name:r.name,description:'界面',details:'',style:'',shotIds:['s'],url:'data:'+i}))}
    let audits=0
    const {reviews:[review]}=await reviewVideoPrompts({...reviewInput(project),shots:[shot],shotId:'s'},async(_o,_r,input,_b,validate)=>{
      if(input.phase==='finalAppearance'){
        const row=input.lines.find(l=>l.text.includes('「广告工作台界面」 {{Mixed 1}}'))
        for(;;){
          audits++
          try{return validate({keep:input.lines.filter(l=>l!==row).map(l=>l.line),changes:[{line:row.line,text:broken(row.text)}]})}
          catch(error){if(audits>2)throw error}
        }
      }
      if(input.lines)return validate({keep:input.lines.map(l=>l.line),changes:[]})
      return validate({shots:[{id:'s',subjects:refs.map((r,i)=>({type:'scene',name:r.name,assetId:'a'+i,direction:'全屏呈现。'})),patches:[]}]})
    })
    assert.ok(audits>=1&&audits<=2)
    assert.ok(review.prompt.includes('「广告工作台界面」 {{Mixed 1}}'))
    assert.ok(review.prompt.includes('画面：'+ad))
  }
})

test('an edited prop interaction survives; untouched and newly bound props use the saved one',()=>{
  const prop=(id,name,now)=>({id,type:'prop',name,shotInteractions:{s:now}})
  const refs=[prop('a','冰雕','左右摆动两次后定格。'),prop('b','字样','右手托起。')]
  const text='当前分镜的分段描述：\n0–9 秒\n画面：起舞。\n\n---\n\n本镜道具交互：\n冰雕：踏鼓起舞。'
  const edited=withPropInteractions(text,{id:'s',promptDraft:{text,assetIds:['a']}},refs)
  assert.match(edited,/冰雕：踏鼓起舞。\n字样：右手托起。/)
  assert.doesNotMatch(edited,/摆动两次/)
  assert.match(withPropInteractions(text,{id:'s'},refs),/冰雕：左右摆动两次后定格。/)
})
