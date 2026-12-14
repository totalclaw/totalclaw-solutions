// 旁白「三个候选音色」：同一句音色文案，用三种不同的声线 / 读法各录一条试音，用户试听后选一个作为旁白音色。
//   方案 A = 当前「朗读风格」里写的读法；写明了女声 / 男声时，B、C 在同一性别里换音色和气质（用户定了女声就不会冒出男声）；
//   没写性别（或男女都写了）时，B、C 换和 A 不同的声线（女声 / 男声 / 中性），拉开差别。
// 候选试音各自是一条普通的 sound job（key 为 narration~a/b/c），沿用原有的提交、查询、下载流程；
// 选中后把那条试音作为 soundJobs.narration（同一个服务端任务 id），视频生成照常引用。
import {soundSignature} from './soundtrack.mjs'
import {compactNarrationStyle,narrationStyleIssue} from './narration-delivery.mjs'

export const voiceTakeKeys = ['narration~a', 'narration~b', 'narration~c']
export const voiceTakeLabels = ['方案 A', '方案 B', '方案 C']
export const isVoiceTake = key => voiceTakeKeys.includes(key)

// 每种声线三个气质：同一性别里换音色和气质时，按顺序取与 A 不同的；跨声线时取每组第一个
const palette = {
  female: [
    '温暖亲切的女声，中声区，音色明亮，语速适中，重点词轻放，尾音柔和',
    '清亮的年轻女声，中高声区，音色干净透亮，语速稍快，咬字利落，语气轻快有活力',
    '知性沉稳的女声，中低声区，音色温润有质感，语速舒缓，重音落稳，句尾收得干净',
  ],
  male: [
    '沉稳的男声，中低声区，音色饱满有磁性，语速舒缓，重音落稳，句尾收稳',
    '阳光的青年男声，中声区，音色明亮干净，语速稍快，语气积极有朝气',
    '温和亲切的男声，中声区，音色柔和，语速适中，娓娓道来，尾音放松',
  ],
  neutral: [
    '清亮的青年中性声线，中声区，咬字利落，语速稍快，重音明确，收音干净',
    '柔和的中性声线，中声区，气息平稳，语速适中，语气亲近自然',
    '低沉的中性声线，中低声区，音色厚实，语速舒缓，重音清楚',
  ],
}
// 只认明确的一种：男女都写了（如「男女对唱」）就当没定性别
const voiceOf = style => {
  const female = /女/u.test(style), male = /男/u.test(style)
  if (female !== male) return female ? 'female' : 'male'
  return !female && /中性/u.test(style) ? 'neutral' : ''
}
// 同一性别里避免和 A 撞气质：A 写了「温暖」就不再给「温暖亲切」那条
const moods = [/温暖|甜美|温柔|亲切/u, /清亮|年轻|青年|活力|轻快|阳光/u, /沉稳|知性|成熟|磁性|低沉|厚实/u]
const sameMood = (a, b) => moods.some(re => re.test(a) && re.test(b))

/** 三个候选读法：A 是当前写的；定了性别时 B、C 同性别换气质，没定时换不同声线；都过一遍旁白读法检查（不能抄台词原句等） */
export function voiceTakeStyles(spec) {
  const line = String(spec?.line || '')
  const usable = style => {
    const s = compactNarrationStyle(String(style || '').trim(), line)
    return s && !narrationStyleIssue(s, line) ? s : ''
  }
  const first = usable(spec?.style)
  const styles = first ? [first] : []
  const add = style => { const s = usable(style); if (s && !styles.includes(s)) styles.push(s) }
  const voice = voiceOf(first)
  if (voice && voice !== 'neutral') {
    // 用户定了性别：只在这个性别里挑，先挑气质和 A 不同的
    for (const style of palette[voice]) if (styles.length < 3 && !sameMood(first, style)) add(style)
    for (const style of palette[voice]) if (styles.length < 3) add(style)
  } else {
    for (const key of ['female', 'male', 'neutral']) if (styles.length < 3 && key !== voice) add(palette[key][0])
  }
  for (const style of Object.values(palette).flat()) if (styles.length < 3) add(style)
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
