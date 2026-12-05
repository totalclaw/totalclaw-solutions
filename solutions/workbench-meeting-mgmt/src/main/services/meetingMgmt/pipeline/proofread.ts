/**
 * 会议转写后处理与智能校对（三层协同，离线可用 + 有大模型时进一步纠偏）：
 *   1. 确定性清理（stripAsrArtifacts）：去泄漏标签（<sil>/<unk>/<|...|>）、压极端复读/口吃、
 *      删中文发言里 FireRedASR2 偶发的连续全大写英文幻听（保留 AI/OK/KPI/MES 等正常缩写）。
 *   2. 离线标点迁移 + 中文口语数字规整（transferPunctuation / normalizeSpokenNumbersZh）：
 *      把同片并行跑出的 SenseVoice 标点通过字符对齐迁到更准的 FireRedASR2 文字上，并把
 *      「百分之八点九八」「千分之零点五」「三个百分点」「五点钟」规整为「8.98%」「0.5‰」「3个百分点」「5点钟」。
 *   3. 上下文大模型校对与双模型融合（proofreadSegments）：结合会议标题、项目、参会人、部门、
 *      前文语境与 SenseVoice 辅助转写，修正同音/方言/术语错字并完善断句标点；逐段硬护栏校验
 *      （长度上下限、数字回核、内容锚定、防元说明泄漏），单段不过护栏自动回落，首批模型不可用即快退。
 */
import type { MmSegment } from '../../../../shared/meetingMgmt/types';
import { CN_DIGIT } from './matchWords';
import { proofreadPrompt } from './prompts';
import { cnToInt, fmtClock, parseLlmJson, truncate } from './util';
import type { MmLlm } from './types';

const SPECIAL_TOKEN_RE = /<\|[^|]*\|>|<(?:sil|unk|sos|eos|blank|pad|noise)>/gi;
const PHRASE_LOOP_RE = /(.{2,12}?)\1{2,}/g;
const HAS_WORD_CHAR_RE = /[\u3400-\u9fffA-Za-z]/;
const CJK_STUTTER_RE = /([\u4e00-\u9fff])\1{3,}/g;
const CJK_CHAR_RE = /[\u3400-\u9fff]/g;
const ALLCAPS_RUN_RE = /(?:^|(?<=[\s\u3400-\u9fff，。？！、；：]))([A-Z][A-Z']*(?:[\s,.-]+[A-Z][A-Z']*){2,})(?=$|[\s\u3400-\u9fff，。？！、；：])/g;
const HALF_TO_FULL: Record<string, string> = { ',': '，', '?': '？', '!': '！', ':': '：', ';': '；' };
const PUNCT_CHAR_RE = /^[，。？！；：、,.?!;:]$/;
const ZH_PUNCT_RE = /[，。？！；：、]/g;
const SINGLE_CHAR_OK_PUNCT = new Set(['好', '对', '嗯', '啊', '哦', '行', '是', '唉', '诶']);
const BARE_CN_DIGITS_RE = /^[零〇一二两三四五六七八九]+$/;
const TIME_CUE_BEFORE_RE = /(?:上午|下午|晚上|早上|清晨|凌晨|中午|傍晚|今早|今晚|明早|明晚|大概|大约|约|到|从|至|于|在|是)$/;

function toFullWidthPunct(text: string): string {
  return text.replace(/([\u3400-\u9fff\uff00-\uffef])\s*([,?!:;])\s*|([,?!:;])\s*(?=[\u3400-\u9fff])/g,
    (_m, before: string | undefined, p1: string | undefined, p2: string | undefined) => (before ? before + HALF_TO_FULL[p1!] : HALF_TO_FULL[p2!]));
}

function isAllCapsHallucination(run: string): boolean {
  const letters = (run.match(/[A-Z]/g) || []).length;
  if (letters < 10) return false;
  const words = run.trim().split(/[\s,.'-]+/).filter(Boolean);
  if (words.length >= 4) return true;
  if (words.length >= 3 && (run.includes("'") || words.some(w => w.length >= 4))) return true;
  return false;
}

/** 清理 ASR 泄漏标签、极端复读口吃及中文发言中的连续全大写英文幻听（不破坏纯数字串和省略号） */
export function stripAsrArtifacts(text: string, lang?: string | null): string {
  let t = String(text || '').replace(SPECIAL_TOKEN_RE, ' ');
  t = t.replace(PHRASE_LOOP_RE, (m, g1: string) => (HAS_WORD_CHAR_RE.test(g1) ? g1 : m))
    .replace(CJK_STUTTER_RE, '$1');
  const isZh = !lang || lang.startsWith('zh') || lang === 'yue';
  const cjk = (t.match(CJK_CHAR_RE) || []).length;
  if (isZh && cjk >= 4) {
    t = t.replace(ALLCAPS_RUN_RE, (m) => (isAllCapsHallucination(m) ? ' ' : m));
  }
  t = t.replace(/(?<=[\u3400-\u9fff\u3000-\u303f\uff00-\uffef])\s+(?=[\u3400-\u9fff\u3000-\u303f\uff00-\uffef])/g, '');
  return t.replace(/\s+/g, ' ').trim();
}

/** 「八点九八」「六十五」「零点五」「十七」→ 阿拉伯数字字符串；拒收「两三」「三五」这类约数连写 */
export function parseCnDecimal(raw: string): string | null {
  const s = (raw || '').trim();
  if (!s) return null;
  const parts = s.split('点');
  if (parts.length > 2) return null;
  const intPart = parts[0]!;
  if (!intPart) return null;
  // 多位纯中文数字不含量级字（「两三」「三五」「一两」）在口语比例/钟点里是约数区间，不是「23/35/12」
  if (intPart.length > 1 && BARE_CN_DIGITS_RE.test(intPart)) return null;
  // 带量级字的约数（「七八十」「二三十」「三四百」）：正经数字里两个非零数字不会挨着，挨着就是「七十到八十」，不换
  if (/[一二两三四五六七八九]{2}/.test(intPart)) return null;
  // 口语省位：「一百二」= 120、「一千五」= 1500、「三万六」= 36000（102 会说成「一百零二」）
  const short = /^(.*)([百千万])([一二三四五六七八九])$/.exec(intPart);
  if (short && parts.length === 1) {
    const head = cnToInt(short[1]! + short[2]!);
    const unit = short[2] === '百' ? 100 : short[2] === '千' ? 1000 : 10000;
    if (head === null || !Number.isFinite(head)) return null;
    return String(head + CN_DIGIT[short[3]!]! * (unit / 10));
  }
  const intVal = cnToInt(intPart);
  if (intVal === null || !Number.isFinite(intVal)) return null;
  if (parts.length === 1) return String(intVal);
  const fracRaw = parts[1]!;
  if (!fracRaw || !/^[零〇一二三四五六七八九]+$/.test(fracRaw)) return null;
  const frac = Array.from(fracRaw, c => String(CN_DIGIT[c]!)).join('');
  return `${intVal}.${frac}`;
}

const CN_NUM_CHARS = '(?:(?![百千万]分之)[零〇一二两三四五六七八九十百千万点])+';
/**
 * 「一」后面跟这些字时是一个词（一定 / 一般 / 一共 / 一直 / 一起 / 一样 / 一些 / 一下 / 一旦 / 一边 / 一方面 / 一致 / 一律 / 一切 /
 * 一向 / 一再 / 一同 / 一时 / 一开始 / 一来 / 一个 / 一种 / 一次），不是数字的个位：「百分之九十一定要保持」是 90%，不是 91%。
 */
const ONE_WORD_NEXT = new Set('定般共直起样些下旦边方致律切向再同时开来个种次');

/**
 * 「百分之 / 千分之 / 万分之」后面那串数字字，可能把下一个词的第一个字也吞了进来：
 *   - 末尾的「两」：个位从不说「两」（没有「五十两」= 52），它属于后面的词（「百分之五十两个月」）；
 *   - 末尾的「一」后面紧跟「定 / 般 / 共…」：是「一定 / 一般 / 一共」。
 * 返回真正的数字部分和要还给后文的字；不用还时 give 是空串。
 */
function splitGreedyNumber(num: string, next: string): { num: string; give: string } {
  if (num.length < 2) return { num, give: '' };
  const last = num[num.length - 1]!;
  const head = num.slice(0, -1);
  if (head.endsWith('点')) return { num, give: '' };
  if (last === '两') return { num: head, give: last };
  if (last === '一' && next && ONE_WORD_NEXT.has(next)) return { num: head, give: last };
  return { num, give: '' };
}
const CLOCK_BLOCK_PREV = '[^\\d零〇一二两三四五六七八九十百千万第有没差这那哪某重网试特优缺亮难痛观要几多少]';

/**
 * 确定性中文口语数字规整（保守，只换完全无歧义的比例/百分点/整点半点，绝不误改「百分百」「一点点」「万一」「网点」「两三个百分点」「第一点十分重要」）。
 */
export function normalizeSpokenNumbersZh(text: string): string {
  if (!text) return text;
  let t = text;
  const ratio = (prefix: string, render: (v: string) => string): void => {
    t = t.replace(new RegExp(`${prefix}(${CN_NUM_CHARS})`, 'g'), (m, raw: string, offset: number, full: string) => {
      const { num, give } = splitGreedyNumber(raw, full[offset + m.length] ?? '');
      const v = parseCnDecimal(num);
      return v !== null ? `${render(v)}${give}` : m;
    });
  };
  ratio('百分之', (v) => `${v}%`);
  ratio('千分之', (v) => `${v}‰`);
  ratio('万分之', (v) => `万分之${v}`);
  t = t.replace(/([零〇一二两三四五六七八九十百]+(?:点[零〇一二三四五六七八九]+)?)个百分点/g, (m, num: string) => {
    const v = parseCnDecimal(num);
    return v !== null ? `${v}个百分点` : m;
  });
  t = t.replace(
    new RegExp(`(^|${CLOCK_BLOCK_PREV})([零一二两三四五六七八九十]{1,3})点(钟|半(?!小时|钟头)|(?:零?[一二三四五六七八九]|[一二三四五]?十[一二三四五六七八九]?)分(?!钟))`, 'g'),
    (m, prev: string, hourRaw: string, tail: string, offset: number, full: string) => {
      // 拒收「一两点钟」「两三点钟」约数区间
      if (hourRaw.length > 1 && BARE_CN_DIGITS_RE.test(hourRaw)) return m;
      const h = cnToInt(hourRaw);
      if (h === null || h < 0 || h > 24) return m;
      if (tail === '钟' || tail === '半') return `${prev}${h}点${tail}`;
      // 「十分」极常作副词（「两点十分明显」），仅在前面有明确时间引导词（「晚上十点十分」）时才换算
      if (tail === '十分') {
        const beforeHour = full.slice(Math.max(0, offset - 3), offset + prev.length);
        if (!TIME_CUE_BEFORE_RE.test(beforeHour)) return m;
      }
      const minRaw = tail.slice(0, -1);
      if (minRaw.length > 1 && !minRaw.startsWith('零') && BARE_CN_DIGITS_RE.test(minRaw)) return m;
      const leadZero = minRaw.startsWith('零') && minRaw.length === 2;
      const min = cnToInt(leadZero ? minRaw.slice(1) : minRaw);
      if (min === null || min < 0 || min > 59) return m;
      return `${prev}${h}点${leadZero ? `0${min}` : min}分`;
    },
  );
  return t;
}

function isContentChar(ch: string): boolean {
  return /[\u3400-\u9fffA-Za-z0-9%‰]/.test(ch);
}

/** 忽略数字内部的标点（8.9 / 10:30 / 1,000） */
function isNumericInnerPunct(s: string, idx: number): boolean {
  const ch = s[idx]!;
  if (ch !== '.' && ch !== ':' && ch !== ',') return false;
  return /\d/.test(s[idx - 1] || '') && /\d/.test(s[idx + 1] || '');
}

function normalizePunctMark(p: string, hasZh: boolean): string {
  if (!hasZh) return p;
  if (p === '.') return '。';
  return HALF_TO_FULL[p] || p;
}

/**
 * 离线标点迁移：主转写（FireRedASR2，字准但无标点）与辅助转写（SenseVoice，带标点）做字符对齐，
 * 把辅助转写的句中/句末标点迁到主转写对应位置；主转写已有标点或两者差异过大时原样返回。
 */
export function transferPunctuation(primary: string, secondary: string): string {
  const p = (primary || '').trim();
  const s = (secondary || '').trim();
  if (!p || !s) return p;
  const pCjk = (p.match(CJK_CHAR_RE) || []).length;
  const pPunct = (p.match(ZH_PUNCT_RE) || []).length;
  const punctEnough = pCjk < 30 ? 1 : Math.max(2, Math.floor(pCjk / 25));
  if (pCjk < 6 || pPunct >= punctEnough) return p;
  if (!/[，。？！；：、,.?!;:]/.test(s)) return p;

  const pChars: string[] = [];
  const pPos: number[] = [];
  for (let i = 0; i < p.length; i++) {
    if (isContentChar(p[i]!)) { pChars.push(p[i]!.toLowerCase()); pPos.push(i); }
  }
  const sChars: string[] = [];
  const sPunctAfter: string[] = [];
  for (let j = 0; j < s.length; j++) {
    const ch = s[j]!;
    if (isContentChar(ch)) {
      sChars.push(ch.toLowerCase());
      sPunctAfter.push('');
    } else if (PUNCT_CHAR_RE.test(ch) && !isNumericInnerPunct(s, j) && sPunctAfter.length > 0 && !sPunctAfter[sPunctAfter.length - 1]) {
      sPunctAfter[sPunctAfter.length - 1] = normalizePunctMark(ch, pCjk >= 4);
    }
  }
  const m = pChars.length;
  const n = sChars.length;
  if (m < 4 || n < 4 || !sPunctAfter.some(Boolean)) return p;

  // LCS 字符对齐（长度 ≤ 500 走全表，超长走带宽限制避免大内存）
  const matches: Array<[number, number]> = [];
  if (m * n <= 250_000) {
    const cols = n + 1;
    const dp = new Uint16Array((m + 1) * cols);
    for (let i = 1; i <= m; i++) {
      const row = i * cols;
      const prev = (i - 1) * cols;
      const ci = pChars[i - 1]!;
      for (let j = 1; j <= n; j++) {
        if (ci === sChars[j - 1]) dp[row + j] = dp[prev + j - 1]! + 1;
        else dp[row + j] = dp[prev + j]! >= dp[row + j - 1]! ? dp[prev + j]! : dp[row + j - 1]!;
      }
    }
    let i = m;
    let j = n;
    while (i > 0 && j > 0) {
      if (pChars[i - 1] === sChars[j - 1]) {
        matches.push([i - 1, j - 1]);
        i--; j--;
      } else if (dp[(i - 1) * cols + j]! >= dp[i * cols + (j - 1)]!) i--;
      else j--;
    }
    matches.reverse();
  } else {
    // 贪心局部锚点（仅极长单段走此分支：近距 ≤ 8 允许单字匹配，远距须连续两字匹配防单字「的」跳飞）
    let jCur = 0;
    for (let i = 0; i < m && jCur < n; i++) {
      const hi = Math.min(n, jCur + 32);
      for (let j = jCur; j < hi; j++) {
        if (pChars[i] !== sChars[j]) continue;
        if (j - jCur > 8 && !(i + 1 < m && j + 1 < n && pChars[i + 1] === sChars[j + 1])) continue;
        matches.push([i, j]);
        jCur = j + 1;
        break;
      }
    }
  }

  if (matches.length < Math.max(3, Math.floor(Math.min(m, n) * 0.25))) return p;

  const sToP = new Map<number, number>(matches.map(([pi, sj]) => [sj, pi]));
  const insertAfter = new Map<number, string>();
  let mi = 0;
  let lastPunctPi = -10;
  // 句末（sj === n - 1）留给末尾补齐，绝不内插到倒数 1~2 个字里造成「百。分比。」
  for (let sj = 0; sj < n - 1; sj++) {
    const mark = sPunctAfter[sj];
    if (!mark) continue;
    while (mi < matches.length && matches[mi]![1] < sj) mi++;
    let pi = sToP.get(sj);
    if (pi === undefined) {
      const prev = mi > 0 ? matches[mi - 1]! : null;
      const next = mi < matches.length ? matches[mi]! : null;
      if (prev && next && next[0] > prev[0] && next[1] > prev[1] && next[0] - prev[0] <= 8 && next[1] - prev[1] <= 8) {
        const est = prev[0] + Math.round(((sj - prev[1]) * (next[0] - prev[0])) / (next[1] - prev[1]));
        pi = Math.max(prev[0], Math.min(next[0] - 1, est));
      } else if (prev && !next && sj - prev[1] <= 4) {
        pi = Math.min(m - 1, prev[0] + (sj - prev[1]));
      }
    }
    if (pi === undefined) continue;
    if (pi === 0 && !SINGLE_CHAR_OK_PUNCT.has(pChars[0]!)) continue;
    // 距句尾不足 2 个内容字或距上一标点不足 2 个字：避免词中硬插标点（如「比。比。」「放。学。」）
    if (pi >= m - 2 || pi - lastPunctPi < 2) continue;
    // 不在英文单词 / 连续数字中间插标点；遇百分号 / 闭括号滑到其后；紧邻已有标点不重复插
    let pos = pPos[pi]!;
    if (pos + 1 < p.length && /[A-Za-z0-9]/.test(p[pos]!) && /[A-Za-z0-9]/.test(p[pos + 1]!)) continue;
    while (pos + 1 < p.length && /[%‰）)\]》」”’]/.test(p[pos + 1]!)) pos++;
    if (pos > 0 && PUNCT_CHAR_RE.test(p[pos - 1]!)) continue;
    if (pos + 1 < p.length && PUNCT_CHAR_RE.test(p[pos + 1]!)) continue;
    if (!insertAfter.has(pos)) {
      insertAfter.set(pos, mark);
      lastPunctPi = pi;
    }
  }
  // 句末标点补齐（总是落在最后一个有效字符及其紧邻百分号/闭括号之后）
  const endMark = sPunctAfter[n - 1];
  if (endMark && /[。？！]/.test(endMark) && !/[，。？！；：、,.?!;:]$/.test(p)) {
    let endPos = pPos[m - 1]!;
    while (endPos + 1 < p.length && /[%‰）)\]》」”’]/.test(p[endPos + 1]!)) endPos++;
    insertAfter.set(endPos, endMark);
  }
  if (!insertAfter.size) return p;

  let out = '';
  for (let idx = 0; idx < p.length; idx++) {
    out += p[idx]!;
    const mark = insertAfter.get(idx);
    if (mark) out += mark;
  }
  return toFullWidthPunct(out).replace(/([，。？！；：、])\s+/g, '$1').trim();
}

// ─── 大模型上下文校对与双模型融合 ─────────────────────────────────────────────

export interface ProofreadInput {
  segments: MmSegment[];
  /** 与 segments 同序的辅助转写（如 SenseVoice 并行结果） */
  altTexts?: Array<string | undefined>;
  speakerNames: Record<string, string>;
  meetingTitle?: string;
  projectName?: string;
  attendeeNames?: string[];
  deptNames?: string[];
  /** 组织术语表（热词），见 parseGlossary */
  glossary?: string[];
  lang?: string | null;
  llm: MmLlm;
  signal?: AbortSignal;
  onProgress?: (done: number, total: number) => void;
  timeoutMs?: number;
}

export interface ProofreadResult {
  segments: MmSegment[];
  corrected: number;
  rejected: number;
  /** 有句子因数字对不上换回原文、其余句子的纠正照收的段数（也计入 corrected） */
  repaired: number;
  llmAvailable: boolean;
}

const MAX_BATCH_SEGS = 25;
const MAX_BATCH_CHARS = 2800;
const META_LEAK_RE = /^(?:校对后|修正后|校对结果|原文|注[:：]|说明[:：]|以下为)/;

function plainContent(s: string): string {
  return (s || '').toLowerCase().replace(/[\s\p{P}\p{S}]/gu, '');
}

/** 提取文本里的全部数字（阿拉伯数字 + 中文数字/小数/万千系数/钟点拆分），供校对数字回核使用 */
export function extractNumericTokens(text: string): Set<string> {
  const out = new Set<string>();
  const addNum = (v: number | null) => {
    if (v !== null && Number.isFinite(v)) out.add(String(Math.round(v * 1000) / 1000));
  };
  const s = text || '';
  for (const m of s.matchAll(/\d+(?:\.\d+)?/g)) addNum(Number(m[0]));
  for (const m of s.matchAll(/[零〇一二两三四五六七八九十百千万]+(?:点[零〇一二三四五六七八九]+(?![十百千万]))?/g)) {
    const raw = m[0];
    const parsed = parseCnDecimal(raw);
    if (parsed !== null) addNum(Number(parsed));
    if (raw.includes('点')) {
      // 钟点如「十点零五分」→ 同时允许 10 和 5（方便写「10:05」）
      const [lh, rh] = raw.split('点');
      if (lh) addNum(cnToInt(lh));
      if (rh) addNum(cnToInt(rh.replace(/^零+/, '') || '零'));
    } else {
      addNum(cnToInt(raw));
    }
    // 「二十五万」「两千」保留单位前的系数，允许校对写成「25万」「2千」
    const unitM = /^([零〇一二两三四五六七八九十百]+(?:点[零〇一二三四五六七八九]+)?)([万千百])$/.exec(raw);
    if (unitM) {
      const coeff = parseCnDecimal(unitM[1]!);
      if (coeff !== null) addNum(Number(coeff));
    }
    // 口语省位写法：「一百五」= 150、「一千五」= 1500、「两万五」= 25000
    const shortM = /^([一二两三四五六七八九十]+)([百千万])([一二两三四五六七八九])$/.exec(raw);
    if (shortM) {
      const head = cnToInt(shortM[1]!);
      const unit = shortM[2] === '百' ? 100 : shortM[2] === '千' ? 1000 : 10000;
      const tail = CN_DIGIT[shortM[3]!];
      if (head !== null && tail !== undefined) addNum(head * unit + tail * (unit / 10));
    }
    // 也把逐字出现的单个中文数字（如「三」「五」）加入，避免「第三点 → 第3点」误拒。
    // 只对纯数字字的写法（「三」「二三」「一二三」）这么做：「十五」「三百」里的「五」「三」不是单独的数，
    // 都加进来的话「十五号」被改成「5号」、「三百台」被写成「3台」也算有出处
    if (BARE_CN_DIGITS_RE.test(raw)) {
      for (const ch of raw) {
        if (ch in CN_DIGIT) out.add(String(CN_DIGIT[ch]!));
      }
    }
  }
  return out;
}

function charOverlapRecall(a: string, b: string): number {
  if (!a || !b) return 0;
  const setB = new Set(b);
  let hit = 0;
  for (const ch of a) if (setB.has(ch)) hit++;
  return hit / a.length;
}

const numKey = (raw: string): string | null => {
  const n = Number(raw);
  return Number.isFinite(n) ? String(Math.round(n * 1000) / 1000) : null;
};

/** 文本里带单位的数（%、‰、万分之、个百分点；「千分之8.9」与「8.9‰」算同一单位），中文数字先规整 */
function unitNumbers(text: string): Array<{ v: string; unit: string }> {
  const t = normalizeSpokenNumbersZh(text || '');
  const out: Array<{ v: string; unit: string }> = [];
  const add = (raw: string, unit: string) => { const v = numKey(raw); if (v !== null) out.push({ v, unit }); };
  for (const m of t.matchAll(/百分之\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*%/g)) add(m[1] ?? m[2]!, '%');
  for (const m of t.matchAll(/千分之\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*‰/g)) add(m[1] ?? m[2]!, '‰');
  for (const m of t.matchAll(/万分之\s*(\d+(?:\.\d+)?)/g)) add(m[1]!, '万分之');
  for (const m of t.matchAll(/(\d+(?:\.\d+)?)\s*个百分点/g)) add(m[1]!, '百分点');
  return out;
}

/**
 * 数字回核：
 *   - 候选里每个阿拉伯数字都必须能在原文或辅助转写里找到对应数值；
 *   - 原文里没有、从辅助转写借来的带单位的数，辅助转写里要有同样的单位（2026-12-04 实测：辅助转写「万分之3，13」是乱码，
 *     模型把原文「万分之33」改成「万分之13」，只看数值就放过去了；而「千分之8.9」把原文「8.98%」改成「8.9‰」是对的，钉钉也是 8.9‰）。
 */
function numbersBacked(orig: string, cand: string, alt?: string): boolean {
  const candNums = cand.match(/\d+(?:\.\d+)?/g) || [];
  if (!candNums.length) return true;
  const allowed = extractNumericTokens(`${orig} ${alt || ''}`);
  for (const raw of candNums) {
    const key = numKey(raw);
    if (key !== null && !allowed.has(key)) return false;
  }
  const inOrig = extractNumericTokens(orig);
  const altUnits = new Set(unitNumbers(alt || '').map(x => `${x.v}|${x.unit}`));
  for (const x of unitNumbers(cand)) {
    if (inOrig.has(x.v)) continue;
    if (!altUnits.has(`${x.v}|${x.unit}`)) return false;
  }
  return true;
}

/** 对齐用的「纯内容」：去空白和标点，保留数字、小数点、%、‰（数字连同单位落在同一段里） */
const ALIGN_DROP_RE = /[\s，。？！；：、,?!;:“”"'‘’（）()《》〈〉【】\[\]…—\-~·]/;
function alignChars(text: string): { chars: string[]; pos: number[] } {
  const chars: string[] = [];
  const pos: number[] = [];
  Array.from(text).reduce((at, ch) => {
    if (!ALIGN_DROP_RE.test(ch)) { chars.push(ch); pos.push(at); }
    return at + ch.length;
  }, 0);
  return { chars, pos };
}

/**
 * 一句话里的数字逐句核对（按位置）：候选这一句对齐回原文对应的那一截（origPart），
 *   - 带单位的数和原文那一截一样 → 照收；
 *   - 原文那一截里同一单位的数被删掉、又出现了一个新数（万分之33 → 万分之3）→ 两个引擎各说各的，信主引擎，不收；
 *   - 原文那一截里没有这个单位的数（原文「8.98%」，辅助转写「千分之8.9」，候选「8.9‰」）→ 辅助转写里要有同样的数和单位才收。
 * 2026-12-04 实测：只看「这个数在原文任何位置出现过」时，原文别处有「3个百分点」，「万分之33」被改成「万分之3」照样放过。
 */
function sentenceNumbersOk(origPart: string, sent: string, orig: string, alt?: string): boolean {
  if (!numbersBacked(orig, sent, alt)) return false;
  // 不带单位的数（日期、数量）也按位置核对：这一句里的数要在原文对应的那一截或辅助转写里。
  // 只看「原文任何位置出现过」时，「十二月十五号」被改成「12月5号」、原文别处正好有个「五个人」就放过去了
  if (origPart && !numbersBacked(origPart, sent, alt)) return false;
  const keyOf = (x: { v: string; unit: string }) => `${x.v}|${x.unit}`;
  const part = unitNumbers(origPart);
  const have = new Set(part.map(keyOf));
  const candNums = unitNumbers(sent);
  const candKeys = new Set(candNums.map(keyOf));
  const droppedUnits = new Set(part.filter(x => !candKeys.has(keyOf(x))).map(x => x.unit));
  const altKeys = new Set(unitNumbers(alt || '').map(keyOf));
  for (const x of candNums) {
    if (have.has(keyOf(x))) continue;
    if (droppedUnits.has(x.unit)) return false;
    if (!altKeys.has(keyOf(x))) return false;
  }
  return true;
}

/**
 * 逐句核对数字，把数字对不上的句子换回原文对应的那一截，其它句子的纠错照留
 * （原来只能整段收或整段退：一段两分钟的独白里只要一个数被补错，漏扫率、签收这些纠正全丢；反过来整段收时，错数也一起进了纪要）。
 * 候选按句（。！？；）切开，按字对齐（编辑距离）回原文。
 * 返回 { text, reverted, kept }；kept = 0 表示一句都留不下（按整段退回处理）；对齐不了（太长）返回 null。
 */
export function revertUnbackedSentences(orig: string, candidate: string, alt?: string, lang?: string | null): { text: string; reverted: number; kept: number } | null {
  const cand = toFullWidthPunct(stripAsrArtifacts(candidate || '', lang));
  if (!cand || !orig) return null;
  const a = alignChars(cand);
  const b = alignChars(orig);
  const n = a.chars.length;
  const m = b.chars.length;
  if (!n || !m || n * m > 4_000_000) return null;
  // 编辑距离对齐，回溯出「候选第 i 个字之前，原文已经用掉几个字」
  const w = m + 1;
  const dp = new Uint32Array((n + 1) * w);
  for (let i = 0; i <= n; i++) dp[i * w] = i;
  for (let j = 0; j <= m; j++) dp[j] = j;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const sub = dp[(i - 1) * w + j - 1]! + (a.chars[i - 1] === b.chars[j - 1] ? 0 : 1);
      dp[i * w + j] = Math.min(sub, dp[(i - 1) * w + j]! + 1, dp[i * w + j - 1]! + 1);
    }
  }
  const used = new Int32Array(n + 1);
  let i = n;
  let j = m;
  used[n] = m;
  while (i > 0) {
    if (j > 0 && dp[i * w + j] === dp[(i - 1) * w + j - 1]! + (a.chars[i - 1] === b.chars[j - 1] ? 0 : 1)) { i--; j--; }
    else if (dp[i * w + j] === dp[(i - 1) * w + j]! + 1) { i--; }
    else { j--; continue; }
    used[i] = j;
  }
  used[0] = 0; // 原文开头被模型删掉的字归第一句（回退第一句时一并找回）
  // 候选切句（标点跟着前一句）
  const pieces: Array<{ text: string; from: number; to: number }> = [];
  let start = 0;
  for (const mm of cand.matchAll(/[。！？；!?;]+/g)) {
    const end = mm.index! + mm[0].length;
    pieces.push({ text: cand.slice(start, end), from: 0, to: 0 });
    start = end;
  }
  if (start < cand.length) pieces.push({ text: cand.slice(start), from: 0, to: 0 });
  // 每句在候选「纯内容」里的起止 → 原文里的起止
  let k = 0;
  for (const p of pieces) {
    const before = k;
    k += alignChars(p.text).chars.length;
    p.from = used[before]!;
    p.to = used[k]!;
  }
  let reverted = 0;
  let kept = 0;
  const out = pieces.map((p) => {
    const origPart = p.to > p.from ? orig.slice(b.pos[p.from]!, p.to < m ? b.pos[p.to]! : orig.length).trim() : '';
    if (sentenceNumbersOk(origPart, p.text, orig, alt)) { kept++; return p.text; }
    reverted++;
    if (!origPart) return '';
    const endMark = /[。！？；!?;]+$/.exec(p.text)?.[0] || '';
    return /[，。？！；：、,.?!;:]$/.test(origPart) ? origPart : origPart + endMark;
  });
  return { text: reverted ? out.join('').trim() : cand, reverted, kept };
}

/** 组织术语表（热词）：每行 / 逗号 / 顿号 / 分号分隔；去空、去重、每条最长 30 字、最多 300 条 */
export function parseGlossary(raw: string | string[] | undefined | null): string[] {
  const list = Array.isArray(raw) ? raw : String(raw || '').split(/[\n\r,，、;；]+/);
  const out: string[] = [];
  for (const x of list) {
    const t = String(x || '').trim().replace(/\s+/g, ' ');
    if (!t || t.length > 30 || out.includes(t)) continue;
    out.push(t);
    if (out.length >= 300) break;
  }
  return out;
}

/** 校对后的文字按顺序和原文（或辅助转写）至少这么像（最长公共子序列 / 校对后的字数），见 acceptProofreadText */
const PROOFREAD_MIN_SEQ_SIM = 0.5;

/** 最长公共子序列占 a 的比例；太长（算不动）返回 null = 不判 */
function lcsRatio(a: string, b: string): number | null {
  const x = Array.from(a);
  const y = Array.from(b);
  if (!x.length || !y.length) return 0;
  if (x.length * y.length > 4_000_000) return null;
  let prev = new Uint32Array(y.length + 1);
  let cur = new Uint32Array(y.length + 1);
  for (let i = 1; i <= x.length; i++) {
    for (let j = 1; j <= y.length; j++) cur[j] = x[i - 1] === y[j - 1] ? prev[j - 1]! + 1 : Math.max(prev[j]!, cur[j - 1]!);
    [prev, cur] = [cur, prev];
    cur.fill(0);
  }
  return prev[y.length]! / x.length;
}

/** 逐段硬护栏：拒绝空串、元说明泄漏、摘要缩水、凭空扩写、编造数字、串段错位 */
export function acceptProofreadText(orig: string, candidate: string, alt?: string, lang?: string | null): string | null {
  const cleanCand = toFullWidthPunct(stripAsrArtifacts(candidate || '', lang));
  if (!cleanCand) return null;
  if (META_LEAK_RE.test(cleanCand) && !META_LEAK_RE.test(orig)) return null;

  const pOrig = plainContent(orig);
  const pCand = plainContent(cleanCand);
  const pAlt = plainContent(alt || '');
  if (!pCand) return null;

  const refMin = pAlt.length >= 4 ? Math.min(pOrig.length, pAlt.length) : pOrig.length;
  const refMax = pAlt.length >= 4 ? Math.max(pOrig.length, pAlt.length) : pOrig.length;
  if (pCand.length < Math.floor(refMin * 0.55) - 4) return null;
  if (pCand.length > Math.ceil(refMax * 1.35) + 8) return null;

  if (!numbersBacked(orig, cleanCand, alt)) return null;

  // 防段号错位：长段至少与原文或辅助转写有 20% 字符重合
  if (pOrig.length >= 12) {
    const ovOrig = charOverlapRecall(pCand, pOrig);
    const ovAlt = pAlt.length >= 6 ? charOverlapRecall(pCand, pAlt) : 0;
    if (Math.max(ovOrig, ovAlt) < 0.2) return null;
    // 上面只比「用了哪些字」，中文里「的 / 是 / 我们」哪段都有，别的段的文字也能过。再按顺序比一次：
    // 校对后的文字至少一半能按原来的先后顺序在原文（或辅助转写）里找到，找不到的是模型把别的段的内容填到了这一段
    const seqOrig = lcsRatio(pCand, pOrig);
    const seqAlt = pAlt.length >= 6 ? lcsRatio(pCand, pAlt) : 0;
    if (seqOrig !== null && Math.max(seqOrig, seqAlt ?? 0) < PROOFREAD_MIN_SEQ_SIM) return null;
  }
  return cleanCand;
}

function makeProofreadBatches(segments: MmSegment[]): number[][] {
  const batches: number[][] = [];
  let cur: number[] = [];
  let chars = 0;
  for (let i = 0; i < segments.length; i++) {
    const len = segments[i]!.text.length;
    if (cur.length && (cur.length >= MAX_BATCH_SEGS || chars + len > MAX_BATCH_CHARS)) {
      batches.push(cur);
      cur = [];
      chars = 0;
    }
    cur.push(i);
    chars += len;
  }
  if (cur.length) batches.push(cur);
  return batches;
}

/**
 * 用当前已配置大模型对转写段落做上下文校对与标点恢复。
 * 首批返回 null（模型不可用 / 离线）时立刻快退；单批失败或单段未过护栏只回落对应段落，不中断流水线。
 */
export async function proofreadSegments(input: ProofreadInput): Promise<ProofreadResult> {
  const { segments } = input;
  if (!segments.length) return { segments, corrected: 0, rejected: 0, repaired: 0, llmAvailable: true };

  const out = segments.map(s => ({ ...s }));
  const batches = makeProofreadBatches(out);
  const attendees = (input.attendeeNames || []).filter(Boolean).slice(0, 40).join('、');
  const depts = (input.deptNames || []).filter(Boolean).slice(0, 30).join('、');
  let corrected = 0;
  let rejected = 0;
  let repaired = 0;
  let done = 0;
  const glossary = parseGlossary(input.glossary).slice(0, 200);

  for (let b = 0; b < batches.length; b++) {
    if (input.signal?.aborted) break;
    const indices = batches[b]!;
    const prevContext = b > 0
      ? batches[b - 1]!.slice(-2).map((idx) => {
          const s = out[idx]!;
          const who = input.speakerNames[s.speakerLabel] || s.speakerLabel;
          return `[${fmtClock(s.start)}] ${who}: ${truncate(s.text, 200)}`;
        }).join('\n')
      : undefined;

    const itemLines = indices.map((idx, localPos) => {
      const s = out[idx]!;
      const who = input.speakerNames[s.speakerLabel] || s.speakerLabel;
      const alt = (input.altTexts?.[idx] || '').trim();
      const showAlt = alt && plainContent(alt).length >= 3 && plainContent(alt) !== plainContent(s.text);
      const base = `#${localPos + 1} [${fmtClock(s.start)}] ${who}: ${s.text}`;
      return showAlt ? `${base}\n  [参考]: ${alt}` : base;
    }).join('\n');

    let raw: string | null = null;
    try {
      const call = input.llm(
        proofreadPrompt({
          title: input.meetingTitle,
          project: input.projectName,
          attendees,
          depts,
          context: prevContext,
          ...(glossary.length ? { glossary } : {}),
          items: itemLines,
        }),
        { json: true, timeoutMs: input.timeoutMs ?? 90_000 },
      );
      if (input.signal) {
        let onAbort: (() => void) | undefined;
        try {
          raw = await Promise.race([
            call.catch(() => null),
            new Promise<null>((resolve) => {
              if (input.signal!.aborted) { resolve(null); return; }
              onAbort = () => resolve(null);
              input.signal!.addEventListener('abort', onAbort, { once: true });
            }),
          ]);
        } finally {
          if (onAbort) input.signal.removeEventListener('abort', onAbort);
        }
        if (input.signal.aborted) break;
      } else {
        raw = await call;
      }
    } catch {
      raw = null;
    }

    if (raw === null) {
      // 首批即不可用（离线 / 未配模型）：快退，不白等后续批次
      if (b === 0) return { segments: out, corrected: 0, rejected: 0, repaired: 0, llmAvailable: false };
      done += indices.length;
      input.onProgress?.(done, segments.length);
      continue;
    }

    const parsed = parseLlmJson(raw);
    const list: any[] = Array.isArray(parsed?.items) ? parsed.items : Array.isArray(parsed) ? parsed : [];
    const byId = new Map<number, string>();
    for (const item of list) {
      const rawId = item?.id;
      const id = typeof rawId === 'number' ? rawId : typeof rawId === 'string' ? Number(rawId.replace(/^#/, '')) : NaN;
      const text = typeof item?.text === 'string' ? item.text.trim() : '';
      if (Number.isInteger(id) && id >= 1 && id <= indices.length && text && !byId.has(id)) {
        byId.set(id, text);
      }
    }

    indices.forEach((idx, localPos) => {
      const cand = byId.get(localPos + 1);
      if (!cand) return;
      const origText = out[idx]!.text;
      const alt = input.altTexts?.[idx];
      // 先逐句核对数字（数字对不上的句子换回原文），再整段过护栏
      const byS = revertUnbackedSentences(origText, cand, alt, input.lang);
      if (byS && !byS.kept) { rejected++; return; }
      const accepted = acceptProofreadText(origText, byS ? byS.text : cand, alt, input.lang);
      if (accepted && byS?.reverted && accepted !== origText) repaired++;
      if (accepted) {
        if (accepted !== out[idx]!.text) {
          out[idx] = { ...out[idx]!, text: accepted };
          corrected++;
        }
      } else {
        rejected++;
      }
    });

    done += indices.length;
    input.onProgress?.(done, segments.length);
  }

  return { segments: out, corrected, rejected, repaired, llmAvailable: true };
}
