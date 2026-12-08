// Paths come from our validators. A model can replace the requested value only.
export function reviewAt(key, validate) {
  try { return validate() }
  catch (error) {
    error.reviewPath = [key, ...(error.reviewPath || [])]
    throw error
  }
}

const atPath = (value, path) => path.reduce((part, key) => part?.[key], value)

const fields = {
  event:'画面事件', move:'主运镜', camera:'运镜', visual:'画面', framing:'景别', duration:'时长',
  beats:'分段', cuts:'子镜', direction:'导演调度', cut:'运镜与切点', detail:'特写', detailSegment:'商品特写所在子镜',
  voiceover:'旁白', script:'脚本正文', stillPrompt:'静帧画面', style:'风格', line:'文案',
  description:'描述', details:'特征', uses:'出镜资产', referenceIds:'参考图', patches:'文字修订',
  subjects:'出镜主体', coverage:'取景', assetId:'资产编号', type:'类型', interaction:'交互方式',
  title:'标题', summary:'梗概', angle:'创意角度', name:'名称', edit:'文字修改', correction:'修订稿',
  zh:'中文检索词', en:'英文检索词'
}

export function reviewLocation(candidate, path) {
  const labels = []
  const groups = {stories:'方案', plan:'镜', shots:'镜', assets:'项资产', additions:'项新增资产', cuts:'个子镜', beats:'段', patches:'处修订', uses:'项出镜资产'}
  for (let i=0; i<path.length; i++) {
    const key=path[i], index=path[i+1]
    if (Object.hasOwn(groups,key) && Number.isInteger(index)) {
      const row=atPath(candidate,path.slice(0,i+2))
      const shot=groups[key]==='镜' && /^shot-(\d+)$/u.exec(row?.id)
      labels.push('第 '+(shot?shot[1]:index+1)+' '+groups[key])
      i++
    } else if (Object.hasOwn(fields,key)) labels.push(fields[key])
    else if (path[i-1]==='checks' && /^story-\d+$/u.test(key)) labels.push('方案 '+key.slice(6))
    else if (typeof key==='string' && /\p{Script=Han}/u.test(key)) labels.push(key)
  }
  return labels.join(' · ')
}

// The same instruction travels to the repair writer and to the user if retries stop.
// Quote only the rejected scalar, never serialize a complete project or reference image.
export function reviewFeedback(issue, candidate, path=[]) {
  if (!issue) return ''
  const location=reviewLocation(candidate,path)
  const value=path.length?atPath(candidate,path):undefined
  let action=issue
  if (issue==='返回的 JSON 未能完整解析') action+='。重新返回完整 JSON 对象，用双引号包住字段名和字符串，闭合引号、数组和对象。'
  else if (issue==='输出达到长度上限，结果被截断') action+='。缩短各字段中的重复描述，保留全部必填字段并闭合 JSON 对象。'
  else if (issue==='文本服务返回了空内容'||issue==='文本服务在返回完整结果前中断'||issue==='返回的字段结构不符合要求') action+='。按本轮给出的字段名和类型填写完整 JSON 对象，保留指定的方案或镜头编号。'
  const quoted=typeof value==='string' && value.trim() && value.length<=140 && !value.includes('data:') && !action.includes(value) && !action.includes('原文「') && !action.includes('替换为「')
    ? '当前填写「'+value+'」。' : ''
  return [location,quoted+action].filter(Boolean).join(' — ')
}

export function repairTarget(candidate, path = []) {
  const scope = [...path]
  while (scope.length) {
    const parent = atPath(candidate, scope.slice(0, -1))
    if (parent !== null && typeof parent === 'object') break
    scope.pop()
  }
  return scope
}

// Validate keyed lists independently in the user's order, even if the response was reordered.
export function reviewRows(rows, targets, validate) {
  return reviewAt('shots', () => {
    if (!Array.isArray(rows)) throw new Error('缺少分镜列表 shots')
    const wanted = new Set(targets.map(shot => shot.id))
    const byId = new Map()
    let spare = rows.length
    rows.forEach((row, index) => {
      if (!wanted.has(row?.id) || byId.has(row.id)) spare = Math.min(spare, index)
      else byId.set(row.id, index)
    })
    const results = targets.map(shot => {
      const index = byId.get(shot.id)
      return reviewAt(index ?? spare, () => {
        if (index === undefined) throw new Error('请补全分镜 '+shot.id+' 的复核记录')
        return validate(shot, rows[index])
      })
    })
    if (rows.length !== targets.length) throw new Error('请移除重复或无关的分镜，只保留 '+targets.map(s=>s.id).join('、')+'，每个编号一条记录。')
    return results
  })
}

export function mergeRepair(candidate, path, reply) {
  if (!path.length) {
    if(candidate!==undefined&&reply&&Object.hasOwn(reply,'replacement')&&Object.keys(reply).length===1)return reply.replacement
    return reply
  }
  const value = reply && Object.hasOwn(reply, 'replacement') ? reply.replacement : atPath(reply, path)
  if (value === undefined) throw new Error('未返回指定位置的 replacement')
  const result = structuredClone(candidate)
  atPath(result, path.slice(0, -1))[path.at(-1)] = value
  return result
}

// Keep the first repairs immediate, then pace repeated calls until accepted or disconnected.
export async function waitForRepair(round, signal) {
  signal?.throwIfAborted()
  if (round < 3) return
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', cancel)
      resolve()
    }, Math.min(30000, 1000 * 2 ** Math.min(round - 3, 5)))
    function cancel() { clearTimeout(timer); reject(signal.reason) }
    signal?.addEventListener('abort', cancel, {once:true})
  })
}
