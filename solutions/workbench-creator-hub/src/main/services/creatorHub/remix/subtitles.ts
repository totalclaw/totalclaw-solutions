/**
 * 视频二创 · 字幕：SRT / VTT 读写（双语双行自动识别）、ASS 动态高亮（卡拉 OK）/ 双语烧录、按分镜对齐、
 * 长句切成上屏短句、按配音实测时长重排。纯函数，不碰磁盘。
 */
import { round3, timeline, type RemixProject, type SafeArea, type SubtitleCue, type SubtitleStyle, type TimelineEntry } from './model';

// ── 时间码 ──

/** "01:02:03,456" / "02:03.456" / "3.5" → 秒；认不出返回 NaN */
export function parseTimecode(raw: string): number {
  const s = String(raw || '').trim().replace(',', '.');
  const m = /^(?:(\d+):)?(\d{1,2}):(\d{1,2}(?:\.\d+)?)$/.exec(s);
  if (m) return (Number(m[1] || 0) * 3600) + Number(m[2]) * 60 + Number(m[3]);
  const n = Number(s);
  return /^\d+(?:\.\d+)?$/.test(s) && Number.isFinite(n) ? n : NaN;
}

function pad(n: number, w = 2): string {
  return String(n).padStart(w, '0');
}
/** 秒 → "HH:MM:SS,mmm"（SRT）或 "HH:MM:SS.mmm"（VTT） */
export function formatTimecode(sec: number, sep: ',' | '.' = ','): string {
  const ms = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${pad(h)}:${pad(m)}:${pad(s)}${sep}${pad(ms % 1000, 3)}`;
}

/** ASS 时间 "H:MM:SS.cc" */
export function assTimecode(sec: number): string {
  const cs = Math.max(0, Math.round(sec * 100));
  const h = Math.floor(cs / 360000);
  const m = Math.floor((cs % 360000) / 6000);
  const s = Math.floor((cs % 6000) / 100);
  return `${h}:${pad(m)}:${pad(s)}.${pad(cs % 100)}`;
}

// ── 书写系统判断（双语双行识别用） ──

export type Script = 'cjk' | 'arabic' | 'latin' | 'other';
export function scriptOf(text: string): Script {
  const t = String(text || '');
  const cjk = (t.match(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/g) || []).length;
  const ar = (t.match(/[؀-ۿݐ-ݿ]/g) || []).length;
  const lat = (t.match(/[A-Za-zÀ-ɏ]/g) || []).length;
  const max = Math.max(cjk, ar, lat);
  if (!max) return 'other';
  if (max === cjk) return 'cjk';
  if (max === ar) return 'arabic';
  return 'latin';
}

/** 两行字幕是不是「一行原文 + 一行译文」：两行书写系统不同 */
export function splitBilingual(lines: string[]): { text: string; text2?: string } {
  const clean = lines.map((l) => l.trim()).filter(Boolean);
  if (clean.length === 2) {
    const a = scriptOf(clean[0]);
    const b = scriptOf(clean[1]);
    if (a !== b && a !== 'other' && b !== 'other') return { text: clean[0], text2: clean[1] };
  }
  return { text: clean.join(' ') };
}

function stripTags(s: string): string {
  return s.replace(/<[^>]{1,40}>/g, '').replace(/\{\\[^}]{0,80}\}/g, '');
}

/**
 * 解析 SRT / VTT（自动识别）。块之间空行分隔；VTT 的 WEBVTT 头、NOTE / STYLE 块、时间后的定位设置都跳过。
 * 两行且书写系统不同的识别成双语（text = 第一行，text2 = 第二行）。
 */
export function parseSubtitleFile(content: string): SubtitleCue[] {
  const text = String(content || '').replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const blocks = text.split(/\n{2,}/);
  const cues: SubtitleCue[] = [];
  for (const block of blocks) {
    const lines = block.split('\n');
    const idx = lines.findIndex((l) => l.includes('-->'));
    if (idx < 0) continue;
    // NOTE / STYLE / REGION 块按规范不含「-->」，走到这里的都是字幕块（idx 前一行是可选的序号 / cue id）
    const [a, rest] = lines[idx].split('-->');
    const start = parseTimecode(a);
    const end = parseTimecode(String(rest || '').trim().split(/\s+/)[0] || '');
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) continue;
    const body = lines.slice(idx + 1).map((l) => stripTags(l)).filter((l) => l.trim());
    if (!body.length) continue;
    cues.push({ start: round3(start), end: round3(end), ...splitBilingual(body) });
  }
  return cues.sort((x, y) => x.start - y.start);
}

/** 写 SRT / VTT；双语写两行。which = 'text' / 'text2' 只导一种语言 */
export function formatSubtitleFile(cues: SubtitleCue[], kind: 'srt' | 'vtt', which: 'both' | 'text' | 'text2' = 'both'): string {
  const body = cues.map((c, i) => {
    const lines = which === 'both' ? [c.text, c.text2].filter(Boolean) : [which === 'text2' ? c.text2 || '' : c.text].filter(Boolean);
    if (!lines.length) return '';
    const sep = kind === 'srt' ? ',' : '.';
    const times = `${formatTimecode(c.start, sep)} --> ${formatTimecode(c.end, sep)}`;
    return kind === 'srt' ? `${i + 1}\n${times}\n${lines.join('\n')}` : `${times}\n${lines.join('\n')}`;
  }).filter(Boolean);
  return kind === 'vtt' ? `WEBVTT\n\n${body.join('\n\n')}\n` : `${body.join('\n\n')}\n`;
}

// ── 对齐分镜 ──

/**
 * 导入的字幕按时间落到分镜上：每镜收它时间范围内的字幕原文（中点落在哪镜算哪镜），
 * 返回每镜应写进 text 的台词（没有字幕的镜保持 undefined，不覆盖原台词）。
 */
export function alignCuesToShots(cues: SubtitleCue[], entries: Pick<TimelineEntry, 'start' | 'dur'>[]): Array<string | undefined> {
  const out: Array<string[] | undefined> = entries.map(() => undefined);
  for (const c of cues) {
    const mid = (c.start + c.end) / 2;
    let k = entries.findIndex((e) => mid >= e.start && mid < e.start + e.dur);
    if (k < 0) k = mid < 0 ? 0 : entries.length - 1;
    if (k < 0) continue;
    (out[k] ||= []).push(c.text);
  }
  return out.map((x) => (x ? x.join(' ').trim() : undefined));
}

// ── 长句切短句 ──

/** 一行最多放多少「字宽」：CJK 一个字算 1，拉丁 / 阿语按 0.55 */
export function textWidth(s: string): number {
  let w = 0;
  for (const ch of s) w += /[\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]/.test(ch) ? 1 : 0.55;
  return w;
}

/** 一屏最多多少字宽（随画面宽窄与字号） */
export function maxLineWidth(aspect: string, scale: number): number {
  const base = aspect === '16:9' ? 24 : aspect === '1:1' ? 15 : 14;
  return Math.max(6, Math.floor(base / Math.max(0.4, scale)));
}

/** 按标点 / 空格把一句切成不超过 max 字宽的几段（尽量在标点处断） */
export function splitForScreen(text: string, max: number): string[] {
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  if (!t) return [];
  if (textWidth(t) <= max) return [t];
  const parts = t.split(/(?<=[，。！？；、,.!?;:：])\s*/).filter(Boolean);
  const out: string[] = [];
  let cur = '';
  const flush = () => { if (cur.trim()) out.push(cur.trim()); cur = ''; };
  for (const part of parts) {
    if (textWidth(part) > max) {
      flush();
      // 太长的一段：拉丁按词，CJK 按字
      const tokens = /\s/.test(part) ? part.split(/(\s+)/) : Array.from(part);
      for (const tok of tokens) {
        if (textWidth(cur + tok) > max && cur.trim()) flush();
        cur += tok;
      }
      flush();
      continue;
    }
    if (textWidth(cur + part) > max) flush();
    cur += (cur && /[A-Za-z0-9]$/.test(cur) ? ' ' : '') + part;
  }
  flush();
  return out.map((x) => x.replace(/[，、,]$/, ''));
}

/** 一段话在 [start, end] 里按字宽比例切成多条上屏字幕 */
export function cuesForSpan(text: string, start: number, end: number, max: number, text2?: string): SubtitleCue[] {
  const parts = splitForScreen(text, max);
  if (!parts.length) return [];
  const total = parts.reduce((n, p) => n + Math.max(1, textWidth(p)), 0);
  const span = Math.max(0.2, end - start);
  const out: SubtitleCue[] = [];
  let t = start;
  parts.forEach((p, i) => {
    const d = (span * Math.max(1, textWidth(p))) / total;
    const e = i === parts.length - 1 ? end : t + d;
    out.push({ start: round3(t), end: round3(e), text: p, ...(text2 && parts.length === 1 ? { text2 } : {}) });
    t = e;
  });
  // 多段时译文挂在第一段（不硬切译文，免得断在词中间）
  if (text2 && parts.length > 1) out[0].text2 = text2;
  return out;
}

/** 配音实测后：每段配音 → 上屏字幕（字幕跟着声音走） */
export function cuesFromVoice(segments: Array<{ start: number; text: string; dur?: number; text2?: string }>, max: number): SubtitleCue[] {
  return segments
    .filter((s) => s.text && (s.dur || 0) > 0.1)
    .flatMap((s) => cuesForSpan(s.text, s.start, s.start + (s.dur as number), max, s.text2));
}

// ── ASS ──

// i18n-ignore：ASS 里 \ { } 是控制符，换成同形全角符号（不是给人看的文案）
export function assEscape(text: string): string {
  return String(text || '').replace(/\\/g, '＼').replace(/\{/g, '｛').replace(/\}/g, '｝').replace(/\r?\n/g, '\\N');
}

/** #RRGGBB → ASS &HAABBGGRR（alpha 00 = 不透明） */
export function assColor(hex: string, alpha = 0): string {
  const h = /^#([0-9a-f]{6})$/i.exec(hex)?.[1] || 'FFFFFF';
  const [r, g, b] = [h.slice(0, 2), h.slice(2, 4), h.slice(4, 6)];
  return `&H${alpha.toString(16).toUpperCase().padStart(2, "0")}${b}${g}${r}`.toUpperCase();
}

/**
 * 卡拉 OK 分词：中日韩按字、拉丁 / 阿语按词；每段的权重用于把整句时长摊到每个字 / 词上
 * （没有逐字时间戳时按发音长度近似：一个汉字 ≈ 一个音节，一个英文词 ≈ 字母数 / 3 个音节）。
 */
export function karaokeTokens(text: string): Array<{ t: string; w: number }> {
  const out: Array<{ t: string; w: number }> = [];
  const re = /([\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af])|([^\s\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]+)|(\s+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m[1]) out.push({ t: m[1], w: 1 });
    else if (m[2]) {
      const letters = (m[2].match(/[\p{L}\p{N}]/gu) || []).length;
      out.push({ t: m[2], w: letters ? Math.max(1, letters / 3) : 0.2 });
    } else if (m[3] && out.length) out[out.length - 1].t += ' ';
  }
  return out;
}

/** 一句话的 \kf 标签串：各段时长（厘秒）之和严格等于整句时长 */
export function karaokeLine(text: string, durSec: number): string {
  const toks = karaokeTokens(text);
  if (!toks.length) return '';
  const totalCs = Math.max(toks.length, Math.round(durSec * 100));
  const wsum = toks.reduce((n, x) => n + x.w, 0);
  let used = 0;
  return toks.map((x, i) => {
    const cs = i === toks.length - 1 ? totalCs - used : Math.max(1, Math.round((totalCs * x.w) / wsum));
    used += cs;
    return `{\\kf${Math.max(1, cs)}}${assEscape(x.t)}`;
  }).join('');
}

export interface AssOptions {
  width: number;
  height: number;
  /** 字体名（各语言一份；拿不到就 sans-serif） */
  font: string;
  safe: SafeArea;
}

/** 字幕字号（像素）：随画布短边与样式缩放 */
export function subtitleFontPx(w: number, h: number, scale: number): number {
  return Math.round(Math.min(w, h) * 0.058 * scale);
}

/**
 * 生成 ASS：
 *   - plain：普通描边字幕；
 *   - karaoke：逐字 / 逐词高亮（\kf，颜色从 color 走到 highlight）；
 *   - bilingual：两行，第二行小一号、颜色 color2。
 * 位置用 \pos 钉在样式的 (x, y)，并夹进平台安全区（不让字幕被头像栏 / 文案区盖住）。
 */
export function buildAss(cues: SubtitleCue[], style: SubtitleStyle, opts: AssOptions): string {
  const { width: W, height: H, safe } = opts;
  const size = subtitleFontPx(W, H, style.scale);
  const size2 = Math.round(size * 0.72);
  const outlinePx = Math.max(2, Math.round(size * 0.08));
  const borderStyle = style.box ? 3 : 1;
  const back = style.box ? assColor('#000000', 0x60) : assColor('#000000', 0x80);
  // karaoke：Primary = 走过的颜色（高亮），Secondary = 还没走到的颜色
  const primary = style.mode === 'karaoke' ? assColor(style.highlight) : assColor(style.color);
  const secondary = style.mode === 'karaoke' ? assColor(style.color) : assColor(style.highlight);
  const lines2 = style.mode === 'bilingual';
  const blockH = (size * 1.25 + (lines2 ? size2 * 1.25 : 0)) / H;
  const x = Math.min(1 - safe.right - 0.02, Math.max(safe.left + 0.02, style.x));
  // \an2：锚点在底边中点 → y 是这一块字幕的底边
  const yBottom = Math.min(1 - safe.bottom, Math.max(safe.top + blockH, style.y + blockH / 2));
  const px = Math.round(x * W);
  const py = Math.round(yBottom * H);
  const head = [
    '[Script Info]',
    'ScriptType: v4.00+',
    `PlayResX: ${W}`,
    `PlayResY: ${H}`,
    'WrapStyle: 2',
    'ScaledBorderAndShadow: yes',
    '',
    '[V4+ Styles]',
    'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
    `Style: Main,${opts.font},${size},${primary},${secondary},${assColor(style.outline)},${back},-1,0,0,0,100,100,0,0,${borderStyle},${outlinePx},1,2,20,20,20,1`,
    `Style: Second,${opts.font},${size2},${assColor(style.color2)},${assColor(style.color2)},${assColor(style.outline)},${back},-1,0,0,0,100,100,0,0,${borderStyle},${Math.max(2, Math.round(outlinePx * 0.8))},1,2,20,20,20,1`,
    '',
    '[Events]',
    'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text',
  ];
  const events = cues.filter((c) => c.end > c.start).map((c) => {
    const dur = c.end - c.start;
    const main = c.text ? (style.mode === 'karaoke' ? karaokeLine(c.text, dur) : assEscape(c.text)) : '';
    const second = lines2 && c.text2 ? `{\\rSecond}${assEscape(c.text2)}` : '';
    const body = [main, second].filter(Boolean).join('\\N');
    return `Dialogue: 0,${assTimecode(c.start)},${assTimecode(c.end)},Main,,0,0,0,,{\\an2\\pos(${px},${py})}${body}`;
  });
  return `${head.join('\n')}\n${events.join('\n')}\n`;
}

// ── 带时间的逐字稿段落 → 成片字幕 ──

export interface TimedSegment { start: number; end: number; text: string }

/** 「文案提取」给的段落 → 只取有真实时间的 */
export function timedSegmentsOf(tr: any): TimedSegment[] {
  const raw = tr?.raw;
  if (!raw || raw.timed !== true || !Array.isArray(raw.segments)) return [];
  return raw.segments
    .map((s: any) => ({ start: Number(s?.start), end: Number(s?.end), text: String(s?.text || '').trim() }))
    .filter((s: TimedSegment) => Number.isFinite(s.start) && Number.isFinite(s.end) && s.end > s.start && s.text);
}

/** 源文件时间的段落 → 成片时间轴上的字幕（按每镜入出点 / 倍速换算，拆成适合屏幕的短句） */
export function segmentsToCues(p: RemixProject, bySrc: Map<string, TimedSegment[]>): SubtitleCue[] {
  const { entries } = timeline(p);
  const max = maxLineWidth(p.aspect, p.subtitles.style.scale);
  const out: SubtitleCue[] = [];
  for (const e of entries) {
    const s = e.shot;
    if (s.mute || s.kind !== 'video') continue;
    const segs = bySrc.get(s.src) || [];
    for (const g of segs) {
      const a = Math.max(g.start, s.in);
      const b = Math.min(g.end, s.out);
      if (b - a < 0.25) continue;
      const ta = e.start + (a - s.in) / s.speed;
      const tb = Math.min(e.start + e.dur, e.start + (b - s.in) / s.speed);
      // 段落只截了一部分时按比例截文字，避免字幕里出现镜头外的话
      const frac = (b - a) / (g.end - g.start);
      const chars = Array.from(g.text);
      const text = frac > 0.92 ? g.text : chars.slice(Math.floor(((a - g.start) / (g.end - g.start)) * chars.length), Math.ceil(((b - g.start) / (g.end - g.start)) * chars.length)).join('');
      if (text.trim()) out.push(...cuesForSpan(text.trim(), Math.round(ta * 1000) / 1000, Math.round(tb * 1000) / 1000, max));
    }
  }
  return out.sort((x, y) => x.start - y.start);
}
