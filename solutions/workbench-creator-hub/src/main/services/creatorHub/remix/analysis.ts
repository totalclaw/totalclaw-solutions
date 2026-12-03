/**
 * 视频二创 · 分析类纯函数：静音切句、长片分章与打分校验、人物横向居中估计、B-Roll 语义匹配、原创度检查、
 * 爆款骨架 / 钩子 / 解说分镜的模型输出校验。模型给的东西一律在这里核对：编号必须真实存在、秒数必须在片长之内、
 * 分数夹到 0–100，核对不上的丢掉。
 */
import { round3, type SubtitleCue } from './model';

// ── 静音检测 → 说话段 ──

/** ffmpeg silencedetect 的 stderr → 静音区间 */
export function parseSilence(stderr: string): Array<{ start: number; end: number }> {
  const out: Array<{ start: number; end: number }> = [];
  let open: number | null = null;
  for (const line of String(stderr || '').split(/\r?\n/)) {
    const s = /silence_start[:=]\s*(-?[\d.]+)/.exec(line);
    if (s) { open = Math.max(0, Number(s[1])); continue; }
    const e = /silence_end[:=]\s*([\d.]+)/.exec(line);
    if (e && open !== null) { out.push({ start: open, end: Number(e[1]) }); open = null; }
  }
  if (open !== null) out.push({ start: open, end: Number.POSITIVE_INFINITY });
  return out;
}

/** 静音区间的补集 = 说话段；太短的丢掉，太长的按 maxLen 切开（识别模型一次别喂太长） */
export function speechSegments(silences: Array<{ start: number; end: number }>, total: number, minLen = 0.4, maxLen = 12): Array<{ start: number; end: number }> {
  const segs: Array<{ start: number; end: number }> = [];
  let t = 0;
  for (const s of silences) {
    if (s.start > t) segs.push({ start: t, end: Math.min(s.start, total) });
    t = Math.max(t, s.end);
  }
  if (t < total) segs.push({ start: t, end: total });
  const out: Array<{ start: number; end: number }> = [];
  for (const s of segs) {
    const len = s.end - s.start;
    if (len < minLen) continue;
    const n = Math.ceil(len / maxLen);
    for (let i = 0; i < n; i += 1) out.push({ start: round3(s.start + (len * i) / n), end: round3(s.start + (len * (i + 1)) / n) });
  }
  return out;
}

// ── 长片拆高光 ──

export interface Chapter {
  id: number;
  start: number;
  end: number;
  text: string;
}

/**
 * 按字幕把长片切成章节：句间停顿 ≥ pause 秒且当前章已够 minLen 就断；超过 maxLen 强制断。
 * 没有字幕的长片按固定窗口切（只能按时间，不知道内容）。
 */
export function chapterize(cues: SubtitleCue[], total: number, minLen = 20, maxLen = 75, pause = 1.2): Chapter[] {
  const out: Chapter[] = [];
  if (!cues.length) {
    const n = Math.max(1, Math.round(total / 45));
    for (let i = 0; i < n; i += 1) out.push({ id: i + 1, start: round3((total * i) / n), end: round3((total * (i + 1)) / n), text: '' });
    return out;
  }
  let curStart = cues[0].start;
  let curEnd = cues[0].start;
  let texts: string[] = [];
  const flush = () => {
    if (texts.length) out.push({ id: out.length + 1, start: round3(curStart), end: round3(curEnd), text: texts.join(' ').slice(0, 1200) });
    texts = [];
  };
  for (const c of cues) {
    const gap = c.start - curEnd;
    if (texts.length && ((gap >= pause && curEnd - curStart >= minLen) || c.end - curStart > maxLen)) {
      flush();
    }
    if (!texts.length) curStart = c.start;
    curEnd = c.end;
    texts.push(c.text);
  }
  flush();
  // 末尾太短的章并进上一章
  if (out.length > 1 && out[out.length - 1].end - out[out.length - 1].start < minLen / 2) {
    const last = out.pop() as Chapter;
    const prev = out[out.length - 1];
    prev.end = last.end;
    prev.text = `${prev.text} ${last.text}`.slice(0, 1200);
  }
  return out;
}

export interface ScoredChapter extends Chapter {
  score: number;
  title: string;
  reason: string;
}

/** 模型打分校验：id 必须是真实章节，分数夹到 0–100，标题取模型给的（空就用章节开头原文） */
export function verifyChapterScores(chapters: Chapter[], raw: unknown): ScoredChapter[] {
  const byId = new Map(chapters.map((c) => [c.id, c]));
  const items: any[] = Array.isArray((raw as any)?.chapters) ? (raw as any).chapters : Array.isArray(raw) ? (raw as any[]) : [];
  const seen = new Set<number>();
  const out: ScoredChapter[] = [];
  for (const it of items) {
    const id = Number(it?.id);
    const ch = byId.get(id);
    if (!ch || seen.has(id)) continue;
    seen.add(id);
    const score = Math.round(Math.min(100, Math.max(0, Number(it?.score) || 0)));
    const title = String(it?.title || '').trim().slice(0, 60) || ch.text.slice(0, 24);
    out.push({ ...ch, score, title, reason: String(it?.reason || '').trim().slice(0, 160) });
  }
  // 模型漏掉的章节照样列出（0 分、标「未评分」由界面显示）
  for (const ch of chapters) if (!seen.has(ch.id)) out.push({ ...ch, score: 0, title: ch.text.slice(0, 24), reason: '' });
  return out.sort((a, b) => a.start - b.start);
}

/**
 * 人物横向位置（竖屏裁切时让人物居中）：在小图上找肤色像素（YCbCr 经验范围），按列求重心。
 * 肤色像素太少（< 0.8%）认为估计不出来，返回 null（调用方居中裁切）。
 */
export function skinCenterX(data: Uint8ClampedArray | number[], width: number, height: number): number | null {
  const cols = new Array(width).fill(0);
  let n = 0;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = (y * width + x) * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
      const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
      if (cb >= 77 && cb <= 127 && cr >= 137 && cr <= 173 && r > 60 && r > b) {
        cols[x] += 1;
        n += 1;
      }
    }
  }
  if (n < width * height * 0.008) return null;
  let sum = 0;
  cols.forEach((c, x) => { sum += c * (x + 0.5); });
  return round3(sum / n / width);
}

/** 几帧的估计取中位数（单帧误判不带偏） */
export function medianOf(values: Array<number | null>): number | null {
  const v = values.filter((x): x is number => typeof x === 'number').sort((a, b) => a - b);
  if (!v.length) return null;
  const m = Math.floor(v.length / 2);
  return round3(v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2);
}

// ── B-Roll 匹配 ──

/** 分词：拉丁 / 数字按词（小写），中日韩按两字一组（单字也收） */
export function tokens(text: string): string[] {
  const t = String(text || '').toLowerCase();
  const out: string[] = [];
  for (const w of t.match(/[a-z0-9]{2,}/g) || []) out.push(w);
  for (const run of t.match(/[\u3400-\u9fff]+/g) || []) {
    const chars = Array.from(run);
    if (chars.length === 1) out.push(chars[0]);
    for (let i = 0; i + 1 < chars.length; i += 1) out.push(chars[i] + chars[i + 1]);
  }
  return out;
}

export interface BrollCandidate {
  path: string;
  /** 文件名 + 上级目录名（+ 可选的看图描述） */
  label: string;
}

/** 一镜台词对一个素材的相关度：命中词数按词频倒数加权（常见词贡献小） */
export function scoreBroll(shotText: string, cand: BrollCandidate, df: Map<string, number>, docs: number): number {
  const q = new Set(tokens(shotText));
  const d = new Set(tokens(cand.label));
  let s = 0;
  for (const t of q) if (d.has(t)) s += Math.log(1 + docs / (1 + (df.get(t) || 0)));
  return round3(s);
}

/**
 * 每镜挑一个最相关的素材（贪心，按分数高的镜先挑；同一素材不重复用），分数为 0 的不配。
 * 返回与 shotTexts 等长的数组：配上的给路径与分数。
 */
export function assignBroll(shotTexts: string[], cands: BrollCandidate[], exclude: Set<string> = new Set()): Array<{ path: string; score: number } | null> {
  const df = new Map<string, number>();
  for (const c of cands) for (const t of new Set(tokens(c.label))) df.set(t, (df.get(t) || 0) + 1);
  const pairs: Array<{ shot: number; cand: number; score: number }> = [];
  shotTexts.forEach((txt, i) => {
    cands.forEach((c, j) => {
      if (exclude.has(c.path)) return;
      const s = scoreBroll(txt, c, df, cands.length);
      if (s > 0) pairs.push({ shot: i, cand: j, score: s });
    });
  });
  pairs.sort((a, b) => b.score - a.score);
  const used = new Set<number>();
  const out: Array<{ path: string; score: number } | null> = shotTexts.map(() => null);
  for (const p of pairs) {
    if (out[p.shot] || used.has(p.cand)) continue;
    out[p.shot] = { path: cands[p.cand].path, score: p.score };
    used.add(p.cand);
  }
  return out;
}

/** 每镜的候选前 N 名（交给模型精排时只给这些，模型只能从里面选） */
export function topCandidates(shotText: string, cands: BrollCandidate[], n: number): BrollCandidate[] {
  const df = new Map<string, number>();
  for (const c of cands) for (const t of new Set(tokens(c.label))) df.set(t, (df.get(t) || 0) + 1);
  return cands
    .map((c) => ({ c, s: scoreBroll(shotText, c, df, cands.length) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, n)
    .map((x) => x.c);
}

// ── 原创度：复刻爆款只借结构，不抄原话 ──

/** 两段文字的最长公共子串长度（去空白、去标点后比较） */
export function longestCommon(a: string, b: string): number {
  const norm = (s: string) => Array.from(String(s || '').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, ''));
  const x = norm(a);
  const y = norm(b);
  if (!x.length || !y.length) return 0;
  let best = 0;
  let prev = new Array(y.length + 1).fill(0);
  for (let i = 1; i <= x.length; i += 1) {
    const cur = new Array(y.length + 1).fill(0);
    for (let j = 1; j <= y.length; j += 1) {
      if (x[i - 1] === y[j - 1]) {
        cur[j] = prev[j - 1] + 1;
        if (cur[j] > best) best = cur[j];
      }
    }
    prev = cur;
  }
  return best;
}

/** 新台词是不是照搬了参考原文（连续 ≥ limit 个字相同） */
export function copiesReference(line: string, reference: string, limit = 12): boolean {
  return longestCommon(line, reference) >= limit;
}

// ── 模型输出校验：结构骨架 / 解说分镜 / 钩子 ──

export interface SkeletonShot {
  sec: number;
  role: 'hook' | 'body' | 'cta';
  line: string;
  visual: string;
}

/** 爆款骨架：每镜秒数 1–30，总时长夹在 [5, maxTotal]，至少 2 镜；第一镜标成钩子 */
export function verifySkeleton(raw: unknown, maxTotal = 180): { hook: string; shots: SkeletonShot[] } {
  const r = (raw || {}) as any;
  const list: any[] = Array.isArray(r.shots) ? r.shots : [];
  const shots: SkeletonShot[] = [];
  let total = 0;
  for (const it of list.slice(0, 40)) {
    const sec = round3(Math.min(30, Math.max(1, Number(it?.sec) || 0)));
    if (!Number.isFinite(sec) || total + sec > maxTotal) break;
    const role = it?.role === 'hook' || it?.role === 'cta' ? it.role : 'body';
    shots.push({ sec, role, line: String(it?.line || '').trim().slice(0, 300), visual: String(it?.visual || '').trim().slice(0, 200) });
    total += sec;
  }
  if (shots.length) shots[0].role = 'hook';
  return { hook: String(r.hook || '').trim().slice(0, 200), shots: shots.length >= 2 ? shots : [] };
}

export interface NarrationShot {
  start: number;
  end: number;
  line: string;
  visual: string;
}

/** 看片写解说：每镜起止秒必须在片长内、按时间先后、不重叠；旁白字数不超过这镜时长能念完的量 */
export function verifyNarration(raw: unknown, total: number, charsPerSec: number): NarrationShot[] {
  const list: any[] = Array.isArray((raw as any)?.shots) ? (raw as any).shots : [];
  const out: NarrationShot[] = [];
  let last = 0;
  for (const it of list.slice(0, 60)) {
    let start = Number(it?.start);
    let end = Number(it?.end);
    if (!Number.isFinite(start) || !Number.isFinite(end)) continue;
    start = Math.max(start, last);
    end = Math.min(end, total);
    if (end - start < 0.8) continue;
    const budget = Math.max(4, Math.floor((end - start) * charsPerSec));
    const line = String(it?.line || '').trim();
    out.push({ start: round3(start), end: round3(end), line: Array.from(line).slice(0, budget).join(''), visual: String(it?.visual || '').trim().slice(0, 200) });
    last = end;
  }
  return out;
}

export interface HookVariant {
  hook: string;
  title: string;
  /** 开头用第几镜的画面（0 起，必须存在） */
  shot: number;
  sec: number;
}

/** 多钩子：每个钩子要有台词，画面镜号必须存在，开头时长 1.5–3 秒；去掉台词重复的 */
export function verifyHooks(raw: unknown, shotCount: number, max = 5): HookVariant[] {
  const list: any[] = Array.isArray((raw as any)?.hooks) ? (raw as any).hooks : [];
  const out: HookVariant[] = [];
  const seen = new Set<string>();
  for (const it of list) {
    const hook = String(it?.hook || '').trim().slice(0, 120);
    const key = hook.replace(/\s+/g, '');
    if (!hook || seen.has(key)) continue;
    const shot = Math.floor(Number(it?.shot));
    seen.add(key);
    out.push({
      hook,
      title: String(it?.title || '').trim().slice(0, 40) || hook.slice(0, 16),
      shot: Number.isFinite(shot) && shot >= 0 && shot < shotCount ? shot : 0,
      sec: round3(Math.min(3, Math.max(1.5, Number(it?.sec) || 3))),
    });
    if (out.length >= max) break;
  }
  return out;
}

/** 文字里出现、但原文里没有的阿拉伯数字（模型编出来的数字要拦下） */
export function unsupportedNumbers(text: string, source: string): string[] {
  const norm = (s: string) => s.replace(/(\d)[,\uff0c](?=\d{3})/g, '$1');
  const src = norm(source);
  const nums = norm(text).match(/\d+(?:\.\d+)?/g) || [];
  return [...new Set(nums)].filter((n) => !src.includes(n));
}
