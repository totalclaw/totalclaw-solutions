// 字幕上屏（烧进画面）：把一段语音文字按标点切成一屏一屏，按字数分配时间；在合成画布上逐帧绘制。
// 样式参考常见短视频字幕：clean 白字黑描边 / box 白字半透明黑底 / pop 黄字粗描边。

export const CAPTION_STYLES = [
  {id: 'clean', label: '白字描边'},
  {id: 'box', label: '黑底白字'},
  {id: 'pop', label: '黄字醒目'},
]

/** 一屏最多 maxChars 个字（约两行）；按句读切开，太长的句子再硬切；时间按字数比例分 */
export function captionChunks(text, duration, {maxChars = 32} = {}) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim()
  if (!clean || !(duration > 0)) return []
  const pieces = []
  for (const part of clean.split(/(?<=[。！？!?；;，,、…])/)) {
    let p = part.trim()
    while (p.length > maxChars) { pieces.push(p.slice(0, maxChars)); p = p.slice(maxChars) }
    if (p) pieces.push(p)
  }
  // 太短的碎句并到前一屏
  const screens = []
  for (const p of pieces) {
    const last = screens.at(-1)
    if (last && last.length + p.length <= maxChars && (last.length < 8 || p.length < 6)) screens[screens.length - 1] = last + p
    else screens.push(p)
  }
  const total = screens.reduce((s, x) => s + x.length, 0)
  let at = 0
  return screens.map(s => {
    const from = at, to = at + duration * s.length / total
    at = to
    return {from: Math.round(from * 1000) / 1000, to: Math.round(to * 1000) / 1000, text: s.replace(/[，,、；;]$/, '')}
  })
}

/** 把一屏字分成最多两行（每行 perLine 字左右，优先在中间附近断） */
export function captionLines(text, perLine = 16) {
  const s = String(text || '')
  if (s.length <= perLine) return [s]
  const mid = Math.ceil(s.length / 2)
  return [s.slice(0, mid), s.slice(mid)]
}

/** 在画布上画一屏字幕 */
export function drawCaption(ctx, w, h, text, style = 'clean') {
  if (!text) return
  const size = Math.round(Math.min(w, h) * (style === 'pop' ? 0.062 : 0.055))
  const lines = captionLines(text, Math.max(8, Math.floor(w * 0.86 / size)))
  const lineH = Math.round(size * 1.32)
  const bottom = Math.round(h * (h > w ? 0.80 : 0.90))
  ctx.save()
  ctx.font = `${style === 'pop' ? 800 : 700} ${size}px "PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans CJK SC",sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  lines.forEach((line, i) => {
    const y = bottom - (lines.length - 1 - i) * lineH
    if (style === 'box') {
      const tw = ctx.measureText(line).width, px = size * 0.45
      ctx.fillStyle = 'rgba(0,0,0,0.62)'
      ctx.beginPath()
      ctx.roundRect?.(w / 2 - tw / 2 - px, y - lineH / 2 + 2, tw + px * 2, lineH - 4, size * 0.22)
      if (!ctx.roundRect) ctx.rect(w / 2 - tw / 2 - px, y - lineH / 2 + 2, tw + px * 2, lineH - 4)
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.fillText(line, w / 2, y)
    } else {
      ctx.strokeStyle = 'rgba(0,0,0,0.92)'
      ctx.lineWidth = Math.max(3, size * (style === 'pop' ? 0.2 : 0.14))
      ctx.strokeText(line, w / 2, y)
      ctx.fillStyle = style === 'pop' ? '#ffe14a' : '#ffffff'
      ctx.fillText(line, w / 2, y)
    }
  })
  ctx.restore()
}
