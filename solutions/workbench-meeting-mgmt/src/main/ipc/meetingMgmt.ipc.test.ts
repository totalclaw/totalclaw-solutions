/**
 * 会议智能管理 · IPC 层：动作通道转给 service（PC 当前身份）、事件发给窗口、
 * 电脑端专属的选文件 / 打开文件、错误转成可读中文、返回的函数停掉定时器和手机页服务。
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const h = vi.hoisted(() => ({
  root: '',
  handler: null as null | ((e: unknown, req: { action: string; payload?: unknown }) => Promise<any>),
  channel: '',
  sent: [] as Array<[string, any]>,
  dialogResult: { canceled: true, filePaths: [] as string[] },
  dialogCalls: [] as any[],
  saveDialogResult: { canceled: true, filePath: undefined as string | undefined },
  saveDialogCalls: [] as any[],
  opened: [] as string[],
  quit: [] as Array<() => void>,
  stopScheduler: null as any,
  mobileStop: null as any,
  notifs: [] as any[],
  win: { scripts: [] as string[], shown: 0, focused: 0, restored: 0, minimized: false },
  /** 应用的登录会话（null = 没登录）；企业微信出口凭它认人 */
  session: null as null | { accessToken: string },
}));

vi.mock('electron', () => ({
  ipcMain: { handle: (c: string, fn: any) => { h.channel = c; h.handler = fn; } },
  dialog: {
    showOpenDialog: vi.fn(async (_w: unknown, o: unknown) => { h.dialogCalls.push(o); return h.dialogResult; }),
    showSaveDialog: vi.fn(async (_w: unknown, o: unknown) => { h.saveDialogCalls.push(o); return h.saveDialogResult; }),
  },
  shell: { openPath: vi.fn(), showItemInFolder: vi.fn() },
  // 系统通知替身：记下标题 / 正文、能模拟点击
  Notification: class {
    static isSupported(): boolean { return true; }
    opts: { title: string; body: string };
    handlers: Record<string, Array<() => void>> = {};
    shown = false;
    constructor(o: { title: string; body: string }) { this.opts = o; h.notifs.push(this); }
    on(ev: string, fn: () => void): this { (this.handlers[ev] ||= []).push(fn); return this; }
    show(): void { this.shown = true; }
    emit(ev: string): void { for (const fn of this.handlers[ev] || []) fn(); }
  },
}));
vi.mock('../utils/openPathGuarded', () => ({ openPathGuarded: vi.fn(async (p: string) => { h.opened.push(p); return ''; }) }));
vi.mock('../util/quitRegistry', () => ({ onAppWillQuit: (_n: string, fn: () => void) => { h.quit.push(fn); return () => {}; } }));
vi.mock('../services/accountScope', () => ({ accountPath: (...sub: string[]) => join(h.root, 'account', ...sub) }));
vi.mock('../services/sealedSecret', () => ({ canSealSecret: () => true, sealSecret: (s: string) => s, unsealSecret: (s: string) => s }));
vi.mock('../services/councilChatRouter', () => ({ runOneshotChat: vi.fn(async () => '') }));
const pipelineMock = vi.hoisted(() => () => ({
  runMeetingPipeline: async () => ({
    segments: [{ id: 'g1', start: 0, end: 5, speakerLabel: '陈立峰', text: '开会' }],
    speakers: [{ label: '陈立峰', personId: 'chenlifeng', matchedBy: 'nickname' }], topics: [], decisions: [], summaryLines: ['a'], durationSec: 5,
  }),
  generatePlan: async () => null, generateWeeklyReport: async () => null, generateProjectSummary: async () => null,
  enrollVoiceprint: async () => ({ ok: false, reason: 'x' }), exportSpeakerClip: async () => null,
}));
vi.mock('../services/meetingMgmt/pipeline/index', () => pipelineMock());
// 流水线模块（代理 B）还没落盘时 service.ts 里的 './pipeline/index' 解析不到绝对路径，按原始 id 再登记一次（落盘后这一条不起作用）
vi.mock('./pipeline/index', () => pipelineMock());
vi.mock('../services/meetingMgmt/scheduler', async (orig) => ({
  ...(await orig<typeof import('../services/meetingMgmt/scheduler')>()),
  startMeetingScheduler: vi.fn(() => { h.stopScheduler = vi.fn(); return h.stopScheduler; }),
}));
vi.mock('../services/meetingMgmt/mobile/server', () => ({
  startMeetingMobileServer: vi.fn(async () => { h.mobileStop = vi.fn(async () => {}); return { url: 'http://10.0.0.2:8280', port: 8280, stop: h.mobileStop }; }),
  buildMobileUrl: (b: string, t: string) => `${b}/m?t=${t}`,
  buildVoiceprintUrl: (b: string, t: string) => `${b}/v?t=${t}`,
  isLanOnlyUrl: () => false,
}));

import { IPC_CHANNELS } from '@totalclaw/ipc-contracts';
import { runInNewContext } from 'node:vm';
import { createMeetingDesktopNotifier, meetingOpenPath, meetingOpenScript, registerMeetingMgmtHandlers } from './meetingMgmt.ipc';
import { pipelineConfig } from '../services/meetingMgmt/pipeline/runtime';

const call = async <R = any>(action: string, payload?: unknown): Promise<R> => h.handler!(null, { action, payload });
let dispose: () => void;

beforeAll(() => {
  h.root = mkdtempSync(join(tmpdir(), 'mm-ipc-'));
  dispose = registerMeetingMgmtHandlers({
    logger: { info: vi.fn(), warn: vi.fn() },
    getMainWindow: () => ({
      isDestroyed: () => false, isMinimized: () => h.win.minimized, restore: () => { h.win.restored += 1; h.win.minimized = false; },
      show: () => { h.win.shown += 1; }, focus: () => { h.win.focused += 1; },
      webContents: { send: (c: string, ev: unknown) => h.sent.push([c, ev]), executeJavaScript: async (js: string) => { h.win.scripts.push(js); return 'sdk'; } },
    }),
    authState: { authenticated: true }, qiyeApiProc: null,
    // 真的 ServiceAuth 的这两个方法：readSession 没登录给 null；tryRefreshAndMe 给回新会话
    // getApiBaseUrl 是泰途自己的账号服务，才会把登录令牌交给泰途转发服务器（私有化部署不发，见 wecomRelay.test.ts）
    serviceAuth: { readSession: () => h.session, tryRefreshAndMe: async () => h.session, getApiBaseUrl: () => 'https://www.taituai.com' },
  } as any);
});
afterAll(() => rmSync(h.root, { recursive: true, force: true }));

describe('meetingMgmt.ipc', () => {
  it('注册动作通道并启动定时提醒；boot 走 PC 当前身份', async () => {
    expect(h.channel).toBe(IPC_CHANNELS.WORKBENCH_MM_INVOKE);
    expect(h.stopScheduler).toBeTypeOf('function');
    expect(pipelineConfig().agentTranscribe).toBeTypeOf('function'); // 设置选 agent 转写时用 agent 自己的 STT
    const boot = await call('boot');
    expect(boot.me.person.name).toBe('林晓');
  });

  it('「企业可信 IP」该填什么：经真的接线拿到转发服务器的固定 IP；应用登没登录跟着会话走', async () => {
    const asked: string[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      asked.push(String(url));
      return new Response(JSON.stringify({ ok: true, wecom: { ips: ['39.103.124.158'], tunnel: 'https://taituai.com/mm-open/api/wecom-tunnel' } }), { status: 200 });
    }));
    try {
      h.session = null;
      expect(await call('wecom.relay')).toEqual({ enabled: true, ips: ['39.103.124.158'], signedIn: false });
      expect(asked).toEqual(['https://taituai.com/mm-open/api/egress']);
      // 登录以后（令牌几秒内不重复读，所以等过这几秒）
      h.session = { accessToken: 'at-u1-0123456789abcdef' };
      vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + 4000 });
      expect(await call('wecom.relay')).toEqual({ enabled: true, ips: ['39.103.124.158'], signedIn: true });
      expect(asked).toHaveLength(1); // 固定 IP 十分钟内不重复问
    } finally {
      vi.useRealTimers();
      vi.unstubAllGlobals();
      h.session = null;
    }
  });

  it('越权 / 未知动作：抛可读中文错误', async () => {
    await expect(call('no.such')).rejects.toThrow('未知操作');
    await call('identity.set', { personId: 'zhouting' });
    await expect(call('settings.save', { patch: {} })).rejects.toThrow('只有管理员可以修改系统设置');
    await call('identity.set', { personId: 'linxiao' });
  });

  it('meeting.pickFiles：取消返回 null；选了文件 → 上传、处理，事件发给窗口', async () => {
    await call('identity.set', { personId: 'chenlifeng' });
    expect(await call('meeting.pickFiles', { id: 'mt_a2_weekly' })).toBeNull();
    expect(h.dialogCalls[0].properties).toContain('multiSelections');
    const f = join(h.root, '周会录音.m4a');
    writeFileSync(f, 'audio');
    h.dialogResult = { canceled: false, filePaths: [f] };
    h.sent.length = 0;
    const m = await call('meeting.pickFiles', { id: 'mt_a2_weekly' });
    expect(m.status).toBe('processing');
    await new Promise((r) => setTimeout(r, 20));
    expect(h.sent.every(([c]) => c === IPC_CHANNELS.WORKBENCH_MM_EVENT)).toBe(true);
    expect(h.sent.some(([, e]) => e.type === 'process' && e.stage === 'done')).toBe(true);
    const d = await call('meeting.get', { id: 'mt_a2_weekly' });
    expect(d.meeting.status).toBe('pending_confirm');
    // file.open 走 openPathGuarded，只开工作台数据目录里的会议文件
    await call('file.open', { meetingId: 'mt_a2_weekly', fileId: d.meeting.files[0].id });
    expect(h.opened).toEqual([d.meeting.files[0].path]);
    await expect(call('file.open', { meetingId: 'mt_a2_weekly', fileId: 'nope' })).rejects.toThrow('文件不存在');

    // meeting.exportAudio：取消返回 null；选定路径后流式复制到目标路径；支持 fileId 与多文件 audio16k.wav 回落
    h.saveDialogCalls.length = 0;
    h.saveDialogResult = { canceled: true, filePath: undefined };
    expect(await call('meeting.exportAudio', { id: 'mt_a2_weekly' })).toBeNull();
    expect(h.saveDialogCalls[0].defaultPath).toBe('周会录音.m4a');

    const exportedSingle = join(h.root, 'exported-single.m4a');
    h.saveDialogResult = { canceled: false, filePath: exportedSingle };
    expect(await call('meeting.exportAudio', { id: 'mt_a2_weekly' })).toEqual({ path: exportedSingle, name: 'exported-single.m4a' });
    expect(readFileSync(exportedSingle, 'utf8')).toBe('audio');

    const exportedById = join(h.root, 'exported-by-id.m4a');
    h.saveDialogResult = { canceled: false, filePath: exportedById };
    expect(await call('meeting.exportAudio', { id: 'mt_a2_weekly', fileId: d.meeting.files[0].id })).toEqual({ path: exportedById, name: 'exported-by-id.m4a' });
    expect(readFileSync(exportedById, 'utf8')).toBe('audio');
    // 导出目标选成源文件自身时不截断损坏原文件
    h.saveDialogResult = { canceled: false, filePath: d.meeting.files[0].path };
    await call('meeting.exportAudio', { id: 'mt_a2_weekly', fileId: d.meeting.files[0].id });
    expect(readFileSync(d.meeting.files[0].path, 'utf8')).toBe('audio');
    // 原型链属性名不命中 handlers
    await expect(call('toString', {})).rejects.toThrow('未知操作');
    await expect(call('meeting.exportAudio', { id: 'mt_a2_weekly', fileId: 'nope' })).rejects.toThrow('文件不存在');

    // 再建一场会议测多文件 audio16k.wav 优先导出、无录音报错、非参会人越权拦截
    await call('identity.set', { personId: 'linxiao' });
    const proj = await call('project.create', { name: '录音导出测试项目', ownerId: 'linxiao', memberIds: [] });
    const m2 = await call('meeting.create', { projectId: proj.id, title: '双声道评审会', time: Date.now(), hostId: 'linxiao', attendeeIds: ['chenlifeng'] });
    await expect(call('meeting.exportAudio', { id: m2.id })).rejects.toThrow('没有可导出的录音');

    const f2a = join(h.root, '录音A.m4a');
    const f2b = join(h.root, '录音B.m4a');
    writeFileSync(f2a, 'audio-a');
    writeFileSync(f2b, 'audio-b');
    h.dialogResult = { canceled: false, filePaths: [f2a, f2b] };
    await call('meeting.pickFiles', { id: m2.id });
    await new Promise((r) => setTimeout(r, 20));
    const d2 = await call('meeting.get', { id: m2.id });
    const mergedWav = join(dirname(d2.meeting.files[0].path), 'audio16k.wav');
    writeFileSync(mergedWav, 'RIFF-merged');
    const exportedMerged = join(h.root, 'exported-merged.wav');
    h.saveDialogCalls.length = 0;
    h.saveDialogResult = { canceled: false, filePath: exportedMerged };
    expect(await call('meeting.exportAudio', { id: m2.id })).toEqual({ path: exportedMerged, name: 'exported-merged.wav' });
    expect(h.saveDialogCalls[0].defaultPath).toBe('双声道评审会-录音.wav');
    expect(readFileSync(exportedMerged, 'utf8')).toBe('RIFF-merged');

    // 非参会人越权被拦截
    await call('identity.set', { personId: 'zhouting' });
    await expect(call('meeting.exportAudio', { id: m2.id })).rejects.toThrow('没有参与这场会议');
    await call('identity.set', { personId: 'chenlifeng' });
  });

  it('voiceprint.import：取消返回 null', async () => {
    h.dialogResult = { canceled: true, filePaths: [] };
    expect(await call('voiceprint.import', { personId: 'chenlifeng', consent: true })).toBeNull();
    await call('identity.set', { personId: 'linxiao' });
  });

  it('返回的函数停掉定时提醒和手机页服务', async () => {
    expect((await call('mobile.start')).running).toBe(true);
    dispose();
    await new Promise((r) => setTimeout(r, 0));
    expect(h.stopScheduler).toHaveBeenCalled();
    expect(h.mobileStop).toHaveBeenCalled();
    expect(h.quit).toHaveLength(1);
  });
});

describe('installMeetingModel：任何通道失败都不删能用的旧模型', async () => {
  const { installMeetingModel } = await import('./meetingMgmt.ipc');
  const { quarantineCorruptMeetingModelFiles } = await import('../services/meetingMgmt/setupCheck');
  const { createHash } = await import('node:crypto');
  const { existsSync: exists, readdirSync } = await import('node:fs');
  const good = Buffer.from('good-model-bytes-0123456789');
  const sha = createHash('sha256').update(good).digest('hex');
  const setup = (content: Buffer) => {
    const dir = mkdtempSync(join(tmpdir(), 'mm-install-'));
    writeFileSync(join(dir, 'm.onnx'), content);
    const targetOverride = { destDir: dir, label: 'T', files: [{ file: 'm.onnx', sha256: sha, bytes: good.length }] };
    return { dir, quarantine: ((id: string) => quarantineCorruptMeetingModelFiles(id, { targetOverride })) as any };
  };
  const failedCdn = async () => ({ ok: false as const, error: 'CDN blocked', code: 'failed' as const });

  it('CDN 被墙 + 备用通道也失败（重新下载）：完好的旧模型原样保留，从不调用 remove', async () => {
    const { dir, quarantine } = setup(good);
    const remove = vi.fn();
    const installer = { install: vi.fn(async () => ({ ok: false, error: 'hf blocked' })), remove };
    const r = await installMeetingModel('asr-meeting-sensevoice', () => {}, new AbortController().signal, { force: true }, { installer, download: failedCdn, quarantine, unload: async () => {} });
    expect(r).toEqual({ ok: false, error: 'hf blocked' });
    expect(readFileSync(join(dir, 'm.onnx')).equals(good)).toBe(true);
    expect(remove).not.toHaveBeenCalled();
    rmSync(dir, { recursive: true, force: true });
  });

  it('CDN 被墙 + 文件确实坏了：坏文件挪开让备用通道补下；备用通道失败就原样挪回，成功就丢掉坏的', async () => {
    const bad = Buffer.alloc(good.length, 0x58);
    {
      const { dir, quarantine } = setup(bad);
      let sawMissing = false;
      const installer = { install: vi.fn(async () => { sawMissing = !exists(join(dir, 'm.onnx')); return { ok: false, error: 'hf blocked' }; }) };
      const lines: string[] = [];
      const r = await installMeetingModel('x', (p) => lines.push(p.line), new AbortController().signal, { force: true }, { installer, download: failedCdn, quarantine });
      expect(r.ok).toBe(false);
      expect(sawMissing).toBe(true);
      expect(readFileSync(join(dir, 'm.onnx')).equals(bad)).toBe(true);
      expect(readdirSync(dir)).toEqual(['m.onnx']);
      expect(lines.some(l => l.includes('暂时移开'))).toBe(true);
      rmSync(dir, { recursive: true, force: true });
    }
    {
      const { dir, quarantine } = setup(bad);
      const installer = { install: vi.fn(async () => { writeFileSync(join(dir, 'm.onnx'), good); return { ok: true }; }) };
      const r = await installMeetingModel('x', () => {}, new AbortController().signal, { force: true }, { installer, download: failedCdn, quarantine });
      expect(r).toEqual({ ok: true });
      expect(readFileSync(join(dir, 'm.onnx')).equals(good)).toBe(true);
      expect(readdirSync(dir)).toEqual(['m.onnx']);
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('热词增强模型：CDN 下完就算装好，不走宿主安装器（宿主不认识它）；CDN 失败直接报，不换通道', async () => {
    const installer = { install: vi.fn(async () => ({ ok: true })) };
    const okCdn = async () => ({ ok: true as const, destDir: '/x' });
    expect(await installMeetingModel('asr-meeting-seaco-hotword', () => {}, new AbortController().signal, undefined, { installer, download: okCdn })).toEqual({ ok: true });
    expect(await installMeetingModel('asr-meeting-seaco-hotword', () => {}, new AbortController().signal, undefined, { installer, download: failedCdn })).toMatchObject({ ok: false });
    expect(installer.install).not.toHaveBeenCalled();
  });

  it('安装器抛异常：坏文件也挪回，不留残局', async () => {
    const { dir, quarantine } = setup(Buffer.alloc(good.length, 0x58));
    const installer = { install: vi.fn(async () => { throw new Error('boom'); }) };
    const r = await installMeetingModel('x', () => {}, new AbortController().signal, { force: true }, { installer, download: failedCdn, quarantine });
    expect(r).toEqual({ ok: false, error: 'boom' });
    expect(readdirSync(dir)).toEqual(['m.onnx']);
    rmSync(dir, { recursive: true, force: true });
  });

  it('磁盘空间不足：不换通道白跑、不动文件', async () => {
    const installer = { install: vi.fn(async () => ({ ok: true })) };
    const quarantine = vi.fn();
    const r = await installMeetingModel('x', () => {}, new AbortController().signal, { force: true }, {
      installer, quarantine: quarantine as any, download: async () => ({ ok: false, error: '磁盘空间不足', code: 'disk_full' }),
    });
    expect(r).toEqual({ ok: false, error: '磁盘空间不足' });
    expect(installer.install).not.toHaveBeenCalled();
    expect(quarantine).not.toHaveBeenCalled();
  });

  it('普通下载（非重新下载）CDN 失败：不挪任何文件，直接走备用通道；CDN 成功：安装器只核对运行组件', async () => {
    const quarantine = vi.fn();
    const installer = { install: vi.fn(async () => ({ ok: true })) };
    expect(await installMeetingModel('x', () => {}, new AbortController().signal, undefined, { installer, download: failedCdn, quarantine: quarantine as any })).toEqual({ ok: true });
    expect(quarantine).not.toHaveBeenCalled();
    const lines: Array<number | null> = [];
    expect(await installMeetingModel('x', (p) => lines.push(p.percent), new AbortController().signal, undefined, { installer, download: async () => ({ ok: true, destDir: '/d' }) })).toEqual({ ok: true });
    expect(lines).toContain(99);
    // 没有安装器：只看 CDN
    expect(await installMeetingModel('x', () => {}, new AbortController().signal, undefined, { download: failedCdn })).toEqual({ ok: false, error: 'CDN blocked' });
  });

  it('取消：返回已取消，不走备用通道', async () => {
    const ac = new AbortController();
    const installer = { install: vi.fn(async () => ({ ok: true })) };
    const r = await installMeetingModel('x', () => {}, ac.signal, { force: true }, {
      installer, unload: async () => { ac.abort(); }, download: failedCdn,
    });
    expect(r.ok).toBe(false);
    expect(installer.install).not.toHaveBeenCalled();
  });
});

describe('转写完成 / 失败的系统通知（2.0.12）', () => {
  it('处理完弹一条系统通知；点开唤起主窗口（最小化的先还原）并跳到会议详情', async () => {
    const n = h.notifs.find((x) => x.opts.title === '《A2 量产导入周会》转写完成');
    expect(n).toBeTruthy();
    expect(n.shown).toBe(true);
    expect(n.opts.body).toMatch(/^共 \d+ 段发言/);
    h.win.minimized = true;
    n.emit('click');
    await Promise.resolve();
    expect(h.win).toMatchObject({ restored: 1, shown: 1, focused: 1 });
    expect(h.win.scripts.at(-1)).toContain('/workbenches/meeting-mgmt?mmOpen=meeting%3Amt_a2_weekly&mmN=');
  });

  it('跳转地址与脚本：优先方案 SDK 的 navigate，没有 SDK 改 location.hash；路径整体 JSON 编码', () => {
    expect(meetingOpenPath({ kind: 'meeting', id: 'mt_1' }, 42)).toBe('/workbenches/meeting-mgmt?mmOpen=meeting%3Amt_1&mmN=42');
    const nav = vi.fn();
    const ctx: any = { window: { __TOTALCLAW_SDK__: { forSolution: (id: string) => ({ navigate: (p: string) => nav(id, p) }) } }, location: { hash: '' } };
    expect(runInNewContext(meetingOpenScript('/workbenches/meeting-mgmt?mmOpen=meeting%3Amt_1&mmN=1'), ctx)).toBe('sdk');
    expect(nav).toHaveBeenCalledWith('workbench-meeting-mgmt', '/workbenches/meeting-mgmt?mmOpen=meeting%3Amt_1&mmN=1');
    const bare: any = { window: {}, location: { hash: '' } };
    expect(runInNewContext(meetingOpenScript('/workbenches/meeting-mgmt?mmOpen=meeting%3Amt_1&mmN=1'), bare)).toBe('hash');
    expect(bare.location.hash).toBe('#/workbenches/meeting-mgmt?mmOpen=meeting%3Amt_1&mmN=1');
    // 带引号 / 换行的内容不会跳出字符串
    const evil = meetingOpenScript(`/x');alert(1);//\n`);
    expect(evil).toContain(JSON.stringify(`/x');alert(1);//\n`));
  });

  it('系统不支持通知：不弹；窗口没了：点了不报错', () => {
    const create = vi.fn();
    createMeetingDesktopNotifier({ isSupported: () => false, create, getWindow: () => null })({ title: 't', body: 'b', link: { kind: 'meeting', id: 'm' } });
    expect(create).not.toHaveBeenCalled();
    const handlers: Record<string, () => void> = {};
    const fake = { on: (ev: string, fn: () => void) => { handlers[ev] = fn; }, show: vi.fn() };
    createMeetingDesktopNotifier({ isSupported: () => true, create: () => fake, getWindow: () => null })({ title: 't'.repeat(200), body: 'b', link: { kind: 'meeting', id: 'm' } });
    expect(fake.show).toHaveBeenCalled();
    expect(() => handlers.click!()).not.toThrow();
  });
});

describe('按发言导出（2.0.13）', () => {
  it('meeting.exportClips：弹保存框（默认名 = 会议_发言人_起止时间.wav）；取消返回 null；不能存成会议自己的录音文件', async () => {
    await call('identity.set', { personId: 'linxiao' });
    h.saveDialogCalls.length = 0;
    h.saveDialogResult = { canceled: true, filePath: undefined };
    expect(await call('meeting.exportClips', { id: 'mt_a2_weekly', segmentIds: ['g1'] })).toBeNull();
    expect(h.saveDialogCalls[0].defaultPath).toBe('A2 量产导入周会_陈立峰_0分00秒-0分05秒.wav');
    expect(h.saveDialogCalls[0].filters[0]).toEqual({ name: 'WAV', extensions: ['wav'] });
    const d = await call('meeting.get', { id: 'mt_a2_weekly' });
    h.saveDialogResult = { canceled: false, filePath: d.meeting.files[0].path };
    await expect(call('meeting.exportClips', { id: 'mt_a2_weekly', segmentIds: ['g1'] })).rejects.toThrow('不能存成会议自己的录音文件');
    h.saveDialogResult = { canceled: true, filePath: undefined };
    await expect(call('meeting.exportClips', { id: 'mt_a2_weekly', segmentIds: [] })).rejects.toThrow('请选择要导出的发言');
  });
});
