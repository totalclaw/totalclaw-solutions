/**
 * AI 助手 · 答复回核（纯函数）。
 *
 *   - 数字回核：答复里的每个数字（含「1.2万」「12K」「35%」「12,345」、日期、时刻）都要在证据或用户自己的问题里找得到；
 *     找不到的原地加标记 UNVERIFIED_MARK（界面显示成「未核实」），并列出来。约定：
 *       · 带单位的按显示精度比（「1.2万」认 11500–12500）；不带单位的按小数位四舍五入比；
 *       · 正负号不论（「减少 120」对得上证据里的 -120）；
 *       · 0–10 的不带单位整数视作行文结构（「第 2 步」「3 个平台」），不核；行首的列表序号不核；
 *       · 越南语等「点作千分位、逗号作小数」的写法两种读法都试。
 *   - 推理内容：模型把思考放在 <think>…</think> 里时拆出来单独展示（宿主通道不回传别的推理字段）。
 *   - 风控边界：答复里建议绕开平台风控（换代理 / 改指纹 / 绕过验证…）的句子整句删掉，并计数告诉用户。
 */

export const UNVERIFIED_MARK = '⟦?⟧';

// i18n-ignore：数字字符集（ASCII / 阿拉伯-印度 / 波斯 / 全角），不是给人看的文字
const D = '0-9\u0660-\u0669\u06F0-\u06F9\uFF10-\uFF19';
const DIGIT = `[${D}]`;

function asciiDigits(s: string): string {
  return s
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0))
    .replace(/[０-９]/g, (c) => String(c.charCodeAt(0) - 0xff10))
    .replace(/٫/g, '.')
    .replace(/٬/g, ',');
}

// i18n-ignore：各语言里的数量单位原文，按原样匹配
const UNITS: Array<[RegExp, number, boolean]> = [
  [/^(?:百万)/, 1e6, false],
  [/^(?:千万)/, 1e7, false],
  [/^(?:万|[wW](?![A-Za-z]))/, 1e4, false],
  [/^(?:亿|tỷ|bilion|billion|bn(?![A-Za-z])|B(?![A-Za-z一-鿿])|مليار)/, 1e8, false],
  [/^(?:千|[kK](?![A-Za-z])|thousand|nghìn|ngàn|ribu|ألف)/, 1e3, false],
  [/^(?:M(?![A-Za-z])|million|triệu|juta|مليون)/, 1e6, false],
  [/^(?:%|％|percent|phần trăm|peratus|بالمئة|في المئة)/, 1, true],
];

/** 「亿 / billion」：中文的亿是 1e8，英文 billion 是 1e9 */
function unitOf(rest: string): { len: number; mul: number; pct: boolean; label: string } | null {
  const m = /^\s?/.exec(rest)!;
  const tail = rest.slice(m[0].length);
  for (const [re, mul, pct] of UNITS) {
    const u = re.exec(tail);
    if (u) {
      const label = u[0];
      const realMul = /^(billion|bn|B|bilion|مليار|tỷ)$/.test(label) ? 1e9 : mul;
      return { len: m[0].length + label.length, mul: realMul, pct, label };
    }
  }
  return null;
}

interface Candidate { value: number; decimals: number }

/** 一个数字字面量的各种读法（千分位 / 小数点两种约定都试） */
export function readings(rawToken: string): Candidate[] {
  const s = asciiDigits(rawToken).replace(/^[-+]/, '');
  const out: Candidate[] = [];
  const add = (txt: string) => {
    const v = Number(txt);
    if (Number.isFinite(v)) out.push({ value: v, decimals: txt.includes('.') ? txt.split('.')[1].length : 0 });
  };
  const hasComma = s.includes(',');
  const hasDot = s.includes('.');
  if (!hasComma && !hasDot) { add(s); return out; }
  if (hasComma && hasDot) {
    const lastComma = s.lastIndexOf(',');
    const lastDot = s.lastIndexOf('.');
    if (lastDot > lastComma) add(s.replace(/,/g, ''));
    else add(s.replace(/\./g, '').replace(',', '.'));
    return out;
  }
  const sep = hasComma ? ',' : '.';
  const parts = s.split(sep);
  const groupsOk = parts.length >= 2 && parts.slice(1).every((p) => p.length === 3) && parts[0].length >= 1 && parts[0].length <= 3;
  if (groupsOk) add(parts.join(''));
  if (parts.length === 2) add(`${parts[0]}.${parts[1]}`);
  return out;
}

export interface NumberIndex {
  values: number[];
  dates: Set<string>;
  monthDays: Set<string>;
  times: Set<string>;
}

/** 从证据（及用户问题）里收集所有出现过的数、日期、时刻 */
export function indexNumbers(corpus: string): NumberIndex {
  const text = asciiDigits(corpus);
  const values = new Set<number>();
  const re = /\d+(?:[.,]\d+)*/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    for (const c of readings(m[0])) values.add(Math.abs(c.value));
    const u = unitOf(text.slice(m.index + m[0].length));
    if (u && !u.pct) for (const c of readings(m[0])) values.add(Math.abs(c.value * u.mul));
  }
  const dates = new Set<string>();
  const monthDays = new Set<string>();
  const dre = /(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})/g;
  while ((m = dre.exec(text))) {
    const key = `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
    dates.add(key);
    monthDays.add(`${Number(m[2])}-${Number(m[3])}`);
  }
  const times = new Set<string>();
  const tre = /(?<!\d)(\d{1,2}):(\d{2})(?!\d)/g;
  while ((m = tre.exec(text))) times.add(`${Number(m[1])}:${m[2]}`);
  return { values: [...values], dates, monthDays, times };
}

function hasValue(idx: NumberIndex, v: number, tol: number, pct: boolean): boolean {
  const a = Math.abs(v);
  const eps = tol + 1e-9 * Math.max(1, a);
  for (const x of idx.values) {
    if (Math.abs(x - a) <= eps) return true;
    if (pct && x <= 1 && Math.abs(x * 100 - a) <= eps) return true;
  }
  return false;
}

export interface VerifyResult {
  text: string;
  /** 核对过的数字个数 */
  checked: number;
  /** 没对上的原文（去重） */
  unverified: string[];
}

interface Span { start: number; end: number; ok: boolean; raw: string }

export function verifyNumbers(answer: string, corpus: string): VerifyResult {
  const idx = indexNumbers(corpus);
  const src = String(answer || '');
  const spans: Span[] = [];
  const covered = (i: number, j: number) => spans.some((s) => i < s.end && j > s.start);
  const skip: Array<[number, number]> = [];
  const skipped = (i: number) => skip.some(([a, b]) => i >= a && i < b);
  let m: RegExpExecArray | null;

  // 行首列表序号「1. 」「2) 」「3、」不核
  const listRe = new RegExp(`^[ \\t>]*(${DIGIT}{1,2})[.)、．]\\s`, 'gm');
  while ((m = listRe.exec(src))) skip.push([m.index, m.index + m[0].length]);
  // 证据编号 [E3] / E3
  const citeRe = /\[?E\d{1,2}\]?/g;
  while ((m = citeRe.exec(src))) skip.push([m.index, m.index + m[0].length]);

  // 日期（完整 / 月日）与时刻
  const fullDate = new RegExp(`(${DIGIT}{4})[-/.年](${DIGIT}{1,2})[-/.月](${DIGIT}{1,2})日?`, 'g');
  while ((m = fullDate.exec(src))) {
    if (skipped(m.index)) continue;
    const [y, mo, d] = [m[1], m[2], m[3]].map(asciiDigits);
    const ok = idx.dates.has(`${y}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}`);
    spans.push({ start: m.index, end: m.index + m[0].length, ok, raw: m[0] });
  }
  const monthDay = new RegExp(`(?<![${D}])(${DIGIT}{1,2})月(${DIGIT}{1,2})[日号]`, 'g');
  while ((m = monthDay.exec(src))) {
    if (skipped(m.index) || covered(m.index, m.index + m[0].length)) continue;
    const ok = idx.monthDays.has(`${Number(asciiDigits(m[1]))}-${Number(asciiDigits(m[2]))}`);
    spans.push({ start: m.index, end: m.index + m[0].length, ok, raw: m[0] });
  }
  const timeRe = new RegExp(`(?<![${D}:])(${DIGIT}{1,2}):(${DIGIT}{2})(?![${D}])`, 'g');
  while ((m = timeRe.exec(src))) {
    if (skipped(m.index) || covered(m.index, m.index + m[0].length)) continue;
    const ok = idx.times.has(`${Number(asciiDigits(m[1]))}:${asciiDigits(m[2])}`);
    spans.push({ start: m.index, end: m.index + m[0].length, ok, raw: m[0] });
  }

  // 其余数字
  const numRe = new RegExp(`(?<![A-Za-z_.${D}])[-+]?${DIGIT}+(?:[.,٫٬]${DIGIT}+)*`, 'g');
  while ((m = numRe.exec(src))) {
    const start = m.index;
    let end = start + m[0].length;
    if (skipped(start) || covered(start, end)) continue;
    const unit = unitOf(src.slice(end));
    if (unit) end += unit.len;
    const cands = readings(m[0]);
    if (!cands.length) continue;
    const small = !unit && cands.every((c) => c.decimals === 0 && Math.abs(c.value) <= 10);
    if (small) continue;
    const mul = unit && !unit.pct ? unit.mul : 1;
    const ok = cands.some((c) => hasValue(idx, c.value * mul, 0.5 * Math.pow(10, -c.decimals) * mul, !!unit?.pct));
    spans.push({ start, end, ok, raw: src.slice(start, end).trim() });
  }

  spans.sort((a, b) => a.start - b.start);
  let out = '';
  let at = 0;
  const unverified: string[] = [];
  for (const s of spans) {
    if (s.ok) continue;
    out += src.slice(at, s.end) + UNVERIFIED_MARK;
    at = s.end;
    if (!unverified.includes(s.raw)) unverified.push(s.raw);
  }
  out += src.slice(at);
  return { text: out, checked: spans.length, unverified };
}

/** 拆出 <think>…</think>（流式中途只有开头时，后面都算推理） */
export function splitReasoning(raw: string): { reasoning: string; answer: string } {
  const s = String(raw || '');
  const open = /^\s*<(think|thinking|reasoning)>/i.exec(s);
  if (!open) return { reasoning: '', answer: s };
  const tag = open[1];
  const close = new RegExp(`</${tag}>`, 'i').exec(s);
  if (!close) return { reasoning: s.slice(open[0].length).trim(), answer: '' };
  return { reasoning: s.slice(open[0].length, close.index).trim(), answer: s.slice(close.index + close[0].length).replace(/^\s+/, '') };
}

// i18n-ignore：识别「绕开平台风控」的建议（中英阿马越原文），按原样匹配
const BYPASS = /(代理池|代理\s*IP|住宅代理|(?:更|切|轮)?换[个一]{0,2}\s*(?:代理|IP|出口|网络环境|设备指纹)|改指纹|伪装指纹|指纹浏览器|反检测|防关联|绕过|绕开|规避(?:风控|验证|检测|限制)|破解|模拟(?:点击|人手|真人|人工)|拟人|多开|养号|小号轮换|批量注册|cookie|proxy pool|rotat\w* (?:ip|prox)|change (?:your )?ip|new ip|fingerprint|bypass|circumvent|evade|anti-?detect|spoof|captcha solv|đổi ip|lách|tukar ip|pintas|تجاوز (?:التحقق|الحظر|القيود)|تغيير (?:عنوان )?ip|بروكسي)/i;
// i18n-ignore：否定 / 劝阻的说法：这类句子是在提醒「别这么做」，保留
const NEGATION = /(不要|别|切勿|勿|不能|不可|不得|不会|禁止|避免|不建议|无需|don't|do not|never|avoid|must not|should not|không nên|đừng|jangan|usah|elak|لا ت|لا ي|تجنب)/i;

/** 删掉建议绕开风控的句子；返回删掉了几句 */
export function stripBypass(text: string): { text: string; removed: number } {
  let removed = 0;
  const lines = String(text || '').split('\n').map((line) => {
    const parts = line.split(/(?<=[。！？!?；;]|\.\s)/);
    const kept = parts.filter((p) => {
      if (BYPASS.test(p) && !NEGATION.test(p)) { removed += 1; return false; }
      return true;
    });
    return kept.join('');
  });
  // 整行被删空的（列表项）一起去掉
  const out = lines.filter((l, i) => !(l.trim() === '' && String(text || '').split('\n')[i].trim() !== ''));
  return { text: out.join('\n'), removed };
}
