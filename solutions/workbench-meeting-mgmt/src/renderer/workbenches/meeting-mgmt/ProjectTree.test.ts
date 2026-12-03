// @vitest-environment happy-dom
/**
 * 首页「我的项目」三级树（2026-12-02）：项目 → 会议 → 任务；各级的状态、进度和一句话说明；
 * 右边是选中那一级的说明（所在位置、阶段条、关键信息、下一级），点下一级 / 面包屑在树里切过去；键盘操作；刷新后保留展开。
 */
import { afterEach, describe, expect, it } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import type { MmTreeMeeting, MmTreeProject, MmTreeTask } from '../../../shared/meetingMgmt/types';
import ProjectTree from './ProjectTree.vue';
import { mmNav } from './shared';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));

const task = (id: string, over: Partial<MmTreeTask> = {}): MmTreeTask => ({
  id, title: `任务${id}`, status: 'in_progress', percent: 40, due: '2026-12-20', overdue: false, overdueDays: 0, assigneeName: '周婷', ownerNames: '刘洋', deptName: '采购部',
  mine: false, byMe: false, lastProgressAt: Date.now() - 2 * 86_400_000, note: `说明${id}`, ...over,
});
const meeting = (id: string, over: Partial<MmTreeMeeting> = {}): MmTreeMeeting => ({
  id, title: `会议${id}`, time: new Date(2026, 10, 20).getTime(), status: 'dispatched', hostName: '林晓', isHost: false, done: 1, total: 2, overdue: 0, note: `会议说明${id}`, tasks: [], ...over,
});
function tree(): MmTreeProject[] {
  return [
    {
      id: 'p1', name: '数字化工厂一期', status: 'active', ownerName: '林晓', isOwner: true, done: 1, total: 3, overdue: 1, note: '2 场会议 · 任务完成 1/3，1 项逾期',
      meetings: [
        meeting('m1', { done: 1, total: 2, overdue: 1, isHost: true, tasks: [task('t1', { overdue: true, overdueDays: 3, mine: true, note: '逾期 3 天 · 林晓 负责' }), task('t2', { status: 'done', percent: 100, doneAt: new Date(2026, 10, 25).getTime() })] }),
        meeting('m2', { status: 'plan_confirm', done: 0, total: 0, note: '等 林晓 确认执行方案（3 项任务）' }),
      ],
      otherTasks: [task('t3', { byMe: true, status: 'to_accept', percent: 0 })],
    },
    { id: 'p2', name: 'A2 量产导入', status: 'closing', ownerName: '陈立峰', isOwner: false, done: 0, total: 0, overdue: 0, note: '结项中', meetings: [meeting('m3', { status: 'ended', total: 0, done: 0 })], otherTasks: [] },
  ];
}

let wrappers: VueWrapper[] = [];
function mountIt(data = tree()) {
  const w = mount(ProjectTree, { props: { tree: data }, global: { mocks: { $t } }, attachTo: document.body });
  wrappers.push(w);
  return w;
}
afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
  mmNav.value = { tab: 'home', seq: 0 };
});
const keys = (w: VueWrapper) => w.findAll('.mm-row').map((r) => r.attributes('data-key'));

describe('我的项目树', () => {
  it('默认：项目展开、会议收起；会议看不到的任务归「其他任务」；默认选中第一个项目', async () => {
    const w = mountIt();
    await flushPromises();
    expect(keys(w)).toEqual(['p:p1', 'm:m1', 'm:m2', 'o:p1', 'p:p2', 'm:m3']);
    expect(w.find('[data-test="mm-tree-p:p1"]').attributes('aria-selected')).toBe('true');
    expect(w.find('[data-test="mm-tree-p:p1"]').attributes('aria-level')).toBe('1');
    expect(w.find('[data-test="mm-tree-m:m1"]').attributes('aria-level')).toBe('2');
    expect(w.find('[data-test="mm-tree-m:m1"]').attributes('aria-expanded')).toBe('false');
    // 没有下一级的会议没有展开按钮
    expect(w.find('[data-test="mm-tree-toggle-m:m2"]').exists()).toBe(false);
  });

  it('每行：状态、进度、说明；逾期标红；我负责 / 我主持 / 我的 / 我派发', async () => {
    const w = mountIt();
    await flushPromises();
    const p1 = w.find('[data-test="mm-tree-p:p1"]');
    expect(p1.text()).toContain('进行中');
    expect(p1.text()).toContain('我负责');
    expect(p1.text()).toContain('1/3');
    expect(p1.text()).toContain('2 场会议 · 任务完成 1/3，1 项逾期');
    expect(p1.classes()).toContain('late');
    expect(w.find('[data-test="mm-tree-p:p2"]').text()).toContain('结项中');
    expect(w.find('[data-test="mm-tree-m:m1"]').text()).toContain('我主持');
    expect(w.find('[data-test="mm-tree-m:m2"]').text()).toContain('等 林晓 确认执行方案（3 项任务）');
    await w.find('[data-test="mm-tree-toggle-m:m1"]').trigger('click');
    const t1 = w.find('[data-test="mm-tree-t:t1"]');
    expect(t1.attributes('aria-level')).toBe('3');
    expect(t1.text()).toContain('逾期 3 天');
    expect(t1.text()).toContain('我的');
    expect(t1.text()).toContain('40%');
    expect(w.find('[data-test="mm-tree-t:t2"]').text()).toContain('已完成');
    await w.find('[data-test="mm-tree-toggle-o:p1"]').trigger('click');
    expect(w.find('[data-test="mm-tree-t:t3"]').text()).toContain('我派发');
    expect(w.find('[data-test="mm-tree-t:t3"]').text()).toContain('待接收');
  });

  it('展开按钮只展开 / 收起不切换选中；点行选中并展开', async () => {
    const w = mountIt();
    await flushPromises();
    await w.find('[data-test="mm-tree-toggle-p:p1"]').trigger('click');
    expect(keys(w)).toEqual(['p:p1', 'p:p2', 'm:m3']);
    expect(w.find('[data-test="mm-tree-p:p1"]').attributes('aria-selected')).toBe('true');
    await w.find('[data-test="mm-tree-p:p1"]').trigger('click');
    expect(keys(w)).toContain('m:m1');
    await w.find('[data-test="mm-tree-m:m1"]').trigger('click');
    expect(w.find('[data-test="mm-tree-m:m1"]').attributes('aria-selected')).toBe('true');
    expect(keys(w)).toEqual(['p:p1', 'm:m1', 't:t1', 't:t2', 'm:m2', 'o:p1', 'p:p2', 'm:m3']);
  });

  it('右边：项目 → 关键信息 + 会议列表；点会议在树里切过去，面包屑显示项目 › 会议，点项目回去', async () => {
    const w = mountIt();
    await flushPromises();
    const det = () => w.find('[data-test="mm-ptree-detail"]');
    expect(det().text()).toContain('数字化工厂一期');
    expect(det().text()).toContain('林晓（我）');
    expect(det().text()).toContain('1 项');
    expect(det().find('[data-test="mm-ptree-steps"]').exists()).toBe(false);
    expect(det().findAll('.mm-kids li').map((x) => x.attributes('data-test'))).toEqual(['mm-kid-m:m1', 'mm-kid-m:m2', 'mm-kid-o:p1']);
    await det().find('[data-test="mm-kid-m:m1"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-tree-m:m1"]').attributes('aria-selected')).toBe('true');
    expect(det().findAll('.mm-crumb').map((c) => c.text())).toEqual(['数字化工厂一期', '会议m1']);
    expect(det().findAll('.mm-kids li').map((x) => x.attributes('data-test'))).toEqual(['mm-kid-t:t1', 'mm-kid-t:t2']);
    await det().find('[data-test="mm-crumb-p:p1"]').trigger('click');
    expect(w.find('[data-test="mm-tree-p:p1"]').attributes('aria-selected')).toBe('true');
  });

  it('从右边点任务：父级会议自动展开；面包屑三级；任务的阶段条停在当前一步（逾期标红）；打开任务去任务页', async () => {
    const w = mountIt();
    await flushPromises();
    await w.find('[data-test="mm-kid-m:m1"]').trigger('click');
    await w.find('[data-test="mm-kid-t:t1"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-tree-t:t1"]').attributes('aria-selected')).toBe('true');
    const det = w.find('[data-test="mm-ptree-detail"]');
    expect(det.findAll('.mm-crumb').map((c) => c.text())).toEqual(['数字化工厂一期', '会议m1', '任务t1']);
    expect(det.findAll('[data-test="mm-ptree-steps"] li').map((li) => li.classes().find((c) => ['done', 'cur', 'todo', 'bad', 'skip'].includes(c)))).toEqual(['done', 'done', 'bad', 'todo']);
    expect(det.find('[data-test="mm-ptree-note"]').text()).toContain('逾期 3 天');
    expect(det.text()).toContain('周婷（我）');
    expect(det.text()).toContain('采购部');
    await det.find('[data-test="mm-ptree-open"]').trigger('click');
    expect(mmNav.value.link).toEqual({ kind: 'task', id: 't1' });
  });

  it('上级收起着时从右边点下一级：自动展开上级，树里看得到选中的那一行', async () => {
    const w = mountIt();
    await flushPromises();
    await w.find('[data-test="mm-tree-toggle-p:p1"]').trigger('click');
    expect(keys(w)).not.toContain('m:m1');
    await w.find('[data-test="mm-kid-m:m1"]').trigger('click');
    await flushPromises();
    expect(keys(w)).toContain('m:m1');
    expect(w.find('[data-test="mm-tree-m:m1"]').attributes('aria-selected')).toBe('true');
    // 再把会议和项目都收起，从面包屑回不去的那一级（任务）也一样：先选任务再收起，点「下一级」列表里的任务
    await w.find('[data-test="mm-kid-t:t1"]').trigger('click');
    await w.find('[data-test="mm-tree-toggle-p:p1"]').trigger('click');
    expect(keys(w)).not.toContain('t:t1');
    await w.find('[data-test="mm-crumb-t:t1"]').trigger('click');
    await flushPromises();
    expect(keys(w)).toEqual(expect.arrayContaining(['p:p1', 'm:m1', 't:t1']));
  });

  it('会议阶段条：方案待确认停在「执行方案」；无需生成任务的后两步划掉；已派发全走完', async () => {
    const w = mountIt();
    await flushPromises();
    const states = () => w.findAll('[data-test="mm-ptree-steps"] li').map((li) => li.classes().find((c) => ['done', 'cur', 'todo', 'bad', 'skip'].includes(c)));
    await w.find('[data-test="mm-tree-m:m2"]').trigger('click');
    expect(states()).toEqual(['done', 'done', 'done', 'cur', 'todo']);
    expect(w.find('[data-test="mm-ptree-detail"] .mm-kids__none').text()).toBe('方案确认后才会派发任务');
    await w.find('[data-test="mm-tree-m:m3"]').trigger('click');
    expect(states()).toEqual(['done', 'done', 'done', 'skip', 'skip']);
    expect(w.find('[data-test="mm-ptree-detail"] .mm-kids__none').text()).toBe('这场会不需要生成任务');
    await w.find('[data-test="mm-tree-m:m1"]').trigger('click');
    expect(states()).toEqual(['done', 'done', 'done', 'done', 'done']);
  });

  it('双击行 / 打开按钮去对应页面；「其他任务」没有打开按钮、有说明', async () => {
    const w = mountIt();
    await flushPromises();
    await w.find('[data-test="mm-tree-m:m2"]').trigger('dblclick');
    expect(mmNav.value.link).toEqual({ kind: 'meeting', id: 'm2' });
    await w.find('[data-test="mm-tree-p:p2"]').trigger('dblclick');
    expect(mmNav.value.link).toEqual({ kind: 'project', id: 'p2' });
    await w.find('[data-test="mm-tree-o:p1"]').trigger('click');
    expect(w.find('[data-test="mm-ptree-open"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-ptree-detail"]').text()).toContain('所属会议你不在参会人里');
  });

  it('键盘：↓↑ 移动，→ 展开 / 进下一级，← 收起 / 回上一级，Enter 打开', async () => {
    const w = mountIt();
    await flushPromises();
    const tr = w.find('[data-test="mm-ptree-tree"]');
    const sel = () => w.find('.mm-row[aria-selected="true"]').attributes('data-key');
    await tr.trigger('keydown', { key: 'ArrowDown' });
    expect(sel()).toBe('m:m1');
    await tr.trigger('keydown', { key: 'ArrowRight' });
    expect(keys(w)).toContain('t:t1');
    expect(sel()).toBe('m:m1');
    await tr.trigger('keydown', { key: 'ArrowRight' });
    expect(sel()).toBe('t:t1');
    await tr.trigger('keydown', { key: 'ArrowLeft' });
    expect(sel()).toBe('m:m1');
    await tr.trigger('keydown', { key: 'ArrowLeft' });
    expect(keys(w)).not.toContain('t:t1');
    await tr.trigger('keydown', { key: 'ArrowUp' });
    expect(sel()).toBe('p:p1');
    await tr.trigger('keydown', { key: 'End' });
    expect(sel()).toBe('m:m3');
    await tr.trigger('keydown', { key: 'Enter' });
    expect(mmNav.value.link).toEqual({ kind: 'meeting', id: 'm3' });
    await flushPromises();
    expect(document.activeElement?.getAttribute('data-key')).toBe('m:m3');
  });

  it('数据刷新：保留展开 / 收起和选中；选中的东西没了就回到第一个项目', async () => {
    const w = mountIt();
    await flushPromises();
    await w.find('[data-test="mm-tree-toggle-p:p2"]').trigger('click');
    await w.find('[data-test="mm-tree-m:m1"]').trigger('click');
    await w.setProps({ tree: tree() });
    await flushPromises();
    expect(keys(w)).toEqual(['p:p1', 'm:m1', 't:t1', 't:t2', 'm:m2', 'o:p1', 'p:p2']);
    expect(w.find('.mm-row[aria-selected="true"]').attributes('data-key')).toBe('m:m1');
    const next = tree();
    next[0]!.meetings = next[0]!.meetings.filter((m) => m.id !== 'm1');
    await w.setProps({ tree: next });
    await flushPromises();
    expect(w.find('.mm-row[aria-selected="true"]').attributes('data-key')).toBe('p:p1');
  });

  it('没有项目：一行提示', async () => {
    const w = mountIt([]);
    await flushPromises();
    expect(w.text()).toContain('还没有参与的项目');
    expect(w.find('[data-test="mm-ptree-detail"]').exists()).toBe(false);
  });
});
