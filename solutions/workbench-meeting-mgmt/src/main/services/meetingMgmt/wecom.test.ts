import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MmOrg, MmPerson } from '../../../shared/meetingMgmt/types';
import { TEXTCARD_LIMITS, WecomClient, clearWecomTokenCache, diffOrg, formatTextcardDescription, wecomErrorText, wecomUntrustedText, type WecomRelayLike } from './wecom';

type Handler = (url: URL, body: any) => unknown;

/** 企微接口打桩：按路径（gettoken / department/list …）返回 JSON；记录每次调用 */
function stub(routes: Record<string, Handler | unknown>) {
  const calls: Array<{ api: string; url: URL; body: any; method: string }> = [];
  const fn = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(String(input));
    const api = url.pathname.replace(/^\/cgi-bin\//, '');
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ api, url, body, method: init?.method ?? 'GET' });
    const route = routes[api];
    if (route === undefined) return new Response(JSON.stringify({ errcode: 404, errmsg: `no stub ${api}` }), { status: 200 });
    const data = typeof route === 'function' ? (route as Handler)(url, body) : route;
    if (data instanceof Response) return data;
    return new Response(JSON.stringify(data), { status: 200 });
  });
  return { fetch: fn as unknown as typeof fetch, calls, count: (api: string) => calls.filter((c) => c.api === api).length };
}

const cfg = { corpId: 'ww123', agentId: '1000002', secret: 's3cret' };
const ok = (extra: Record<string, unknown> = {}) => ({ errcode: 0, errmsg: 'ok', ...extra });
let tokenSeq = 0;
const gettoken = () => ok({ access_token: `tok${++tokenSeq}`, expires_in: 7200 });

const DEPTS = [
  { id: 1, name: '速腾总部', parentid: 0, department_leader: ['ceo'] },
  { id: 2, name: '研发部', parentid: 1, department_leader: ['lin', 'zhou'] },
  { id: 3, name: '市场部', parentid: 1 }, // 拿不到 department_leader
];
const USERS: Record<string, unknown[]> = {
  '1': [{ userid: 'ceo', name: '陈总', department: [1], main_department: 1, position: '总经理' }],
  '2': [
    { userid: 'lin', name: '林晓', department: [2, 3], main_department: 2, position: '研发总监', direct_leader: ['ceo'], is_leader_in_dept: [1, 0] },
    { userid: 'zhou', name: '周宁', department: [2], is_leader_in_dept: [1], direct_leader: [] },
    { userid: 'gone', name: '离开的人', department: [2], status: 5 },
  ],
  '3': [
    { userid: 'lin', name: '林晓', department: [2, 3], main_department: 2 }, // 跨部门重复出现
    { userid: 'wang', department: [3], is_leader_in_dept: [1], order: [10] }, // 没有姓名 / 职务（权限收紧）
    { userid: 'li', name: '李娜', department: [3], is_leader_in_dept: [1], order: [50] },
  ],
};
const baseRoutes = (): Record<string, Handler | unknown> => ({
  gettoken,
  'department/list': ok({ department: DEPTS }),
  'user/list': (u: URL) => ok({ userlist: USERS[u.searchParams.get('department_id') ?? ''] ?? [] }),
  'agent/get': ok({ agentid: 1000002, name: '会议助手', close: 0, allow_partys: { partyid: [1] }, allow_userinfos: { user: [] }, allow_tags: { tagid: [] } }),
  'message/send': ok({ invaliduser: '', msgid: 'm1' }),
});

beforeEach(() => { clearWecomTokenCache(); tokenSeq = 0; });
afterEach(() => { vi.useRealTimers(); });

describe('access_token 缓存与刷新', () => {
  it('同一配置只取一次令牌（跨客户端实例共享），带在后续请求上', async () => {
    const s = stub(baseRoutes());
    await new WecomClient(cfg, s.fetch).fetchOrg();
    await new WecomClient(cfg, s.fetch).fetchOrg();
    expect(s.count('gettoken')).toBe(1);
    const tokenCall = s.calls.find((c) => c.api === 'gettoken')!;
    expect(tokenCall.url.searchParams.get('corpid')).toBe('ww123');
    expect(tokenCall.url.searchParams.get('corpsecret')).toBe('s3cret');
    expect(s.calls.find((c) => c.api === 'department/list')!.url.searchParams.get('access_token')).toBe('tok1');
  });

  it('缓存到过期前 5 分钟：之前复用，之后重新取', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-16T09:00:00Z'));
    const s = stub(baseRoutes());
    const c = new WecomClient(cfg, s.fetch);
    await c.sendCard(['lin'], { title: 't', description: 'd', url: 'https://x.test/a' });
    vi.setSystemTime(Date.now() + (7200 - 300) * 1000 - 1000);
    await c.sendCard(['lin'], { title: 't', description: 'd', url: 'https://x.test/a' });
    expect(s.count('gettoken')).toBe(1);
    vi.setSystemTime(Date.now() + 2000);
    await c.sendCard(['lin'], { title: 't', description: 'd', url: 'https://x.test/a' });
    expect(s.count('gettoken')).toBe(2);
    expect(s.calls.filter((x) => x.api === 'message/send').at(-1)!.url.searchParams.get('access_token')).toBe('tok2');
  });

  it.each([42001, 40014])('令牌失效（%i）：作废缓存、换新令牌重试一次', async (code) => {
    let n = 0;
    const s = stub({ ...baseRoutes(), 'department/list': () => (++n === 1 ? { errcode: code, errmsg: 'access_token expired' } : ok({ department: DEPTS })) });
    const org = await new WecomClient(cfg, s.fetch).fetchOrg();
    expect(org.depts).toHaveLength(3);
    expect(s.count('gettoken')).toBe(2);
    expect(s.count('department/list')).toBe(2);
  });

  it('换新令牌后仍失效：只重试一次，然后报中文错误', async () => {
    const s = stub({ ...baseRoutes(), 'department/list': { errcode: 42001, errmsg: 'expired' } });
    await expect(new WecomClient(cfg, s.fetch).fetchOrg()).rejects.toThrow('访问令牌已失效');
    expect(s.count('department/list')).toBe(2);
    expect(s.count('gettoken')).toBe(2);
  });

  it('并发请求只取一次令牌', async () => {
    const s = stub(baseRoutes());
    const c = new WecomClient(cfg, s.fetch);
    await Promise.all([c.sendCard(['a'], { title: 't', description: 'd', url: 'https://x.test' }), c.sendCard(['b'], { title: 't', description: 'd', url: 'https://x.test' })]);
    expect(s.count('gettoken')).toBe(1);
  });
});

describe('fetchOrg', () => {
  it('部门：上级、负责人顺序；成员：主部门、职务、直属上级；去重、排除已退出', async () => {
    const s = stub(baseRoutes());
    const { depts, people } = await new WecomClient(cfg, s.fetch).fetchOrg();
    expect(depts.find((d) => d.id === '1')).toEqual({ id: '1', name: '速腾总部', leaderIds: ['ceo'] });
    expect(depts.find((d) => d.id === '2')).toEqual({ id: '2', name: '研发部', parentId: '1', leaderIds: ['lin', 'zhou'] });
    const ids = people.map((p) => p.id).sort();
    expect(ids).toEqual(['ceo', 'li', 'lin', 'wang', 'zhou']);
    const lin = people.find((p) => p.id === 'lin')!;
    expect(lin).toEqual({ id: 'lin', name: '林晓', deptId: '2', title: '研发总监', leaderId: 'ceo', wecomUserId: 'lin' });
    // 拿不到的字段留空：姓名用 userid 代替、没有职务 / 上级
    const wang = people.find((p) => p.id === 'wang')!;
    expect(wang).toEqual({ id: 'wang', name: 'wang', deptId: '3', wecomUserId: 'wang' });
    expect(people.find((p) => p.id === 'zhou')!.leaderId).toBeUndefined();
  });

  it('部门负责人字段拿不到时，用成员 is_leader_in_dept 补（按部门内排序值从大到小）', async () => {
    const s = stub(baseRoutes());
    const { depts } = await new WecomClient(cfg, s.fetch).fetchOrg();
    expect(depts.find((d) => d.id === '3')!.leaderIds).toEqual(['li', 'wang']);
  });

  it('没有主部门：取第一个能看到的部门', async () => {
    const s = stub({ ...baseRoutes(), 'user/list': (u: URL) => ok({ userlist: u.searchParams.get('department_id') === '3' ? [{ userid: 'x', name: 'X', department: [99, 3] }] : [] }) });
    const { people } = await new WecomClient(cfg, s.fetch).fetchOrg();
    expect(people).toEqual([{ id: 'x', name: 'X', deptId: '3', wecomUserId: 'x' }]);
  });

  it('某个部门没有查看权限：跳过这个部门；全部都没有权限才报错', async () => {
    const partial = stub({ ...baseRoutes(), 'user/list': (u: URL) => (u.searchParams.get('department_id') === '3' ? { errcode: 60011, errmsg: 'no privilege' } : ok({ userlist: USERS[u.searchParams.get('department_id')!] })) });
    const r = await new WecomClient(cfg, partial.fetch).fetchOrg();
    expect(r.people.map((p) => p.id).sort()).toEqual(['ceo', 'lin', 'zhou']);
    clearWecomTokenCache();
    const none = stub({ ...baseRoutes(), 'user/list': { errcode: 60011, errmsg: 'no privilege' } });
    await expect(new WecomClient(cfg, none.fetch).fetchOrg()).rejects.toThrow('没有通讯录权限');
  });

  it('user/list 被拒（48009）→ user/list_id 分页 + user/get 逐个读', async () => {
    const s = stub({
      ...baseRoutes(),
      'user/list': { errcode: 48009, errmsg: 'api forbidden' },
      'user/list_id': (_u: URL, body: any) => (body?.cursor
        ? ok({ next_cursor: '', dept_user: [{ userid: 'zhou', department: 2 }] })
        : ok({ next_cursor: 'c2', dept_user: [{ userid: 'lin', department: 2 }, { userid: 'lin', department: 3 }, { userid: 'nobody', department: 2 }] })),
      'user/get': (u: URL) => {
        const id = u.searchParams.get('userid');
        if (id === 'nobody') return { errcode: 60111, errmsg: 'userid not found' };
        return ok(id === 'lin' ? { userid: 'lin', name: '林晓', department: [2, 3], main_department: 2, position: '研发总监' } : { userid: 'zhou', name: '周宁', department: [2] });
      },
    });
    const { people } = await new WecomClient(cfg, s.fetch).fetchOrg();
    expect(people.map((p) => p.id).sort()).toEqual(['lin', 'zhou']);
    expect(s.count('user/list_id')).toBe(2);
    expect(s.calls.filter((c) => c.api === 'user/list_id')[1].body).toEqual({ cursor: 'c2', limit: 10000 });
    expect(s.count('user/get')).toBe(3);
  });

  it('department/list 被拒（48009）→ department/simplelist + department/get', async () => {
    const s = stub({
      ...baseRoutes(),
      'department/list': { errcode: 48009, errmsg: 'forbidden' },
      'department/simplelist': ok({ department_id: [{ id: 1, parentid: 0 }, { id: 2, parentid: 1 }] }),
      'department/get': (u: URL) => (u.searchParams.get('id') === '2' ? ok({ department: { id: 2, name: '研发部', parentid: 1, department_leader: ['lin'] } }) : { errcode: 60011, errmsg: 'no privilege' }),
    });
    const { depts } = await new WecomClient(cfg, s.fetch).fetchOrg();
    expect(depts).toEqual([
      { id: '1', name: '1', leaderIds: [] }, // 详情读不到：名称用 id 代替，不让整个同步失败
      { id: '2', name: '研发部', parentId: '1', leaderIds: ['lin'] },
    ]);
  });

  it('一个部门都读不到：提示设置应用可见范围', async () => {
    const s = stub({ ...baseRoutes(), 'department/list': ok({ department: [] }) });
    await expect(new WecomClient(cfg, s.fetch).fetchOrg()).rejects.toThrow('可见范围');
  });

  it('IP 不在可信 IP：错误里带上本机出口 IP', async () => {
    const s = stub({ ...baseRoutes(), 'department/list': { errcode: 60020, errmsg: 'not allow to access from your ip, hint: [x], from ip: 203.0.113.7, more info at https://open.work.weixin.qq.com/devtool/query?e=60020' } });
    await expect(new WecomClient(cfg, s.fetch).fetchOrg()).rejects.toThrow(/203\.0\.113\.7.*企业可信 IP/);
  });

  it('没填 CorpID / Secret：不发请求直接报错', async () => {
    const s = stub(baseRoutes());
    await expect(new WecomClient({ ...cfg, corpId: ' ' }, s.fetch).fetchOrg()).rejects.toThrow('CorpID');
    await expect(new WecomClient({ ...cfg, secret: '' }, s.fetch).fetchOrg()).rejects.toThrow('Secret');
    expect(s.calls).toHaveLength(0);
  });
});

describe('test()', () => {
  it('令牌 + 应用详情都正常 → ok，带应用名', async () => {
    const s = stub(baseRoutes());
    expect(await new WecomClient(cfg, s.fetch).test()).toEqual({ ok: true, agentName: '会议助手' });
    expect(s.calls.find((c) => c.api === 'agent/get')!.url.searchParams.get('agentid')).toBe('1000002');
  });

  it.each([
    [{ gettoken: { errcode: 40001, errmsg: 'invalid credential' } }, 'Secret 不正确'],
    [{ gettoken: { errcode: 40013, errmsg: 'invalid corpid' } }, 'CorpID 不正确'],
    [{ 'agent/get': { errcode: 301002, errmsg: 'not allow operate another agent' } }, '不属于同一个应用'],
    [{ 'agent/get': { errcode: 60020, errmsg: 'from ip: 198.51.100.2' } }, '198.51.100.2'],
    [{ 'agent/get': ok({ name: '会议助手', close: 1 }) }, '已被禁用'],
    [{ 'agent/get': ok({ name: '会议助手', allow_partys: { partyid: [] }, allow_userinfos: { user: [] }, allow_tags: { tagid: [] } }) }, '可见范围为空'],
  ])('常见错误转中文：%#', async (over, text) => {
    const s = stub({ ...baseRoutes(), ...over });
    const r = await new WecomClient(cfg, s.fetch).test();
    expect(r.ok).toBe(false);
    expect(r.error).toContain(text);
  });

  it('AgentId 不是数字 → 不发请求直接报错', async () => {
    const s = stub(baseRoutes());
    const r = await new WecomClient({ ...cfg, agentId: 'abc' }, s.fetch).test();
    expect(r).toMatchObject({ ok: false });
    expect(r.error).toContain('AgentId');
    expect(s.calls).toHaveLength(0);
  });

  it('网络不通 / HTTP 错误 / 非 JSON → 中文原因', async () => {
    const down = vi.fn(async () => { throw new TypeError('fetch failed'); }) as unknown as typeof fetch;
    expect((await new WecomClient(cfg, down).test()).error).toContain('连不上企业微信');
    clearWecomTokenCache();
    const http = stub({ ...baseRoutes(), gettoken: new Response('bad gateway', { status: 502 }) });
    // HTTP 状态码不上界面（K23）：给一句人话，原文只进日志
    const httpErr = (await new WecomClient(cfg, http.fetch).test()).error || '';
    expect(httpErr).toBeTruthy();
    expect(httpErr).not.toMatch(/HTTP|502/);
    clearWecomTokenCache();
    const html = stub({ ...baseRoutes(), gettoken: new Response('<html>', { status: 200 }) });
    expect((await new WecomClient(cfg, html.fetch).test()).error).toContain('无法解析');
  });
});

describe('sendCard', () => {
  it('textcard：touser 用 | 连接、agentid 为数字、按钮 ≤ 4 字', async () => {
    const s = stub(baseRoutes());
    const r = await new WecomClient(cfg, s.fetch).sendCard(['lin', 'zhou', 'lin', ' '], { title: '发言待确认', description: '第一行\n第二行 <b>', url: 'https://m.test/x?t=1', btntxt: '去确认一下吧' });
    expect(r).toEqual({ ok: true });
    const call = s.calls.find((c) => c.api === 'message/send')!;
    expect(call.method).toBe('POST');
    expect(call.body).toEqual({
      touser: 'lin|zhou', msgtype: 'textcard', agentid: 1000002,
      textcard: { title: '发言待确认', description: '第一行<br>第二行 &lt;b&gt;', url: 'https://m.test/x?t=1', btntxt: '去确认一' },
    });
  });

  it('标题 / 描述超长截断；已拼好的 <div> 描述原样发送', async () => {
    const s = stub(baseRoutes());
    const c = new WecomClient(cfg, s.fetch);
    await c.sendCard(['lin'], { title: '题'.repeat(200), description: '<div class="gray">事件</div><div class="normal">正文</div>', url: 'https://m.test' });
    const tc = s.calls.find((x) => x.api === 'message/send')!.body.textcard;
    expect(Array.from(tc.title)).toHaveLength(TEXTCARD_LIMITS.title);
    expect(tc.title.endsWith('…')).toBe(true);
    expect(tc.description).toBe('<div class="gray">事件</div><div class="normal">正文</div>');
    expect(tc.btntxt).toBe('详情');
  });

  it('超过 1000 人分批发送；部分接收人无效时照发并列出', async () => {
    let n = 0;
    const s = stub({ ...baseRoutes(), 'message/send': () => ok(++n === 2 ? { invaliduser: 'u1000', unlicenseduser: 'u3' } : {}) });
    const users = Array.from({ length: 1001 }, (_, i) => `u${i}`);
    const r = await new WecomClient(cfg, s.fetch).sendCard(users, { title: 't', description: 'd', url: 'https://m.test' });
    expect(s.count('message/send')).toBe(2);
    expect(s.calls.filter((c) => c.api === 'message/send').map((c) => c.body.touser.split('|').length)).toEqual([1000, 1]);
    expect(r).toEqual({ ok: true, invalidUsers: ['u1000', 'u3'] });
  });

  it('@all 发给应用可见范围全员', async () => {
    const s = stub(baseRoutes());
    await new WecomClient(cfg, s.fetch).sendCard(['lin', '@all'], { title: 't', description: 'd', url: 'https://m.test' });
    expect(s.calls.find((c) => c.api === 'message/send')!.body.touser).toBe('@all');
  });

  it('不抛错：没有接收人 / 链接不是 http(s) / 接收人全部无效 → ok=false 带原因', async () => {
    const s = stub({ ...baseRoutes(), 'message/send': { errcode: 81013, errmsg: 'user & party & tag all invalid' } });
    const c = new WecomClient(cfg, s.fetch);
    expect(await c.sendCard([], { title: 't', description: 'd', url: 'https://m.test' })).toMatchObject({ ok: false, error: expect.stringContaining('接收人') });
    expect(await c.sendCard(['lin'], { title: 't', description: 'd', url: '' })).toMatchObject({ ok: false, error: expect.stringContaining('http') });
    expect(await c.sendCard(['lin'], { title: 't', description: 'd', url: 'javascript:alert(1)' })).toMatchObject({ ok: false });
    expect(await c.sendCard(['lin'], { title: 't', description: 'd', url: 'https://m.test' })).toMatchObject({ ok: false, error: expect.stringContaining('全部无效') });
  });
});

describe('formatTextcardDescription', () => {
  it('纯文本：逐行转义、空行去掉、用 <br> 连接；空串给一个空格（企微必填）', () => {
    expect(formatTextcardDescription('a & b\n\n  c<d>  \n')).toBe('a &amp; b<br>c&lt;d&gt;');
    expect(formatTextcardDescription('')).toBe(' ');
  });

  it('纯文本超长：截到 512 字以内、不切断转义实体、末尾省略号', () => {
    const out = formatTextcardDescription(`${'&'.repeat(300)}\n${'字'.repeat(300)}`);
    expect(Array.from(out).length).toBeLessThanOrEqual(TEXTCARD_LIMITS.description);
    expect(out.endsWith('…')).toBe(true);
    expect(out.replace(/&amp;/g, '')).not.toContain('&');
  });

  it('<div> 描述超长：从末尾整块去掉，不切断标签', () => {
    const blocks = ['<div class="gray">事件</div>', ...Array.from({ length: 10 }, (_, i) => `<div class="normal">${String(i).repeat(60)}</div>`)];
    const out = formatTextcardDescription(blocks.join(''));
    expect(Array.from(out).length).toBeLessThanOrEqual(TEXTCARD_LIMITS.description);
    expect(out.startsWith('<div class="gray">事件</div>')).toBe(true);
    expect(out.endsWith('</div>')).toBe(true);
    expect(out.match(/<div/g)!.length).toBe(out.match(/<\/div>/g)!.length);
  });
});

describe('wecomErrorText', () => {
  it('未知错误码带原始信息', () => {
    expect(wecomErrorText(99999, 'weird')).toContain('99999');
    expect(wecomErrorText(99999, 'weird')).toContain('weird');
  });
});

describe('diffOrg', () => {
  const person = (id: string, over: Partial<MmPerson> = {}): MmPerson => ({ id, name: id.toUpperCase(), deptId: 'd1', wecomUserId: id, ...over });
  const prev: MmOrg = {
    source: 'wecom', depts: [],
    people: [person('a'), person('b', { title: '工程师' }), person('c'), person('d', { left: true }), person('e', { leaderId: 'a' })],
  };

  it('新增 / 变更（姓名、主部门、职务、直属上级）/ 离职；离职后重新出现算新增；早已离职的不重复算', () => {
    const next = {
      depts: [],
      people: [
        person('a'), // 不变
        person('b', { title: '高级工程师' }), // 职务变了
        person('d'), // 重新入职
        person('e', { leaderId: 'b' }), // 上级变了
        person('f'), // 新人
      ],
    };
    expect(diffOrg(prev, next)).toEqual({ added: ['d', 'f'], changed: ['b', 'e'], left: ['c'] });
  });

  it('主部门 / 姓名变化算变更；空白差异不算', () => {
    const next = { depts: [], people: [person('a', { deptId: 'd2' }), person('b', { name: 'B ', title: '工程师' }), person('c', { name: '新名字' }), person('e', { leaderId: 'a' })] };
    expect(diffOrg(prev, next)).toEqual({ added: [], changed: ['a', 'c'], left: [] });
  });

  it('首次同步（之前没有组织）：全部是新增', () => {
    expect(diffOrg({ source: 'none', depts: [], people: [] }, { depts: [], people: [person('x')] })).toEqual({ added: ['x'], changed: [], left: [] });
  });
});

// ─── 从哪出去：直连 / 经转发服务器 ────────────────────────────────────

const RELAY_IP = '39.103.124.158';
const LOCAL_IP = '113.87.12.34';
/** 企微以「出口 IP 不在企业可信 IP 里」拒绝时的真实返回（errmsg 里带它看到的来源 IP） */
const untrusted = (ip: string) => ({ errcode: 60020, errmsg: `not allow to access from your ip, hint: [1700000000_1_abc], from ip: ${ip}, more info at https://open.work.weixin.qq.com/devtool/query?e=60020` });

/** 转发通道替身：和直连用同一套按路径打桩的写法；down 设了就按「通道出事」抛（phase 同 wecomRelay.ts 的 WecomRelayError） */
function relayStub(routes: Record<string, Handler | unknown>, o: { ready?: boolean } = {}) {
  const inner = stub(routes);
  const state = { ready: o.ready ?? true, down: null as null | { phase: 'connect' | 'transfer'; message: string; code?: string; detail?: string } };
  const relay: WecomRelayLike = {
    ready: () => state.ready,
    ips: () => [RELAY_IP],
    fetch: async (url, init) => {
      if (state.down) {
        const { phase, message, code, detail } = state.down;
        // 通道建起来以后才出的事：请求其实已经到了企微那边，照样记一笔（看写接口会不会被重发）
        if (phase === 'transfer') await inner.fetch(url, init as RequestInit);
        throw Object.assign(new Error(message), { name: 'WecomRelayError', phase, code: code ?? (phase === 'connect' ? 'unreachable' : 'broken'), detail: detail ?? '' });
      }
      return inner.fetch(url, init as RequestInit);
    },
  };
  return { relay, state, calls: inner.calls, count: inner.count };
}

describe('企业可信 IP：直连被拒时改从转发服务器出去', () => {
  it('直连就通：不走转发', async () => {
    const d = stub(baseRoutes());
    const r = relayStub(baseRoutes());
    const c = new WecomClient(cfg, d.fetch, { relay: r.relay });
    expect(await c.test()).toEqual({ ok: true, agentName: '会议助手', route: 'direct' });
    expect(r.calls).toHaveLength(0);
  });

  it('直连被企微以 IP 不可信拒绝：同一个请求改走转发，通了；之后一直走转发，不再先撞一次直连', async () => {
    const d = stub({ ...baseRoutes(), 'agent/get': untrusted(LOCAL_IP), 'department/list': untrusted(LOCAL_IP), 'user/list': untrusted(LOCAL_IP) });
    const r = relayStub(baseRoutes());
    const c = new WecomClient(cfg, d.fetch, { relay: r.relay });
    expect(await c.test()).toEqual({ ok: true, agentName: '会议助手', route: 'relay' });
    expect(d.count('agent/get')).toBe(1);
    expect(r.count('agent/get')).toBe(1);
    // 令牌是直连取的（取令牌不查 IP），原样带到转发那条路上
    expect(r.calls[0].url.searchParams.get('access_token')).toBe('tok1');

    const before = d.calls.length;
    const org = await new WecomClient(cfg, d.fetch, { relay: r.relay }).fetchOrg();
    expect(org.people.map((p) => p.id).sort()).toEqual(['ceo', 'li', 'lin', 'wang', 'zhou']);
    expect(d.calls.length).toBe(before); // 另一个客户端实例也记得这条路
    expect(r.count('department/list')).toBe(1);
    expect(r.count('user/list')).toBe(3);
  });

  it('发卡片时直连被拒：改走转发，只发出去一张', async () => {
    const d = stub({ ...baseRoutes(), 'message/send': untrusted(LOCAL_IP) });
    const r = relayStub(baseRoutes());
    const c = new WecomClient(cfg, d.fetch, { relay: r.relay });
    expect(await c.sendCard(['lin'], { title: '发言待确认', description: '请确认', url: 'https://mm.taituai.com/aaaaaaaaaaaaaaaa/m?t=x' })).toEqual({ ok: true });
    expect(d.count('message/send')).toBe(1); // 这一次被企微拒在门外，没有发出去
    expect(r.count('message/send')).toBe(1);
    expect(r.calls.find((x) => x.api === 'message/send')!.body.touser).toBe('lin');
  });

  it('两条路都被拒：让管理员加转发服务器的固定 IP（一次，全公司通用），句子里第一个 IP 就是它', async () => {
    const d = stub({ ...baseRoutes(), 'agent/get': untrusted(LOCAL_IP) });
    const r = relayStub({ ...baseRoutes(), 'agent/get': untrusted(RELAY_IP) });
    const c = new WecomClient(cfg, d.fetch, { relay: r.relay });
    const res = await c.test();
    expect(res.ok).toBe(false);
    expect(res.error).toBe(wecomUntrustedText(RELAY_IP, LOCAL_IP));
    expect(res.error).toContain('全公司只用加这一次');
    expect(/(\d{1,3}(?:\.\d{1,3}){3})/.exec(res.error!)![1]).toBe(RELAY_IP);
    expect(res.error).toContain('60020');
    expect(res.error).not.toContain(LOCAL_IP);
    expect(c.route()).toBe('direct'); // 没有哪条路走通，不记

    // 管理员把固定 IP 加上以后：不用改任何配置，再试就通
    const r2 = relayStub(baseRoutes());
    expect(await new WecomClient(cfg, d.fetch, { relay: r2.relay }).test()).toEqual({ ok: true, agentName: '会议助手', route: 'relay' });
  });

  it('直连被拒、转发通道自己没建起来（服务器连不上 / 登录过期）：两件事都说清楚，第一个 IP 仍是要加的那个', async () => {
    const d = stub({ ...baseRoutes(), 'agent/get': untrusted(LOCAL_IP) });
    const r = relayStub(baseRoutes());
    r.state.down = { phase: 'connect', message: '连不上泰途转发服务器' };
    const res = await new WecomClient(cfg, d.fetch, { relay: r.relay }).test();
    expect(res.ok).toBe(false);
    // 整句原样到界面：宿主整理报错时没有把它换成通用提示（原因里带系统错误码时会被换掉，所以通道只给人话）
    expect(res.error).toBe(wecomUntrustedText(RELAY_IP, LOCAL_IP, '连不上泰途转发服务器'));
    expect(/(\d{1,3}(?:\.\d{1,3}){3})/.exec(res.error!)![1]).toBe(RELAY_IP);
    expect(res.error).toContain(LOCAL_IP);
    expect(res.error).toContain('连不上泰途转发服务器');
    expect(res.error).toContain('60020');
  });

  it('转发那条路过了 IP 这一关、接口自己报别的错：照实报那个错，路记住', async () => {
    const d = stub({ ...baseRoutes(), 'agent/get': untrusted(LOCAL_IP) });
    const r = relayStub({ ...baseRoutes(), 'agent/get': { errcode: 301002, errmsg: 'not allow operate another agent with this accesstoken' } });
    const c = new WecomClient(cfg, d.fetch, { relay: r.relay });
    const res = await c.test();
    expect(res).toEqual({ ok: false, error: wecomErrorText(301002) });
    expect(c.route()).toBe('relay');
  });

  it('同步通讯录走转发时，个别部门没权限照样跳过（不因为换路把整次同步判失败）', async () => {
    const d = stub({ ...baseRoutes(), 'department/list': untrusted(LOCAL_IP), 'user/list': untrusted(LOCAL_IP) });
    const r = relayStub({
      ...baseRoutes(),
      'user/list': (u: URL) => (u.searchParams.get('department_id') === '3' ? { errcode: 60011, errmsg: 'no privilege to access/modify contact/party/agent' } : ok({ userlist: USERS[u.searchParams.get('department_id') ?? ''] ?? [] })),
    });
    const org = await new WecomClient(cfg, d.fetch, { relay: r.relay }).fetchOrg();
    expect(org.people.map((p) => p.id).sort()).toEqual(['ceo', 'lin', 'zhou']);
  });

  it('记住了走转发，转发通道后来建不起来：改回直连；直连通了就记直连', async () => {
    const d = stub({ ...baseRoutes(), 'agent/get': untrusted(LOCAL_IP) });
    const r = relayStub(baseRoutes());
    const c = new WecomClient(cfg, d.fetch, { relay: r.relay });
    await c.test();
    expect(c.route()).toBe('relay');

    // 管理员后来把这台电脑的 IP 也加了，而转发服务器正好连不上
    const d2 = stub(baseRoutes());
    r.state.down = { phase: 'connect', message: '连不上泰途转发服务器' };
    const c2 = new WecomClient(cfg, d2.fetch, { relay: r.relay });
    expect(await c2.sendCard(['lin'], { title: 't', description: 'd', url: 'https://x.example/m' })).toEqual({ ok: true });
    expect(d2.count('message/send')).toBe(1);
    expect(c2.route()).toBe('direct');
  });

  it('记住了走转发，转发那条路后来被企微拒绝（固定 IP 被管理员删了）：改回直连', async () => {
    const d = stub({ ...baseRoutes(), 'agent/get': untrusted(LOCAL_IP) });
    const r = relayStub(baseRoutes());
    await new WecomClient(cfg, d.fetch, { relay: r.relay }).test();
    const d2 = stub(baseRoutes());
    const r2 = relayStub({ ...baseRoutes(), 'agent/get': untrusted(RELAY_IP) });
    const c = new WecomClient(cfg, d2.fetch, { relay: r2.relay });
    expect(await c.test()).toEqual({ ok: true, agentName: '会议助手', route: 'direct' });
    expect(r2.count('agent/get')).toBe(1);
  });

  it('走转发发卡片时通道中途断了：可能已经发出去，不换路重发（否则一个人收到两张）', async () => {
    const d = stub({ ...baseRoutes(), 'agent/get': untrusted(LOCAL_IP) });
    const r = relayStub(baseRoutes());
    const c = new WecomClient(cfg, d.fetch, { relay: r.relay });
    await c.test();
    r.state.down = { phase: 'transfer', message: '连接中断' };
    const res = await c.sendCard(['lin'], { title: 't', description: 'd', url: 'https://x.example/m' });
    expect(res.ok).toBe(false);
    // 不说「没成功、请重试」：可能已经发出去了，让人先确认再决定要不要重发
    expect(res.error).toBe('经泰途转发服务器发送时连接断开，这条消息可能已经发出：请先确认对方有没有收到，再决定要不要重发');
    expect(r.count('message/send')).toBe(1);
    expect(d.count('message/send')).toBe(0);
    expect(c.route()).toBe('relay');
  });

  it('直连被拒（60020）、改走转发发卡片时通道中途断了：仍报「可能已经发出」并标出来，不并进 60020 长句叫人重试', async () => {
    const d = stub({ ...baseRoutes(), 'message/send': untrusted(LOCAL_IP) });
    const r = relayStub(baseRoutes());
    r.state.down = { phase: 'transfer', message: '连接中断' };
    const res = await new WecomClient(cfg, d.fetch, { relay: r.relay }).sendCard(['lin'], { title: 't', description: 'd', url: 'https://x.example/m' });
    expect(res).toMatchObject({ ok: false, maybeSent: true, errcode: -2 });
    expect(res.error).toContain('可能已经发出');
    expect(res.error).not.toContain('60020');
    expect(r.count('message/send')).toBe(1);
  });

  it('走转发读接口时通道中途断了：读接口重发没有副作用，改走直连', async () => {
    const d = stub({ ...baseRoutes(), 'agent/get': untrusted(LOCAL_IP) });
    const r = relayStub(baseRoutes());
    await new WecomClient(cfg, d.fetch, { relay: r.relay }).test();
    r.state.down = { phase: 'transfer', message: '连接中断' };
    const d2 = stub(baseRoutes());
    const org = await new WecomClient(cfg, d2.fetch, { relay: r.relay }).fetchOrg();
    expect(org.depts).toHaveLength(3);
    expect(d2.count('department/list')).toBe(1);
  });

  it('转发失败的原始原因只进日志（证书报错、握手状态码），界面上的话里没有', async () => {
    const d = stub({ ...baseRoutes(), 'agent/get': untrusted(LOCAL_IP) });
    const r = relayStub(baseRoutes());
    r.state.down = { phase: 'connect', message: '经转发服务器和企业微信的加密连接没建起来', code: 'tls', detail: 'self-signed certificate in certificate chain' };
    const log = vi.fn();
    const res = await new WecomClient(cfg, d.fetch, { relay: r.relay, log }).test();
    expect(log).toHaveBeenCalledWith('wecom relay request failed', expect.objectContaining({ api: 'agent/get', code: 'tls', phase: 'connect', detail: 'self-signed certificate in certificate chain' }));
    expect(res.error).toBe(wecomUntrustedText(RELAY_IP, LOCAL_IP, '经转发服务器和企业微信的加密连接没建起来'));
    expect(res.error).not.toContain('certificate');
  });

  it('60020 长句里「转发为什么没通」只用固定的几句人话：超时、HTTP 502、内容解析不了都归成「暂时不可用」', async () => {
    const d = stub({ ...baseRoutes(), 'agent/get': untrusted(LOCAL_IP) });
    const cases: Array<[Partial<{ phase: 'connect' | 'transfer'; message: string; code: string }> | Response, string]> = [
      [{ phase: 'transfer', message: '请求超时', code: 'broken' }, '泰途转发服务器暂时不可用'],
      [new Response('bad gateway', { status: 502 }), '泰途转发服务器暂时不可用'],
      [new Response('<html>', { status: 200 }), '泰途转发服务器暂时不可用'],
      [{ phase: 'connect', message: 'x', code: 'signed-out' }, '应用还没有登录账号'],
      [{ phase: 'connect', message: 'x', code: 'denied' }, '应用的账号登录已过期，请重新登录'],
      [{ phase: 'connect', message: 'x', code: 'busy' }, '泰途转发服务器繁忙'],
      [{ phase: 'connect', message: 'x', code: 'unreachable' }, '连不上泰途转发服务器'],
    ];
    for (const [down, reason] of cases) {
      clearWecomTokenCache();
      const relay: WecomRelayLike = {
        ready: () => true,
        ips: () => [RELAY_IP],
        fetch: async () => { if (down instanceof Response) return down.clone(); throw Object.assign(new Error(down.message), { name: 'WecomRelayError', ...down }); },
      };
      const res = await new WecomClient(cfg, d.fetch, { relay }).test();
      expect(res.error, reason).toBe(wecomUntrustedText(RELAY_IP, LOCAL_IP, reason));
    }
  });

  it('两条路都连不上（断网）：按本机网络的问题报，不提可信 IP', async () => {
    const d = stub({ ...baseRoutes(), 'agent/get': untrusted(LOCAL_IP) });
    const r = relayStub(baseRoutes());
    await new WecomClient(cfg, d.fetch, { relay: r.relay }).test();
    r.state.down = { phase: 'connect', message: '连不上泰途转发服务器' };
    const offline = vi.fn(async () => { throw new Error('fetch failed'); }) as unknown as typeof fetch;
    const res = await new WecomClient(cfg, offline, { relay: r.relay }).test();
    expect(res.ok).toBe(false);
    expect(res.error).toContain('连不上企业微信');
    expect(res.error).not.toContain('60020');
    expect(res.error).not.toContain('可信 IP');
  });

  it('直连连不上企微（不是被拒）：不换路，照原样报', async () => {
    const offline = vi.fn(async () => { throw new Error('fetch failed'); }) as unknown as typeof fetch;
    const r = relayStub(baseRoutes());
    const res = await new WecomClient(cfg, offline, { relay: r.relay }).test();
    expect(res.ok).toBe(false);
    expect(r.calls).toHaveLength(0);
  });

  it('应用没登录（转发认不了人）：不走转发，提示还是原来那句「加本机出口 IP」', async () => {
    const d = stub({ ...baseRoutes(), 'agent/get': untrusted(LOCAL_IP) });
    const r = relayStub(baseRoutes(), { ready: false });
    const res = await new WecomClient(cfg, d.fetch, { relay: r.relay }).test();
    expect(res).toEqual({ ok: false, error: wecomErrorText(60020, untrusted(LOCAL_IP).errmsg) });
    expect(res.error).toContain(LOCAL_IP);
    expect(r.calls).toHaveLength(0);
  });

  it('没有接转发通道（旧环境 / 被关掉）：行为和以前完全一样', async () => {
    const d = stub({ ...baseRoutes(), 'agent/get': untrusted(LOCAL_IP) });
    for (const c of [new WecomClient(cfg, d.fetch), new WecomClient(cfg, d.fetch, {}), new WecomClient(cfg, d.fetch, { relay: null })]) {
      expect(await c.test()).toEqual({ ok: false, error: wecomErrorText(60020, untrusted(LOCAL_IP).errmsg) });
    }
  });

  it('走转发时令牌失效：照样作废缓存、换新令牌重试一次', async () => {
    const d = stub({ ...baseRoutes(), 'agent/get': untrusted(LOCAL_IP) });
    let n = 0;
    const r = relayStub({ ...baseRoutes(), 'department/list': () => (++n === 1 ? { errcode: 42001, errmsg: 'access_token expired' } : ok({ department: DEPTS })) });
    const c = new WecomClient(cfg, d.fetch, { relay: r.relay });
    await c.test();
    const org = await c.fetchOrg();
    expect(org.depts).toHaveLength(3);
    expect(r.count('department/list')).toBe(2);
    expect(r.count('gettoken')).toBe(1); // 新令牌也是从转发这条路取的
  });

  it('不同的企微配置各记各的路', async () => {
    const d = stub({ ...baseRoutes(), 'agent/get': untrusted(LOCAL_IP) });
    const r = relayStub(baseRoutes());
    const a = new WecomClient(cfg, d.fetch, { relay: r.relay });
    await a.test();
    const other = new WecomClient({ ...cfg, corpId: 'wwOTHER' }, stub(baseRoutes()).fetch, { relay: r.relay });
    expect(a.route()).toBe('relay');
    expect(other.route()).toBe('direct');
  });
});
