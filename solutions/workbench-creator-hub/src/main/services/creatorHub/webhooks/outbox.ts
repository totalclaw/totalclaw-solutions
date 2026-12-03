/**
 * Webhook 订阅与出站队列（纯逻辑，可单测）。
 * 签名：HMAC-SHA256(secret, `${timestamp}.${body}`) 的十六进制，放在 X-TotalClaw-Signature: sha256=<hex>；
 * 时间戳（毫秒）放在 X-TotalClaw-Timestamp，事件名放在 X-TotalClaw-Event，投递 id 放在 X-TotalClaw-Delivery。
 * 投递持久化：失败按 1 / 5 / 15 分钟自动重试 3 次，之后停在「失败」等你手动重发。
 */
import { createHmac, randomUUID } from 'node:crypto';
import { NOTIFY_EVENTS, type NotifyEventKind } from '../../../../shared/creatorHub/types';

export type WebhookEvent = NotifyEventKind | 'test';
export const WEBHOOK_EVENTS: readonly WebhookEvent[] = [...NOTIFY_EVENTS, 'test'];

export interface WebhookSub {
  id: string;
  name: string;
  url: string;
  /** 本机加密保存；界面只看到打码 */
  secret?: string;
  events: WebhookEvent[];
  enabled: boolean;
  createdAt: number;
}

export type DeliveryState = 'pending' | 'sent' | 'failed';

export interface Delivery {
  id: string;
  subId: string;
  event: WebhookEvent;
  /** 发出去的 JSON 原文（重发时原样再发，签名按新时间戳重算） */
  body: string;
  state: DeliveryState;
  attempts: number;
  status?: number;
  lastError?: string;
  nextAt?: number;
  createdAt: number;
  sentAt?: number;
}

export interface WebhookFile {
  subs: WebhookSub[];
  deliveries: Delivery[];
}

export const MAX_SUBS = 20;
export const MAX_DELIVERIES = 500;
export const RETRY_MIN = [1, 5, 15];

export function sign(secret: string, timestamp: number, body: string): string {
  return createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex');
}

/** 只收 http(s)；不收带账号密码的地址；回环地址只在 E2E 放行 */
export function validateWebhookUrl(raw: string, allowLoopback = false): string {
  let u: URL;
  try {
    u = new URL(String(raw || '').trim());
  } catch {
    return 'BAD_URL';
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return 'BAD_SCHEME';
  if (u.username || u.password) return 'HAS_CREDENTIALS';
  const host = u.hostname.toLowerCase();
  if (!allowLoopback && (host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host === '::1')) return 'LOOPBACK';
  return '';
}

export function normalizeEvents(raw: unknown): WebhookEvent[] {
  const list = Array.isArray(raw) ? raw : [];
  return WEBHOOK_EVENTS.filter((e) => list.includes(e));
}

export function buildBody(e: { event: WebhookEvent; title: string; body: string; at: number }, deliveryId: string, appVersion: string): string {
  return JSON.stringify({ id: deliveryId, event: e.event, title: e.title, body: e.body, at: new Date(e.at).toISOString(), source: 'totalclaw-creator-hub', version: appVersion });
}

export function headersFor(d: Delivery, secret: string, now: number): Record<string, string> {
  const h: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'User-Agent': 'TotalClaw-CreatorHub-Webhook/1',
    'X-TotalClaw-Event': d.event,
    'X-TotalClaw-Delivery': d.id,
    'X-TotalClaw-Timestamp': String(now),
  };
  if (secret) h['X-TotalClaw-Signature'] = `sha256=${sign(secret, now, d.body)}`;
  return h;
}

/** 有事件来：给每个启用且勾了这个事件的订阅建一条待发投递 */
export function enqueue(file: WebhookFile, e: { event: WebhookEvent; title: string; body: string; at: number }, appVersion: string, onlySub?: string): Delivery[] {
  const out: Delivery[] = [];
  for (const s of file.subs) {
    if (onlySub ? s.id !== onlySub : !s.enabled || !s.events.includes(e.event)) continue;
    const id = randomUUID();
    const d: Delivery = { id, subId: s.id, event: e.event, body: buildBody(e, id, appVersion), state: 'pending', attempts: 0, createdAt: e.at, nextAt: e.at };
    file.deliveries.push(d);
    out.push(d);
  }
  trim(file);
  return out;
}

/** 一次投递的结果写回：成功 sent；失败按阶梯排下次重试，次数用完停在 failed */
export function applyResult(d: Delivery, r: { ok: boolean; status?: number; error?: string }, now: number, manual = false): Delivery {
  d.attempts += 1;
  if (r.status !== undefined) d.status = r.status;
  if (r.ok) {
    d.state = 'sent';
    d.sentAt = now;
    delete d.lastError;
    delete d.nextAt;
    return d;
  }
  d.lastError = String(r.error || (r.status ? `HTTP ${r.status}` : 'error')).slice(0, 300);
  const autoTries = manual ? Infinity : d.attempts;
  if (autoTries <= RETRY_MIN.length) {
    d.state = 'pending';
    d.nextAt = now + RETRY_MIN[autoTries - 1] * 60_000;
  } else {
    d.state = 'failed';
    delete d.nextAt;
  }
  return d;
}

export function dueDeliveries(file: WebhookFile, now: number): Delivery[] {
  return file.deliveries.filter((d) => d.state === 'pending' && (d.nextAt ?? 0) <= now);
}

/** 只保留最近 MAX_DELIVERIES 条；待发的优先留 */
export function trim(file: WebhookFile): void {
  if (file.deliveries.length <= MAX_DELIVERIES) return;
  const pending = file.deliveries.filter((d) => d.state === 'pending');
  const rest = file.deliveries.filter((d) => d.state !== 'pending').sort((a, b) => a.createdAt - b.createdAt);
  file.deliveries = [...rest.slice(-Math.max(0, MAX_DELIVERIES - pending.length)), ...pending].sort((a, b) => a.createdAt - b.createdAt);
}

export function maskSecret(v?: string): string {
  return v ? '••••••' : '';
}
