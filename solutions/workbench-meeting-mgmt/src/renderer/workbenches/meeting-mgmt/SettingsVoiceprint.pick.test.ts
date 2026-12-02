// @vitest-environment happy-dom
/**
 * 2.0.12 声纹库「勾选要通知的人」：勾选跨分页 / 筛选保留、表头全选当前筛选结果、按钮写明人数、
 * 推送 / 复制对所选的人生效（含已采集的人 → 确认框说明重新采集）、没勾时保持原行为；以及系统通知点进来的 ?mmOpen 参数。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { MM_DEFAULT_SETTINGS } from '../../../shared/meetingMgmt/types';

const dlg = vi.hoisted(() => ({ messages: [] as string[] }));
vi.mock('../../composables/useDialog', () => ({
  useDialog: () => ({ confirm: vi.fn(async (o: { message: string }) => { dlg.messages.push(o.message); return true; }), prompt: vi.fn(async () => '') }),
}));

import SettingsVoiceprint from './SettingsVoiceprint.vue';
import { mmBoot, parseOpenParam } from './shared';
import { selectAllState, toggleAllSelected, voiceprintTargets } from './pagesLogic';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));

/** 12 人：u1..u10 未采集，c1、c2 已采集，l1 已离职（已采集） */
const ROWS: Array<{ person: { id: string; name: string; deptId: string }; deptName: string; status: string; enrolledAt?: number; consentAt?: number; left?: boolean }> = [
  ...Array.from({ length: 10 }, (_, i) => ({ person: { id: `u${i + 1}`, name: `员工${i + 1}`, deptId: 'd1' }, deptName: '研发部', status: 'missing' })),
  { person: { id: 'c1', name: '赵磊', deptId: 'd1' }, deptName: '研发部', status: 'collected', enrolledAt: 2, consentAt: 2 },
  { person: { id: 'c2', name: '钱程', deptId: 'd2' }, deptName: '采购部', status: 'collected', enrolledAt: 1, consentAt: 1 },
  { person: { id: 'l1', name: '孙离', deptId: 'd2' }, deptName: '采购部', status: 'collected', enrolledAt: 0, consentAt: 0, left: true },
];

let calls: Array<[string, any]> = [];
let clipboard = '';
let wrappers: VueWrapper[] = [];

function install(pushChannel: 'app' | 'webhook' = 'app') {
  calls = [];
  const invoke = vi.fn(async (action: string, payload: any) => {
    calls.push([action, payload]);
    if (action === 'voiceprint.list') return ROWS;
    if (action === 'voiceprint.link') return { url: 'http://lan/v?t=me', links: ROWS.filter((r) => !r.left).map((r) => ({ personId: r.person.id, url: `http://lan/v?t=${r.person.id}` })) };
    if (action === 'voiceprint.send') return { sent: payload?.personIds?.length ?? 10, failed: [], ...(pushChannel === 'webhook' ? { group: true } : {}) };
    throw new Error(`unexpected ${action}`);
  });
  (window as any).electronAPI = {
    workbenches: { meetingMgmt: { invoke, onEvent: () => () => {} } },
    writeClipboardText: async (t: string) => { clipboard = t; return { ok: true }; },
  };
  mmBoot.value = {
    me: { person: { id: 'u9', name: '林晓', deptId: 'd0' }, isAdmin: true, canCreateProject: true },
    org: { source: 'demo', deptCount: 2, peopleCount: 13 },
    settings: { ...MM_DEFAULT_SETTINGS, adminIds: ['u9'] },
    wecomConnected: pushChannel === 'app', pushChannel,
    mobile: { running: true },
    badges: { home: 0, meetings: 0, tasks: 0 },
  } as any;
}
function mountIt() {
  const w = mount(SettingsVoiceprint, { props: { people: [], depts: [] }, attachTo: document.body, global: { plugins: [createPinia()], mocks: { $t }, stubs: { teleport: true } } });
  wrappers.push(w);
  return w;
}
const sent = (a: string) => calls.filter((c) => c[0] === a).map((c) => c[1]);

beforeEach(() => { dlg.messages = []; clipboard = ''; });
afterEach(() => { for (const w of wrappers) w.unmount(); wrappers = []; });

describe('勾选逻辑（纯函数）', () => {
  it('表头状态与切换：只动当前筛选结果，别的筛选里勾过的人保留', () => {
    const sel = new Set(['c1']);
    expect(selectAllState(sel, ['u1', 'u2'])).toBe('none');
    const a = toggleAllSelected(sel, ['u1', 'u2']);
    expect([...a].sort()).toEqual(['c1', 'u1', 'u2']);
    expect(selectAllState(a, ['u1', 'u2'])).toBe('all');
    expect(selectAllState(new Set(['u1']), ['u1', 'u2'])).toBe('some');
    expect([...toggleAllSelected(a, ['u1', 'u2'])]).toEqual(['c1']);
    expect(selectAllState(new Set(), [])).toBe('none');
  });

  it('发送对象：勾了人 = 勾的在职的人（数已采集的）；没勾 = 未采集的；复制时都采集了退到全部', () => {
    const rows = ROWS as any[];
    expect(voiceprintTargets(rows, new Set(['u1', 'c1', 'l1']))).toMatchObject({ mode: 'picked', collected: 1 });
    expect(voiceprintTargets(rows, new Set(['u1', 'c1', 'l1'])).rows.map((r: any) => r.person.id)).toEqual(['u1', 'c1']);
    expect(voiceprintTargets(rows, new Set()).rows).toHaveLength(10);
    const all = rows.map((r) => ({ ...r, status: 'collected' }));
    expect(voiceprintTargets(all, new Set(), { fallbackAll: true })).toMatchObject({ mode: 'all', collected: 12 });
    expect(voiceprintTargets(all, new Set())).toMatchObject({ mode: 'missing', rows: [] });
  });

  it('?mmOpen 参数：只认已知对象类型和安全 id', () => {
    expect(parseOpenParam('meeting:mt_a2_weekly')).toEqual({ kind: 'meeting', id: 'mt_a2_weekly' });
    expect(parseOpenParam(['task:t-1'])).toEqual({ kind: 'task', id: 't-1' });
    expect(parseOpenParam('meeting:../../x')).toBeNull();
    expect(parseOpenParam('evil:1')).toBeNull();
    expect(parseOpenParam(undefined)).toBeNull();
  });
});

describe('声纹库界面', () => {
  it('没勾：按钮写明未采集人数，推送不带名单（发给全部未采集），复制未采集的人', async () => {
    install();
    const w = mountIt();
    await flushPromises();
    expect(w.find('[data-test="mm-vp-send"]').text()).toBe('推送到企微（未采集 10 人）');
    expect(w.find('[data-test="mm-vp-copy"]').text()).toBe('复制采集链接（未采集 10 人）');
    expect(w.find('[data-test="mm-vp-picked"]').exists()).toBe(false);
    await w.find('[data-test="mm-vp-send"]').trigger('click');
    await flushPromises();
    expect(sent('voiceprint.send')).toHaveLength(1);
    expect(sent('voiceprint.send')[0]?.personIds).toBeUndefined();
    expect(dlg.messages[0]).toBe('给还没采集的人逐个推送声纹采集卡片（已采集的不打扰）？');
    await w.find('[data-test="mm-vp-copy"]').trigger('click');
    await flushPromises();
    expect(clipboard.split('\n')).toHaveLength(10);
  });

  it('勾 2 人（跨分页、含 1 位已采集）：按钮写所选人数，确认框说明重新采集，推送只带这 2 人；换筛选后选择还在', async () => {
    install();
    const w = mountIt();
    await flushPromises();
    // 第一页（未采集在前）勾 u1；翻到第 2 页勾已采集的 c1
    await w.find('[data-test="mm-vp-pick-u1"]').setValue(true);
    const next = w.findAll('.mm-pager button').at(-1)!;
    await next.trigger('click');
    await w.find('[data-test="mm-vp-pick-c1"]').setValue(true);
    expect(w.find('[data-test="mm-vp-picked"]').text()).toContain('已选 2 人（其中 1 人已采集，会收到重新采集邀请）');
    expect(w.find('[data-test="mm-vp-send"]').text()).toBe('推送给所选 2 人');
    expect(w.find('[data-test="mm-vp-copy"]').text()).toBe('复制所选 2 人的链接');
    // 离职的人不能勾
    expect(w.find('[data-test="mm-vp-pick-l1"]').attributes('disabled')).toBeDefined();
    // 切到「已采集」筛选：选择保留
    await w.find('[data-test="mm-vp-filter-collected"]').trigger('click');
    expect(w.find('[data-test="mm-vp-send"]').text()).toBe('推送给所选 2 人');
    await w.find('[data-test="mm-vp-send"]').trigger('click');
    await flushPromises();
    expect(dlg.messages[0]).toBe('给所选的 2 人逐个推送声纹采集卡片？其中 1 人已采集过声纹，会收到重新采集邀请。');
    expect(sent('voiceprint.send')).toEqual([{ personIds: ['u1', 'c1'] }]);
    expect(w.find('[data-test="mm-vp-send-result"]').text()).toContain('已推送 2 人');
    await w.find('[data-test="mm-vp-copy"]').trigger('click');
    await flushPromises();
    expect(clipboard).toBe('员工1 · 研发部：http://lan/v?t=u1\n赵磊 · 研发部：http://lan/v?t=c1');
    await w.find('[data-test="mm-vp-pick-clear"]').trigger('click');
    expect(w.find('[data-test="mm-vp-send"]').text()).toBe('推送到企微（未采集 10 人）');
  });

  it('表头全选 = 当前筛选结果全部（跨分页、不含离职）；再点取消；搜索后全选只加搜到的人', async () => {
    install();
    const w = mountIt();
    await flushPromises();
    await w.find('[data-test="mm-vp-filter-missing"]').trigger('click');
    await w.find('[data-test="mm-vp-pick-all"]').setValue(true);
    expect(w.find('[data-test="mm-vp-send"]').text()).toBe('推送给所选 10 人');
    await w.find('[data-test="mm-vp-pick-all"]').trigger('change');
    expect(w.find('[data-test="mm-vp-picked"]').exists()).toBe(false);
    await w.find('[data-test="mm-vp-filter-all"]').trigger('click');
    await w.find('.mm-search input').setValue('采购');
    await w.find('[data-test="mm-vp-pick-all"]').trigger('change');
    expect(w.find('[data-test="mm-vp-send"]').text()).toBe('推送给所选 1 人');
    const all = w.find('[data-test="mm-vp-pick-all"]').element as HTMLInputElement;
    expect(all.checked).toBe(true);
  });

  it('群机器人模式：按钮「发到企微群（所选 N 人）」，确认框说点名所选的人，载荷带名单', async () => {
    install('webhook');
    const w = mountIt();
    await flushPromises();
    expect(w.find('[data-test="mm-vp-send"]').text()).toBe('发送到企微群（未采集 10 人）');
    await w.find('[data-test="mm-vp-pick-u2"]').setValue(true);
    await w.find('[data-test="mm-vp-pick-u3"]').setValue(true);
    expect(w.find('[data-test="mm-vp-send"]').text()).toBe('发到企微群（所选 2 人）');
    await w.find('[data-test="mm-vp-send"]').trigger('click');
    await flushPromises();
    expect(dlg.messages[0]).toBe('在企微群里发一条声纹采集邀请，点名提醒所选的 2 人？');
    expect(sent('voiceprint.send')).toEqual([{ personIds: ['u2', 'u3'] }]);
  });
});
