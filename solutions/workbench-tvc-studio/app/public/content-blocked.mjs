// 生成被内容审核拦下（提示词 / 参考图 / 生成结果含敏感内容）时不当报错：只提示用户哪里含敏感内容、怎么改，不显示上游原文。
// 自有模型的网关已带 code:'CONTENT_BLOCKED' 和中文提示（src/main/media-gateway.cjs 的 moderationMessage，两边规则保持一致）；
// LibTV、旧版宿主等只回原文的，在这里按原文认一次。
const BLOCKED=/Sensitive|敏感|违规|审核不通过|未通过审核|content.?polic|policy.?violation|moderation|nsfw|risk.?control/i

/** 是审核拦截就回中文提示，否则回空串 */
export function blockedHint(code,message){
  const s=`${code||''} ${message||''}`
  if(code==='CONTENT_BLOCKED')return String(message||'')||'提示词或参考图含有敏感内容，请修改后再生成。'
  if(/^(提示词|参考图|生成的内容|提示词或参考图|文案或描述)含有敏感/.test(String(message||'')))return String(message)   // 已经是网关给的提示
  if(!BLOCKED.test(s))return ''
  if(/InputImage|input image|reference image|参考图/i.test(s))return '参考图含有敏感内容，请换一张图再生成。'
  if(/Output|generated|生成结果/i.test(s))return '生成的内容含有敏感信息，请修改提示词后再生成。'
  if(/InputText|input text|prompt|提示词/i.test(s))return '提示词含有敏感词，请修改后再生成。'
  return '提示词或参考图含有敏感内容，请修改后再生成。'
}

/** 把一次失败分成报错（error）还是提示（hint），写到对象上：两者只留一个 */
export function setFailure(target,message,code){
  const hint=blockedHint(code,message)
  target.hint=hint
  target.error=hint?'':String(message||'')
  return target
}
