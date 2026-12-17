/**
 * 2.12.2 手机页自动外网地址（用户 2026-12-17「每个能发通知的管理员能自动化就配置好」）。
 *
 * 要证明的：
 *   - 客户端（真的 mobileServeTunnel + 按服务端协议写的替身服务器 + 本机真的 http 服务）：
 *     连上就拿到地址；手机请求的字节原样到本机手机页、回话原样回去；令牌过期换一次；没登录不连；
 *     服务器断开自动重连、地址不变；停掉后不再连；本机手机页没开时手机拿到说明；地址格式不对不认。
 *   - 握手地址：只对泰途自己的账号服务开，私有化部署不把令牌发出去；环境变量能关、能指到本机联调。
 *   - 会议（真的服务 + 真落盘，通道用替身）：手机页服务开着才连、关掉就断；卡片地址 = 本机手填的 > 自动的 > 局域网；
 *     企业管理下发的地址是全公司一个，这台电脑有自动地址时用自己的；断线重连期间用最近一次的地址，换了账号不用；
 *     电脑编号只生成一次。
 * 真的官网转发服务（server/mm-forward/service.js）和这个客户端的端到端联调在官网仓库那边的测试和上线前实测里。
 */
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import http from 'node:http';
import net from 'node:net';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import crypto from 'node:crypto';

vi.mock('../accountScope', () => ({ accountPath: (...sub: string[]) => join(tmpdir(), 'mm-serve-unused', ...sub) }));
vi.mock('../sealedSecret', () => ({ canSealSecret: () => true, sealSecret: (s: string) => `S:${s}`, unsealSecret: (s: string) => s.slice(2) }));

import { createMobileServeTunnel, MOBILE_SERVE_ENDPOINT, serveEndpointFor, type MobileServeStatus, type MobileServeTunnel } from './mobileServeTunnel';
import { MeetingMgmtStore } from './store';
import { MeetingMgmtService, type MmExternals } from './service';

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
async function until(f: () => boolean, ms = 5000): Promise<void> {
  const t0 = Date.now();
  while (!f()) {
    if (Date.now() - t0 > ms) throw new Error('timeout');
    await sleep(10);
  }
}
const listen = (s: net.Server | http.Server): Promise<number> => new Promise((r) => s.listen(0, '127.0.0.1', () => r((s.address() as net.AddressInfo).port)));

const SLUG = 'k3m9x2q7w1z8p4r6';
const GOOD = 'at-good';

/** 按服务端协议写的替身：Upgrade: tc-mm-serve；控制连接 hello / open / pong；数据连接先送手机请求原文，再原样搬运 */
function fakeServer(o: { tokenOk?: (t: string) => boolean; status?: () => number; url?: string } = {}) {
  const calls: Array<{ device: string; conn: string | null; auth: string }> = [];
  const controls = new Set<net.Socket>();
  const waiting = new Map<string, (s: net.Socket) => void>();
  const server = http.createServer((_q, s) => { s.writeHead(426); s.end(); });
  server.on('upgrade', (req, socket: net.Socket) => {
    const auth = String(req.headers.authorization || '');
    const device = String(req.headers['x-mm-device'] || '');
    const conn = req.headers['x-mm-conn'] === undefined ? null : String(req.headers['x-mm-conn']);
    calls.push({ device, conn, auth });
    const forced = o.status?.() ?? 0;
    const tokenOk = (o.tokenOk ?? ((t) => t === GOOD))(auth.replace(/^Bearer /, ''));
    const refuse = (code: number): void => { socket.end(`HTTP/1.1 ${code} No\r\ncontent-length: 0\r\nconnection: close\r\n\r\n`); };
    if (forced) return refuse(forced);
    if (!tokenOk) return refuse(401);
    if (String(req.headers.upgrade).toLowerCase() !== 'tc-mm-serve') return refuse(400);
    socket.write('HTTP/1.1 101 Switching Protocols\r\nupgrade: tc-mm-serve\r\nconnection: Upgrade\r\n\r\n');
    if (conn) {
      const take = waiting.get(conn);
      waiting.delete(conn);
      if (take) take(socket); else socket.destroy();
      return;
    }
    controls.add(socket);
    socket.on('close', () => controls.delete(socket));
    socket.on('end', () => socket.destroy());
    socket.on('error', () => {});
    socket.write(`${JSON.stringify({ t: 'hello', url: o.url ?? `https://mm.taituai.com/${SLUG}` })}\n`);
    let buf = '';
    socket.on('data', (c) => {
      buf += c.toString();
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i);
        buf = buf.slice(i + 1);
        if (JSON.parse(line).t === 'ping') socket.write(`${JSON.stringify({ t: 'pong' })}\n`);
      }
    });
  });
  /** 模拟一个手机请求：通知电脑接上来，把请求原文交过去，收回完整回话 */
  async function phone(raw: Buffer): Promise<Buffer> {
    const ctl = [...controls][0];
    if (!ctl) throw new Error('no control');
    const id = crypto.randomBytes(16).toString('hex');
    const got = new Promise<net.Socket>((r) => waiting.set(id, r));
    ctl.write(`${JSON.stringify({ t: 'open', id })}\n`);
    const data = await got;
    data.write(raw);
    const chunks: Buffer[] = [];
    await new Promise<void>((r) => { data.on('data', (c) => chunks.push(c)); data.on('close', () => r()); data.on('end', () => r()); });
    return Buffer.concat(chunks);
  }
  return { server, calls, controls, phone, dropAll: () => { for (const c of controls) c.destroy(); } };
}

describe('客户端：连上、搬运、重连', () => {
  const open: Array<{ close(): void }> = [];
  afterEach(() => { for (const x of open.splice(0)) x.close(); });

  async function setup(o: Parameters<typeof fakeServer>[0] & { token?: () => string; refresh?: () => Promise<string>; localPort?: () => number | null } = {}) {
    const fake = fakeServer(o);
    const port = await listen(fake.server);
    const local = http.createServer((q, s) => {
      const cs: Buffer[] = [];
      q.on('data', (c) => cs.push(c));
      q.on('end', () => {
        const body = Buffer.concat(cs);
        const out = JSON.stringify({ url: q.url, len: body.length, sha: crypto.createHash('sha256').update(body).digest('hex'), fwd: q.headers['x-forwarded-for'] ?? null });
        s.writeHead(200, { 'content-type': 'application/json', 'content-length': Buffer.byteLength(out), connection: 'close' });
        s.end(out);
      });
    });
    const localPort = await listen(local);
    const changes: MobileServeStatus[] = [];
    const t = createMobileServeTunnel({
      endpoint: `http://127.0.0.1:${port}/mm-open/api/serve-tunnel`,
      getToken: o.token ?? (() => GOOD),
      ...(o.refresh ? { refreshToken: o.refresh } : {}),
      deviceId: 'dev-0123456789abcdef',
      localPort: o.localPort ?? (() => localPort),
      onChange: (s) => changes.push(s),
      timing: { backoffMs: [30, 60], pingMs: 50, deadMs: 1000, slowRetryMs: 60_000 },
    });
    open.push({ close: () => { t.stop(); fake.dropAll(); fake.server.close(); local.close(); } });
    return { t, fake, changes };
  }

  it('连上就拿到地址；手机的请求（含 4MB 正文）原样到本机手机页，回话原样回去；握手带令牌和电脑编号', async () => {
    const { t, fake } = await setup();
    t.kick();
    await until(() => t.status().state === 'online');
    expect(t.status().url).toBe(`https://mm.taituai.com/${SLUG}`);
    expect(fake.calls[0]).toEqual({ device: 'dev-0123456789abcdef', conn: null, auth: `Bearer ${GOOD}` });

    const body = crypto.randomBytes(4 * 1024 * 1024);
    const head = `POST /api/upload?x=1 HTTP/1.1\r\nhost: mm.taituai.com\r\nx-forwarded-for: 203.0.113.9\r\ncontent-length: ${body.length}\r\nconnection: close\r\n\r\n`;
    const res = (await fake.phone(Buffer.concat([Buffer.from(head), body]))).toString('latin1');
    expect(res.startsWith('HTTP/1.1 200')).toBe(true);
    const json = JSON.parse(res.slice(res.indexOf('\r\n\r\n') + 4));
    expect(json).toEqual({ url: '/api/upload?x=1', len: body.length, sha: crypto.createHash('sha256').update(body).digest('hex'), fwd: '203.0.113.9' });
    // 数据连接带的是同一台电脑、服务器给的连接编号
    const data = fake.calls.find((c) => c.conn);
    expect(data?.device).toBe('dev-0123456789abcdef');
    expect(data?.conn).toMatch(/^[a-f0-9]{32}$/);
  });

  it('并发 20 个手机请求各回各的', async () => {
    const { t, fake } = await setup();
    t.kick();
    await until(() => t.status().state === 'online');
    const rs = await Promise.all(Array.from({ length: 20 }, (_, i) => fake.phone(Buffer.from(`GET /p/${i} HTTP/1.1\r\nhost: x\r\nconnection: close\r\n\r\n`))));
    rs.forEach((r, i) => {
      const s = r.toString();
      expect(JSON.parse(s.slice(s.indexOf('\r\n\r\n') + 4)).url).toBe(`/p/${i}`);
    });
  });

  it('服务器断开：自动重连，地址不变；心跳有回音一直在线', async () => {
    const { t, fake } = await setup();
    t.kick();
    await until(() => t.status().state === 'online');
    await sleep(200);
    expect(t.status().state).toBe('online');
    fake.dropAll();
    await until(() => t.status().state === 'retrying');
    expect(t.status().url).toBe(`https://mm.taituai.com/${SLUG}`);
    await until(() => t.status().state === 'online');
    expect(fake.calls.filter((c) => !c.conn)).toHaveLength(2);
  });

  it('令牌过期：换一个新的再连；换不到就是「没登录」，不一直重试', async () => {
    let token = 'at-old';
    const refresh = vi.fn(async () => { token = GOOD; return GOOD; });
    const a = await setup({ token: () => token, refresh });
    a.t.kick();
    await until(() => a.t.status().state === 'online');
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(a.fake.calls.map((c) => c.auth)).toEqual(['Bearer at-old', `Bearer ${GOOD}`]);

    const refresh2 = vi.fn(async () => '');
    const b = await setup({ token: () => 'at-old', refresh: refresh2 });
    b.t.kick();
    await until(() => b.t.status().state === 'signed-out');
    await sleep(150);
    expect(b.fake.calls).toHaveLength(1);
  });

  it('2.15.1：连着期间令牌过期，手机请求用当前令牌、401 换一次新的照样打开；换不到就重连成「没登录」，不再假装在线', async () => {
    let valid = GOOD;
    let token = GOOD;
    const refresh = vi.fn(async () => { token = 'at-new'; return token; });
    const a = await setup({ token: () => token, refresh, tokenOk: (x) => x === valid });
    a.t.kick();
    await until(() => a.t.status().state === 'online');
    valid = 'at-new'; // 控制连接还连着，服务器那边令牌已过期
    const res = (await a.fake.phone(Buffer.from('GET /m HTTP/1.1\r\nhost: x\r\nconnection: close\r\n\r\n'))).toString();
    expect(res.startsWith('HTTP/1.1 200')).toBe(true);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(a.fake.calls.filter((c) => c.conn).map((c) => c.auth)).toEqual([`Bearer ${GOOD}`, 'Bearer at-new']);

    let valid2 = GOOD;
    const b = await setup({ token: () => GOOD, refresh: async () => '', tokenOk: (x) => x === valid2 });
    b.t.kick();
    await until(() => b.t.status().state === 'online');
    valid2 = 'none';
    void b.fake.phone(Buffer.from('GET /m HTTP/1.1\r\n\r\n')).catch(() => undefined);
    await until(() => b.t.status().state === 'signed-out');
  });

  it('没登录不连；服务器说这条通道没开（503）就隔久一点再试，不狂连', async () => {
    const a = await setup({ token: () => '' });
    a.t.kick();
    await until(() => a.t.status().state === 'signed-out');
    expect(a.fake.calls).toHaveLength(0);

    const b = await setup({ status: () => 503 });
    b.t.kick();
    await until(() => b.t.status().state === 'refused');
    await sleep(150);
    expect(b.fake.calls).toHaveLength(1);
  });

  it('网络错误（服务器连不上）按退避重试，服务器起来后自己连上', async () => {
    const holder = net.createServer();
    const port = await listen(holder);
    await new Promise((r) => holder.close(r));
    const t = createMobileServeTunnel({
      endpoint: `http://127.0.0.1:${port}/mm-open/api/serve-tunnel`, getToken: () => GOOD, deviceId: 'dev-0123456789abcdef',
      localPort: () => null, timing: { backoffMs: [30, 60], pingMs: 50, deadMs: 1000 },
    });
    open.push({ close: () => t.stop() });
    t.kick();
    await until(() => t.status().state === 'retrying');
    const fake = fakeServer();
    await new Promise<void>((r) => fake.server.listen(port, '127.0.0.1', () => r()));
    open.push({ close: () => { fake.dropAll(); fake.server.close(); } });
    await until(() => t.status().state === 'online', 3000);
  });

  it('停掉后断开、不再重连', async () => {
    const { t, fake } = await setup();
    t.kick();
    await until(() => t.status().state === 'online');
    t.stop();
    expect(t.status().state).toBe('off');
    await until(() => fake.controls.size === 0);
    await sleep(150);
    expect(fake.calls).toHaveLength(1);
  });

  it('本机手机页没开（没有端口 / 端口连不上）：手机拿到「暂时打不开」的说明页，不是干等', async () => {
    const a = await setup({ localPort: () => null });
    a.t.kick();
    await until(() => a.t.status().state === 'online');
    const r1 = (await a.fake.phone(Buffer.from('GET / HTTP/1.1\r\nhost: x\r\n\r\n'))).toString();
    expect(r1.startsWith('HTTP/1.1 502')).toBe(true);
    expect(r1).toContain('暂时打不开');

    const dead = net.createServer();
    const deadPort = await listen(dead);
    await new Promise((r) => dead.close(r));
    const b = await setup({ localPort: () => deadPort });
    b.t.kick();
    await until(() => b.t.status().state === 'online');
    const r2 = (await b.fake.phone(Buffer.from('GET / HTTP/1.1\r\nhost: x\r\n\r\n'))).toString();
    expect(r2.startsWith('HTTP/1.1 502')).toBe(true);
  });

  it('服务器给的地址格式不对就不认（不会把卡片指到别处）', async () => {
    const { t } = await setup({ url: 'https://evil.example.com/x?y=1' });
    t.kick();
    await sleep(200);
    expect(t.status().state).not.toBe('online');
    expect(t.status().url).toBeNull();
  });
});

describe('握手地址：只对泰途账号开', () => {
  it('应用登录的是泰途账号服务 → 泰途转发服务器；别家（私有化部署）→ 不连', () => {
    expect(serveEndpointFor({}, 'https://taituai.com/api')).toBe(MOBILE_SERVE_ENDPOINT);
    expect(serveEndpointFor({}, 'https://www.taituai.com/api')).toBe(MOBILE_SERVE_ENDPOINT);
    expect(serveEndpointFor({}, 'https://auth.corp.example.com/api')).toBeNull();
    expect(serveEndpointFor({}, '')).toBeNull();
  });
  it('环境变量：off 关掉；https 照用；http 只认本机回环（令牌不走明文出去）', () => {
    expect(serveEndpointFor({ TOTALCLAW_MM_SERVE_TUNNEL: 'off' }, 'https://taituai.com/api')).toBeNull();
    expect(serveEndpointFor({ TOTALCLAW_MM_SERVE_TUNNEL: 'https://t.example.com/s' }, '')).toBe('https://t.example.com/s');
    expect(serveEndpointFor({ TOTALCLAW_MM_SERVE_TUNNEL: 'http://127.0.0.1:3190/s' }, '')).toBe('http://127.0.0.1:3190/s');
    expect(serveEndpointFor({ TOTALCLAW_MM_SERVE_TUNNEL: 'http://10.0.0.5/s' }, 'https://taituai.com/api')).toBeNull();
  });
});

// ─── 会议里怎么用 ────────────────────────────────────────────────────

let tmp = '';
beforeAll(() => { tmp = mkdtempSync(join(tmpdir(), 'mm-serve-')); });
afterAll(() => { rmSync(tmp, { recursive: true, force: true }); });

const AUTO = `https://mm.taituai.com/${SLUG}`;

/** 通道替身：状态由测试改，改了照真的一样回调 onChange */
function fakeTunnelFactory() {
  const made: Array<{ deviceId: string; tunnel: MobileServeTunnel; set(s: Partial<MobileServeStatus>): void; stopped: boolean; localPort(): number | null }> = [];
  let account = 'acct-a';
  const factory = {
    create(o: { deviceId: string; localPort(): number | null; onChange(s: MobileServeStatus): void }): MobileServeTunnel {
      let st: MobileServeStatus = { state: 'connecting', url: null, active: 0 };
      const rec = {
        deviceId: o.deviceId, stopped: false, localPort: o.localPort,
        set(s: Partial<MobileServeStatus>) { st = { ...st, ...s }; o.onChange(st); },
        tunnel: {
          status: () => st,
          kick: () => {},
          stop: () => { rec.stopped = true; st = { ...st, state: 'off' }; },
        } as MobileServeTunnel,
      };
      made.push(rec);
      return rec.tunnel;
    },
    account: () => account,
  };
  return { factory, made, setAccount: (a: string) => { account = a; } };
}

function make(dirName: string, withTunnel = true) {
  const tf = fakeTunnelFactory();
  const ext: Partial<MmExternals> = {
    startScheduler: vi.fn(() => () => {}),
    startMobileServer: vi.fn(async () => ({ url: 'http://192.168.1.5:8280', port: 8280, stop: vi.fn(async () => {}) })),
    seal: { can: () => true, seal: (s) => `S:${s}`, unseal: (s) => s.slice(2) },
    ...(withTunnel ? { serveTunnel: tf.factory } : {}),
  };
  const store = new MeetingMgmtStore(() => join(tmp, dirName));
  const svc = new MeetingMgmtService({ store, llm: async () => null, now: () => Date.now(), ext: ext as MmExternals, logger: { warn: vi.fn(), info: vi.fn() } });
  const call = <R = any>(actor: string | null, action: string, payload: unknown = {}): Promise<R> => svc.dispatch(actor, action, payload, 'pc') as Promise<R>;
  return { svc, store, call, tf };
}

describe('会议：自动外网地址', () => {
  it('手机页服务开着才连；连上后专属链接、二维码用自动地址；关掉服务就断开、回到「没开」', async () => {
    const t = make('basic');
    expect(t.tf.made).toHaveLength(0);
    await t.call('linxiao', 'mobile.start');
    expect(t.tf.made).toHaveLength(1);
    expect(t.tf.made[0].localPort()).toBe(8280);
    // 还没连上：链接是局域网的
    expect((await t.call<any>('linxiao', 'mobile.link', {})).url).toMatch(/^http:\/\/192\.168\.1\.5:8280\//);
    t.tf.made[0].set({ state: 'online', url: AUTO });
    const st = await t.call<any>('linxiao', 'mobile.status');
    expect(st).toMatchObject({ running: true, lanOnly: false, publicBase: AUTO, auto: { state: 'online', url: AUTO, manual: false } });
    expect((await t.call<any>('linxiao', 'mobile.link', {})).url.startsWith(`${AUTO}/`)).toBe(true);
    await t.call('linxiao', 'mobile.stop');
    expect(t.tf.made[0].stopped).toBe(true);
    expect(await t.call<any>('linxiao', 'mobile.status')).toEqual({ running: false });
    await t.svc.stop();
  });

  it('本机手填的卡片地址优先（自动地址照连着，状态里标明没在用）', async () => {
    const t = make('manual');
    await t.call('linxiao', 'wecom.save', { corpId: 'ww1', agentId: '1', secret: 's', cardBaseUrl: 'https://my.example.com/mm' });
    await t.call('linxiao', 'mobile.start');
    t.tf.made[0].set({ state: 'online', url: AUTO });
    const st = await t.call<any>('linxiao', 'mobile.status');
    expect(st.publicBase).toBe('https://my.example.com/mm');
    expect(st.auto).toEqual({ state: 'online', url: AUTO, manual: true });
    expect((await t.call<any>('linxiao', 'mobile.link', {})).url.startsWith('https://my.example.com/mm/')).toBe(true);
    await t.svc.stop();
  });

  it('断线重连期间、应用重启后还没连上：用最近一次拿到的地址；换了登录账号不用；没登录不用', async () => {
    const t = make('persist');
    await t.call('linxiao', 'mobile.start');
    t.tf.made[0].set({ state: 'online', url: AUTO });
    expect(t.store.read().serve).toMatchObject({ url: AUTO, account: 'acct-a' });
    t.tf.made[0].set({ state: 'retrying' });
    expect((await t.call<any>('linxiao', 'mobile.status')).publicBase).toBe(AUTO);
    await t.svc.stop();

    // 应用重启：同一份数据，通道刚开始连
    const t2 = make('persist');
    await t2.call('linxiao', 'mobile.start');
    expect(t2.tf.made[0].tunnel.status().state).toBe('connecting');
    expect((await t2.call<any>('linxiao', 'mobile.status')).publicBase).toBe(AUTO);
    t2.tf.setAccount('acct-b');
    expect((await t2.call<any>('linxiao', 'mobile.status')).publicBase).toBeUndefined();
    // 换回原账号：按它重连，重连期间照用它最近一次的地址；没登录（signed-out）不用
    t2.tf.setAccount('acct-a');
    expect((await t2.call<any>('linxiao', 'mobile.status')).publicBase).toBe(AUTO);
    t2.tf.made.at(-1)!.set({ state: 'signed-out' });
    expect((await t2.call<any>('linxiao', 'mobile.status')).publicBase).toBeUndefined();
    await t2.svc.stop();
  });

  it('在线时换了登录账号：旧账号的通道断开、按新账号重连，卡片链接不再带旧账号的地址', async () => {
    const t = make('switch');
    await t.call('linxiao', 'mobile.start');
    t.tf.made[0].set({ state: 'online', url: AUTO });
    expect((await t.call<any>('linxiao', 'mobile.link', {})).url.startsWith(`${AUTO}/`)).toBe(true);
    t.tf.setAccount('acct-b');
    expect((await t.call<any>('linxiao', 'mobile.link', {})).url).toMatch(/^http:\/\/192\.168\.1\.5:8280\//);
    expect(t.tf.made[0].stopped).toBe(true);
    expect(t.tf.made).toHaveLength(2);
    expect(t.tf.made[1].deviceId).toBe(t.tf.made[0].deviceId);
    await t.svc.stop();
  });

  it('电脑编号只生成一次（重开服务、应用重启都是同一个）', async () => {
    const t = make('device');
    await t.call('linxiao', 'mobile.start');
    await t.call('linxiao', 'mobile.stop');
    await t.call('linxiao', 'mobile.start');
    await t.svc.stop();
    const t2 = make('device');
    await t2.call('linxiao', 'mobile.start');
    const ids = [...t.tf.made, ...t2.tf.made].map((m) => m.deviceId);
    expect(ids).toHaveLength(3);
    expect(new Set(ids).size).toBe(1);
    expect(ids[0]).toMatch(/^[A-Za-z0-9_-]{16,64}$/);
    await t2.svc.stop();
  });

  it('没有这项能力（私有化部署 / 老环境）：和原来一样，只有局域网地址', async () => {
    const t = make('none', false);
    await t.call('linxiao', 'mobile.start');
    const st = await t.call<any>('linxiao', 'mobile.status');
    expect(st).toEqual({ running: true, url: 'http://192.168.1.5:8280', lanOnly: true });
    await t.svc.stop();
  });
});
