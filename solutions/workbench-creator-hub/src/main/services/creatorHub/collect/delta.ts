/**
 * 多屏读取：每往下读一屏，页面文字是「之前那些 + 新加载的」。只把新出现的部分交给模型（省模型、也不重复收），
 * 但核对仍然是对着页面原文：新部分本身就是页面原文的子集。
 *
 * 切块规则：一行较长的文字（标题 / 正文，≥ ANCHOR 字）开一个块，后面的短行（作者、点赞数、时长…）跟着它；
 * 长行之前见过 → 整块跳过；没见过 → 整块保留（连同紧挨在它前面的至多 3 行短行：时长、弹幕时间点常排在标题 / 原文前面）。这样「1.2万」这种短行即使在前面出现过，也会跟着新标题一起留下，
 * 数字核对（在标题附近找）不受影响。纯函数式的小状态机，可单测。
 */
import type { PageCapture } from '../../../../shared/creatorHub/types';

const ANCHOR = 6;
/** 新块开始时最多带上前面几行短行 */
const LEAD = 3;

function lineKey(line: string): string {
  return line.normalize('NFKC').toLowerCase().replace(/\s+/g, '');
}

export interface DeltaResult {
  /** 只含新块的页面（地址、标题沿用原页面；链接只留新出现的） */
  page: PageCapture;
  /** 新块数（0 = 这一屏没有新内容） */
  blocks: number;
}

export class ScreenDelta {
  private readonly seenLines = new Set<string>();
  private readonly seenLinks = new Set<string>();
  private screens = 0;

  feed(page: PageCapture): DeltaResult {
    this.screens += 1;
    const lines = String(page.text || '').split(/\r?\n+/).map((l) => l.trim()).filter(Boolean);
    const out: string[] = [];
    let blocks = 0;
    let keep = this.screens === 1;
    // 跳过的块后面那几行短行：可能是下一条的前缀（封面上的时长、弹幕的时间点在标题 / 原文前面），新块开始时带上
    let tail: string[] = [];
    for (const l of lines) {
      const k = lineKey(l);
      if (k.length >= ANCHOR) {
        const fresh = !this.seenLines.has(k);
        if (fresh) {
          this.seenLines.add(k);
          blocks += 1;
          if (!keep) out.push(...tail.slice(-LEAD));
        }
        keep = fresh;
        tail = [];
        if (keep) out.push(l);
        continue;
      }
      if (keep) out.push(l);
      else tail.push(l);
    }
    const links: Array<[string, string]> = [];
    for (const [t, h] of page.links || []) {
      if (!h || this.seenLinks.has(h)) continue;
      this.seenLinks.add(h);
      links.push([t, h]);
    }
    return { page: { url: page.url, title: page.title, text: out.join('\n'), links }, blocks };
  }
}

/** 把几屏的新内容攒在一起（满一批再交模型）；超长时按行切成几段，每段不超过 limit 字 */
export function chunkText(text: string, limit: number): string[] {
  const lines = String(text || '').split('\n');
  const out: string[] = [];
  let cur = '';
  for (const l of lines) {
    if (cur && cur.length + l.length + 1 > limit) {
      out.push(cur);
      cur = '';
    }
    cur = cur ? `${cur}\n${l}` : l.slice(0, limit);
  }
  if (cur.trim()) out.push(cur);
  return out;
}

/** 合并几份页面（同一页往下读的几屏）：文字按顺序接、链接去重 */
export function mergePages(pages: PageCapture[]): PageCapture {
  const first = pages[0] || { url: '', title: '', text: '', links: [] };
  const seen = new Set<string>();
  const links: Array<[string, string]> = [];
  for (const p of pages) for (const [t, h] of p.links || []) {
    if (!h || seen.has(h)) continue;
    seen.add(h);
    links.push([t, h]);
  }
  return { url: first.url, title: first.title, text: pages.map((p) => p.text).filter(Boolean).join('\n'), links };
}
