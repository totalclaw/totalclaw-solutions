/**
 * 2.2.0 连接层 / 理解层的共用件：返回路径（openLink 记来路、mmBack 回去、点页签清空）、页签视图状态、术语说明、
 * 归属路径与 AI 外框组件。
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent, nextTick } from 'vue';
import {
  goTab, mmBack, mmBackLabel, mmBoot, mmHere, mmHistory, mmNav, mmRestoreScroll, mmViewState, openLink, resetMmSession, setMmHere, setMmScrollReader,
  MEETING_STEPS, MEETING_STATUS_LABEL, TASK_STATUS_LABEL, PROJECT_STATUS_LABEL,
} from './shared';
import { MM_TERM_KEYS, termText } from './glossary';
import TermTip from './TermTip.vue';
import MmCrumbs from './MmCrumbs.vue';
import AssistCard from './AssistCard.vue';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));
const global = { mocks: { $t } };

afterEach(() => {
  resetMmSession();
  goTab('home');
  setMmScrollReader(() => 0);
  mmBoot.value = null;
});

describe('返回：openLink 记来路，mmBack 回到原处', () => {
  it('任务 → 会议 → 项目，一路返回回到任务详情和当时的滚动位置', () => {
    let scroll = 120;
    setMmScrollReader(() => scroll);
    goTab('tasks');
    setMmHere({ kind: 'task', id: 't1' }); // 在任务列表里点开了任务（页签自己登记）
    openLink({ kind: 'meeting', id: 'm1' });
    expect(mmNav.value.tab).toBe('meetings');
    expect(mmHistory.value).toEqual([{ tab: 'tasks', link: { kind: 'task', id: 't1' }, scrollTop: 120 }]);
    scroll = 300;
    openLink({ kind: 'project', id: 'p1' });
    expect(mmNav.value.tab).toBe('projects');
    expect(mmHistory.value).toHaveLength(2);

    expect(mmBack()).toBe(true);
    expect(mmNav.value).toMatchObject({ tab: 'meetings', link: { kind: 'meeting', id: 'm1' }, back: true });
    expect(mmRestoreScroll.value).toBe(300);
    expect(mmHere.value).toEqual({ kind: 'meeting', id: 'm1' });

    expect(mmBack()).toBe(true);
    expect(mmNav.value).toMatchObject({ tab: 'tasks', link: { kind: 'task', id: 't1' }, back: true });
    expect(mmRestoreScroll.value).toBe(120);
    expect(mmBack()).toBe(false);
  });

  it('来路是列表（没打开对象）时，返回带回的是列表、不带 link', () => {
    goTab('home');
    openLink({ kind: 'task', id: 't9' });
    mmBack();
    expect(mmNav.value.tab).toBe('home');
    expect(mmNav.value.link).toBeUndefined();
    expect(mmHere.value).toBeNull();
  });

  it('打开的就是现在这个对象：不重复记来路', () => {
    goTab('tasks');
    openLink({ kind: 'task', id: 't1' });
    openLink({ kind: 'task', id: 't1' });
    expect(mmHistory.value).toHaveLength(1);
  });

  it('点顶部页签 = 重新开始：来路清空、当前对象清空', () => {
    openLink({ kind: 'task', id: 't1' });
    openLink({ kind: 'meeting', id: 'm1' });
    goTab('projects');
    expect(mmHistory.value).toEqual([]);
    expect(mmHere.value).toBeNull();
    expect(mmBack()).toBe(false);
  });

  it('来路最多留 20 步', () => {
    for (let i = 0; i < 30; i += 1) openLink({ kind: 'task', id: `t${i}` });
    expect(mmHistory.value).toHaveLength(20);
    expect(mmHistory.value[19]!.link).toEqual({ kind: 'task', id: 't28' });
  });

  it('带 taskForm 的打开照旧，返回时不带表单', () => {
    goTab('board');
    openLink({ kind: 'task', id: 't1' }, 'progress');
    expect(mmNav.value.taskForm).toBe('progress');
    openLink({ kind: 'meeting', id: 'm1' });
    mmBack();
    expect(mmNav.value.taskForm).toBeUndefined();
  });
});

describe('返回的名字', () => {
  it('没有来路为空；有来路是上一处的页签名，点顶部页签清掉', () => {
    goTab('board');
    expect(mmBackLabel.value).toBe('');
    openLink({ kind: 'task', id: 't1' });
    expect(mmBackLabel.value).toBe('看板');
    openLink({ kind: 'meeting', id: 'm1' });
    expect(mmBackLabel.value).toBe('任务');
    mmBack();
    expect(mmBackLabel.value).toBe('看板');
    goTab('home');
    expect(mmBackLabel.value).toBe('');
  });
});

describe('页签视图状态', () => {
  it('同一身份下取回同一份；换身份或离开工作台清空', () => {
    mmBoot.value = { me: { person: { id: 'u1', name: 'A', deptId: 'd' } } } as never;
    const a = mmViewState('tasks.filter', () => 'all');
    a.value = 'overdue';
    expect(mmViewState('tasks.filter', () => 'all').value).toBe('overdue');
    mmBoot.value = { me: { person: { id: 'u2', name: 'B', deptId: 'd' } } } as never;
    expect(mmViewState('tasks.filter', () => 'all').value).toBe('all');
    mmViewState('tasks.filter', () => 'all').value = 'mine';
    resetMmSession();
    expect(mmViewState('tasks.filter', () => 'all').value).toBe('all');
  });
});

describe('术语说明', () => {
  it('每个任务状态、会议状态、会议阶段、项目状态都有一句话说明', () => {
    for (const k of Object.keys(TASK_STATUS_LABEL)) expect(termText(`task:${k}`), k).not.toBe('');
    for (const k of Object.keys(MEETING_STATUS_LABEL)) expect(termText(`meeting:${k}`), k).not.toBe('');
    for (const s of MEETING_STEPS) expect(termText(`step:${s.key}`), s.key).not.toBe('');
    for (const k of Object.keys(PROJECT_STATUS_LABEL)) expect(termText(`project:${k}`), k).not.toBe('');
    for (const k of ['review', 'dept_reply', 'arbitration']) expect(termText(`objection:${k}`), k).not.toBe('');
  });
  it('不认识的 key 返回空串；说明里没有占位花括号', () => {
    expect(termText('task:nope')).toBe('');
    expect(termText(undefined)).toBe('');
    expect(termText('toString')).toBe('');
    for (const k of MM_TERM_KEYS) expect(termText(k)).not.toMatch(/[{}]/);
  });

  it('TermTip：有说明时可聚焦、悬停出气泡、Esc 收起；没说明时原样显示', async () => {
    const w = mount(TermTip, { props: { term: 'task:in_progress' }, slots: { default: '进行中' }, attachTo: document.body });
    expect(w.text()).toBe('进行中');
    expect(w.attributes('tabindex')).toBe('0');
    await w.trigger('mouseenter');
    await nextTick();
    const bubble = document.body.querySelector('[data-test="mm-term-bubble"]');
    expect(bubble?.textContent).toBe(termText('task:in_progress'));
    expect(w.attributes('aria-describedby')).toBe(bubble?.id);
    await w.trigger('keydown', { key: 'Escape' });
    await nextTick();
    expect(document.body.querySelector('[data-test="mm-term-bubble"]')).toBeNull();
    w.unmount();

    const n = mount(TermTip, { props: { term: 'nope' }, slots: { default: 'X' } });
    expect(n.attributes('tabindex')).toBeUndefined();
    await n.trigger('mouseenter');
    expect(document.body.querySelector('[data-test="mm-term-bubble"]')).toBeNull();
    n.unmount();
  });

  it('TermTip：点一下钉住，点别处收起', async () => {
    const w = mount(TermTip, { props: { term: 'word:overdue' }, slots: { default: '逾期' }, attachTo: document.body });
    await w.trigger('click');
    await w.trigger('mouseleave');
    await nextTick();
    expect(document.body.querySelector('[data-test="mm-term-bubble"]')).not.toBeNull();
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await nextTick();
    expect(document.body.querySelector('[data-test="mm-term-bubble"]')).toBeNull();
    w.unmount();
  });

  it('TermTip pass-click（整行可点的列表里）：点一下照常冒泡给这一行、不钉住；悬停照样出说明', async () => {
    const onRow = vi.fn();
    const host = defineComponent({
      components: { TermTip },
      setup: () => ({ onRow }),
      template: '<div data-test="row" @click="onRow"><TermTip term="word:overdue" pass-click>逾期</TermTip></div>',
    });
    const w = mount(host, { attachTo: document.body });
    await w.find('[data-test="mm-term-word:overdue"]').trigger('click');
    expect(onRow).toHaveBeenCalledTimes(1);
    await nextTick();
    expect(document.body.querySelector('[data-test="mm-term-bubble"]')).toBeNull();
    await w.find('[data-test="mm-term-word:overdue"]').trigger('mouseenter');
    await nextTick();
    expect(document.body.querySelector('[data-test="mm-term-bubble"]')).not.toBeNull();
    w.unmount();
  });
});

describe('归属路径', () => {
  it('前面几级可点（走 openLink 记来路），最后一级是当前页', async () => {
    goTab('tasks');
    setMmHere({ kind: 'task', id: 't1' });
    const w = mount(MmCrumbs, { global, props: { items: [
      { kind: 'project', id: 'p1', label: '一期' },
      { kind: 'meeting', id: 'm1', label: '周会' },
      { kind: 'task', id: 't1', label: '接口联调' },
    ] } });
    expect(w.find('[data-test="mm-crumb-task"]').element.tagName).toBe('SPAN');
    await w.find('[data-test="mm-crumb-meeting"]').trigger('click');
    expect(mmNav.value).toMatchObject({ tab: 'meetings', link: { kind: 'meeting', id: 'm1' } });
    expect(mmHistory.value.at(-1)).toMatchObject({ tab: 'tasks', link: { kind: 'task', id: 't1' } });
  });
  it('没有项目 / 会议时只剩当前一级；空数组不渲染', () => {
    const w = mount(MmCrumbs, { global, props: { items: [{ kind: 'task', id: 't1', label: '接口联调' }] } });
    expect(w.findAll('button')).toHaveLength(0);
    expect(mount(MmCrumbs, { global, props: { items: [] } }).find('[data-test="mm-crumbs"]').exists()).toBe(false);
  });
});

describe('AI 外框', () => {
  it('生成中 / 出错 / 结果三态；结果才显示 footer；固定带「AI 生成」', async () => {
    const w = mount(AssistCard, {
      global,
      props: { title: '整理进展', busy: true, canRegenerate: true, testId: 'mm-assist-x' },
      slots: { default: '<p class="r">结果</p>', footer: '<button class="f">填进表单</button>' },
    });
    expect(w.text()).toContain('AI 生成');
    expect(w.find('.r').exists()).toBe(false);
    expect(w.find('[data-test="mm-assist-x-regen"]').exists()).toBe(false);
    await w.setProps({ busy: false, error: 'AI 暂时不可用，请稍后再试' });
    expect(w.find('[data-test="mm-assist-x-error"]').text()).toContain('AI 暂时不可用');
    expect(w.find('.f').exists()).toBe(false);
    await w.setProps({ error: '' });
    expect(w.find('.r').exists()).toBe(true);
    expect(w.find('.f').exists()).toBe(true);
    await w.find('[data-test="mm-assist-x-regen"]').trigger('click');
    expect(w.emitted('regenerate')).toHaveLength(1);
  });
});
