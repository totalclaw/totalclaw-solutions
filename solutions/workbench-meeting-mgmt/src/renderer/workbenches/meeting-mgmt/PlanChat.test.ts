// @vitest-environment happy-dom
/**
 * 执行方案 · 和 AI 对话改任务（2026-12-05）：发出去的是当前草稿 + 这句话 + 最近几轮对话；
 * 改成功才回填（emit apply，带改动的行 id）并列出改动 / 没照办的地方，可以撤销；追问只显示问题；
 * 没改动 / 模型不可用 / 报错只回一句话，不回填；等回复时清单被手动改过 / 人已离开这一页：不套用；
 * 回车发送、输入法选字时的回车和 Shift+回车不发送；默认只露最近一问一答，对话记录面板重建后还在。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { reactive } from 'vue';
import type { MmPlanItem } from '../../../shared/meetingMgmt/types';
import PlanChat from './PlanChat.vue';
import { resetPlanDrafts } from './planDraft';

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
  resetPlanDrafts();
});
afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
  delete (window as any).electronAPI;
});
function mountIt(list: MmPlanItem[] = items, over: Record<string, unknown> = {}) {
  const w = mount(PlanChat, { props: { meetingId: 'm1', items: list, summary: '概述', canUndo: true, ...over }, global: { mocks: { $t } }, attachTo: document.body });
  wrappers.push(w);
  return w;
}
const msgs = (w: VueWrapper) => w.findAll('.mm-pchat__msg').map((x) => x.text());
async function say(w: VueWrapper, text: string) {
  await w.find('[data-test="mm-plan-chat-input"]').setValue(text);
  await w.find('form').trigger('submit');
  await flushPromises();
}
const res = (over: Record<string, unknown> = {}) => ({ ok: true, reply: '', items, summary: '概述', changes: [], changedIds: [], skipped: [], ...over });

describe('和 AI 对话改任务', () => {
  it('发当前草稿 + 这句话；改成功回填（带改动的行）并列出改动和没照办的地方；可以撤销', async () => {
    const next = [{ ...items[0]!, due: '2026-12-17' }, items[1]!];
    invoke.mockResolvedValue(res({ reply: '好', items: next, changes: ['第 1 项「设备清单」：完成时间 2026-12-10 → 2026-12-17'], changedIds: ['pi_1'], skipped: ['新加的一项：通讯录里没有「火星部」这个部门，没加'] }));
    const w = mountIt();
    // 没开始对话（停靠排版）：只有标题，没有长说明和快捷说法（2.1.1）
    expect(w.find('.mm-pchat__loghead').text()).toBe('和 AI 对话改任务');
    expect(w.find('.mm-pchat__hint').exists()).toBe(false);
    expect(w.findAll('.mm-pchat__chip')).toHaveLength(0);
    await say(w, '第 1 项推迟一周');
    expect(invoke).toHaveBeenCalledWith('meeting.plan.revise', expect.objectContaining({ id: 'm1', instruction: '第 1 项推迟一周', items, summary: '概述', history: [] }));
    expect(w.emitted('apply')?.[0]?.[0]).toEqual({ items: next, summary: '概述', changedIds: ['pi_1'] });
    const all = msgs(w);
    expect(all[0]).toBe('第 1 项推迟一周');
    expect(all[1]).toContain('已改好，填进了任务清单（还没保存）');
    expect(all[1]).toContain('完成时间 2026-12-10 → 2026-12-17');
    expect(all[1]).toContain('没有「火星部」');
    expect((w.find('[data-test="mm-plan-chat-input"]').element as HTMLTextAreaElement).value).toBe('');
    expect(w.find('.mm-pchat__hint').exists()).toBe(false);
    // 撤销：通知面板恢复，这条标「已撤销」，不能再撤一次
    await w.find('[data-test="mm-plan-chat-undo"]').trigger('click');
    expect(w.emitted('undo')).toHaveLength(1);
    expect(w.find('[data-test="mm-plan-chat-undone"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-plan-chat-undo"]').exists()).toBe(false);
    // 下一轮告诉模型上一次修改被撤销了
    await say(w, '第 2 项也推迟');
    expect(invoke.mock.calls[1]![1].history[1].text).toContain('（这次修改后来被撤销了）');
  });

  it('清单在这之后手动改过（canUndo=false）：不给撤销；只有最近一次修改能撤', async () => {
    invoke.mockResolvedValue(res({ items: [{ ...items[0]!, due: '2026-12-17' }, items[1]!], changes: ['第 1 项改了'], changedIds: ['pi_1'] }));
    const w = mountIt(items, { canUndo: false });
    await say(w, '第 1 项推迟一周');
    expect(w.find('[data-test="mm-plan-chat-undo"]').exists()).toBe(false);
    await w.setProps({ canUndo: true });
    await say(w, '再推迟一周');
    await w.find('[data-test="mm-plan-chat-toggle"]').trigger('click');
    expect(w.findAll('[data-test="mm-plan-chat-undo"]')).toHaveLength(1);
    expect(w.find('[data-test="mm-plan-chat-msg-3"] [data-test="mm-plan-chat-undo"]').exists()).toBe(true);
  });

  it('追问：只显示问题，不回填；第二轮带上前面的对话', async () => {
    const w = mountIt();
    invoke.mockResolvedValueOnce(res({ reply: '请确认', ask: '采购部有两项，是第 5 项还是第 6 项？' }));
    await say(w, '把采购的那项推迟一下');
    expect(w.find('[data-test="mm-plan-chat-ask"]').text()).toBe('采购部有两项，是第 5 项还是第 6 项？');
    expect(msgs(w).at(-1)).not.toContain('请确认');
    expect(w.emitted('apply')).toBeUndefined();
    invoke.mockResolvedValueOnce(res({ ok: false, reply: '没有连上大模型' }));
    await say(w, '第 5 项');
    expect(invoke.mock.calls[1]![1].history).toEqual([{ role: 'user', text: '把采购的那项推迟一下' }, { role: 'assistant', text: '采购部有两项，是第 5 项还是第 6 项？' }]);
    expect(msgs(w).at(-1)).toBe('没有连上大模型');
  });

  it('没改动 / 全被拦下 / 报错：只回一句话，不回填', async () => {
    const w = mountIt();
    invoke.mockResolvedValueOnce(res({ reply: '没有改动：任务清单里已经是这样了' }));
    await say(w, '第 1 项交给老王');
    expect(msgs(w).at(-1)).toBe('没有改动：任务清单里已经是这样了');
    // 模型说改了，但改的全被程序拦下（编的部门）：以程序为准说「没有改动」，不用模型的「已改好」
    invoke.mockResolvedValueOnce(res({ reply: '已改好', skipped: ['新加的一项：通讯录里没有「火星部」这个部门，没加'] }));
    await say(w, '加一项火星部的');
    expect(msgs(w).at(-1)).toContain('没有改动，这些没照办');
    expect(msgs(w).at(-1)).toContain('火星部');
    expect(msgs(w).at(-1)).not.toContain('已改好');
    invoke.mockRejectedValueOnce(new Error('网络断了'));
    await say(w, '再试');
    expect(msgs(w).at(-1)).toBeTruthy();
    expect(w.emitted('apply')).toBeUndefined();
    expect(w.find('[data-test="mm-plan-chat-undo"]').exists()).toBe(false);
  });

  it('等回复的时候清单被手动改过：结果不套用（否则会盖掉刚改的），提示再说一遍', async () => {
    const live = reactive(items.map((x) => ({ ...x })));
    let done!: (v: unknown) => void;
    invoke.mockReturnValue(new Promise((r) => { done = r; }));
    const w = mountIt(live);
    await w.find('[data-test="mm-plan-chat-input"]').setValue('第 1 项推迟一周');
    await w.find('form').trigger('submit');
    expect(w.find('[data-test="mm-plan-chat-busy"]').exists()).toBe(true);
    live[1]!.title = '采购预算（手动改的）';
    done(res({ items: [{ ...items[0]!, due: '2026-12-17' }, items[1]!], changes: ['第 1 项改了'], changedIds: ['pi_1'] }));
    await flushPromises();
    expect(w.emitted('apply')).toBeUndefined();
    expect(msgs(w).at(-1)).toContain('任务清单又改过了，这次的结果没有套用');
  });

  it('回复到的时候人已经离开这一页：不套用；回来时对话记录还在，并说明没套用', async () => {
    let done!: (v: unknown) => void;
    invoke.mockReturnValue(new Promise((r) => { done = r; }));
    const w = mountIt();
    await w.find('[data-test="mm-plan-chat-input"]').setValue('第 1 项推迟一周');
    await w.find('form').trigger('submit');
    w.unmount();
    wrappers = [];
    done(res({ items: [{ ...items[0]!, due: '2026-12-17' }, items[1]!], changes: ['第 1 项改了'], changedIds: ['pi_1'] }));
    await flushPromises();
    expect(w.emitted('apply')).toBeUndefined();
    const back = mountIt();
    expect(msgs(back)).toEqual(['第 1 项推迟一周', '回复到达时你已经离开了这一页，这次的结果没有套用，请再说一遍。']);
    // 别的会议看不到这场会议的对话
    expect(msgs(mountIt(items, { meetingId: 'm2' }))).toEqual([]);
  });

  it('面板排版（左右排的左栏）：开头一条用法说明，消息全部列出不折叠；输入区是一个框（上面打字，下面一行：生成支持建议 · 发送），没有快捷说法', async () => {
    invoke.mockResolvedValue(res({ reply: '没有改动。' }));
    const w = mountIt(items, { layout: 'panel' });
    expect(w.find('[data-test="mm-plan-chat"]').attributes('data-layout')).toBe('panel');
    expect(w.find('[data-test="mm-plan-chat-intro"]').text()).toContain('旁边的任务清单会跟着变');
    expect(w.find('.mm-pchat__hint').exists()).toBe(false);
    await say(w, '第一句');
    await say(w, '第二句');
    expect(msgs(w).slice(1)).toEqual(['第一句', '没有改动。', '第二句', '没有改动。']);
    expect(w.find('[data-test="mm-plan-chat-toggle"]').exists()).toBe(false);
    // 2.1.1：快捷说法删掉；快捷按钮和发送在输入框同一个框的底栏，没有一行说明小字
    expect(w.findAll('.mm-pchat__chip')).toHaveLength(0);
    const box = w.find('form.mm-pchat__composer');
    expect(box.find('textarea[data-test="mm-plan-chat-input"]').exists()).toBe(true);
    expect(box.findAll('.mm-pchat__bar > button').map((b) => b.attributes('data-test'))).toEqual(['mm-plan-chat-support', 'mm-plan-chat-send']);
    expect(w.find('.mm-pchat__qhint').exists()).toBe(false);
    expect(w.find('[data-test="mm-plan-chat-support"]').attributes('title')).toContain('怎么理解、怎么做');
    // 换成停靠排版（窗口变窄）：同一个实例，对话还在，只露最近一问一答
    await w.setProps({ layout: 'dock' });
    expect(msgs(w)).toEqual(['第二句', '没有改动。']);
    expect(w.find('[data-test="mm-plan-chat-intro"]').exists()).toBe(false);
  });

  it('默认只露最近一问一答，可以展开看全部', async () => {
    invoke.mockResolvedValue(res({ reply: '没有改动。' }));
    const w = mountIt();
    await say(w, '第一句');
    expect(w.find('[data-test="mm-plan-chat-toggle"]').exists()).toBe(false);
    await say(w, '第二句');
    expect(msgs(w)).toEqual(['第二句', '没有改动。']);
    await w.find('[data-test="mm-plan-chat-toggle"]').trigger('click');
    expect(msgs(w)).toEqual(['第一句', '没有改动。', '第二句', '没有改动。']);
  });

  it('回车发送；输入法选字时的回车、Shift+回车不发送；空的不发', async () => {
    invoke.mockResolvedValue(res());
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
  });
});

describe('快捷按钮：生成任务支持建议（2.1.0 需求 1）', () => {
  it('只给还没有建议的项生成：带当前草稿和这几项的 id；结果交给面板（emit support），留一条说明；没生成出来的告诉可以再点', async () => {
    const list: MmPlanItem[] = [items[0]!, { ...items[1]!, support: '已经有的' }, { id: 'pi_3', deptId: 'd1', title: '', standard: '', due: '' }];
    invoke.mockResolvedValue({ supports: { pi_1: '**任务理解**\n清单' }, missing: ['pi_x'] });
    const w = mountIt(list);
    const btn = w.find('[data-test="mm-plan-chat-support"]');
    expect(btn.text()).toBe('生成AI分析建议');
    await btn.trigger('click');
    await flushPromises();
    expect(invoke).toHaveBeenCalledWith('meeting.plan.support', { id: 'm1', items: list, ids: ['pi_1'] });
    expect(w.emitted('support')?.[0]?.[0]).toEqual({ supports: { pi_1: '**任务理解**\n清单' }, missing: ['pi_x'] });
    const all = msgs(w);
    expect(all[0]).toBe('生成AI分析建议');
    expect(all[1]).toContain('已为 1 项任务生成AI分析建议，填进了任务清单（还没保存）');
    expect(all[1]).toContain('有 1 项没生成出来，可以再点一次');
  });

  it('全都有建议了：按钮变成「重新生成全部」，整批（有执行事项的）重新生成', async () => {
    const list = items.map((x) => ({ ...x, support: '旧的' }));
    invoke.mockResolvedValue({ supports: { pi_1: 'a', pi_2: 'b' }, missing: [] });
    const w = mountIt(list);
    expect(w.find('[data-test="mm-plan-chat-support"]').text()).toBe('重新生成全部AI分析建议');
    await w.find('[data-test="mm-plan-chat-support"]').trigger('click');
    await flushPromises();
    expect(invoke.mock.calls[0]![1].ids).toEqual(['pi_1', 'pi_2']);
    expect(msgs(w).at(-1)).not.toContain('没生成出来');
  });

  it('进行中：显示项数和已用时间，发送和快捷按钮都不能点；完成后恢复', async () => {
    vi.useFakeTimers();
    try {
      let done!: (v: unknown) => void;
      invoke.mockReturnValue(new Promise((r) => { done = r; }));
      const w = mountIt();
      await w.find('[data-test="mm-plan-chat-support"]').trigger('click');
      expect(w.find('[data-test="mm-plan-chat-support-busy"]').text()).toContain('正在为 2 项任务生成AI分析建议（已用 0 秒）');
      await vi.advanceTimersByTimeAsync(3000);
      expect(w.find('[data-test="mm-plan-chat-support-busy"]').text()).toContain('已用 3 秒');
      // 超过预计（一批约 45 秒）两倍：改说比平时慢
      await vi.advanceTimersByTimeAsync(90_000);
      expect(w.find('[data-test="mm-plan-chat-support-busy"]').text()).toContain('比平时慢，仍在生成');
      expect(w.find('[data-test="mm-plan-chat-support"]').attributes('disabled')).toBeDefined();
      expect(w.find('[data-test="mm-plan-chat-input"]').attributes('disabled')).toBeDefined();
      done({ supports: { pi_1: 'a' }, missing: [] });
      await flushPromises();
      expect(w.find('[data-test="mm-plan-chat-support-busy"]').exists()).toBe(false);
      expect(w.find('[data-test="mm-plan-chat-support"]').attributes('disabled')).toBeUndefined();
    } finally {
      vi.useRealTimers();
    }
  });

  it('没填执行事项的不发请求；全没生成出来 / 报错：只回一句话，不交给面板；离开这一页再回来不套用', async () => {
    const w = mountIt([{ id: 'pi_9', deptId: 'd1', title: '  ', standard: '', due: '' }]);
    await w.find('[data-test="mm-plan-chat-support"]').trigger('click');
    expect(invoke).not.toHaveBeenCalled();
    expect(msgs(w).at(-1)).toBe('先给任务填上执行事项，再生成AI分析建议。');

    resetPlanDrafts();
    const w2 = mountIt(items, { meetingId: 'm2' });
    invoke.mockResolvedValueOnce({ supports: {}, missing: ['pi_1', 'pi_2'] });
    await w2.find('[data-test="mm-plan-chat-support"]').trigger('click');
    await flushPromises();
    expect(msgs(w2).at(-1)).toBe('AI 没有生成出建议，请稍后再点一次。');
    invoke.mockRejectedValueOnce(new Error('网络断了'));
    await w2.find('[data-test="mm-plan-chat-support"]').trigger('click');
    await flushPromises();
    expect(msgs(w2).at(-1)).toBeTruthy();
    expect(w2.emitted('support')).toBeUndefined();

    let done!: (v: unknown) => void;
    invoke.mockReturnValueOnce(new Promise((r) => { done = r; }));
    const w3 = mountIt(items, { meetingId: 'm3' });
    await w3.find('[data-test="mm-plan-chat-support"]').trigger('click');
    w3.unmount();
    wrappers = wrappers.filter((x) => x !== w3);
    done({ supports: { pi_1: 'a' }, missing: [] });
    await flushPromises();
    expect(w3.emitted('support')).toBeUndefined();
    expect(msgs(mountIt(items, { meetingId: 'm3' })).at(-1)).toContain('回复到达时你已经离开了这一页');
  });

  it('两种排版都有这个按钮', () => {
    expect(mountIt(items, { layout: 'panel' }).find('[data-test="mm-plan-chat-support"]').exists()).toBe(true);
    expect(mountIt(items, { layout: 'dock', meetingId: 'm5' }).find('[data-test="mm-plan-chat-support"]').exists()).toBe(true);
  });
});
