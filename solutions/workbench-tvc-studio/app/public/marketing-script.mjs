// 营销成片的文案工具（纯函数，页面和本机服务共用）：分句、按语速估时长、按配音实际时长分到每句、每个镜头该显示哪几屏字幕。
import {captionChunks} from './captions.mjs'

/** 口播语速：约每秒 4.5 个汉字 */
export const CHARS_PER_SECOND = 4.5
const r2 = x => Math.round(x * 100) / 100

/** 读出来的「字数」：汉字一个算一个，英文单词 / 数字按每 2 个字母算一个，标点不算 */
export function speakUnits(text) {
  const s = String(text || '')
  const cjk = (s.match(/[㐀-鿿豈-﫿]/g) || []).length
  const latin = (s.match(/[A-Za-z0-9]+/g) || []).reduce((a, w) => a + Math.ceil(w.length / 2), 0)
  return cjk + latin
}

/** 一句话大约要读几秒（至少 0.8 秒） */
export function estimateSeconds(text) {
  return Math.max(0.8, Math.round(speakUnits(text) / CHARS_PER_SECOND * 10) / 10)
}

/**
 * 分句：按句号、问号、感叹号、分号和换行切；太长的句子（超过 maxChars 字）在逗号处再切；太短的（不足 minChars 字）并到后一句。
 * 每句保留句末标点，拼回去就是原文。
 */
export function splitSentences(text, {maxChars = 28, minChars = 5} = {}) {
  const clean = String(text || '').replace(/\r/g, '').replace(/[ \t　]+/g, ' ').trim()
  if (!clean) return []
  const raw = clean.split(/(?<=[。！？!?；;]|…(?!…))|\n+/).map(s => s.trim()).filter(s => s && speakUnits(s) > 0)
  const out = []
  for (const s of raw) {
    if (speakUnits(s) <= maxChars) { out.push(s); continue }
    // 在逗号处切成几段，每段尽量不超过 maxChars
    let cur = ''
    for (const part of s.split(/(?<=[，,、：:])/)) {
      if (cur && speakUnits(cur + part) > maxChars) { out.push(cur.trim()); cur = '' }
      cur += part
    }
    if (cur.trim()) out.push(cur.trim())
  }
  // 太短的碎句并到后一句（最后一句并到前一句）
  const merged = []
  for (let i = 0; i < out.length; i++) {
    const s = out[i]
    if (speakUnits(s) < minChars && i + 1 < out.length && speakUnits(s + out[i + 1]) <= maxChars + 6) { out[i + 1] = s + out[i + 1]; continue }
    if (speakUnits(s) < minChars && merged.length && speakUnits(merged.at(-1) + s) <= maxChars + 6) { merged[merged.length - 1] += s; continue }
    merged.push(s)
  }
  return merged
}

/** 整条文案估时长（秒） */
export function scriptSeconds(text) {
  return Math.round(splitSentences(text).reduce((a, s) => a + estimateSeconds(s), 0) * 10) / 10
}

/**
 * 配音的实际时长按字数分到每句（每句末尾另算约 0.25 秒停顿），各句加起来正好等于 total。
 * 用于整条文案一次配音时估计每句从哪里开始。
 */
export function sentenceSeconds(sentences, total) {
  const pause = CHARS_PER_SECOND * 0.25
  const w = sentences.map(s => speakUnits(s) + pause)
  const sum = w.reduce((a, b) => a + b, 0) || 1
  const out = w.map(x => r2(total * x / sum))
  if (out.length) out[out.length - 1] = r2(total - out.slice(0, -1).reduce((a, b) => a + b, 0))
  return out
}

/**
 * 一个镜头的字幕：这句话按标点分屏、按字数分配到整句时长 sentSeconds，再取落在镜头 [from, to)（相对句首）里的那几屏，
 * 时间换成相对镜头开头。一屏跨两个镜头时两边各显示一段，切镜头时字幕不断。
 */
export function shotCues(sentence, sentSeconds, from, to) {
  return captionChunks(sentence, sentSeconds)
    .filter(c => c.to > from + 0.01 && c.from < to - 0.01)
    .map(c => ({from: r2(Math.max(0, c.from - from)), to: r2(Math.min(to, c.to) - from), text: c.text}))
}
