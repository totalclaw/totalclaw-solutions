// @vitest-environment happy-dom
/**
 * 会议工作台接入统一权限（wb-meeting）：受控按钮都经 orgGate 走 App 的 gateInOrg。
 * 这里把 gateInOrg 换成可控的替身（与真实签名一致：组织里「需确认」= 统一确认卡已确认、不再弹工作台自己的框；
 * 「允许」= 照常弹自己的框；「拒绝」= 都不弹），核对参数和按钮行为。gateInOrg 自身的判定见 App 的 gate.ownConfirm.test.ts。
 */
import { afterEach, describe, expect, it, vi } from 'vitest';

type Decision = 'allow' | 'confirm' | 'deny';
const h = vi.hoisted(() => ({
  decision: 'allow' as 'allow' | 'confirm' | 'deny',
  gateInOrg: vi.fn(),
  dialogConfirm: vi.fn(async (_o?: unknown) => true),
}));
vi.mock('../../org/personal/gate', () => ({ gateInOrg: h.gateInOrg }));
vi.mock('../../composables/useDialog', () => ({ useDialog: () => ({ confirm: h.dialogConfirm, prompt: vi.fn(async () => '') }) }));

import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { gateDelete, gateExportAudio, gateShareLink, gateSignOff, mmObject } from './orgGate';
import MeetingsTab from './MeetingsTab.vue';
import { mmBoot, resetMmSession } from './shared';

h.gateInOrg.mockImplementation(async (_wb: string, _action: string, _title: string, extra: { ownConfirm?: () => Promise<boolean> } = {}) => {
  const d: Decision = h.decision;
  if (d === 'deny') return false;
  if (d === 'confirm') return true;
  return extra.ownConfirm ? extra.ownConfirm() : true;
});

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));
let wrappers: VueWrapper[] = [];
afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
  resetMmSession();
  h.gateInOrg.mockClear();
  h.dialogConfirm.mockReset();
  h.dialogConfirm.mockImplementation(async () => true);
  h.decision = 'allow';
});

describe('orgGate：判定参数', () => {
  it('工作台 id 一律 wb-meeting；导出带敏感字段；签核按本人（viaAgent: false）；自己的确认框原样交过去', async () => {
    const own = async () => true;
    await gateExportAudio('导出会议录音');
    await gateDelete('删除会议', own);
    await gateShareLink('生成链接');
    await gateSignOff('纪要审核通过（定稿）', own);
    const calls = h.gateInOrg.mock.calls;
    expect(calls.map((c) => [c[0], c[1]])).toEqual([['wb-meeting', 'export'], ['wb-meeting', 'delete'], ['wb-meeting', 'share'], ['wb-meeting', 'approve']]);
    expect(calls[0][3]).toMatchObject({ sensitiveFields: ['会议录音'] });
    expect(calls[1][3].ownConfirm).toBe(own);
    expect(calls[3][3]).toMatchObject({ viaAgent: false });
    expect(calls[3][3].ownConfirm).toBe(own);
    // 只有签核按本人；导出 / 删除 / 分享走默认（工作台以触发人身份运行）
    for (const c of calls.slice(0, 3)) expect(c[3].viaAgent).toBeUndefined();
  });

  it('2.14.0：带上动作作用的对象（职责分离按「同一对象」判断）；没给对象就不带', async () => {
    await gateSignOff('任务进展审核：通过', undefined, mmObject('task', 't1'));
    await gateDelete('删除会议', undefined, mmObject('meeting', 'm1'));
    await gateExportAudio('导出会议录音', mmObject('meeting', 'm1'));
    await gateShareLink('生成链接', mmObject('person', 'p1'));
    await gateSignOff('项目结项审核通过并归档', undefined, mmObject('project', ''));
    const calls = h.gateInOrg.mock.calls;
    expect(calls.map((c) => c[3].objectId)).toEqual(['task:t1', 'meeting:m1', 'meeting:m1', 'person:p1', undefined]);
  });
});

describe('删除会议（组织成员）', () => {
  function setup() {
    mmBoot.value = {
      me: { person: { id: 'u1', name: '李娜', deptId: 'd1' }, isAdmin: true, canCreateProject: true },
      org: { source: 'demo', deptCount: 1, peopleCount: 2 },
      settings: { adminIds: ['u1'], projectCreatorIds: [], confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7, wecom: { corpId: '', agentId: '', hasSecret: false } },
      wecomConnected: true, mobile: { running: false }, badges: { home: 0, meetings: 1, tasks: 0 },
    } as never;
    const cards = [{ id: 'm1', title: '数字化工厂周例会', projectName: '数字化工厂一期', time: 0, status: 'dispatched', needsMe: true, canDelete: true, taskCount: 2 }];
    const calls: string[] = [];
    const invoke = vi.fn(async (action: string, p: { id?: string }) => {
      calls.push(action);
      if (action === 'meeting.list') return cards;
      if (action === 'meeting.get') return null;
      if (action === 'meeting.delete') return { ok: true, id: p.id, deletedTasks: 2 };
      if (action === 'mobile.status') return { running: false };
      if (action === 'boot') return mmBoot.value;
      return null;
    });
    (window as unknown as { electronAPI: unknown }).electronAPI = { workbenches: { meetingMgmt: { invoke, onEvent: () => () => {} } } };
    const w = mount(MeetingsTab, { global: { plugins: [createPinia()], mocks: { $t } } });
    wrappers.push(w);
    return { w, calls };
  }
  const clickDelete = async (w: VueWrapper) => { await w.find('[data-test="mm-meeting-delete-m1"]').trigger('click'); await flushPromises(); };

  it('判定拒绝：不弹工作台自己的确认框、不删', async () => {
    const { w, calls } = setup();
    await flushPromises();
    h.decision = 'deny';
    await clickDelete(w);
    expect(h.gateInOrg).toHaveBeenCalledWith('wb-meeting', 'delete', '删除会议', expect.anything());
    expect(h.dialogConfirm).not.toHaveBeenCalled();
    expect(calls).not.toContain('meeting.delete');
  });

  it('需确认（统一确认卡已确认）：不再弹工作台自己的确认框，直接删', async () => {
    const { w, calls } = setup();
    await flushPromises();
    h.decision = 'confirm';
    await clickDelete(w);
    expect(h.dialogConfirm).not.toHaveBeenCalled();
    expect(calls).toContain('meeting.delete');
  });

  it('直接允许：照常弹工作台自己的确认框，取消就不删', async () => {
    const { w, calls } = setup();
    await flushPromises();
    h.dialogConfirm.mockResolvedValueOnce(false);
    await clickDelete(w);
    expect(h.dialogConfirm).toHaveBeenCalledTimes(1);
    expect(calls).not.toContain('meeting.delete');
  });
});
