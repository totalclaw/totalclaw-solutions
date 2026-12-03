/**
 * 1.1 新增的公共能力：通知、任务队列、账号矩阵（备注 / 标签 / 人设组）、资料与粉丝、多屏作品、巡检、配置导入导出。
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CreatorHubService, MAX_WORKS, type HubDeps } from './service';
import type { NotifyChannel, NotifyLogEntry, PageCapture } from '../../../shared/creatorHub/types';
import type { NotifyMessage } from './notify';

function memIo() {
  const files = new Map<string, unknown>();
  return {
    files,
    read: <T>(rel: string, fallback: T): T => (files.has(rel) ? JSON.parse(JSON.stringify(files.get(rel))) : fallback),
    write: (rel: string, v: unknown) => { files.set(rel, JSON.parse(JSON.stringify(v))); },
    dataPath: (rel: string) => `/data/${rel}`,
  };
}

const HOME: PageCapture = { url: 'https://creator.douyin.com/creator-micro/home', title: '', text: '发布作品 作品管理 数据中心 山野日记 粉丝 1.2万 关注 88 获赞 3.4万', links: [] };
const WORKS = (titles: string[]): PageCapture => ({
  url: 'https://creator.douyin.com/creator-micro/content/manage',
  title: '作品管理',
  text: `作品管理\n${titles.map((t) => `${t} 2026-11-20 播放 0 点赞 1`).join('\n')}`,
  links: [],
});

let io: ReturnType<typeof memIo>;
let now: number;
let svc: CreatorHubService;
let deps: HubDeps;
let sent: Array<{ channels: string[]; title: string }>;

beforeEach(() => {
  io = memIo();
  now = new Date(2026, 11, 2, 12, 0, 0).getTime();
  sent = [];
  deps = {
    io,
    now: () => now,
    llm: vi.fn(async (module: string, prompt: string) => {
      if (module === 'profile') return JSON.stringify({ nickname: '山野日记', followers: '1.2万', following: '88', likesTotal: '3.4万', worksCount: '999' });
      if (module === 'works') {
        const titles = [...new Set([...prompt.matchAll(/第\d+条作品/g)].map((m) => m[0]))];
        return JSON.stringify({ items: titles.map((t) => ({ title: t, publishedAt: '2026-11-20', plays: '0', likes: '1' })) });
      }
      return '{}';
    }),
    sendNotify: vi.fn(async (channels: NotifyChannel[], msg: NotifyMessage): Promise<NotifyLogEntry> => {
      sent.push({ channels: channels.map((c) => c.id), title: msg.title });
      return { at: now, event: msg.event, title: msg.title, results: channels.map((c) => ({ channel: c.id, ok: true })) };
    }),
    seal: { seal: (s) => Buffer.from(s).toString('base64'), open: (s) => Buffer.from(s, 'base64').toString() },
  };
  svc = new CreatorHubService(deps);
  svc.checkLogin('douyin', HOME);
});

const flush = () => new Promise((r) => setTimeout(r, 0));

describe('通知', () => {
  it('登录失效发提醒；同一事件 30 分钟内只发一次；事件开关关了不发', async () => {
    const out = { ...HOME, text: '扫码登录 手机号登录 验证码登录 请登录' };
    svc.checkLogin('douyin', out);
    await flush();
    expect(sent.map((s) => s.title)).toEqual(['抖音 登录已失效']);
    svc.checkLogin('douyin', HOME);
    svc.checkLogin('douyin', out);
    await flush();
    expect(sent).toHaveLength(1);
    now += 31 * 60_000;
    svc.setSettings({ notifyEvents: { login_invalid: false } as any });
    svc.checkLogin('douyin', HOME);
    svc.checkLogin('douyin', out);
    await flush();
    expect(sent).toHaveLength(1);
    expect(svc.boot().notify.log[0].title).toBe('抖音 登录已失效');
  });

  it('机器人密钥加密存、界面只看打码；改名不重填密钥', async () => {
    const ch = svc.saveChannel({ kind: 'dingtalk', name: '运营群', url: 'https://oapi.dingtalk.com/robot/send?access_token=REAL_TOKEN_123', secret: 'SECreal' });
    const raw = JSON.stringify(io.files.get('creator-hub/state.json'));
    expect(raw).not.toContain('REAL_TOKEN_123');
    expect(raw).not.toContain('SECreal');
    const shown = svc.boot().notify.channels.find((c) => c.id === ch.id)!;
    expect(JSON.stringify(shown)).not.toContain('REAL_TOKEN_123');
    svc.saveChannel({ id: ch.id, name: '运营群 2', url: shown.url, secret: shown.secret });
    await svc.testNotify(ch.id);
    const passed = (deps.sendNotify as any).mock.calls.at(-1)[0][0];
    expect(passed).toMatchObject({ name: '运营群 2', url: 'https://oapi.dingtalk.com/robot/send?access_token=REAL_TOKEN_123', secret: 'SECreal' });
    expect(() => svc.saveChannel({ kind: 'wecom', url: 'https://evil.example/hook' })).toThrow(/官方域名/);
    expect(() => svc.removeChannel('desktop')).toThrow(/不能删除/);
  });
});

describe('任务队列', () => {
  it('取消后的任务不会被「跑完」写回复活；批量停止；人工核对', () => {
    const a = svc.upsertTask({ type: 'works.read', platform: 'douyin', title: '读作品' });
    svc.upsertTask({ id: a.id, state: 'running', stage: '读页面' });
    svc.cancelTask(a.id);
    expect(svc.upsertTask({ id: a.id, state: 'done' }).state).toBe('cancelled');
    const b = svc.upsertTask({ type: 'monitor.run', title: 'b' });
    svc.upsertTask({ type: 'monitor.run', title: 'c', state: 'waiting', waitReason: '冷却中' });
    expect(svc.cancelAllTasks()).toBe(2);
    expect(svc.tasks().items.find((x) => x.id === b.id)?.state).toBe('cancelled');
    const p = svc.upsertTask({ type: 'publish', title: 'p', state: 'review' });
    expect(svc.resolveTask(p.id, 'failed').error).toMatch(/人工核对/);
    expect(svc.clearFinishedTasks()).toBe(4);
  });

  it('闸门没放行的任务记成「已跳过」：终态、留原因、不算进进行中、不能再被取消；旧版本留下的「等待中」启动时收掉', () => {
    const a = svc.upsertTask({ type: 'works.read', platform: 'douyin', title: '读作品', state: 'running' });
    const s = svc.upsertTask({ id: a.id, state: 'skipped', waitReason: '为避免频繁访问平台，同一页面 60 秒内只读一次，请 52 秒后再试' });
    expect(s).toMatchObject({ state: 'skipped', waitReason: expect.stringContaining('52 秒后再试') });
    expect(s.finishedAt).toBeTruthy();
    expect(svc.cancelTask(a.id)?.state).toBe('skipped');
    expect(svc.cancelAllTasks()).toBe(0);
    const old = svc.upsertTask({ type: 'monitor.run', title: '旧的等待', state: 'waiting', waitReason: '风控冷却中' });
    svc.recoverTasks();
    expect(svc.tasks().items.find((x) => x.id === old.id)).toMatchObject({ state: 'skipped', waitReason: '风控冷却中' });
    expect(svc.tasks().items.filter((x) => ['queued', 'running', 'waiting'].includes(x.state))).toHaveLength(0);
    expect(svc.clearFinishedTasks()).toBe(2);
  });

  it('重启：没跑完的后台任务记「已跳过」（写明不会补跑、到点由计划重新发起），手动任务标中断；没有留下排队中 / 进行中的；后台任务失败发提醒', async () => {
    const bg = svc.upsertTask({ type: 'monitor.run', title: 'bg', trigger: 'schedule', state: 'running', stage: '读取页面', progress: 0.5 });
    const man = svc.upsertTask({ type: 'works.read', title: 'man', state: 'running' });
    // 旧版本留下的「排队中 / 重启后恢复」
    const legacy = svc.upsertTask({ type: 'login.check', title: '旧的排队', trigger: 'patrol', state: 'queued' });
    expect(svc.recoverTasks()).toEqual({ skipped: 2, failed: 1 });
    const items = svc.tasks().items;
    expect(items.find((x) => x.id === man.id)).toMatchObject({ state: 'failed', error: expect.stringContaining('已中断') });
    expect(items.find((x) => x.id === bg.id)).toMatchObject({ state: 'skipped', waitReason: expect.stringContaining('到点会由后台计划重新发起') });
    expect(items.find((x) => x.id === bg.id)?.stage).toBeUndefined();
    expect(items.find((x) => x.id === legacy.id)).toMatchObject({ state: 'skipped', waitReason: expect.stringContaining('不会自动补跑') });
    expect(items.filter((x) => ['queued', 'running', 'waiting'].includes(x.state))).toHaveLength(0);
    expect(svc.recoverTasks()).toEqual({ skipped: 0, failed: 0 });
    svc.upsertTask({ id: bg.id, state: 'running' });
    expect(svc.recoverTasks()).toEqual({ skipped: 1, failed: 0 });
    svc.upsertTask({ type: 'monitor.run', title: '定时监控', trigger: 'schedule', state: 'failed', error: 'x' });
    await flush();
    expect(sent.map((s) => s.title)).toContain('后台任务失败：定时监控');
  });
});

describe('账号矩阵', () => {
  it('备注 / 标签 / 置顶 / 人设组；批量；删组清引用；退役保留历史', () => {
    const g = svc.saveGroup({ name: '露营号', color: '#10b981' });
    expect(() => svc.saveGroup({ name: '露营号' })).toThrow(/同名/);
    svc.setAccountMeta('douyin', { alias: '主号', tags: '户外, 露营 ,户外' as any, pinned: true, groupId: g.id });
    expect(svc.boot().accountMeta.douyin).toEqual({ alias: '主号', tags: ['户外', '露营'], pinned: true, groupId: g.id });
    expect(svc.batchAccountMeta(['douyin', 'bilibili', 'evil'], { addTags: ['vlog'], removeTags: ['户外'] })).toBe(2);
    expect(svc.boot().accountMeta.douyin.tags).toEqual(['露营', 'vlog']);
    expect(() => svc.setAccountMeta('douyin', { groupId: 'nope' })).toThrow(/找不到/);
    svc.removeGroup(g.id);
    expect(svc.boot().accountMeta.douyin.groupId).toBeUndefined();
    svc.retireAccount('douyin');
    expect(svc.boot().accounts.douyin).toBeUndefined();
  });

  it('资料：数字要在标签旁边出现过才收；作品数页面上没有 → 未核实；按天记粉丝', async () => {
    svc.beginProfileRead('douyin');
    expect(() => svc.beginProfileRead('douyin')).toThrow(/秒内只读一次/);
    const p = await svc.ingestProfile('douyin', HOME);
    expect(p).toMatchObject({ nickname: '山野日记', metrics: { followers: 12000, following: 88, likesTotal: 34000, worksCount: null }, unverified: ['worksCount'] });
    expect(svc.boot().followerSnapshots).toEqual([{ platform: 'douyin', date: '2026-12-02', followers: 12000 }]);
    await expect(svc.ingestProfile('douyin', { ...HOME, url: 'https://www.douyin.com/user/someone-else' })).rejects.toThrow(/不是你本账号/);
    expect(() => svc.beginProfileRead('kuaishou')).toThrow(/还没有确认登录/);
  });

  it('登录态巡检：只查之前确认登录过、超过间隔的', () => {
    expect(svc.patrolDue()).toEqual([]);
    now += 13 * 3_600_000;
    expect(svc.patrolDue()).toEqual(['douyin']);
    svc.setSettings({ patrolHours: 0 });
    expect(svc.patrolDue()).toEqual([]);
  });
});

describe('作品多屏读取', () => {
  it('同一批次按 id 追加，这一屏没有新的就返回 0；上限', async () => {
    const r1 = await svc.ingestWorks('douyin', WORKS(['第1条作品', '第2条作品']), 'batch-1');
    expect(r1).toMatchObject({ newInBatch: 2 });
    now += 61_000;
    const r2 = await svc.ingestWorks('douyin', WORKS(['第2条作品', '第3条作品']), 'batch-1');
    expect(r2.newInBatch).toBe(1);
    expect(r2.works.items.map((x) => x.title)).toEqual(['第1条作品', '第2条作品', '第3条作品']);
    expect(r2.works.screens).toBe(2);
    const r3 = await svc.ingestWorks('douyin', WORKS(['第3条作品']), 'batch-1');
    expect(r3.newInBatch).toBe(0);
    const r4 = await svc.ingestWorks('douyin', WORKS(['第9条作品']), 'batch-2');
    expect(r4.works.items.map((x) => x.title)).toEqual(['第9条作品']);
    expect(MAX_WORKS).toBe(300);
  });

  it('0 播放满 24 小时的新问题发一次提醒', async () => {
    await svc.ingestWorks('douyin', WORKS(['第1条作品']));
    await flush();
    expect(sent.map((s) => s.title)).toContain('抖音 有 1 条作品需要关注');
  });
});

describe('配置导出 / 导入', () => {
  it('不含登录状态与密钥；导入合并、坏条目跳过', () => {
    svc.saveChannel({ kind: 'dingtalk', url: 'https://oapi.dingtalk.com/robot/send?access_token=TOKEN', secret: 'S' });
    const g = svc.saveGroup({ name: '组A' });
    svc.setAccountMeta('douyin', { alias: '主号', groupId: g.id });
    svc.saveMonitor({ platform: 'douyin', kind: 'keyword', query: '露营', intervalHours: 6 });
    svc.setSettings({ scenario: 'strict' });
    const cfg = svc.exportConfig();
    const txt = JSON.stringify(cfg);
    expect(txt).not.toContain('TOKEN');
    expect(txt).not.toContain('logged_in');

    io.files.clear();
    const fresh = new CreatorHubService(deps);
    const bad = { ...cfg, monitors: [...(cfg.monitors as any[]), { platform: 'wxchannels', kind: 'keyword', query: 'x' }] };
    expect(fresh.importConfig(bad)).toEqual({ settings: true, groups: 1, monitors: 1, skipped: 1 });
    const b = fresh.boot();
    expect(b.settings.scenario).toBe('strict');
    expect(b.accountMeta.douyin.groupId).toBe(b.groups[0].id);
    expect(b.monitors[0].intervalHours).toBe(6);
    expect(() => fresh.importConfig({ kind: 'other' })).toThrow(/不是/);
  });
});
