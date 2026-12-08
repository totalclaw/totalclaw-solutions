// FCPXML 1.9 剪辑工程：引用同目录里已导出的成片，在每个片段边界切开，
// 导入 Final Cut Pro / DaVinci Resolve 后每段是单独的片段，可以继续修剪、替换、调色。
import {pathToFileURL} from 'node:url'

const FPS = 30
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'}[c]))
const frames = (sec) => Math.max(0, Math.round(Number(sec) * FPS))
const time = (f) => (f === 0 ? '0s' : `${f}/${FPS}s`)

/**
 * @param {{name:string, file:string, width:number, height:number, seconds:number, hasAudio:boolean,
 *   cuts:{seconds:number, name?:string}[]}} o
 * @returns {string}
 */
export function toFcpxml(o) {
  const total = frames(o.seconds)
  if (!total) throw Object.assign(new Error('成片时长为 0，无法生成剪辑工程。'), {status: 400})
  // 片段边界按帧取整；最后一段补齐到成片结尾，总长和成片一致
  const clips = []
  let at = 0
  for (const [i, c] of (o.cuts || []).entries()) {
    if (at >= total) break
    const len = Math.min(total - at, frames(c.seconds))
    if (len <= 0) continue
    clips.push({start: at, len, name: c.name || `片段 ${i + 1}`})
    at += len
  }
  if (!clips.length) clips.push({start: 0, len: total, name: o.name})
  else if (at < total) clips.at(-1).len += total - at
  const w = Math.round(o.width) || 1080, h = Math.round(o.height) || 1920
  const src = pathToFileURL(o.file).href
  const audio = o.hasAudio ? ' hasAudio="1" audioSources="1" audioChannels="2" audioRate="48000"' : ''
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE fcpxml>
<fcpxml version="1.9">
  <resources>
    <format id="r1" name="FFVideoFormat${w}x${h}p${FPS}" frameDuration="1/${FPS}s" width="${w}" height="${h}" colorSpace="1-1-1 (Rec. 709)"/>
    <asset id="r2" name="${esc(o.name)}" start="0s" duration="${time(total)}" hasVideo="1" format="r1"${audio}>
      <media-rep kind="original-media" src="${esc(src)}"/>
    </asset>
  </resources>
  <library>
    <event name="${esc(o.name)}">
      <project name="${esc(o.name)}">
        <sequence format="r1" duration="${time(total)}" tcStart="0s" tcFormat="NDF"${o.hasAudio ? ' audioLayout="stereo" audioRate="48k"' : ''}>
          <spine>
${clips.map((c) => `            <asset-clip ref="r2" name="${esc(c.name)}" offset="${time(c.start)}" start="${time(c.start)}" duration="${time(c.len)}" format="r1" tcFormat="NDF"/>`).join('\n')}
          </spine>
        </sequence>
      </project>
    </event>
  </library>
</fcpxml>
`
}
