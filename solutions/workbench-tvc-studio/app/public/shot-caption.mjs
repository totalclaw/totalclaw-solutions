// 第 02 步分镜卡「修改字幕」：字幕就是这一镜的对白旁白（shot.voiceover）。在这里改一处，
// 分镜卡的「对白旁白」、视频提示词里的配音台词（videoPrompt 按 voiceover 现算）和成片字幕（autoCaption）就同时变了，
// 三处不会再对不上（2026-12-14：以前第 04 步可以单独改字幕，改完和配音念的不一样）。
// 视频模型按提示词把旁白直接念进视频里，所以已经生成过视频的镜头改了字幕要重新生成这一镜才会念新的。纯函数，便于单测。
import {narrationPassages,replaceOffscreenNarration} from './premium-audio.mjs'
import {shotNarrationTiming,spokenSentenceCount} from './narration-delivery.mjs'
import {shotSpeechLines} from './soundtrack.mjs'
import {withReviewedShotAudio} from './video-prompts.mjs'
import {autoCaption} from './film-subtitles.mjs'

export const captionTextLimit = 200
const unquote = text => text.trim().replace(/^[“「『"']+|[”」』"']+$/gu, '').trim()

function speech(project, shot) {
  try { return shotSpeechLines(project, shot) } catch { return [] }
}

/**
 * 打开「修改字幕」时框里放什么：
 *   narration —— 这一镜只有一句画外旁白：只放这句话本身，保存时保留「旁白：」标签和语气标注
 *   raw       —— 有角色台词（或多段）：直接改整段对白旁白
 * legacy：第 04 步以前手改过、和现在不一样的字幕，给用户「用这句」。
 */
export function captionDraft(project, shot) {
  const passages = narrationPassages(shot.voiceover)
  const voices = speech(project, shot).filter(line => line.kind !== 'narration')
  const edit = project?.subtitles?.edits?.[shot.id]
  const legacyText = typeof edit?.text === 'string' ? edit.text.trim() : ''
  const legacy = legacyText && legacyText !== autoCaption(project, shot) ? legacyText : ''
  if (!voices.length && passages.length <= 1) {
    return {mode: 'narration', text: passages.length ? unquote(passages[0].text) : '', legacy}
  }
  return {mode: 'raw', text: String(shot.voiceover || '').trim(), legacy}
}

/** 按改好的字幕算出新的对白旁白；不合要求返回 {error}（这些情况在后续流程里会被 AI 自动改写，用户写的就保不住了） */
export function captionVoiceover(project, shot, text) {
  const value = String(text ?? '').replace(/\s*\n\s*/g, '').trim()
  const draft = captionDraft(project, shot)
  if (draft.mode === 'raw') {
    const raw = String(text ?? '').trim()
    if (raw.length > captionTextLimit * 2) return {error: '对白旁白太长了，请精简后再保存。'}
    return {voiceover: raw || '无对白'}
  }
  if (!value) return {voiceover: '无旁白'}
  if (value.length > captionTextLimit) return {error: '字幕太长了，请精简后再保存。'}
  // 逐字使用用户旁白的镜头后面不会再改写，念不完由分镜卡提示，这里不拦
  if (!shot.keepNarration && spokenSentenceCount(value) > 1) return {error: '一个镜头只念一句：请把句中的句号、问号或感叹号改成逗号，写成一句。'}
  const timing = shotNarrationTiming(value, shot.duration)
  if (!shot.keepNarration && !timing.fits) {
    return {error: ['对白旁白念完约需 {0} 秒，超过本镜可用的 {1} 秒，请压缩到约 {2} 字以内', timing.estimatedSeconds, timing.availableSeconds, timing.targetChars]}
  }
  const passages = narrationPassages(shot.voiceover)
  return {voiceover: passages.length ? replaceOffscreenNarration(shot.voiceover, value) : '旁白：' + value}
}

/** 保存：改对白旁白，并把已保存 / 已复核的提示词里那一行同步过去；已有视频的镜头标成要重新生成 */
export function applyShotCaption(project, shot, voiceover) {
  if (voiceover === shot.voiceover) return false
  const update = {voiceover}
  if (shot.promptDraft?.text) shot.promptDraft.text = withReviewedShotAudio(shot.promptDraft.text, shot, update)
  if (shot.review?.prompt) shot.review.prompt = withReviewedShotAudio(shot.review.prompt, shot, update)
  shot.voiceover = voiceover
  // 第 04 步以前手改的字幕：现在字幕跟着对白旁白走，旧的那条不再用
  if (project?.subtitles?.edits?.[shot.id]) {
    const edits = {...project.subtitles.edits}
    delete edits[shot.id]
    if (Object.keys(edits).length) project.subtitles.edits = edits
    else delete project.subtitles.edits
  }
  if (shot.sample || shot.job || shot.video || shot.mediaKey) shot.promptChanged = true
  return true
}
