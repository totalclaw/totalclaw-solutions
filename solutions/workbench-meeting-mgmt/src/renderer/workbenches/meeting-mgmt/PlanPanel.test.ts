// @vitest-environment happy-dom
/**
 * 执行方案面板 · 对话改任务的回填（2026-12-05）：
 * AI 的改动填进草稿不保存、改过的行高亮；可以整步撤销（之后手动改过就不能了）；
 * 切走再回来（面板重建）草稿和撤销都还在；有草稿时已保存的方案被别人改了要提示；方案不能改了草稿作废；
 * 保存后草稿清掉。底部停靠栏只给能改方案的人。
 * 2.5.0：对话收进工作台右侧的会议助手 —— 面板登记为「方案」宿主（assistBus.plan），这里直接调宿主模拟助手的回填 / 撤销 / 整批生成建议 / 下发。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import type { MmPlanItem } from '../../../shared/meetingMgmt/types';

vi.mock('../../composables/useDialog', () => ({ useDialog: () => ({ confirm: vi.fn(async () => true), prompt: vi.fn(async () => '') }) }));

import PlanPanel from './PlanPanel.vue';
import { assistBus, resetAssistBus } from './assistBus';
import { clearPeopleCache, type MmMeetingDetail } from './meetingUi';
import { getPlanDraft, resetPlanDrafts } from './planDraft';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));
const PEOPLE = {
  depts: [{ id: 'd1', name: '研发部', leaderIds: ['u1'] }, { id: 'd2', name: '采购部', leaderIds: ['u2'] }],
  people: [{ id: 'u1', name: '林晓', deptId: 'd1' }, { id: 'u2', name: '周婷', deptId: 'd2' }],
};
const saved: MmPlanItem[] = [
  { id: 'pi_1', deptId: 'd1', title: '设备清单', standard: '清单', due: '2026-12-10' },
  { id: 'pi_2', deptId: 'd2', title: '采购预算', standard: '预算表', due: '2026-12-12' },
];
function detail(over: { items?: MmPlanItem[]; summary?: string; status?: string; isPlanOwner?: boolean; projects?: Array<{ id: string; name: string; status: string }> } = {}): MmMeetingDetail {
  return {
    ...(over.projects ? { projects: over.projects } : {}),
    meeting: {
      id: 'm1', status: over.status ?? 'plan_confirm', hostId: 'u1', decisions: [],
      plan: { items: (over.items ?? saved).map((x) => ({ ...x })), summary: over.summary ?? '概述', generatedAt: 1, ownerIds: ['u1'] },
    },
    projectName: '', projectStatus: 'active', names: {}, confirm: { done: 0, total: 0 }, tasks: [],
    my: { isHost: false, isSpeaker: false, isPlanOwner: over.isPlanOwner ?? true, myLabels: [] },
  } as unknown as MmMeetingDetail;
}

let invoke: ReturnType<typeof vi.fn>;
let wrappers: VueWrapper[] = [];
beforeEach(() => {
  invoke = vi.fn(async (action: string) => {
    if (action === 'people.list') return PEOPLE;
    if (action === 'meeting.plan.save') return { ok: true };
    throw new Error(`unexpected action ${action}`);
  });
  (window as any).electronAPI = { workbenches: { meetingMgmt: { invoke, onEvent: () => () => {} } } };
  resetPlanDrafts();
});
afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
  delete (window as any).electronAPI;
  clearPeopleCache();
  resetAssistBus();
});
async function mountIt(d = detail()) {
  const w = mount(PlanPanel, { props: { detail: d }, global: { plugins: [createPinia()], mocks: { $t } }, attachTo: document.body });
  wrappers.push(w);
  await flushPromises();
  return w;
}
/** 2.1.1：任务清单默认是只读表格；手动编辑时是表单（日期框是 DateInput，按年-月-日显示） */
const roTable = (w: VueWrapper) => w.find('[data-test="mm-plan-table"]');
const dues = (w: VueWrapper) => (roTable(w).exists()
  ? roTable(w).findAll('.mm-plan__due').map((x) => x.text())
  : w.findAll('input[data-test^="mm-plan-due-"]').map((x) => (x.element as HTMLInputElement).value));
const titles = (w: VueWrapper) => (roTable(w).exists()
  ? roTable(w).findAll('.mm-plan__title').map((x) => x.text())
  : w.findAll('tbody input.wide').filter((_, k) => k % 2 === 0).map((x) => (x.element as HTMLInputElement).value));
/** 点「手动编辑」进表单 */
async function manual(w: VueWrapper) {
  await w.find('[data-test="mm-plan-edit-toggle"]').trigger('click');
  await flushPromises();
}
/** 模拟会议助手改完回填（调「方案」宿主） */
async function aiApply(_w: VueWrapper, items: MmPlanItem[], changedIds: string[], summary = '概述') {
  assistBus.plan!.apply({ items, summary, changedIds });
  await flushPromises();
}
const canUndo = () => !!assistBus.plan?.canUndo();
async function aiUndo() {
  assistBus.plan!.undo();
  await flushPromises();
}

describe('执行方案 · 指定任务负责人', () => {
  const asHost = (d: MmMeetingDetail): MmMeetingDetail => ({ ...d, my: { ...d.my, isHost: true } });

  it('还没指定（待指定）：主持人看到「指定任务负责人」一栏，选人后发 meeting.plan.owner', async () => {
    invoke.mockImplementation(async (action: string) => {
      if (action === 'people.list') return PEOPLE;
      if (action === 'meeting.plan.owner') return { ok: true };
      throw new Error(`unexpected action ${action}`);
    });
    const d = asHost(detail({ status: 'pending_owner', isPlanOwner: false }));
    (d.meeting.plan as any).ownerIds = [];
    const w = await mountIt(d);
    const bar = w.find('[data-test="mm-plan-owner"]');
    expect(bar.exists()).toBe(true);
    expect(bar.text()).toContain('指定任务负责人（可多选）');
    await w.find('[data-test="mm-plan-owner-select"]').trigger('focus');
    await flushPromises();
    (document.body.querySelector('[data-test="mm-plan-owner-select-opt-u2"]') as HTMLElement).click();
    await flushPromises();
    await w.find('[data-test="mm-plan-owner-save"]').trigger('click');
    await flushPromises();
    expect(invoke).toHaveBeenCalledWith('meeting.plan.owner', { id: 'm1', ownerIds: ['u2'] });
  });

  it('指定以后（方案待确认）：没有「更换任务负责人」这一栏，主持人自己就是任务负责人时也没有；负责人看右上角标签', async () => {
    for (const isPlanOwner of [true, false]) {
      const w = await mountIt(asHost(detail({ status: 'plan_confirm', isPlanOwner })));
      expect(w.find('[data-test="mm-plan-owner"]').exists()).toBe(false);
      expect(w.find('[data-test="mm-plan-owner-select"]').exists()).toBe(false);
      expect(w.text()).not.toContain('更换任务负责人');
      expect(w.find('[data-test="mm-plan-owner-chip"]').text()).toBe('任务负责人：林晓');
    }
  });

  it('已下发：同样没有这一栏', async () => {
    const w = await mountIt(asHost(detail({ status: 'dispatched' })));
    expect(w.find('[data-test="mm-plan-owner"]').exists()).toBe(false);
  });
});

describe('执行方案 · 任务清单默认只读表格（2.1.1）', () => {
  it('任务负责人打开：一张只读表格（序号 / 执行事项 / 责任部门 / 下发给 / 完成时间 / 交付标准），没有输入框、加一项、删除；按部门标签筛；点「手动编辑」才是表单', async () => {
    const w = await mountIt();
    const t = roTable(w);
    expect(t.exists()).toBe(true);
    expect(t.findAll('thead th').map((x) => x.text())).toEqual(['#', '执行事项', '责任部门', '下发给', '开始 / 完成', '交付标准', '行动计划']);
    expect(w.findAll('[data-test="mm-plan"] tbody input').length).toBe(0);
    expect(w.findAll('[data-test="mm-plan"] tbody select').length).toBe(0);
    expect(w.find('[data-test="mm-plan-add"]').exists()).toBe(false);
    expect(w.find('.mm-plan__del').exists()).toBe(false);
    expect(w.find('[data-test^="mm-plan-add-"]').exists()).toBe(false);
    expect(titles(w)).toEqual(['设备清单', '采购预算']);
    expect(dues(w)).toEqual(['2026-12-10', '2026-12-12']);
    expect(w.find('[data-test="mm-plan-deptcell-1"]').text()).toBe('采购部');
    expect(w.find('[data-test="mm-plan-tocell-1"]').text()).toBe('周婷');
    expect(w.text()).not.toContain('可以改成任何人');
    // 按部门标签筛：只剩采购部那一行，序号还是 2
    await w.find('[data-test="mm-plan-dtab-d2"]').trigger('click');
    expect(roTable(w).findAll('tbody tr').map((r) => r.attributes('data-test'))).toEqual(['mm-plan-item-1']);
    await w.find('[data-test="mm-plan-dtab-all"]').trigger('click');
    // 保存 / 确认还在（对话在右侧会议助手，这里登记着「方案」宿主）
    expect(assistBus.plan?.meetingId).toBe('m1');
    expect(w.find('[data-test="mm-plan-confirm"]').exists()).toBe(true);
    // 手动编辑：表单出来（日期框、加一项、删除），再点「完成编辑」回到表格，改动留在草稿里
    await manual(w);
    expect(roTable(w).exists()).toBe(false);
    expect(w.find('[data-test="mm-plan-due-0"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-plan-add"]').exists()).toBe(true);
    await w.find('[data-test="mm-plan-due-0"]').setValue('2026-12-18');
    expect(w.find('[data-test="mm-plan-edit-toggle"]').text()).toBe('完成编辑');
    await manual(w);
    expect(dues(w)).toEqual(['2026-12-18', '2026-12-12']);
    // 2.6.2 开始日期：表格里没填写「下发当天开始」；编辑时填了显示「… 开始」
    expect(w.find('[data-test="mm-plan-start-ro-1"]').text()).toBe('下发当天开始');
    await manual(w);
    await w.find('[data-test="mm-plan-start-0"]').setValue('2026-12-11');
    await manual(w);
    expect(w.find('[data-test="mm-plan-start-ro-0"]').text()).toBe('2026-12-11 开始');
    expect(w.find('[data-test="mm-plan-unsaved"]').exists()).toBe(true);
  });

  it('只读的人（不是任务负责人 / 已下发）：同一张表，没有「手动编辑」', async () => {
    for (const d of [detail({ isPlanOwner: false }), detail({ status: 'dispatched' })]) {
      const w = await mountIt(d);
      expect(roTable(w).exists()).toBe(true);
      expect(w.find('[data-test="mm-plan-edit-toggle"]').exists()).toBe(false);
    }
  });
});

describe('执行方案 · 行动计划列（2.14.0）', () => {
  // 用户 2026-12-17：「默认在任务清单的最后一列增加行动计划」
  const withActs: MmPlanItem[] = [{ ...saved[0]!, actions: '1. 列出设备\n2. 标注通用件' }, saved[1]!];
  it('只读表格：最后一列是行动计划，一行一步照原样显示；没有的显示「-」', async () => {
    const w = await mountIt(detail({ items: withActs }));
    expect(roTable(w).findAll('thead th').at(-1)!.text()).toBe('行动计划');
    const cell0 = w.find('[data-test="mm-plan-actcell-0"]');
    expect(cell0.text()).toBe('1. 列出设备\n2. 标注通用件');
    expect(cell0.find('.mm-plan__acts').exists()).toBe(true);
    expect(w.find('[data-test="mm-plan-actcell-1"]').text()).toBe('-');
    // 每一行的最后一格就是它
    expect(roTable(w).findAll('tbody tr').map((r) => r.findAll('td').at(-1)!.attributes('data-test'))).toEqual(['mm-plan-actcell-0', 'mm-plan-actcell-1']);
  });
  it('手动编辑：在交付标准后面有行动计划输入框，改了算没保存的修改，保存带上', async () => {
    const w = await mountIt(detail({ items: withActs }));
    await manual(w);
    const heads = w.findAll('.mm-plan__dcard thead th').map((x) => x.text());
    expect(heads.slice(0, 6)).toEqual(['#', '执行事项', '下发给', '开始 / 完成', '交付标准', '行动计划']);
    const ta = w.find('[data-test="mm-plan-act-1"]');
    expect(ta.element.tagName).toBe('TEXTAREA');
    await ta.setValue('1. 询价\n2. 编预算');
    expect(w.find('[data-test="mm-plan-unsaved"]').exists()).toBe(true);
    await w.find('[data-test="mm-plan-save"]').trigger('click');
    await flushPromises();
    const sent = invoke.mock.calls.find((c) => c[0] === 'meeting.plan.save')![1];
    expect(sent.items.map((x: MmPlanItem) => x.actions)).toEqual(['1. 列出设备\n2. 标注通用件', '1. 询价\n2. 编预算']);
  });
  it('会议助手回填的行动计划显示在最后一列（不保存，等人看过再保存）', async () => {
    const w = await mountIt();
    await aiApply(w, saved.map((x) => ({ ...x, actions: `1. ${x.title}先摸底` })), ['pi_1', 'pi_2']);
    expect(w.find('[data-test="mm-plan-actcell-0"]').text()).toBe('1. 设备清单先摸底');
    expect(w.find('[data-test="mm-plan-actcell-1"]').text()).toBe('1. 采购预算先摸底');
    expect(w.find('[data-test="mm-plan-unsaved"]').exists()).toBe(true);
    expect(invoke.mock.calls.some((c) => c[0] === 'meeting.plan.save')).toBe(false);
  });
});

describe('执行方案 · 对话改任务回填', () => {
  it('底部停靠栏只给能改方案的人；只读的人看不到保存按钮', async () => {
    expect((await mountIt()).find('[data-test="mm-plan-dock"] [data-test="mm-plan-confirm"]').exists()).toBe(true);
    expect((await mountIt(detail({ isPlanOwner: false }))).find('[data-test="mm-plan-dock"]').exists()).toBe(false);
    expect((await mountIt(detail({ status: 'dispatched' }))).find('[data-test="mm-plan-dock"]').exists()).toBe(false);
  });

  it('AI 的改动填进草稿、不保存，改过的行高亮；撤销回到改之前（连同「没有没保存的修改」）', async () => {
    const w = await mountIt();
    expect(w.find('[data-test="mm-plan-save"]').exists()).toBe(false);
    await aiApply(w, [{ ...saved[0]!, due: '2026-12-17' }, saved[1]!], ['pi_1']);
    expect(dues(w)).toEqual(['2026-12-17', '2026-12-12']);
    expect(w.find('[data-test="mm-plan-item-0"]').classes()).toContain('flash');
    expect(w.find('[data-test="mm-plan-item-1"]').classes()).not.toContain('flash');
    expect(w.find('[data-test="mm-plan-unsaved"]').exists()).toBe(true);
    expect(invoke.mock.calls.some((c) => c[0] === 'meeting.plan.save')).toBe(false);
    expect(canUndo()).toBe(true);

    await aiUndo();
    expect(dues(w)).toEqual(['2026-12-10', '2026-12-12']);
    expect(w.find('[data-test="mm-plan-unsaved"]').exists()).toBe(false);
    expect(canUndo()).toBe(false);
    expect(getPlanDraft('m1')).toBeUndefined();
  });

  it('连改两次：一步一步往回撤；改完又手动动过清单就不能整步撤销', async () => {
    const w = await mountIt();
    await aiApply(w, [{ ...saved[0]!, due: '2026-12-17' }, saved[1]!], ['pi_1']);
    await aiApply(w, [{ ...saved[0]!, due: '2026-12-17' }], []);
    expect(dues(w)).toEqual(['2026-12-17']);
    await aiUndo();
    expect(dues(w)).toEqual(['2026-12-17', '2026-12-12']);
    expect(canUndo()).toBe(true);
    // 手动改了一格：清单已经不是 AI 改完的样子
    await manual(w);
    await w.find('[data-test="mm-plan-due-1"]').setValue('2026-12-20');
    await w.find('[data-test="mm-plan-due-1"]').trigger('change');
    expect(canUndo()).toBe(false);
    await aiUndo();
    expect(dues(w)).toEqual(['2026-12-17', '2026-12-20']);
  });

  it('切走再回来（面板重建）：没保存的草稿还在，还能撤销', async () => {
    const w = await mountIt();
    await aiApply(w, [{ ...saved[0]!, title: '设备清单（含备件）' }, saved[1]!], ['pi_1']);
    w.unmount();
    wrappers = [];
    const back = await mountIt();
    expect(titles(back)).toEqual(['设备清单（含备件）', '采购预算']);
    expect(back.find('[data-test="mm-plan-unsaved"]').exists()).toBe(true);
    expect(back.find('[data-test="mm-plan-stale"]').exists()).toBe(false);
    expect(canUndo()).toBe(true);
    await aiUndo();
    expect(titles(back)).toEqual(['设备清单', '采购预算']);
  });

  it('有没保存的草稿时，已保存的方案被别人改了：提示，草稿不被覆盖；选「看最新的」才换', async () => {
    const w = await mountIt();
    await aiApply(w, [{ ...saved[0]!, due: '2026-12-17' }, saved[1]!], ['pi_1']);
    // 内容一样的刷新（详情对象每次都是新的）不算被改
    await w.setProps({ detail: detail() });
    expect(w.find('[data-test="mm-plan-stale"]').exists()).toBe(false);
    await w.setProps({ detail: detail({ items: [saved[0]!, { ...saved[1]!, title: '别人改的' }] }) });
    expect(w.find('[data-test="mm-plan-stale"]').exists()).toBe(true);
    expect(dues(w)).toEqual(['2026-12-17', '2026-12-12']);
    expect(titles(w)).toEqual(['设备清单', '采购预算']);
    // 这时切走再回来：草稿还在，提示也还在
    w.unmount();
    wrappers = [];
    const back = await mountIt(detail({ items: [saved[0]!, { ...saved[1]!, title: '别人改的' }] }));
    expect(back.find('[data-test="mm-plan-stale"]').exists()).toBe(true);
    await back.find('[data-test="mm-plan-stale-reset"]').trigger('click');
    expect(titles(back)).toEqual(['设备清单', '别人改的']);
    expect(dues(back)).toEqual(['2026-12-10', '2026-12-12']);
    expect(back.find('[data-test="mm-plan-stale"]').exists()).toBe(false);
    expect(getPlanDraft('m1')).toBeUndefined();
  });

  it('方案不能改了（别人已确认下发）：没保存的草稿作废，显示已保存的那份', async () => {
    const w = await mountIt();
    await aiApply(w, [{ ...saved[0]!, title: '我没保存的标题' }, saved[1]!], ['pi_1']);
    await w.setProps({ detail: detail({ status: 'dispatched', items: [{ ...saved[0]!, title: '对方确认的标题' }, saved[1]!] }) });
    expect(w.find('[data-test="mm-plan-dock"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-plan-item-0"]').text()).toContain('对方确认的标题');
    expect(w.text()).not.toContain('我没保存的标题');
    expect(getPlanDraft('m1')).toBeUndefined();
  });

  it('保存：发的是草稿；保存后草稿清掉、不能再撤销到保存之前；自己这次保存引起的刷新不算「别人改了」', async () => {
    const w = await mountIt();
    const next = [{ ...saved[0]!, due: '2026-12-17' }, saved[1]!];
    await aiApply(w, next, ['pi_1']);
    await w.find('[data-test="mm-plan-save"]').trigger('click');
    await flushPromises();
    expect(invoke.mock.calls.find((c) => c[0] === 'meeting.plan.save')![1]).toMatchObject({ id: 'm1', items: next, summary: '概述' });
    expect(w.emitted('changed')).toHaveLength(1);
    expect(getPlanDraft('m1')).toBeUndefined();
    expect(canUndo()).toBe(false);
    // 刷新回来之前又手动改了一格，然后自己那次保存的结果到了
    await manual(w);
    await w.find('[data-test="mm-plan-due-1"]').setValue('2026-12-20');
    await w.find('[data-test="mm-plan-due-1"]').trigger('change');
    await w.setProps({ detail: detail({ items: next }) });
    expect(w.find('[data-test="mm-plan-stale"]').exists()).toBe(false);
    expect(dues(w)).toEqual(['2026-12-17', '2026-12-20']);
  });

  describe('排版（2.5.0：不再左右排，对话在右侧会议助手）', () => {
    // happy-dom 不排版、也没有 ResizeObserver：宽度用 clientWidth 顶，尺寸变化由测试自己触发
    let width = 0;
    let fire: () => void = () => {};
    beforeEach(() => {
      width = 1100;
      (globalThis as any).ResizeObserver = class { constructor(cb: () => void) { fire = cb; } observe(): void {} disconnect(): void {} };
      Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => width });
    });
    afterEach(() => {
      delete (globalThis as any).ResizeObserver;
      delete (HTMLElement.prototype as any).clientWidth;
    });

    it('没有左栏和内嵌对话；保存 / 确认在清单底部；任务负责人登记为「方案」宿主，只读的人不登记、卸载撤掉', async () => {
      const w = await mountIt();
      expect(w.find('[data-test="mm-plan-side"]').exists()).toBe(false);
      expect(w.find('[data-test="mm-plan-chat"]').exists()).toBe(false);
      expect(w.find('.mm-plan__work').classes()).not.toContain('split');
      expect(w.find('.mm-plan__main [data-test="mm-plan-dock"] [data-test="mm-plan-confirm"]').exists()).toBe(true);
      expect(assistBus.plan?.meetingId).toBe('m1');
      expect(assistBus.plan?.draft()).toEqual({ items: saved, summary: '概述' });
      w.unmount();
      wrappers = [];
      expect(assistBus.plan).toBe(null);
      await mountIt(detail({ isPlanOwner: false }));
      expect(assistBus.plan).toBe(null);
      await mountIt(detail({ status: 'dispatched' }));
      expect(assistBus.plan).toBe(null);
    });

    it('清单栏不够放整张表：每项任务排成两行（compact）；只读的人不排', async () => {
      const w = await mountIt();
      expect(w.find('.mm-plan__main').classes()).not.toContain('compact');
      width = 800;
      fire();
      await flushPromises();
      expect(w.find('.mm-plan__main').classes()).toContain('compact');
      const ro = await mountIt(detail({ isPlanOwner: false }));
      fire();
      await flushPromises();
      expect(ro.find('.mm-plan__main').classes()).not.toContain('compact');
    });
  });

  it('会议助手「确认并下发」：有没填完的不下发（说明原因）；有没保存的先保存再确认；不再弹确认框（助手的确认卡就是确认）', async () => {
    const w = await mountIt();
    await aiApply(w, [{ ...saved[0]!, title: '' }, saved[1]!], ['pi_1']);
    expect(assistBus.plan!.problemText()).toContain('没填完');
    await expect(assistBus.plan!.dispatch()).rejects.toThrow('没填完');
    expect(invoke.mock.calls.some((c) => c[0] === 'meeting.plan.confirm')).toBe(false);
    invoke.mockImplementation(async (action: string) => {
      if (action === 'people.list') return PEOPLE;
      if (action === 'meeting.plan.save' || action === 'meeting.plan.confirm') return { ok: true };
      throw new Error(`unexpected action ${action}`);
    });
    await aiApply(w, [{ ...saved[0]!, due: '2026-12-17' }, saved[1]!], ['pi_1']);
    expect(assistBus.plan!.problemText()).toBe('');
    await expect(assistBus.plan!.dispatch()).resolves.toBe(true);
    const names = invoke.mock.calls.map((c) => c[0]).filter((a) => a !== 'people.list');
    expect(names).toEqual(['meeting.plan.save', 'meeting.plan.confirm']);
    expect(invoke.mock.calls.find((c) => c[0] === 'meeting.plan.save')![1].items[0].due).toBe('2026-12-17');
    expect(w.emitted('changed')).toBeTruthy();
  });

  it('概述改了：概述闪一下；正看着某个部门而改动在别的部门：切回「全部」', async () => {
    const w = await mountIt();
    await w.find('[data-test="mm-plan-dtab-d1"]').trigger('click');
    expect(w.findAll('tbody tr')).toHaveLength(1);
    await aiApply(w, [saved[0]!, { ...saved[1]!, due: '2026-12-19' }], ['pi_2'], '新的概述');
    expect(w.findAll('tbody tr')).toHaveLength(2);
    expect(w.find('[data-test="mm-plan-summary"]').classes()).toContain('flash');
    expect(w.find('[data-test="mm-plan-summary"]').text()).toContain('新的概述');
  });
});

describe('执行方案 · 任务支持建议（2.1.0 需求 1）', () => {
  const body = () => document.body.querySelector('[data-test="mm-psup"]');
  const click = async (sel: string) => { (document.body.querySelector(sel) as HTMLElement).click(); await flushPromises(); };

  it('会议助手整批生成的结果按 id 填进草稿（不保存）、填进去的行闪一下；保存时随条目提交', async () => {
    invoke.mockImplementation(async (action: string, p: any) => {
      if (action === 'people.list') return PEOPLE;
      if (action === 'meeting.plan.save') return { ok: true };
      if (action === 'meeting.plan.support') { expect(p.ids).toEqual(['pi_1', 'pi_2']); return { supports: { pi_1: '**任务理解**\n要做清单', gone: 'x' }, missing: ['pi_2'] }; }
      throw new Error(`unexpected action ${action}`);
    });
    const w = await mountIt();
    await expect(assistBus.plan!.runSupport()).resolves.toEqual({ done: 1, missing: 1 });
    await flushPromises();
    expect(w.find('[data-test="mm-plan-ai-0"]').classes()).toContain('on');
    expect(w.find('[data-test="mm-plan-ai-1"]').classes()).not.toContain('on');
    expect(w.find('[data-test="mm-plan-item-0"]').classes()).toContain('flash');
    expect(w.find('[data-test="mm-plan-unsaved"]').exists()).toBe(true);
    expect(invoke.mock.calls.some((c) => c[0] === 'meeting.plan.save')).toBe(false);
    await w.find('[data-test="mm-plan-save"]').trigger('click');
    await flushPromises();
    const sent = invoke.mock.calls.find((c) => c[0] === 'meeting.plan.save')![1];
    expect(sent.items[0].support).toBe('**任务理解**\n要做清单');
    expect(sent.items[1].support).toBeUndefined();
  });

  it('条目上只放一个小标签；点开是侧滑面板：看、编辑后写回草稿、清空；保存带上改后的建议', async () => {
    const w = await mountIt(detail({ items: [{ ...saved[0]!, support: '原来的建议' }, saved[1]!] }));
    // 建议不在条目里铺开
    expect(w.find('[data-test="mm-plan-item-0"]').text()).not.toContain('原来的建议');
    await w.find('[data-test="mm-plan-ai-0"]').trigger('click');
    expect(body()?.querySelector('[data-test="mm-psup-view"]')?.textContent).toContain('原来的建议');
    await click('[data-test="mm-psup-edit"]');
    const ta = document.body.querySelector('[data-test="mm-psup-input"]') as HTMLTextAreaElement;
    ta.value = '改过的建议';
    ta.dispatchEvent(new Event('input'));
    await click('[data-test="mm-psup-done"]');
    expect(body()?.querySelector('[data-test="mm-psup-view"]')?.textContent).toContain('改过的建议');
    expect(w.find('[data-test="mm-plan-unsaved"]').exists()).toBe(true);
    await click('[data-test="mm-psup-close"]');
    expect(body()).toBeNull();
    // 第二项：清空（没有建议时没有清空按钮）
    await w.find('[data-test="mm-plan-ai-1"]').trigger('click');
    expect(body()?.querySelector('[data-test="mm-psup-empty"]')).toBeTruthy();
    expect(body()?.querySelector('[data-test="mm-psup-clear"]')).toBeNull();
    await click('[data-test="mm-psup-close"]');
    await w.find('[data-test="mm-plan-ai-0"]').trigger('click');
    await click('[data-test="mm-psup-clear"]');
    expect(body()?.querySelector('[data-test="mm-psup-empty"]')).toBeTruthy();
    await click('[data-test="mm-psup-close"]');
    await w.find('[data-test="mm-plan-save"]').trigger('click');
    await flushPromises();
    expect(invoke.mock.calls.find((c) => c[0] === 'meeting.plan.save')![1].items[0].support).toBeUndefined();
  });

  it('单项重新生成：带当前草稿和这一项的 id，结果填回这一项；没生成出来在面板里说', async () => {
    invoke.mockImplementation(async (action: string, p: any) => {
      if (action === 'people.list') return PEOPLE;
      if (action === 'meeting.plan.support') return p.ids[0] === 'pi_2' ? { supports: { pi_2: '新建议' }, missing: [] } : { supports: {}, missing: p.ids };
      throw new Error(`unexpected action ${action}`);
    });
    const w = await mountIt();
    await w.find('[data-test="mm-plan-ai-1"]').trigger('click');
    await click('[data-test="mm-psup-regen"]');
    const call = invoke.mock.calls.find((c) => c[0] === 'meeting.plan.support')!;
    expect(call[1]).toMatchObject({ id: 'm1', ids: ['pi_2'] });
    expect(call[1].items.map((x: MmPlanItem) => x.id)).toEqual(['pi_1', 'pi_2']);
    expect(body()?.querySelector('[data-test="mm-psup-view"]')?.textContent).toContain('新建议');
    expect(w.find('[data-test="mm-plan-ai-1"]').classes()).toContain('on');
    await click('[data-test="mm-psup-close"]');
    await w.find('[data-test="mm-plan-ai-0"]').trigger('click');
    await click('[data-test="mm-psup-regen"]');
    expect(body()?.querySelector('[data-test="mm-psup-error"]')?.textContent).toContain('这一项没有生成出来');
  });

  it('只读（已下发 / 不是任务负责人）：有建议的才有标签，点开只能看不能改', async () => {
    for (const d of [detail({ status: 'dispatched', items: [{ ...saved[0]!, support: '下发时带的建议' }, saved[1]!] }), detail({ isPlanOwner: false, items: [{ ...saved[0]!, support: '下发时带的建议' }, saved[1]!] })]) {
      const w = await mountIt(d);
      expect(w.find('[data-test="mm-plan-ai-1"]').exists()).toBe(false);
      await w.find('[data-test="mm-plan-ai-0"]').trigger('click');
      expect(body()?.querySelector('[data-test="mm-psup-view"]')?.textContent).toContain('下发时带的建议');
      expect(body()?.querySelector('[data-test="mm-psup-edit"]')).toBeNull();
      expect(body()?.querySelector('[data-test="mm-psup-regen"]')).toBeNull();
      expect(body()?.querySelector('[data-test="mm-psup-clear"]')).toBeNull();
      await click('[data-test="mm-psup-close"]');
    }
  });
});

describe('执行方案 · 每项归哪个项目（2.1.0 需求 2）', () => {
  const P1 = { id: 'p1', name: 'A2 量产导入', status: 'active' };
  const P2 = { id: 'p2', name: '数字化工厂', status: 'active' };
  const opts = (w: VueWrapper, i: number) => w.find(`[data-test="mm-plan-proj-${i}"]`).findAll('option').filter((o) => !(o.element as HTMLOptionElement).disabled).map((o) => o.text());
  const val = (w: VueWrapper, i: number) => (w.find(`[data-test="mm-plan-proj-${i}"]`).element as HTMLSelectElement).value;

  it('会议没关联项目：不显示这一栏，保存时条目不带 projectId', async () => {
    const w = await mountIt(detail({ projects: [] }));
    expect(w.find('[data-test="mm-plan-proj-0"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-plan-projtxt-0"]').exists()).toBe(false);
    await manual(w);
    expect(w.find('[data-test="mm-plan-proj-0"]').exists()).toBe(false);
    await w.find('[data-test="mm-plan-due-0"]').setValue('2026-12-20');
    await w.find('[data-test="mm-plan-due-0"]').trigger('change');
    await w.find('[data-test="mm-plan-save"]').trigger('click');
    await flushPromises();
    expect(invoke.mock.calls.find((c) => c[0] === 'meeting.plan.save')![1].items[0]).not.toHaveProperty('projectId');
  });

  it('关联一个项目：默认就是它，可以改成不挂项目；保存带 projectId', async () => {
    const w = await mountIt(detail({ projects: [P1] }));
    await manual(w);
    expect(opts(w, 0)).toEqual(['A2 量产导入', '不挂项目']);
    expect(val(w, 0)).toBe('p1');
    await w.find('[data-test="mm-plan-proj-1"]').setValue('');
    await w.find('[data-test="mm-plan-save"]').trigger('click');
    await flushPromises();
    const sent = invoke.mock.calls.find((c) => c[0] === 'meeting.plan.save')![1];
    expect(sent.items[0]).not.toHaveProperty('projectId');
    expect(sent.items[1].projectId).toBe('');
  });

  it('关联多个项目：默认是 AI 建议的那个（没建议就是第一个）；改了保存带上', async () => {
    const w = await mountIt(detail({ projects: [P1, P2], items: [saved[0]!, { ...saved[1]!, projectId: 'p2' }] }));
    await manual(w);
    expect(opts(w, 0)).toEqual(['A2 量产导入', '数字化工厂', '不挂项目']);
    expect(val(w, 0)).toBe('p1');
    expect(val(w, 1)).toBe('p2');
    await w.find('[data-test="mm-plan-proj-0"]').setValue('p2');
    expect(w.find('[data-test="mm-plan-unsaved"]').exists()).toBe(true);
    await w.find('[data-test="mm-plan-save"]').trigger('click');
    await flushPromises();
    expect(invoke.mock.calls.find((c) => c[0] === 'meeting.plan.save')![1].items.map((x: MmPlanItem) => x.projectId)).toEqual(['p2', 'p2']);
  });

  it('选过的项目已不在会议关联的项目里：标出来，不让保存', async () => {
    const w = await mountIt(detail({ projects: [P1], items: [{ ...saved[0]!, projectId: 'p_gone' }, saved[1]!] }));
    await manual(w);
    await w.find('[data-test="mm-plan-due-1"]').setValue('2026-12-20');
    await w.find('[data-test="mm-plan-due-1"]').trigger('change');
    await w.find('[data-test="mm-plan-save"]').trigger('click');
    await flushPromises();
    expect(invoke.mock.calls.some((c) => c[0] === 'meeting.plan.save')).toBe(false);
    expect(w.find('.mm-plan__problems').text()).toContain('第 1 项选的项目已不在这场会议关联的项目里');
  });

  it('只读：项目显示成文字（不挂项目 / 项目名），没有下拉', async () => {
    const w = await mountIt(detail({ status: 'dispatched', projects: [P1, P2], items: [{ ...saved[0]!, projectId: '' }, { ...saved[1]!, projectId: 'p2' }] }));
    expect(w.find('[data-test="mm-plan-proj-0"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-plan-projtxt-0"]').text()).toBe('不挂项目');
    expect(w.find('[data-test="mm-plan-projtxt-1"]').text()).toBe('数字化工厂');
  });
});
