/**
 * 关键词采集 · 平台公开搜索页地址（带平台自带的筛选参数）。纯函数，主进程与渲染层共用（不 import electron / i18n）。
 *
 * 地址一律从平台定义里的 urls.search 模板派生（E2E 时换成本机假页面也照样成立），筛选只用平台搜索页自己认的网址参数：
 *   - 抖音：sort_type（综合 0 / 最多点赞 1 / 最新 2）、publish_time（1 / 7 / 180 天）；
 *   - B 站：/video 分区、order（pubdate / click）、pubtime_begin_s / pubtime_end_s；
 *   - X：f=live / top，搜索算子 since: / filter:videos / filter:images / min_faves:（关键词里已经写了的不重复加）；
 *   - YouTube：sp 参数（排序、上传时间、类型、时长，按 YouTube 搜索筛选的标准编码自己拼）；
 *   - Facebook：/search/videos、/search/photos；TikTok：/search/video；Instagram：话题页（#hashtag）。
 * 平台没有的选项不硬凑：能在读回后按核实过的内容筛的就本地筛（local），筛不了的标「不支持」（none）。
 */
import type { CreatorPlatformDef, CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import { searchUrl } from '../../../../shared/creatorHub/platforms';
import type { CollectKind, CollectPeriod, FilterCaps, SearchOptions } from './types';

const DAY = 86_400_000;

export const PERIOD_DAYS: Record<Exclude<CollectPeriod, 'any'>, number> = { day: 1, week: 7, halfyear: 180 };

const L: FilterCaps = { sort: 'none', period: 'local', video: 'local', images: 'local', minLikes: 'local' };

/** 各平台的筛选能力（没有网页版公开搜索的平台返回 null） */
export const FILTER_CAPS: Partial<Record<CreatorPlatformId, FilterCaps>> = {
  douyin: { sort: 'url', period: 'url', video: 'local', images: 'local', minLikes: 'local' },
  xiaohongshu: { ...L },
  rednote: { ...L },
  kuaishou: { ...L, images: 'none' },
  tiktok: { ...L, video: 'url' },
  bilibili: { sort: 'url', period: 'url', video: 'url', images: 'none', minLikes: 'local', likesSortAlt: 'plays' },
  instagram: { ...L, hashtag: true },
  twitter: { sort: 'url', period: 'url', video: 'url', images: 'url', minLikes: 'url', likesSortAlt: 'top', operators: true },
  facebook: { ...L, video: 'url', images: 'url' },
  youtube: { sort: 'url', period: 'url', video: 'url', images: 'none', minLikes: 'local', likesSortAlt: 'views', halfyearAlt: true, duration: true },
};

export function filterCaps(platform: CreatorPlatformId | string): FilterCaps | null {
  return FILTER_CAPS[platform as CreatorPlatformId] || null;
}

/** 这个平台能不能按这种类型采（images 在 B 站 / YouTube / 快手没有） */
export function kindSupported(platform: CreatorPlatformId | string, kind: CollectKind): boolean {
  const c = filterCaps(platform);
  if (!c) return false;
  if (kind === 'any') return true;
  return (kind === 'video' ? c.video : c.images) !== 'none';
}

/** Instagram 话题：去掉 #、空白和标点（话题页地址只认一个连续词） */
export function hashtagOf(keyword: string): string {
  return String(keyword || '')
    .normalize('NFKC')
    .replace(/^[#＃]+/, '')
    .replace(/[\s#＃.,，。!！?？:：;；'"“”‘’()（）[\]【】/\\|@&*+=~`^%$<>{}-]+/g, '')
    .slice(0, 80);
}

function ymd(ts: number): string {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}`;
}

/** X 搜索词：关键词原样（含你自己写的算子 / #话题），再按筛选补算子（已写过的同类算子不重复加） */
export function xQuery(keyword: string, o: SearchOptions, now: number): string {
  const q = String(keyword || '').trim();
  const parts = [q];
  if (o.period !== 'any' && !/\bsince:/i.test(q)) parts.push(`since:${ymd(now - PERIOD_DAYS[o.period] * DAY)}`);
  if (o.kind !== 'any' && !/\bfilter:(videos|images|media|native_video)\b/i.test(q)) parts.push(o.kind === 'video' ? 'filter:videos' : 'filter:images');
  if (o.minLikes > 0 && !/\bmin_faves:/i.test(q)) parts.push(`min_faves:${Math.floor(o.minLikes)}`);
  return parts.join(' ');
}

// ── YouTube sp：搜索筛选的标准 protobuf 编码（字段 1 = 排序；字段 2 = 筛选{1 上传时间, 2 类型, 3 时长}） ──

function varint(n: number): number[] {
  const out: number[] = [];
  let v = Math.max(0, Math.floor(n));
  do {
    let b = v & 0x7f;
    v = Math.floor(v / 128);
    if (v > 0) b |= 0x80;
    out.push(b);
  } while (v > 0);
  return out;
}

function b64(bytes: number[]): string {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let s = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const [a, b = 0, c = 0] = [bytes[i], bytes[i + 1], bytes[i + 2]];
    const n = (a << 16) | (b << 8) | c;
    s += A[(n >> 18) & 63] + A[(n >> 12) & 63] + (i + 1 < bytes.length ? A[(n >> 6) & 63] : '=') + (i + 2 < bytes.length ? A[n & 63] : '=');
  }
  return s;
}

/** YouTube 搜索 sp 参数；没有任何筛选返回 '' */
export function youtubeSp(o: SearchOptions): string {
  const sort = o.sort === 'latest' ? 2 : o.sort === 'likes' ? 3 : 0;
  const filter: number[] = [];
  const upload = o.period === 'day' ? 2 : o.period === 'week' ? 3 : o.period === 'halfyear' ? 5 : 0;
  if (upload) filter.push(0x08, ...varint(upload));
  if (o.kind === 'video') filter.push(0x10, ...varint(1));
  const dur = o.ytDuration === 'short' ? 1 : o.ytDuration === 'long' ? 2 : o.ytDuration === 'medium' ? 3 : 0;
  if (dur) filter.push(0x18, ...varint(dur));
  const bytes: number[] = [];
  if (sort) bytes.push(0x08, ...varint(sort));
  if (filter.length) bytes.push(0x12, ...varint(filter.length), ...filter);
  return bytes.length ? b64(bytes) : '';
}

function withPath(u: URL, from: RegExp, to: string): void {
  if (from.test(u.pathname)) u.pathname = u.pathname.replace(from, to);
}

/**
 * 关键词 + 筛选 → 平台公开搜索页地址。平台没有网页搜索、或这个平台不支持所选类型时返回 ''。
 * now 用于「近 N 天」换算成平台参数（B 站时间戳、X 的 since: 日期）。
 */
export function buildSearchUrl(def: Pick<CreatorPlatformDef, 'id' | 'urls'>, keyword: string, o: SearchOptions, now: number): string {
  const caps = filterCaps(def.id);
  const kw = String(keyword || '').trim();
  if (!caps || !def.urls.search || !kw) return '';
  if (!kindSupported(def.id, o.kind)) return '';
  if (def.id === 'instagram') {
    const tag = hashtagOf(kw);
    return tag ? def.urls.search.replace('{q}', encodeURIComponent(tag)) : '';
  }
  const raw = searchUrl(def, def.id === 'twitter' ? xQuery(kw, o, now) : kw);
  if (!raw) return '';
  let u: URL;
  try { u = new URL(raw); } catch { return raw; }
  const sp = u.searchParams;
  switch (def.id) {
    case 'douyin':
      if (o.sort !== 'default') sp.set('sort_type', o.sort === 'likes' ? '1' : '2');
      if (o.period !== 'any') sp.set('publish_time', String(PERIOD_DAYS[o.period]));
      break;
    case 'bilibili':
      if (o.kind === 'video') withPath(u, /\/all\/?$/, '/video');
      if (o.sort !== 'default') sp.set('order', o.sort === 'latest' ? 'pubdate' : 'click');
      if (o.period !== 'any') {
        const end = Math.floor(now / 1000);
        sp.set('pubtime_begin_s', String(end - PERIOD_DAYS[o.period] * 86_400));
        sp.set('pubtime_end_s', String(end));
      }
      break;
    case 'twitter':
      if (o.sort === 'latest') sp.set('f', 'live');
      else if (o.sort === 'likes') sp.set('f', 'top');
      else sp.delete('f');
      break;
    case 'youtube': {
      const v = youtubeSp(o);
      if (v) sp.set('sp', v);
      break;
    }
    case 'facebook':
      if (o.kind === 'video') withPath(u, /\/search\/posts\/?$/, '/search/videos');
      else if (o.kind === 'images') withPath(u, /\/search\/posts\/?$/, '/search/photos');
      break;
    case 'tiktok':
      if (o.kind === 'video') withPath(u, /\/search\/?$/, '/search/video');
      break;
    default:
      break;
  }
  return u.toString();
}
