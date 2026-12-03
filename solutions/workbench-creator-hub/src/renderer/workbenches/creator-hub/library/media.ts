/**
 * 本机媒体在界面里显示：走宿主已注册的 totalclaw-media:// 协议（支持 Range，视频可拖进度条；
 * 只放行视频 / 图片 / 音频扩展名）。不用 file://（开发态跨协议会被拦）。
 */
export function mediaUrl(absPath: string | undefined | null): string {
  const p = String(absPath || '');
  return p ? `totalclaw-media://local/${encodeURIComponent(p)}` : '';
}

const VIDEO = /\.(mp4|m4v|mov|webm)$/i;
const IMAGE = /\.(jpe?g|png|webp|gif|bmp)$/i;

export function isVideoFile(p?: string | null): boolean {
  return VIDEO.test(String(p || ''));
}
export function isImageFile(p?: string | null): boolean {
  return IMAGE.test(String(p || ''));
}

export function fmtBytes(n: number | undefined): string {
  const b = Number(n) || 0;
  if (b < 1024) return `${b} B`;
  if (b < 1024 ** 2) return `${(b / 1024).toFixed(1)} KB`;
  if (b < 1024 ** 3) return `${(b / 1024 ** 2).toFixed(1)} MB`;
  return `${(b / 1024 ** 3).toFixed(2)} GB`;
}

export function baseName(p: string): string {
  return String(p || '').split(/[\\/]/).pop() || '';
}
