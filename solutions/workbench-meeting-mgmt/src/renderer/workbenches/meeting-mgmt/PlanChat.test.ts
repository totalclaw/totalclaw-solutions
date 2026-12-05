// @vitest-environment happy-dom
/**
 * 执行方案 · 用一句话改方案（2026-12-05）：发出去的是当前草稿 + 这句话 + 最近几轮对话；
 * 改成功才回填（emit apply）并列出改动 / 没照办的地方；没改动 / 模型不可用 / 报错只回一句话，不回填；
 * 回车发送、输入法选字时的回车和 Shift+回车不发送；快捷说法按清单条数给。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import type { MmPlanItem } from '../../../shared/meetingMgmt/types';
import PlanChat from './PlanChat.vue';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));
const items: MmPlanItem[] = [
  { id: 'pi_1', deptId: 'd1', title: '设备清单', standard: '清单', due: '2026-12-10' },
  { id: 'pi_2', deptId: 'd2', title: '采购预算', standard: '预算表', due: '2026-12-12' },
];

let invoke: ReturnType<typeof vi.fn>;
let wrappers: VueWrapper[] = [];
beforeEach(() => {
  invoke = vi.fn();
  (window as any).electronAPI = { workbenches: { meetingMgmt: { invoke } } };
});
afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
  delete (window as any).electronAPI;
});
function mountIt(list = items) {
  const w = mount(PlanChat, { props: { meetingId: 'm1', items: list, summary: '概述' }, global: { mocks: { $t } }, attachTo: document.body });
  wrappers.push(w);
  return w;
}
const msgs = (w: VueWrapper) => w.findAll('.mm-pchat__msg').map((x) => x.text());

describe('用一句话改方案', () => {
  it('发当前草稿 + 这句话；改成功回填并列出改动和没照办的地方', async () => {
    const next = [{ ...items[0]!, due: '2026-12-17' }, items[1]!];
    invoke.mockResolvedValue({ ok: true, reply: '好', items: next, summary: '概述', changes: ['第 1 项「设备清单」：完成时间 2026-12-10 → 2026-12-17'], skipped: ['新加的一项：通讯录里没有「火星部」这个部门，没加'] });
    const w = mountIt();
    await w.find('[data-test="mm-plan-chat-input"]').setValue('第 1 项推迟一周');
    await w.find('form').trigger('submit');
    await flushPromises();
    expect(invoke).toHaveBeenCalledWith('meeting.plan.revise', expect.objectContaining({ id: 'm1', instruction: '第 1 项推迟一周', items, summary: '概述', history: [] }));
    expect(w.emitted('apply')?.[0]?.[0]).toEqual({ items: next, summary: '概述' });
    const all = msgs(w);
    expect(all[1]).toBe('第 1 项推迟一周');
    expect(all[2]).toContain('已按你的话改好');
    expect(all[2]).toContain('完成时间 2026-12-10 → 2026-12-17');
    expect(all[2]).toContain('没有「火星部」');
    expect((w.find('[data-test="mm-plan-chat-input"]').element as HTMLTextAreaElement).value).toBe('');
  });

  it('没改动 / 模型不可用 / 报错：只回一句话，不回填；第二轮带上前面的对话', async () => {
    const w = mountIt();
    invoke.mockResolvedValueOnce({ ok: true, reply: '请说明是哪一项', items, summary: '概述', changes: [], skipped: [] });
    await w.find('[data-test="mm-plan-chat-input"]').setValue('改一下');
    await w.find('form').trigger('submit');
    await flushPromises();
    invoke.mockResolvedValueOnce({ ok: false, reply: '没有连上大模型', items, summary: '概述', changes: [], skipped: [] });
    await w.find('[data-test="mm-plan-chat-input"]').setValue('第 2 项推迟');
    await w.find('form').trigger('submit');
    await flushPromises();
    expect(invoke.mock.calls[1]![1].history).toEqual([{ role: 'user', text: '改一下' }, { role: 'assistant', text: '请说明是哪一项' }]);
    // 模型说改了，但改的全被程序拦下（编的部门）：以程序为准说「没有改动」，不用模型的「已改好」
    invoke.mockResolvedValueOnce({ ok: true, reply: '已改好', items, summary: '概述', changes: [], skipped: ['新加的一项：通讯录里没有「火星部」这个部门，没加'] });
    await w.find('[data-test="mm-plan-chat-input"]').setValue('加一项火星部的');
    await w.find('form').trigger('submit');
    await flushPromises();
    expect(msgs(w).at(-1)).toContain('没有改动，这些没照办');
    expect(msgs(w).at(-1)).toContain('火星部');
    expect(msgs(w).at(-1)).not.toContain('已改好');
    invoke.mockRejectedValueOnce(new Error('网络断了'));
    await w.find('[data-test="mm-plan-chat-input"]').setValue('再试');
    await w.find('form').trigger('submit');
    await flushPromises();
    expect(w.emitted('apply')).toBeUndefined();
    const all = msgs(w);
    expect(all).toContain('请说明是哪一项');
    expect(all).toContain('没有连上大模型');
    expect(all[all.length - 1]).toBeTruthy();
  });

  it('回车发送；输入法选字时的回车、Shift+回车不发送；空的不发；快捷说法按清单条数给', async () => {
    invoke.mockResolvedValue({ ok: true, reply: '', items, summary: '概述', changes: [], skipped: [] });
    const w = mountIt();
    const ta = w.find('[data-test="mm-plan-chat-input"]');
    await ta.setValue('推迟一周');
    await ta.trigger('keydown', { key: 'Enter', isComposing: true });
    await ta.trigger('keydown', { key: 'Enter', shiftKey: true });
    expect(invoke).not.toHaveBeenCalled();
    await ta.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(invoke).toHaveBeenCalledTimes(1);
    await ta.setValue('   ');
    await ta.trigger('keydown', { key: 'Enter' });
    expect(invoke).toHaveBeenCalledTimes(1);
    expect(w.findAll('.mm-pchat__chip').map((x) => x.text())).toEqual(['所有任务的完成时间推迟一周', '把第 1 项改到下周五完成', '第 2 项的交付标准写具体一些']);
    const one = mountIt([items[0]!]);
    expect(one.findAll('.mm-pchat__chip')).toHaveLength(2);
  });
});
