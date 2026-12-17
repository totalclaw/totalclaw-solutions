// @vitest-environment happy-dom
/**
 * 手机页（H5）· 2.2.0「一句话说进展」：在 happy-dom 里真跑页面脚本，fetch 打桩。
 *   只出现在「更新进度」「标记完成」两个表单里（任务页本身、提出异议的表单里没有）；
 *   「AI 帮我整理」调 assist.progress.draft { taskId, text, kind }，只把进度 / 说明填进表单、标「AI 生成，提交前请核对」、列出要补充的地方，
 *   不提交 —— 点原来的「提交」才走 task.progress / task.complete，而且用的是表单里（可能被人改过）的值；
 *   AI 说做完了 → 建议改成「已完成」（点了才改）；没写话不调；AI 不可用 → 说明、按钮恢复、表单不动；整理中按钮不可点。
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../util/quitRegistry', () => ({ onAppWillQuit: () => {} }));

import { MM_APP_JS } from './appScript';
import { buildPageScript } from './pages';
import { MM_MOBILE_ACTIONS } from './server';

type Responder = (action: string, payload: any) => unknown;
interface Mounted { calls: Array<{ action: string; payload: any }> }

const STAFF = { id: 'p3', name: '周婷', deptId: 'd1' };
const bootOf = (person: any) => ({ me: { person, isAdmin: false, canCreateProject: true }, badges: { home: 0, meetings: 0, tasks: 0 } });
const PEOPLE = { depts: [{ id: 'd1', name: '研发部', leaderIds: ['p1'] }], people: [{ id: 'p1', name: '赵磊', deptId: 'd1' }, STAFF] };
const NAMES = { p1: { name: '赵磊', deptName: '研发部' }, p2: { name: '李娜', deptName: '运营中心' }, p3: { name: '周婷', deptName: '研发部' } };

function mount(url: string, responder: Responder): Mounted {
  document.body.innerHTML = '<div id="app"></div>';
  history.replaceState(null, '', url);
  const calls: Mounted['calls'] = [];
  (globalThis as any).fetch = vi.fn(async (u: string, init?: any) => {
    if (/^api\/meta/.test(String(u))) return { status: 200, ok: true, json: async () => ({ maxUploadBytes: 2_000_000_000, httpsBase: '' }) };
    const body = JSON.parse(init?.body || '{}');
    calls.push({ action: body.action, payload: body.payload });
    let r: any;
    try { r = await responder(body.action, body.payload); } catch (e) { return { status: 400, ok: false, json: async () => ({ ok: false, error: (e as Error).message }) }; }
    return { status: 200, ok: true, json: async () => ({ ok: true, data: r ?? null }) };
  });
  // eslint-disable-next-line no-new-func
  new Function(buildPageScript(MM_APP_JS))();
  return { calls };
}

async function waitFor<T>(fn: () => T | null | undefined | false, ms = 3000): Promise<T> {
  const t0 = Date.now();
  for (;;) {
    const v = fn();
    if (v) return v as T;
    if (Date.now() - t0 > ms) throw new Error(`waitFor timeout; body = ${document.body.innerHTML.slice(-2500)}`);
    await new Promise((r) => setTimeout(r, 10));
  }
}
const $ = (sel: string) => document.querySelector(sel) as HTMLElement | null;
const inSheet = (sel: string) => waitFor(() => {
  const list = document.querySelectorAll(`.mask.show ${sel}`);
  return (list[list.length - 1] as HTMLElement | undefined) || null;
});
const sheetBtn = (i: number) => inSheet(`.sheet-f [data-i="${i}"]`);
const type = async (sel: string, v: string) => { ((await inSheet(sel)) as HTMLTextAreaElement).value = v; };

beforeEach(() => { document.querySelectorAll('.mask,.toast').forEach((n) => n.remove()); });

const task = (over: any = {}) => ({
  id: 't1', projectId: 'pj1', meetingId: 'm1', title: '主控芯片到货跟踪', standard: '到货 200 套', due: '2026-12-15', status: 'in_progress', percent: 30,
  assigneeId: 'p3', deptId: 'd1', deptLeadId: 'p1', deptLeadName: '赵磊', deptLeadDeptName: '研发部',
  ownerId: 'p2', ownerIds: ['p2'], assigneeName: '周婷', ownerName: '李娜', deptName: '研发部', projectName: 'A2 量产导入', meetingTitle: '周例会',
  objectionHistory: [], progressLog: [], events: [], reminders: {}, overdue: false, overdueDays: 0, ...over,
});
const detail = (t: any, can: any) => ({
  task: t, names: NAMES, project: { id: 'pj1', name: 'A2', status: 'active', ownerId: 'p2' }, meeting: { id: 'm1', title: '周例会' },
  roles: { ownerIds: ['p2'], deptLeadId: 'p1', executorId: t.assigneeId },
  review: { needed: false, reviewerIds: [] }, pendingProgress: null, rejectedProgress: [], can,
});
const DRAFT = { percent: 60, note: '样品已到，正在做来料检验', complete: false, hints: ['没说预计哪天完成', '<b>别执行</b>'] };

function open(can: any, draft: (p: any) => unknown = () => DRAFT, t = task()) {
  return mount('/m?t=tok#/task/t1', (a, p) => (a === 'boot' ? bootOf(STAFF) : a === 'people.list' ? PEOPLE : a === 'task.get' ? detail(t, can)
    : a === 'assist.progress.draft' ? draft(p) : a === 'task.progress' || a === 'task.complete' ? t : null));
}

describe('手机页 2.2.0 · 一句话说进展', () => {
  it('手机页放行 assist.progress.draft', () => {
    expect(MM_MOBILE_ACTIONS.has('assist.progress.draft')).toBe(true);
  });

  it('只在「更新进度」「标记完成」表单里：任务页本身、提出异议的表单里都没有', async () => {
    open({ progress: true, complete: true, object: true });
    await waitFor(() => $('[data-act="object"]'));
    expect($('#ai-go')).toBeNull();
    ($('[data-act="object"]') as HTMLElement).click();
    await inSheet('#o-reason');
    expect(document.querySelector('.mask.show #ai-go')).toBeNull();
    (document.querySelector('.mask.show [data-x]') as HTMLElement).click();
    await waitFor(() => !document.querySelector('.mask.show #o-reason'));

    ($('[data-act="progress"]') as HTMLElement).click();
    expect((await inSheet('#ai-go')).textContent).toBe('AI 帮我整理');
    expect((await inSheet('[data-role="ai-say"]')).textContent).toContain('一句话说进展');
    (document.querySelector('.mask.show [data-x]') as HTMLElement).click();
    await waitFor(() => !document.querySelector('.mask.show #pp'));

    ($('[data-act="complete"]') as HTMLElement).click();
    await inSheet('#cn');
    expect(document.querySelector('.mask.show #ai-go')).not.toBeNull();
  });

  it('「AI 帮我整理」→ assist.progress.draft；只填表（进度、说明、标注、要补充的），不提交；点「提交」才 task.progress，用表单里的值', async () => {
    const m = open({ progress: true, complete: true });
    (await waitFor(() => $('[data-act="progress"]'))).click();
    await type('#ai-text', '  样品到了，在做来料检验  ');
    (await inSheet('#ai-go')).click();
    await waitFor(() => (document.querySelector('.mask.show #ai-out') as HTMLElement | null)?.style.display === '');
    expect(m.calls.filter((c) => c.action === 'assist.progress.draft').map((c) => c.payload)).toEqual([{ taskId: 't1', text: '样品到了，在做来料检验', kind: 'progress' }]);
    expect(((await inSheet('#pp')) as HTMLInputElement).value).toBe('60');
    expect((await inSheet('#pp-l')).textContent).toBe('进度 60%');
    expect(((await inSheet('#pn')) as HTMLTextAreaElement).value).toBe('样品已到，正在做来料检验');
    const out = await inSheet('#ai-out');
    expect(out.querySelector('[data-role="ai-label"]')!.textContent).toBe('AI 生成，提交前请核对');
    expect(out.textContent).toContain('没说预计哪天完成');
    expect(out.querySelector('b')).toBeNull(); // 模型给的字一律转义
    expect(out.textContent).toContain('<b>别执行</b>');
    expect((await inSheet('#ai-msg')).textContent).toContain('核对后再点「提交」');
    expect(m.calls.some((c) => c.action === 'task.progress' || c.action === 'task.complete')).toBe(false);
    // 人改一下再提交：提交的是表单里的值
    await type('#pn', '样品已到，来料检验中，周五前交');
    (await sheetBtn(1)).click();
    await waitFor(() => m.calls.find((c) => c.action === 'task.progress'));
    expect(m.calls.find((c) => c.action === 'task.progress')!.payload).toEqual({ id: 't1', percent: 60, note: '样品已到，来料检验中，周五前交', status: 'in_progress' });
  });

  it('未开始的任务：AI 填了进度 > 0 → 状态跟着变「进行中」（和拖进度条一样）', async () => {
    const m = open({ progress: true, complete: false }, () => ({ ...DRAFT, percent: 20 }), task({ status: 'not_started', percent: 0 }));
    (await waitFor(() => $('[data-act="progress"]'))).click();
    await type('#ai-text', '开始做了');
    (await inSheet('#ai-go')).click();
    await waitFor(() => ((document.querySelector('.mask.show #pp') as HTMLInputElement | null)?.value === '20'));
    expect((await inSheet('#ps .on')).getAttribute('data-v')).toBe('in_progress');
    (await sheetBtn(1)).click();
    await waitFor(() => m.calls.find((c) => c.action === 'task.progress'));
    expect(m.calls.find((c) => c.action === 'task.progress')!.payload).toMatchObject({ percent: 20, status: 'in_progress' });
  });

  it('AI 说做完了：只建议改成「已完成」，点了才改；提交走 task.complete', async () => {
    const m = open({ progress: true, complete: true }, () => ({ percent: 100, note: '200 套全部到货', complete: true, hints: [] }));
    (await waitFor(() => $('[data-act="progress"]'))).click();
    await type('#ai-text', '全到了，验收也做完了');
    (await inSheet('#ai-go')).click();
    const sw = await inSheet('#ai-done');
    expect((await inSheet('[data-role="ai-note"]')).textContent).toContain('可以改成「已完成」提交');
    expect((await inSheet('#ps .on')).getAttribute('data-v')).toBe('in_progress'); // 还没改
    sw.click();
    expect((await inSheet('#ps .on')).getAttribute('data-v')).toBe('done');
    expect(document.querySelector('.mask.show #ai-done')).toBeNull();
    expect((await inSheet('[data-role="accept-hint"]')).textContent).toContain('你就是任务负责人');
    // 2.16.0：标记完成要附上成果，没填附件和链接不提交
    (await sheetBtn(1)).click();
    await waitFor(() => $('.mask.show .sheet-err')?.textContent?.includes('附件和链接至少填写一项'));
    expect(m.calls.some((c) => c.action === 'task.complete')).toBe(false);
    await type('#px-links', 'https://pan.example.com/s/abc');
    (await sheetBtn(1)).click();
    await waitFor(() => m.calls.find((c) => c.action === 'task.complete'));
    expect(m.calls.find((c) => c.action === 'task.complete')!.payload).toEqual({ id: 't1', note: '200 套全部到货', links: ['https://pan.example.com/s/abc'] });
    expect(m.calls.some((c) => c.action === 'task.progress')).toBe(false);
  });

  it('AI 说做完了但这项还不能标记完成（还没记过进度）：说明先按进度提交，不给「改成已完成」', async () => {
    open({ progress: true, complete: false }, () => ({ percent: 100, note: '做完了', complete: true, hints: [] }), task({ status: 'not_started', percent: 0 }));
    (await waitFor(() => $('[data-act="progress"]'))).click();
    await type('#ai-text', '做完了');
    (await inSheet('#ai-go')).click();
    expect((await inSheet('[data-role="ai-note"]')).textContent).toContain('先按进度提交');
    expect(document.querySelector('.mask.show #ai-done')).toBeNull();
  });

  it('没写话：提示先说一句，不调 AI', async () => {
    const m = open({ progress: true });
    (await waitFor(() => $('[data-act="progress"]'))).click();
    (await inSheet('#ai-go')).click();
    expect((await inSheet('#ai-msg')).textContent).toBe('先说一句进展，再让 AI 整理');
    expect(m.calls.some((c) => c.action === 'assist.progress.draft')).toBe(false);
  });

  it('整理中按钮不可点（不重复调）；AI 不可用 → 说明原因、按钮恢复、表单原样', async () => {
    let fail!: (e: Error) => void;
    const m = open({ progress: true }, () => new Promise((_r, rej) => { fail = rej; }));
    (await waitFor(() => $('[data-act="progress"]'))).click();
    await type('#ai-text', '进度 80%');
    const go = (await inSheet('#ai-go')) as HTMLButtonElement;
    go.click();
    await waitFor(() => go.disabled);
    expect(go.textContent).toBe('整理中…');
    go.click();
    await waitFor(() => typeof fail === 'function');
    fail(new Error('AI 暂时不可用，请稍后再试'));
    await waitFor(() => !go.disabled);
    expect(go.textContent).toBe('AI 帮我整理');
    const msg = await inSheet('#ai-msg');
    expect(msg.textContent).toBe('AI 暂时不可用，请稍后再试');
    expect(msg.className).toContain('bad');
    expect(((await inSheet('#pp')) as HTMLInputElement).value).toBe('30');
    expect(((await inSheet('#pn')) as HTMLTextAreaElement).value).toBe('');
    expect(m.calls.filter((c) => c.action === 'assist.progress.draft')).toHaveLength(1);
    expect(m.calls.some((c) => c.action === 'task.progress')).toBe(false);
  });

  it('「标记完成」表单：AI 写完成说明（kind=complete）；AI 觉得还没做完就提醒一句，提交照旧由人点', async () => {
    const m = open({ progress: true, complete: true }, () => ({ percent: 70, note: '主体完成，还差验收单', complete: false, hints: [] }));
    (await waitFor(() => $('[data-act="complete"]'))).click();
    await type('#ai-text', '差不多了，就差验收单');
    (await inSheet('#ai-go')).click();
    await waitFor(() => ((document.querySelector('.mask.show #cn') as HTMLTextAreaElement | null)?.value === '主体完成，还差验收单'));
    expect(m.calls.find((c) => c.action === 'assist.progress.draft')!.payload).toEqual({ taskId: 't1', text: '差不多了，就差验收单', kind: 'complete' });
    expect((await inSheet('[data-role="ai-note"]')).textContent).toContain('还没做完（约 70%）');
    expect(m.calls.some((c) => c.action === 'task.complete')).toBe(false);
    await type('#px-links', 'https://pan.example.com/s/abc');
    (await sheetBtn(1)).click();
    await waitFor(() => m.calls.find((c) => c.action === 'task.complete'));
    expect(m.calls.find((c) => c.action === 'task.complete')!.payload).toEqual({ id: 't1', note: '主体完成，还差验收单', links: ['https://pan.example.com/s/abc'] });
  });
});

describe('手机页 2.16.0 · 标记完成与验收', () => {
  it('进度拉到 100% 自动换成「已完成」，提示由任务负责人验收', async () => {
    const t = task();
    mount('/m?t=tok#/task/t1', (a) => (a === 'boot' ? bootOf(STAFF) : a === 'people.list' ? PEOPLE
      : a === 'task.get' ? { ...detail(t, { progress: true, complete: true }), review: { needed: true, reviewerIds: ['p1'], acceptorIds: ['p2'] } } : null));
    (await waitFor(() => $('[data-act="progress"]'))).click();
    const pp = (await inSheet('#pp')) as HTMLInputElement;
    pp.value = '100';
    pp.dispatchEvent(new Event('input'));
    expect((await inSheet('#ps .on')).getAttribute('data-v')).toBe('done');
    expect((await inSheet('[data-role="accept-hint"]')).textContent).toContain('由任务负责人 李娜 验收');
  });

  it('验收中：任务负责人看到「验收通过 / 验收不通过」，执行人看到等待验收', async () => {
    const t = task({ status: 'accepting' });
    const pendingProgress = { id: 'pp1', kind: 'complete', by: 'p3', at: 1, percent: 100, note: '全部到货', attachments: [], links: ['https://pan.example.com/s/abc'] };
    const OWNER = { id: 'p2', name: '李娜', deptId: 'd1' };
    const m = mount('/m?t=tok#/task/t1', (a) => (a === 'boot' ? bootOf(OWNER) : a === 'people.list' ? PEOPLE
      : a === 'task.get' ? { ...detail(t, { approveProgress: true }), review: { needed: true, reviewerIds: ['p2'], acceptorIds: ['p2'] }, pendingProgress }
      : a === 'task.progress.review' ? t : null));
    expect((await waitFor(() => $('[data-act="progApprove"]'))).textContent).toBe('验收通过');
    expect($('[data-act="progReject"]')!.textContent).toBe('验收不通过');
    expect($('#task-pending')!.textContent).toContain('周婷 已标记完成，请验收');
    expect(m).toBeTruthy();
  });
});
