import {reviewAt} from './writer-review.mjs'
import {premiumTreatments} from '../public/creative-category.mjs'

export const productDirection='如果选定创意以产品本身的展示为主，先决定观众看完能说出它怎样使用，或哪处材料、构造值得看。至少安排一个功能或材质特写，把部位、触发动作、可见变化写在同一个画面里。商品有明确使用机制时优先拍一次从触发到结果的过程。喷雾式香水可从已取盖的喷口侧面起拍，压头落下，逆光读清细雾展开；运动衣可贴近织纹，看布面随动作张开、回落。外观静物、单一包装和环境气氛组成的旧脚本仍属产品展示，可在保留产品、基调和时长的前提下改掉重复事件。按实际品类、参考信息和创意选择，不套例子；结构未获支持时选确实可见的材质细节，不虚构喷头、功效或性能。仅换背景、调光、绕拍完整包装或切一镜空景不能承担功能展示。情节型广告依故事行动编排。'

const movements=['固定','推近','拉远','横移','跟拍','环绕','升降','摇摄','移焦','变焦','滚转','俯仰']
const movementAliases=new Map(Object.entries({'推进':'推近','推镜':'推近','前推':'推近','快推':'推近','快进快出':'推近','快推快拉':'推近','后拉':'拉远','拉镜':'拉远','快拉':'拉远','拉出':'拉远','横向移动':'横移','侧移':'横移','绕拍':'环绕','环拍':'环绕','绕转':'环绕','甩摇':'摇摄','甩镜':'摇摄','甩镜转场':'摇摄','甩摇转场':'摇摄','跟随拍摄':'跟拍','固定机位':'固定','锁定机位':'固定','固定镜头':'固定'}))
function planMovement(value){
  const move=value.trim().replace(/^(?:迅速|急速|快速|高速|缓慢|缓缓|平稳|匀速)/u,'')
  return movementAliases.get(move)??move
}
export const cameraExecutionRule='每个连续镜头沿用计划的主运镜。横移等位移动作可以同时配合云台俯仰、摇摄或调整焦点，也可在动作落点衔接明确写出的下一段运动。固定俯仰角、俯拍和仰拍是取景设置。复核时区分主轨迹、辅助动作、拍摄角度和相邻镜头的切点说明；硬切后按新子镜自己的运镜复核。仅修正明确排斥或替换已定主轨迹的指令。'
export const movementDirection='以 TVC 剪辑导演的思路，按揭示、使用、结果或定格等不同叙事任务来选主运镜。整片比较镜头的实际运动轨迹；同一种推镜换速度、换角度、改叫滑近都算重复。运动服务于新信息，也可以锁定机位让动作在画内发生。提前把每镜的运动起点、落点和剪出瞬间落实在分段里。'+cameraExecutionRule
export const editPlanRule=productDirection+' '+movementDirection+
  ' 在顶层填 productShowcase，产品展示为主填 true，剧情为主填 false。已选 premiumTreatment 时，inUse 与 productOnly 填 true，narrative 填 false。plan 每行增加 move 和 detail。move 从 '+movements.join('、')+
  ' 中选择一个主运镜。短片各镜主运镜互异。镜头数超过这些类别时可用“横移→升降”等确有意义的连续轨迹区分，全片不得有相同轨迹，相邻镜头主运镜仍须不同。detail 在承担功能或材质特写的镜头填写一句可直接用作画面的具体短句，只描述主体部位、动作与可见变化，把摄像机运动写在 move 里。其余镜头填空字符串。纯展示片至少一镜填写。明确只拍静态外观时用局部材质、接缝或结构的光学细节。'

export function lockedPremiumCamera({premiumTreatment,brief}){
  const text=String(brief??'').normalize('NFKC')
  if(!premiumTreatments.includes(premiumTreatment)||/除.{0,10}镜.{0,3}(?:外|例外)|except (?:for )?.{0,25}shot/iu.test(text))return false
  return text.split(/[，,。；;!?！？\n]/u).some(part=>{
    const clause=part.trim()
    if(/不要固定|不(?:用|要|必|需要|采用|使用|是)?(?:全片|全程|全部|都)?(?:固定|锁定|锁死)|不用锁机/u.test(clause))return false
    return /^(?:请|要求|采用|使用|只用|只使用|仅用|仅使用|保持|仅限|用)?(?:固定机位|锁定机位|锁机|固定镜头|不运镜|不要运镜|禁止运镜)(?:拍摄|拍|呈现)?$/u.test(clause)||
      /(?:全片|全程|所有镜头|每个镜头|整条片|从头到尾)(?:都|请|始终|统一|采用|使用|只用|仅用|保持|用|要求)*(?:固定机位|固定镜头|固定摄影机|固定摄像机|机位固定|锁(?:定|死)机位|镜头不动|不运镜|锁机)|(?:机位|镜头)(?:全片|全程)(?:固定|锁定|不动)/u.test(clause)||
      /^(?:use )?(?:(?:all|only) (?:locked[- ]off|static|fixed) (?:shots|camera)|(?:locked[- ]off|static|fixed) camera throughout|no camera movement(?: throughout)?)[.\s]*$/iu.test(clause)
  })
}

export function readEditPlan(value,{premiumTreatment,brief}={}){
  if(typeof value?.productShowcase!=='boolean')throw Error('请判断整条片子是否为纯产品展示，填写布尔值 productShowcase')
  const prescribed=premiumTreatments.includes(premiumTreatment)
  if(prescribed&&value.productShowcase!==(premiumTreatment!=='narrative')){
    reviewAt('productShowcase',()=>{throw Error('沿用用户选定的方案。产品使用展示与产品独立展示均填 true，产品剧情广告填 false。')})
  }
  const lockedCamera=lockedPremiumCamera({premiumTreatment,brief})
  if(!Array.isArray(value.plan)||!value.plan.length)throw Error('请返回完整的导演拍摄计划 plan')
  const used=new Set(),short=value.plan.length<=movements.length
  let previous
  const edits=reviewAt('plan',()=>value.plan.map((row,i)=>reviewAt(i,()=>{
    const move=typeof row?.move==='string'?row.move.trim():''
    const parts=move.split('→').map(planMovement)
    const key=parts.join('→')
    reviewAt('move',()=>{
      if(lockedCamera&&key!=='固定')throw Object.assign(Error('用户指定全片固定机位，本镜主运镜应填「固定」，通过画内动作、构图和剪辑展示产品。'),{
        reviewFix:{from:row.move,to:'固定',reason:'落实用户已指定的固定机位'}
      })
      const invalid=parts.some(p=>!movements.includes(p))||new Set(parts).size!==parts.length||parts.length>(short?1:3)
      const duplicate=(used.has(key)||previous===parts[0])&&!(lockedCamera&&key==='固定')
      if(invalid||duplicate){
        const keys=value.plan.map(row=>String(row?.move??'').split('→').map(planMovement).join('→'))
        const other=new Set(keys.filter((_,j)=>j!==i))
        const next=keys[i+1]?.split('→')[0]
        const available=name=>!other.has(name)&&![previous,next].includes(name.split('→')[0])
        let alternatives=movements.filter(available).slice(0,3)
        for(let length=2;!alternatives.length&&length<=3;length++){
          let paths=movements.map(m=>[m])
          for(let depth=1;depth<length;depth++)paths=paths.flatMap(path=>movements.filter(m=>!path.includes(m)).map(m=>[...path,m]))
          alternatives=paths.map(path=>path.join('→')).filter(available).slice(0,3)
        }
        const camera=row.cuts?.[0]?.camera
        const intended=cameraCues(camera||row.event,!camera).filter(c=>!c.negated&&available(c.move))
        const moves=[...new Set(intended.map(c=>c.move))]
        const grounded=moves.length===1?moves[0]:undefined
        const error=Error((invalid?'请选用约定的主运镜名称':'本镜的运镜与其他镜头重复')+'。将主运镜「'+move+'」改为「'+(grounded||alternatives[0])+'」'+(!grounded&&alternatives.length>1?'，也可按画面从 '+alternatives.slice(1).join('、')+' 中选一项':'')+'。')
        if(grounded)error.reviewFix={from:row.move,to:grounded,reason:'本镜已有画面明确给出了可用的摄影机轨迹'}
        throw error
      }
    })
    previous=parts[0];used.add(key)
    const detail=reviewAt('detail',()=>{
      if(typeof row.detail!=='string')throw Error('请为功能或材质特写填写 detail 短句，其余镜头填空字符串')
      const text=row.detail.trim()
      if(text&&(!/[\p{L}\p{N}]/u.test(text)||/^(?:使用|功能|感官|展示|产品|商品|材质|细节|特写|微距|镜头|证明|[\s。])+$/u.test(text)))throw Error('请把特写写成观众能看见的动作或材料细节，不能只填镜头类别')
      // A detail in a later hard cut can have its own shot movement.
      if(!(row.cuts?.length>1)){
        try{checkEditExecution({move:key,detail:''},[text],[])}
        catch(error){
          const chunks=text.match(/[^，,；;。]+[，,；;。]*/gu)||[]
          const product=chunks.filter(chunk=>!isolatedCamera(chunk.replace(/[，,；;。]+$/u,''))).join('').trim()
          const canUse=product&&product!==text&&!cameraCues(product,true).length
          const fix=canUse?'把特写改为「'+product+'」。':'保留原动作与可见结果，去掉与「'+key+'」冲突的摄影机指令，提交修改后的完整 detail。'
          const issue=Error('本镜已安排「'+key+'」。'+fix+'主运镜单独写在 move 中。',{cause:error})
          if(canUse)issue.reviewFix={from:row.detail,to:product,reason:'只删除独立的摄影机指令，保留实际产品动作'}
          throw issue
        }
      }
      return text
    })
    return {move:key,detail,...(lockedCamera?{lockedCamera:true}:{})}
  })))
  if(value.productShowcase&&!edits.some(e=>e.detail))throw Error('纯产品展示还缺少可拍摄的使用动作或材质特写，请选择最合适的一镜补写 detail 并调整其事件')
  return edits
}

const moveWords=[
  ['推近',/快进快出|快推|急推|推近|推进|推镜|推向|前推|推入|滑近|慢推|缓推|推轨前移/],['拉远',/快进快出|快拉|急拉|拉远|拉镜|后拉|慢拉|缓拉|拉开景别|向后拉/],
  ['横移',/横移|横向滑|横向移|侧移|侧向滑/],['环绕',/环绕|绕拍|弧线绕|环拍|绕转/],
  ['移焦',/移焦|拉焦|转焦/],['变焦',/变焦|变倍/],['跟拍',/跟拍|跟移|跟镜/],
  ['摇摄',/摇摄|横摇|摇镜|甩摇|甩镜/],['滚转',/滚转|旋转机位/],['俯仰',/俯仰|上摇|下摇/],
  ['升降',/升降|升镜|降镜|升起机位|降低机位/],['固定',/^固定$|固定机位|固定镜头|锁定机位|锁机|(?:摄像机|摄影机|镜头|机位)(?:全程|完全|始终)?(?:静止|不动|不移动)/]
]

// Camera position, head orientation and optics can change independently.
const travelMoves=new Set(['横移','推近','拉远','跟拍','环绕','升降'])
const headMoves=new Set(['俯仰','摇摄','滚转'])
const lensMoves=new Set(['移焦','变焦'])
function compatibleAxes(main,other){
  if(lensMoves.has(other))return true
  if(headMoves.has(other))return travelMoves.has(main)||lensMoves.has(main)
  return other==='固定'&&(headMoves.has(main)||lensMoves.has(main))
}

// Return movement cues with their scope. A cut to the next take and
// a locked pitch angle say nothing about the camera's path in this take.
function cameraCues(text,fromVisual=false){
  const cues=[]
  const clauses=String(text??'').normalize('NFKC').split(/[,;。、\n]/u)
  for(let clause of clauses){
    clause=clause.replace(/(?:前|上|后|下)一(?:个)?(?:子镜|镜头|镜|分镜).*?(?=本镜|当前镜头|$)/gu,'')
      .replace(/(?:锁定|固定|保持)(?:机位|镜头|摄影机)的?俯仰角(?:度)?|俯仰(?:角度?|轴)|俯仰(?:保持|维持)?(?:不变|固定|恒定)/gu,'角度').trim()
    if(fromVisual&&!/(?:^|随后|此时)(?:镜头|摄像机|摄影机|机位)/u.test(clause))continue
    // A rotating product or an editorial wipe can coexist with a locked camera.
    clause=clause.replace(/(?<!机位|镜头|摄像机|摄影机)(?:自身|自行|自己|本身|在原位)(?:快速|缓缓|缓慢)?(?:环绕|绕转|滚转)/gu,'画内转动')
      .replace(/(?:剪辑|后期)(?:用|以|添加|模拟)(?:快速)?(?:甩镜|甩摇)(?:转场)?/gu,'剪辑转场')
    for(const [move,words] of moveWords){
      const match=words.exec(clause)
      if(!match)continue
      const before=clause.slice(0,match.index)
      const after=clause.slice(match.index+match[0].length)
      const negated=/(?:避免|禁止|取消|放弃|无需|无|不(?:做|作|再|用|要|使用|进行)?)(?:任何|额外的?|大幅度?)?$/u.test(before)&&
        !/^(?:时|中|过程|导致|造成|过快|过慢|抖动)/u.test(after)
      const exclusive=/(?:只|仅|唯一|主运镜)(?:以|做|作|用|是|为|改为|改用|采用|进行)?(?:机身|轻微|缓慢|快速)?$/u.test(before)||
        /^(?:镜头|本镜|主运镜)?(?:全程|整段|始终)?(?:改为|改用|替换为)$/u.test(before)
      const lockedPosition=move==='固定'&&/(?:同时|全程|始终|完全)/u.test(clause)&&!/(?:后|随后|最后).*?(?:固定|锁定|静止|不动)/u.test(clause)
      cues.push({move,negated,exclusive,lockedPosition})
    }
  }
  return cues
}

// A standalone camera clause can be replaced without discarding a product
// action, focus target, timing or cut to a neighbouring shot.
function isolatedCamera(clause){
  let rest=clause.trim().replace(/向前(?=推[近进入])|向后(?=拉远)/gu,'')
  const cues=cameraCues(rest)
  if(!cues.length)return false
  for(const cue of cues)rest=rest.replace(moveWords.find(([move])=>move===cue.move)[1],'')
  return /^(?:本段|本镜|镜头|机位|摄像机|摄影机|主运镜|全程|始终|缓慢|缓缓|快速|迅速|高速|向前|向后|向左|向右|轻微|平稳|匀速|改为|改用|仅用|只做|不做|不|请|采用|使用|拍摄|运动|移动|\s)*$/u.test(rest)
}

// Compare the filmed action, tolerating the editor's choice of quotation marks
// and sentence separators. Keep word boundaries, spelling and internal marks in
// product names (e.g. A.B, L’ORÉAL, the space in CALVIN KLEIN).
function detailText(value){
  return String(value??'').replace(/[“”「」『』"]/gu,'')
    .replace(/(?<=[\p{Script=Latin}\d])[’‘](?=[\p{Script=Latin}\d])/gu,"'")
    .replace(/(?<![\p{Script=Latin}\d])['‘’]|['‘’](?![\p{Script=Latin}\d])/gu,'')
    .replace(/[，,、。.!！；;]/gu,(mark,index,source)=>
      /[\p{Script=Latin}\d]/u.test(source[index-1]||'')&&/[\p{Script=Latin}\d]/u.test(source[index+1]||'')?mark:'')
    .replace(/\s+/gu,(space,index,source)=>
      /[\p{Script=Latin}\d]/u.test(source[index-1]||'')&&/[\p{Script=Latin}\d]/u.test(source[index+space.length]||'')?' ':'').trim()
}

export function hasEditDetail(detail,visual){
  const expected=detailText(detail)
  if(!expected)return false
  const picture=detailText(visual)
  for(let i=picture.indexOf(expected);i>=0;i=picture.indexOf(expected,i+expected.length)){
    const prefix=picture.slice(Math.max(0,i-12),i)
    if(!/(?:(?:避免|禁止|不要|不能|不应|不再|不会|不得|刻意避开)(?:出现|展示|拍到|呈现|看见)?|(?:未|不)(?:出现|展示|拍到|呈现)|未见)$/u.test(prefix))return true
  }
  return false
}

// A single interval has no competing assignment. In multi-cut cards only
// written evidence can establish an interval; a card-level summary cannot.
export function selectDetailSegment(detail,segments){
  if(!detail||!segments?.length)return
  if(segments.length===1)return 0
  const found=segments.flatMap((s,i)=>hasEditDetail(detail,typeof s==='string'?s:s?.visual)?[i]:[])
  if(found.length===1)return found[0]
}

export function checkEditDetail(detail,visuals){
  if(detail&&!visuals.some(s=>hasEditDetail(detail,s)))throw Error('请在实际时间段的“画面”中落实这条功能或材质特写，原样使用短句「'+detail+'」，并修正矛盾的陈列画面')
}

export function checkEditExecution(edit,visuals,cameras,primaryCamera=''){
  checkEditDetail(edit.detail,visuals)
  const mains=edit.move.split('→')
  const declared=cameraCues(primaryCamera).filter(c=>!c.negated).map(c=>c.move)
  const hasMain=moves=>moves.some(m=>mains.includes(m))
  const rows=[...cameras.map(text=>({text,visual:false})),...visuals.map(text=>({text,visual:true}))]
  for(const {text,visual} of rows){
    const cues=cameraCues(text,visual)
    const combined=hasMain(cues.filter(c=>!c.negated).map(c=>c.move))
    const conflict=cues.find(({move,negated,exclusive,lockedPosition})=>{
      if(negated)return mains.includes(move)
      if(mains.includes(move))return false
      if(edit.lockedCamera&&!lensMoves.has(move))return true
      if(exclusive||lockedPosition&&mains.some(m=>travelMoves.has(m)))return true
      if(mains.some(main=>compatibleAxes(main,move)))return false
      // A timed beat may describe only the second half of the declared move.
      return !combined&&!(hasMain(declared)&&declared.includes(move))
    })
    if(conflict){
      const to='本段主运镜为'+edit.move
      const issue=Error('本镜已安排「'+edit.move+'」，具体运镜仍写了「'+conflict.move+'」。把本段冲突的运镜指令替换为「'+to+'」，保留取景部位和动作落点。')
      const from=!visual&&String(text).split(/[，,。；;、\n]/u).map(clause=>clause.trim()).find(clause=>isolatedCamera(clause)&&cameraCues(clause).some(c=>c.move===conflict.move))
      if(from)issue.reviewFix={from,to,reason:'只替换冲突的摄影机轨迹，保留原镜动作和剪出点'}
      throw issue
    }
  }
}
