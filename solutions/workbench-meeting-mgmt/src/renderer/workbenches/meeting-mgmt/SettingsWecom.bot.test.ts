// @vitest-environment happy-dom
/**
 * 系统设置 · 消息推送里的「企微智能机器人」（2.2.0）：打开时取 wecom.bot.status；状态胶囊（未启用 / 连接中 / 在线 / 出错：原因）；
 * Secret 只写不回显（存过就提示「已配置，不改请留空」，留空保存不带 secret）；启用时缺 Bot ID / Secret 不能存；
 * 收到「设置变了」重新取状态，正在填的框不被冲掉；主进程不认这组动作（旧版）时整块不显示。
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import type { MmEvent, MmWecomBotState } from '../../../shared/meetingMgmt/types';
import { MM_DEFAULT_SETTINGS } from '../../../shared/meetingMgmt/types';

vi.mock('../../composables/useDialog', () => ({ useDialog: () => ({ confirm: vi.fn(async () => true) }) }));

import SettingsWecom from './SettingsWecom.vue';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));

let wrappers: VueWrapper[] = [];
afterEach(() => { wrappers.forEach((w) => w.unmount()); wrappers = []; });

function setup(handlers: Record<string, (p: any) => unknown>) {
  const calls: Array<[string, any]> = [];
  let listener: ((ev: MmEvent) => void) | null = null;
  (window as any).electronAPI = {
    workbenches: {
      meetingMgmt: {
        invoke: vi.fn(async (action: string, payload: any) => {
          calls.push([action, payload]);
          if (action === 'wecom.relay') return { enabled: false, ips: [], signedIn: false };
          const fn = handlers[action];
          if (!fn) throw new Error(`未知操作：${action}`);
          return fn(payload);
        }),
        onEvent: (cb: (ev: MmEvent) => void) => { listener = cb; return () => { listener = null; }; },
      },
    },
  };
  const settings = { ...MM_DEFAULT_SETTINGS, adminIds: ['u9'], wecom: { corpId: '', agentId: '', hasSecret: false } };
  const w = mount(SettingsWecom, { props: { settings }, attachTo: document.body, global: { plugins: [createPinia()], mocks: { $t }, stubs: { teleport: true, PushFailedList: true } } });
  wrappers.push(w);
  return {
    w,
    sent: (a: string) => calls.filter((c) => c[0] === a).map((c) => c[1]),
    emit: (ev: MmEvent) => listener?.(ev),
  };
}

const off: MmWecomBotState = { configured: false, enabled: false, botId: '', status: 'off' };
const val = (w: VueWrapper, t: string) => (w.find(`[data-test="${t}"]`).element as HTMLInputElement).value;

describe('企微智能机器人设置', () => {
  it('没配过：未启用；启用后缺 Secret 不能存；填齐保存 → wecom.bot.save 带 secret，回来连接中，Secret 框清空并提示已配置', async () => {
    let state = { ...off };
    const s = setup({
      'wecom.bot.status': () => state,
      'wecom.bot.save': (p) => { state = { configured: true, enabled: p.enabled, botId: p.botId, status: 'connecting' }; return state; },
    });
    await flushPromises();
    expect(s.sent('wecom.bot.status')).toHaveLength(1);
    expect(s.w.find('[data-test="mm-bot-status"]').text()).toBe('未启用');
    expect(s.w.find('[data-test="mm-bot-secret"]').attributes('type')).toBe('password');
    await s.w.find('[data-test="mm-bot-enabled"]').setValue(true);
    await s.w.find('[data-test="mm-bot-id"]').setValue(' aibAbc123 ');
    expect(s.w.find('[data-test="mm-bot-save"]').attributes('disabled')).toBeDefined();
    await s.w.find('[data-test="mm-bot-secret"]').setValue('sek');
    expect(s.w.find('[data-test="mm-bot-save"]').attributes('disabled')).toBeUndefined();
    await s.w.find('[data-test="mm-bot-save"]').trigger('click');
    await flushPromises();
    expect(s.sent('wecom.bot.save')).toEqual([{ botId: 'aibAbc123', enabled: true, secret: 'sek' }]);
    expect(s.w.find('[data-test="mm-bot-status"]').text()).toBe('连接中');
    expect(val(s.w, 'mm-bot-secret')).toBe('');
    expect(s.w.find('[data-test="mm-bot-secret"]').attributes('placeholder')).toBe('已配置，不改请留空');
    expect(val(s.w, 'mm-bot-id')).toBe('aibAbc123');
  });

  it('存过 Secret：留空保存不带 secret；停用随时能存', async () => {
    const s = setup({
      'wecom.bot.status': () => ({ configured: true, enabled: true, botId: 'aib1', status: 'online' }),
      'wecom.bot.save': (p) => ({ configured: true, enabled: p.enabled, botId: p.botId, status: p.enabled ? 'connecting' : 'off' }),
    });
    await flushPromises();
    expect(s.w.find('[data-test="mm-bot-status"]').text()).toBe('在线');
    expect(val(s.w, 'mm-bot-id')).toBe('aib1');
    expect((s.w.find('[data-test="mm-bot-enabled"]').element as HTMLInputElement).checked).toBe(true);
    await s.w.find('[data-test="mm-bot-save"]').trigger('click');
    await flushPromises();
    expect(s.sent('wecom.bot.save')[0]).toEqual({ botId: 'aib1', enabled: true });
    await s.w.find('[data-test="mm-bot-enabled"]').setValue(false);
    await s.w.find('[data-test="mm-bot-save"]').trigger('click');
    await flushPromises();
    expect(s.sent('wecom.bot.save')[1]).toEqual({ botId: 'aib1', enabled: false });
    expect(s.w.find('[data-test="mm-bot-status"]').text()).toBe('未启用');
  });

  it('出错：胶囊写原因；保存失败显示主进程的话', async () => {
    const s = setup({
      'wecom.bot.status': () => ({ configured: true, enabled: true, botId: 'aib1', status: 'error', error: '机器人鉴权失败：Bot ID 或 Secret 不对（invalid secret）' }),
      'wecom.bot.save': () => { throw new Error('只有管理员可以配置企微智能机器人'); },
    });
    await flushPromises();
    expect(s.w.find('[data-test="mm-bot-status"]').text()).toContain('出错：');
    expect(s.w.find('[data-test="mm-bot-status"]').text()).toContain('Bot ID 或 Secret 不对');
    expect(s.w.find('[data-test="mm-bot-status"]').classes()).toContain('bad');
    await s.w.find('[data-test="mm-bot-save"]').trigger('click');
    await flushPromises();
    expect(s.w.find('[data-test="mm-bot-error"]').text()).toContain('只有管理员');
  });

  it('「设置变了」→ 重新取状态；正在填的 Bot ID 不被冲掉，没动过的开关跟着新状态走', async () => {
    let state: MmWecomBotState = { configured: true, enabled: false, botId: 'aib1', status: 'off' };
    const s = setup({ 'wecom.bot.status': () => state });
    await flushPromises();
    await s.w.find('[data-test="mm-bot-id"]').setValue('aib-new');
    state = { configured: true, enabled: true, botId: 'aib1', status: 'online' };
    s.emit({ type: 'changed', scope: 'settings' });
    await flushPromises();
    expect(s.sent('wecom.bot.status')).toHaveLength(2);
    expect(s.w.find('[data-test="mm-bot-status"]').text()).toBe('在线');
    expect(val(s.w, 'mm-bot-id')).toBe('aib-new');
    expect((s.w.find('[data-test="mm-bot-enabled"]').element as HTMLInputElement).checked).toBe(true);
    // 别的范围的变化不重取
    s.emit({ type: 'changed', scope: 'task' });
    await flushPromises();
    expect(s.sent('wecom.bot.status')).toHaveLength(2);
  });

  it('主进程不认 wecom.bot.*（旧版）：整块不显示，其余照常', async () => {
    const s = setup({});
    await flushPromises();
    expect(s.w.find('[data-test="mm-bot"]').exists()).toBe(false);
    expect(s.w.find('[data-test="mm-wecom-save"]').exists()).toBe(true);
  });
});
