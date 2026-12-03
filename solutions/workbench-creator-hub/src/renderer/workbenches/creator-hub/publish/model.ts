/**
 * 发布区 · 编辑器里的一份内容（界面状态 ↔ 主进程 pub.save 的入参）。纯函数，可单测。
 */
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import {
  defaultOpts, kindSupported, normalizeMentions, normalizeTopics, type PubAction, type PubContent, type PubKind, type PubOpts,
} from '../../../../main/services/creatorHub/publish/rules';
import type { PubPost, PubSource, ScheduleMode } from '../../../../main/services/creatorHub/publish/store';

export interface MediaInfo {
  path: string;
  exists: boolean;
  type: string;
  bytes: number;
  url: string;
}

export interface DraftState {
  id?: string;
  kind: PubKind;
  title: string;
  body: string;
  /** 输入框里的原样文字（「#a #b」或「a, b」都行） */
  topics: string;
  mentions: string;
  media: MediaInfo[];
  cover: string;
  coverStd: string;
  coverWide: string;
  thumbnail: string;
  platforms: CreatorPlatformId[];
  /**
   * 同一平台发到哪几个账号（N09 矩阵多号）：平台 → 账号 id 列表（默认账号的 id 就是平台 id）。
   * 没写的平台 = 只发默认账号（和旧版本一样）。同一平台的几个账号共用这个平台的选项。
   */
  accounts?: Partial<Record<CreatorPlatformId, string[]>>;
  opts: Partial<Record<CreatorPlatformId, PubOpts>>;
  action: PubAction;
  source?: PubSource;
}

export interface ScheduleState {
  mode: ScheduleMode;
  /** datetime-local 的值（本机时区） */
  at: string;
  gapMin: number;
}

export function emptyDraft(): DraftState {
  return { kind: 'video', title: '', body: '', topics: '', mentions: '', media: [], cover: '', coverStd: '', coverWide: '', thumbnail: '', platforms: [], opts: {}, action: 'publish' };
}

export function toContent(d: DraftState): PubContent {
  const c: PubContent = {
    kind: d.kind,
    title: d.title.trim(),
    body: d.body.trim(),
    topics: normalizeTopics(d.topics),
    mentions: normalizeMentions(d.mentions),
    media: d.kind === 'text' ? [] : d.media.map((m) => m.path),
  };
  if (d.kind !== 'text') {
    if (d.cover) c.cover = d.cover;
    if (d.coverStd) c.coverStd = d.coverStd;
    if (d.coverWide) c.coverWide = d.coverWide;
    if (d.thumbnail) c.thumbnail = d.thumbnail;
  }
  return c;
}

/** 平台选项：空字符串的覆盖视为没填（用共用内容） */
export function cleanOpts(o: PubOpts | undefined): PubOpts {
  const out: PubOpts = { ...(o || {}) };
  if (!out.title?.trim()) delete out.title;
  if (!out.body?.trim()) delete out.body;
  if (!out.firstComment?.trim()) delete out.firstComment;
  return out;
}

export function optsFor(d: DraftState, id: CreatorPlatformId): PubOpts {
  return cleanOpts(d.opts[id]);
}

/** 这个平台要发的账号（没选过 = 只有默认账号） */
export function accountsFor(d: DraftState, id: CreatorPlatformId): string[] {
  const list = (d.accounts?.[id] || []).filter(Boolean);
  return list.length ? [...new Set(list)] : [id];
}

/** 勾选 / 取消同一平台的某个账号；至少留一个（全取消就回到默认账号） */
export function toggleAccount(d: DraftState, platform: CreatorPlatformId, accountId: string): void {
  const cur = accountsFor(d, platform);
  const next = cur.includes(accountId) ? cur.filter((x) => x !== accountId) : [...cur, accountId];
  d.accounts = { ...(d.accounts || {}), [platform]: next.length ? next : [platform] };
}

/** 全部要发的行（行 key：默认账号 = 平台 id，后加账号 = 账号 id），按平台顺序 */
export function rowsOf(d: DraftState): Array<{ platform: CreatorPlatformId; key: string }> {
  return d.platforms.flatMap((platform) => accountsFor(d, platform).map((key) => ({ platform, key })));
}

/** 勾选 / 取消平台：新勾的平台给默认选项；内容类型不支持的勾不上；取消时这个平台勾过的账号一起清掉（再勾回来从默认账号开始） */
export function togglePlatform(d: DraftState, id: CreatorPlatformId): void {
  if (d.platforms.includes(id)) {
    d.platforms = d.platforms.filter((x) => x !== id);
    if (d.accounts?.[id]) d.accounts = Object.fromEntries(Object.entries(d.accounts).filter(([k]) => k !== id)) as DraftState['accounts'];
    return;
  }
  if (!kindSupported(id, d.kind)) return;
  d.platforms = [...d.platforms, id];
  if (!d.opts[id]) d.opts[id] = defaultOpts(id, d.kind);
}

/** datetime-local ↔ 毫秒 */
export function parseLocal(v: string): number {
  const t = new Date(v).getTime();
  return Number.isFinite(t) ? t : NaN;
}
export function toLocalInput(ts: number): string {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function savePayload(d: DraftState, s: ScheduleState): Record<string, unknown> {
  return {
    ...(d.id ? { id: d.id } : {}),
    content: toContent(d),
    action: d.action,
    // 同一平台的每个账号一行（默认账号不带 accountId，和旧版本一样）
    targets: rowsOf(d).map(({ platform, key }) => ({ platform, ...(key !== platform ? { accountId: key } : {}), opts: optsFor(d, platform) })),
    schedule: { mode: s.mode, at: s.mode === 'at' || s.mode === 'stagger' ? parseLocal(s.at) : undefined, gapMin: s.gapMin },
    ...(d.source ? { source: d.source } : {}),
  };
}

/** 账号还在不在（平台 + 账号 id；默认账号的 id 就是平台 id）。不给 = 都当作还在（旧调用方） */
export type AccountExists = (platform: CreatorPlatformId, accountId: string) => boolean;

/** 记录里勾过、但账号已经删除的行（后加的账号才可能被删；默认账号那一行总在） */
export function missingAccounts(p: PubPost, exists: AccountExists): Array<{ platform: CreatorPlatformId; accountId: string }> {
  return p.targets
    .filter((t) => !!t.accountId && t.accountId !== t.platform && !exists(t.platform, t.accountId))
    .map((t) => ({ platform: t.platform, accountId: t.accountId! }));
}

/**
 * 从记录载回编辑器（媒体信息由调用方再查一次）。
 * exists：账号已经删除的行不载回（编辑器里只列现有账号，载回了既看不到也取消不掉，保存永远被拦）；
 * 一个平台勾的账号全删了，这个平台也不勾 —— 绝不悄悄改成发到默认账号。调用方用 missingAccounts 告诉人去掉了哪些。
 */
export function fromPost(p: PubPost, media: MediaInfo[], exists?: AccountExists): DraftState {
  const c = p.content;
  const targets = exists ? p.targets.filter((t) => !t.accountId || t.accountId === t.platform || exists(t.platform, t.accountId)) : p.targets;
  return {
    id: p.id,
    kind: c.kind,
    title: c.title,
    body: c.body,
    topics: c.topics.map((x) => `#${x}`).join(' '),
    mentions: c.mentions.map((x) => `@${x}`).join(' '),
    media,
    cover: c.cover || '',
    coverStd: c.coverStd || '',
    coverWide: c.coverWide || '',
    thumbnail: c.thumbnail || '',
    platforms: [...new Set(targets.map((t) => t.platform))],
    accounts: targets.reduce<Partial<Record<CreatorPlatformId, string[]>>>((m, t) => {
      m[t.platform] = [...(m[t.platform] || []), t.accountId || t.platform];
      return m;
    }, {}),
    opts: Object.fromEntries(targets.map((t) => [t.platform, { ...t.opts }])),
    action: p.action,
    source: p.source,
  };
}
