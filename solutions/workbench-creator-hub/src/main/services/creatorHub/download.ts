/**
 * 本账号作品下载：用当前 TotalClaw 账号内置浏览器的登录会话（与用户在内置浏览器里登录的是同一个分区）
 * 把作品页播放器的视频地址保存到本机。只被 CreatorHubService.downloadWork 调用 —— 那里已经核对过
 * 作品属于「本账号作品」列表，这里只管安全地落盘：不是视频就不存、超过上限就停、先写 .part 再改名。
 */
import { createWriteStream, existsSync, mkdirSync, renameSync, rmSync } from 'node:fs';
import { dirname, extname } from 'node:path';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { t as i18nT } from '@totalclaw/i18n';

export const MAX_DOWNLOAD_BYTES = 2 * 1024 ** 3;

export type FetchFn = (url: string, init: { signal?: AbortSignal; referrer?: string }) => Promise<Response>;

const TYPE_EXT: Array<[RegExp, string]> = [
  [/video\/mp4/i, '.mp4'],
  [/video\/quicktime/i, '.mov'],
  [/video\/webm/i, '.webm'],
  [/image\/jpe?g/i, '.jpg'],
  [/image\/png/i, '.png'],
  [/image\/webp/i, '.webp'],
];

function extFor(contentType: string, url: string): string {
  for (const [re, ext] of TYPE_EXT) if (re.test(contentType)) return ext;
  try {
    const e = extname(new URL(url).pathname).toLowerCase();
    if (/^\.(mp4|mov|webm|m4v|jpg|jpeg|png|webp)$/.test(e)) return e;
  } catch { /* 地址不合法交给 fetch 报错 */ }
  return '.mp4';
}

function uniquePath(path: string): string {
  if (!existsSync(path)) return path;
  const ext = extname(path);
  const stem = path.slice(0, path.length - ext.length);
  for (let i = 2; i < 1000; i += 1) {
    const p = `${stem} (${i})${ext}`;
    if (!existsSync(p)) return p;
  }
  return `${stem}-${Date.now()}${ext}`;
}

export async function downloadMedia(
  fetchFn: FetchFn,
  req: { url: string; destBase: string; referer: string },
  opts: { timeoutMs?: number; maxBytes?: number } = {},
): Promise<{ path: string; bytes: number }> {
  if (!/^https?:\/\//i.test(req.url)) throw new Error(i18nT('不是可保存的网络地址'));
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), opts.timeoutMs ?? 10 * 60_000);
  const max = opts.maxBytes ?? MAX_DOWNLOAD_BYTES;
  let part = '';
  try {
    const res = await fetchFn(req.url, { signal: ctrl.signal, ...(req.referer ? { referrer: req.referer } : {}) });
    if (!res.ok || !res.body) throw new Error(i18nT('平台返回 {p0}，没有保存', { p0: res.status }));
    const type = res.headers.get('content-type') || '';
    if (/text\/html|application\/json|text\/plain|application\/xml/i.test(type)) throw new Error(i18nT('地址返回的不是视频 / 图片文件，没有保存'));
    const declared = Number(res.headers.get('content-length') || 0);
    if (declared > max) throw new Error(i18nT('文件超过 {p0} GB，没有保存', { p0: Math.round(max / 1024 ** 3) }));
    const path = uniquePath(`${req.destBase}${extFor(type, req.url)}`);
    mkdirSync(dirname(path), { recursive: true });
    part = `${path}.part`;
    let bytes = 0;
    const counter = new Transform({
      transform(chunk: Buffer, _enc, cb) {
        bytes += chunk.length;
        if (bytes > max) cb(new Error(i18nT('文件超过 {p0} GB，没有保存', { p0: Math.round(max / 1024 ** 3) })));
        else cb(null, chunk);
      },
    });
    await pipeline(Readable.fromWeb(res.body as any), counter, createWriteStream(part));
    if (bytes === 0) throw new Error(i18nT('下载到的文件是空的'));
    renameSync(part, path);
    part = '';
    return { path, bytes };
  } finally {
    clearTimeout(timer);
    if (part) rmSync(part, { force: true });
  }
}
