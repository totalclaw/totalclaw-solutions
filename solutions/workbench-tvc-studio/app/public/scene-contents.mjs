import {mentionsBodyInText} from './body-inserts.mjs'

export const scenePlateRule='单幅空景底图。画面仅包含地点本身的建筑、地貌、植被、水域、固定陈设与现场光线。指定的空白区域保持空置，连续呈现该处原有的表面纹理与光影。镜面、玻璃、屏幕和水面只映出环境。视觉中心和主光落点选在现场的空间结构或环境材质上。'

export const isSceneSheetPrompt=text=>typeof text==='string'&&text.includes('\n构图规范：高质量专业场景设定图')

// Only the writer sees the counterexample. An image model can draw the object
// even if its name appears in a negative instruction or a staging note.
export const sceneWritingRule='场景名称、描述、前景、背景、氛围和每一项视觉风格只写空景中实际可见的环境。逐项检查远近关系、焦点、色彩、对比与疏密，只由环境元素构成画面和投影。场景文字不写人物姓名或代称、身体局部、服饰、动作、人物倒影剪影或画中肖像，也不在否定句中点名。将“中景为女孩与沙丘斜面”写成“中景为沙丘斜面”。描述留白时只交代方位、范围和露出的表面，例如将“中部留空供香水瓶放置”写成“中部留空”。保留同句中独立的地貌、陈设、花木、材料与光线；需要人物或道具参与的动作、位置与效果只写入对应的视频分镜。'

// Match staging language independently of catalog names (a draft may call the
// same item “金色多面香水瓶”, “香水瓶”, or simply “主商品”).
export function sceneSpaceText(text){
  if(typeof text!=='string')return text
  // Keep neighboring clauses, including their original punctuation and field labels.
  return text.replace(/(留空|留白|空置)(?:[（(](?:以供|供|用于|给|预留给)[^（）()\n]+[）)])/gu,'$1')
    .replace(/(?:产品|商品|展品|主角|人物)居中(?:预留|留出)(?:空白|空间|位置)/gu,'中部留空')
    .replace(/(?:构图)?(?:为|给)(?:产品|商品|展品|主角|人物)(?:预留|留出)(中央|中部|中心|左侧|右侧)(?:的)?(?:空白|空间|位置)/gu,'$1留空')
    .replace(/(?:产品|商品)(?:展示|陈列)(氛围|风格)/gu,'$1')
    .replace(/(^|[，,；;。.!！？?\n：:\s]|中央|中部|中心|中间|侧边|[左右两]侧|[前后中远近]景|台面|桌面|地面|墙面|角落|区域|此处|这里)(?:专门)?(?:为|给)([^，,；;。.!！？?\n：:（）()]+?)(?:留空|留白|(?:预留|留出|保留)(?:一[处块片定]|充足|足够)?的?(?:摆放|放置|陈列|展示|出场|活动|通行|站立|站位|落脚|拍摄)?的?(?:空白区域|空白|留白|空间|位置|区域|空位|位))/gu,
      (match,location,beneficiary)=>/[为给]|并|且|呈|色调|纹理/u.test(beneficiary)?match:location+'留空')
    .replace(/(?:预留|留出)[^，,；;。.!！？?\n：:（）()]+?(?:放置|摆放|陈列|展示|站立|入镜)(?:用)?的?(?:空白区域|位置|区域|空间|空位|位|区)/gu,'留空')
    .replace(/(?:预留|留出)(?:供|给|用于|用来|摆放|放置|陈列|展示)[^，,；;。.!！？?\n：:（）()]+?(?:的位置|的空间|的区域|的空位)/gu,'留空')
    .replace(/(留空|留白|空置|空旷|(?:预留|留出|保留)(?:一[处块片定]|足够|充足|适当)?(?:干净的?|完整的?)?(?:空白区域|留白区域|空白|空间|空位|位置|区域))[ \t]*(?:[，,；;][ \t]*)?(?:以供|以便|以备|供|用于|用来|留给|便于|方便|待后续|给)[^，,；;。.!！？?\n：:（）()]+/gu,'$1')
}

// Catalog names may be more specific than the wording in a saved scene.
// Derive short forms only for items that actually belong to this project.
export function propTerms(names){
  const terms=new Set()
  for(const name of names){
    if(typeof name!=='string'||!name.trim())continue
    const full=name.trim()
    const short=full.replace(/[（(][^()（）]*[)）]/gu,'').trim()
    terms.add(full)
    if(short)terms.add(short)
    const noun=short.replace(/^(?:(?:深|浅)?(?:卡其|藏青|咖啡|玫瑰金|[黑白红橙黄绿青蓝紫粉灰棕褐银金米驼])色?|长款|短款|双排扣|单排扣|女士|男士|皮质|金属)+/u,'')
    if(noun.length>=2)terms.add(noun)
    // Shape and material modifiers often disappear in subsequent scene copy.
    const bottle=short.match(/香水瓶|精华液瓶|喷雾瓶|饮料瓶|洗发水瓶/u)?.[0]
    if(bottle)terms.add(bottle)
    if(bottle||short.endsWith('瓶'))for(const part of ['瓶身','瓶盖','瓶口','瓶颈','瓶底'])terms.add(part)
    const garment=short.match(/风衣|大衣|西装|夹克|外套|连衣裙|运动鞋|跑鞋|皮鞋|手表|腕表/u)?.[0]
    if(garment)terms.add(garment)
    if(garment==='风衣'||garment==='大衣'){
      for(const part of ['外套','衣摆','衣袖','袖口','衣领'])terms.add(part)
    }
  }
  return [...terms].sort((a,b)=>b.length-a.length)
}

export const projectPropNames=assets=>assets.filter(a=>a.type==='prop').map(a=>a.name)

export function projectCharacterNames(assets=[]){
  const names=new Set()
  for(const a of assets.filter(a=>a.type==='character')){
    for(const value of [a.name,a.look?.identity]){
      if(typeof value!=='string'||!value.trim())continue
      names.add(value.trim())
      names.add(value.split(/[·•｜|]/u)[0].trim())
    }
  }
  names.delete('')
  return [...names]
}

// These terms identify depicted subjects, not ordinary place names or the
// photographer's point of view (人行道、人工湖、山脚 and 人字屋顶 are scenery).
const peopleZh=/人物|角色|主角|女主|男主|主人公|女孩|男孩|女生|男生|女子|男子|女人|男人|女士|男士|女性|男性|少女|少年|姑娘|青年|年轻人|老人|老者|小孩|孩子|儿童|小朋友|婴儿|母亲|父亲|爸爸|妈妈|母女|父女|母子|父子|夫妻|情侣|模特|演员|群演|舞者|行人|路人|游客|旅客|乘客|来宾|观众|人们|人群|人潮|人流|客人|顾客|店员|骑手|骑士|司机|工人|员工|工作人员|运动员|学生|老师|跑者|舞女|健儿|陌生人|过路人|排队者|[医护]生|护士|服务员|摊主|摊贩|职员|店主|侍者|顾问|摄影师(?=入镜|出镜|站在|坐在)|人头攒动|熙熙攘攘|人山人海|人来人往|人声鼎沸|她|他们|他俩|他(?=的|站|走|坐|跑|转|从|向|穿|在)/u
const anonymousZh=/空无一人|[一两三四五几数多][名位](?!置)|(?:一[位名个群]|几[位名个]|[两三数多][位名个]?|有|无|没|没有|不见|看不到|出现|站着|坐着)(?:任何)?人(?:[在的从向与和影群经过等站走跑乘穿坐骑]|[，,。；;：:\s]|$)/u
const appearanceZh=/人体|人形|人像|肖像|人脸|人头|人手(?!工)|人影|身影|背影|倩影|脸庞|面庞|面容|肤色|赤脚|赤足|双脚|双手|双腿|胸口|身体|肢体|脚印|足迹|脚步|步伐|发梢|发丝|秀发|长发|身上|身穿|穿着|身着|佩戴|裙摆|裙身|裙角|裙边|裙面|裙裾|长裙|短裙|连衣裙|裙装|裙子|红裙|白裙|衣袖|衣摆|衣领|衣襟|袖口|裤脚|裤腿|鞋面|鞋尖|鞋跟|皮衣|西装|衬衫|衣衫|衣袂|服饰|衣装|穿戴者|穿着者/u
const personLatin=/(?<![\p{Script=Latin}\d])(?:people|persons?|human(?:s|\s+figures?)?|crowds?|pedestrians?|passers?-by|models?|performers?|actors?|actress(?:es)?|characters?|protagonists?|girls?|boys?|women|woman|men|man|lad(?:y|ies)|children|child|bab(?:y|ies)|tourists?|workers?|dancers?|runners?|passengers?|portraits?|faces?|hands?|fingers?|arms?|legs?|lips?|feet|footprints?|dresses|dress|skirts?|sleeves?|outfits?|garments?|(?:her|his|their)\s+(?:hair|body|shadow|reflection|silhouette)|insan(?:lar[ıi]?|ı)?|kişiler?|kişi|kadın(?:lar|ın)?|adam(?:lar|ın)?|erkek(?:ler|lerin)?|kız(?:lar|ın)?|oğlan(?:lar)?|çocuk(?:lar|ların)?|yaya(?:lar)?|kalabalık|oyuncu(?:lar)?|manken(?:ler)?|etek|elbise)(?![\p{Script=Latin}\d])/iu

const isolatedBodyPart=/(?:^|[与和、或无]|一只|一双)(?:手|脚|头|腿|嘴|唇)(?:部|[、。；， ]|$)/u
function mentionsPerson(text,people){
  const prose=text.replace(/脚手架|人行(?:道|街|天桥)|行人专用道|山脚|扶手|门把手|墙裙|裸露面|人形(?:过街|信号)灯|观众(?:席|看台)|青年旅[舍馆社]|儿童(?:游乐场|游乐区|乐园|公园|活动区)|学生(?:宿舍|公寓|食堂)|工人文化宫|旅客(?:通道|大厅)|乘客(?:通道|出口)|老人活动中心/gu,'场地')
  if(peopleZh.test(prose)||anonymousZh.test(prose)||appearanceZh.test(prose)||mentionsBodyInText(prose)||isolatedBodyPart.test(prose))return true
  if(personLatin.test(text.replace(/\bhand[- ](?:painted|carved|woven|built)|\barchitectural model\b|\bpedestrian (?:street|crossing|bridge|footbridge|walkway)|\bpassenger (?:platform|terminal)|\bchildren['’]s playground|yaya geçidi|çocuk parkı/giu,'')))return true
  return people.some(name=>{
    if(typeof name!=='string'||!name.trim())return false
    // Single character surnames also occur in natural scenery (林、江).
    if(/^\p{Script=Han}$/u.test(name)){
      const i=text.indexOf(name)
      return i>=0&&/^(?:站在|步入|走|穿着|身穿|的(?:脸|手|裙|身影|倒影))/u.test(text.slice(i+1))
    }
    if(/\p{Script=Han}/u.test(name))return text.includes(name)
    const escaped=name.replace(/[.*+?^\${}()|[\]\\]/gu,'\\$&')
    return new RegExp('(?<![\\p{Script=Latin}\\d])'+escaped+'(?![\\p{Script=Latin}\\d])','iu').test(text)
  })
}

// A coordinated spatial inventory can retain its environmental members:
// 中景为女孩与沙丘斜面 -> 中景为沙丘斜面. For an action or comparison, dropping
// the contaminated clause is safer than leaving a predicate without its subject.
const layerZh=/^((?:(?:画面)?(?:前景|中景|背景|后景|远景|近景|左侧|右侧|中央|中心|上方|下方)(?:中|处|里)?(?:分别)?(?:设置为|可见|包括|呈现|是|为|有|由)?))(.+?)(?:构成|组成)?$/u
const layerEn=/^((?:in\s+)?(?:the\s+)?(?:foreground|midground|middle ground|background)(?:\s+(?:contains?|includes?|shows?|features?|is|are|with))?\s+)(.+)$/iu
const layerTr=/^((?:ön|orta|arka)\s+planda\s+)(.+)$/iu
const humanAction=/^(?:(?:随后|接着|然后|继而|缓慢|缓缓|轻轻|轻盈地|正|向前|继续)?(?:步入|迈步|走出|转身|回眸|回头|抬手|低头|抬头|伸手|凝视|站立|站在|踱步|走向|走过|走进|站定)|(?:其|他的|她的|他们的)?(?:倒影|投影|影子|轮廓)(?:落|投|映|在|随|清晰)|(?:his|her|their)\s|its\s+(?:shadow|reflection|silhouette)|(?:turns|walks|reaches|stands|smiles)\b)/iu
const carriedAccent=/^(?:[深浅暖冷]?(?:红|橙|黄|绿|蓝|青|紫|粉|金|银|白|黑)色)(?:仅|只)?(?:用作|作为|作)?(?:零星|少量|些许|局部)?点缀$/u
function peopleFreeField(text,people,fallback){
  const wearing=/裙|衣袖|衣摆|穿着|身穿/u.test(text)
  const subject=s=>mentionsPerson(s,people)||wearing&&/薄纱|纱纹/u.test(s)&&!/窗|幕|帘|帐|灯罩/u.test(s)
  if(!subject(text))return text
  text=text.replace(/[（(]([^()（）\n]+)[)）]/gu,(part,inside)=>subject(inside)?'':part)
  let lostSubject=false
  return text.split(/([；;\n])/u).map(block=>{
    if(!block||/^[；;\n]$/u.test(block))return block
    if(!lostSubject&&!subject(block))return block
    const label=block.match(/^\s*[^：:\n，,。]{1,20}[：:]/u)?.[0]||''
    if(subject(label)){lostSubject=true;return fallback}
    if(label)lostSubject=false
    const sentences=block.slice(label.length).match(/(?:[^。！？!?.]|\.(?=\d))+[。！？!?.]*/gu)||[]
    const cleaned=sentences.map(line=>{
      const ending=line.match(/[。！？!?.]+$/u)?.[0]||''
      const body=line.slice(0,line.length-ending.length)
      if(!subject(body)&&!lostSubject)return line
      const pieces=body.split(/([，,])/u),kept=[]
      for(let i=0;i<pieces.length;i+=2){
        const clause=pieces[i],value=clause.trim()
        if(!value)continue
        if(!subject(value)){
          if(lostSubject&&humanAction.test(value))continue
          if(carriedAccent.test(value)&&/^(?:由|来自)/u.test((pieces[i+2]||'').trim())&&subject(pieces[i+2]))continue
          kept.push((kept.length?pieces[i-1]:'')+clause)
          lostSubject=false
          continue
        }
        lostSubject=true
        const occupied=value.match(/^(.*?(?:观众席|看台|车站|站台|广场|沙丘|楼梯|街道|街角|沙滩))(?:上|内|里|旁)?(?:挤满|站满|坐满|坐着|站着|聚集着|没有|不见).+$/u)
        if(occupied&&!subject(occupied[1])){
          kept.push((kept.length?pieces[i-1]:'')+occupied[1])
          continue
        }
        const layer=value.match(layerZh)||value.match(layerEn)||value.match(layerTr)
        if(!layer)continue
        const subjects=layer[2].split(/(?:以及|和|与|及|、|\s+and\s+|\s+ve\s+)/iu)
        if(subjects.length<2)continue
        const environment=subjects.filter(item=>item.trim()&&!subject(item))
        if(!environment.length)continue
        const conjunction=layerEn.test(value)?' and ':layerTr.test(value)?' ve ':'与'
        kept.push((kept.length?pieces[i-1]:'')+layer[1]+environment.join(conjunction))
      }
      return kept.length?kept.join('')+ending:''
    }).join('').trim()
    return label+(cleaned||fallback)
  }).join('')
}

function mentionsProp(text,terms){
  const lower=text.toLowerCase()
  return terms.some(term=>lower.includes(term.toLowerCase()))||/\{\{\s*(?:Mixed|Image)\s+\d+\s*\}\}/i.test(text)
}

function removeStaging(text,terms){
  const subject=s=>mentionsProp(s,terms)||/(?:产品|商品|展品|角色|演员|人物)/u.test(s)
  return text.replace(/[^，,；;。！？!?\n：:]+/gu,clause=>{
    if(!subject(clause))return clause
    const vacant=clause.match(/^(.*?(?:留空|留白|保持空置))(.+)$/u)
    if(vacant&&subject(vacant[2]))return vacant[1]
    const position=clause.match(/^(.+?)(?:的)?(?:放置位|摆放位|陈列位|站位)(.*)$/u)
    if(position&&subject(position[1]))return '留白区域'+position[2]
    const support=clause.match(/^(.+?)(?:承接|承载|用于摆放|用于放置)(.+)$/u)
    if(support&&subject(support[2]))return support[1]
    return clause
  })
}

// Remove the subject and dependent references (“其倒影”) but keep independent
// clauses about the set on either side, such as a branch or a patch of light.
function environmentField(text,terms,fallback){
  if(typeof text!=='string')return text
  if(!text||!mentionsProp(text,terms))return text
  return text.split(/([；;\n])/u).map(block=>{
    if(!mentionsProp(block,terms))return block
    const label=block.match(/^\s*[^：:\n，。]{1,12}[：:]/u)?.[0]||''
    if(mentionsProp(label,terms))return fallback
    const sentences=block.slice(label.length).match(/[^。！？!?]+[。！？!?]*/gu)||[]
    const cleaned=sentences.map(line=>{
      if(!mentionsProp(line,terms))return line
      const ending=line.match(/[。！？!?]+$/u)?.[0]||''
      const clauses=line.slice(0,line.length-ending.length).split(/[，,]/u)
      let removed=false
      const keep=clauses.filter(clause=>{
        if(mentionsProp(clause,terms)){removed=true;return false}
        if(removed&&/^\s*(?:其|它|该物|倒影|投影|影子|轮廓映)/u.test(clause))return false
        removed=false
        return Boolean(clause.trim())
      })
      return keep.length?keep.join('，')+ending:''
    }).join('').trim()
    return label+(cleaned||fallback)
  }).join('')
}

export function sceneEnvironmentText(text,terms=[],people=[],fallback=''){
  if(typeof text!=='string')return text
  const unstaged=removeStaging(sceneSpaceText(text),terms)
  return environmentField(peopleFreeField(unstaged,people,fallback),terms,fallback)
}

export function environmentScene(scene,terms=[],people=[]){
  if(scene.type!=='scene')return scene
  // Keep the user's display name and asset ID available for shot anchors. Only
  // the render copy needs a location name free of product staging directions.
  const location=scene.name?.replace(/[（(][^()（）]*[)）]/gu,part=>mentionsProp(part,terms)?'':part)
  const name=sceneEnvironmentText(location,terms,people,'分镜所在地点')
  return {...scene,name,
    description:sceneEnvironmentText(scene.description,terms,people,'沿用该地点的空间结构与尺度'),
    details:sceneEnvironmentText(scene.details,terms,people,'以此处的环境轮廓交代空间，中央留空'),
    style:sceneEnvironmentText(scene.style,terms,people,'用现场光线突出环境材质与远近层次')}
}
