/**
 * 多平台内容运营工作台 · 通知（主进程）。
 *
 * 渠道：桌面通知 + 你自己配置的机器人（钉钉 / 企业微信 / 飞书 / Bark / Telegram）。
 * 只把「发生了什么」发出去（平台名、条数、标题前几十个字），不带评论者昵称、不带页面全文。
 * 机器人地址只认各家官方域名（Bark 可自建，要求 https）；E2E 下允许回环地址。
 * 同一事件同一平台 30 分钟内只发一次，避免刷屏。
 */
import { createHmac } from 'node:crypto';
import type { NotifyChannel, NotifyChannelKind, NotifyEventKind, NotifyLogEntry } from '../../../shared/creatorHub/types';
import { userFacingError } from '../../utils/userFacingError';

export type FetchLike = (url: string, init?: { method?: string; headers?: Record<string, string>; body?: string; signal?: AbortSignal }) => Promise<{ ok: boolean; status: number; text(): Promise<string> }>;

export interface NotifyMessage {
  event: NotifyEventKind | 'test';
  title: string;
  body: string;
}

const OFFICIAL_HOSTS: Partial<Record<NotifyChannelKind, RegExp>> = {
  dingtalk: /^oapi\.dingtalk\.com$/i,
  wecom: /^qyapi\.weixin\.qq\.com$/i,
  feishu: /^open\.(feishu\.cn|larksuite\.com)$/i,
};

export const DEDUPE_MS = 30 * 60_000;
export const MAX_LOG = 60;

function isLoopback(host: string): boolean {
  return host === '127.0.0.1' || host === 'localhost';
}

/** 渠道地址是否可用：官方域名 + https；Bark 任意 https；E2E 允许回环 http */
export function validateChannel(ch: Pick<NotifyChannel, 'kind' | 'url' | 'token' | 'chatId'>, allowLoopback = false): string {
  if (ch.kind === 'desktop') return '';
  if (ch.kind === 'telegram') {
    if (!/^\d{5,}:[A-Za-z0-9_-]{20,}$/.test(String(ch.token || ''))) return 'bad_token';
    if (!/^-?\d{3,}$|^@[A-Za-z0-9_]{4,}$/.test(String(ch.chatId || ''))) return 'bad_chat';
    return '';
  }
  let u: URL;
  try {
    u = new URL(String(ch.url || '').trim());
  } catch {
    return 'bad_url';
  }
  if (allowLoopback && u.protocol === 'http:' && isLoopback(u.hostname)) return '';
  if (u.protocol !== 'https:') return 'not_https';
  const want = OFFICIAL_HOSTS[ch.kind];
  if (want && !want.test(u.hostname)) return 'not_official';
  return '';
}

/** 界面只看打码后的地址 / 密钥 */
export function maskChannel(ch: NotifyChannel): NotifyChannel {
  const mask = (s?: string) => (s ? `${s.slice(0, 4)}…${s.slice(-4)}` : undefined);
  let url = ch.url;
  if (url) {
    try {
      const u = new URL(url);
      url = `${u.protocol}//${u.host}${u.pathname.length > 12 ? `${u.pathname.slice(0, 8)}…` : u.pathname}${u.search ? '?…' : ''}`;
    } catch {
      url = mask(url);
    }
  }
  return { ...ch, ...(url ? { url } : {}), ...(ch.secret ? { secret: '••••' } : {}), ...(ch.token ? { token: mask(ch.token) } : {}) };
}

function dingtalkSigned(url: string, secret: string | undefined, now: number): string {
  if (!secret) return url;
  const sign = createHmac('sha256', secret).update(`${now}\n${secret}`).digest('base64');
  return `${url}${url.includes('?') ? '&' : '?'}timestamp=${now}&sign=${encodeURIComponent(sign)}`;
}

function feishuSign(secret: string, tsSec: number): string {
  return createHmac('sha256', `${tsSec}\n${secret}`).update('').digest('base64');
}

/** 组一条请求（纯函数，单测直接核对） */
export function buildRequest(ch: NotifyChannel, msg: NotifyMessage, now: number): { url: string; init: { method: string; headers: Record<string, string>; body?: string } } | null {
  const text = `${msg.title}\n${msg.body}`.trim();
  const json = (url: string, body: unknown) => ({ url, init: { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } });
  switch (ch.kind) {
    case 'dingtalk':
      return json(dingtalkSigned(String(ch.url), ch.secret, now), { msgtype: 'markdown', markdown: { title: msg.title.slice(0, 60), text: `### ${msg.title}\n\n${msg.body}` } });
    case 'wecom':
      return json(String(ch.url), { msgtype: 'markdown', markdown: { content: `**${msg.title}**\n${msg.body}` } });
    case 'feishu': {
      const ts = Math.floor(now / 1000);
      return json(String(ch.url), { ...(ch.secret ? { timestamp: String(ts), sign: feishuSign(ch.secret, ts) } : {}), msg_type: 'text', content: { text } });
    }
    case 'bark':
      return json(String(ch.url).replace(/\/+$/, ''), { title: msg.title, body: msg.body, group: 'TotalClaw' });
    case 'telegram':
      return json(`https://api.telegram.org/bot${ch.token}/sendMessage`, { chat_id: ch.chatId, text, disable_web_page_preview: true });
    default:
      return null;
  }
}

/** 机器人回了 200 但内容说失败（钉钉 errcode / 飞书 code / 企业微信 errcode / Telegram ok:false） */
export function responseError(kind: NotifyChannelKind, status: number, body: string): string {
  if (status < 200 || status >= 300) return `HTTP ${status}`;
  try {
    const j = JSON.parse(body || '{}');
    if ((kind === 'dingtalk' || kind === 'wecom') && j.errcode && j.errcode !== 0) return String(j.errmsg || j.errcode);
    if (kind === 'feishu' && j.code && j.code !== 0) return String(j.msg || j.code);
    if (kind === 'telegram' && j.ok === false) return String(j.description || 'telegram error');
    if (kind === 'bark' && j.code && j.code !== 200) return String(j.message || j.code);
  } catch { /* 不是 JSON 就按状态码算 */ }
  return '';
}

export interface NotifierDeps {
  fetch: FetchLike;
  desktop?: (title: string, body: string) => void;
  now: () => number;
  allowLoopback?: boolean;
}

/** 发一条到所有启用的渠道；返回每个渠道的结果（不抛） */
export async function sendAll(channels: NotifyChannel[], msg: NotifyMessage, deps: NotifierDeps): Promise<NotifyLogEntry> {
  const results: NotifyLogEntry['results'] = [];
  for (const ch of channels.filter((c) => c.enabled)) {
    if (ch.kind === 'desktop') {
      try {
        deps.desktop?.(msg.title, msg.body);
        results.push({ channel: ch.id, ok: true });
      } catch (e) {
        results.push({ channel: ch.id, ok: false, error: userFacingError(e) });
      }
      continue;
    }
    const bad = validateChannel(ch, deps.allowLoopback);
    if (bad) { results.push({ channel: ch.id, ok: false, error: bad }); continue; }
    const req = buildRequest(ch, msg, deps.now());
    if (!req) { results.push({ channel: ch.id, ok: false, error: 'unsupported' }); continue; }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10_000);
    try {
      const res = await deps.fetch(req.url, { ...req.init, signal: ctrl.signal });
      const err = responseError(ch.kind, res.status, await res.text().catch(() => ''));
      results.push({ channel: ch.id, ok: !err, ...(err ? { error: err } : {}) });
    } catch (e) {
      results.push({ channel: ch.id, ok: false, error: (e as Error)?.name === 'AbortError' ? 'timeout' : (e as Error)?.message || String(e) });
    } finally {
      clearTimeout(timer);
    }
  }
  return { at: deps.now(), event: msg.event, title: msg.title, results };
}
