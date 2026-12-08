const editRequest=/^(?:请|建议|需要|应当|务必|必须|应)/u
const writeCopy=/^(?:重写|改写|补写|修订|精简|改短|缩短|完善|纠正|修正|修改)(?:一下)?(?:(?:这|那|该|本|原|此|对应|当前|上述|以下|相关)(?:个|一)?|第[\d一二三四五六七八九十]+个?)?(?:句|段|分镜|镜头|镜|旁白|台词|文案|画面|描述|字段|提示词|脚本|正文|字标)/u
const changeCopy=/^(?:把|将)[^。！？\n]{0,30}(?:镜头|本镜|这句|该句|原句|旁白|台词|文案|画面|描述|字段|提示词|脚本|正文)[^。！？\n]{0,16}(?:改为|改成|改写|重写|修改|替换|缩短|补全)/u
const askForDraft=/^(?:给出|填写|返回|提交|提供)(?:一[份条句个段])?(?:修订|修正|修改|改写|调整)后/u

// Editing instructions are valid inside a review report, but cannot themselves
// serve as the corrected copy. Keep ordinary dialogue and camera directions legal.
export function isReviewInstruction(value){
  if(typeof value!=='string')return false
  const text=value.trim()
  if(!text)return false
  if(/^(?:(?:修改|修订|审核|复核)(?:意见|建议|要求)|建议修改为)[：:]/u.test(text))return true
  if(/^(?:请|需要|应当|务必)?(?:优化|调整|修改|纠正|修正|改写|重写|重做|补充|完善)(?:一下|此处|这句|文字|文案|描述|稿件|即可|原句|原文)?[。.!！]?$/u.test(text))return true
  if(/^(?:修订后的?(?:该行)?(?:完整)?(?:正文|原句|替换文字)|TODO|待补充|待填写|待修改|\.{3}|…+|占位符)[。.!！]?$/iu.test(text))return true
  // A review may accidentally paste instructions after an otherwise valid line.
  return text.split(/[。！？\n]/u).some(sentence=>{
    const note=sentence.trim().replace(/^(?:旁白|画外音)[：:]\s*/u,'')
    if(!editRequest.test(note))return false
    const request=note.replace(editRequest,'').replace(/^(?:根据|结合|依据|按照|针对|按).{1,32}?(?=改写|重写|修改|补写|修订|修正|把|将|给出|填写|返回|提交|提供)/u,'')
    return writeCopy.test(request)||changeCopy.test(request)||askForDraft.test(request)
  })
}
