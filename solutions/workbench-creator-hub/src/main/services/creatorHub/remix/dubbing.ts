/**
 * 视频二创 · 双语等长译制：译文按原句时长给字数预算（每秒能念多少字）→ 合成 → 实测时长超了就让模型精炼到更短，
 * 最多两轮；还超一点才轻微加速（≤ 1.15 倍，听不出倍速失真），再超就标出来让你自己删字。纯函数。
 */

/** 各语言自然语速：每秒字符数（中日韩按字，其余按字母含空格） */
export const CHARS_PER_SEC: Record<string, number> = {
  zh: 4.4, ja: 6.5, ko: 5, en: 14, es: 15, fr: 14.5, de: 13, pt: 14.5, it: 14.5, ru: 13, ar: 11.5, vi: 13.5, ms: 14, id: 14, th: 9, tr: 13,
};

export function langKey(lang: string): string {
  return String(lang || '').toLowerCase().split(/[-_]/)[0];
}

export function charsPerSec(lang: string): number {
  return CHARS_PER_SEC[langKey(lang)] || 13;
}

/** 计数：中日韩按字（不算空格和标点），其余按字符（含空格） */
export function speechLength(text: string, lang: string): number {
  const k = langKey(lang);
  const t = String(text || '').trim();
  if (k === 'zh' || k === 'ja' || k === 'ko') return Array.from(t.replace(/[\s\p{P}\p{S}]/gu, '')).length;
  return Array.from(t).length;
}

/** 一句译文在 slot 秒内最多多少字（留 5% 余量），至少 2 */
export function charBudget(slotSec: number, lang: string): number {
  return Math.max(2, Math.floor(slotSec * charsPerSec(lang) * 0.95));
}

/** 精炼目标：按实测时长与时间槽的比例缩字数，再多留 5% */
export function condenseBudget(currentChars: number, actualSec: number, slotSec: number): number {
  if (actualSec <= 0) return currentChars;
  return Math.max(2, Math.floor((currentChars * slotSec) / actualSec * 0.95));
}

export type FitVerdict = { kind: 'fits' } | { kind: 'condense'; budget: number } | { kind: 'tempo'; tempo: number } | { kind: 'over'; tempo: number };

export const MAX_TEMPO = 1.15;

/**
 * 实测后怎么办：放得下（≤ 槽长 +3%）→ 收；还有精炼轮次 → 精炼；
 * 没轮次了：超出 ≤ 15% → 轻微加速；再多 → 加速到 1.15 并标「仍超时」。
 */
export function judgeFit(actualSec: number, slotSec: number, currentChars: number, roundsLeft: number): FitVerdict {
  if (actualSec <= slotSec * 1.03) return { kind: 'fits' };
  if (roundsLeft > 0) return { kind: 'condense', budget: condenseBudget(currentChars, actualSec, slotSec) };
  const need = actualSec / slotSec;
  if (need <= MAX_TEMPO) return { kind: 'tempo', tempo: Math.round(need * 1000) / 1000 };
  return { kind: 'over', tempo: MAX_TEMPO };
}

/** 模型返回的译文：{"lines":[{"id":"…","text":"…"}]}，只收已知 id，空的不要 */
export function verifyLines(raw: unknown, ids: string[]): Map<string, string> {
  const ok = new Set(ids);
  const out = new Map<string, string>();
  const list: any[] = Array.isArray((raw as any)?.lines) ? (raw as any).lines : [];
  for (const it of list) {
    const id = String(it?.id ?? '');
    const text = String(it?.text ?? '').replace(/\s+/g, ' ').trim();
    if (ok.has(id) && text && !out.has(id)) out.set(id, text.slice(0, 600));
  }
  return out;
}

/** 语言代码 → 给模型看的语言名（提示词用，不进界面） */
export function langName(lang: string): string {
  const m: Record<string, string> = {
    zh: 'Simplified Chinese', en: 'English', ja: 'Japanese', ko: 'Korean', es: 'Spanish', fr: 'French', de: 'German', pt: 'Portuguese',
    it: 'Italian', ru: 'Russian', ar: 'Arabic', vi: 'Vietnamese', ms: 'Malay', id: 'Indonesian', th: 'Thai', tr: 'Turkish',
  };
  return m[langKey(lang)] || lang;
}
