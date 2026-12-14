// 成片字幕（第 04 步「视频字幕」卡只有一个开关）：每镜一段字幕，就是这一镜实际要念的旁白和台词（与配音同一个来源）。
// 字幕要改就在第 02 步分镜卡点「修改字幕」改对白旁白（shot-caption.mjs），配音、视频提示词和字幕一起变，三处一致。
// 导出成片时按样式烧进画面（assemble-film.mjs 的 captionStyle）。纯函数，便于单测。
//   project.subtitles = { enabled?: false（关掉）, style?: 'clean'|'box'|'pop', edits?: 旧版第 04 步手改的字幕（不再使用，只在「修改字幕」里供参考） }
import {shotSpeechLines} from './soundtrack.mjs'
import {CAPTION_STYLES} from './captions.mjs'

export const subtitleTextLimit = 200

/** 这一镜的字幕：旁白和角色台词按顺序连起来 */
export function autoCaption(project, shot) {
  let lines = []
  try { lines = shotSpeechLines(project, shot) } catch { lines = [] }
  return lines.map(line => String(line?.line ?? '').trim()).filter(Boolean).join('，').slice(0, subtitleTextLimit)
}

export function subtitleSettings(project) {
  const s = project?.subtitles || {}
  return {enabled: s.enabled !== false, style: CAPTION_STYLES.some(c => c.id === s.style) ? s.style : 'clean'}
}

export function setSubtitleOption(project, key, value) {
  project.subtitles ??= {}
  if (key === 'enabled') {
    if (value) delete project.subtitles.enabled
    else project.subtitles.enabled = false
  } else if (key === 'style' && CAPTION_STYLES.some(c => c.id === value)) project.subtitles.style = value
}

/** 导出成片时每镜带的字幕文字（关掉字幕时为空）；始终等于这一镜念的旁白和台词 */
export function exportCaptions(project) {
  const {enabled, style} = subtitleSettings(project)
  return {style: enabled ? style : '', captions: new Map(project.shots.map(shot => [shot.id, enabled ? autoCaption(project, shot).trim() : '']))}
}
