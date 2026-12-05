/**
 * 链接下载 · 可续传的单文件下载（纯 Node，fetch 由调用方注入：生产是你本人内置浏览器分区的会话）。
 *
 *   - 先写 <目标>.part，完成后改名；失败时 .part 留着，下次重试带 Range 从断点接着下；
 *   - 服务器不认 Range（回 200）或总长度变了（换了文件）就从头下，不拼接两份不同的文件；
 *   - 不是视频 / 图片（登录页、接口 JSON）不存；超过上限就停；
 *   - 保存的是页面本身在播放 / 显示的那个文件，不做任何去水印处理。
 */
import { createWriteStream, existsSync, mkdirSync, renameSync, rmSync, statSync } from 'node:fs';
import { dirname, extname } from 'node:path';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { t as i18nT } from '@totalclaw/i18n';
import { userFacingError } from '../../../utils/userFacingError';

export type SessionFetch = (url: string, init?: Record<string, unknown>) => Promise<Response>;

export class DownloadFailed extends Error {
  constructor(message: string, public readonly dest: string, public readonly bytes: number, public readonly total?: number, public readonly cancelled = false) {
    super(message);
  }
}

const TYPE_EXT: Array<[RegExp, string]> = [
  [/video\/mp4/i, '.mp4'],
  [/video\/quicktime/i, '.mov'],
  [/video\/webm/i, '.webm'],
  [/image\/jpe?g/i, '.jpg'],
  [/image\/png/i, '.png'],
  [/image\/webp/i, '.webp'],
  [/image\/gif/i, '.gif'],
  [/image\/avif/i, '.avif'],
  [/image\/heic/i, '.heic'],
];

export function extForType(contentType: string, url: string, fallback: string): string {
  for (const [re, ext] of TYPE_EXT) if (re.test(contentType)) return ext;
  try {
    const e = extname(new URL(url).pathname).toLowerCase();
    if (/^\.(mp4|mov|webm|m4v|jpg|jpeg|png|webp|gif|avif|heic)$/.test(e)) return e === '.jpeg' ? '.jpg' : e;
  } catch { /* 交给 fetch 报错 */ }
  return fallback;
}

/** 同名文件已存在：加 (2)、(3)… */
export function uniquePath(path: string): string {
  if (!existsSync(path) && !existsSync(`${path}.part`)) return path;
  const ext = extname(path);
  const stem = path.slice(0, path.length - ext.length);
  for (let i = 2; i < 1000; i += 1) {
    const p = `${stem} (${i})${ext}`;
    if (!existsSync(p) && !existsSync(`${p}.part`)) return p;
  }
  return `${stem}-${Date.now()}${ext}`;
}

/** Content-Range: bytes 100-199/1000 → { start: 100, total: 1000 } */
export function parseContentRange(v: string | null): { start: number; total?: number } | null {
  const m = /^bytes\s+(\d+)-(\d+)\/(\d+|\*)$/i.exec(String(v || '').trim());
  if (!m) return null;
  return { start: Number(m[1]), ...(m[3] !== '*' ? { total: Number(m[3]) } : {}) };
}

const NOT_MEDIA = /text\/html|application\/json|text\/plain|application\/xml|text\/xml|application\/javascript/i;

export interface FetchFileInput {
  url: string;
  /** 已确定的目标文件（重试时用上次的）；不给就按 destBase + 内容类型补扩展名 */
  dest?: string;
  destBase?: string;
  /** 扩展名猜不出时用 */
  fallbackExt?: string;
  referer?: string;
  /** 上次下到一半时记下的总长度：这次总长度对不上就从头下 */
  expectedTotal?: number;
  /** 只收这一类（video / image），防止页面给的地址实际是别的东西 */
  accept: 'video' | 'image' | 'media';
}

export interface FetchFileOptions {
  maxBytes: number;
  timeoutMs?: number;
  signal?: AbortSignal;
  onProgress?: (bytes: number, total?: number) => void;
}

export async function fetchFile(fetchFn: SessionFetch, input: FetchFileInput, opts: FetchFileOptions): Promise<{ path: string; bytes: number; total?: number; resumed: boolean }> {
  if (!/^https?:\/\//i.test(input.url)) throw new DownloadFailed(i18nT('不是可保存的网络地址'), input.dest || '', 0);
  const ctrl = new AbortController();
  const onAbort = () => ctrl.abort();
  opts.signal?.addEventListener('abort', onAbort);
  const timer = setTimeout(() => ctrl.abort(), opts.timeoutMs ?? 20 * 60_000);
  let dest = input.dest || '';
  let bytes = 0;
  let total: number | undefined;
  try {
    const partBytes = dest && existsSync(`${dest}.part`) ? statSync(`${dest}.part`).size : 0;
    const headers: Record<string, string> = {};
    if (partBytes > 0) headers.Range = `bytes=${partBytes}-`;
    let res: Response;
    try {
      res = await fetchFn(input.url, { signal: ctrl.signal, headers, ...(input.referer ? { referrer: input.referer } : {}) });
    } catch (e) {
      throw new DownloadFailed(opts.signal?.aborted ? i18nT('已取消') : i18nT('连不上文件地址：{p0}', { p0: userFacingError(e, i18nT('操作失败，请稍后重试')) }), dest, partBytes, input.expectedTotal, !!opts.signal?.aborted);
    }
    if (res.status === 416 && partBytes > 0 && dest) {
      // 断点已经是整个文件：直接收尾
      renameSync(`${dest}.part`, dest);
      return { path: dest, bytes: partBytes, total: partBytes, resumed: true };
    }
    if (!res.ok || !res.body) throw new DownloadFailed(i18nT('平台返回 {p0}，没有保存（地址可能已过期，重新打开作品页再试）', { p0: res.status }), dest, partBytes, input.expectedTotal);
    const type = res.headers.get('content-type') || '';
    if (NOT_MEDIA.test(type)) throw new DownloadFailed(i18nT('地址返回的不是视频 / 图片文件，没有保存'), dest, partBytes, input.expectedTotal);
    if (input.accept === 'video' && /^image\//i.test(type)) throw new DownloadFailed(i18nT('地址返回的是图片，不是视频'), dest, partBytes, input.expectedTotal);
    if (input.accept === 'image' && /^video\//i.test(type)) throw new DownloadFailed(i18nT('地址返回的是视频，不是图片'), dest, partBytes, input.expectedTotal);

    let append = false;
    if (res.status === 206 && partBytes > 0) {
      const cr = parseContentRange(res.headers.get('content-range'));
      const sameFile = cr && cr.start === partBytes && (input.expectedTotal === undefined || cr.total === undefined || cr.total === input.expectedTotal);
      if (sameFile) {
        append = true;
        total = cr?.total;
      } else {
        // 断点对不上（换了文件 / 服务器给的区间不对）：丢掉旧的半截，重新从头下一次（这次响应不是从 0 开始，不能用）
        try { await res.body.cancel(); } catch { /* 已经关了 */ }
        rmSync(`${dest}.part`, { force: true });
        clearTimeout(timer);
        opts.signal?.removeEventListener('abort', onAbort);
        return fetchFile(fetchFn, { ...input, expectedTotal: undefined }, opts);
      }
    } else {
      // 200：服务器不认 Range（或本来就没有断点）—— 从头写，旧的半截被覆盖
      const declared = Number(res.headers.get('content-length') || 0);
      total = declared > 0 ? declared : undefined;
    }
    if ((total ?? 0) > opts.maxBytes) throw new DownloadFailed(i18nT('文件超过 {p0} MB，没有保存', { p0: Math.round(opts.maxBytes / 1024 ** 2) }), dest, 0);

    if (!dest) {
      const ext = extForType(type, input.url, input.fallbackExt || (input.accept === 'image' ? '.jpg' : '.mp4'));
      dest = uniquePath(`${input.destBase}${ext}`);
    }
    mkdirSync(dirname(dest), { recursive: true });
    const part = `${dest}.part`;
    bytes = append ? partBytes : 0;
    const start = bytes;
    let lastTick = 0;
    const counter = new Transform({
      transform(chunk: Buffer, _enc, cb) {
        bytes += chunk.length;
        if (bytes > opts.maxBytes) {
          cb(new Error(i18nT('文件超过 {p0} MB，没有保存', { p0: Math.round(opts.maxBytes / 1024 ** 2) })));
          return;
        }
        const now = Date.now();
        if (opts.onProgress && now - lastTick > 400) {
          lastTick = now;
          opts.onProgress(bytes, total);
        }
        cb(null, chunk);
      },
    });
    try {
      await pipeline(Readable.fromWeb(res.body as any), counter, createWriteStream(part, { flags: append ? 'a' : 'w' }));
    } catch (e) {
      const cancelled = !!opts.signal?.aborted;
      const msg = cancelled ? i18nT('已取消') : (e as Error)?.message || String(e);
      if (bytes > opts.maxBytes) rmSync(part, { force: true });
      throw new DownloadFailed(msg, dest, bytes > opts.maxBytes ? 0 : bytes, total, cancelled);
    }
    if (bytes === 0) {
      rmSync(part, { force: true });
      throw new DownloadFailed(i18nT('下载到的文件是空的'), dest, 0);
    }
    if (total !== undefined && bytes < total) throw new DownloadFailed(i18nT('文件没下完（{p0} / {p1} 字节），可以重试接着下', { p0: bytes, p1: total }), dest, bytes, total);
    renameSync(part, dest);
    opts.onProgress?.(bytes, total ?? bytes);
    return { path: dest, bytes, total: total ?? bytes, resumed: start > 0 };
  } finally {
    clearTimeout(timer);
    opts.signal?.removeEventListener('abort', onAbort);
  }
}
