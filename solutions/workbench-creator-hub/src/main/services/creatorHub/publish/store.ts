/**
 * 多平台内容运营工作台 · 发布：本机发布记录（草稿、排期、各平台状态、防重、诊断快照）。
 *
 * 一条「发布」= 一份内容 + 勾选的平台（每个平台一个目标，各有自己的状态与时间）。数据存在
 * creator-hub/publish.json，只存在这台电脑上。
 *
 * 状态（每个平台各自走）：
 *   draft      本地草稿（只存不排，N07）
 *   scheduled  已排期，到点由工作台打开发布页并填好（N04 / N09）
 *   ready      要立即准备（「立即发布」）
 *   preparing  正在打开发布页 / 放入视频
 *   handback   已准备好，等你在平台上点「发布」/「存草稿」
 *   review     你说已经点了，结果待你到平台上核对（N12：不自动重发）
 *   published  你核对过已发出（或宿主发布任务拿到了平台回执）
 *   drafted    已存进平台草稿箱（N08）
 *   failed / cancelled
 *
 * 工作台从不自己点最后的「发布」；到点自动做的只是「打开发布页、放入视频、填能填的字段」，
 * 之后一律等你。结果待核对的平台永远不会被自动重新准备。
 */
import { createHash } from 'node:crypto';
import { isAbsolute } from 'node:path';
import { t as i18nT } from '@totalclaw/i18n';
import { isCreatorPlatformId, type CreatorPlatformId, type PublishRoute } from '../../../../shared/creatorHub/platforms';
import type { HubExt } from '../../../../shared/creatorHub/types';
import { platformLabel } from '../core';
import { BILI_STATEMENTS } from './biliZones';
import {
  COVER_EXTS, FB_TARGETS, IG_KINDS, PUB_KINDS, REPLY_PERMISSIONS, VISIBILITY, effective, extOf, normalizeMentions, normalizeTopics,
  routeFor, staggerTimes, validate, type PubAction, type PubContent, type PubIssue, type PubKind, type PubOpts,
} from './rules';

export const PUB_FILE = 'creator-hub/publish.json';
export const MAX_POSTS = 300;
export const MAX_MEDIA = 35;
/** 防重：同一平台同一份内容，这么久之内准备过 / 发过就拦下（要你明确确认才再准备） */
export const DUP_WINDOW_MS = 24 * 3_600_000;
/** 正在准备超过这么久（渲染层崩了 / 应用关了）：标失败，不自动重来 */
export const PREPARING_STALE_MS = 15 * 60_000;
const MAX_HISTORY = 20;

export type TargetState = 'draft' | 'scheduled' | 'ready' | 'preparing' | 'handback' | 'review' | 'published' | 'drafted' | 'failed' | 'cancelled';
export const TARGET_STATES: readonly TargetState[] = ['draft', 'scheduled', 'ready', 'preparing', 'handback', 'review', 'published', 'drafted', 'failed', 'cancelled'];
/** 已结束（可清理）的状态 */
export const DONE_STATES: readonly TargetState[] = ['published', 'drafted', 'failed', 'cancelled'];
/** 正在占着平台发布页 / 等你处理的状态 */
export const ACTIVE_STATES: readonly TargetState[] = ['preparing', 'handback', 'review'];
/** 防重比对的状态 */
const DUP_STATES: readonly TargetState[] = ['preparing', 'handback', 'review', 'published'];

/** 合法的状态推进（mark 用；preparing 只能经 claim 进入） */
const NEXT: Record<TargetState, readonly TargetState[]> = {
  draft: ['scheduled', 'ready', 'cancelled'],
  // 到点被拦下（内容重复）直接记未完成，不再准备
  scheduled: ['ready', 'draft', 'cancelled', 'failed'],
  ready: ['scheduled', 'draft', 'cancelled', 'failed'],
  preparing: ['handback', 'failed', 'ready', 'scheduled', 'review', 'published'],
  handback: ['review', 'drafted', 'published', 'failed', 'cancelled', 'ready'],
  review: ['published', 'handback', 'failed', 'drafted'],
  published: [],
  drafted: ['ready', 'scheduled'],
  failed: ['ready', 'scheduled', 'cancelled', 'draft'],
  cancelled: ['ready', 'scheduled', 'draft'],
};

export interface PubDiag {
  at: number;
  url: string;
  title: string;
  /** 页面可见文字（截断） */
  text: string;
  /** 截图（本机绝对路径，没有截到为空） */
  shot?: string;
  reason: string;
}

export interface PubTarget {
  platform: CreatorPlatformId;
  /**
   * 同一平台后加的账号（默认账号不带）。一条发布里同一个平台可以勾多个账号，每个账号一行（N09 矩阵多号）；
   * 后加的账号只能走「打开发布页 + 照清单填」（宿主的自动上传 / Meta 放视频用的是默认浏览器分区，不能代它登录）。
   */
  accountId?: string;
  opts: PubOpts;
  state: TargetState;
  route: PublishRoute;
  /** 计划时刻（定时 / 错峰） */
  at?: number;
  note?: string;
  /** 到点了但还不能准备（风控冷却、发布页被占着…） */
  waitReason?: string;
  /** 防重用的内容指纹 */
  hash?: string;
  preparedAt?: number;
  updatedAt: number;
  /** 宿主发布任务（国内四平台）的 id */
  runId?: string;
  diag?: PubDiag;
  history: Array<{ at: number; state: TargetState; note?: string }>;
}

export interface PubSource {
  /** 汇总库条目 id（本账号作品 / 下载 / 本地上传） */
  item?: string;
  transcript?: string;
  url?: string;
  platform?: string;
}

export interface PubPost {
  id: string;
  createdAt: number;
  updatedAt: number;
  content: PubContent;
  action: PubAction;
  targets: PubTarget[];
  archived?: boolean;
  source?: PubSource;
  /** 核心发布记录（概览 / 统计用）的 id */
  mirrorId?: string;
}

export interface YtChannel {
  name: string;
  handle?: string;
}

export interface PubFile {
  posts: PubPost[];
  yt: { channels: YtChannel[]; fetchedAt?: number; current?: string };
}

export type ScheduleMode = 'draft' | 'now' | 'at' | 'stagger';
export interface ScheduleInput {
  mode: ScheduleMode;
  at?: number;
  /** 错峰：每个平台顺延几分钟 */
  gapMin?: number;
}

/** 状态的人话（报错文案用；渲染层有同一份） */
export function stateLabel(st: TargetState): string {
  switch (st) {
    case 'draft': return i18nT('本地草稿');
    case 'scheduled': return i18nT('已排期');
    case 'ready': return i18nT('待准备');
    case 'preparing': return i18nT('准备中');
    case 'handback': return i18nT('等你点发布');
    case 'review': return i18nT('待核对');
    case 'published': return i18nT('已发布');
    case 'drafted': return i18nT('已存平台草稿');
    case 'failed': return i18nT('未完成');
    default: return i18nT('已取消');
  }
}

export class PubError extends Error {
  constructor(public code: string, message: string, public detail?: unknown) {
    super(message);
  }
}

export interface StoreDeps {
  read<T>(rel: string, fallback: T): T;
  write(rel: string, value: unknown): void;
  now(): number;
  /** 这个账号 id 是不是这个平台现有的后加账号（同平台多账号；不给 = 不认任何后加账号） */
  accountOk?(platform: CreatorPlatformId, accountId: string): boolean;
  /** 本机文件是否存在（测试注入） */
  exists?(path: string): boolean;
}

const s = (v: unknown, max: number): string => String(v ?? '').replace(/\u0000/g, '').slice(0, max);
const b = (v: unknown): boolean | undefined => (typeof v === 'boolean' ? v : undefined);
const oneOf = <T extends string>(v: unknown, list: readonly T[]): T | undefined => (list.includes(v as T) ? (v as T) : undefined);

/** 渲染层传来的内容：形状、长度、路径全部收紧 */
export function normalizeContent(raw: unknown, exists: (p: string) => boolean = () => true): PubContent {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const kind = oneOf<PubKind>(r.kind, PUB_KINDS) || 'video';
  const media: string[] = [];
  for (const p of Array.isArray(r.media) ? r.media : []) {
    const f = s(p, 4096).trim();
    if (f && isAbsolute(f) && !media.includes(f) && exists(f)) media.push(f);
    if (media.length >= MAX_MEDIA) break;
  }
  const cover = (v: unknown): string | undefined => {
    const f = s(v, 4096).trim();
    return f && isAbsolute(f) && COVER_EXTS.includes(extOf(f)) && exists(f) ? f : undefined;
  };
  const c: PubContent = {
    kind,
    title: s(r.title, 300).trim(),
    body: s(r.body, 70_000).replace(/\r\n/g, '\n').trim(),
    topics: normalizeTopics(r.topics, 30),
    mentions: normalizeMentions(r.mentions, 20),
    media: kind === 'text' ? [] : media,
  };
  for (const k of ['cover', 'coverStd', 'coverWide', 'thumbnail'] as const) {
    const v = cover(r[k]);
    if (v) c[k] = v;
  }
  return c;
}

/** 单个平台的选项：只收认识的键，类型 / 枚举不对的丢掉 */
export function normalizeOpts(platform: CreatorPlatformId, raw: unknown): PubOpts {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const o: PubOpts = {};
  if (typeof r.title === 'string') o.title = s(r.title, 300);
  if (typeof r.body === 'string') o.body = s(r.body, 70_000).replace(/\r\n/g, '\n');
  const vis = oneOf(r.visibility, VISIBILITY[platform] || []);
  if (vis) o.visibility = vis;
  for (const k of ['allowSave', 'allowComment', 'allowDuet', 'allowStitch', 'allowDanmaku', 'shareToFeed', 'premium', 'newPlaylist', 'madeForKids', 'paidPromotion', 'allowEmbedding', 'notifySubscribers'] as const) {
    const v = b(r[k]);
    if (v !== undefined) o[k] = v;
  }
  const texts: Array<[keyof PubOpts, number]> = [['shortTitle', 60], ['location', 100], ['source', 500], ['groupUrl', 500], ['pageName', 100], ['channel', 100], ['playlist', 150], ['firstComment', 2000]];
  for (const [k, max] of texts) if (typeof r[k] === 'string' && String(r[k]).trim()) (o as Record<string, unknown>)[k] = s(r[k], max).trim();
  const tid = Math.round(Number(r.tid));
  if (Number.isFinite(tid) && tid > 0 && tid < 100_000) o.tid = tid;
  if (r.tags !== undefined) {
    const tags = normalizeTopics(r.tags, 30);
    if (tags.length) o.tags = tags;
  }
  const cr = oneOf(r.copyright, ['original', 'repost'] as const);
  if (cr) o.copyright = cr;
  const st = Number(r.statement);
  if (r.statement !== undefined && BILI_STATEMENTS.some((x) => x.value === st)) o.statement = st;
  const at = Number(r.biliScheduleAt);
  if (Number.isFinite(at) && at > 0) o.biliScheduleAt = at;
  const ig = oneOf(r.igKind, IG_KINDS);
  if (ig) o.igKind = ig;
  const fb = oneOf(r.fbTarget, FB_TARGETS);
  if (fb) o.fbTarget = fb;
  const yt = oneOf(r.ytKind, ['video', 'short'] as const);
  if (yt) o.ytKind = yt;
  const rp = oneOf(r.replyPermission, REPLY_PERMISSIONS);
  if (rp) o.replyPermission = rp;
  return o;
}

/** 防重指纹：平台 + 内容类型 + 这个平台实际要发的标题 / 正文 + 媒体文件 */
export function contentHash(platform: CreatorPlatformId, c: PubContent, opts: PubOpts): string {
  const e = effective(platform, c, opts);
  const key = JSON.stringify([platform, c.kind, e.title.trim(), e.caption.replace(/\s+/g, ' ').trim(), [...c.media].sort()]);
  return createHash('sha1').update(key).digest('hex').slice(0, 16);
}

/** 一条发布里的一行：账号 id（后加的账号）或平台 id（默认账号） */
export function targetKey(t: { platform: CreatorPlatformId; accountId?: string }): string {
  return t.accountId || t.platform;
}

export interface DueItem {
  id: string;
  platform: CreatorPlatformId;
  accountId?: string;
  at: number;
  title: string;
}

export interface DupInfo {
  id: string;
  title: string;
  platform: CreatorPlatformId;
  accountId?: string;
  state: TargetState;
  at: number;
}

export type ClaimResult =
  | { ok: true; post: PubPost; target: PubTarget }
  | { ok: false; duplicate: DupInfo };

export class PublishStore {
  constructor(private d: StoreDeps) {}

  file(): PubFile {
    const f = this.d.read<Partial<PubFile>>(PUB_FILE, {});
    const yt = f.yt && typeof f.yt === 'object' ? f.yt : { channels: [] };
    return {
      posts: Array.isArray(f.posts) ? f.posts.filter((p) => p && typeof p.id === 'string' && Array.isArray(p.targets)) : [],
      yt: { channels: Array.isArray(yt.channels) ? yt.channels : [], fetchedAt: yt.fetchedAt, current: yt.current },
    };
  }

  private save(f: PubFile): void {
    // 超量：先丢最旧的已归档，再丢最旧的已结束；还没结束的永远不丢
    if (f.posts.length > MAX_POSTS) {
      const finished = (p: PubPost) => p.targets.every((t) => DONE_STATES.includes(t.state) || t.state === 'draft');
      const order = [...f.posts].sort((a, b) => Number(!!b.archived) - Number(!!a.archived) || Number(finished(b)) - Number(finished(a)) || a.updatedAt - b.updatedAt);
      const drop = new Set(order.filter((p) => p.archived || finished(p)).slice(0, f.posts.length - MAX_POSTS).map((p) => p.id));
      f.posts = f.posts.filter((p) => !drop.has(p.id));
    }
    this.d.write(PUB_FILE, f);
  }

  private find(f: PubFile, id: unknown): PubPost {
    const p = f.posts.find((x) => x.id === String(id || ''));
    if (!p) throw new PubError('NOT_FOUND', i18nT('找不到这条发布'));
    return p;
  }

  /** key = 账号 id（后加的账号）或平台 id（默认账号） */
  private target(p: PubPost, key: unknown): PubTarget {
    const t = p.targets.find((x) => targetKey(x) === key);
    if (!t) throw new PubError('NOT_FOUND', i18nT('这条发布里没有该平台'));
    return t;
  }

  private setState(t: PubTarget, state: TargetState, note?: string): void {
    const now = this.d.now();
    t.state = state;
    t.updatedAt = now;
    if (note !== undefined) t.note = note.slice(0, 500);
    if (state !== 'scheduled') delete t.waitReason;
    t.history = [...(t.history || []), { at: now, state, ...(note ? { note: note.slice(0, 200) } : {}) }].slice(-MAX_HISTORY);
  }

  list(archived = false): PubPost[] {
    this.recoverStale();
    return this.file().posts.filter((p) => !!p.archived === archived).sort((a, b) => b.updatedAt - a.updatedAt);
  }

  get(id: unknown): PubPost {
    return this.find(this.file(), id);
  }

  /** 按排期模式给每个平台定时间与状态 */
  private schedule(targets: PubTarget[], sched: ScheduleInput, now: number): void {
    // 错峰按行排：同一平台的几个账号也一个接一个
    const ids = targets.map(targetKey) as CreatorPlatformId[];
    if (sched.mode === 'draft') { for (const t of targets) { this.setState(t, 'draft'); delete t.at; } return; }
    if (sched.mode === 'now') { for (const t of targets) { this.setState(t, 'ready'); delete t.at; } return; }
    const at = Number(sched.at);
    if (!Number.isFinite(at) || at < now - 60_000) throw new PubError('BAD_TIME', i18nT('计划时间要晚于现在'));
    if (at > now + 90 * 86_400_000) throw new PubError('BAD_TIME', i18nT('计划时间最多排到 90 天后'));
    const times = sched.mode === 'stagger' ? staggerTimes(at, ids, Number(sched.gapMin) || 0) : Object.fromEntries(ids.map((id) => [id, at]));
    for (const t of targets) { this.setState(t, 'scheduled'); t.at = times[targetKey(t)]; }
  }

  /** 每个平台的核对结果（error 拦住不让排期 / 准备） */
  check(c: PubContent, targets: Array<{ platform: CreatorPlatformId; opts: PubOpts; at?: number }>, action: PubAction): Array<{ platform: CreatorPlatformId; issues: PubIssue[] }> {
    const now = this.d.now();
    return targets.map((t) => ({ platform: t.platform, issues: validate(t.platform, c, t.opts, { now, at: t.at, action }) }));
  }

  /** withTime=false：到点准备时不再核对「计划时间已过」（排期本来就是这个时刻） */
  private assertValid(p: PubPost, only?: Set<string>, withTime = true): void {
    const list = p.targets.filter((t) => !only || only.has(targetKey(t))).map((t) => ({ platform: t.platform, opts: t.opts, at: withTime ? t.at : undefined }));
    const bad = this.check(p.content, list, p.action).filter((r) => r.issues.some((i) => i.level === 'error'));
    if (bad.length) {
      throw new PubError('INVALID', i18nT('还有 {n} 个平台的内容没过核对（{p0}），先在「预览核对」里改好', { n: bad.length, p0: bad.map((r) => platformLabel(r.platform)).join('、') }), bad);
    }
  }

  /** 新建 / 修改一条发布（草稿、立即、定时、错峰） */
  upsert(raw: Record<string, unknown>): PubPost {
    const now = this.d.now();
    const f = this.file();
    const content = normalizeContent(raw.content, this.d.exists);
    const action: PubAction = raw.action === 'draft' ? 'draft' : 'publish';
    const sched: ScheduleInput = {
      mode: oneOf<ScheduleMode>((raw.schedule as any)?.mode, ['draft', 'now', 'at', 'stagger']) || 'draft',
      at: Number((raw.schedule as any)?.at) || undefined,
      gapMin: Number((raw.schedule as any)?.gapMin) || 0,
    };
    const seen = new Set<string>();
    const targets: PubTarget[] = [];
    for (const t of Array.isArray(raw.targets) ? raw.targets : []) {
      const platform = (t as any)?.platform;
      if (!isCreatorPlatformId(platform)) continue;
      // 同平台后加的账号：只认这个平台现有的；默认账号（= 平台 id）不写 accountId
      const want = String((t as any)?.accountId || '');
      const accountId = want && want !== platform && this.d.accountOk?.(platform, want) ? want : undefined;
      if (want && want !== platform && !accountId) throw new PubError('NO_ACCOUNT', i18nT('勾选的 {p0} 账号已经删除，请重新选择', { p0: platformLabel(platform) }));
      const key = accountId || platform;
      if (seen.has(key)) continue;
      seen.add(key);
      const opts = normalizeOpts(platform, (t as any)?.opts);
      targets.push({ platform, ...(accountId ? { accountId } : {}), opts, state: 'draft', route: routeOf(platform, accountId, content.kind, opts, action), updatedAt: now, history: [] });
    }
    if (!targets.length) throw new PubError('EMPTY', i18nT('先勾选要发布的平台'));
    const hasText = content.title || content.body || content.media.length;
    if (!hasText) throw new PubError('EMPTY', i18nT('内容是空的：先填标题、正文或选择媒体'));
    const rawSource = (raw.source && typeof raw.source === 'object' ? raw.source : {}) as Record<string, unknown>;
    const source: PubSource = {};
    for (const k of ['item', 'transcript', 'url', 'platform'] as const) if (typeof rawSource[k] === 'string' && rawSource[k]) source[k] = s(rawSource[k], 500);

    let post: PubPost;
    if (raw.id) {
      post = this.find(f, raw.id);
      const locked = post.targets.filter((t) => !['draft', 'scheduled', 'ready', 'failed', 'cancelled'].includes(t.state));
      if (locked.length) throw new PubError('LOCKED', i18nT('这条发布已有平台在准备或已发出，不能再改内容；可以「复制为新内容」后再改'));
      post.content = content;
      post.action = action;
      post.targets = targets;
      post.updatedAt = now;
      post.archived = false;
      if (Object.keys(source).length) post.source = source;
    } else {
      post = { id: `pub-${now.toString(36)}-${Math.random().toString(36).slice(2, 7)}`, createdAt: now, updatedAt: now, content, action, targets, ...(Object.keys(source).length ? { source } : {}) };
      f.posts.unshift(post);
    }
    this.schedule(post.targets, sched, now);
    if (sched.mode !== 'draft') this.assertValid(post);
    this.save(f);
    return post;
  }

  /** 复制为新的本地草稿（已发出的内容想改了再发一次） */
  duplicate(id: unknown): PubPost {
    const f = this.file();
    const src = this.find(f, id);
    const now = this.d.now();
    const post: PubPost = {
      id: `pub-${now.toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: now,
      updatedAt: now,
      content: JSON.parse(JSON.stringify(src.content)),
      action: src.action,
      targets: src.targets
        .filter((t) => !t.accountId || this.d.accountOk?.(t.platform, t.accountId))
        .map((t) => ({ platform: t.platform, ...(t.accountId ? { accountId: t.accountId } : {}), opts: JSON.parse(JSON.stringify(t.opts)), state: 'draft' as TargetState, route: t.route, updatedAt: now, history: [] })),
      ...(src.source ? { source: { ...src.source } } : {}),
    };
    f.posts.unshift(post);
    this.save(f);
    return post;
  }

  /** 草稿 / 失败 / 已取消的平台重新排期（N07 一键入队、N11 重新入队） */
  enqueue(id: unknown, sched: ScheduleInput, platforms?: unknown): PubPost {
    const f = this.file();
    const post = this.find(f, id);
    const want = this.pick(post, platforms, ['draft', 'failed', 'cancelled', 'drafted', 'scheduled', 'ready']);
    if (!want.length) throw new PubError('EMPTY', i18nT('没有可以排期的平台（等你点发布、待核对、已发出的平台不能重排）'));
    // 账号已经删除的行不能再排（排上了到点也派不出去）：要发请在编辑里改选账号
    const gone = want.find((t) => this.accountGone(t));
    if (gone) throw new PubError('NO_ACCOUNT', i18nT('勾选的 {p0} 账号已经删除，请重新选择', { p0: platformLabel(gone.platform) }));
    this.schedule(want, sched.mode === 'draft' ? { mode: 'now' } : sched, this.d.now());
    post.archived = false;
    post.updatedAt = this.d.now();
    this.assertValid(post, new Set(want.map(targetKey)));
    this.save(f);
    return post;
  }

  /** 立即发布（N11）：把这些平台改成「立即准备」 */
  publishNow(id: unknown, platforms?: unknown): PubPost {
    return this.enqueue(id, { mode: 'now' }, platforms);
  }

  /** 取消排期 / 放弃这次准备 */
  cancel(id: unknown, platforms?: unknown): PubPost {
    const f = this.file();
    const post = this.find(f, id);
    const want = this.pick(post, platforms, ['draft', 'scheduled', 'ready', 'handback', 'failed']);
    if (!want.length) throw new PubError('EMPTY', i18nT('没有可以取消的平台'));
    for (const t of want) { this.setState(t, 'cancelled'); delete t.at; }
    post.updatedAt = this.d.now();
    this.save(f);
    return post;
  }

  /** platforms：行的 key（平台 id = 默认账号那一行；账号 id = 后加的账号那一行） */
  private pick(post: PubPost, platforms: unknown, states: readonly TargetState[]): PubTarget[] {
    const only = Array.isArray(platforms) && platforms.length ? new Set(platforms.map(String)) : null;
    return post.targets.filter((t) => (!only || only.has(targetKey(t))) && states.includes(t.state));
  }

  /** 批量删除：还在准备 / 等你点发布 / 待核对的不删（结果没落定的记录要留着） */
  remove(ids: unknown): { removed: number; kept: number } {
    const want = new Set((Array.isArray(ids) ? ids : []).map(String));
    const f = this.file();
    let removed = 0;
    let kept = 0;
    f.posts = f.posts.filter((p) => {
      if (!want.has(p.id)) return true;
      if (p.targets.some((t) => ACTIVE_STATES.includes(t.state))) { kept += 1; return true; }
      removed += 1;
      return false;
    });
    this.save(f);
    return { removed, kept };
  }

  /** 按状态清理（软归档）：所有平台都处在所选状态的发布移到「已归档」，可恢复 */
  archiveByState(states: unknown): number {
    const want = new Set((Array.isArray(states) ? states : []).filter((x): x is TargetState => DONE_STATES.includes(x as TargetState) || x === 'draft'));
    if (!want.size) throw new PubError('EMPTY', i18nT('先选要清理的状态'));
    const f = this.file();
    let n = 0;
    for (const p of f.posts) {
      if (p.archived) continue;
      if (p.targets.every((t) => want.has(t.state))) { p.archived = true; p.updatedAt = this.d.now(); n += 1; }
    }
    this.save(f);
    return n;
  }

  setArchived(ids: unknown, archived: boolean): number {
    const want = new Set((Array.isArray(ids) ? ids : []).map(String));
    const f = this.file();
    let n = 0;
    for (const p of f.posts) {
      if (!want.has(p.id)) continue;
      if (archived && p.targets.some((t) => ACTIVE_STATES.includes(t.state))) continue;
      p.archived = archived;
      p.updatedAt = this.d.now();
      n += 1;
    }
    this.save(f);
    return n;
  }

  /** 清空已归档 */
  purgeArchived(): number {
    const f = this.file();
    const before = f.posts.length;
    f.posts = f.posts.filter((p) => !p.archived);
    this.save(f);
    return before - f.posts.length;
  }

  /** 准备了太久没回音的（界面关了 / 崩了）：标失败，不自动重来 */
  recoverStale(): number {
    const f = this.file();
    const now = this.d.now();
    let n = 0;
    for (const p of f.posts) {
      for (const t of p.targets) {
        if (t.state === 'preparing' && now - (t.preparedAt || t.updatedAt) > PREPARING_STALE_MS) {
          this.setState(t, 'failed', i18nT('准备过程中断（应用被关闭或界面刷新），没有提交任何内容；可以重新准备'));
          n += 1;
        }
      }
    }
    if (n) this.save(f);
    return n;
  }

  /** 这一行的账号还在不在（默认账号那一行没有 accountId，总是在） */
  private accountGone(t: PubTarget): boolean {
    return !!t.accountId && !this.d.accountOk?.(t.platform, t.accountId);
  }

  /**
   * 账号删掉了：它还没开始准备的行（已排期 / 待准备）改成已取消，写明原因（记录里看得到）。
   * accountId 不给 = 把所有账号已经不在的行都清掉（升级前删掉的账号留下的行，到点检查时顺带收拾）。
   */
  cancelForAccount(accountId?: string): number {
    const f = this.file();
    let n = 0;
    for (const p of f.posts) {
      for (const t of p.targets) {
        if (t.state !== 'scheduled' && t.state !== 'ready') continue;
        if (accountId ? t.accountId !== accountId : !this.accountGone(t)) continue;
        this.setState(t, 'cancelled', i18nT('{p0} 的这个账号已经删除，这一行的排期已取消（没有发出任何内容）；要发请在编辑里改选账号后重新排期', { p0: platformLabel(t.platform) }));
        delete t.at;
        p.updatedAt = this.d.now();
        n += 1;
      }
    }
    if (n) this.save(f);
    return n;
  }

  /** 到点的排期（按时间先后）。账号已删除的行不再派出去（顺带改成已取消），免得每分钟反复派、把别的排期挤掉 */
  due(): DueItem[] {
    this.recoverStale();
    this.cancelForAccount();
    const now = this.d.now();
    const out: DueItem[] = [];
    for (const p of this.file().posts) {
      if (p.archived) continue;
      for (const t of p.targets) {
        if (t.state !== 'scheduled' || !t.at || t.at > now || this.accountGone(t)) continue;
        out.push({ id: p.id, platform: t.platform, ...(t.accountId ? { accountId: t.accountId } : {}), at: t.at, title: p.content.title || p.content.body.slice(0, 30) });
      }
    }
    return out.sort((a, b) => a.at - b.at);
  }

  /** 同一平台、同一份内容最近准备过 / 发过（别的发布记录里；excludeId = 本条自己） */
  /** 防重按账号：同一个账号 24 小时内发过同样内容才算重复（矩阵里不同账号发同一条是正常的） */
  dupFor(content: PubContent, platform: CreatorPlatformId, opts: PubOpts, excludeId?: string, accountId?: string): DupInfo | null {
    const hash = contentHash(platform, content, opts);
    const now = this.d.now();
    const key = accountId || platform;
    for (const p of this.file().posts) {
      if (p.id === excludeId) continue;
      for (const x of p.targets) {
        if (targetKey(x) !== key || !DUP_STATES.includes(x.state) || x.hash !== hash) continue;
        const at = x.preparedAt || x.updatedAt;
        if (now - at <= DUP_WINDOW_MS) return { id: p.id, title: p.content.title || p.content.body.slice(0, 30), platform: x.platform, ...(x.accountId ? { accountId: x.accountId } : {}), state: x.state, at };
      }
    }
    return null;
  }

  /**
   * 发布页被占（N15）：同一平台上另一条发布正在准备 / 等你点发布 —— 它的发布页（同一个标签 / 同一个外部 Chrome 窗口）还开着，
   * 这时再准备会把你填到一半的页面换掉。'review'（你已经点了发布）不算占用。
   */
  /** key：账号 id / 平台 id —— 每个账号有自己的发布页标签，只和同一个账号的别的发布冲突 */
  busyFor(id: unknown, key: CreatorPlatformId | string): { id: string; title: string; state: TargetState; route: PublishRoute } | null {
    for (const p of this.file().posts) {
      if (p.id === id || p.archived) continue;
      const t = p.targets.find((x) => targetKey(x) === key && (x.state === 'preparing' || x.state === 'handback'));
      if (t) return { id: p.id, title: p.content.title || p.content.body.slice(0, 30), state: t.state, route: t.route };
    }
    return null;
  }

  /**
   * 开始准备一个平台（立即 / 到点）。先防重：最近准备过 / 发过同样内容就不动，交给你确认（force）。
   * 风控冷却的判断在调用方（core.gate）先做。
   */
  claim(id: unknown, platform: unknown, force = false): ClaimResult {
    const f = this.file();
    const post = this.find(f, id);
    const t = this.target(post, platform);
    if (!['scheduled', 'ready', 'handback', 'failed', 'drafted'].includes(t.state)) {
      throw new PubError('BAD_STATE', i18nT('这个平台现在不能准备（{p0}）', { p0: stateLabel(t.state) }));
    }
    if (this.accountGone(t)) {
      // 记成未完成（终态，写明原因）：不再留在排期里每分钟被派一次
      const msg = i18nT('这一行的 {p0} 账号已经删除，没有准备', { p0: platformLabel(t.platform) });
      this.setState(t, 'failed', msg);
      delete t.at;
      post.updatedAt = this.d.now();
      this.save(f);
      throw new PubError('NO_ACCOUNT', msg);
    }
    this.assertValid(post, new Set([targetKey(t)]), false);
    if (!force) {
      const dup = this.dupFor(post.content, t.platform, t.opts, post.id, t.accountId);
      if (dup) return { ok: false, duplicate: dup };
    }
    t.route = routeOf(t.platform, t.accountId, post.content.kind, t.opts, post.action);
    t.hash = contentHash(t.platform, post.content, t.opts);
    t.preparedAt = this.d.now();
    delete t.diag;
    this.setState(t, 'preparing', force ? i18nT('你确认了要再准备一次') : undefined);
    post.updatedAt = this.d.now();
    this.save(f);
    return { ok: true, post, target: t };
  }

  /** 状态推进（准备结果、你点了发布、核对结果…） */
  mark(id: unknown, platform: unknown, state: unknown, extra: { note?: unknown; runId?: unknown; waitReason?: unknown } = {}): PubPost {
    const f = this.file();
    const post = this.find(f, id);
    const t = this.target(post, platform);
    const next = oneOf(state, TARGET_STATES);
    if (!next || next === 'preparing') throw new PubError('BAD_STATE', i18nT('状态不对'));
    if (next !== t.state && !NEXT[t.state].includes(next)) {
      throw new PubError('BAD_STATE', i18nT('{p0} 现在是「{p1}」，不能直接改成「{p2}」', { p0: platformLabel(t.platform), p1: stateLabel(t.state), p2: stateLabel(next) }));
    }
    const note = extra.note === undefined ? undefined : s(extra.note, 500);
    if (next !== t.state || note !== undefined) this.setState(t, next, note);
    if (typeof extra.runId === 'string' && extra.runId) t.runId = s(extra.runId, 80);
    if (next === 'scheduled' && typeof extra.waitReason === 'string') t.waitReason = s(extra.waitReason, 300);
    post.updatedAt = this.d.now();
    this.save(f);
    return post;
  }

  /** 到点了但现在不能准备（风控冷却）：留在排期里，写明原因 */
  setWait(id: unknown, platform: unknown, reason: string): void {
    const f = this.file();
    const post = this.find(f, id);
    const t = this.target(post, platform);
    if (t.state !== 'scheduled') return;
    t.waitReason = reason.slice(0, 300);
    t.updatedAt = this.d.now();
    this.save(f);
  }

  /** 宿主发布任务（国内四平台）的平台结果同步回来：已发布 / 待核对 / 失败 */
  syncRun(runId: unknown, rows: unknown): number {
    const id = String(runId || '');
    if (!id) return 0;
    const list = (Array.isArray(rows) ? rows : []).slice(0, 20) as Array<Record<string, unknown>>;
    const f = this.file();
    let n = 0;
    for (const p of f.posts) {
      for (const t of p.targets) {
        // 宿主发布任务只用默认浏览器分区：只同步默认账号那一行
        if (t.runId !== id || t.accountId) continue;
        const row = list.find((r) => r && r.id === t.platform);
        if (!row) continue;
        const map: Record<string, TargetState> = { published: 'published', unconfirmed: 'review', failed: 'failed' };
        const next = map[String(row.state)];
        if (!next || next === t.state || !['preparing', 'handback', 'review'].includes(t.state)) continue;
        if (next === 'failed' && t.state === 'review') continue;
        if (!NEXT[t.state].includes(next)) continue;
        this.setState(t, next, typeof row.error === 'string' ? s(row.error, 300) : undefined);
        p.updatedAt = this.d.now();
        n += 1;
      }
    }
    if (n) this.save(f);
    return n;
  }

  setDiag(id: unknown, platform: unknown, diag: PubDiag): PubPost {
    const f = this.file();
    const post = this.find(f, id);
    const t = this.target(post, platform);
    t.diag = diag;
    t.updatedAt = this.d.now();
    this.save(f);
    return post;
  }

  setMirror(id: string, mirrorId: string): void {
    const f = this.file();
    const post = f.posts.find((p) => p.id === id);
    if (!post) return;
    post.mirrorId = mirrorId;
    this.save(f);
  }

  setYtChannels(channels: YtChannel[]): PubFile['yt'] {
    const f = this.file();
    f.yt = { channels: channels.slice(0, 50), fetchedAt: this.d.now(), current: channels.some((c) => c.name === f.yt.current) ? f.yt.current : channels[0]?.name };
    this.save(f);
    return f.yt;
  }

  setYtCurrent(name: unknown): PubFile['yt'] {
    const f = this.file();
    const n = String(name || '');
    if (!f.yt.channels.some((c) => c.name === n)) throw new PubError('NOT_FOUND', i18nT('频道列表里没有这个频道，先读取一次频道列表'));
    f.yt.current = n;
    this.save(f);
    return f.yt;
  }

  /** 概览 / 菜单角标用的小摘要 */
  summary(): NonNullable<HubExt['publish']> {
    const groups = new Map<string, { id: string; title: string; at: number; platforms: string[] }>();
    let running = 0;
    let review = 0;
    for (const p of this.file().posts) {
      if (p.archived) continue;
      for (const t of p.targets) {
        if (t.state === 'preparing') running += 1;
        if (t.state === 'handback' || t.state === 'review') review += 1;
        if (t.state === 'scheduled' && t.at && !this.accountGone(t)) {
          const key = `${p.id}:${t.at}`;
          const g = groups.get(key) || { id: key, title: p.content.title || p.content.body.slice(0, 30), at: t.at, platforms: [] };
          if (!g.platforms.includes(t.platform)) g.platforms.push(t.platform);
          groups.set(key, g);
        }
      }
    }
    return { scheduled: [...groups.values()].sort((a, b) => a.at - b.at).slice(0, 12), running, review };
  }
}

/**
 * 这一行走哪条发布路线：默认账号照平台规则；同平台后加的账号一律「打开发布页 + 照清单填」——
 * 宿主的自动上传（publishRun）与 Meta 放视频都在默认浏览器分区里跑，不能代后加的账号登录，绝不拿默认账号去发。
 */
export function routeOf(platform: CreatorPlatformId, accountId: string | undefined, kind: PubContent['kind'], opts: PubOpts, action: PubAction): PublishRoute {
  return accountId ? 'manual' : routeFor(platform, kind, opts, action);
}
