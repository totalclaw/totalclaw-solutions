import {validateShotCuts} from '../public/shot-cuts.mjs'
import {maskQuotes,storyIsSingleTake} from '../public/story-numbering.mjs'
import {reviewAt} from './writer-review.mjs'

export const cardPlanningRule='每一张卡提交一次视频，4–30 秒限制用于整卡。同一地点、同一时段且动作或视觉信息相接时，可以在一张卡内编排 2–3 个独立镜头，中景到特写写成明确硬切。每次切换要揭示新的动作、细节或人物反应。按每个动作及信息需要分配整秒，单个子镜可以少于 4 秒。单一持续动作、产品定格或明确要求一镜到底时使用单镜。不同场景分卡。'
export const cardOutputRule='cuts 按播放顺序填写：每段 {duration:正整数秒数,storyShotIds:[原故事镜头编号],scene:"本段实际地点和时段的统一场景名",framing:"景别和具体取景",visual:"主体、动作与可见结果",camera:"本段独立的摄影机运动或固定机位"}。同卡各段 scene 相同。每卡时长须由全部子镜接满。分镜正文给每个硬切子镜一条对应的 beat，visual、camera 一致。stillPrompt 只写第一段切入的单幅画面。卡片与导演调度概括全部子镜和剪辑意图，不把中景硬切特写改成连续推近。原故事没有编号时 storyShotIds 填 []；有编号时按原次序逐一映射，不重复、不漏拍。'

function shotNumber(text){
  if(/^\d+$/.test(text))return Number(text)
  const digits='零一二三四五六七八九'
  if(text.includes('十')){
    const [tens,units]=text.split('十')
    return (tens?digits.indexOf(tens):1)*10+(units?digits.indexOf(units):0)
  }
  return digits.indexOf(text)
}

export function storyCutContext(script,brief){
  const text=script.normalize('NFKC')
  const labels=Array.from(maskQuotes(text).matchAll(/(?:^|[\n。；;！!？?])\s*(?:[-#*\d.、]+\s*)?(?:镜头|分镜|SHOT)\s*(\d{1,3}|[零一二三四五六七八九十]{1,3})\s*(?:[*]*\s*[:：、]|[）)]|[：:]?[*]*\s*(?=\n))/gimu))
  const numbered=labels.map((label,i)=>({id:shotNumber(label[1]),text:text.slice(label.index+label[0].length,labels[i+1]?.index).trim()}))
  // Descriptive references to an earlier numbered shot are not a new shot list.
  const storyShots=numbered.every((row,i)=>row.id>0&&(!i||numbered[i-1].id<row.id))?numbered:[]
  const singleTake=storyIsSingleTake(script,brief)
  const first=labels[0]
  const leadIn=first?text.slice(0,first.index+(/^[。；;！!？?]/u.test(first[0])?1:0)).trim():''
  return {storyShots,singleTake,leadIn}
}

function verifyMapping(expected,actual){
  if(expected.length!==actual.length||expected.some((id,i)=>id!==actual[i])){
    throw Error('请按原故事顺序逐个保留镜头编号 '+expected.join('、')+'，核对所有 storyShotIds，避免遗漏、重复或改序')
  }
}

function checkScene(cuts,requireScene){
  if(cuts.length<2)return
  if(requireScene||cuts.some(c=>c?.scene!==undefined)){
    const scenes=cuts.map(c=>typeof c?.scene==='string'?c.scene.trim():'')
    if(!scenes[0]||scenes.some(scene=>scene!==scenes[0]))throw Error('同一张多镜头卡的 cuts 须使用同一个明确的地点和时段 scene。请把跨场景事件分到各自的卡片')
  }
}

function readCuts(raw,total,{singleTake,storyIds,onePerCut,requireScene,mixScenes}){
  if(!Array.isArray(raw)||raw.length<1||raw.length>3)throw Error('每张生成卡填写 1–3 个子镜')
  if(singleTake&&raw.length>1)throw Error('用户指定一镜到底，请在本卡用一个连续镜头')
  if(!mixScenes)checkScene(raw,requireScene)
  const cuts=validateShotCuts(raw,total)
  if(storyIds){
    verifyMapping(storyIds,cuts.flatMap(c=>c.storyShotIds))
    if(storyIds.length&&cuts.some(c=>!c.storyShotIds.length||(onePerCut&&c.storyShotIds.length!==1))){
      throw Error('请为每个已编号的故事镜头保留独立画面，在每个子镜的 storyShotIds 中填写对应原编号')
    }
  }
  return cuts
}

// Planning can legitimately rescale card lengths to meet the exact film runtime.
// Retain the editor's relative subshot timing in that case, reserving at least a
// second for each shot. A bad sum on an unchanged card still goes back for repair.
function rescaleCuts(cuts,target,estimated){
  if(!Array.isArray(cuts)||cuts.length>3||!cuts.length||cuts.some(c=>!Number.isInteger(c?.duration)||c.duration<1))return cuts
  const sum=cuts.reduce((n,c)=>n+c.duration,0)
  if(sum===target||sum!==estimated||target<cuts.length)return cuts
  const scaled=cuts.map(c=>({...c,duration:1}))
  for(let assigned=scaled.length;assigned<target;assigned++){
    let next=0
    const gap=i=>cuts[i].duration*target/sum-scaled[i].duration
    for(let i=1;i<cuts.length;i++)if(gap(i)>gap(next))next=i
    scaled[next].duration++
  }
  return scaled
}

// 原镜头比最多能排的卡还多、但每张卡 3 个子镜装得下时，给出一种可行分法（如 8 镜 3 卡 → 1、2、3｜4、5、6｜7、8）。
export function packedCards(ids,maxCards){
  if(ids.length<=maxCards||ids.length>3*maxCards)return []
  const size=Math.floor(ids.length/maxCards),extra=ids.length%maxCards
  let at=0
  return Array.from({length:maxCards},(_,i)=>ids.slice(at,at+=size+(i<extra?1:0)))
}
const packedText=cards=>cards.map((ids,i)=>'第 '+(i+1)+' 张卡放原镜头 '+ids.join('、')).join('；')

export function packedCardRule(context,maxCards){
  const cards=context.singleTake?[]:packedCards(context.storyShots.map(s=>s.id),maxCards)
  if(!cards.length)return ''
  return '本次共 '+context.storyShots.length+' 个原镜头，最多 '+maxCards+' 张卡，必须合卡：每个子镜只对应一个原镜头，每张卡 1–3 个子镜，全部原镜头按顺序各出现一次。可行分法：'+packedText(cards)+
    '。可以按场景和节奏调整分界，但每张卡不得超过 3 个子镜，也不要把两个原镜头写进同一子镜。同场景的相邻镜头优先同卡；同场景分不开时，允许不同场景的相邻镜头同卡，用硬切衔接，此时各子镜的 scene 如实填写自己的地点，本条优先于“不同场景分卡”和“同卡各段 scene 相同”。'
}

// 子镜放错卡只改那一张卡是修不好的（多出来的镜头要挪到别的卡），所以分配问题按整份时间表退回，并附上可行分法。
function checkPacking(rows,context,maxCards){
  const source=context.storyShots.map(s=>s.id)
  const cards=context.singleTake?[]:packedCards(source,maxCards)
  if(!cards.length)return
  const allotted=rows.map(row=>Array.isArray(row.cuts)?row.cuts.flatMap(cut=>cut?.storyShotIds??[]):row.storyShotIds??[])
  const wrong=rows.some((row,i)=>allotted[i].length>3||Array.isArray(row.cuts)&&(!row.cuts.length||row.cuts.length>3||row.cuts.some(cut=>cut?.storyShotIds?.length!==1)))
  if(wrong||allotted.flat().join()!==source.join()){
    throw Error('重新分配全部 '+source.length+' 个原故事镜头：每张卡 1–3 个子镜，每个子镜只对应一个原镜头，保持原顺序，避免遗漏或重复。可以这样分：'+packedText(cards))
  }
}

// 按顺序排、只让同场景镜头同卡，至少要几张卡。超过可用卡数时，跨场景同卡就是唯一的办法。
function mustMixScenes(rows,context,maxCards){
  // 真实排卡至少有 2 张可用（更短的片子不走这里）；只有 1 张时照旧要求同场景
  if(context.singleTake||maxCards<2||context.storyShots.length<=maxCards)return false
  const scenes=rows.flatMap(row=>Array.isArray(row.cuts)?row.cuts.map(cut=>typeof cut?.scene==='string'?cut.scene.trim():''):[''])
  if(scenes.some(scene=>!scene))return false
  let cards=0,run=0
  for(const [i,scene] of scenes.entries()){
    run=i&&scene===scenes[i-1]&&run<3?run+1:1
    if(run===1)cards++
  }
  return cards>maxCards
}

export function mapPlannedCuts(rows,schedule,context,maxCards){
  const {storyShots,singleTake}=context
  const source=storyShots.map(s=>s.id)
  const onePerCut=!singleTake&&source.length<=3*maxCards
  const allocated=[]
  reviewAt('plan',()=>checkPacking(rows,context,maxCards))
  const mixScenes=mustMixScenes(rows,context,maxCards)
  reviewAt('plan',()=>schedule.forEach((card,i)=>reviewAt(i,()=>{
    const row=rows[i]
    let ids=row.storyShotIds
    if(typeof row.scene==='string'&&row.scene.trim())card.scene=row.scene.trim()
    if(row.cuts!=null){
      const estimated=typeof row.duration==='string'?row.duration.normalize('NFKC').trim().replace(/\s*(?:秒钟?|s|secs?|seconds?)$/iu,''):row.duration
      card.cuts=reviewAt('cuts',()=>readCuts(rescaleCuts(row.cuts,card.duration,Number(estimated)),card.duration,{
        singleTake,storyIds:source.length?undefined:[],requireScene:true,mixScenes
      }))
      ids=card.cuts.flatMap(c=>c.storyShotIds)
      if(card.edit?.detail&&Number.isInteger(row.detailSegment)&&row.detailSegment>=1&&row.detailSegment<=card.cuts.length){
        card.detailSegment=row.detailSegment
      }
      if(card.cuts.length>1){
        const scenes=[...new Set(row.cuts.map(cut=>cut.scene.trim()))]
        card.scene=scenes.join(' → ')
        if(scenes.length>1)card.mixedScenes=true
      }
      if(source.length&&card.cuts.some(c=>!c.storyShotIds.length||(onePerCut&&c.storyShotIds.length!==1))){
        throw Error('有编号的故事要在各子镜中逐一保留原镜头')
      }
    }
    if(source.length){
      if(ids==null&&schedule.length===source.length)ids=[source[i]]
      if(ids==null&&context.continueStoryShots&&source.length===1)ids=[source[0]]
      if(!Array.isArray(ids)||!ids.length||onePerCut&&ids.length>3)throw Error('请分配本卡对应的原故事镜头 storyShotIds，并确保每张卡最多 3 个子镜')
      card.storyShotIds=ids
      const continues=context.continueStoryShots&&allocated.length>0&&allocated.at(-1)===ids[0]
      allocated.push(...(continues?ids.slice(1):ids))
    }
    if(singleTake)card.singleTake=true
    if(source.length&&onePerCut)card.onePerCut=true
  })))
  if(source.length)reviewAt('plan',()=>verifyMapping(source,allocated))
  return schedule
}

export function draftCuts(row,timing,initial){
  const planned=timing.cuts||initial?.cuts
  const raw=row.cuts??initial?.cuts??planned
  const ids=timing.storyShotIds||[]
  if(!raw){
    if(!ids.length)return
    if(ids.length>1&&!timing.singleTake)throw Error('请用 cuts 编写本卡故事镜头 '+ids.join('、')+'，明确各自的时长、景别、运镜和具体动作')
    return validateShotCuts([{duration:timing.duration,storyShotIds:ids,framing:row.framing,visual:row.visual,camera:row.camera}],timing.duration)
  }
  const cuts=readCuts(raw,timing.duration,{storyIds:ids,onePerCut:timing.onePerCut,singleTake:timing.singleTake,requireScene:!planned,mixScenes:timing.mixedScenes})
  if(timing.scene&&!timing.mixedScenes&&raw.some(c=>c.scene!==undefined&&(typeof c.scene!=='string'||c.scene.trim()!==timing.scene)))throw Error('请沿用本卡已经确定的同一场景 '+timing.scene)
  if(planned&&(cuts.length!==planned.length||cuts.some((cut,i)=>cut.duration!==planned[i].duration||
    cut.storyShotIds.join(',')!==planned[i].storyShotIds.join(','))))throw Error('子镜顺序、原故事编号和时长须与已确定的切点一致')
  return cuts
}

// 长片按章节排时间表：一次让模型排完几十张卡又慢又容易超时，所以超过一章的片子
// 先按原故事镜头切成若干章，每章单独排卡，最后合并。每章约 chapterSeconds 秒。
export const chapterSeconds=75

function chapterFloor(shotCount){
  // 每张卡至少 4 秒、最多容纳 3 个原镜头；每章至少留 8 秒
  return Math.max(8,4*Math.ceil(shotCount/3))
}

// storyShots 是 storyCutContext 读出的已编号原镜头。返回 [{shots,duration}]；
// 不需要分章（或分不开）时返回空数组，此时沿用整片一次排卡。
export function storyChapters(storyShots,total,{target=chapterSeconds}={}){
  if(!Array.isArray(storyShots)||!Number.isInteger(total))return []
  const count=Math.min(storyShots.length,Math.ceil(total/target))
  if(count<2)return []
  // 按每个原镜头的文字量估计它需要的时间：画面、旁白越多，分到的秒数越多
  const weights=storyShots.map(shot=>Math.max(12,String(shot.text??'').replace(/\s+/gu,'').length))
  const prefix=[0]
  for(const w of weights)prefix.push(prefix.at(-1)+w)
  const sum=prefix.at(-1)
  const bounds=[0]
  for(let k=1;k<count;k++){
    const goal=sum*k/count
    let best=bounds.at(-1)+1
    for(let b=best;b<=storyShots.length-(count-k);b++){
      if(Math.abs(prefix[b]-goal)<Math.abs(prefix[best]-goal))best=b
    }
    bounds.push(best)
  }
  bounds.push(storyShots.length)
  const chapters=bounds.slice(1).map((end,i)=>({shots:storyShots.slice(bounds[i],end),weight:prefix[end]-prefix[bounds[i]]}))
  const floors=chapters.map(c=>chapterFloor(c.shots.length))
  if(floors.reduce((a,b)=>a+b,0)>total)return []
  // 按文字量比例分秒数（最大余数取整），再把低于下限的章补足、从最宽裕的章扣回
  const ideal=chapters.map(c=>total*c.weight/sum)
  const seconds=ideal.map(Math.floor)
  let left=total-seconds.reduce((a,b)=>a+b,0)
  const order=ideal.map((v,i)=>[v-Math.floor(v),i]).sort((a,b)=>b[0]-a[0]||a[1]-b[1])
  for(let i=0;left>0;i=(i+1)%order.length,left--)seconds[order[i][1]]++
  for(const [i,floor] of floors.entries()){
    while(seconds[i]<floor){
      let donor=-1
      for(const [j,value] of seconds.entries())if(value>floors[j]&&(donor<0||value-floors[j]>seconds[donor]-floors[donor]))donor=j
      seconds[donor]--
      seconds[i]++
    }
  }
  return chapters.map((c,i)=>({shots:c.shots,duration:seconds[i]}))
}

// 把一章的原镜头还原成脚本正文，镜号保持全片编号
export function chapterScript(chapter,leadIn=''){
  const body=chapter.shots.map(shot=>'镜头'+shot.id+'：'+shot.text).join('\n\n')
  return leadIn?leadIn+'\n\n'+body:body
}
