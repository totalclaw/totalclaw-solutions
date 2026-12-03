/**
 * 封面本机缓存（Z08）与视频封面旁路文件（K13）。
 *
 * 只存「页面上看得到的封面」：作品页的 og:image / 播放器海报图，或其它功能区读页面时看到的封面地址。
 * 用你本人内置浏览器分区的会话取一次，存成 creator-hub/covers/<地址 sha1>.jpg；以后画廊直接用本机文件，
 * 平台的封面地址过期了也还能看。不还原 / 伪造签名地址，地址取不到就算了（不重试、不绕）。
 */
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { SessionFetch } from './fetcher';

export const MAX_COVER_BYTES = 8 * 1024 * 1024;

export function coverName(url: string): string {
  return `${createHash('sha1').update(String(url || '')).digest('hex')}.jpg`;
}

/** 图片字节转成真正的 JPEG（转不了就返回 null，调用方原样保存） */
export type ToJpeg = (buf: Buffer) => Promise<Buffer | null>;

/** 默认转码：宿主带的 @napi-rs/canvas；不可用时原样保存（浏览器按内容识别格式，照样显示） */
export const canvasToJpeg: ToJpeg = async (buf) => {
  try {
    const { loadImage, createCanvas } = (await import('@napi-rs/canvas')) as any;
    const img = await loadImage(buf);
    const w = Math.max(1, Math.min(2000, img.width));
    const h = Math.max(1, Math.round((img.height * w) / Math.max(1, img.width)));
    const cv = createCanvas(w, h);
    cv.getContext('2d').drawImage(img, 0, 0, w, h);
    return cv.toBuffer('image/jpeg', 88);
  } catch {
    return null;
  }
};

/**
 * 缓存一张封面：已有就直接返回本机路径；取不到 / 不是图片 / 太大返回 ''（不抛，封面不是关键路径）。
 */
export async function cacheCover(fetchFn: SessionFetch, url: string, dir: string, opts: { referer?: string; toJpeg?: ToJpeg; timeoutMs?: number } = {}): Promise<string> {
  if (!/^https?:\/\//i.test(String(url || ''))) return '';
  const file = join(dir, coverName(url));
  if (existsSync(file)) return file;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), opts.timeoutMs ?? 20_000);
  try {
    const res = await fetchFn(url, { signal: ctrl.signal, ...(opts.referer ? { referrer: opts.referer } : {}) });
    if (!res.ok) return '';
    const type = res.headers.get('content-type') || '';
    if (!/^image\//i.test(type)) return '';
    if (Number(res.headers.get('content-length') || 0) > MAX_COVER_BYTES) return '';
    const raw = Buffer.from(await res.arrayBuffer());
    if (!raw.length || raw.length > MAX_COVER_BYTES) return '';
    const jpeg = /image\/jpe?g/i.test(type) ? raw : (await (opts.toJpeg || canvasToJpeg)(raw)) || raw;
    mkdirSync(dir, { recursive: true });
    const tmp = `${file}.tmp`;
    writeFileSync(tmp, jpeg);
    renameSync(tmp, file);
    return file;
  } catch {
    return '';
  } finally {
    clearTimeout(timer);
  }
}

/** 视频旁边放一份 <文件名>.cover.jpg（K13）；已有就不动 */
export function writeCoverSideFile(videoPath: string, cachedCover: string): string {
  if (!videoPath || !cachedCover || !existsSync(cachedCover)) return '';
  const side = `${videoPath.replace(/\.[A-Za-z0-9]{2,5}$/, '')}.cover.jpg`;
  try {
    if (!existsSync(side)) copyFileSync(cachedCover, side);
    return side;
  } catch {
    return '';
  }
}
