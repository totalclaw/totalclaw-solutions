/**
 * 「目标投标网站」限定检索用的两个小工具（渲染层下拉选的官方站或用户自填网址 → 主机名）。
 * 单独成文件：bidWriter.ipc.ts 依赖 electron，测不了。
 */

/** 只认干净的域名（去掉协议、www、路径），其余一律当没选 —— 防止拼进检索式的是别的东西 */
export function cleanSiteHost(raw: unknown): string {
  const host = String(raw || '').trim().toLowerCase()
    .replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[/?#:]/)[0];
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host) ? host : '';
}

/** 网址是否落在这个站（含子域名） */
export function onSite(url: string, host: string): boolean {
  if (!host) return false;
  try {
    const h = new URL(url).hostname.toLowerCase();
    return h === host || h === `www.${host}` || h.endsWith(`.${host}`);
  } catch {
    return false;
  }
}
