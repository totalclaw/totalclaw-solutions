/**
 * 多平台内容运营工作台 · Webhook 订阅（W03）：按事件订阅、HMAC-SHA256 签名、出站持久化、单条重发、批量派发待发。
 * 事件来自核心的提醒（登录失效 / 监控新内容 / 新评论 / 作品健康 / 风控 / 任务失败），去重后派发，不受提醒开关影响。
 */
import { randomUUID } from 'node:crypto';
import { t as i18nT } from '@totalclaw/i18n';
import { CreatorHubError, type ActionRegistrar, type AreaEnv, type HubCore, type HubEvent } from '../core';
import { tidyText } from '../extract';
import {
  MAX_SUBS, applyResult, dueDeliveries, enqueue, headersFor, maskSecret, normalizeEvents, trim, validateWebhookUrl,
  type Delivery, type DeliveryState, type WebhookFile, type WebhookSub,
} from './outbox';

const FILE = 'creator-hub/webhooks.json';
const SEND_TIMEOUT_MS = 10_000;

export type Fetcher = (url: string, init: { method: string; headers: Record<string, string>; body: string; signal?: AbortSignal }) => Promise<{ ok: boolean; status: number }>;

export function createWebhooks(core: HubCore, opts: { fetch?: Fetcher; allowLoopback?: boolean; appVersion?: string } = {}) {
  const doFetch: Fetcher = opts.fetch || ((url, init) => (globalThis as any).fetch(url, init));
  const load = (): WebhookFile => {
    const f = core.io.read<Partial<WebhookFile>>(FILE, {});
    return { subs: Array.isArray(f.subs) ? f.subs : [], deliveries: Array.isArray(f.deliveries) ? f.deliveries : [] };
  };
  const save = (f: WebhookFile) => core.io.write(FILE, f);
  const seal = (v: string) => (core.sealText ? core.sealText(v) : v);
  const open = (v?: string) => (v ? (core.openText ? core.openText(v) : v) : '');

  function masked(s: WebhookSub): WebhookSub {
    return { ...s, url: maskUrl(open(s.url)), secret: maskSecret(s.secret) };
  }

  function list(): { subs: WebhookSub[]; deliveries: Delivery[] } {
    const f = load();
    return { subs: f.subs.map(masked), deliveries: [...f.deliveries].reverse().slice(0, 200) };
  }

  /** 新增 / 修改；打码的地址 / 密钥原样传回 = 不改 */
  function saveSub(input: Partial<WebhookSub>): WebhookSub {
    const f = load();
    const prev = input.id ? f.subs.find((s) => s.id === input.id) : undefined;
    if (!prev && f.subs.length >= MAX_SUBS) throw new CreatorHubError('TOO_MANY', i18nT('最多 {n} 个 Webhook 订阅', { n: MAX_SUBS }));
    const urlIn = String(input.url || '').trim();
    const keepUrl = !!prev && (!urlIn || urlIn === maskUrl(open(prev.url)));
    const url = keepUrl ? open(prev!.url) : urlIn;
    if (validateWebhookUrl(url, !!opts.allowLoopback)) {
      throw new CreatorHubError('BAD_URL', i18nT('地址不对：只收 http / https，不能带账号密码，也不能是本机回环地址'));
    }
    const secretIn = String(input.secret ?? '');
    const secret = prev && secretIn === maskSecret(prev.secret) ? prev.secret : secretIn ? seal(secretIn) : undefined;
    const events = normalizeEvents(input.events);
    if (!events.length) throw new CreatorHubError('NO_EVENTS', i18nT('至少勾一个事件'));
    const sub: WebhookSub = {
      id: prev?.id || randomUUID(),
      name: tidyText(String(input.name || '')).slice(0, 40) || 'Webhook',
      url: seal(url),
      ...(secret ? { secret } : {}),
      events,
      enabled: input.enabled !== false,
      createdAt: prev?.createdAt || core.now(),
    };
    f.subs = prev ? f.subs.map((s) => (s.id === sub.id ? sub : s)) : [...f.subs, sub];
    save(f);
    core.audit('webhook.save', `${sub.name} · ${events.join(',')}`);
    return masked(sub);
  }

  function removeSub(id: unknown): void {
    const f = load();
    f.subs = f.subs.filter((s) => s.id !== String(id));
    f.deliveries = f.deliveries.filter((d) => d.subId !== String(id) || d.state !== 'pending');
    save(f);
    core.audit('webhook.remove', String(id));
  }

  async function sendOne(d: Delivery, manual: boolean): Promise<Delivery> {
    const sub = load().subs.find((s) => s.id === d.subId);
    const now = core.now();
    let result: { ok: boolean; status?: number; error?: string };
    if (!sub) {
      result = { ok: false, error: i18nT('订阅已删除') };
    } else {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), SEND_TIMEOUT_MS);
      try {
        const res = await doFetch(open(sub.url), { method: 'POST', headers: headersFor(d, open(sub.secret), now), body: d.body, signal: ctrl.signal });
        result = res.ok ? { ok: true, status: res.status } : { ok: false, status: res.status };
      } catch (e) {
        result = { ok: false, error: (e as Error)?.name === 'AbortError' ? i18nT('10 秒没有响应') : String((e as Error)?.message || e) };
      } finally {
        clearTimeout(timer);
      }
    }
    // 发送期间文件可能被别的动作改过：重新读一次再写回这一条
    const latest = load();
    const cur = latest.deliveries.find((x) => x.id === d.id);
    if (!cur) return d;
    applyResult(cur, result, core.now(), manual);
    save(latest);
    return cur;
  }

  let sending = false;
  /** 派发到点的待发（all = 不管重试时间，全部待发都发一次）；串行，一次最多 50 条 */
  async function dispatch(all = false): Promise<{ sent: number; failed: number }> {
    if (sending) return { sent: 0, failed: 0 };
    sending = true;
    let sent = 0;
    let failed = 0;
    try {
      const f = load();
      const due = all ? f.deliveries.filter((d) => d.state === 'pending') : dueDeliveries(f, core.now());
      for (const d of due.slice(0, 50)) {
        const r = await sendOne(d, false);
        if (r.state === 'sent') sent += 1;
        else failed += 1;
      }
    } finally {
      sending = false;
    }
    return { sent, failed };
  }

  async function resend(id: unknown): Promise<Delivery> {
    const d = load().deliveries.find((x) => x.id === String(id));
    if (!d) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条投递'));
    return sendOne(d, true);
  }

  async function test(subId: unknown): Promise<Delivery> {
    const f = load();
    const sub = f.subs.find((s) => s.id === String(subId));
    if (!sub) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这个订阅'));
    const [d] = enqueue(f, { event: 'test', title: i18nT('测试消息'), body: i18nT('这是一条来自多平台内容运营工作台的测试消息'), at: core.now() }, opts.appVersion || '', sub.id);
    save(f);
    return sendOne(d, true);
  }

  /** 清理：给状态就清这一种；不给清掉已发出的 */
  function clear(state: unknown): number {
    const f = load();
    const before = f.deliveries.length;
    const st = (String(state || '') || 'sent') as DeliveryState;
    f.deliveries = f.deliveries.filter((d) => d.state !== st);
    trim(f);
    save(f);
    return before - f.deliveries.length;
  }

  function onEvent(e: HubEvent): void {
    const f = load();
    if (!enqueue(f, e, opts.appVersion || '').length) return;
    save(f);
    void dispatch();
  }

  function summary(): { subscriptions: number; pending: number; failed: number } {
    const f = load();
    return { subscriptions: f.subs.length, pending: f.deliveries.filter((d) => d.state === 'pending').length, failed: f.deliveries.filter((d) => d.state === 'failed').length };
  }

  return { list, saveSub, removeSub, dispatch, resend, test, clear, onEvent, summary };
}

export function maskUrl(raw: string): string {
  try {
    const u = new URL(raw);
    const path = u.pathname.length > 8 ? `${u.pathname.slice(0, 6)}…` : u.pathname;
    return `${u.protocol}//${u.host}${path}${u.search ? '?…' : ''}`;
  } catch {
    return raw ? '…' : '';
  }
}

export function register(core: HubCore, h: ActionRegistrar, env: AreaEnv): void {
  const appVersion = String(env.appVersion || '');
  const svc = createWebhooks(core, { allowLoopback: env.isE2E, appVersion });
  core.onEvent?.((e) => svc.onEvent(e));
  h('wh.list', () => svc.list());
  h('wh.save', (p) => svc.saveSub(p || {}));
  h('wh.remove', (p) => { svc.removeSub(p?.id); return { ok: true }; });
  h('wh.test', (p) => svc.test(p?.id));
  h('wh.resend', (p) => svc.resend(p?.id));
  h('wh.dispatch', () => svc.dispatch(true));
  h('wh.clear', (p) => ({ removed: svc.clear(p?.state) }));
  env.bootPart('webhooks', () => svc.summary());
  // 自动重试：每分钟看一次到点的待发
  const timer = setInterval(() => { void svc.dispatch(); }, 60_000);
  (timer as any).unref?.();
}
