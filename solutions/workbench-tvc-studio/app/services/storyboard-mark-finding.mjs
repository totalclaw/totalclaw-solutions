import {markLiterals} from '../public/brand-marks.mjs'

// Only discharge a finding that says which fields, which spelling, and which
// photographed inscription. Keep any other finding for the director to review.
const fieldPath=/(?:cuts|beats)\[\d+\]\.(?:visual|framing)|direction\.(?:detail|composition)|\b(?:visual|framing|stillPrompt)\b/gu
const quotations=/「([^」\n]+)」|『([^』\n]+)』|“([^”\n]+)”|‘([^’\n]+)’|"([^"\n]+)"|'([^'\n]+)'/gu
const separators=/^(?:(?:以及|与|及|和|、|，|,|\/|&|and)|\s)*$/iu
const markTerm='(?:[Ll][Oo][Gg][Oo]|字标|标识|标记|标志|商标|字样|印字|文字|品牌名(?:称)?)'
const photo='(?:该|绑定的|已确认的)?(?:商品|产品|实物)?(?:参考图|原图|照片)(?:中|上)?(?:可见|识别出|显示)?(?:的)?(?:品牌)?'+markTerm+'?(?:上|的|为|是)?\\s*'
const problem='(?:左胸|右胸|胸前|商品|品牌|产品|白色|上的|的)*'+markTerm+'(?:的(?:文字|拼写))?(?:被|被错误地|误|错误地)?(?:错拼|错写|误写|误拼|拼错|写错|写|拼)(?:成|为|了)?\\s*'
const pair=new RegExp('^'+problem+'①\\s*[,，、;；：:]?\\s*(?:与|和)'+photo+'②(?:的拼写)?(?:不符|不一致|不同)$','u')
const correction=new RegExp('^'+problem+'①\\s*[,，、;；：:]?\\s*(?:(?:应|应当|应该|需|须)(?:按|依据|依照|根据)?(?:原图|商品原图|参考图)?(?:改|写|拼|修正|更正)?(?:为|成)|正确(?:拼写|写法)(?:为|是))\\s*②$','u')
const unchangedField='(?:(?:镜头|推近|拉远|横移|移动)?轨迹|运镜|(?:\\d+(?:\\.\\d+)?\\s*秒|镜头|本镜)?时长|侧光|光照|光线|旁白|机位|(?:落点)?可读时间)'
const preservation=new RegExp('^(?:请)?(?:保持|保留)?'+unchangedField+'(?:(?:、|与|及|和)'+unchangedField+')*(?:均|都)?(?:保持不变|不变|照旧)$','u')
const positiveMark=/字标|标识|标记|标志|商标|字样|印字|文字|品牌名|logo|印有|印着|绣有|刻有|写有/iu
const notDepicted=/不(?:应|要|可|得|出现|展示|显示|露出|可见|是|写|见|清晰)|未(?:见|显示|出现|露出)|没有|无字|无标|禁止|避免|移除|去掉|遮住|遮挡|看不见|错拼|误写|错写|应(?:改|为)|替换|请将|原稿|原文|水印|字幕|招牌/u

function parsedPaths(prefix){
  const matches=[...prefix.matchAll(fieldPath)]
  if(!matches.length)return
  let end=0
  const paths=[]
  for(const match of matches){
    if(!separators.test(prefix.slice(end,match.index)))return
    const path=match[0].split(/\[(\d+)\]\.|\./u).filter(Boolean).map(part=>/^\d+$/u.test(part)?Number(part):part)
    if(!paths.some(p=>p.join('.')===path.join('.')))paths.push(path)
    end=match.index+match[0].length
  }
  return {paths,end}
}

function visibleSpelling(text,wrong,expected){
  if(markLiterals(text).includes(wrong))return false
  // Split outside lettering so punctuation that is part of the mark survives.
  const masked=text.replaceAll('Ⓜ','').replace(quotations,(quoted,...groups)=>groups.slice(0,6).includes(expected)?'Ⓜ':quoted)
  let depicted=false
  for(const clause of masked.split(/[，,。；;！？\n]+/u)){
    const namesMark=positiveMark.test(clause)
    const quotesMark=clause.includes('Ⓜ')||markLiterals(clause).includes(expected)
    if((namesMark||quotesMark)&&notDepicted.test(clause))return false
    if(namesMark&&quotesMark)depicted=true
  }
  return depicted
}

// New reviews supply typed paths and literals. Encode them using the same
// grammar as historical findings, without interpreting any text as a path.
function formatMarkPath(path){
  if(typeof path==='string'){
    const parsed=parsedPaths(path)
    if(parsed?.paths.length===1&&formatMarkPath(parsed.paths[0])===path)return path
    return
  }
  if(!Array.isArray(path)||!path.length||path.length>3)return
  if(path.some(key=>typeof key==='string'?!/^[a-zA-Z]+$/u.test(key):!Number.isSafeInteger(key)||key<0))return
  const name=path.map((key,i)=>typeof key==='number'?'['+key+']':(i?'.':'')+key).join('')
  const parsed=parsedPaths(name)
  if(parsed?.end===name.length&&JSON.stringify(parsed.paths)===JSON.stringify([path]))return name
}

export function storyboardMarkIssue(item){
  if(!item||Object.keys(item).length!==3)return
  const {wrong,expected}=item
  const supplied=item.paths??item.path
  const paths=formatMarkPath(supplied)?[supplied]:item.paths
  if(!Array.isArray(paths)||!paths.length||wrong===expected)return
  const spellings=[wrong,expected]
  if(spellings.some(word=>typeof word!=='string'||!word||word!==word.trim()||/[\p{Cc}①②Ⓜ]/u.test(word)))return
  const names=[]
  for(const path of paths){
    const name=formatMarkPath(path)
    if(!name)return
    if(!names.includes(name))names.push(name)
  }
  const quoted=spellings.map(word=>{
    const delimiters=['「」','『』','“”','‘’','""',"''"].find(pair=>!word.includes(pair[0])&&!word.includes(pair[1]))
    return delimiters&&delimiters[0]+word+delimiters[1]
  })
  if(!quoted.every(Boolean))return
  return names.join(' 与 ')+' 中字标错拼为'+quoted[0]+'，与商品参考图可见标识'+quoted[1]+'不符。'
}

export function storyboardMarkFinding(issue,shot,marksForPath){
  if(typeof issue!=='string'||!shot||typeof marksForPath!=='function'||/[①②Ⓜ]/u.test(issue))return
  let source=issue.trim()
  const label=/^(?:第\s*(\d+)\s*镜|shot-(\d+))\s*[：:·]\s*/iu.exec(source)
  if(label){
    if(shot.id!=='shot-'+Number(label[1]||label[2]))return
    source=source.slice(label[0].length)
  }
  const words=[]
  const masked=source.replace(quotations,(_,...groups)=>{
    words.push(groups.slice(0,6).find(Boolean)?.trim())
    return words.length===1?'①':'②'
  })
  const [wrong,expected]=words
  if(words.length!==2||!wrong||!expected||wrong===expected)return
  const clauses=masked.replace(/[。.!！]+$/u,'').replace(/\x60/gu,'').split(/[；;。\n]+/u).map(part=>part.trim())
  while(clauses.length>1&&preservation.test(clauses.at(-1)))clauses.pop()
  const note=clauses.join('；')
  const targets=parsedPaths(note.slice(0,note.indexOf('①')))
  if(!targets)return
  const {paths,end}=targets
  const finding=note.slice(end).trim().replace(/^(?:中|里|内|上|字段|的|：|:|\s)+/u,'')
  if(!(pair.test(finding)||correction.test(finding)))return
  const openPaths=[]
  for(const path of paths){
    const text=path.reduce((node,key)=>node&&Object.hasOwn(node,key)?node[key]:undefined,shot)
    if(typeof text!=='string')return
    const marks=marksForPath(path)
    if(!Array.isArray(marks)||!marks.includes(expected)||marks.includes(wrong))return
    if(!visibleSpelling(text,wrong,expected))openPaths.push(path)
  }
  return {paths,wrong,expected,resolved:!openPaths.length,...(openPaths.length?{openPaths}:{})}
}

// Older reviewers sometimes report a whole-card typo in prose. Treat that
// as resolved only if the entire card disproves it and every other clause
// describes either the spelling or an explicit instruction to preserve a field.
const retainedParameter=/(?:景别|机位|焦点|侧光(?:掠射)?|光线|布光|旁白|(?:慢速|缓慢|快速)?(?:推近|推进|横移|拉远|运镜)(?:落点|轨迹)?|落点(?:可读时间)?|(?:\d+(?:\.\d+)?秒)?时长(?:\d+(?:\.\d+)?秒)?)/gu
function preservationOnly(clause){
  const suffix=/(?:均|都|全部)?(?:予以)?(?:保留|保持(?:不变|原样)|不变|照旧)$/u.exec(clause)
  if(!suffix)return false
  const scope=clause.slice(0,suffix.index).replace(/^(?:其余|其他)(?:硬性条件|内容|条件|部分|字段)?/u,'')
  return !scope.replace(retainedParameter,'').replace(/[（）()，,、与及和\s]/gu,'')
}
function removePreservation(clause){
  if(preservationOnly(clause))return ''
  for(const comma of clause.matchAll(/[,，]/gu)){
    if(preservationOnly(clause.slice(comma.index+1).trim()))return clause.slice(0,comma.index).trim()
  }
  return clause
}

// This is intentionally a spelling vocabulary. A second finding about ink,
// position, shot timing or even an unknown obligation keeps the review open.
const spellingLanguage=/初稿|分镜|画面|正文|原稿|原文|分段|描述|字段|商品|产品|实物|参考图|原图|照片|字标|字样|文字|印字|品牌|标识|标志|商标|logo|拼写|拼错|错拼|错写|误写|误拼|写错|写为|写成|应为|应是|实际|正确|准确|可见|存在|出现|错误|有误|有错|硬伤|问题|不一致|不符合|不相符|不符|不同|识别|显示|改为|改成|修正|更正|修改|替换为|纠正|统一|逐字|逐个|核对|照原样|按照|根据|应当|必须|需要|其中|多处|而|但|现|按|与|和|及|是|均|已|应|需|须|中|内|上|的|为|在|将|把|①|②|＠|[，,、：:\s]/giu
const markSite=/(原图|参考图|照片)(?:上|中)?(?:的)?(?:左胸|右胸|前胸|胸前|瓶身|瓶盖|正面|背面|盒盖|盒身|袖口|表盘|鞋舌)(?:位置|处)?/gu
function hasOtherSpellingText(text,wrong,expected){
  if(typeof text==='string')return text.replaceAll(expected,'').includes(wrong)
  return Boolean(text&&typeof text==='object'&&Object.values(text).some(value=>hasOtherSpellingText(value,wrong,expected)))
}

export function storyboardGlobalMarkFinding(issue,shot,marksForPath){
  if(typeof issue!=='string'||!shot||typeof marksForPath!=='function'||/[①②＠]/u.test(issue))return
  const names=[],words=[]
  const masked=issue.replace(quotations,(_, ...groups)=>{
    const word=groups.slice(0,6).find(Boolean)?.trim()
    if(!words.includes(word))words.push(word)
    return words.indexOf(word)===0?'①':'②'
  }).replace(fieldPath,name=>{
    if(!names.includes(name))names.push(name)
    return '＠'
  })
  if(words.length!==2||words.some(word=>!word))return
  const clauses=masked.replace(/\x60/gu,'').trim().replace(/[。.!！]+$/u,'').split(/[。；;\n]+/u).map(s=>s.trim()).filter(Boolean)
  const assertions=clauses.map(removePreservation).filter(Boolean).map(s=>s.replace(markSite,'$1'))
  if(!assertions.some(clause=>/错|硬伤|有误|不符|不一致/u.test(clause))||
    !assertions.every(clause=>!clause.replace(spellingLanguage,'')&&
      (/(?:①|②|拼写|错拼|误写|逐字.{0,140}(?:字标|文字))/u.test(clause)||
      /^(?:现|需|须)?(?:按照?|根据)原图逐字(?:修正|更正|修改)$/u.test(clause))))return
  const allegation=assertions.join('。')
  // Establish the intended replacement from the clause describing the photo,
  // and the disputed spelling from the statement about the draft.
  const original=allegation.match(/(?:参考图|原图|照片)(?:中|上|的|为|是|实际|可见|正确|准确|商品|印字|文字|字标|标识|字样|拼写|显示|品牌|\s)*([①②])/u)?.[1]
  if(!original||!new RegExp('(?:写为|写成|错拼为?|错写为?|误写为?|误拼为?|拼错为?)\\s*'+(original==='①'?'②':'①'),'u').test(allegation))return
  const expected=words[original==='①'?0:1],wrong=words[original==='①'?1:0]
  if(hasOtherSpellingText(shot,wrong,expected))return
  const named=names.map(name=>parsedPaths(name).paths[0])
  let candidates=named
  if(!named.length){
    candidates=[['visual'],['framing'],['stillPrompt'],['direction','detail'],['direction','composition']]
    for(const key of ['cuts','beats'])for(const [i] of (shot[key]||[]).entries()){
      candidates.push([key,i,'visual'],[key,i,'framing'])
    }
  }
  const paths=[]
  for(const path of candidates){
    const text=path.reduce((node,key)=>node&&Object.hasOwn(node,key)?node[key]:undefined,shot)
    if(typeof text!=='string'||!visibleSpelling(text,wrong,expected)){
      if(named.length)return
      continue
    }
    const marks=marksForPath(path)
    if(!Array.isArray(marks)||!marks.includes(expected)||marks.includes(wrong))return
    paths.push(path)
  }
  if(paths.length)return {paths,wrong,expected,resolved:true}
}
