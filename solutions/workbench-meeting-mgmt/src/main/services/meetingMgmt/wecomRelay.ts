/**
 * 会议智能管理 · 企业微信出口（经泰途转发服务器出去）。
 *
 * 为什么要有：企业微信的自建应用只接受「企业可信 IP」里的地址来调接口。直连时企业微信看到的是每台电脑
 * 自己的出口 IP，所以每装一台、每换一次网络，管理员都要去后台加一次。从这里出去，企业微信看到的是
 * 转发服务器的固定 IP —— 全公司只加这一个，加一次。
 *
 * 怎么走：
 *   1. 向转发服务器握手（GET + Upgrade: tc-wecom-tunnel，带应用当前登录账号的令牌，服务器凭它认人）；
 *   2. 握手通过后这条连接就是一根通往 qyapi.weixin.qq.com:443 的管子（去哪由服务器定，这里指定不了）；
 *   3. 在管子里和企业微信做 TLS（证书按企业微信的域名校验），再发 HTTP 请求。
 * 所以转发服务器只搬运密文：Secret、访问令牌、通讯录、消息内容它都看不到，也改不了。
 * 服务端在官网仓库 server/mm-forward/service.js（handleUpgrade），两边的地址和协议名要一致。
 *
 * 连接：读接口（GET）复用连接（同时最多 4 条，闲置 15 秒关掉）；写接口（POST，比如发卡片）每次单开一条（同时最多 4 条）、不重试 ——
 * 复用的连接如果正好被对方关掉，读接口重发一次没有副作用，发卡片重发可能发两遍。
 *
 * 只用 Node 自带模块。转发服务器地址可以用环境变量 TOTALCLAW_MM_WECOM_RELAY 换成自己的（https 地址；填 off 关掉这条路）。
 */
import http, { type ClientRequestArgs, type IncomingMessage } from 'node:http';
import https from 'node:https';
import tls from 'node:tls';
import type { Duplex } from 'node:stream';
import { t as i18nT } from '@totalclaw/i18n';

export const WECOM_RELAY_ENDPOINT = 'https://taituai.com/mm-open/api/wecom-tunnel';
/** 转发服务器对外的固定 IP：问不到服务器时用这个（服务器换 IP 时两边一起改） */
export const WECOM_RELAY_BUILTIN_IPS: readonly string[] = ['39.103.124.158'];
/** 握手用的协议名（服务端 TUNNEL_PROTOCOL） */
export const WECOM_RELAY_PROTOCOL = 'tc-wecom-tunnel';
const WECOM_HOST = 'qyapi.weixin.qq.com';

const HANDSHAKE_TIMEOUT_MS = 10_000;
const REQUEST_TIMEOUT_MS = 15_000;
/** 闲着的连接多久关掉：要比转发服务器（90 秒）和企业微信那头的保持时间都短，免得拿到一条对方已经关了的 */
const IDLE_MS = 15_000;
const MAX_POOLED = 4;
const MAX_BODY_BYTES = 64 * 1024 * 1024;
const IPV4 = /^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)$/;

export type WecomRelayErrorCode =
  /** 应用没有登录账号 */
  | 'signed-out'
  /** 转发服务器不认这个登录（过期 / 被停用） */
  | 'denied'
  /** 转发服务器说太频繁 / 同时开得太多 */
  | 'busy'
  /** 转发服务器连不上，或它连不上企业微信，或它还没有这个功能 */
  | 'unreachable'
  /** 管子里和企业微信的加密连接没建起来（证书不对等） */
  | 'tls'
  /** 建好以后断了 / 超时 */
  | 'broken';

export class WecomRelayError extends Error {
  /** 复用的连接上还没收到回应就断了（多半是对方先关的）：读接口可以换一条新连接重发 */
  stale = false;
  /**
   * 原始原因（ECONNREFUSED、证书报错…），只进日志。message 里不放它：
   * 宿主整理报错时见到这类技术字样会把整句换成通用提示，后面「该往企业可信 IP 里加哪个」的指引就丢了。
   */
  detail = '';

  constructor(
    readonly code: WecomRelayErrorCode,
    /** connect = 通道还没建起来（请求肯定没到企业微信）；transfer = 建起来以后出的事（请求可能已经到了） */
    readonly phase: 'connect' | 'transfer',
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'WecomRelayError';
  }
}

export interface WecomRelayOptions {
  /** 应用当前登录账号的令牌；没登录给空串 */
  getToken(): string;
  /** 转发服务器说令牌过期时换一个新的；换不到给空串 */
  refreshToken?(): Promise<string>;
  /** 握手地址；默认泰途转发服务器 */
  endpoint?: string;
  /** 管子里那层 TLS 的附加参数（单测用自签证书时给 ca） */
  tls?: tls.ConnectionOptions;
  handshakeTimeoutMs?: number;
  requestTimeoutMs?: number;
  idleMs?: number;
}

export interface WecomRelayInit {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
  signal?: AbortSignal | null;
}

export interface WecomRelay {
  /** 现在能不能走这条路（有登录账号）；不联网 */
  ready(): boolean;
  /** 转发服务器对外的固定 IP（最近一次问到的，问不到用内置的） */
  ips(): string[];
  /** 向转发服务器问一次它对外的 IP（10 分钟内不重复问）；失败不抛，沿用已知的 */
  refreshIps(): Promise<string[]>;
  /** 用法同 fetch（只支持企业微信接口用到的部分）；地址必须是 https://qyapi.weixin.qq.com/… */
  fetch(url: string, init?: WecomRelayInit): Promise<Response>;
  /** 关掉闲着的连接 */
  close(): void;
  /** 一共握过几次手（单测看连接有没有复用） */
  opened(): number;
}

/**
 * 环境变量给的握手地址：没设用默认；off / 0 / false = 关掉；不是 https 地址也当关掉。
 * 握手要带应用的登录令牌，所以只认 https；http 只认本机回环（本机联调用），免得令牌走明文出去。
 */
export function resolveWecomRelayEndpoint(env: Record<string, string | undefined> = process.env): string | null {
  const raw = String(env.TOTALCLAW_MM_WECOM_RELAY ?? '').trim();
  if (!raw) return WECOM_RELAY_ENDPOINT;
  if (/^(off|0|false|no)$/i.test(raw)) return null;
  try {
    const u = new URL(raw);
    if (u.protocol === 'https:') return u.toString();
    const loopback = u.hostname === 'localhost' || u.hostname === '127.0.0.1' || u.hostname === '[::1]';
    return u.protocol === 'http:' && loopback ? u.toString() : null;
  } catch {
    return null;
  }
}

/** 握手地址旁边的「对外 IP」查询地址（服务端 /api/egress） */
export function relayInfoUrl(endpoint: string): string {
  const u = new URL(endpoint);
  u.pathname = u.pathname.replace(/\/[^/]*$/, '/egress');
  u.search = '';
  return u.toString();
}

const reasonOf = (e: unknown): string => String((e as Error)?.message || e || '').slice(0, 200);
const withDetail = (err: WecomRelayError, cause: unknown): WecomRelayError => { err.detail = reasonOf(cause); return err; };
/** 给一个可能永远不回来的 Promise 套上时限（到点 reject，原来那个照它自己的节奏结束） */
function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    if (typeof t.unref === 'function') t.unref();
    p.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
  });
}

/** 应用登录的账号服务是不是泰途自己的（是才把它的登录令牌交给泰途转发服务器；私有化部署的令牌不发出去） */
export function sameIssuerAsRelay(authBaseUrl: string): boolean {
  try {
    return new URL(authBaseUrl).hostname.replace(/^www\./, '') === new URL(WECOM_RELAY_ENDPOINT).hostname.replace(/^www\./, '');
  } catch {
    return false;
  }
}

/**
 * 实际用哪个握手地址：显式设了 TOTALCLAW_MM_WECOM_RELAY 就照它（off = 关）；
 * 没设时只有应用登录的是泰途自己的账号服务才用泰途转发服务器 —— 握手要带登录令牌，
 * 私有化部署（账号服务换成了别家）的令牌不能发给泰途。
 */
export function relayEndpointFor(env: Record<string, string | undefined>, authBaseUrl: string): string | null {
  if (String(env.TOTALCLAW_MM_WECOM_RELAY ?? '').trim()) return resolveWecomRelayEndpoint(env);
  return sameIssuerAsRelay(authBaseUrl) ? WECOM_RELAY_ENDPOINT : null;
}

/**
 * 同时最多跑 max 个，其余排队。连接池自己的上限管不住这里：连接是异步建起来的，
 * 还在握手的那些它不算数，20 个请求一起来会握 20 次手（实测），所以在外面再限一道。
 */
function limiter(max: number): <T>(fn: () => Promise<T>) => Promise<T> {
  let active = 0;
  const waiting: Array<() => void> = [];
  return async (fn) => {
    // 排到的人直接接手让出来的名额（不先还回去再抢，否则中间插进来的会让同时数超过上限）
    if (active >= max) await new Promise<void>((r) => waiting.push(r));
    else active += 1;
    try {
      return await fn();
    } finally {
      const next = waiting.shift();
      if (next) next(); else active -= 1;
    }
  };
}

/** 只带一个自定义建连方式的连接池：连接由 open() 给（握手 + 管子里的 TLS） */
class TunnelAgent extends http.Agent {
  constructor(private readonly open: () => Promise<Duplex>, keepAlive: boolean, idleMs: number) {
    super(keepAlive
      ? { keepAlive: true, maxSockets: MAX_POOLED, maxFreeSockets: MAX_POOLED, timeout: idleMs, scheduling: 'lifo' }
      : { keepAlive: false, maxSockets: Infinity });
  }

  // 连接是异步建起来的：建好后交给回调，不直接返回（http.Agent 两种方式都认，见 Node 文档 agent.createConnection）
  override createConnection(_options: ClientRequestArgs, callback?: (err: Error | null, stream: Duplex) => void): Duplex | null | undefined {
    this.open().then((s) => callback?.(null, s), (e) => callback?.(e as Error, undefined as unknown as Duplex));
    return undefined;
  }
}

export function createWecomRelay(opts: WecomRelayOptions): WecomRelay {
  const endpoint = new URL(opts.endpoint || WECOM_RELAY_ENDPOINT);
  const handshakeMs = opts.handshakeTimeoutMs ?? HANDSHAKE_TIMEOUT_MS;
  const requestMs = opts.requestTimeoutMs ?? REQUEST_TIMEOUT_MS;
  const idleMs = opts.idleMs ?? IDLE_MS;
  let opens = 0;
  let knownIps: string[] = [...WECOM_RELAY_BUILTIN_IPS];
  let ipsAt = 0;
  let ipsRunning: Promise<string[]> | null = null;

  const token = (): string => {
    try { return String(opts.getToken() || '').trim(); } catch { return ''; }
  };

  /** 握手：成功给回切换后的连接 */
  function handshake(bearer: string): Promise<Duplex> {
    return new Promise((resolve, reject) => {
      const mod = endpoint.protocol === 'http:' ? http : https;
      let settled = false;
      const done = (fn: () => void): void => { if (!settled) { settled = true; fn(); } };
      const req = mod.request({
        host: endpoint.hostname,
        port: endpoint.port || (endpoint.protocol === 'http:' ? 80 : 443),
        path: endpoint.pathname + endpoint.search,
        method: 'GET',
        agent: false,
        timeout: handshakeMs,
        headers: { Connection: 'Upgrade', Upgrade: WECOM_RELAY_PROTOCOL, Authorization: `Bearer ${bearer}` },
      });
      req.once('upgrade', (res, socket, head) => {
        if (res.statusCode !== 101 || String(res.headers.upgrade || '').toLowerCase() !== WECOM_RELAY_PROTOCOL) {
          socket.destroy();
          return done(() => reject(withDetail(new WecomRelayError('unreachable', 'connect', i18nT('泰途转发服务器暂时不可用'), res.statusCode), `unexpected upgrade ${res.statusCode}`)));
        }
        socket.setTimeout(0);
        if (head?.length) socket.unshift(head);
        return done(() => resolve(socket));
      });
      req.once('response', (res) => {
        res.resume();
        const s = res.statusCode ?? 0;
        const err = s === 401 ? new WecomRelayError('denied', 'connect', i18nT('应用的账号登录已过期，请重新登录'), s)
          : s === 429 ? new WecomRelayError('busy', 'connect', i18nT('泰途转发服务器繁忙'), s)
            : new WecomRelayError('unreachable', 'connect', i18nT('泰途转发服务器暂时不可用'), s);
        done(() => reject(withDetail(err, `handshake status ${s}`)));
      });
      req.once('timeout', () => req.destroy(new Error('timeout')));
      // timeout 选项只管「闲着多久」，对方一点一点回字节可以一直拖着：再加一个总时限
      const deadline = setTimeout(() => req.destroy(new Error('handshake deadline')), handshakeMs);
      if (typeof deadline.unref === 'function') deadline.unref();
      req.once('close', () => clearTimeout(deadline));
      req.once('error', (e) => done(() => reject(withDetail(new WecomRelayError('unreachable', 'connect', i18nT('连不上泰途转发服务器')), e))));
      req.end();
    });
  }

  /** 在管子里和企业微信做 TLS：证书按企业微信的域名校验，转发服务器冒充不了 */
  function secure(raw: Duplex): Promise<Duplex> {
    return new Promise((resolve, reject) => {
      let settled = false;
      raw.on('error', () => { /* 外层连接出错时里层会跟着断，原因由里层报 */ });
      const s = tls.connect({ socket: raw, servername: WECOM_HOST, ALPNProtocols: ['http/1.1'], ...(opts.tls || {}) });
      // 里外两层一起关：传进来的连接 tls 不负责收尾，不关的话每个请求漏一条到转发服务器的连接
      s.once('close', () => raw.destroy());
      raw.once('close', () => s.destroy());
      const timer = setTimeout(() => s.destroy(new Error('timeout')), handshakeMs);
      s.once('secureConnect', () => {
        clearTimeout(timer);
        settled = true;
        // 闲着超过时限就关（连接池里的空闲连接、等回应等太久的都算）
        s.setTimeout(idleMs);
        s.on('timeout', () => s.destroy());
        s.on('error', () => { /* 用着它的请求自己会收到；闲着时断开不用管 */ });
        resolve(s);
      });
      s.once('error', (e) => {
        clearTimeout(timer);
        if (settled) return;
        settled = true;
        raw.destroy();
        reject(withDetail(new WecomRelayError('tls', 'connect', i18nT('经转发服务器和企业微信的加密连接没建起来')), e));
      });
    });
  }

  async function open(): Promise<Duplex> {
    const first = token();
    if (!first) throw new WecomRelayError('signed-out', 'connect', i18nT('应用还没有登录账号'));
    opens += 1;
    let raw: Duplex;
    try {
      raw = await handshake(first);
    } catch (e) {
      if (!(e instanceof WecomRelayError) || e.code !== 'denied' || !opts.refreshToken) throw e;
      // 令牌过期：换一个新的再握一次；换不到 / 还是原来那个就照实报
      // 换令牌也有时限：宿主那边一次续签最多两个 15 秒的请求，不能让企微调用跟着一起挂
      const next = String(await withTimeout(opts.refreshToken(), handshakeMs).catch(() => '') || '').trim();
      if (!next || next === first) throw e;
      opens += 1;
      raw = await handshake(next);
    }
    return secure(raw);
  }

  const pooled = new TunnelAgent(open, true, idleMs);
  const oneShot = new TunnelAgent(open, false, idleMs);
  const readSlots = limiter(MAX_POOLED);
  const writeSlots = limiter(MAX_POOLED);

  function once(method: string, path: string, headers: Record<string, string>, body: string | undefined, signal: AbortSignal | null | undefined, agent: http.Agent): Promise<{ res: IncomingMessage; data: Buffer }> {
    return new Promise((resolve, reject) => {
      let settled = false;
      let gotResponse = false;
      /** 拿到连接了没有：没拿到就出事（握手失败、排队超时）= 请求肯定没发出去 */
      let assigned = false;
      const finish = (fn: () => void): void => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        signal?.removeEventListener('abort', onAbort);
        fn();
      };
      const req = http.request({
        agent,
        host: WECOM_HOST,
        port: 443,
        method,
        path,
        setHost: false,
        headers: {
          Host: WECOM_HOST,
          Accept: 'application/json',
          ...headers,
          ...(body === undefined ? {} : { 'Content-Length': String(Buffer.byteLength(body)) }),
          ...(agent === pooled ? {} : { Connection: 'close' }),
        },
      });
      const fail = (e: unknown): void => finish(() => {
        if (e instanceof WecomRelayError) return reject(e);
        const timedOut = (e as Error)?.name === 'TimeoutError';
        const err = withDetail(new WecomRelayError('broken', assigned ? 'transfer' : 'connect', timedOut ? i18nT('请求超时') : i18nT('连接中断')), e);
        err.stale = !timedOut && !gotResponse && req.reusedSocket === true;
        return reject(err);
      });
      req.once('socket', () => { assigned = true; });
      // 超时 / 中止都直接结束这个请求：还没拿到连接时 req.destroy() 不发 error，
      // 要等建连那一串（握手、换令牌、TLS）走完才轮到它，调用方的时限就不作数了
      const stop = (e: Error): void => { fail(e); req.destroy(e); };
      const timer = setTimeout(() => {
        const e = new Error(i18nT('请求超时'));
        e.name = 'TimeoutError';
        stop(e);
      }, requestMs);
      const onAbort = (): void => {
        const reason = signal?.reason;
        stop(reason instanceof Error ? reason : Object.assign(new Error('aborted'), { name: 'AbortError' }));
      };
      if (signal?.aborted) onAbort(); else signal?.addEventListener('abort', onAbort, { once: true });
      req.once('error', fail);
      req.once('response', (res) => {
        gotResponse = true;
        const chunks: Buffer[] = [];
        let size = 0;
        res.on('data', (c: Buffer) => {
          size += c.length;
          if (size > MAX_BODY_BYTES) return req.destroy(new Error('response too large'));
          chunks.push(c);
          return undefined;
        });
        res.once('error', fail);
        res.once('aborted', () => fail(new Error('aborted')));
        res.once('end', () => finish(() => resolve({ res, data: Buffer.concat(chunks) })));
      });
      req.end(body);
    });
  }

  async function relayFetch(url: string, init: WecomRelayInit = {}): Promise<Response> {
    const u = new URL(url);
    if (u.protocol !== 'https:' || u.hostname !== WECOM_HOST || (u.port && u.port !== '443')) {
      throw withDetail(new WecomRelayError('unreachable', 'connect', i18nT('这条通道只通往企业微信接口')), u.host);
    }
    const method = String(init.method || 'GET').toUpperCase();
    const path = u.pathname + u.search;
    const headers = init.headers || {};
    let out: { res: IncomingMessage; data: Buffer };
    if (method === 'GET') {
      out = await readSlots(async () => {
        try {
          return await once(method, path, headers, undefined, init.signal, pooled);
        } catch (e) {
          if (!(e instanceof WecomRelayError) || !e.stale) throw e;
          return once(method, path, headers, undefined, init.signal, oneShot);
        }
      });
    } else {
      out = await writeSlots(() => once(method, path, headers, init.body, init.signal, oneShot));
    }
    const status = out.res.statusCode ?? 0;
    const h = new Headers();
    for (const [k, v] of Object.entries(out.res.headers)) {
      if (v === undefined) continue;
      try { h.set(k, Array.isArray(v) ? v.join(', ') : v); } catch { /* 个别头不合 Headers 的规矩，丢掉 */ }
    }
    const noBody = status === 204 || status === 205 || status === 304;
    return new Response(noBody ? null : new Uint8Array(out.data), { status: status >= 200 && status <= 599 ? status : 502, headers: h });
  }

  async function refreshIps(): Promise<string[]> {
    if (Date.now() - ipsAt < 10 * 60_000) return [...knownIps];
    if (ipsRunning) return ipsRunning;
    ipsRunning = (async () => {
      try {
        const res = await globalThis.fetch(relayInfoUrl(endpoint.toString()), {
          signal: typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(4000) : undefined,
        });
        const j = res.ok ? await res.json() as { wecom?: { ips?: unknown } } : null;
        const ips = Array.isArray(j?.wecom?.ips) ? j!.wecom!.ips.map((x) => String(x)).filter((x) => IPV4.test(x)) : [];
        if (ips.length) {
          knownIps = ips.slice(0, 8);
          ipsAt = Date.now();
        }
      } catch { /* 问不到：沿用已知的 */ }
      return [...knownIps];
    })();
    try { return await ipsRunning; } finally { ipsRunning = null; }
  }

  return {
    ready: () => !!token(),
    ips: () => [...knownIps],
    refreshIps,
    fetch: relayFetch,
    close: () => { pooled.destroy(); oneShot.destroy(); },
    opened: () => opens,
  };
}
