/**
 * 汇总预览库 · 筛选、合并、排序（纯逻辑，可单测；不 import i18n / Vue）。
 *
 * 合并：同一个作品页（同平台、同源同路径）在多个来源里出现时（本账号作品 + 链接下载、采集 + 监控…），
 * 「全部来源」视图里只显示一条：按 本账号 > 下载 > 本地上传 > 关键词采集 > 主页监控 取主条，缺的本机文件 / 封面 / 数字从别的来源补。
 * 按来源筛选时不合并（每个来源看到自己的那条）。
 */
import type { LibraryItem, LibrarySource } from '../../../../shared/creatorHub/types';

export type SourceFilter = 'all' | LibrarySource;
export type KindFilter = 'all' | LibraryItem['kind'];
export type SortKey = 'new' | 'likes';

export interface LibraryFilter {
  /** 顶栏平台视角：'all' 或平台 id */
  scope: string;
  source: SourceFilter;
  kind: KindFilter;
  /** 点赞门槛（0 = 不限；没有点赞数的条目在门槛 > 0 时不显示） */
  minLikes: number;
  localOnly: boolean;
  transcribedOnly: boolean;
  keyword: string;
  sort: SortKey;
}

export const DEFAULT_FILTER: LibraryFilter = { scope: 'all', source: 'all', kind: 'all', minLikes: 0, localOnly: false, transcribedOnly: false, keyword: '', sort: 'new' };

export const SOURCE_ORDER: readonly LibrarySource[] = ['own', 'download', 'upload', 'collect', 'monitor'];

export function isLocalReady(it: Pick<LibraryItem, 'localPath' | 'images'>): boolean {
  return !!it.localPath || !!it.images?.length;
}

/** 本机媒体文件（视频一个；图集按顺序全部） */
export function localMedia(it: Pick<LibraryItem, 'kind' | 'localPath' | 'images'>): string[] {
  if (it.kind === 'images' && it.images?.length) return [...it.images];
  return it.localPath ? [it.localPath] : [];
}

function pageKey(url?: string): string {
  try {
    const u = new URL(String(url || '').trim());
    return `${u.origin}${u.pathname.replace(/\/+$/, '')}`.toLowerCase();
  } catch {
    return '';
  }
}

export interface Merged {
  items: LibraryItem[];
  /** 合并后条目 id → 这一组所有原始 id（「仅已提文案」要看整组） */
  aliases: Map<string, string[]>;
}

export function mergeDuplicates(items: readonly LibraryItem[]): Merged {
  const groups = new Map<string, LibraryItem[]>();
  const order: string[] = [];
  for (const it of items) {
    const k = it.url && it.platform ? `${it.platform}|${pageKey(it.url)}` : '';
    const key = k && !k.endsWith('|') ? k : `id|${it.id}`;
    if (!groups.has(key)) { groups.set(key, []); order.push(key); }
    groups.get(key)!.push(it);
  }
  const out: LibraryItem[] = [];
  const aliases = new Map<string, string[]>();
  for (const key of order) {
    const g = groups.get(key)!;
    const sorted = [...g].sort((a, b) => SOURCE_ORDER.indexOf(a.source) - SOURCE_ORDER.indexOf(b.source));
    const best: LibraryItem = { ...sorted[0] };
    for (const o of sorted.slice(1)) {
      if (!isLocalReady(best) && isLocalReady(o)) {
        best.localPath = o.localPath;
        if (o.images?.length) best.images = o.images;
        if (o.kind === 'images') best.kind = 'images';
      }
      if (!best.cover && o.cover) best.cover = o.cover;
      if ((best.likes === null || best.likes === undefined) && typeof o.likes === 'number') best.likes = o.likes;
      if (!best.metric && o.metric) best.metric = o.metric;
      if (!best.author && o.author) best.author = o.author;
    }
    best.at = Math.max(...g.map((x) => x.at || 0));
    out.push(best);
    aliases.set(best.id, g.map((x) => x.id));
  }
  return { items: out, aliases };
}

function norm(s: unknown): string {
  return String(s ?? '').normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
}

/**
 * 按条件筛选并排序。platformName：关键词也能搜平台名（界面语言下的显示名）。
 */
export function filterItems(
  all: readonly LibraryItem[],
  f: LibraryFilter,
  transcribed: ReadonlySet<string>,
  platformName: (id: string) => string = (id) => id,
): LibraryItem[] {
  let list: LibraryItem[];
  let aliases: Map<string, string[]> | null = null;
  if (f.source === 'all') {
    const m = mergeDuplicates(all);
    list = m.items;
    aliases = m.aliases;
  } else {
    list = all.filter((x) => x.source === f.source);
  }
  const kw = norm(f.keyword);
  const min = Number.isFinite(f.minLikes) && f.minLikes > 0 ? f.minLikes : 0;
  const hasTranscript = (it: LibraryItem) => (aliases?.get(it.id) || [it.id]).some((id) => transcribed.has(id));
  const out = list.filter((it) => {
    if (f.scope !== 'all' && it.platform !== f.scope) return false;
    if (f.kind !== 'all' && it.kind !== f.kind) return false;
    if (min && !(typeof it.likes === 'number' && it.likes >= min)) return false;
    if (f.localOnly && !isLocalReady(it)) return false;
    if (f.transcribedOnly && !hasTranscript(it)) return false;
    if (kw) {
      const hay = norm([it.title, it.author, it.metric, it.platform ? platformName(it.platform) : '', it.platform].join(' '));
      if (!kw.split(' ').every((w) => hay.includes(w))) return false;
    }
    return true;
  });
  if (f.sort === 'likes') {
    out.sort((a, b) => (typeof b.likes === 'number' ? b.likes : -1) - (typeof a.likes === 'number' ? a.likes : -1) || (b.at || 0) - (a.at || 0));
  } else {
    out.sort((a, b) => (b.at || 0) - (a.at || 0));
  }
  return out;
}

/** 各来源条数（按平台视角，不受其它条件影响），来源分段按钮上显示 */
export function sourceCounts(all: readonly LibraryItem[], scope: string): Record<SourceFilter, number> {
  const inScope = all.filter((x) => scope === 'all' || x.platform === scope);
  const counts = { all: mergeDuplicates(inScope).items.length } as Record<SourceFilter, number>;
  for (const s of SOURCE_ORDER) counts[s] = inScope.filter((x) => x.source === s).length;
  return counts;
}

/** J / K 连续审阅：下一条 / 上一条（到头停住） */
export function step(index: number, delta: number, length: number): number {
  if (length <= 0) return -1;
  if (index < 0) return delta > 0 ? 0 : length - 1;
  return Math.min(length - 1, Math.max(0, index + delta));
}

/** 键盘事件是不是在输入框里（输入时 J / K 不当快捷键） */
export function isTypingTarget(t: EventTarget | null): boolean {
  const el = t as HTMLElement | null;
  if (!el || typeof el !== 'object') return false;
  const tag = String((el as any).tagName || '').toUpperCase();
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!(el as any).isContentEditable;
}
