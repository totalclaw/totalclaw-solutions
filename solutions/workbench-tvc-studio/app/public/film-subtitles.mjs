// 成片字幕（第 04 步「视频字幕」卡）：每镜一段字幕，默认取这一镜实际要念的旁白和台词（与配音同一个来源），可以手动改。
// 导出成片时按样式烧进画面（assemble-film.mjs 的 captionStyle），也可以单独下载 SRT。纯函数，便于单测。
//   project.subtitles = { enabled?: false（关掉）, style?: 'clean'|'box'|'pop', edits?: { [shotId]: { source, text } } }
// 手动改过的字幕记下当时的自动字幕（source）：这一镜的旁白 / 台词后来改了，就回到新的自动字幕，不沿用过期的手改。
import {shotSpeechLines} from './soundtrack.mjs'
import {CAPTION_STYLES} from './captions.mjs'
import {toSrt} from './subtitles.mjs'

export const subtitleStyles = CAPTION_STYLES
export const subtitleTextLimit = 200

/** 这一镜自动字幕：旁白和角色台词按顺序连起来 */
export function autoCaption(project, shot) {
  let lines = []
  try { lines = shotSpeechLines(project, shot) } catch { lines = [] }
  return lines.map(line => String(line?.line ?? '').trim()).filter(Boolean).join('，').slice(0, subtitleTextLimit)
}

export function subtitleSettings(project) {
  const s = project?.subtitles || {}
  return {enabled: s.enabled !== false, style: CAPTION_STYLES.some(c => c.id === s.style) ? s.style : 'clean'}
}

/** 这一镜最终的字幕：手改过且自动字幕没变就用手改的，否则用自动的 */
export function shotCaption(project, shot) {
  const auto = autoCaption(project, shot)
  const edit = project?.subtitles?.edits?.[shot.id]
  return edit && edit.source === auto && typeof edit.text === 'string' ? edit.text : auto
}

/** 手改一镜字幕；改回和自动字幕一样就不再记 */
export function setShotCaption(project, shot, text) {
  const value = String(text ?? '').slice(0, subtitleTextLimit)
  const auto = autoCaption(project, shot)
  project.subtitles ??= {}
  const edits = {...(project.subtitles.edits || {})}
  if (value === auto) delete edits[shot.id]
  else edits[shot.id] = {source: auto, text: value}
  if (Object.keys(edits).length) project.subtitles.edits = edits
  else delete project.subtitles.edits
}

export function setSubtitleOption(project, key, value) {
  project.subtitles ??= {}
  if (key === 'enabled') {
    if (value) delete project.subtitles.enabled
    else project.subtitles.enabled = false
  } else if (key === 'style' && CAPTION_STYLES.some(c => c.id === value)) project.subtitles.style = value
}

export function resetSubtitles(project) {
  if (project.subtitles) delete project.subtitles.edits
}

/** 导出成片时每镜带的字幕文字（关掉字幕时为空） */
export function exportCaptions(project) {
  const {enabled, style} = subtitleSettings(project)
  return {style: enabled ? style : '', captions: new Map(project.shots.map(shot => [shot.id, enabled ? shotCaption(project, shot).trim() : '']))}
}

/** 全片 SRT：按镜头时长排时间 */
export function filmSrt(project) {
  return toSrt(project.shots.map(shot => ({seconds: Number(shot.duration) || 0, text: shotCaption(project, shot)})))
}
