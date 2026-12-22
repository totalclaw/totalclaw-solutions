import {directionFields} from '../public/shot-direction.mjs'
import {quoteSpans} from './prompt-patches.mjs'
import {reviewAt} from './writer-review.mjs'
import {isReviewInstruction} from './review-content.mjs'
import {wearableItemKind} from '../public/featured-items.mjs'
import {appearanceReviewVersion} from '../public/asset-appearance.mjs'
import {checkShotBrand,shotBrandContext,withShotBrand} from '../public/shot-brand.mjs'
import {checkEditDetail,checkEditExecution,hasEditDetail,selectDetailSegment} from './edit-plan.mjs'

// Reconcile render instructions on a copy. Step two remains the user's authored
// storyboard; the previous shot's recap and the editable default are derived here.
const shotFields=['title','visual','framing','lighting','camera','sound']
const beatFields=['visual','framing','avoid','constraint','blocking','camera','sound','intent']
const rule=`你是服化道和广告片连续性导演。图像已经更换。current 是当前图片识别结果和用户确认的资产描述，是该主体外观和物理动作的依据。previous 只是已失效的旧图线索；即使没有 previous，也须直接对照 current 逐条审校。原始创意、故事、旧分镜、上次提示词均可能早于换图。
逐条读取 lines，结合字段、前后分镜和所绑资产，找出具体冲突。检查代称和间接效果（例如“红色充满画面”指的是什么）、色彩、面料、层次、轮廓、部件、开合方式，以及依赖旧结构的动作、反光、风动、声音和焦点。依据新轮廓和材料，保留同一叙事目的，换成实际可拍的运动或可见结果；未知细节只写能据图确定的事实。name 是资产绑定标签，可能仍沿用旧名，实际外观读当前图片描述。当前商品图优先于穿戴者文字里的旧搭配。角色、场景或普通道具换图也按相同原则处理。其他物件和环境光可以有相同颜色；只改归属于换图主体的内容。前镜回顾按照前镜自己的资产和状态修订，绝不能把本镜的服装提前穿到前镜。原样保留无关的运镜、对白、景别、品牌限制、主体身份、用户手改、时长和参照编号。
输出 {"keep":[无需纠正的行号],"changes":[{"line":行号,"edits":[{"from":"该行中明确过期的短语","to":"新资产支持的简短替换"}]}]}。每一行都须明确列入 keep 或 changes 一次。同一行允许改多处，选择短而明确、互不重叠的原文片段。无法唯一引用短语时，直接使用 {"line":行号,"text":"修订后的完整行"}，只更改冲突细节，保留字段标签、其他字词、换行及参考图编号。`

export const currentAppearanceRule='对 changedAssetIds 或目标镜头 appearanceAssetIds 所列的换图资产，当前资产目录中的外观高于第一步参考、旧脚本及已拍视频。目录中已更新的商品是穿戴细节依据。根据已适配的分段、导演、特写和交互安排主体与剪辑，独立核对并修正残留的旧颜色、结构、动作和衍生光影。上镜时使用本镜资产状态。复核这些目标提示词时，patches 也可修正前镜回顾和道具交互等视觉段落；选择足以区别主体与环境的精确短语。'

const finalRule=rule+'\n本次是实际发送给视频平台的终稿。lines 包含主机位 focus、首尾帧的部位和画面、分段、输出约束、用图指令、可恢复的默认稿，以及从其他资产拼入的美术文字。对照 shotBindings 中该镜的资产逐项判定。每条描述按它实际指向的主体核对；场景资产的描述和风格只证明环境，若其中要求由人物、服装、随身物件带入旧的点缀或反光，应改写为当前穿搭支持的描述。真实夕阳、其他有据的配饰或独立道具可保留同色。人物旧代称、同义色名、无色名但依赖旧结构的拍法也须检查。修正文字宜仅换局部短语；固定拍法、裁切、主体朝向和占幅不可改。前镜按前镜绑定判定，换装过程按动作所处阶段。分段中的特写和对应 edit.detail 使用同样的修订。仅按当前图像描述核准，标签里的旧商品名只用于绑定。'

function lineStructure(value){
  return value.split(/\r?\n/).map(row=>[
    row.match(/^\s*([\p{L}\d／/ ]{1,24})[：:]/u)?.[1].trim()||'',
    row.match(/\{\{Mixed \d+\}\}|[{}]/g)||[],row.trim()==='---'
  ])
}

const changeRetry=(line,original)=>new Error('行 '+line+' 的原文为「'+original+'」。请按 lines 中的行号 '+line+' 返回 {line,text}，text 填按当前资产修订的完整行，保留原字段名、其他要求和参考图编号；本行已正确时将行号列入 keep。')
// 「asset name」 {{Mixed n}} says which picture is which; wording edits never rename it.
const imageLabels=text=>JSON.stringify(text.match(/「[^」\n]+」 \{\{Mixed \d+\}\}/gu)||[])

function changeAppearanceLine(change,original){
  const {line}=change
  const retry=()=>changeRetry(line,original)
  if(typeof change.text==='string'){
    const text=change.text.trim()
    // Full-line repair is scoped to the original field and preserves the
    // structure of user-edited prompts, including any image references.
    if(!text||text===original.trim()||JSON.stringify(lineStructure(text))!==JSON.stringify(lineStructure(original)))throw retry()
    if(text.split(/\r?\n/).some(part=>isReviewInstruction(part)||isReviewInstruction(part.replace(/^[^：:]{1,24}[：:]\s*/u,''))))throw retry()
    return {line,text,edits:[{from:original,to:text}]}
  }
  if(!Array.isArray(change.edits)||!change.edits.length)throw retry()
  const replacements=[]
  for(const edit of change.edits){
    if(typeof edit?.from!=='string'||!edit.from.trim()||typeof edit.to!=='string'||!edit.to.trim()||isReviewInstruction(edit.to)||/[{}\r\n]/.test(edit.from+edit.to))throw retry()
    const matches=quoteSpans(original,edit.from)
    if(matches.length!==1)throw retry()
    const {start,end}=matches[0]
    replacements.push({start,end,from:original.slice(start,end),to:edit.to})
  }
  let text=original,boundary=original.length
  for(const {start,end,to} of replacements.sort((a,b)=>b.start-a.start)){
    if(end>boundary)throw retry()
    text=text.slice(0,start)+to+text.slice(end)
    boundary=start
  }
  if(text===original||JSON.stringify(lineStructure(text))!==JSON.stringify(lineStructure(original)))throw retry()
  return {line,text,edits:replacements}
}

export async function adaptShotAppearance(options,shot,generateJSON,catalog){
  const ids=new Set(shot.appearanceAssetIds||[])
  const changed=catalog.filter(a=>ids.has(a.id))
  if(!changed.length)return []
  const previous=options.shots[options.shots.indexOf(shot)-1]
  const entries=[]
  function include(owner,keys,section,shotId){
    if(!owner)return
    for(const key of keys){
      const text=owner[key]
      if(typeof text!=='string'||!text.trim())continue
      entries.push({owner,key,text,section:section+'.'+key,shotId})
    }
  }
  const reviewRecap=previous&&changed.some(a=>a.shotIds.includes(previous.id))
  if(reviewRecap)include(previous,['title','visual','camera'],'前镜回顾',previous.id)
  include(shot,shotFields,'分镜',shot.id)
  for(const [i,beat] of (shot.beats||[]).entries())include(beat,beatFields,'动作段'+(i+1),shot.id)
  for(const [i,cut] of (shot.cuts||[]).entries())include(cut,['visual','framing','camera'],'卡内镜头'+(i+1),shot.id)
  include(shot.direction,Object.keys(directionFields),'导演调度',shot.id)
  include(shot.edit,['detail'],'功能或材质特写',shot.id)
  for(const change of shot.wardrobeChanges||[])include(change,['before','after'],'本镜穿搭状态',shot.id)
  for(const asset of options.assets)include(asset.shotInteractions,[shot.id],asset.name+'的本镜交互',shot.id)
  const draft=shot.promptDraft
  const draftLines=draft?.text?.split('\n')
  let section='用户手改'
  for(let i=0;i<(draftLines?.length||0);i++){
    const text=draftLines[i].trim()
    if(/^[^：:]{2,14}[：:]$/.test(text)){section=text.slice(0,-1);continue}
    if(section==='前一个分镜描述'&&!reviewRecap)continue
    if(!text||text==='---'||/^\d+(?:\.\d+)?\s*[–—~-]\s*\d+(?:\.\d+)?\s*秒$|^(?:本镜对白[／/]旁白|对白|台词|旁白|剪辑)[：:]|^.+的参考图是 \{\{Mixed/.test(text))continue
    include(draftLines,[i],'用户手改/'+section,section==='前一个分镜描述'&&previous?previous.id:shot.id)
  }
  if(!entries.length)return []
  const groups=groupLines(entries)
  const current=catalog.filter(a=>ids.has(a.id)||a.shotIds.includes(shot.id)||previous&&a.shotIds.includes(previous.id)).map(assetFacts)
  const input={targets:[{id:shot.id}],changedAssetIds:[...ids],current,
    previous:changed.map(a=>({id:a.id,text:a.previousAppearance||[]}))}
  const updates=await reviewLines(options,rule,input,groups,generateJSON,'校准换图后的分镜')
  const removed=[]
  for(const {line,text,edits} of updates){
    for(const {owner,key} of groups[line].entries)owner[key]=text
    for(const {from,to} of edits)if(from.trim().length>=4&&!text.includes(from))removed.push({from,to})
  }
  if(draftLines)draft.text=draftLines.join('\n')
  // A colour or phrase may still legitimately belong to another visible
  // subject, location or a quoted line. Don't turn it into a global ban.
  const allowed=[...entries.map(({owner,key})=>owner[key]),...current.flatMap(a=>[a.name,a.description,a.details,a.style]),shot.voiceover,previous?.visual].filter(Boolean)
  return removed.filter(({from})=>!allowed.some(text=>text.includes(from)))
}

function assetFacts({id,name,type,description,details,style,shotIds,look}){
  return {id,name,type,description,details,style,shotIds,...(look?{look}:{})}
}

function groupLines(entries){
  const groups=[]
  // Identical statements in a single shot (e.g. beat and director notes) get
  // the same correction, without replacing similar words in other statements.
  for(const entry of entries){
    let group=groups.find(g=>g.text===entry.text&&g.shotId===entry.shotId)
    if(!group){group={line:groups.length,text:entry.text,shotId:entry.shotId,fields:[],entries:[]};groups.push(group)}
    if(!group.fields.includes(entry.section))group.fields.push(entry.section)
    group.entries.push(entry)
  }
  return groups
}

function reviewLines(options,instructions,input,groups,generateJSON,stage,verify){
  const malformed=new Map()
  // The final wording already passed the shot review. When the auditor marks a
  // line as changed but twice returns nothing usable, keep that line: the checks
  // in verify still run on it. Otherwise one correct line stops the whole shot.
  function readChange(item){
    const {text}=groups[item.line]
    try{
      const change=changeAppearanceLine(item,text)
      if(verify&&imageLabels(change.text)!==imageLabels(text))throw changeRetry(item.line,text)
      return change
    }catch(error){
      if(!verify)throw error
      const count=(malformed.get(item.line)||0)+1
      malformed.set(item.line,count)
      if(count<2&&!(typeof item.text==='string'&&item.text.trim()===text.trim()))throw error
    }
  }
  const lines=groups.map(({line,text,fields,shotId})=>({line,text,fields,shotId}))
  return generateJSON(options,instructions,{...input,lines},Math.min(16000,1200+groups.length*120),value=>{
    if(!Array.isArray(value?.keep)||!Array.isArray(value.changes))throw Error('请用 keep 和 changes 核对各行')
    // If a keep decision is rejected, the writer's repair protocol can replace
    // just that array item with a correction, keeping all other decisions.
    const repairedKeep=verify?value.keep.map((item,index)=>({item,index})).filter(({item})=>item&&typeof item==='object'):[]
    const layer=[...value.changes.map((item,index)=>({item,index,key:'changes'})),...repairedKeep.map(r=>({...r,key:'keep'}))]
    const checked=[...value.keep.map(item=>verify&&typeof item==='object'?item?.line:item),...value.changes.map(c=>c?.line)]
    if(checked.length!==groups.length||new Set(checked).size!==groups.length||checked.some(i=>!Number.isInteger(i)||!groups[i]))throw Error('请逐行核对，所有行号必须且只能出现一次')
    const updates=layer.map(({item,index,key})=>reviewAt(key,()=>reviewAt(index,()=>readChange(item)))).filter(Boolean)
    function revise(line,issue){
      const target=layer.find(r=>r.item.line===line)
      return reviewAt(target?.key||'keep',()=>reviewAt(target?.index??value.keep.indexOf(line),()=>{
        throw Error(issue+'。请仅以 {"line":'+line+',"text":"修订后的该行完整正文"} 替换本项，其他行保持。')
      }))
    }
    verify?.(updates,revise)
    return updates
  },stage)
}

// Reject two unambiguous attribution errors even if a reviewer returned "keep".
// More complex materials, garment construction and interactions are reviewed
// semantically, using both subjects' current descriptions and shot bindings.
const colours='红橙黄绿青蓝紫粉黑白灰棕褐金银'
const colourWord=new RegExp('(['+colours+'])(?:色)?(?:的)?','gu')
function unsupportedWardrobeColour(text,wearables,carried){
  if(!wearables.length)return
  for(const match of text.matchAll(colourWord)){
    const hue=match[1],after=text.slice(match.index+match[0].length)
    const clauseBefore=text.slice(0,match.index).split(/[，,；;。！？]/u).at(-1)
    if(/(?:避免|禁止|去除|没有|并非|不再|不出现|不要|而非)[^，。]{0,10}$/u.test(clauseBefore))continue
    if(/(?:映|染|照|映成|染成|照成|染上|映出|投出|透出|照得|反射出|投下)(?:一抹|淡淡的|一层)?$/u.test(clauseBefore))continue
    if(/海报|招贴|壁画|画中|照片中|画里的|橱窗|画像|屏幕上|路人|旁人|回忆|换装前|原先|先前/u.test(clauseBefore))continue
    // Read a colour immediately attached to a garment. Other red objects,
    // highlights, dialogue and another character's wardrobe are independent.
    const item=after.match(/^(?:(?:长|短|吊带|连衣|修身|不规则|多层|不对称|薄纱|雪纺|皮质|丝质|丝绒|真丝){0,3}(?:裙|外套|风衣|夹克|西装|皮衣|衬衫|裤子|鞋|靴|腰带|围巾|手袋|背包|手表|手套|项链|耳环))/u)?.[0]
    const kind=item&&wearableItemKind(item)
    const candidates=kind&&wearables.filter(a=>wearableItemKind(a)===kind)
    if(candidates?.length&&candidates.every(a=>!a.facts.includes(hue))&&
      (/^(?:女[子孩生郎]|男[子孩生]|主角|模特|人物)/u.test(after.slice(item.length))||/(?:穿(?:着|上)?|身(?:着|穿)|她的|他的|佩戴|披上)(?:一[件条双只])?$/u.test(clauseBefore)))return match[0]+item
    // The environment's palette is evidence for the set only. An explicit
    // assignment of an accent to the performer needs a visible source on them.
    const accent=after.match(/^(?:仅|只)?(?:作为|用作|作)?(?:零星|少量|局部|少许)?点缀[，,、\s]*(?:仅|只)?(?:由|来自)(?:人物|角色|女主角?|男主角?|模特)(?:所)?(?:携带|穿戴|穿着|身上|服装|衣装)/u)
    if(accent&&carried.every(a=>!(a.description+' '+a.details).includes(hue)))return match[0]+accent[0]
  }
}

export async function auditFinalAppearance(options,shot,row,edit,catalog,generateJSON,renderCamera){
  const previous=options.shots[options.shots.indexOf(shot)-1]
  const changed=new Set(shot.appearanceAssetIds)
  const bound=new Set(row.assetIds)
  const visible=catalog.filter(a=>bound.has(a.id))
  const current=catalog.filter(a=>bound.has(a.id)||changed.has(a.id)||previous&&a.shotIds.includes(previous.id))
  const reviewRecap=previous&&current.some(a=>changed.has(a.id)&&a.shotIds.includes(previous.id))
  const entries=[]
  function add(owner,key,section,shotId=shot.id){
    const text=owner?.[key]
    if(typeof text==='string'&&text.trim())entries.push({owner,key,text,section,shotId})
  }
  // The three camera cues are projections of these validated fields. Audit
  // their source once and render both prompts from it after all edits.
  add(row.coverage,'focus','coverage.focus')
  for(const frame of ['opening','closing']){
    for(const key of ['part','visual'])add(row.coverage?.[frame],key,'coverage.'+frame+'.'+key)
  }
  add(edit,'detail','edit.detail')
  const documents={}
  for(const field of ['prompt','defaultPrompt']){
    const lines=row[field].split('\n')
    documents[field]=lines
    let section=''
    for(const [i,line] of lines.entries()){
      const text=line.trim()
      if(!text||text==='---'){if(text==='---')section='';continue}
      if(/^[^：:]{2,16}[：:]$/u.test(text)){section=text.slice(0,-1);continue}
      if(section==='资产图锚定'||section==='前一个分镜描述'&&!reviewRecap)continue
      if(/^(?:本镜对白[／/]旁白|对白|台词|旁白|画面品牌规范|本镜主运镜|剪辑)[：:]|^\d+(?:\.\d+)?\s*[–—~-]\s*\d+(?:\.\d+)?\s*秒$/u.test(text))continue
      if(row.coverage&&/^(?:卡内首镜机位|本镜主机位|切入首帧|切出尾帧)[：:]/u.test(text))continue
      add(lines,i,field+'/'+section,section==='前一个分镜描述'?previous.id:shot.id)
    }
  }
  const groups=groupLines(entries)
  const changedWearers=visible.filter(a=>a.type==='character'&&changed.has(a.id))
  const linked=new Set(changedWearers.flatMap(a=>a.look?.wearableIds||[]))
  const garments=visible.filter(a=>a.type==='prop'&&wearableItemKind(a))
  const wearables=garments.filter(a=>(changed.has(a.id)||linked.has(a.id))&&garments.filter(other=>wearableItemKind(other)===wearableItemKind(a)).length===1)
    .map(a=>({...a,facts:[a.description,a.details].filter(Boolean).join(' ')}))
    .filter(a=>new RegExp('['+colours+']','u').test(a.facts))
  const worn=new Set(visible.flatMap(a=>a.look?.wearableIds||[]))
  const carried=visible.filter(a=>a.type==='character'||a.type==='prop'&&(worn.has(a.id)||wearables.some(w=>w.id===a.id)||
    /拿着|手持|手提|握住|握着|拎着|携带|背着|穿戴|佩戴/u.test([a.shotInteractions?.[shot.id],...row.subjects.filter(s=>s.assetId===a.id).map(s=>s.direction)].join(' '))))
  const input={phase:'finalAppearance',targets:[{id:shot.id}],changedAssetIds:[...changed],current:current.map(assetFacts),
    previous:current.filter(a=>changed.has(a.id)).map(a=>({id:a.id,text:a.previousAppearance||[]})),
    shotBindings:{...(previous?{[previous.id]:current.filter(a=>a.shotIds.includes(previous.id)).map(a=>a.id)}:{}),[shot.id]:row.assetIds},
    wardrobeChanges:shot.wardrobeChanges||[]}
  const approvedShot={...shot,review:{coverage:row.coverage,offscreenProductIds:row.offscreenProductIds}}
  const branding=shotBrandContext(options,approvedShot,visible,false,row.prompt)
  const recapBranding=reviewRecap&&shotBrandContext(options,previous,catalog.filter(a=>a.shotIds.includes(previous.id)))
  const updates=await reviewLines(options,finalRule,input,groups,generateJSON,'复核终稿与当前资产外观',(edits,revise)=>{
    const revised=new Map(edits.map(update=>[update.line,update.text]))
    function replaceGroup(group,next){
      const index=edits.findIndex(item=>item.line===group.line)
      if(next===group.text){
        if(index>=0)edits.splice(index,1)
        revised.delete(group.line)
      }else{
        const update=changeAppearanceLine({line:group.line,text:next},group.text)
        if(index>=0)edits[index]=update
        else edits.push(update)
        revised.set(group.line,next)
      }
    }
    const detail=groups.find(g=>g.fields.includes('edit.detail'))
    const body=g=>revised.get(g.line)??g.text
    const timedPictures=groups.filter(g=>/^画面[：:]/u.test(g.text)&&g.fields.some(f=>f.endsWith('/当前分镜的分段描述')))
    if(detail&&!revised.has(detail.line)){
      // When the appearance reviewer fixed the picture first, the edit plan
      // follows its verified replacement. Never put the old product back.
      const alternatives=new Set()
      for(const group of timedPictures.filter(g=>revised.has(g.line))){
        const matches=quoteSpans(group.text,detail.text)
        if(matches.length!==1||hasEditDetail(detail.text,body(group)))continue
        const {start,end}=matches[0],prefix=group.text.slice(0,start),suffix=group.text.slice(end),updated=body(group)
        if(updated.startsWith(prefix)&&updated.endsWith(suffix)){
          const next=updated.slice(prefix.length,updated.length-suffix.length).trim()
          if(next&&!/[{}\n]/u.test(next))alternatives.add(next)
        }
      }
      if(alternatives.size===1)replaceGroup(detail,[...alternatives][0])
      if(alternatives.size>1)revise(detail.line,'两处终稿画面的修订不一致。按当前资产统一特写与对应画面，使用同一条可见动作')
    }
    const wanted=detail&&body(detail)
    if(wanted){
      for(const field of Object.keys(documents)){
        const visuals=timedPictures.filter(g=>g.fields.includes(field+'/当前分镜的分段描述'))
        if(!visuals.length||visuals.some(g=>hasEditDetail(wanted,body(g).slice(3))))continue
        const index=selectDetailSegment(edit.detail,visuals.map(g=>({visual:g.text.slice(3)})))
        if(index===undefined)throw Error('请把终稿特写「'+wanted+'」落实到 '+field+' 实际出镜的画面行（'+visuals.map(g=>g.line).join('、')+'），在 changes 返回对应行号及带“画面：”的完整修订正文。')
        const group=visuals[index],current=body(group)
        // If the auditor updated the plan but left its old, uniquely identified
        // phrase in the timed line, project that exact edit into the video draft.
        const matches=quoteSpans(current,edit.detail)
        let next
        if(matches.length===1){
          const {start,end}=matches[0]
          next=current.slice(0,start)+wanted+current.slice(end)
        }
        if(!next||!hasEditDetail(wanted,next)){
          if(!revised.has(detail.line)&&revised.has(group.line))revise(detail.line,'画面已按当前商品改为「'+current+'」。请从该画面的最新正文选用实际商品动作作为本镜特写')
          revise(group.line,'请在该行将与当前特写冲突的画面改成「'+wanted+'」，保留原画面中的参考图编号和其余动作')
        }
        replaceGroup(group,next)
      }
    }
    for(const group of groups){
      const text=revised.get(group.line)??group.text
      if(revised.has(group.line)){
        try{checkShotBrand(text,group.shotId===shot.id?branding:recapBranding||branding)}catch(error){revise(group.line,error.message)}
      }
      if(group.shotId!==shot.id||visible.filter(a=>a.type==='character').length>1||shot.wardrobeChanges?.length)continue
      const body=text.replace(/^[^「\n]+「[^」\n]+」 \{\{Mixed \d+\}\}[：:]/u,'')
      const conflict=unsupportedWardrobeColour(body,wearables,carried)
      if(conflict){
        const garment=conflict.replace(colourWord,'')
        const next=body.slice(body.indexOf(conflict)+conflict.length)
        const replacement=garment.includes('点缀')?'':/^(?:女[子孩生郎]|男[子孩生]|主角|模特|人物)/u.test(next)?'穿'+garment+'的':garment
        revise(group.line,'终稿第 '+group.line+' 行的「'+conflict+'」与本镜绑定的穿戴商品不符。'+(replacement?'将「'+conflict+'」改为「'+replacement+'」':'删除这处旧穿搭的点缀说明，保留环境光')+'，其余主体和运镜沿用当前行')
      }
    }
    if(edit&&edits.length){
      const main=groups.filter(g=>g.fields.includes('prompt/当前分镜的分段描述'))
      const visuals=main.filter(g=>/^画面[：:]/u.test(g.text)).map(g=>body(g).slice(3))
      const cameras=main.filter(g=>/^运镜[：:]/u.test(g.text)).map(g=>body(g).slice(3))
      if(visuals.length){
        if(shot.cuts?.length>1)checkEditDetail(detail?body(detail):'',visuals)
        else checkEditExecution({...edit,detail:detail?body(detail):''},visuals,cameras,shot.cuts?.[0]?.camera||shot.camera)
      }
    }
  })
  for(const {line,text} of updates)for(const {owner,key} of groups[line].entries)owner[key]=text
  for(const [field,lines] of Object.entries(documents)){
    const text=lines.join('\n')
    const rendered=row.coverage?renderCamera(text,row.coverage,shot.cuts?.length>1):text
    const marks=shotBrandContext(options,approvedShot,visible,false,rendered)
    row[field]=marks.productMarks.length?withShotBrand(rendered,marks):rendered
  }
  row.appearanceReviewVersion=appearanceReviewVersion
}
