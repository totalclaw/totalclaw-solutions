// 每个功能都落在项目里：从「开始创作」点开任何一个功能（营销成片、AI 切片、视频剪辑、图文成片、各个加工工具、AI 生成…）
// 先建一个项目，这次的工作状态存进项目记录（project.work[功能]），导出的成片放进项目文件夹「成片/」；
// 之后在「我的项目」里点「继续」回到同一个页面、同样的内容接着做。
//
// project.tool：这个项目是从哪个功能建的（决定「我的项目」卡片上的主按钮）；没有 tool 的老项目按画布 / AI 文字成片算。
// project.work：{[存档名]: 页面状态}。存档名见 workKey：同一页面的几个功能各存各的（调色和智能裁剪不互相覆盖）。
// 页面状态只放能恢复的东西：文字、选项、素材库 id、导出文件名；图片 / 音乐文件（File、Blob）原样放（IndexedDB 能存），
// object URL、正在运行的标记不放。

/** 功能 → 名称（和「开始创作」工具条、常用流程同名） */
export const WORK_TOOLS={
  story:'AI 文字成片',canvas:'画布',marketing:'营销成片',slice:'AI 切片',edit:'视频剪辑',batch:'批量分剪',slides:'图文成片',
  reframe:'智能裁剪',enhance:'画质增强',color:'调色',voice:'人声降噪',tighten:'口播去停顿',key:'绿幕抠像',platform:'平台版本',review:'成片检查',
  'gen:video':'AI 视频生成','gen:image':'图片设计','gen:tts':'AI 配音','gen:music':'AI 配乐',
}
export const isWorkTool=id=>Object.hasOwn(WORK_TOOLS,String(id||''))
/** 项目是从哪个功能建的 */
export const workTool=p=>isWorkTool(p?.tool)?p.tool:p?.canvas?'canvas':'story'
/** 存档名：视频剪辑和批量分剪是同一个剪辑页面，共用一份 */
export const workKey=id=>id==='edit'?'batch':String(id||'')

/** 取出要存的字段（深拷贝）：File / Blob 原样，函数和 undefined 丢掉 */
export function pickState(obj,keys){
  const out={}
  for(const k of keys){
    const v=obj?.[k]
    if(v===undefined||typeof v==='function')continue
    out[k]=copy(v)
  }
  return out
}
function copy(v){
  if(v===null||typeof v!=='object')return v
  if(typeof Blob!=='undefined'&&v instanceof Blob)return v
  if(Array.isArray(v))return v.map(copy)
  const o={}
  for(const [k,x] of Object.entries(v)){if(x!==undefined&&typeof x!=='function')o[k]=copy(x)}
  return o
}
/** 状态的指纹：内容没变就不重存（Blob 按名字、大小、类型算） */
export function workSig(v){
  return JSON.stringify(v,(k,x)=>typeof Blob!=='undefined'&&x instanceof Blob?`blob:${x.name||''}:${x.size}:${x.type}`:x)
}
/** 把存档里的字段写回页面状态：只写页面认得的键（defaults 里有的），其它保持默认 */
export function restoreState(target,defaults,saved){
  for(const k of Object.keys(defaults))target[k]=copy(defaults[k])
  if(saved&&typeof saved==='object')for(const [k,v] of Object.entries(saved))if(Object.hasOwn(defaults,k))target[k]=copy(v)
  return target
}
/** 接口地址带上项目：导出、作品都写进项目文件夹（本机服务按 project / name 找到文件夹） */
export function projectParams(project){
  if(!project?.id)return ''
  return 'project='+encodeURIComponent(project.id)+'&name='+encodeURIComponent(project.name||'')
}
export function withProject(path,project){
  const q=projectParams(project)
  return q?path+(path.includes('?')?'&':'?')+q:path
}
/** 上次没做完（页面关掉、刷新）的条目：不再显示「正在…」，改成「已停止」 */
export function settleRunning(list,running=['waiting','working','running','uploading'],to='stopped'){
  for(const r of Array.isArray(list)?list:[])if(r&&running.includes(r.state))r.state=to
  return list
}
