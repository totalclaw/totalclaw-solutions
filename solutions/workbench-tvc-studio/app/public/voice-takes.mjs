// 旁白「三个候选音色」：同一句音色文案，用三种不同的声线 / 读法各录一条试音，用户试听后选一个作为旁白音色。
//   方案 A = 当前「朗读风格」里写的读法；B、C 从下面的声线里挑两个和 A 性别 / 气质不同的，拉开差别。
// 候选试音各自是一条普通的 sound job（key 为 narration~a/b/c），沿用原有的提交、查询、下载流程；
// 选中后把那条试音作为 soundJobs.narration（同一个服务端任务 id），视频生成照常引用。
import {soundSignature} from './soundtrack.mjs'
import {compactNarrationStyle,narrationStyleIssue} from './narration-delivery.mjs'

export const voiceTakeKeys = ['narration~a', 'narration~b', 'narration~c']
export const voiceTakeLabels = ['方案 A', '方案 B', '方案 C']
export const isVoiceTake = key => voiceTakeKeys.includes(key)

const palette = [
  {voice: 'female', style: '温暖亲切的女声，中声区，音色明亮，语速适中，重点词轻放，尾音柔和'},
  {voice: 'male', style: '沉稳的男声，中低声区，音色饱满有磁性，语速舒缓，重音落稳，句尾收稳'},
  {voice: 'neutral', style: '清亮的青年中性声线，中声区，咬字利落，语速稍快，重音明确，收音干净'},
]
const voiceOf = style => /女/u.test(style) ? 'female' : /男/u.test(style) ? 'male' : /中性/u.test(style) ? 'neutral' : ''

/** 三个候选读法：A 是当前写的，B、C 换不同的声线；都过一遍旁白读法检查（不能抄台词原句等） */
export function voiceTakeStyles(spec) {
  const line = String(spec?.line || '')
  const usable = style => {
    const s = compactNarrationStyle(String(style || '').trim(), line)
    return s && !narrationStyleIssue(s, line) ? s : ''
  }
  const first = usable(spec?.style)
  const styles = first ? [first] : []
  const taken = new Set([voiceOf(first)])
  for (const item of palette) {
    if (styles.length >= 3) break
    if (taken.has(item.voice)) continue
    const s = usable(item.style)
    if (s && !styles.includes(s)) { styles.push(s); taken.add(item.voice) }
  }
  for (const item of palette) {
    if (styles.length >= 3) break
    const s = usable(item.style)
    if (s && !styles.includes(s)) styles.push(s)
  }
  return styles.slice(0, 3)
}

/** 一条候选试音的提交参数（字段顺序固定：signature 就是它的 JSON） */
export const voiceTakeSpec = (index, line, style) =>
  ({key: voiceTakeKeys[index], kind: 'narration', name: '旁白' + voiceTakeLabels[index], line, style, referenceOnly: true})

/** 当前保存的三个候选和各自的试音任务（文案改了之后，旧候选的 job 仍保留，可以继续试听和选用） */
export function voiceTakes(project) {
  const set = project?.voiceTakes
  if (!set?.styles?.length) return []
  return set.styles.map((style, i) => {
    const spec = voiceTakeSpec(i, set.line, style)
    const job = project.soundJobs?.[spec.key]
    return {index: i, label: voiceTakeLabels[i], spec, job: job?.signature === soundSignature(spec) ? job : null}
  })
}

/** 正在用作旁白音色的那个候选（同一个服务端任务） */
export function chosenVoiceTake(project, narrationJob) {
  if (!narrationJob?.id) return -1
  return voiceTakes(project).findIndex(take => take.job?.id === narrationJob.id)
}
