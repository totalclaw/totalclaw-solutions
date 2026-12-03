/**
 * 平台专属数据页 / 管理页（J08–J12）：只读你本人登录后能看到的后台页面。
 * 入口地址在 platforms.ts 的 urls.insights；用户可在打开的页面里自己点到具体稿件 / 分析页，再「读当前页面」。
 * 读到的数字一律回页面原文核对，找不到的丢弃并计数。
 */
import type { CreatorPlatformDef, CreatorPlatformId } from './platforms';

export type InsightKind = 'metrics' | 'list';

export interface InsightPageDef {
  /** `${platform}.${key}` */
  id: string;
  platform: CreatorPlatformId;
  /** urls.insights 的键；useProfile 的页没有 */
  key: string;
  title: string;
  hint: string;
  kind: InsightKind;
  /** 读本人主页（海外小红书 / IG 等作品在主页的平台） */
  useProfile?: boolean;
}

// i18n-ignore：标题与说明是词典键，界面显示时经 $t() 翻译（四语已登记）
export const INSIGHT_PAGES: readonly InsightPageDef[] = [
  { id: 'bilibili.video', platform: 'bilibili', key: 'video', kind: 'metrics', title: '单稿诊断与播放来源', hint: '在打开的稿件管理里点某个稿件的「数据」，等页面显示出播放来源等数字后，回来点「读当前页面」。可见性请在稿件管理里由你修改。' },
  { id: 'xiaohongshu.notes', platform: 'xiaohongshu', key: 'notes', kind: 'list', title: '已发布笔记', hint: '读创作中心笔记管理页上的笔记列表（标题、状态、数据）；评论预览来自「评论监控」读到的评论。' },
  { id: 'rednote.notes', platform: 'rednote', key: 'notes', kind: 'list', useProfile: true, title: '已发布笔记', hint: '读你在「平台账号」里填写的本人主页上的笔记。单篇笔记的公开 / 仅自己可见、删除，请在笔记页右上角「…」里由你操作。' },
  { id: 'facebook.pages', platform: 'facebook', key: 'pages', kind: 'list', title: '我管理的公共主页', hint: '读「你的公共主页」列表（名称、类别、粉丝等可见内容）。' },
  { id: 'facebook.groups', platform: 'facebook', key: 'groups', kind: 'list', title: '我加入的群组', hint: '读「你的群组」列表（名称、成员数、最近动态等可见内容）。' },
  { id: 'youtube.analytics', platform: 'youtube', key: 'analytics', kind: 'metrics', title: '频道数据分析', hint: '在外部 Chrome 的 YouTube Studio 里点左侧「数据分析」，等图表上方的数字显示出来后，回来点「读当前页面」。每读一次记一条，连起来就是互动趋势。' },
];

export function insightDef(id: unknown): InsightPageDef | undefined {
  return INSIGHT_PAGES.find((d) => d.id === id);
}

/** 入口地址：useProfile 用本人主页；否则 urls.insights[key] */
export function insightUrl(def: InsightPageDef, platform: Pick<CreatorPlatformDef, 'urls'>, profileUrl?: string): string {
  if (def.useProfile) return String(profileUrl || '');
  return platform.urls.insights?.[def.key] || '';
}

/**
 * 读到的页面是不是本人后台（不是就不收）：
 *  - useProfile：页面地址以本人主页开头；
 *  - 其他：与入口同一个站点（同 origin），且入口是后台 / 「你的…」列表页。
 */
export function insightPageAllowed(def: InsightPageDef, entryUrl: string, pageUrl: string): boolean {
  try {
    const page = new URL(String(pageUrl || ''));
    if (!entryUrl) return false;
    const entry = new URL(entryUrl);
    if (def.useProfile) {
      const norm = (u: URL) => `${u.origin}${u.pathname.replace(/\/+$/, '')}`.toLowerCase();
      return norm(page).startsWith(norm(entry));
    }
    if (page.origin !== entry.origin) return false;
    // facebook 的「你的主页 / 你的群组」在公开站点上：只认同一路径段开头
    if (def.platform === 'facebook') {
      const seg = entry.pathname.split('/').filter(Boolean)[0] || '';
      return page.pathname.split('/').filter(Boolean)[0] === seg;
    }
    return true;
  } catch {
    return false;
  }
}

export interface InsightMetric {
  label: string;
  /** 页面原文（如「1.2万」「35.4%」） */
  value: string;
  /** 能解析成数字的才给 */
  num?: number;
}

export interface InsightItem {
  title: string;
  subtitle?: string;
  status?: string;
  metric?: string;
  url?: string;
  cover?: string;
}

export interface InsightRead {
  id: string;
  at: number;
  url: string;
  /** 页面标题（单稿诊断时就是稿件名） */
  pageTitle: string;
  metrics: InsightMetric[];
  items: InsightItem[];
  /** 模型给了、页面原文里找不到而丢掉的条数 */
  dropped: number;
}

export interface InsightsFile {
  /** 每个页面最近 30 次读取（新的在后），趋势就从这里来 */
  byId: Record<string, InsightRead[]>;
}

export const MAX_INSIGHT_READS = 30;
export const MAX_INSIGHT_ITEMS = 100;
export const MAX_INSIGHT_METRICS = 40;
