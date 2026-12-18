// @vitest-environment happy-dom
/**
 * 手机页（H5）· 2.1.0 任务相关：在 happy-dom 里真跑页面脚本，fetch / 上传打桩。
 *   三个角色（任务负责人 / 部门负责人 / 执行人）；AI「任务理解与支持」渲染且转义；进展带附件（先走 /api/upload）和链接；
 *   员工进展待审批的两种视角（执行人等待、审批人通过 / 驳回且驳回要原因）；进展记录里的附件、链接、审批标记；
 *   没挂项目 / 会议时不出现孤零零的「 · 」；改派按角色给按钮（员工没有）；新待办 / 通知类型；新建会议可以不选项目。
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../../../util/quitRegistry', () => ({ onAppWillQuit: () => {} }));

import { MM_APP_JS } from './appScript';
import { buildPageScript } from './pages';

type Responder = (action: string, payload: any) => unknown;
interface Mounted { calls: Array<{ action: string; payload: any }>; uploads: string[] }

const LEAD = { id: 'p1', name: '赵磊', deptId: 'd1' };
const OWNER = { id: 'p2', name: '李娜', deptId: 'd2' };
const STAFF = { id: 'p3', name: '周婷', deptId: 'd1' };
const bootOf = (person: any) => ({ me: { person, isAdmin: false, canCreateProject: true }, badges: { home: 0, meetings: 0, tasks: 0 } });
const PEOPLE = {
  depts: [{ id: 'd1', name: '研发部', leaderIds: ['p1'] }, { id: 'd2', name: '运营中心', leaderIds: ['p2'] }],
  people: [LEAD, OWNER, STAFF, { id: 'p4', name: '吴刚', deptId: 'd1' }],
};
const NAMES = { p1: { name: '赵磊', deptName: '研发部' }, p2: { name: '李娜', deptName: '运营中心' }, p3: { name: '周婷', deptName: '研发部' } };

/** 上传打桩：每个文件回一个落盘文件名 up_<n>（和真的 /api/upload 一样只回文件名） */
class FakeXHR {
  static sent: string[] = [];
  status = 0;
  responseText = '';
  upload = { onprogress: null as any };
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  private url = '';
  open(_m: string, url: string) { this.url = url; }
  setRequestHeader() {}
  send() {
    FakeXHR.sent.push(decodeURIComponent(this.url));
    const name = `up_${FakeXHR.sent.length}`;
    this.status = 200;
    this.responseText = JSON.stringify({ ok: true, data: { path: name, name, size: 3 } });
    setTimeout(() => this.onload?.(), 0);
  }
}

function mount(url: string, responder: Responder): Mounted {
  document.body.innerHTML = '<div id="app"></div>';
  history.replaceState(null, '', url);
  const calls: Mounted['calls'] = [];
  FakeXHR.sent = [];
  (globalThis as any).XMLHttpRequest = FakeXHR;
  (globalThis as any).fetch = vi.fn(async (u: string, init?: any) => {
    if (/^api\/meta/.test(String(u))) return { status: 200, ok: true, json: async () => ({ maxUploadBytes: 2_000_000_000, httpsBase: '' }) };
    const body = JSON.parse(init?.body || '{}');
    calls.push({ action: body.action, payload: body.payload });
    let r: any;
    try { r = responder(body.action, body.payload); } catch (e) { return { status: 200, ok: true, json: async () => ({ ok: false, error: (e as Error).message }) }; }
    return { status: 200, ok: true, json: async () => ({ ok: true, data: r ?? null }) };
  });
  // eslint-disable-next-line no-new-func
  new Function(buildPageScript(MM_APP_JS))();
  return { calls, uploads: FakeXHR.sent };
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
const sheetBtn = (i: number) => waitFor(() => {
  const list = document.querySelectorAll(`.mask.show .sheet-f [data-i="${i}"]`);
  return (list[list.length - 1] as HTMLElement | undefined) || null;
});
const inSheet = (sel: string) => waitFor(() => {
  const list = document.querySelectorAll(`.mask.show ${sel}`);
  return (list[list.length - 1] as HTMLElement | undefined) || null;
});
const sheetErr = () => waitFor(() => $('.mask.show .sheet-err')?.textContent || null);
const fileOf = (name: string, size: number) => {
  const f = new File(['abc'], name);
  Object.defineProperty(f, 'size', { value: size });
  return f;
};
const setFiles = (input: HTMLInputElement, files: File[]) => {
  Object.defineProperty(input, 'files', { value: files, configurable: true });
  input.dispatchEvent(new Event('change', { bubbles: true }));
};

beforeEach(() => { document.querySelectorAll('.mask,.toast').forEach((n) => n.remove()); });

const task = (over: any = {}) => ({
  id: 't1', projectId: 'pj1', meetingId: 'm1', title: '主控芯片到货跟踪', standard: '到货 200 套', due: '2026-12-15', status: 'in_progress', percent: 30,
  assigneeId: 'p3', deptId: 'd1', deptLeadId: 'p1', deptLeadName: '赵磊', deptLeadDeptName: '研发部',
  ownerId: 'p2', ownerIds: ['p2'], assigneeName: '周婷', ownerName: '李娜', deptName: '研发部', projectName: 'A2 量产导入', meetingTitle: '周例会',
  objectionHistory: [], progressLog: [], events: [], reminders: {}, overdue: false, overdueDays: 0, ...over,
});
const detail = (t: any, extra: any = {}) => ({
  task: t, names: NAMES, project: { id: 'pj1', name: 'A2', status: 'active', ownerId: 'p2' }, meeting: { id: 'm1', title: '周例会' },
  roles: { ownerIds: ['p2'], deptLeadId: 'p1', executorId: t.assigneeId },
  review: { needed: t.assigneeId !== 'p1', reviewerIds: ['p1'] }, pendingProgress: null, rejectedProgress: [], can: {}, ...extra,
});

// 放在最前：新建会议提交后会改地址栏的 hash，同一个窗口里先挂载过的页面实例都会跟着跳（测试替身答不上就在控制台报错）
describe('手机页 2.1.0 · 待办 / 通知 / 新建会议', () => {
  // 只核对点开去哪（data-go / data-href）：同一个窗口里前面几次挂载的页面实例还挂着 hashchange，真跳转会让它们一起跑
  it('首页待办「进展待审批 · 去审批」指向任务；通知「进展审批结果」指向任务，点了标已读', async () => {
    mount('/m?t=tok#/home', (a) => (a === 'boot' ? bootOf(LEAD) : a === 'people.list' ? PEOPLE : a === 'home.get'
      ? { counts: {}, todos: [{ id: 'review_progress:t1', type: 'review_progress', title: '主控芯片到货跟踪', subtitle: 'A2 · 周婷提交了进展：60%', urgency: 'today', hint: '1 小时前', link: { kind: 'task', id: 't1' }, at: 1, group: 'task' }], projects: [], recentMeetings: [], notices: [], myTasksThisWeek: [] }
      : a === 'task.get' ? detail(task()) : null));
    const item = await waitFor(() => $('[data-go="#/task/t1"]'));
    expect(item.textContent).toContain('进展待审批');
    expect(item.textContent).toContain('去审批');

    const m = mount('/m?t=tok#/notices', (a) => (a === 'boot' ? bootOf(STAFF) : a === 'notice.list'
      ? [{ id: 'n1', at: Date.now(), to: 'p3', type: 'progress_result', title: '', summary: '赵磊驳回了你的进展：照片不清楚', link: { kind: 'task', id: 't1' }, read: false }]
      : a === 'task.get' ? detail(task()) : a === 'people.list' ? PEOPLE : null));
    const row = await waitFor(() => $('[data-act="notice"]'));
    expect(row.textContent).toContain('进展审批结果');
    expect(row.getAttribute('data-href')).toBe('#/task/t1');
    expect(m.calls.some((c) => c.action === 'notice.read')).toBe(false);
  });

  it('新建会议：项目默认「不关联项目」，提交 projectIds: []；从项目进来带上那个项目', async () => {
    const projects = [{ id: 'pj1', name: 'A2 量产导入', status: 'active' }];
    const m = mount('/m?t=tok#/new-meeting', (a) => (a === 'boot' ? bootOf(STAFF) : a === 'people.list' ? PEOPLE : a === 'project.list' ? projects
      : a === 'meeting.create' ? { id: 'mNew' } : a === 'meeting.get' ? null : null));
    const sel = (await waitFor(() => $('#nm-project'))) as HTMLSelectElement;
    expect(sel.value).toBe('');
    expect(sel.options[0]!.textContent).toBe('不关联项目');
    const title = $('#nm-title') as HTMLInputElement;
    title.value = '临时碰头会';
    title.dispatchEvent(new Event('input', { bubbles: true }));
    ($('[data-act="nmSubmit"]') as HTMLElement).click();
    await waitFor(() => m.calls.find((c) => c.action === 'meeting.create'));
    expect(m.calls.find((c) => c.action === 'meeting.create')!.payload).toMatchObject({ projectIds: [], title: '临时碰头会' });
    expect(m.calls.find((c) => c.action === 'meeting.create')!.payload.projectId).toBeUndefined();
    await waitFor(() => location.hash === '#/meeting/mNew'); // 建好后跳到会议页（等它跳完再挂下一次，免得这次的跳转盖掉下一次的地址）

    // 从项目页进来（?project=）：带上那个项目
    const m2 = mount('/m?t=tok#/new-meeting?project=pj1', (a) => (a === 'boot' ? bootOf(STAFF) : a === 'people.list' ? PEOPLE : a === 'project.list' ? projects
      : a === 'meeting.create' ? { id: 'mNew' } : null));
    const sel2 = (await waitFor(() => $('#nm-project'))) as HTMLSelectElement;
    expect(sel2.value).toBe('pj1');
    const title2 = $('#nm-title') as HTMLInputElement;
    title2.value = '项目周会';
    title2.dispatchEvent(new Event('input', { bubbles: true }));
    ($('[data-act="nmSubmit"]') as HTMLElement).click();
    await waitFor(() => m2.calls.find((c) => c.action === 'meeting.create'));
    expect(m2.calls.find((c) => c.action === 'meeting.create')!.payload).toMatchObject({ projectIds: ['pj1'], title: '项目周会' });
  });
});

describe('手机页 2.1.0 · 任务的三个角色', () => {
  it('任务负责人 / 部门负责人 / 执行人分三行显示；执行人就是部门负责人时写明「部门负责人本人」', async () => {
    mount('/m?t=tok#/task/t1', (a) => (a === 'boot' ? bootOf(STAFF) : a === 'people.list' ? PEOPLE : a === 'task.get' ? detail(task()) : null));
    await waitFor(() => $('[data-role="executor"]'));
    expect($('[data-role="owner"]')!.textContent).toBe('任务负责人 李娜');
    expect($('[data-role="lead"]')!.textContent).toBe('部门负责人 赵磊 · 研发部');
    expect($('[data-role="executor"]')!.textContent).toBe('执行人 周婷 · 研发部');

    mount('/m?t=tok#/task/t1', (a) => (a === 'boot' ? bootOf(LEAD) : a === 'people.list' ? PEOPLE
      : a === 'task.get' ? detail(task({ assigneeId: 'p1', assigneeName: '赵磊' })) : null));
    await waitFor(() => $('[data-role="executor"]')?.textContent?.includes('本人'));
    expect($('[data-role="executor"]')!.textContent).toBe('执行人 赵磊（部门负责人本人）');
  });

  it('改派按角色给按钮：部门负责人「转给员工」、任务负责人「改派」、员工（执行人）没有', async () => {
    mount('/m?t=tok#/task/t1', (a) => (a === 'boot' ? bootOf(LEAD) : a === 'people.list' ? PEOPLE : a === 'task.get' ? detail(task(), { can: { assign: true } }) : null));
    expect((await waitFor(() => $('[data-act="taskAssign"]'))).textContent).toBe('转给员工');

    mount('/m?t=tok#/task/t1', (a) => (a === 'boot' ? bootOf(OWNER) : a === 'people.list' ? PEOPLE : a === 'task.get' ? detail(task(), { can: { assign: true } }) : null));
    expect((await waitFor(() => $('[data-act="taskAssign"]'))).textContent).toBe('改派');

    mount('/m?t=tok#/task/t1', (a) => (a === 'boot' ? bootOf(STAFF) : a === 'people.list' ? PEOPLE
      : a === 'task.get' ? detail(task(), { can: { progress: true, assign: false } }) : null));
    await waitFor(() => $('[data-act="progress"]'));
    expect($('[data-act="taskAssign"]')).toBeNull();
  });
});

describe('手机页 2.15.0 · 「AI分析建议」删掉了，任务详情显示执行建议', () => {
  it('旧任务带着 support 也不显示 AI分析建议；执行建议照原样显示、内容一律转义', async () => {
    (window as any).mmXss = 0;
    const actions = '1. 联系供应商<script>window.mmXss = 1</script>\n2. 跟踪物流<img src=x onerror="window.mmXss=2">';
    mount('/m?t=tok#/task/t1', (a) => (a === 'boot' ? bootOf(STAFF) : a === 'people.list' ? PEOPLE : a === 'task.get' ? detail(task({ support: '**任务理解**：旧的', actions } as any)) : null));
    const box = await waitFor(() => $('#task-actions'));
    expect(box.querySelector('h2')!.textContent).toBe('执行建议');
    expect($('#task-support')).toBeNull();
    expect(document.body.textContent).not.toContain('AI分析建议');
    expect(document.body.textContent).not.toContain('任务理解');
    expect(box.querySelector('script')).toBeNull();
    expect(box.querySelector('img')).toBeNull();
    expect(box.textContent).toContain('<script>window.mmXss = 1</script>');
    expect((window as any).mmXss).toBe(0);
  });

  it('没有执行建议时不显示这一块', async () => {
    mount('/m?t=tok#/task/t1', (a) => (a === 'boot' ? bootOf(STAFF) : a === 'people.list' ? PEOPLE : a === 'task.get' ? detail(task()) : null));
    await waitFor(() => $('[data-role="executor"]'));
    expect($('#task-actions')).toBeNull();
  });
});

describe('手机页 2.1.0 · 进展带附件和链接', () => {
  const open = (me: any, extra: any = {}) => mount('/m?t=tok#/task/t1', (a) => (a === 'boot' ? bootOf(me) : a === 'people.list' ? PEOPLE
    : a === 'task.get' ? detail(task(), { can: { progress: true, complete: true }, ...extra }) : null));

  it('选的文件先走 /api/upload，回来的文件名放进 payload.files；链接逐行放进 payload.links；员工提交提示要审批', async () => {
    const m = open(STAFF);
    (await waitFor(() => $('[data-act="progress"]'))).click();
    const sheet = await inSheet('#px-files');
    expect(document.querySelector('.mask.show')!.textContent).toContain('提交后需要 赵磊 审批，通过后才生效');
    setFiles(sheet as HTMLInputElement, [fileOf('现场.png', 1200), fileOf('验收单.pdf', 30_000)]);
    expect((await inSheet('#px-chosen')).textContent).toBe('已选 2 个文件');
    ((await inSheet('#px-links')) as HTMLTextAreaElement).value = ' https://a.example.com/x \n\nhttp://b.example.com/y\nhttps://a.example.com/x';
    ((await inSheet('#pn')) as HTMLTextAreaElement).value = '到了一半';
    (await sheetBtn(1)).click();
    await waitFor(() => m.calls.find((c) => c.action === 'task.progress'));
    expect(m.uploads).toEqual(['api/upload?name=现场.png', 'api/upload?name=验收单.pdf']);
    expect(m.calls.find((c) => c.action === 'task.progress')!.payload).toEqual({
      id: 't1', percent: 30, note: '到了一半', status: 'in_progress', files: ['up_1', 'up_2'], links: ['https://a.example.com/x', 'http://b.example.com/y'],
    });
    await waitFor(() => (document.querySelector('.toast')?.textContent || '').includes('已提交，等待审批'));
  });

  it('不带附件和链接时照旧（payload 里没有 files / links）；标记完成也能带附件', async () => {
    const m = open(LEAD, { review: { needed: false, reviewerIds: [] } });
    (await waitFor(() => $('[data-act="complete"]'))).click();
    const input = (await inSheet('#px-files')) as HTMLInputElement;
    expect(document.querySelector('.mask.show')!.textContent).not.toContain('审批，通过后才生效');
    setFiles(input, [fileOf('完工照.jpg', 900)]);
    (await sheetBtn(1)).click();
    await waitFor(() => m.calls.find((c) => c.action === 'task.complete'));
    expect(m.calls.find((c) => c.action === 'task.complete')!.payload).toEqual({ id: 't1', note: '', files: ['up_1'] });
    await waitFor(() => (document.querySelector('.toast')?.textContent || '').includes('已标记完成'));

    const m2 = open(LEAD, { review: { needed: false, reviewerIds: [] } });
    (await waitFor(() => $('[data-act="progress"]'))).click();
    await inSheet('#pn');
    (await sheetBtn(1)).click();
    await waitFor(() => m2.calls.find((c) => c.action === 'task.progress'));
    expect(m2.calls.find((c) => c.action === 'task.progress')!.payload).toEqual({ id: 't1', percent: 30, note: '', status: 'in_progress' });
  });

  it.each([
    ['不是 http(s) 的链接', { links: 'ftp://files.example.com/a' }, '链接格式不对'],
    ['链接超过 10 个', { links: Array.from({ length: 11 }, (_, i) => `https://e.example.com/${i}`).join('\n') }, '链接最多 10 个'],
    ['附件超过 50MB', { files: [fileOf('录像.mp4', 51 * 1024 * 1024)] }, '超过单个附件上限'],
    ['附件超过 10 个', { files: Array.from({ length: 11 }, (_, i) => fileOf(`f${i}.txt`, 10)) }, '附件最多 10 个'],
    ['空文件', { files: [fileOf('空.txt', 0)] }, '文件是空的'],
  ])('%s：弹层里提示、不上传也不提交', async (_name, bad: any, msg) => {
    const m = open(STAFF);
    (await waitFor(() => $('[data-act="progress"]'))).click();
    const input = (await inSheet('#px-files')) as HTMLInputElement;
    if (bad.files) setFiles(input, bad.files);
    if (bad.links) ((await inSheet('#px-links')) as HTMLTextAreaElement).value = bad.links;
    (await sheetBtn(1)).click();
    expect(await sheetErr()).toContain(msg);
    expect(m.uploads).toEqual([]);
    expect(m.calls.some((c) => c.action === 'task.progress')).toBe(false);
  });
});

describe('手机页 2.1.0 · 进展审批', () => {
  const pending = {
    id: 'pg1', at: Date.now() - 3600_000, by: 'p3', kind: 'progress', status: 'in_progress', percent: 60, note: '样品已到',
    attachments: [{ id: 'a1', name: '样品.png', size: 2048, kind: 'image', file: 'a1.png' }, { id: 'a2', name: '质检报告.pdf', size: 40960, kind: 'file', file: 'a2.pdf' }],
    links: ['https://doc.example.com/r1', 'javascript:alert(1)'],
  };

  it('执行人：看到「已提交，等待 赵磊 审批」和提交的内容（附件、链接），没有审批按钮', async () => {
    mount('/m?t=tok#/task/t1', (a) => (a === 'boot' ? bootOf(STAFF) : a === 'people.list' ? PEOPLE
      : a === 'task.get' ? detail(task(), { pendingProgress: pending, can: { progress: true } }) : null));
    const card = await waitFor(() => $('#task-pending'));
    expect(card.textContent).toContain('已提交，等待 赵磊 审批');
    expect(card.textContent).toContain('进行中 · 60%');
    expect(card.textContent).toContain('样品已到');
    const img = card.querySelector('img') as HTMLImageElement;
    expect(img.getAttribute('src')).toBe('api/file?task=t1&file=a1&t=tok');
    const file = card.querySelector('a[download]') as HTMLAnchorElement;
    expect(file.textContent).toBe('质检报告.pdf');
    expect(file.getAttribute('href')).toBe('api/file?task=t1&file=a2&t=tok');
    const links = [...card.querySelectorAll('a[data-link]')] as HTMLAnchorElement[];
    expect(links.map((x) => x.getAttribute('href'))).toEqual(['https://doc.example.com/r1']); // javascript: 不出现
    expect(links[0]!.getAttribute('target')).toBe('_blank');
    expect(links[0]!.getAttribute('rel')).toContain('noopener');
    expect($('[data-act="progApprove"]')).toBeNull();
    expect($('[data-act="progReject"]')).toBeNull();
  });

  it('审批人：通过 → task.progress.review approve；驳回不写原因不提交，写了才提交 reject + 原因', async () => {
    const m = mount('/m?t=tok#/task/t1', (a) => (a === 'boot' ? bootOf(LEAD) : a === 'people.list' ? PEOPLE
      : a === 'task.get' ? detail(task(), { pendingProgress: pending, can: { approveProgress: true } }) : null));
    const card = await waitFor(() => $('#task-pending'));
    expect(card.textContent).toContain('周婷 提交的进展，请审批');
    ($('[data-act="progApprove"]') as HTMLElement).click();
    (await sheetBtn(1)).click();
    await waitFor(() => m.calls.find((c) => c.action === 'task.progress.review'));
    expect(m.calls.find((c) => c.action === 'task.progress.review')!.payload).toEqual({ id: 't1', decision: 'approve' });
    await waitFor(() => (document.querySelector('.toast')?.textContent || '').includes('已通过'));

    const m2 = mount('/m?t=tok#/task/t1', (a) => (a === 'boot' ? bootOf(LEAD) : a === 'people.list' ? PEOPLE
      : a === 'task.get' ? detail(task(), { pendingProgress: pending, can: { approveProgress: true } }) : null));
    (await waitFor(() => $('[data-act="progReject"]'))).click();
    await inSheet('#rj-reason');
    (await sheetBtn(1)).click();
    expect(await sheetErr()).toContain('请填写驳回原因');
    expect(m2.calls.some((c) => c.action === 'task.progress.review')).toBe(false);
    ((await inSheet('#rj-reason')) as HTMLTextAreaElement).value = '  缺验收照片  ';
    (await sheetBtn(1)).click();
    await waitFor(() => m2.calls.find((c) => c.action === 'task.progress.review'));
    expect(m2.calls.find((c) => c.action === 'task.progress.review')!.payload).toEqual({ id: 't1', decision: 'reject', reason: '缺验收照片' });
  });

  it('被驳回的进展显示原因、审批人；进展记录里显示附件、链接和「已审批」标记', async () => {
    const t = task({
      progressLog: [{ at: Date.now() - 7200_000, by: 'p3', status: 'in_progress', percent: 40, note: '一阶段',
        attachments: [{ id: 'a9', name: 'p.jpg', size: 10, kind: 'image', file: 'a9.jpg' }], links: ['https://x.example.com/1'],
        review: { result: 'approved', by: 'p1', at: Date.now() - 3600_000 } }],
    });
    mount('/m?t=tok#/task/t1', (a) => (a === 'boot' ? bootOf(STAFF) : a === 'people.list' ? PEOPLE
      : a === 'task.get' ? detail(t, { rejectedProgress: [{ ...pending, review: { result: 'rejected', by: 'p1', at: Date.now(), reason: '照片不清楚' } }] }) : null));
    const rej = await waitFor(() => $('#task-rejected'));
    expect(rej.textContent).toContain('原因：照片不清楚');
    expect(rej.textContent).toContain('赵磊 驳回于');
    const li = await waitFor(() => $('.timeline li'));
    expect(li.textContent).toContain('已审批 · 赵磊');
    expect((li.querySelector('img') as HTMLImageElement).getAttribute('src')).toBe('api/file?task=t1&file=a9&t=tok');
    expect((li.querySelector('a[data-link]') as HTMLAnchorElement).getAttribute('href')).toBe('https://x.example.com/1');
  });
});

describe('手机页 2.1.0 · 没挂项目 / 会议', () => {
  it('来源一行只放有的部分，没有时写「未关联项目和会议」，不出现孤零零的「 · 」', async () => {
    const cases: Array<[any, string]> = [
      [{ projectId: '', projectName: '', meetingId: '', meetingTitle: '' }, '未关联项目和会议'],
      [{ projectId: '', projectName: '' }, '周例会'],
      [{ meetingId: '', meetingTitle: '' }, 'A2 量产导入'],
      [{}, '周例会 · A2 量产导入'],
    ];
    for (const [over, want] of cases) {
      mount('/m?t=tok#/task/t1', (a) => (a === 'boot' ? bootOf(STAFF) : a === 'people.list' ? PEOPLE : a === 'task.get' ? detail(task(over), { project: null }) : null));
      const from = await waitFor(() => $('[data-role="from"]'));
      expect(from.textContent).toBe(want);
      expect(from.textContent!.trim().startsWith('·') || from.textContent!.trim().endsWith('·')).toBe(false);
    }
  });

  it('异议被驳回：没挂项目（不能升级）时不给「提交裁决」，提示里说明没有裁决环节', async () => {
    const o = { id: 'o1', kind: 'objection', target: 'time', reason: '来不及', suggestion: '', raisedBy: 'p3', raisedAt: 1, prevStatus: 'in_progress', stage: 'dept_reply', review: { by: 'p2', at: 2, decision: 'reject', note: '按原计划' } };
    mount('/m?t=tok#/task/t1', (a) => (a === 'boot' ? bootOf(STAFF) : a === 'people.list' ? PEOPLE
      : a === 'task.get' ? detail(task({ projectId: '', projectName: '', objection: o }), { project: null, can: { reply: true, escalate: false } }) : null));
    await waitFor(() => $('[data-act="replyAccept"]'));
    expect($('[data-act="escalate"]')).toBeNull();
    expect(document.body.textContent).toContain('这个任务没有挂项目，没有裁决环节');

    mount('/m?t=tok#/task/t1', (a) => (a === 'boot' ? bootOf(STAFF) : a === 'people.list' ? PEOPLE
      : a === 'task.get' ? detail(task({ objection: o }), { can: { reply: true, escalate: true } }) : null));
    await waitFor(() => $('[data-act="escalate"]'));
    expect(document.body.textContent).toContain('也可以提交项目负责人裁决');
  });

  it('会议列表：没挂项目的会议不出现开头的「 · 」，多个项目名原样显示', async () => {
    const list = [
      { id: 'm1', title: '无项目的会', projectName: '', time: Date.now(), status: 'pending_upload' },
      { id: 'm2', title: '跨项目的会', projectName: 'A2、B3', time: Date.now(), status: 'pending_upload' },
    ];
    mount('/m?t=tok#/meetings', (a) => (a === 'boot' ? bootOf(STAFF) : a === 'people.list' ? PEOPLE : a === 'meeting.list' ? list : null));
    const rows = await waitFor(() => { const r = document.querySelectorAll('[data-go^="#/meeting/"] .muted.small'); return r.length === 2 ? r : null; });
    expect(rows[0]!.textContent!.startsWith('·')).toBe(false);
    expect(rows[0]!.textContent!.trim().startsWith('·')).toBe(false);
    expect(rows[1]!.textContent).toContain('A2、B3 · ');
  });
});

describe('手机页 2.16.1 · 接收任务的确认框', () => {
  // 用户 2026-12-18：企业微信里点「接收」，弹的是「{name} 已标记完成，请验收」（2.16.0 把接收的确认文案误换成了验收那句）
  it('点「确认接收」：问的是接收这项任务，没有 {name}、没有验收；确认后调 task.accept', async () => {
    const m = mount('/m?t=tok#/task/t1', (a) => (a === 'boot' ? bootOf(STAFF) : a === 'people.list' ? PEOPLE
      : a === 'task.get' ? detail(task({ status: 'to_accept', percent: 0 }), { can: { accept: true } }) : null));
    (await waitFor(() => $('[data-act="accept"]'))).click();
    const msg = await inSheet('.sheet-msg');
    expect(msg.textContent).toBe('确认接收这项任务？');
    expect(msg.textContent).not.toMatch(/\{|验收/);
    (await sheetBtn(1)).click();
    await waitFor(() => m.calls.find((c) => c.action === 'task.accept'));
    expect(m.calls.find((c) => c.action === 'task.accept')!.payload).toEqual({ id: 't1' });
  });
});
