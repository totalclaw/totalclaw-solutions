// @vitest-environment happy-dom
/**
 * 「发言确认」里的发言列表（MinutesPanel view='speeches'，2026-12-02 并入原「转写原文」页签）：
 * 按发言导出——每段「导出这段」；勾选多段（按发言人筛选后全选、选择跨筛选保留），按时间顺序发给主进程；
 * 「同时导出文字」；保存框取消不报；文字记录会议没有录音时按钮置灰并说明；
 * 对照转写原文；「我的发言」下全选只选自己的；「纪要内容」（view='topics'）没有这些控件。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import MinutesPanel from './MinutesPanel.vue';
import { mmBoot } from './shared';
import { clipSelectionSec, speakerGroups, visibleSegments } from './pagesLogic';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));

function detail(p: { audio?: boolean; status?: string; confirmations?: any[]; myLabels?: string[] } = {}) {
  const audio = p.audio ?? true;
  return {
    meeting: {
      id: 'm1', title: '周例会', status: p.status ?? 'pending_review', hostId: 'u9', attendeeIds: ['u1', 'u2'],
      files: audio ? [{ id: 'f1', name: 'a.m4a', kind: 'audio', path: '/x/a.m4a', size: 1, uploadedAt: 1 }] : [{ id: 'f1', name: '记录.txt', kind: 'transcript', path: '/x/a.txt', size: 1, uploadedAt: 1 }],
      speakers: [{ label: 'S1', personId: 'u1' }, { label: 'S2', personId: 'u2' }, { label: 'S3', kind: 'external', externalName: '客户 王总' }],
      segments: [
        { id: 'g3', start: 30, end: 40, speakerLabel: 'S1', text: '张三第二段' },
        { id: 'g1', start: 0, end: 10, speakerLabel: 'S1', text: '张三第一段', originalText: '张三第1段' },
        { id: 'g2', start: 12, end: 20, speakerLabel: 'S2', text: '李四' },
        { id: 'g4', start: 45, end: 47, speakerLabel: 'S3', text: '客户' },
      ],
      topics: [{ id: 't1', title: '进度', segmentIds: ['g1', 'g2', 'g3', 'g4'] }],
      confirmations: p.confirmations ?? [], decisions: [], summaryLines: [],
    },
    names: { u1: { name: '张三', deptName: '' }, u2: { name: '李四', deptName: '' } },
    projectStatus: 'active',
    my: { isHost: false, isSpeaker: true, isPlanOwner: false, myLabels: p.myLabels ?? ['S1'], confirmRev: 0 },
    confirm: { done: 0, total: 0 },
  } as any;
}

let calls: Array<[string, any]> = [];
let wrappers: VueWrapper[] = [];
function setup(reply: (p: any) => unknown = (p) => ({ path: '/out/x.wav', name: 'x.wav', segments: p.segmentIds.length, durationSec: 12.5, from: 'original' })) {
  calls = [];
  (window as any).electronAPI = { workbenches: { meetingMgmt: { invoke: vi.fn(async (a: string, p: any) => { calls.push([a, p]); return reply(p); }), onEvent: () => () => {} } } };
}
function mountIt(opts: { audio?: boolean; view?: 'topics' | 'speeches'; d?: any } = {}) {
  const w = mount(MinutesPanel, { props: { detail: opts.d ?? detail({ audio: opts.audio }), view: opts.view ?? 'speeches' }, global: { plugins: [createPinia()], mocks: { $t } } });
  wrappers.push(w);
  return w;
}
const rowIds = (w: VueWrapper) => w.findAll('[data-test^="mm-seg-"]').map((r) => r.attributes('data-test')!).filter((x) => /^mm-seg-g\d$/.test(x));
beforeEach(() => {
  mmBoot.value = { me: { person: { id: 'u1', name: '张三', deptId: 'd0' }, isAdmin: false, canCreateProject: false } } as any;
});
afterEach(() => { wrappers.forEach((w) => w.unmount()); wrappers = []; });

describe('发言人分组与筛选（纯函数）', () => {
  it('按显示名字合并、首次出现先排；筛选；所选时长不含余量', () => {
    const segs = [{ speakerLabel: 'S1', start: 0, end: 10 }, { speakerLabel: 'S2', start: 12, end: 20 }, { speakerLabel: 'S9', start: 30, end: 31 }];
    const nameOf = (l: string) => (l === 'S2' ? '李四' : '张三');
    expect(speakerGroups(segs, nameOf)).toEqual([{ name: '张三', count: 2 }, { name: '李四', count: 1 }]);
    expect(visibleSegments(segs, nameOf, '张三').map((s) => s.speakerLabel)).toEqual(['S1', 'S9']);
    expect(visibleSegments(segs, nameOf, '')).toHaveLength(3);
    expect(clipSelectionSec(segs)).toBe(19);
  });
});

/** 2.1.1：导出相关收进工具条右边的「⋯」（菜单挂在 body 上） */
const menuItem = (test: string) => document.body.querySelector<HTMLElement>(`[data-test="mm-minutes-menu"] [data-test="${test}"]`);
async function openMenu(w: ReturnType<typeof mountIt>) {
  await w.find('[data-test="mm-minutes-more"]').trigger('click');
  await flushPromises();
}
async function menuPick(w: ReturnType<typeof mountIt>, test: string) {
  if (!menuItem(test)) await openMenu(w);
  const el = menuItem(test);
  if (!el) throw new Error(`菜单里没有 ${test}`);
  el.click();
  await flushPromises();
}

describe('发言确认：工具条一行（2.1.1）', () => {
  it('左边 我的发言 / 全部发言 + 段数，右边 对照转写原文 + 「⋯」；「⋯」里是 选择发言导出 / 导出录音 / 同时导出文字；选择时底栏有「退出选择」', async () => {
    setup();
    const w = mountIt();
    const bar = w.find('.mm-min__bar');
    expect(bar.find('.ss-muted').text()).toBe('共 4 段');
    expect(bar.find('[data-test="mm-show-original"]').exists()).toBe(true);
    expect(bar.findAll('button').map((b) => b.attributes('data-test'))).toEqual(['mm-minutes-mine', 'mm-minutes-all', 'mm-minutes-more']);
    expect(w.text()).not.toContain('悬停');
    await openMenu(w);
    const menu = document.body.querySelector('[data-test="mm-minutes-menu"]')!;
    expect([...menu.querySelectorAll('[role^="menuitem"]')].map((x) => x.textContent!.trim())).toEqual(['选择发言导出', '导出录音', '同时导出文字']);
    expect(menuItem('mm-clip-with-text')!.getAttribute('aria-checked')).toBe('false');
    await menuPick(w, 'mm-clip-with-text');
    expect(menuItem('mm-clip-with-text')!.getAttribute('aria-checked')).toBe('true');
    await menuPick(w, 'mm-clip-select-toggle');
    expect(document.body.querySelector('[data-test="mm-minutes-menu"]')).toBeNull();
    expect(w.find('[data-test="mm-clip-bar"]').exists()).toBe(true);
    await w.find('[data-test="mm-clip-exit"]').trigger('click');
    expect(w.find('[data-test="mm-clip-bar"]').exists()).toBe(false);
  });
});

describe('发言确认：按发言导出录音（原「转写原文」）', () => {
  it('导出这段：只发这一段；勾了「同时导出文字」就带上；结果显示文件名、段数、时长', async () => {
    setup();
    const w = mountIt();
    await menuPick(w, 'mm-clip-with-text');
    await w.find('[data-test="mm-clip-one-g2"]').trigger('click');
    await flushPromises();
    expect(calls).toEqual([['meeting.exportClips', { id: 'm1', segmentIds: ['g2'], withText: true }]]);
    expect(w.find('[data-test="mm-clip-result"]').text()).toContain('已导出 x.wav（1 段，时长 00:12）');
  });

  it('勾选：按发言人筛选后全选 = 这个人的全部发言；换回全部后选择还在；再勾一段；按时间顺序发出', async () => {
    setup();
    const w = mountIt();
    expect(w.find('[data-test="mm-clip-bar"]').exists()).toBe(false);
    await menuPick(w, 'mm-clip-select-toggle');
    const opts = w.findAll('[data-test="mm-clip-speaker"] option').map((o) => o.text());
    expect(opts).toEqual(['全部发言人（4 段）', '张三（2 段）', '李四（1 段）', '客户 王总（1 段）']);
    await w.find('[data-test="mm-clip-speaker"]').setValue('张三');
    expect(rowIds(w)).toEqual(['mm-seg-g1', 'mm-seg-g3']);
    expect(w.find('[data-test="mm-clip-all"]').text()).toBe('全选 张三 的 2 段');
    await w.find('[data-test="mm-clip-all"]').trigger('click');
    await w.find('[data-test="mm-clip-speaker"]').setValue('');
    expect(w.find('[data-test="mm-clip-count"]').text()).toBe('已选 2 段 · 共 00:20');
    await w.find('[data-test="mm-clip-pick-g4"]').setValue(true);
    expect(w.find('[data-test="mm-clip-export"]').text()).toBe('导出所选 3 段');
    await w.find('[data-test="mm-clip-export"]').trigger('click');
    await flushPromises();
    expect(calls).toEqual([['meeting.exportClips', { id: 'm1', segmentIds: ['g1', 'g3', 'g4'], withText: false }]]);
    await w.find('[data-test="mm-clip-clear"]').trigger('click');
    expect(w.find('[data-test="mm-clip-export"]').attributes('disabled')).toBeDefined();
  });

  it('保存框取消：不报错、不显示结果；主进程报错显示原因', async () => {
    setup(() => null);
    const w = mountIt();
    await w.find('[data-test="mm-clip-one-g1"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-clip-result"]').exists()).toBe(false);
    setup(() => { throw new Error('找不到这场会议的录音文件'); });
    await w.find('[data-test="mm-clip-one-g1"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-clip-error"]').text()).toContain('找不到这场会议的录音文件');
  });

  it('文字记录导入的会议：没有录音可导，工具条不出「⋯」，每段不出「导出这段」', async () => {
    setup();
    const w = mountIt({ audio: false });
    expect(w.find('[data-test="mm-minutes-more"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-clip-one-g1"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-clip-no-audio"]').exists()).toBe(false);
    expect(document.body.querySelector('[data-test="mm-clip-select-toggle"], [data-test="mm-minutes-export-audio"]')).toBeNull();
  });

  it('按时间顺序；对照转写原文：只有改过的段下面显示原文（默认不显示）', async () => {
    setup();
    const w = mountIt();
    expect(rowIds(w)).toEqual(['mm-seg-g1', 'mm-seg-g2', 'mm-seg-g3', 'mm-seg-g4']);
    const toggle = w.find('[data-test="mm-show-original"]');
    expect(toggle.element.parentElement!.textContent).toContain('对照转写原文（1 段改过）');
    expect(w.find('[data-test="mm-seg-orig-g1"]').exists()).toBe(false);
    await toggle.setValue(true);
    expect(w.find('[data-test="mm-seg-orig-g1"]').text()).toContain('张三第1段');
    expect(w.find('[data-test="mm-seg-orig-g2"]').exists()).toBe(false);
  });

  it('「我的发言」：只列自己的段；全选只选自己的；不出按发言人筛选', async () => {
    setup();
    const d = detail({ status: 'pending_confirm', confirmations: [{ personId: 'u1', status: 'pending' }, { personId: 'u2', status: 'pending' }] });
    const w = mountIt({ d });
    expect(w.find('[data-test="mm-minutes-mine"]').classes()).toContain('on');
    expect(rowIds(w)).toEqual(['mm-seg-g1', 'mm-seg-g3']);
    await menuPick(w, 'mm-clip-select-toggle');
    expect(w.find('[data-test="mm-clip-speaker"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-clip-all"]').text()).toBe('全选 2 段');
    await w.find('[data-test="mm-clip-all"]').trigger('click');
    await w.find('[data-test="mm-clip-export"]').trigger('click');
    await flushPromises();
    expect(calls).toEqual([['meeting.exportClips', { id: 'm1', segmentIds: ['g1', 'g3'], withText: false }]]);
    // 切到全部发言：按发言人筛选回来了
    await w.find('[data-test="mm-minutes-all"]').trigger('click');
    expect(w.find('[data-test="mm-clip-speaker"]').exists()).toBe(true);
    expect(rowIds(w)).toHaveLength(4);
  });

  it('纪要内容（view=topics）：按议题、全部发言；没有我的 / 全部切换、导出、对照原文', async () => {
    setup();
    const d = detail({ status: 'pending_confirm', confirmations: [{ personId: 'u1', status: 'pending' }] });
    const w = mountIt({ d, view: 'topics' });
    expect(w.find('[data-test="mm-topic-t1"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-minutes-mine"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-minutes-more"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-clip-select-toggle"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-minutes-export-audio"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-show-original"]').exists()).toBe(false);
    // 2.4.1：议题默认全部收起，点开才有段落
    expect(w.find('[data-test="mm-topic-t1"]').classes()).not.toContain('open');
    expect(w.find('[data-test="mm-seg-g2"]').exists()).toBe(false);
    await w.find('[data-test="mm-topic-t1"] .mm-topic__head').trigger('click');
    expect(w.find('[data-test="mm-clip-one-g1"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-seg-g2"]').exists()).toBe(true); // 别人的段也在
    // 刷新（数据变了）时点开过的议题保持展开
    await w.setProps({ detail: { ...d, meeting: { ...d.meeting } } });
    expect(w.find('[data-test="mm-topic-t1"]').classes()).toContain('open');
  });
});

describe('发言列表：会议环节变了，正在写的不丢（审查 R6）', () => {
  const edit = (w: VueWrapper, sid: string) => w.find(`[data-test="mm-seg-edit-${sid}"]`);
  const host = (status: string, confirmations: any[]) => { const d = detail({ status, confirmations }); d.my.isHost = true; return d; };

  it('别人在手机上确认了发言、会议进入终审：主持人正在改的那段还开着、文字还在', async () => {
    setup();
    const w = mountIt({ d: host('pending_confirm', [{ personId: 'u2', status: 'pending' }]) });
    await w.find('[data-test="mm-seg-modify-g2"]').trigger('click');
    await edit(w, 'g2').setValue('李四：接口周四前给到');
    // 李四在手机上确认 → 全员确认完，会议进入终审（主持人照样能改这段）
    await w.setProps({ detail: host('pending_review', [{ personId: 'u2', status: 'confirmed' }]) });
    expect(edit(w, 'g2').exists()).toBe(true);
    expect((edit(w, 'g2').element as HTMLTextAreaElement).value).toBe('李四：接口周四前给到');
  });

  it('退回原因写到一半、会议环节没变只是别的状态变了：还在；环节变成不能退回了才收起', async () => {
    setup();
    const w = mountIt({ d: host('pending_review', [{ personId: 'u1', status: 'confirmed' }, { personId: 'u2', status: 'confirmed' }]) });
    await w.find('[data-test="mm-seg-return-g2"]').trigger('click');
    await w.find('[data-test="mm-seg-return-note-g2"]').setValue('数字要核实');
    await w.setProps({ detail: host('pending_review', [{ personId: 'u1', status: 'pending' }, { personId: 'u2', status: 'confirmed' }]) });
    expect((w.find('[data-test="mm-seg-return-note-g2"]').element as HTMLInputElement).value).toBe('数字要核实');
    // 定稿了：不能再退回，收起；这段也不再是「编辑中」
    await w.setProps({ detail: host('finalized', [{ personId: 'u1', status: 'confirmed' }, { personId: 'u2', status: 'confirmed' }]) });
    expect(w.find('[data-test="mm-seg-return-note-g2"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-seg-g2"]').classes()).not.toContain('editing');
  });

  it('发言人正在改本人的段、会议进入终审（发言人不能再改）：编辑框收起', async () => {
    setup();
    const w = mountIt({ d: detail({ status: 'pending_confirm', confirmations: [{ personId: 'u1', status: 'pending' }] }) });
    await w.find('[data-test="mm-seg-modify-g1"]').trigger('click');
    expect(edit(w, 'g1').exists()).toBe(true);
    await w.setProps({ detail: detail({ status: 'pending_review', confirmations: [{ personId: 'u1', status: 'confirmed' }] }) });
    expect(edit(w, 'g1').exists()).toBe(false);
    expect(w.find('[data-test="mm-seg-g1"]').classes()).not.toContain('editing');
  });

  it('待指认时主持人正在改别人的一段，这时进入发言确认（默认会切到「我的发言」）：这段不从列表里消失，文字还在；没在改东西时照常切', async () => {
    setup();
    const confirming = [{ personId: 'u1', status: 'pending' }, { personId: 'u2', status: 'pending' }];
    const w = mountIt({ d: host('pending_assign', []) });
    await w.find('[data-test="mm-seg-modify-g2"]').trigger('click');
    await edit(w, 'g2').setValue('改到一半');
    await w.setProps({ detail: host('pending_confirm', confirming) });
    expect(edit(w, 'g2').exists()).toBe(true);
    expect((edit(w, 'g2').element as HTMLTextAreaElement).value).toBe('改到一半');
    expect(w.find('[data-test="mm-minutes-all"]').classes()).toContain('on');
    // 没有正在写的东西：环节变了照默认策略切到「我的发言」
    const w2 = mountIt({ d: host('pending_assign', []) });
    await w2.setProps({ detail: host('pending_confirm', confirming) });
    expect(w2.find('[data-test="mm-minutes-mine"]').classes()).toContain('on');
  });
});
