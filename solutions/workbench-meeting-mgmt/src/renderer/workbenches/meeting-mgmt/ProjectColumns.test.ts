// @vitest-environment happy-dom
/**
 * 首页「我的项目」项目 / 会议 / 进展 三栏联动（2026-12-02）：
 * 选项目 → 会议栏换成它的会议并自动选上第一场（记住每个项目上次选的）；选会议 → 进展栏是它的阶段条、说明、关键信息和派发的任务；
 * 任务点开看自己的阶段与关键信息；会议没参加但和我有关的任务归「其他任务」；没有会议的项目进展栏是项目概况；键盘；刷新保留选择。
 */
import { afterEach, describe, expect, it } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import type { MmTreeMeeting, MmTreeProject, MmTreeTask } from '../../../shared/meetingMgmt/types';
import ProjectColumns from './ProjectColumns.vue';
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
        meeting('m1', { done: 1, total: 2, overdue: 1, isHost: true, note: '已派发 2 项任务，完成 1 项，1 项逾期', tasks: [task('t1', { overdue: true, overdueDays: 3, mine: true, note: '逾期 3 天 · 周婷 负责' }), task('t2', { status: 'done', percent: 100, doneAt: new Date(2026, 10, 25).getTime() })] }),
        meeting('m2', { status: 'plan_confirm', done: 0, total: 0, note: '等 林晓 确认执行方案（3 项任务）' }),
      ],
      otherTasks: [task('t3', { byMe: true, status: 'to_accept', percent: 0 })],
    },
    { id: 'p2', name: 'A2 量产导入', status: 'closing', ownerName: '陈立峰', isOwner: false, done: 0, total: 0, overdue: 0, note: '结项中', meetings: [meeting('m3', { status: 'ended', total: 0, done: 0 })], otherTasks: [] },
    { id: 'p3', name: '华东扩产', status: 'active', ownerName: '吴刚', isOwner: false, done: 0, total: 0, overdue: 0, note: '还没有会议', meetings: [], otherTasks: [] },
  ];
}

let wrappers: VueWrapper[] = [];
function mountIt(data = tree()) {
  const w = mount(ProjectColumns, { props: { tree: data }, global: { mocks: { $t } }, attachTo: document.body });
  wrappers.push(w);
  return w;
}
afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
  mmNav.value = { tab: 'home', seq: 0 };
});
const col = (w: VueWrapper, name: 'projects' | 'meetings' | 'progress') => w.find(`[data-test="mm-pcol-${name}"]`);
const keysIn = (w: VueWrapper, name: 'projects' | 'meetings') => col(w, name).findAll('.mm-item').map((r) => r.attributes('data-key'));
const selIn = (w: VueWrapper, name: 'projects' | 'meetings') => col(w, name).find('.mm-item[aria-selected="true"]').attributes('data-key');
const stepStates = (el: ReturnType<VueWrapper['find']>) => el.findAll('li').map((li) => li.classes().find((c) => ['done', 'cur', 'todo', 'bad', 'skip'].includes(c)));

describe('我的项目：项目 / 会议 / 进展 三栏', () => {
  it('默认：选第一个项目和它的第一场会议，三栏都有内容；会议栏末尾是「其他任务」', async () => {
    const w = mountIt();
    await flushPromises();
    expect(keysIn(w, 'projects')).toEqual(['p:p1', 'p:p2', 'p:p3']);
    expect(selIn(w, 'projects')).toBe('p:p1');
    expect(keysIn(w, 'meetings')).toEqual(['m:m1', 'm:m2', 'o:p1']);
    expect(selIn(w, 'meetings')).toBe('m:m1');
    expect(col(w, 'meetings').find('[data-test="mm-pcol-project-ctx"]').text()).toContain('数字化工厂一期');
    expect(col(w, 'meetings').find('[data-test="mm-pcol-project-ctx"]').text()).toContain('负责人 林晓（我）');
    const prog = col(w, 'progress');
    expect(prog.find('.mm-pcol__sub').text()).toBe('会议m1');
    expect(prog.findAll('[data-test="mm-prog-tasks"] .mm-ptask').map((t) => t.attributes('data-test'))).toEqual(['mm-prog-t-t1', 'mm-prog-t-t2']);
  });

  it('每一项：状态、进度、说明；逾期标红；我负责 / 我主持 / 我的 / 我派发', async () => {
    const w = mountIt();
    await flushPromises();
    const p1 = w.find('[data-test="mm-pcol-p-p1"]');
    expect(p1.text()).toContain('进行中');
    expect(p1.text()).toContain('我负责');
    expect(p1.text()).toContain('1/3');
    expect(p1.text()).toContain('2 场会议 · 任务完成 1/3，1 项逾期');
    expect(p1.classes()).toContain('late');
    expect(w.find('[data-test="mm-pcol-p-p2"]').text()).toContain('结项中');
    expect(w.find('[data-test="mm-pcol-m-m1"]').text()).toContain('我主持');
    expect(w.find('[data-test="mm-pcol-m-m2"]').text()).toContain('等 林晓 确认执行方案（3 项任务）');
    const t1 = w.find('[data-test="mm-prog-t-t1"]');
    expect(t1.text()).toContain('逾期 3 天');
    expect(t1.text()).toContain('我的');
    expect(t1.text()).toContain('40%');
    expect(t1.classes()).toContain('bad');
    expect(w.find('[data-test="mm-prog-t-t2"]').text()).toContain('已完成');
    await w.find('[data-test="mm-pcol-o-p1"]').trigger('click');
    expect(w.find('[data-test="mm-prog-t-t3"]').text()).toContain('我派发');
    expect(w.find('[data-test="mm-prog-t-t3"]').text()).toContain('待接收');
  });

  it('联动：选项目换会议栏并自动选第一场；切回来还是上次选的那场；没有会议的项目进展栏是项目概况', async () => {
    const w = mountIt();
    await flushPromises();
    await w.find('[data-test="mm-pcol-m-m2"]').trigger('click');
    expect(col(w, 'progress').find('.mm-pcol__sub').text()).toBe('会议m2');
    await w.find('[data-test="mm-pcol-p-p2"]').trigger('click');
    expect(selIn(w, 'projects')).toBe('p:p2');
    expect(keysIn(w, 'meetings')).toEqual(['m:m3']);
    expect(selIn(w, 'meetings')).toBe('m:m3');
    expect(col(w, 'meetings').find('[data-test="mm-pcol-project-ctx"]').text()).toContain('负责人 陈立峰');
    await w.find('[data-test="mm-pcol-p-p1"]').trigger('click');
    expect(selIn(w, 'meetings')).toBe('m:m2');
    await w.find('[data-test="mm-pcol-p-p3"]').trigger('click');
    expect(keysIn(w, 'meetings')).toEqual([]);
    expect(w.find('[data-test="mm-pcol-meetings-empty"]').exists()).toBe(true);
    const prog = col(w, 'progress');
    expect(prog.find('.mm-pcol__sub').text()).toBe('华东扩产');
    expect(prog.text()).toContain('项目负责人');
    expect(prog.text()).toContain('吴刚');
    expect(prog.find('[data-test="mm-prog-tasks"]').exists()).toBe(false);
    expect(prog.find('[data-test="mm-prog-steps"]').exists()).toBe(false);
  });

  it('会议阶段条：已派发全走完；方案待确认停在「执行方案」；无需生成任务的后两步划掉；没有任务时说明为什么', async () => {
    const w = mountIt();
    await flushPromises();
    const steps = () => stepStates(w.find('[data-test="mm-prog-steps"]'));
    expect(steps()).toEqual(['done', 'done', 'done', 'done', 'done']);
    await w.find('[data-test="mm-pcol-m-m2"]').trigger('click');
    expect(steps()).toEqual(['done', 'done', 'done', 'cur', 'todo']);
    expect(w.find('[data-test="mm-prog-note"]').text()).toContain('等 林晓 确认执行方案');
    expect(w.find('[data-test="mm-prog-tasks"] .mm-pcol__none').text()).toBe('方案确认后才会派发任务');
    await w.find('[data-test="mm-pcol-p-p2"]').trigger('click');
    expect(steps()).toEqual(['done', 'done', 'done', 'skip', 'skip']);
    expect(w.find('[data-test="mm-prog-tasks"] .mm-pcol__none').text()).toBe('这场会不需要生成任务');
  });

  it('任务点开：自己的阶段条（逾期标红）、接收人 / 部门 / 截止；再点收起；打开任务去任务页', async () => {
    const w = mountIt();
    await flushPromises();
    expect(w.find('[data-test="mm-prog-tdet-t1"]').exists()).toBe(false);
    await w.find('[data-test="mm-prog-ttoggle-t1"]').trigger('click');
    expect(w.find('[data-test="mm-prog-ttoggle-t1"]').attributes('aria-expanded')).toBe('true');
    const det = w.find('[data-test="mm-prog-tdet-t1"]');
    // 待接收 / 未开始 / 进行中 / 验收中（2.16.0）/ 已完成
    expect(stepStates(det.find('[data-test="mm-prog-tsteps-t1"]'))).toEqual(['done', 'done', 'bad', 'todo', 'todo']);
    expect(det.text()).toContain('周婷（我）');
    expect(det.text()).toContain('采购部');
    expect(det.text()).toContain('逾期 3 天');
    await det.find('[data-test="mm-prog-topen-t1"]').trigger('click');
    expect(mmNav.value.link).toEqual({ kind: 'task', id: 't1' });
    await w.find('[data-test="mm-prog-ttoggle-t1"]').trigger('click');
    expect(w.find('[data-test="mm-prog-tdet-t1"]').exists()).toBe(false);
    await w.find('[data-test="mm-prog-ttoggle-t2"]').trigger('click');
    expect(stepStates(w.find('[data-test="mm-prog-tsteps-t2"]'))).toEqual(['done', 'done', 'done', 'done', 'done']);
    expect(w.find('[data-test="mm-prog-tdet-t2"]').text()).toContain('完成时间');
  });

  it('打开：会议栏「打开项目」、进展栏「打开会议」、双击项目 / 会议；「其他任务」没有打开会议按钮、有说明', async () => {
    const w = mountIt();
    await flushPromises();
    await w.find('[data-test="mm-prog-open"]').trigger('click');
    expect(mmNav.value.link).toEqual({ kind: 'meeting', id: 'm1' });
    await w.find('[data-test="mm-pcol-open-project"]').trigger('click');
    expect(mmNav.value.link).toEqual({ kind: 'project', id: 'p1' });
    await w.find('[data-test="mm-pcol-m-m2"]').trigger('dblclick');
    expect(mmNav.value.link).toEqual({ kind: 'meeting', id: 'm2' });
    await w.find('[data-test="mm-pcol-p-p2"]').trigger('dblclick');
    expect(mmNav.value.link).toEqual({ kind: 'project', id: 'p2' });
    await w.find('[data-test="mm-pcol-p-p1"]').trigger('click');
    await w.find('[data-test="mm-pcol-o-p1"]').trigger('click');
    expect(w.find('[data-test="mm-prog-open"]').exists()).toBe(false);
    expect(col(w, 'progress').text()).toContain('所属会议你不在参会人里');
  });

  it('键盘：栏内 ↓↑ Home End 换选中（会议栏跟着变），→ 去下一栏，← 回上一栏，Enter 打开', async () => {
    const w = mountIt();
    await flushPromises();
    const c1 = w.find('[data-test="mm-pcol-projects"] .mm-pcol__body');
    const c2 = w.find('[data-test="mm-pcol-meetings"] .mm-pcol__body');
    await c1.trigger('keydown', { key: 'ArrowDown' });
    expect(selIn(w, 'projects')).toBe('p:p2');
    expect(selIn(w, 'meetings')).toBe('m:m3');
    await c1.trigger('keydown', { key: 'Home' });
    expect(selIn(w, 'projects')).toBe('p:p1');
    await c1.trigger('keydown', { key: 'ArrowRight' });
    await flushPromises();
    expect(document.activeElement?.getAttribute('data-key')).toBe('m:m1');
    await c2.trigger('keydown', { key: 'End' });
    expect(selIn(w, 'meetings')).toBe('o:p1');
    await c2.trigger('keydown', { key: 'ArrowUp' });
    expect(selIn(w, 'meetings')).toBe('m:m2');
    await c2.trigger('keydown', { key: 'Enter' });
    expect(mmNav.value.link).toEqual({ kind: 'meeting', id: 'm2' });
    await c2.trigger('keydown', { key: 'ArrowLeft' });
    await flushPromises();
    expect(document.activeElement?.getAttribute('data-key')).toBe('p:p1');
    await c2.trigger('keydown', { key: 'ArrowRight' });
    await flushPromises();
    expect(document.activeElement?.getAttribute('data-test')).toBe('mm-prog-open');
  });

  it('数据刷新：保留选中的项目和会议；会议没了换成这个项目第一场；项目没了回到第一个项目（还是它上次选的会议）', async () => {
    const w = mountIt();
    await flushPromises();
    await w.find('[data-test="mm-pcol-m-m2"]').trigger('click');
    await w.setProps({ tree: tree() });
    await flushPromises();
    expect(selIn(w, 'projects')).toBe('p:p1');
    expect(selIn(w, 'meetings')).toBe('m:m2');
    let next = tree();
    next[0]!.meetings = next[0]!.meetings.filter((m) => m.id !== 'm2');
    await w.setProps({ tree: next });
    await flushPromises();
    expect(selIn(w, 'meetings')).toBe('m:m1');
    await w.find('[data-test="mm-pcol-p-p2"]').trigger('click');
    next = tree().filter((p) => p.id !== 'p2');
    await w.setProps({ tree: next });
    await flushPromises();
    expect(selIn(w, 'projects')).toBe('p:p1');
    expect(selIn(w, 'meetings')).toBe('m:m2'); // 回到 p1 时还是在 p1 上次选的那场（m2 又回来了）
  });

  it('没有项目：一行提示，不出三栏', async () => {
    const w = mountIt([]);
    await flushPromises();
    expect(w.text()).toContain('还没有参与的项目');
    expect(w.find('[data-test="mm-pcol-projects"]').exists()).toBe(false);
  });
});
