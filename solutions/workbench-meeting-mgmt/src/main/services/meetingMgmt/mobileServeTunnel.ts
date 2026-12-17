/**
 * 手机页自动外网地址（2026-12-17 用户定：「每个能发通知的管理员能自动化就配置好」）。
 *
 * 原来每台发通知的电脑都要去 taituai.com/mm-open 开通、复制一条命令跑、再把地址填进「卡片跳转地址前缀」。
 * 现在会议自己连到泰途转发服务器，拿到这台电脑固定的 https://mm.taituai.com/<编号>，卡片按它跳转：
 *   1. 控制连接：GET + Upgrade: tc-mm-serve，带应用当前登录账号的令牌和这台电脑的编号（X-MM-Device）。
 *      服务器先发 {"t":"hello","url"}（地址按「账号 + 电脑编号」固定，重连 / 重启都不变）；
 *      手机来请求时发 {"t":"open","id"}；这边每 25 秒发 {"t":"ping"}，服务器回 {"t":"pong"}。
 *   2. 数据连接：收到 open 再握一次手（同样的头 + X-MM-Conn），通过后先收到手机那个请求的原文，
 *      接到本机手机页服务上，两头原样搬运。
 * 断网、睡眠、服务器重启：自动重连（退避到最长 1 分钟）；令牌过期先换一次新的；账号没登录就不连。
 * 服务端在官网仓库 server/mm-forward/service.js（handleServeUpgrade），两边的地址、协议名和消息要一致。
 */
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import type { Duplex } from 'node:stream';

export const MOBILE_SERVE_ENDPOINT = 'https://taituai.com/mm-open/api/serve-tunnel';
export const MOBILE_SERVE_PROTOCOL = 'tc-mm-serve';

const HANDSHAKE_TIMEOUT_MS = 15_000;
const PING_MS = 25_000;
/** 两次心跳都没回音就当连接已经死了（服务器 75 秒没动静才断，这边更早发现、更早重连） */
const DEAD_MS = 60_000;
const BACKOFF_MS = [1_000, 2_000, 5_000, 10_000, 30_000, 60_000];
/** 服务器明确说「这条通道没开」「这台电脑不对」这类：隔久一点再试 */
const SLOW_RETRY_MS = 10 * 60_000;
const LINE_MAX = 4096;
const LOCAL_CONNECT_TIMEOUT_MS = 5_000;

export type MobileServeState = 'off' | 'connecting' | 'online' | 'retrying' | 'signed-out' | 'refused';

export interface MobileServeStatus {
  state: MobileServeState;
  /** 这台电脑的外网地址（拿到过就一直留着：地址是固定的，断线时卡片里的地址也还是它） */
  url: string | null;
  /** 最近一次失败的原因（给界面看，中文由调用方翻） */
  lastError?: string;
  /** 正在搬运的手机请求数 */
  active: number;
}

export interface MobileServeOptions {
  endpoint?: string;
  /** 应用当前登录账号的令牌；没登录给空串 */
  getToken(): string;
  /** 服务器说令牌过期时换一个新的；换不到给空串 */
  refreshToken?(): Promise<string>;
  /** 这台电脑的编号（16–64 位字母数字 _ -，长期不变） */
  deviceId: string;
  /** 本机手机页服务的端口；没开着给 null（这时手机请求回 502） */
  localPort(): number | null;
  /** 地址 / 状态变了 */
  onChange?(s: MobileServeStatus): void;
  log?(msg: string, meta?: Record<string, unknown>): void;
  /** 单测：缩短时间 */
  timing?: Partial<{ handshakeMs: number; pingMs: number; deadMs: number; backoffMs: number[]; slowRetryMs: number }>;
}

export interface MobileServeTunnel {
  status(): MobileServeStatus;
  /** 立刻重连一次（登录换了账号、网络恢复时调） */
  kick(): void;
  stop(): void;
}

class HandshakeError extends Error {
  constructor(readonly status: number, msg: string) { super(msg); }
}

export function createMobileServeTunnel(opts: MobileServeOptions): MobileServeTunnel {
  const endpoint = new URL(opts.endpoint || MOBILE_SERVE_ENDPOINT);
  const t = {
    handshakeMs: opts.timing?.handshakeMs ?? HANDSHAKE_TIMEOUT_MS,
    pingMs: opts.timing?.pingMs ?? PING_MS,
    deadMs: opts.timing?.deadMs ?? DEAD_MS,
    backoffMs: opts.timing?.backoffMs ?? BACKOFF_MS,
    slowRetryMs: opts.timing?.slowRetryMs ?? SLOW_RETRY_MS,
  };
  const log = (msg: string, meta?: Record<string, unknown>): void => { try { opts.log?.(msg, meta); } catch { /* */ } };
  let stopped = false;
  let state: MobileServeState = 'off';
  let url: string | null = null;
  let lastError: string | undefined;
  let control: Duplex | null = null;
  let retryTimer: NodeJS.Timeout | null = null;
  let pingTimer: NodeJS.Timeout | null = null;
  let attempt = 0;
  let gen = 0;
  const pipes = new Set<Duplex>();

  const status = (): MobileServeStatus => ({ state, url, ...(lastError ? { lastError } : {}), active: pipes.size });
  const set = (s: MobileServeState, err?: string): void => {
    const changed = s !== state || err !== lastError;
    state = s;
    lastError = err;
    if (changed) { try { opts.onChange?.(status()); } catch { /* */ } }
  };
  const token = (): string => { try { return String(opts.getToken() || '').trim(); } catch { return ''; } };

  function handshake(bearer: string, conn: string | null): Promise<{ socket: Duplex; head: Buffer }> {
    return new Promise((resolve, reject) => {
      const mod = endpoint.protocol === 'http:' ? http : https;
      let settled = false;
      const done = (fn: () => void): void => { if (!settled) { settled = true; clearTimeout(deadline); fn(); } };
      const headers: Record<string, string> = {
        Connection: 'Upgrade', Upgrade: MOBILE_SERVE_PROTOCOL, Authorization: `Bearer ${bearer}`, 'X-MM-Device': opts.deviceId,
      };
      if (conn) headers['X-MM-Conn'] = conn;
      const req = mod.request({
        host: endpoint.hostname,
        port: endpoint.port || (endpoint.protocol === 'http:' ? 80 : 443),
        path: endpoint.pathname + endpoint.search,
        method: 'GET',
        agent: false,
        timeout: t.handshakeMs,
        headers,
      });
      const deadline = setTimeout(() => req.destroy(new Error('handshake deadline')), t.handshakeMs);
      if (typeof deadline.unref === 'function') deadline.unref();
      req.once('upgrade', (res, socket, head) => {
        if (res.statusCode !== 101 || String(res.headers.upgrade || '').toLowerCase() !== MOBILE_SERVE_PROTOCOL) {
          socket.destroy();
          return done(() => reject(new HandshakeError(res.statusCode || 0, 'unexpected upgrade')));
        }
        socket.setTimeout(0);
        return done(() => resolve({ socket, head: head || Buffer.alloc(0) }));
      });
      req.once('response', (res) => {
        res.resume();
        done(() => reject(new HandshakeError(res.statusCode || 0, `status ${res.statusCode}`)));
      });
      req.once('timeout', () => req.destroy(new Error('timeout')));
      req.once('error', (e) => done(() => reject(e)));
      req.end();
    });
  }

  function scheduleRetry(ms: number): void {
    if (stopped) return;
    if (retryTimer) clearTimeout(retryTimer);
    retryTimer = setTimeout(() => { retryTimer = null; void connect(); }, ms);
    if (typeof retryTimer.unref === 'function') retryTimer.unref();
  }
  const backoff = (): number => t.backoffMs[Math.min(attempt++, t.backoffMs.length - 1)];

  function dropControl(): void {
    if (pingTimer) { clearInterval(pingTimer); pingTimer = null; }
    const c = control;
    control = null;
    if (c && !c.destroyed) c.destroy();
  }

  async function connect(): Promise<void> {
    if (stopped) return;
    const my = ++gen;
    dropControl();
    let bearer = token();
    if (!bearer) { set('signed-out'); scheduleRetry(t.slowRetryMs); return; }
    set(state === 'online' || state === 'retrying' ? 'retrying' : 'connecting', lastError);
    let got: { socket: Duplex; head: Buffer };
    try {
      try {
        got = await handshake(bearer, null);
      } catch (e) {
        // 令牌过期：换一个新的再试一次
        if (e instanceof HandshakeError && e.status === 401 && opts.refreshToken) {
          bearer = String((await opts.refreshToken().catch(() => '')) || '').trim();
          if (!bearer) throw e;
          got = await handshake(bearer, null);
        } else throw e;
      }
    } catch (e) {
      if (my !== gen || stopped) return;
      const s = e instanceof HandshakeError ? e.status : 0;
      if (s === 401) { set('signed-out', 'denied'); scheduleRetry(t.slowRetryMs); return; }
      // 服务器没开这条通道 / 请求不对：隔久一点再试（服务端改好后能自己恢复）
      if (s === 400 || s === 403 || s === 404 || s === 503) { set('refused', `status ${s}`); scheduleRetry(t.slowRetryMs); return; }
      set('retrying', s ? `status ${s}` : String((e as Error)?.message || e));
      scheduleRetry(backoff());
      return;
    }
    if (my !== gen || stopped) { got.socket.destroy(); return; }
    attempt = 0;
    control = got.socket;
    const sock = got.socket;
    let buf = '';
    let heardAt = Date.now();
    const lost = (why: string): void => {
      if (control !== sock) return;
      dropControl();
      if (stopped) return;
      log('mobile serve: control lost', { why });
      set('retrying', why);
      scheduleRetry(backoff());
    };
    sock.on('data', (chunk: Buffer) => {
      heardAt = Date.now();
      buf += chunk.toString('utf8');
      let i: number;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i).trim();
        buf = buf.slice(i + 1);
        if (!line) continue;
        let msg: { t?: string; url?: string; id?: string } | null = null;
        try { msg = JSON.parse(line); } catch { /* 不认识的行不理 */ }
        if (!msg) continue;
        if (msg.t === 'hello' && typeof msg.url === 'string' && /^https:\/\/[^\s/]+\/[a-z0-9]{16}$/.test(msg.url)) {
          url = msg.url;
          set('online');
          try { opts.onChange?.(status()); } catch { /* */ }
        } else if (msg.t === 'open' && typeof msg.id === 'string' && /^[a-f0-9]{32}$/.test(msg.id)) {
          void openData(msg.id);
        }
      }
      if (buf.length > LINE_MAX) lost('bad-line');
    });
    sock.on('end', () => lost('closed'));
    sock.on('close', () => lost('closed'));
    sock.on('error', () => lost('error'));
    pingTimer = setInterval(() => {
      if (Date.now() - heardAt > t.deadMs) { lost('no-pong'); return; }
      if (!sock.destroyed) sock.write(`${JSON.stringify({ t: 'ping' })}\n`);
    }, t.pingMs);
    if (typeof pingTimer.unref === 'function') pingTimer.unref();
    if (got.head.length) sock.emit('data', got.head);
  }

  /** 服务器说有手机请求：再握一次手接上，转给本机手机页服务 */
  async function openData(id: string): Promise<void> {
    const port = opts.localPort();
    let up: { socket: Duplex; head: Buffer };
    try {
      // 用当前令牌：控制连接可以连着好几天，握手时的令牌早过期了（2.15.1 前一直用它，手机全部 10 秒后「暂时打不开」）
      try {
        up = await handshake(token(), id);
      } catch (e) {
        if (!(e instanceof HandshakeError && e.status === 401 && opts.refreshToken)) throw e;
        const fresh = String((await opts.refreshToken().catch(() => '')) || '').trim();
        // 换不到新令牌 = 真登录过期：重连控制连接，状态变「登录过期」，不再假装在线
        if (!fresh) { scheduleRetry(0); throw e; }
        up = await handshake(fresh, id);
      }
    } catch (e) {
      // user-error-ok：只写本机日志排障用，界面上不显示（手机端看到的是 replyOffline 的固定页面）
      log('mobile serve: data handshake failed', { status: e instanceof HandshakeError ? e.status : 0, error: String((e as Error)?.message || e) });
      return;
    }
    const remote = up.socket;
    if (stopped || !port) { replyOffline(remote); return; }
    const local = net.connect({ host: '127.0.0.1', port });
    pipes.add(remote);
    let connected = false;
    const close = (): void => {
      pipes.delete(remote);
      if (!remote.destroyed) remote.destroy();
      if (!local.destroyed) local.destroy();
    };
    // 本机手机页连不上（刚关掉 / 端口变了）：给手机回一个说明，不是直接断开
    const failLocal = (): void => {
      if (connected) { close(); return; }
      pipes.delete(remote);
      if (!local.destroyed) local.destroy();
      replyOffline(remote);
    };
    const connectTimer = setTimeout(failLocal, LOCAL_CONNECT_TIMEOUT_MS);
    if (typeof connectTimer.unref === 'function') connectTimer.unref();
    local.once('connect', () => {
      connected = true;
      clearTimeout(connectTimer);
      if (up.head.length) local.write(up.head);
      remote.pipe(local);
      local.pipe(remote);
    });
    local.on('error', failLocal);
    local.on('close', () => { if (connected) close(); });
    remote.on('error', close);
    remote.on('close', close);
  }

  /** 手机请求没法接到本机手机页时的回话（请求原文已经在路上，读掉不管） */
  function replyOffline(remote: Duplex): void {
    const body = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>暂时打不开</title>'
      + '<body style="font:16px/1.7 -apple-system,PingFang SC,Microsoft YaHei,sans-serif;padding:48px 24px;text-align:center;color:#1c2333">'
      + '<h3>暂时打不开</h3><p style="color:#667085">这台电脑上的会议手机页没有开启，请联系会议管理员。</p></body>';
    remote.on('error', () => { /* 手机那头已经走了 */ });
    remote.resume();
    remote.end(`HTTP/1.1 502 Bad Gateway\r\ncontent-type: text/html; charset=utf-8\r\ncontent-length: ${Buffer.byteLength(body)}\r\nconnection: close\r\n\r\n${body}`);
  }

  return {
    status,
    kick() {
      if (stopped) return;
      attempt = 0;
      if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
      void connect();
    },
    stop() {
      if (stopped) return;
      stopped = true;
      gen += 1;
      if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
      dropControl();
      for (const p of [...pipes]) p.destroy();
      pipes.clear();
      state = 'off';
      try { opts.onChange?.(status()); } catch { /* */ }
    },
  };
}

/**
 * 实际用哪个握手地址：设了 TOTALCLAW_MM_SERVE_TUNNEL 就照它（off / 0 / false = 关；只认 https，http 只认本机回环，
 * 免得登录令牌走明文）；没设时只有应用登录的是泰途自己的账号服务才用泰途转发服务器 —— 握手要带登录令牌，
 * 私有化部署（账号服务换成了别家）的令牌不能发给泰途。
 */
export function serveEndpointFor(env: Record<string, string | undefined>, authBaseUrl: string): string | null {
  const raw = String(env.TOTALCLAW_MM_SERVE_TUNNEL ?? '').trim();
  if (raw) {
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
  try {
    const host = (h: string): string => new URL(h).hostname.replace(/^www\./, '');
    return host(authBaseUrl) === host(MOBILE_SERVE_ENDPOINT) ? MOBILE_SERVE_ENDPOINT : null;
  } catch {
    return null;
  }
}
