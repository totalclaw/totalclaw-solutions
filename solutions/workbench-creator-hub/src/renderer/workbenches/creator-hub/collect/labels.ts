/**
 * 关键词采集 / 监控增强 / 弹幕 · 渲染层共用的文案与小工具（类型来自主进程 collect/types.ts，只 import type）。
 */
import { t as i18nT } from '../../../i18n';
import type {
  CollectJob, CollectKind, CollectPeriod, CollectSort, CollectStopReason, CollectUnit, FilterCaps, FilterHow, ItemKind, YtDuration,
} from '../../../../main/services/creatorHub/collect/types';

export type {
  CollectItem, CollectJob, CollectKind, CollectPeriod, CollectSort, CollectStep, CollectUnit, DanmakuRecord, DanmakuTarget, DetectedTarget,
  FilterCaps, MonitorExtra, MonitorFilters, MonitorIngestResult, MonitorPlan, MonitorRecord, MonitorRunSummary, YtDuration,
} from '../../../../main/services/creatorHub/collect/types';

/** 采集结果在内置浏览器里单独一个标签（别人的公开内容不进你本人的读作品标签） */
export const COLLECT_CONTEXT = 'creator-hub-collect';

export function sortLabel(s: CollectSort): string {
  return s === 'latest' ? i18nT('最新发布') : s === 'likes' ? i18nT('最多点赞') : i18nT('综合排序');
}
export function periodLabel(p: CollectPeriod): string {
  return p === 'day' ? i18nT('一天内') : p === 'week' ? i18nT('一周内') : p === 'halfyear' ? i18nT('半年内') : i18nT('不限时间');
}
export function kindLabel(k: CollectKind | ItemKind): string {
  return k === 'video' ? i18nT('视频') : k === 'images' ? i18nT('图集') : k === 'unknown' ? i18nT('未确认') : i18nT('不限类型');
}
export function durationLabel(d: YtDuration): string {
  return d === 'short' ? i18nT('4 分钟以内') : d === 'medium' ? i18nT('4–20 分钟') : d === 'long' ? i18nT('20 分钟以上') : i18nT('不限时长');
}
export function howLabel(h: FilterHow): string {
  return h === 'url' ? i18nT('平台搜索页自带') : h === 'local' ? i18nT('读回后按核实过的内容筛') : i18nT('平台不支持');
}

/** 某个平台在当前筛选下怎么处理（界面提示用） */
export function capNotes(caps: FilterCaps, o: { sort: CollectSort; period: CollectPeriod; kind: CollectKind; minLikes: number }): string[] {
  const out: string[] = [];
  if (o.sort !== 'default') {
    if (caps.sort === 'none') out.push(i18nT('排序：平台网页搜索没有，按页面默认顺序'));
    else if (o.sort === 'likes' && caps.likesSortAlt === 'plays') out.push(i18nT('排序：没有「最多点赞」，用「最多播放」代替'));
    else if (o.sort === 'likes' && caps.likesSortAlt === 'views') out.push(i18nT('排序：没有「最多点赞」，用「观看次数」代替'));
    else if (o.sort === 'likes' && caps.likesSortAlt === 'top') out.push(i18nT('排序：用「热门」代替「最多点赞」'));
  }
  if (o.period !== 'any') {
    if (caps.period === 'local') out.push(i18nT('时间：读回后按页面上的发布时间筛，看不出时间的不收'));
    else if (o.period === 'halfyear' && caps.halfyearAlt) out.push(i18nT('时间：平台只有「今年」，读回后再按半年筛'));
  }
  if (o.kind !== 'any') {
    const h = o.kind === 'video' ? caps.video : caps.images;
    if (h === 'none') out.push(i18nT('类型：平台没有这种内容，这个平台会跳过'));
    else if (h === 'local') out.push(i18nT('类型：读回后按链接和页面字样判断，看不出的不收'));
  }
  if (o.minLikes > 0 && caps.minLikes === 'local') out.push(i18nT('点赞门槛：读回后按页面上核实过的点赞数筛，核实不了的不收'));
  return out;
}

export function stopReasonLabel(r?: CollectStopReason): string {
  switch (r) {
    case 'cancel': return i18nT('已取消');
    case 'risk': return i18nT('平台要求验证，已停下');
    case 'error': return i18nT('出错停下');
    case 'interrupted': return i18nT('上次没跑完');
    case 'wait': return i18nT('等限速 / 冷却');
    default: return '';
  }
}

export function jobStateLabel(j: Pick<CollectJob, 'state' | 'stopReason'>): string {
  if (j.state === 'running') return i18nT('采集中');
  if (j.state === 'done') return i18nT('已完成');
  if (j.state === 'stopped') return stopReasonLabel(j.stopReason) || i18nT('已停止');
  return i18nT('未开始');
}

export function jobChip(j: Pick<CollectJob, 'state' | 'stopReason'>): string {
  if (j.state === 'running') return 'new';
  if (j.state === 'done') return 'logged_in';
  if (j.state === 'stopped') return j.stopReason === 'risk' || j.stopReason === 'error' ? 'failed' : 'warn';
  return '';
}

export function unitStateLabel(u: CollectUnit): string {
  switch (u.state) {
    case 'running': return i18nT('读取中');
    case 'done':
      return u.note === 'cap' ? i18nT('到上限') : u.note === 'stagnant' ? i18nT('到底了') : u.note === 'format' ? i18nT('部分整理失败') : i18nT('完成');
    case 'failed': return i18nT('失败');
    case 'skipped': return i18nT('平台不支持，已跳过');
    default: return u.screensDone ? i18nT('读到第 {n} 屏', { n: u.screensDone }) : i18nT('待采');
  }
}

export function skipLabel(k: string): string {
  switch (k) {
    case 'likes': return i18nT('点赞不够或核实不了');
    case 'comments': return i18nT('评论不够或核实不了');
    case 'date': return i18nT('不在时间范围或看不出时间');
    case 'kind': return i18nT('类型不符或看不出类型');
    case 'include': return i18nT('不含要求的词');
    case 'exclude': return i18nT('含排除词');
    case 'time': return i18nT('不在视频时间段');
    case 'length': return i18nT('长度不符');
    default: return k;
  }
}

export function unverifiedLabel(f: string): string {
  return f === 'likes' ? i18nT('点赞') : f === 'comments' ? i18nT('评论') : f === 'plays' ? i18nT('播放') : f === 'authorId' ? i18nT('作者 ID') : f;
}

/** 等一会儿（可取消：每半秒看一次） */
export async function sleepCancellable(ms: number, cancelled: () => boolean): Promise<void> {
  const until = Date.now() + Math.max(0, ms);
  while (Date.now() < until) {
    if (cancelled()) return;
    await new Promise((r) => setTimeout(r, Math.min(500, until - Date.now())));
  }
}

/** 视频内时间「1:23」「01:02:03」或纯秒数 → 秒；空或认不出返回 undefined */
export function parseClock(raw: unknown): number | undefined {
  const s = String(raw ?? '').trim();
  if (!s) return undefined;
  if (/^\d+$/.test(s)) return Number(s);
  const m = /^(?:(\d{1,2}):)?(\d{1,3}):(\d{2})$/.exec(s);
  if (!m || Number(m[3]) >= 60) return undefined;
  return (m[1] ? Number(m[1]) * 3600 : 0) + Number(m[2]) * 60 + Number(m[3]);
}

export function fmtClock(sec: number | null | undefined): string {
  if (sec === null || sec === undefined || !Number.isFinite(sec) || sec < 0) return '';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  const p = (n: number) => String(n).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`;
}
