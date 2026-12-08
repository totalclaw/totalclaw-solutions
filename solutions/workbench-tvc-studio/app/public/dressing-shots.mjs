// Only use the current action to identify a change. A garment in the cast list,
// a previous shot, or a model already wearing it is not a dressing action.
const wearables={
  shoes:/鞋|靴|凉拖|人字拖|足履/,
  accessory:/配饰|饰品|首饰|腕表|手表|表带|表扣|手链|手镯|戒指|指环|项链|耳环|耳钉|耳饰|耳坠|眼镜|墨镜|帽|头盔|围巾|领带|腰带|皮带|发饰|发簪|袖扣|胸针|手套/,
  garment:/衣|衫|裙|裤|夹克|外套|西装|套装|制服|礼服|羽绒服|运动服|冲锋服|防护服|马甲|风帽|袖口|袖筒|衣袖|衣襟/
}
const changeVerb=/换上|换下|换回|换成|换掉|换穿|更换|替换|换戴|(?<!身)穿上(?!衣(?:的|和|与|搭配))|试穿|穿进|穿入|套上|披上|脱下|脱掉|戴上|戴入|戴到|佩戴上|摘下|(?:从)?(?:手腕|腕上|指间|耳垂|颈间|头上)取下/
const completed=/(?:换装|换衣|换鞋|穿戴|换好|穿好|戴好|换上|穿上|戴上)[^，。；]{0,15}(?:之后|以后|完成后|后的|后(?:$|[的走站骑亮出展]))|已(?:经|然)?(?:穿|换|戴)|(?:换装|换鞋|换衣|换戴)(?:后|完成|完毕)|(?:穿好|戴好|换好)(?:的|后)|(?:穿上|戴上|换上)[^，。；]{1,16}的(?:她|他|人|女|男|角色|模特)/
const omitted=/不(?:拍摄?|展示|呈现|表现|需要|必|用|要|出现|再|涉及)|避免|无需|省略|略过|跳过|[画镜]外完成|切走|禁止|不得|没有|(?:不|未|无|并非)(?:任何|角色|人物|实际|正在|出现|涉及|发生|进行)*(?:换|更换|替换|试穿|穿脱|穿上|脱下|戴上)/
const clauses=text=>String(text||'').split(/[，,。；;！!？?\n]/u)
function editedVisual(shot){
  const draft=shot.promptDraft?.text?.trim()||''
  const current=draft.split(/\n\s*---\s*\n/).find(b=>b.trimStart().startsWith('当前分镜的分段描述：'))
  if(current)return current.split('\n').filter(line=>/^\s*(?:画面|站位与朝向)[：:]/.test(line)).join('\n')
  return /^(?:资产图锚定|出场角色|背景场景|前一个分镜描述)[：:]/.test(draft)?'':draft.split(/\n\s*---\s*\n/)[0]
}
const changeNoun=/换装(?!间|室|前)|换衣(?!间|室|前|架)|穿衣服(?!的)|穿鞋(?!后|的)|换鞋(?!凳|区|前)|换靴|换配饰|换饰品|换表带|换戴/
const sleeveContact=/手(?:臂|腕|掌|指)?[^。]{0,6}(?:伸出|穿出|穿过|伸进|穿进|伸入)[^。]{0,8}(?:袖口|袖筒|袖管|衣袖)|手(?:臂|腕|掌|指)?[^。]{0,4}从[^。]{0,8}袖口[^。]{0,5}伸出/
const shoeEntry=/脚(?:尖|跟|掌)?[^。]{0,8}(?:滑入|伸入|伸进|穿进|踏入|退出)[^。]{0,8}(?:鞋|靴)/
const worn=/身穿|身着|穿着|已(?:经)?穿(?:好|上)|穿戴完毕|穿在身上/
const fitDemo=/(?:展示|演示|测试|检验|验证|突出|体现|强调|呈现)[^。]{0,12}(?:回弹|弹力|弹性|伸缩|松紧|贴合|保暖|防风|防水)|(?:回弹|弹力|弹性|伸缩|松紧|贴合|保暖|防风|防水)[^。]{0,4}(?:展示|演示|测试|试验)|(?:面料|织物|绗缝)[^。]{0,16}(?:回弹|蓬松度|恢复蓬松|拉伸纹理)/
const cameras=/镜头|画面|构图|焦点|角度|背景|光线|机位|景别/
const displayedItem=/(?:衣架|挂架|展架|展柜|陈列架|展台|台面|桌面|橱窗)(?:上|内|中|里)(?:的)?|(?:平铺|悬挂|陈列)(?:的|着|换|改|转)/

function dressingActions(shot){
  // Each hard cut has its own action. An already-dressed reveal in the
  // following cut cannot cancel the actual dressing in the current one.
  const cuts=shot.cuts?.map(c=>c.visual).filter(Boolean)
  const texts=cuts?.length?cuts:[[shot.visual,...(shot.beats||[]).map(b=>b.visual)].filter(Boolean).join('。')]
  const edited=editedVisual(shot)
  if(edited)texts.push(edited)
  if(!texts.some(t=>t.trim()))texts.push(shot.title||'')
  const actions=[]
  for(const text of texts){
    const wearingOrDemonstrating=worn.test(text)||fitDemo.test(text)
    for(const c of clauses(text)){
      if(!c||completed.test(c)||omitted.test(c)||/(?:上|前|下|后)一(?:个)?(?:分镜|镜头|镜)(?!内)/u.test(c))continue
      if(changeNoun.test(c)||shoeEntry.test(c)){
        actions.push({target:c,transition:true})
        continue
      }
      const verb=changeVerb.exec(c)
      if(verb){
        const prefix=c.slice(0,verb.index)
        const suffix=c.slice(verb.index+verb[0].length)
        const object=prefix.match(/[把将]([^把将]+)$/)?.[1]||''
        const target=object+' '+suffix
        if(/换|替/.test(verb[0])&&displayedItem.test(c))continue
        if(/换成|更换|替换/.test(verb[0])&&/(?:镜头|画面|机位|景别)(?:从|由)/.test(prefix))continue
        if(!cameras.test(object)&&!/(?:画面|镜头|机位|焦点)(?:切|再|直接)?$/u.test(prefix)&&
          !/^(?:成)?(?:特写|中景|远景|近景|全景|微距|广角|背景|机位|镜头|光线)/u.test(suffix)&&
          Object.values(wearables).some(pattern=>pattern.test(target))){
          actions.push({target,transition:true})
          continue
        }
      }
      // An anonymous wrist crossing a cuff can use the contact crop. It
      // does not prove that the wearer changed into a different outfit.
      if(!wearingOrDemonstrating&&sleeveContact.test(c))actions.push({target:c,transition:false})
    }
  }
  return actions
}
export function showsWardrobeTransition(shot){
  return dressingActions(shot).some(action=>action.transition)
}
export function showsClothingChange(shot){
  return dressingActions(shot).length>0
}

const crop={
  garment:'服装只取指尖与一个袖口、拉链头或衣扣的微距，选与实物结构相符的一处。画框在手腕和接触件处截断；另一只袖子、肩胸、腰身及整件衣服均在画外。',
  shoes:'鞋靴只取一只脚与一只鞋口的局部，画框止于脚踝。若拍穿入，只拍脚跟滑入这只鞋口的单一动作；另一只脚、双腿、系鞋人的手和上身均在画外。',
  accessory:'配饰只取一个佩戴点与单件物品的接触细节，如腕侧与表扣、指根与戒圈。以实物相符的那一处为准，脸、躯干、另一侧肢体和镜中倒影留在画外。'
}
const continuity='同一件单品在每帧只出现一次，保持同侧、方向和穿戴进度连续。每个动作段只给一个接触点，固定裁切，不拉远、摇开或跟随手臂露出身体。穿戴关系难以清楚呈现时，切到单品静物细节，穿戴在画外完成，另一个镜头才展示完成造型。'
const refScope='角色图只用于核对身份、可见局部及穿戴点的外观；单品图与人物图中穿着的同款是同一件实物。画外身体与参考图中完整造型均不入画。'

function changeKinds(shot,actions=dressingActions(shot)){
  const named=Object.keys(wearables).filter(kind=>actions.some(({target})=>wearables[kind].test(target)))
  if(named.length||!actions.length)return named
  const states=Array.isArray(shot.wardrobeChanges)?shot.wardrobeChanges.map(c=>c?.after).join('，'):''
  return Object.keys(wearables).filter(kind=>wearables[kind].test(states))
}
export function dressingFrame(shot){
  const actions=dressingActions(shot)
  if(!actions.length)return ''
  const kinds=changeKinds(shot,actions)
  const local=kinds.length?kinds.map(kind=>crop[kind]).join(''):'只取正在替换的单品与一个身体接触点的局部特写，其余身体全部留在画外。'
  return '整个穿脱过程不出现全身或半身。'+local+continuity+refScope
}

// Check filming directions, never the cast catalogue, dialogue or a previous shot.
export function dressingConflict(text,shot){
  const kinds=changeKinds(shot)
  return clauses(text).map(c=>c.trim()).find(c=>{
    if(!c||/不入[画镜]|不[应得要能可]?出[现镜]|不露|不带[出到入]|不拉|不切|不要|画外|镜外|框外|裁掉|裁去|避开|避免|禁止|不得|不拍|不展示|不呈现|不可见|不取|不显示|不含|遮住|仅作参考|另(?:一镜|切)/.test(c))return false
    if(kinds.length===1&&kinds[0]==='shoes'&&/双脚|双腿|双膝|双手|手(?:指|部|掌)?(?:握|伸|拉|系)|弯腰|蹲下/.test(c))return true
    if(/(?:镜头|摄影机|机位)[^。]{0,8}(?:拉远|摇开)|(?:全脸|面部|整张脸|上半身|胸膛)(?:的)?(?:特写|近景|轮廓)|身上[^。]{0,6}(?:已穿|已经穿)[^。]{0,6}同款|(?:已经|已)(?:穿好|套好|穿上)的另[一侧边只]/.test(c))return true
    return /半身|半个(?:身子|身体)|全身|(?:大?全景|中(?:近)?景)(?!深)|(?:露出|带出|拍到|看见|可见|取到|展现|展示|带到|入画的)(?:人物的?|角色的?|[他她]的?)?(?:另[一侧只条边半]+[^，。]{0,5}(?:袖|手臂|身|脚|腿)|上身|躯干|胸膛|胸口|双腿|全脸|整张脸)|(?:上身|躯干|另一只脚|另一个袖口|整张脸)[^，。]{0,5}(?:入画|入镜|可见)|(?:另[一半侧边]+|半边身子)[^，。]{0,12}(?:已穿|已套|已戴|已经穿|已经套|已经戴)|(?:身上|身穿|已穿着)[^，。]{0,15}(?:同款|同一件)[^，。]{0,10}(?:手持|手里|又拿|再穿)|(?:手持|手里|拿着)[^，。]{0,12}(?:另一件同款|第二件同款)/.test(c)
  })||''
}
