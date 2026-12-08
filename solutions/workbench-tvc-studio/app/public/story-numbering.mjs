const ordinal = '[\\d０-９零〇一二三四五六七八九十百两]+'
const named = '(?:(?:镜头|分镜|shot)[ \\t]*' + ordinal + '|第[ \\t]*' + ordinal + '[ \\t]*镜(?:头)?)'
const listNumber = ordinal + '[.．、)）](?![\\d０-９])'
const afterId = /(?=$|[\s：:、.．)）(（|｜—·】\]*-])/u.source
const endMark = '[ \\t]*[：:、.．)）|｜—·-]?[ \\t]*'
const bracketHeader = new RegExp('^[【\\[]' + named + afterId + '([^】\\]\\n]*)[】\\]]' + endMark, 'iu')
const plainHeader = new RegExp('^' + named + afterId + endMark, 'iu')
const listHeader = new RegExp('^' + listNumber + '[ \\t]*', 'u')
const stageHeader = /^(开场|发展|收束与产品落点|收束|产品落点)[：:][ \t]*/u
const preamble = /^(?:(?:\*\*|【)?(?:片名|(?:故事|方案)?(?:标题|简介|梗概)|创作角度|创意角度|脚本(?:正文)?)(?:\*\*)?[：:】]|#{1,6}\s|《[^》\n]+》$)/u
const timeRange = /^(?:[【（(\[]\s*)?\d+(?:\.\d+)?\s*(?:秒|s)?\s*(?:[-–—~～]|至|到)\s*\d+(?:\.\d+)?\s*(?:秒|s)(?:\s*[】）)\]])?/iu
const cut = /(?:镜头|画面)?(?:硬切|切至|切到)|转切/u
const cutStart = new RegExp('^(?:' + cut.source + ')', 'u')
const pictureStart = /^(?:【画面】|画面[：:])/u
const detailLabel = /(?:(?:独立|画外|[男女]声)?旁白|画外音|叙述者|(?:人物|角色|现场)?(?:对白|对话|台词|口播|独白)|环境[声音]|现场[声音]|拟音|音效|声效|声音(?:设计)?|配乐|背景音乐|音乐|同期声|字幕|屏幕文字|运镜|景别|机位|光影|灯光|构图|焦点|时长|镜头运动|SFX|BGM|V\.?O\.?|voice[- ]?over|narrator)/iu
const detailField = '(?:【|\\*\\*)?' + detailLabel.source + '(?:\\*\\*)?[ \\t]*(?:[（(][^）)\\n]*[）)][ \\t]*)?[：:】]'
const detailStart = new RegExp('^(?:[-*•][ \\t]+)?(?:' + detailField + '|[\\p{L}· ]{1,12}[：:][ \\t]*[“「『‘"])', 'iu')
const inlineDetail = new RegExp('(?:^|[。；;！？!?，,｜|”」』"])[ \\t]*' + detailField, 'iu')
const detailEndsAtLabel = new RegExp(detailField + '[ \\t]*(?:\\*\\*)?$', 'iu')

// Keep the offsets in the original text. Newlines, edit directions and labels
// printed on a prop or spoken inside a quotation all belong to that quotation.
export function maskQuotes(text) {
  return text.replace(/“[^”]*”|「[^」]*」|『[^』]*』|‘[^’]*’|"(?:\\.|[^"\\])*"|(?<![a-z])'[^']*'(?![a-z])/giu,
    quote => quote[0] + '·'.repeat(quote.length - 2) + quote.at(-1))
}

export function storyIsSingleTake(script, brief = '') {
  const clauses = text => maskQuotes(String(text ?? '')).split(/[，,。；;!?！？\n]/u)
  const filmWide = /全片|整片|整个广告|全程/u
  const specified = /一镜到底|(?:全片|整片|全程)一个(?:连续)?(?:长)?镜头|single[ -]take|one continuous (?:shot|take)/iu
  const negated = /(?:不要|不必|无需|避免|拒绝|禁止|不采用|不用|不是|不做).{0,8}(?:一镜到底|一个(?:连续)?(?:长)?镜头)|(?:not (?:a )?|no )single[ -]take/iu
  const local = /片头|片尾|开场|开头|结尾|中段|第.{1,4}镜|镜头[\d一二三四五六七八九十]/u
  const directions = clauses(brief).filter(line => specified.test(line) && (filmWide.test(line) || !local.test(line)))
  if (directions.length) return !negated.test(directions.at(-1))
  return clauses(script).some(line => filmWide.test(line) && specified.test(line) && !negated.test(line))
}

function namedBody(label) {
  const bracket = bracketHeader.exec(label)
  if (bracket) {
    const title = bracket[1].replace(/^[ \t：:、|｜·—-]+/u, '').trimEnd()
    return [title, label.slice(bracket[0].length)].filter(Boolean).join(' ')
  }
  const marker = plainHeader.exec(label)
  return marker ? label.slice(marker[0].length) : null
}

function readHeader(line) {
  const unstyle = text => text.replace(/^(\*\*|__|\*)(.+?)\1/u, '$2')
  const candidate = unstyle(line.replace(/^(?:#{1,6}[ \t]*)?(?:[-+*][ \t]+)?/u, ''))
  const list = listHeader.exec(candidate)
  const remainder = list ? candidate.slice(list[0].length) : candidate
  let body = namedBody(list ? unstyle(remainder) : remainder)
  if (body === null) return list ? remainder : null
  // Some saved drafts already wrapped a numbered heading in another heading.
  for (let nested = namedBody(body); nested !== null; nested = namedBody(body)) body = nested
  return body
}

const inlineHeader = '(?:【|\\[|\\*\\*)?' + named + afterId
const boundaries = new RegExp('\\n|(?<=[。；;！!？?，,”’」』"])[ \\t]*(?=(?:' + cut.source + '|' + inlineHeader + '))', 'giu')

function* storyLines(text) {
  let start = 0
  let separator = '\n'
  for (const boundary of maskQuotes(text).matchAll(boundaries)) {
    yield {line: text.slice(start, boundary.index).trim(), separator}
    start = boundary.index + boundary[0].length
    separator = boundary[0]
  }
  yield {line: text.slice(start).trim(), separator}
}

export function storyScriptParts(script, brief = '') {
  const source = String(script ?? '').replace(/\r\n?/gu, '\n').trim()
  const introduction = [], shots = []
  let paragraph = false, previousDetail = false, pendingDetail = false, headingOnly = false, numbered = false
  for (const {line, separator} of storyLines(source)) {
    if (!line) { paragraph = true; continue }
    // An ordinary draft can prefix its first numbered picture with 开场：.
    const stage = stageHeader.exec(line)?.[0] || ''
    const remainder = line.slice(stage.length)
    const body = readHeader(remainder)
    if (!stage && body === null && !shots.length && preamble.test(line)) {
      introduction.push(line)
      continue
    }
    const content = stage + (body ?? remainder)
    const masked = maskQuotes(body ?? remainder)
    const time = timeRange.exec(masked)
    const picture = time || cutStart.test(masked) || pictureStart.test(masked)
    const detail = detailStart.test(masked) || (pendingDetail && !picture)
    // Inside an explicitly numbered shot, a picture field, time beat or sound
    // on another paragraph is part of that shot. Infer cuts only in older prose.
    const inferred = !numbered && !detail && (paragraph || previousDetail || picture)
    const newShot = !shots.length || (!headingOnly && (body !== null || !!stage || inferred))
    if (newShot) {
      shots.push([])
    }
    if (stage || body !== null) numbered = body !== null
    const rows = shots.at(-1)
    if (content && !newShot && separator !== '\n' && rows.length) rows[rows.length - 1] += separator + content
    else if (content) rows.push(content)
    headingOnly = !masked.trim() || time?.[0] === masked
    pendingDetail = detailEndsAtLabel.test(masked)
    previousDetail = detail || inlineDetail.test(masked)
    paragraph = false
  }
  const bodies = shots.map(lines => lines.join('\n')).filter(Boolean)
  return {leadIn: introduction.join('\n'), shots: storyIsSingleTake(source, brief) && bodies.length
    ? [bodies.join('\n')] : bodies}
}

export function numberStoryScript(script, brief = '') {
  const {leadIn, shots} = storyScriptParts(script, brief)
  return [leadIn, ...shots.map((body, index) => '镜头' + (index + 1) + '：' + body)].filter(Boolean).join('\n\n')
}
