import test from 'node:test'
import assert from 'node:assert/strict'
import {checkShotBrand,shotBrandBody,shotBrandContext} from '../public/shot-brand.mjs'
import {reviewInput} from '../public/video-prompts.mjs'
import {reviewVideoPrompts} from '../services/prompt-review.mjs'
import {framePair} from './fixtures/cut-frames.mjs'

// 2026-12-22：Logo 作为参考图上传、又是出镜道具时，镜头 1 反复停在「本次提示词复核未能完成」
const source='图7泰途AI品牌标识以科幻视觉方式点亮：白底上蓝色电路T形科技树流光闪烁，外围浅蓝环线与客服、办公节点依次亮起，作为片头品牌记忆点'
const brief='抖音宣传片，围绕泰途AI（TotalClaw）展开。开场用'+source+'。最后冰雕的兵马俑跳舞，左手接泰途logo，右手接Ai字样'
const logo={id:'logo',type:'prop',name:'泰途AI（TotalClaw）',description:'T形科技树标识',details:'',style:'',url:'logo.png',referenceIds:['brief-ref-logo'],shotIds:['s1','s2'],featuredSources:['泰途AI（TotalClaw）']}
const warrior={id:'warrior',type:'prop',name:'冰雕兵马俑',description:'冰雕武士',details:'',style:'',url:'w.png',shotIds:['s2']}
const letters={id:'ai',type:'prop',name:'发光“AI”字样',description:'发光字',details:'',style:'',url:'ai.png',shotIds:['s2']}
const detail='白底蓝色电路T形科技树标识从中心点亮'
const project={brief,brandMarkSource:source,featuredSources:['泰途AI（TotalClaw）'],featuredSourceBrief:brief,
  briefPhotos:[{id:'logo',number:7,kind:'reference',url:'x',name:'泰途AI品牌标识',description:'蓝色电路板风格的T形科技树标识，弧形“totalclaw”字样，底部为蓝色“泰途AI”文字'}],
  assets:[logo,warrior,letters],
  shots:[{id:'s1',duration:4,title:'标识点亮',visual:'全黑空间中，'+detail+'。',framing:'中心构图',camera:'微推。',edit:{move:'推近',detail:''}},
    {id:'s2',duration:4,title:'冰舞',visual:'冰雕兵马俑左臂托举泰途AI蓝色T形标识。',framing:'全景',camera:'拉远。',edit:{move:'拉远',detail:''}}]}
const contexts=(p,id)=>[p,reviewInput(p)].map(q=>shotBrandContext(q,q.shots.find(s=>s.id===id),q.assets.filter(a=>a.shotIds.includes(id))))

test('an uploaded logo that is itself the subject keeps its authored description, in the page and on the server',()=>{
  for(const ctx of contexts(project,'s1'))for(const text of [detail,'标识点亮·AI团队入列','品牌标识完整入画','“totalclaw”字样清晰']){
    checkShotBrand(text,ctx)
    assert.equal(shotBrandBody(text,ctx),text)
  }
  for(const ctx of contexts(project,'s2'))for(const text of ['冰雕兵马俑左臂托举泰途AI蓝色T形标识','右臂托起发光“AI”字样','双手托举标识至胸前']){
    checkShotBrand(text,ctx)
    assert.equal(shotBrandBody(text,ctx),text)
  }
})

test('the logo does not license other brands or printing it on objects',()=>{
  for(const ctx of contexts(project,'s2'))for(const bad of ['左手托举NIKE标识','右手托起“NOON”字样','衣服胸前印有泰途AI标识','瓶身的泰途AI标识清晰']){
    assert.throws(()=>checkShotBrand(bad,ctx),/修正标识/,bad)
  }
  const unmarked={...project,brandMarkSource:''}
  for(const ctx of contexts(unmarked,'s2'))assert.equal(ctx.markSubjects,undefined)
  const tote={...logo,id:'tote',name:'帆布袋',featuredSources:[]}
  assert.equal(shotBrandContext(project,project.shots[0],[tote]).markSubjects,undefined)
  // 没有参考图、创意里也没写过的字样，不能靠资产名放行
  const invented={...letters,name:'发光“NOON”字样'}
  assert.equal(shotBrandContext(project,project.shots[1],[invented]).markSubjects,undefined)
})

test('video review accepts the logo as subject, focus, frame and in the hands of another subject',async()=>{
  async function run(shotId,subjects,frame,focus){
    return reviewVideoPrompts({...reviewInput(project),shotId},async(_o,_r,input,_b,validate)=>{
      if(!input.catalog)return validate({productShowcase:false,plan:project.shots.map(s=>({id:s.id,...s.edit}))})
      return validate({shots:[{id:shotId,subjects,patches:[],coverage:{scale:'全景',angle:'正面',height:'平视',focus,...framePair(frame,'整体','正面')}}]})
    })
  }
  const first=await run('s1',[{type:'prop',name:logo.name,assetId:'logo',direction:'蓝色T形标识从中心点亮。'}],'logo','焦点落在标识中心。')
  assert.ok(first.reviews[0].prompt.includes(detail))
  const second=await run('s2',[
    {type:'prop',name:warrior.name,assetId:'warrior',direction:'左手托举泰途AI蓝色T形标识，右手托举发光“AI”字样。'},
    {type:'prop',name:logo.name,assetId:'logo',direction:'标识清晰可读。'},
    {type:'prop',name:letters.name,assetId:'ai',direction:'“AI”字样发光。'}],'warrior','焦点落在双手托举的标识。')
  assert.match(second.reviews[0].prompt,/托举泰途AI蓝色T形标识/)
})
