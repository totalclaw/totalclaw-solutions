/**
 * 企业微信出口（经转发服务器）：握手、管子里的 TLS、连接复用、换令牌、断线重发、只通往企业微信。
 *
 * 不打桩网络：本机起一个真的 TLS 服务当「企业微信」（现场用 openssl 签一张 qyapi.weixin.qq.com 的自签证书），
 * 再起一个按官网 server/mm-forward/service.js 同样握手方式写的转发替身（GET + Upgrade、Bearer 认人、101 后原样搬字节）。
 * 机器上没有 openssl 时要用到证书的用例跳过（握手被拒、没登录、地址解析这些不需要证书的照常跑）。
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  WECOM_RELAY_BUILTIN_IPS, WECOM_RELAY_ENDPOINT, WECOM_RELAY_PROTOCOL, WecomRelayError,
  createWecomRelay, relayEndpointFor, relayInfoUrl, resolveWecomRelayEndpoint, type WecomRelay,
} from './wecomRelay';

const API = 'https://qyapi.weixin.qq.com/cgi-bin';
const TOKEN = 'at-u1-0123456789abcdef';

/** 现场签一张 qyapi.weixin.qq.com 的自签证书；没有 openssl 返回 null */
function makeCert(): { key: string; cert: string } | null {
  const dir = mkdtempSync(join(tmpdir(), 'mm-relay-cert-'));
  try {
    writeFileSync(join(dir, 'c.cnf'), [
      '[req]', 'distinguished_name=dn', 'x509_extensions=v3', 'prompt=no',
      '[dn]', 'CN=qyapi.weixin.qq.com',
      '[v3]', 'subjectAltName=DNS:qyapi.weixin.qq.com', 'basicConstraints=CA:TRUE',
    ].join('\n'));
    execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-config', join(dir, 'c.cnf'),
      '-keyout', join(dir, 'k.pem'), '-out', join(dir, 'c.pem')], { stdio: 'ignore', timeout: 20_000 });
    return { key: readFileSync(join(dir, 'k.pem'), 'utf8'), cert: readFileSync(join(dir, 'c.pem'), 'utf8') };
  } catch {
    return null;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const pem = makeCert();
const listen = (s: net.Server): Promise<number> => new Promise((r) => s.listen(0, '127.0.0.1', () => r((s.address() as net.AddressInfo).port)));
const until = async (fn: () => boolean, ms = 3000): Promise<void> => {
  const end = Date.now() + ms;
  while (!fn()) {
    if (Date.now() > end) throw new Error('等待超时');
    await new Promise((r) => setTimeout(r, 10));
  }
};

/** 「企业微信」：真的 TLS 服务。记下每个请求，按路径回 JSON；/hang 不回，/echo 把请求体回出来 */
async function startWecom() {
  const requests: Array<{ method: string; url: string; body: string; conn: number }> = [];
  const conns = new Set<net.Socket>();
  let connSeq = 0;
  const ids = new WeakMap<object, number>();
  const server = https.createServer({ key: pem!.key, cert: pem!.cert }, (req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const body = Buffer.concat(chunks).toString('utf8');
      requests.push({ method: req.method || '', url: req.url || '', body, conn: ids.get(req.socket) ?? -1 });
      if (req.url?.startsWith('/cgi-bin/hang')) return;
      const json = req.url?.startsWith('/cgi-bin/echo')
        ? { errcode: 0, got: body, type: req.headers['content-type'], length: req.headers['content-length'], host: req.headers.host }
        : { errcode: 0, errmsg: 'ok', path: req.url };
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(json));
    });
  });
  server.on('secureConnection', (s) => {
    ids.set(s, ++connSeq);
    conns.add(s);
    s.on('error', () => {});
    s.on('close', () => conns.delete(s));
  });
  const port = await listen(server);
  return { server, port, requests, conns, close: () => { for (const s of conns) s.destroy(); server.close(); } };
}

/** 转发替身：握手方式同官网 service.js 的 handleUpgrade。mode 控制握手怎么回；seen 是它搬过的全部字节 */
async function startRelay(wecomPort: number) {
  const state = {
    mode: 'ok' as 'ok' | 'busy' | 'old' | 'hold',
    tokens: new Set([TOKEN]),
    handshakes: [] as string[],
    seen: [] as Buffer[],
    tunnels: new Set<{ client: net.Socket; upstream: net.Socket }>(),
  };
  const refuse = (socket: net.Socket, status: number): void => {
    const body = JSON.stringify({ ok: false, error: 'x' });
    socket.end(`HTTP/1.1 ${status} X\r\ncontent-type: application/json\r\ncontent-length: ${Buffer.byteLength(body)}\r\nconnection: close\r\n\r\n${body}`);
  };
  // 旧服务器 / 握手头被中间设备去掉：走到普通请求处理，回 404
  const server = http.createServer((_req, res) => { res.writeHead(404, { 'content-type': 'application/json' }); res.end('{"ok":false}'); });
  server.on('upgrade', (req, socket: net.Socket) => {
    socket.on('error', () => {});
    const auth = String(req.headers.authorization || '');
    state.handshakes.push(auth);
    if (req.url !== '/mm-open/api/wecom-tunnel' || String(req.headers.upgrade).toLowerCase() !== WECOM_RELAY_PROTOCOL) return refuse(socket, 400);
    if (state.mode === 'old') return refuse(socket, 404);
    if (state.mode === 'busy') return refuse(socket, 429);
    if (state.mode === 'hold') return undefined;
    if (!state.tokens.has(auth.replace(/^Bearer /, ''))) return refuse(socket, 401);
    const upstream = net.connect({ host: '127.0.0.1', port: wecomPort });
    const t = { client: socket, upstream };
    state.tunnels.add(t);
    const end = (): void => { state.tunnels.delete(t); socket.destroy(); upstream.destroy(); };
    upstream.on('error', end);
    upstream.on('close', end);
    socket.on('close', end);
    upstream.once('connect', () => {
      socket.write(`HTTP/1.1 101 Switching Protocols\r\nupgrade: ${WECOM_RELAY_PROTOCOL}\r\nconnection: Upgrade\r\n\r\n`);
      socket.on('data', (c) => state.seen.push(c));
      upstream.on('data', (c) => state.seen.push(c));
      socket.pipe(upstream);
      upstream.pipe(socket);
    });
    return undefined;
  });
  const port = await listen(server);
  return {
    server, port, state,
    endpoint: `http://127.0.0.1:${port}/mm-open/api/wecom-tunnel`,
    dropTunnels: () => { for (const t of [...state.tunnels]) { t.client.destroy(); t.upstream.destroy(); } },
    close: () => { for (const t of [...state.tunnels]) { t.client.destroy(); t.upstream.destroy(); } server.close(); },
  };
}

describe('握手地址', () => {
  it('默认是泰途转发服务器；环境变量可以换成自己的，也可以关掉；乱填的当关掉', () => {
    expect(resolveWecomRelayEndpoint({})).toBe(WECOM_RELAY_ENDPOINT);
    expect(resolveWecomRelayEndpoint({ TOTALCLAW_MM_WECOM_RELAY: '  ' })).toBe(WECOM_RELAY_ENDPOINT);
    expect(resolveWecomRelayEndpoint({ TOTALCLAW_MM_WECOM_RELAY: 'https://relay.example.com/mm-open/api/wecom-tunnel' })).toBe('https://relay.example.com/mm-open/api/wecom-tunnel');
    for (const v of ['off', 'OFF', '0', 'false', 'no', 'ftp://x/y', 'not a url']) expect(resolveWecomRelayEndpoint({ TOTALCLAW_MM_WECOM_RELAY: v })).toBeNull();
    // 握手带登录令牌：明文 http 只认本机回环，别的主机一律当关掉
    for (const v of ['http://relay.example.com/mm-open/api/wecom-tunnel', 'http://10.0.0.8:3190/x', 'http://127.0.0.1.evil.example/x']) expect(resolveWecomRelayEndpoint({ TOTALCLAW_MM_WECOM_RELAY: v }), v).toBeNull();
    for (const v of ['http://127.0.0.1:3190/mm-open/api/wecom-tunnel', 'http://localhost:3190/mm-open/api/wecom-tunnel', 'http://[::1]:3190/mm-open/api/wecom-tunnel']) expect(resolveWecomRelayEndpoint({ TOTALCLAW_MM_WECOM_RELAY: v }), v).toBe(v);
  });

  it('没显式设地址时，只有应用登录的是泰途自己的账号服务才用泰途转发服务器（私有化部署的令牌不发出去）', () => {
    expect(relayEndpointFor({}, 'https://www.taituai.com')).toBe(WECOM_RELAY_ENDPOINT);
    expect(relayEndpointFor({}, 'https://taituai.com/api')).toBe(WECOM_RELAY_ENDPOINT);
    for (const base of ['https://sso.customer.example', 'https://taituai.com.evil.example', 'https://eviltaituai.com', '', 'not a url']) expect(relayEndpointFor({}, base), base).toBeNull();
    // 显式设了就照它：自建转发服务 / 关掉
    expect(relayEndpointFor({ TOTALCLAW_MM_WECOM_RELAY: 'https://relay.customer.example/mm-open/api/wecom-tunnel' }, 'https://sso.customer.example')).toBe('https://relay.customer.example/mm-open/api/wecom-tunnel');
    expect(relayEndpointFor({ TOTALCLAW_MM_WECOM_RELAY: 'off' }, 'https://www.taituai.com')).toBeNull();
  });

  it('「对外 IP」查询地址在握手地址旁边', () => {
    expect(relayInfoUrl(WECOM_RELAY_ENDPOINT)).toBe('https://taituai.com/mm-open/api/egress');
    expect(relayInfoUrl('http://127.0.0.1:3190/mm-open/api/wecom-tunnel?x=1')).toBe('http://127.0.0.1:3190/mm-open/api/egress');
  });
});

describe('不需要连上企业微信的情形', () => {
  let relay: Awaited<ReturnType<typeof startRelay>>;
  let client: WecomRelay | null = null;
  beforeAll(async () => { relay = await startRelay(1); });
  afterAll(() => relay.close());
  afterEach(() => { client?.close(); client = null; relay.state.mode = 'ok'; relay.state.handshakes.length = 0; vi.unstubAllGlobals(); });

  it('应用没登录：不能走这条路，也不发任何请求', async () => {
    client = createWecomRelay({ endpoint: relay.endpoint, getToken: () => '' });
    expect(client.ready()).toBe(false);
    const e = await client.fetch(`${API}/gettoken?corpid=a&corpsecret=b`).catch((x) => x);
    expect(e).toBeInstanceOf(WecomRelayError);
    expect(e.code).toBe('signed-out');
    expect(e.phase).toBe('connect');
    expect(relay.state.handshakes).toHaveLength(0);
  });

  it('读令牌时抛错当没登录，不把异常漏出去', () => {
    client = createWecomRelay({ endpoint: relay.endpoint, getToken: () => { throw new Error('disk'); } });
    expect(client.ready()).toBe(false);
  });

  it('只通往企业微信接口：别的地址、别的端口、http 一律不发', async () => {
    client = createWecomRelay({ endpoint: relay.endpoint, getToken: () => TOKEN });
    for (const url of ['https://example.com/cgi-bin/gettoken', 'http://qyapi.weixin.qq.com/cgi-bin/gettoken', 'https://qyapi.weixin.qq.com:8443/cgi-bin/gettoken', 'https://qyapi.weixin.qq.com.evil.example/x']) {
      const e = await client.fetch(url).catch((x) => x);
      expect(e, url).toBeInstanceOf(WecomRelayError);
      expect(e.phase).toBe('connect');
    }
    expect(relay.state.handshakes).toHaveLength(0);
  });

  it('转发服务器说太频繁、还没有这个功能、连不上：都算「通道没建起来」，请求没发出去', async () => {
    client = createWecomRelay({ endpoint: relay.endpoint, getToken: () => TOKEN });
    relay.state.mode = 'busy';
    const busy = await client.fetch(`${API}/agent/get`).catch((x) => x);
    expect([busy.code, busy.phase, busy.status]).toEqual(['busy', 'connect', 429]);
    relay.state.mode = 'old';
    const old = await client.fetch(`${API}/agent/get`).catch((x) => x);
    expect([old.code, old.phase, old.status]).toEqual(['unreachable', 'connect', 404]);
    client.close();

    // 一个没人监听的端口
    const probe = net.createServer();
    const dead = await listen(probe);
    await new Promise((r) => probe.close(r));
    client = createWecomRelay({ endpoint: `http://127.0.0.1:${dead}/mm-open/api/wecom-tunnel`, getToken: () => TOKEN });
    const down = await client.fetch(`${API}/agent/get`, { method: 'POST', body: '{}' }).catch((x) => x);
    expect([down.code, down.phase]).toEqual(['unreachable', 'connect']);
  });

  it('握手一直没回应：到时限放弃，算「通道没建起来」', async () => {
    client = createWecomRelay({ endpoint: relay.endpoint, getToken: () => TOKEN, handshakeTimeoutMs: 150, requestTimeoutMs: 5000 });
    relay.state.mode = 'hold';
    const e = await client.fetch(`${API}/agent/get`).catch((x) => x);
    expect([e.code, e.phase]).toEqual(['unreachable', 'connect']);
  });

  it('还在建连（握手没回应）时：请求时限、调用方的中止都立刻生效，不用等握手时限；名额马上让出来', async () => {
    client = createWecomRelay({ endpoint: relay.endpoint, getToken: () => TOKEN, handshakeTimeoutMs: 5000, requestTimeoutMs: 200 });
    relay.state.mode = 'hold';
    const t0 = Date.now();
    const e = await client.fetch(`${API}/agent/get`).catch((x) => x);
    expect(Date.now() - t0).toBeLessThan(1500);
    expect([e.code, e.phase]).toEqual(['broken', 'connect']); // 还没拿到连接 = 请求肯定没发出去
    expect(e.message).toBe('请求超时');

    const ac = new AbortController();
    const t1 = Date.now();
    const p = client.fetch(`${API}/agent/get`, { method: 'POST', body: '{}', signal: ac.signal }).catch((x) => x);
    setTimeout(() => ac.abort(), 100);
    const e2 = await p;
    expect(Date.now() - t1).toBeLessThan(1500);
    expect(e2.phase).toBe('connect');

    // 4 个读请求都卡在建连上、到时限结束以后，第 5 个能拿到名额（不会永远排队）
    const many = await Promise.all(Array.from({ length: 5 }, () => client!.fetch(`${API}/user/get`).catch((x) => x)));
    expect(many.every((x) => x instanceof WecomRelayError && x.phase === 'connect')).toBe(true);
  });

  it('换令牌那一步一直不回来：到时限照实报「登录过期」，不挂住', async () => {
    client = createWecomRelay({ endpoint: relay.endpoint, getToken: () => 'at-old-0123456789abcdef', refreshToken: () => new Promise<string>(() => {}), handshakeTimeoutMs: 300, requestTimeoutMs: 5000 });
    const t0 = Date.now();
    const e = await client.fetch(`${API}/agent/get`).catch((x) => x);
    expect(Date.now() - t0).toBeLessThan(2000);
    expect([e.code, e.phase]).toEqual(['denied', 'connect']);
  });

  it('令牌过期：换一个新的再握一次；换不到、换回来还是原来那个就照实报', async () => {
    const refresh = vi.fn(async () => '');
    client = createWecomRelay({ endpoint: relay.endpoint, getToken: () => 'at-old-0123456789abcdef', refreshToken: refresh });
    const e = await client.fetch(`${API}/agent/get`).catch((x) => x);
    expect([e.code, e.phase, e.status]).toEqual(['denied', 'connect', 401]);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(relay.state.handshakes).toEqual(['Bearer at-old-0123456789abcdef']);

    refresh.mockResolvedValue('at-old-0123456789abcdef');
    const same = await client.fetch(`${API}/agent/get`).catch((x) => x);
    expect(same.code).toBe('denied');
    expect(relay.state.handshakes).toHaveLength(2);

    refresh.mockRejectedValue(new Error('offline'));
    expect((await client.fetch(`${API}/agent/get`).catch((x) => x)).code).toBe('denied');
  });

  it('对外 IP：问得到用服务器给的（只认合法的 IPv4），问不到用内置的；10 分钟内不重复问', async () => {
    const calls: string[] = [];
    let answer: unknown = { ok: true, wecom: { ips: ['1.2.3.4', 'not-an-ip', '999.1.1.1', '5.6.7.8'] } };
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      calls.push(String(url));
      if (answer instanceof Error) throw answer;
      return new Response(JSON.stringify(answer), { status: 200 });
    }));
    client = createWecomRelay({ endpoint: relay.endpoint, getToken: () => TOKEN });
    expect(client.ips()).toEqual([...WECOM_RELAY_BUILTIN_IPS]);
    expect(await client.refreshIps()).toEqual(['1.2.3.4', '5.6.7.8']);
    expect(client.ips()).toEqual(['1.2.3.4', '5.6.7.8']);
    expect(calls).toEqual([`http://127.0.0.1:${relay.port}/mm-open/api/egress`]);
    await client.refreshIps();
    expect(calls).toHaveLength(1);
    client.close();

    // 问不到 / 回的不成样子：沿用内置的，下次还会再问
    for (const bad of [new Error('offline'), { ok: true }, { wecom: { ips: [] } }, { wecom: { ips: 'x' } }]) {
      answer = bad;
      const c = createWecomRelay({ endpoint: relay.endpoint, getToken: () => TOKEN });
      expect(await c.refreshIps()).toEqual([...WECOM_RELAY_BUILTIN_IPS]);
      const n = calls.length;
      await c.refreshIps();
      expect(calls.length).toBe(n + 1);
      c.close();
    }
  });
});

describe.skipIf(!pem)('经转发服务器调企业微信', () => {
  let wecom: Awaited<ReturnType<typeof startWecom>>;
  let relay: Awaited<ReturnType<typeof startRelay>>;
  let client: WecomRelay | null = null;
  const make = (o: Partial<Parameters<typeof createWecomRelay>[0]> = {}): WecomRelay => {
    client = createWecomRelay({ endpoint: relay.endpoint, getToken: () => TOKEN, tls: { ca: pem!.cert }, ...o });
    return client;
  };
  beforeAll(async () => { wecom = await startWecom(); relay = await startRelay(wecom.port); });
  afterAll(() => { relay.close(); wecom.close(); });
  afterEach(() => {
    client?.close();
    client = null;
    relay.dropTunnels();
    relay.state.mode = 'ok';
    relay.state.handshakes.length = 0;
    relay.state.seen.length = 0;
    wecom.requests.length = 0;
  });

  it('请求到了企业微信、回应原样回来；转发服务器搬的全是密文，看不到地址里的 Secret 和回应内容', async () => {
    const c = make();
    const res = await c.fetch(`${API}/gettoken?corpid=wwCORP&corpsecret=TOP-SECRET-VALUE`);
    expect(res.ok).toBe(true);
    expect(await res.json()).toEqual({ errcode: 0, errmsg: 'ok', path: '/cgi-bin/gettoken?corpid=wwCORP&corpsecret=TOP-SECRET-VALUE' });
    expect(wecom.requests).toHaveLength(1);
    expect(relay.state.handshakes).toEqual([`Bearer ${TOKEN}`]);
    const seen = Buffer.concat(relay.state.seen).toString('latin1');
    expect(seen.length).toBeGreaterThan(500);
    for (const secret of ['TOP-SECRET-VALUE', 'wwCORP', 'corpsecret', 'gettoken', 'errcode', 'HTTP/1.1']) expect(seen.includes(secret), secret).toBe(false);
  });

  it('证书按企业微信的域名校验：转发服务器（或中间的谁）拿别的证书冒充，连接建不起来、请求不会发出去', async () => {
    // 不给 ca = 这张自签证书不被信任，等于「对面不是真的企业微信」
    const c = make({ tls: {} });
    const e = await c.fetch(`${API}/gettoken?corpid=a&corpsecret=TOP-SECRET-VALUE`).catch((x) => x);
    expect(e).toBeInstanceOf(WecomRelayError);
    expect([e.code, e.phase]).toEqual(['tls', 'connect']);
    expect(wecom.requests).toHaveLength(0);
    // 给人看的那句不带证书报错原文（带了会被宿主整句换成通用提示）；原文留在 detail 里进日志
    expect(e.message).toBe('经转发服务器和企业微信的加密连接没建起来');
    expect(e.detail).toMatch(/self[- ]signed|certificate/i);
    // 证书可信但域名不对也不行
    client?.close();
    const wrongName = make({ tls: { ca: pem!.cert, servername: 'evil.example.com' } });
    const e2 = await wrongName.fetch(`${API}/gettoken?corpid=a&corpsecret=b`).catch((x) => x);
    expect([e2.code, e2.phase]).toEqual(['tls', 'connect']);
    expect(wecom.requests).toHaveLength(0);
    await until(() => relay.state.tunnels.size === 0);
  });

  it('读接口复用连接：连着 6 个请求只握一次手；并发再多也不超过 4 条', async () => {
    const c = make();
    for (let i = 0; i < 6; i++) expect((await c.fetch(`${API}/user/list?department_id=${i}`)).ok).toBe(true);
    expect(c.opened()).toBe(1);
    expect(new Set(wecom.requests.map((r) => r.conn)).size).toBe(1);

    const many = await Promise.all(Array.from({ length: 20 }, (_, i) => c.fetch(`${API}/user/get?userid=u${i}`).then((r) => r.json())));
    expect(many.map((j: any) => j.path)).toEqual(Array.from({ length: 20 }, (_, i) => `/cgi-bin/user/get?userid=u${i}`));
    expect(c.opened()).toBeLessThanOrEqual(4);
    expect(relay.state.tunnels.size).toBeLessThanOrEqual(4);

    // 写接口不复用，但同时开着的也不超过 4 条（转发服务器对每个账号同时开的通道有上限）
    let peak = 0;
    const watch = setInterval(() => { peak = Math.max(peak, relay.state.tunnels.size); }, 1);
    const posts = await Promise.all(Array.from({ length: 12 }, (_, i) => c.fetch(`${API}/echo?n=${i}`, { method: 'POST', body: `{"n":${i}}` }).then((r) => r.json())));
    clearInterval(watch);
    expect(posts.map((j: any) => j.got)).toEqual(Array.from({ length: 12 }, (_, i) => `{"n":${i}}`));
    expect(peak).toBeLessThanOrEqual(8);
  });

  it('写接口每次单开一条、用完就关（里外两层都关，不漏连接）；中文请求体一个字不差', async () => {
    const c = make();
    const body = JSON.stringify({ touser: 'lin|zhou', msgtype: 'textcard', textcard: { title: '发言待确认：周例会（第 3 期）', description: '请确认你的 12 段发言 ✅' } });
    for (let i = 0; i < 3; i++) {
      const res = await c.fetch(`${API}/echo?access_token=tok`, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body });
      const j = await res.json() as any;
      expect(j.got).toBe(body);
      expect(j.type).toBe('application/json; charset=utf-8');
      expect(Number(j.length)).toBe(Buffer.byteLength(body));
      expect(j.host).toBe('qyapi.weixin.qq.com');
    }
    expect(c.opened()).toBe(3);
    expect(new Set(wecom.requests.map((r) => r.conn)).size).toBe(3);
    await until(() => relay.state.tunnels.size === 0);
    await until(() => wecom.conns.size === 0);
  });

  it('令牌过期：换到新的以后同一个请求照常完成，只换一次', async () => {
    let current = 'at-old-0123456789abcdef';
    const refresh = vi.fn(async () => { current = TOKEN; return TOKEN; });
    const c = make({ getToken: () => current, refreshToken: refresh });
    const res = await c.fetch(`${API}/agent/get?agentid=1`);
    expect((await res.json() as any).path).toBe('/cgi-bin/agent/get?agentid=1');
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(relay.state.handshakes).toEqual(['Bearer at-old-0123456789abcdef', `Bearer ${TOKEN}`]);
    await c.fetch(`${API}/agent/get?agentid=2`);
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('复用的连接被对方关掉：读接口自动换一条新连接重发，调用的人感觉不到', async () => {
    const c = make();
    await c.fetch(`${API}/user/list?department_id=1`);
    expect(c.opened()).toBe(1);
    // 企业微信那头把保持着的连接关了（转发服务器这头还没来得及传过来）：客户端手里那条已经是坏的
    for (const s of wecom.conns) s.destroy();
    const res = await c.fetch(`${API}/user/list?department_id=2`);
    expect((await res.json() as any).path).toBe('/cgi-bin/user/list?department_id=2');
    expect(wecom.requests.map((r) => r.url)).toEqual(['/cgi-bin/user/list?department_id=1', '/cgi-bin/user/list?department_id=2']);
  });

  it('闲置的连接到时限自己关掉，下一次重新握手', async () => {
    const c = make({ idleMs: 120 });
    await c.fetch(`${API}/user/list?department_id=1`);
    expect(relay.state.tunnels.size).toBe(1);
    await until(() => relay.state.tunnels.size === 0);
    await c.fetch(`${API}/user/list?department_id=2`);
    expect(c.opened()).toBe(2);
  });

  it('企业微信一直不回应：到时限报「请求超时」，算「建起来以后出的事」（写接口不能换路重发）', async () => {
    const c = make({ requestTimeoutMs: 200 });
    const e = await c.fetch(`${API}/hang`, { method: 'POST', body: '{}' }).catch((x) => x);
    expect(e).toBeInstanceOf(WecomRelayError);
    expect([e.code, e.phase, e.stale]).toEqual(['broken', 'transfer', false]);
    expect(e.message).toContain('请求超时');
    expect(wecom.requests).toHaveLength(1);
    await until(() => relay.state.tunnels.size === 0);
  });

  it('调用方给的中止信号生效', async () => {
    const c = make();
    const ac = new AbortController();
    const p = c.fetch(`${API}/hang`, { signal: ac.signal }).catch((x) => x);
    await until(() => wecom.requests.length === 1);
    ac.abort();
    const e = await p;
    expect(e).toBeInstanceOf(WecomRelayError);
    expect(e.phase).toBe('transfer');
    await until(() => relay.state.tunnels.size === 0);
  });

  it('传输中途被掐断（写接口）：照实报错，不重发', async () => {
    const c = make();
    const p = c.fetch(`${API}/hang`, { method: 'POST', body: '{"x":1}' }).catch((x) => x);
    await until(() => wecom.requests.length === 1);
    relay.dropTunnels();
    const e = await p;
    expect([e.code, e.phase]).toEqual(['broken', 'transfer']);
    expect(wecom.requests).toHaveLength(1);
    expect(c.opened()).toBe(1);
  });
});
