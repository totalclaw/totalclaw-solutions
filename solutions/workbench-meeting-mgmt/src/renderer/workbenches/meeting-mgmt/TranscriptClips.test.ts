// @vitest-environment happy-dom
/**
 * 2.0.13「转写原文」按发言导出：每段「导出这段」；勾选多段（按发言人筛选后全选、选择跨筛选保留），按时间顺序发给主进程；
 * 「同时导出文字」；保存框取消不报；文字记录会议没有录音时按钮置灰并说明。
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import TranscriptClips from './TranscriptClips.vue';
import { clipSelectionSec, speakerGroups, visibleSegments } from './pagesLogic';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));

function detail() {
  return {
    meeting: {
      id: 'm1', title: '周例会', status: 'pending_confirm',
      files: [{ id: 'f1', name: 'a.m4a', kind: 'audio', path: '/x/a.m4a', size: 1, uploadedAt: 1 }],
      speakers: [{ label: 'S1', personId: 'u1' }, { label: 'S2', personId: 'u2' }, { label: 'S3', kind: 'external', externalName: '客户 王总' }],
      segments: [
        { id: 'g3', start: 30, end: 40, speakerLabel: 'S1', text: '张三第二段' },
        { id: 'g1', start: 0, end: 10, speakerLabel: 'S1', text: '张三第一段' },
        { id: 'g2', start: 12, end: 20, speakerLabel: 'S2', text: '李四' },
        { id: 'g4', start: 45, end: 47, speakerLabel: 'S3', text: '客户' },
      ],
    },
    names: { u1: { name: '张三', deptName: '' }, u2: { name: '李四', deptName: '' } },
    my: { isHost: true, isSpeaker: true, isPlanOwner: false, myLabels: [], confirmRev: 0 },
  } as any;
}

let calls: Array<[string, any]> = [];
let wrappers: VueWrapper[] = [];
function setup(reply: (p: any) => unknown = (p) => ({ path: '/out/x.wav', name: 'x.wav', segments: p.segmentIds.length, durationSec: 12.5, from: 'original' })) {
  calls = [];
  (window as any).electronAPI = { workbenches: { meetingMgmt: { invoke: vi.fn(async (a: string, p: any) => { calls.push([a, p]); return reply(p); }), onEvent: () => () => {} } } };
}
function mountIt(hasAudio = true) {
  const w = mount(TranscriptClips, { props: { d: detail(), hasAudio }, global: { plugins: [createPinia()], mocks: { $t } } });
  wrappers.push(w);
  return w;
}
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

describe('转写原文：按发言导出', () => {
  it('导出这段：只发这一段；勾了「同时导出文字」就带上；结果显示文件名、段数、时长', async () => {
    setup();
    const w = mountIt();
    await w.find('[data-test="mm-clip-with-text"]').setValue(true);
    await w.find('[data-test="mm-clip-one-g2"]').trigger('click');
    await flushPromises();
    expect(calls).toEqual([['meeting.exportClips', { id: 'm1', segmentIds: ['g2'], withText: true }]]);
    expect(w.find('[data-test="mm-clip-result"]').text()).toContain('已导出 x.wav（1 段，时长 00:12）');
  });

  it('勾选：按发言人筛选后全选 = 这个人的全部发言；换回全部后选择还在；再勾一段；按时间顺序发出', async () => {
    setup();
    const w = mountIt();
    expect(w.find('[data-test="mm-clip-bar"]').exists()).toBe(false);
    await w.find('[data-test="mm-clip-select-toggle"]').trigger('click');
    const opts = w.findAll('[data-test="mm-clip-speaker"] option').map((o) => o.text());
    expect(opts).toEqual(['全部发言人（4 段）', '张三（2 段）', '李四（1 段）', '客户 王总（1 段）']);
    await w.find('[data-test="mm-clip-speaker"]').setValue('张三');
    expect(w.findAll('[data-test^="mm-clip-row-"]').map((r) => r.attributes('data-test'))).toEqual(['mm-clip-row-g1', 'mm-clip-row-g3']);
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

  it('文字记录导入的会议：导出按钮置灰并说明原因', async () => {
    setup();
    const w = mountIt(false);
    expect(w.find('[data-test="mm-clip-no-audio"]').text()).toContain('文字记录导入的，没有录音可以导出');
    expect(w.find('[data-test="mm-clip-one-g1"]').attributes('disabled')).toBeDefined();
    expect(w.find('[data-test="mm-clip-one-g1"]').attributes('title')).toContain('没有录音');
    expect(w.find('[data-test="mm-clip-select-toggle"]').attributes('disabled')).toBeDefined();
    expect(w.find('[data-test="mm-clip-with-text"]').attributes('disabled')).toBeDefined();
    expect(w.find('[data-test="mm-transcript-export-audio"]').exists()).toBe(false);
  });
});
