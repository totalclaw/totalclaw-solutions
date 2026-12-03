/**
 * AI 助手 · 脱敏（纯函数）：送给模型的证据、存进本机的对话、MCP 输出都过这里。
 *
 *   - 键名像密钥的（secret / token / password / cookie / api key / authorization / credential / sealed）整项去掉；
 *   - 字符串里的网址只留「协议 + 主机 + 路径」，查询串与锚点去掉（签名、xsec_token 之类都在那里）；
 *   - 「key=value」形式的密钥赋值、Cookie / Authorization 头、sealed:… 密文改成 [redacted]；
 *   - 本机文件路径（/Users/…、C:\…）只留文件名：路径里常带系统用户名。
 */

const SECRET_KEY = /secret|token|password|passwd|cookie|authorization|api[_-]?key|credential|sealed|session[_-]?id|signature/i;
const HEADER = /\b(cookie|authorization)\s*[:=]\s*[^\r\n]+/gi;
const ASSIGNMENT = /\b(api[_-]?key|access[_-]?token|xsec[_-]?token|token|sessionid|password|secret|sign|signature)(\s*[:=]\s*)("[^"]*"|'[^']*'|[^\s,;&"']+)/gi;
const SEALED = /sealed:[A-Za-z0-9+/=_-]+/g;
const URL_RE = /\bhttps?:\/\/[^\s<>"'`)\]}，。；、]+/gi;
const POSIX_PATH = /(?:^|[\s"'(（])((?:\/(?:Users|home|private|var|tmp|Volumes|mnt|opt))(?:\/[^\s"'<>|:*?]+)+)/g;
const WIN_PATH = /\b[A-Za-z]:\\(?:[^\s"'<>|:*?\\]+\\)*[^\s"'<>|:*?\\]*/g;

export const REDACTED = '[redacted]';

/** 网址只留协议 + 主机 + 路径 */
export function stripUrl(raw: string): string {
  try {
    const u = new URL(raw);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return REDACTED;
    return `${u.protocol}//${u.host}${u.pathname}`;
  } catch {
    return REDACTED;
  }
}

function baseName(p: string): string {
  const parts = p.split(/[\\/]+/).filter(Boolean);
  return parts.length ? `…/${parts[parts.length - 1]}` : p;
}

export function redactText(raw: unknown): string {
  let s = String(raw ?? '');
  if (!s) return s;
  s = s.replace(SEALED, REDACTED);
  s = s.replace(HEADER, (_m, k: string) => `${k}=${REDACTED}`);
  s = s.replace(URL_RE, (m) => stripUrl(m));
  s = s.replace(ASSIGNMENT, (_m, k: string, sep: string) => `${k}${sep}${REDACTED}`);
  s = s.replace(POSIX_PATH, (m, p: string) => m.slice(0, m.length - p.length) + baseName(p));
  s = s.replace(WIN_PATH, (m) => baseName(m));
  return s;
}

export function isSecretKey(key: string): boolean {
  return SECRET_KEY.test(key);
}

/** 递归脱敏：去掉像密钥的键，字符串过 redactText；深度 / 条数有上限 */
export function scrub<T>(value: T, depth = 0): T {
  if (depth > 8) return undefined as unknown as T;
  if (typeof value === 'string') return redactText(value) as unknown as T;
  if (Array.isArray(value)) return value.slice(0, 500).map((v) => scrub(v, depth + 1)) as unknown as T;
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (isSecretKey(k)) continue;
      const c = scrub(v, depth + 1);
      if (c !== undefined) out[k] = c;
    }
    return out as T;
  }
  return value;
}

/** 截断到 n 字（按字符，不切坏代理对） */
export function clip(s: unknown, n: number): string {
  const arr = Array.from(String(s ?? ''));
  return arr.length <= n ? arr.join('') : `${arr.slice(0, n).join('')}…`;
}
