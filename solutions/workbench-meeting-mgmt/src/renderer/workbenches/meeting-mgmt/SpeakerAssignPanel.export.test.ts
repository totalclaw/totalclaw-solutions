// @vitest-environment happy-dom
/**
 * 2.0.15「指认发言人」每位发言人旁的「导出」：导出这个人的全部片段（按时间顺序、同一条 meeting.exportClips 通道），
 * 保存框取消不报；文字记录导入的会议（没有录音）按钮置灰并说明原因；导出失败显示原因。
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import SpeakerAssignPanel from './SpeakerAssignPanel.vue';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));

function detail(withAudio = true) {
  return {
    meeting: {
      id: 'm1', title: '周例会', status: 'pending_assign', hostId: 'u1', attendeeIds: ['u1', 'u2'],
      files: withAudio ? [{ id: 'f1', name: 'a.m4a', kind: 'audio', path: '/x/a.m4a', size: 1, uploadedAt: 1 }] : [{ id: 'f1', name: 'a.txt', kind: 'text', path: '/x/a.txt', size: 1, uploadedAt: 1 }],
      speakers: [{ label: 'S1', personId: 'u1', matchedBy: 'voiceprint', score: 0.7 }, { label: 'S2' }, { label: 'S3' }],
      segments: [
        { id: 'g5', start: 50, end: 55, speakerLabel: 'S2', text: '第三段' },
        { id: 'g1', start: 0, end: 10, speakerLabel: 'S1', text: '主持人' },
        { id: 'g2', start: 12, end: 20, speakerLabel: 'S2', text: '第一段' },
        { id: 'g4', start: 30, end: 35, speakerLabel: 'S2', text: '第二段' },
        { id: 'g3', start: 21, end: 25, speakerLabel: 'S3', text: '别人' },
      ],
    },
    projectStatus: 'active',
    names: { u1: { name: '张三', deptName: '' }, u2: { name: '李四', deptName: '' } },
    my: { isHost: true, isSpeaker: true, isPlanOwner: false, myLabels: [], confirmRev: 0 },
  } as any;
}

let calls: Array<[string, any]> = [];
let wrappers: VueWrapper[] = [];
function setup(exportReply: (p: any) => unknown) {
  calls = [];
  (window as any).electronAPI = {
    workbenches: {
      meetingMgmt: {
        invoke: vi.fn(async (a: string, p: any) => {
          calls.push([a, p]);
          if (a === 'meeting.exportClips') return exportReply(p);
          return { depts: [], people: [] };
        }),
        onEvent: () => () => {},
      },
    },
  };
}
function mountIt(withAudio = true) {
  const w = mount(SpeakerAssignPanel, { props: { detail: detail(withAudio) }, global: { plugins: [createPinia()], mocks: { $t } } });
  wrappers.push(w);
  return w;
}
afterEach(() => { wrappers.forEach((w) => w.unmount()); wrappers = []; });

describe('指认发言人：按发言人导出录音', () => {
  it('导出 S2：只发 S2 的全部片段、按时间顺序；不带文字；结果显示文件名与段数', async () => {
    setup((p) => ({ path: '/out/x.wav', name: '周例会_未识别 S2_所选3段.wav', segments: p.segmentIds.length, durationSec: 18, from: 'original' }));
    const w = mountIt();
    await flushPromises();
    await w.find('[data-test="mm-speaker-export-S2"]').trigger('click');
    await flushPromises();
    const ex = calls.filter(([a]) => a === 'meeting.exportClips');
    expect(ex).toHaveLength(1);
    expect(ex[0]![1]).toEqual({ id: 'm1', segmentIds: ['g2', 'g4', 'g5'], withText: false });
    expect(w.find('[data-test="mm-speaker-export-result"]').text()).toContain('周例会_未识别 S2_所选3段.wav');
    expect(w.find('[data-test="mm-speaker-export-result"]').text()).toContain('3');
  });

  it('只有一段的人也能导出，不混进别人的段', async () => {
    setup((p) => ({ path: '/out/y.wav', name: 'y.wav', segments: p.segmentIds.length, durationSec: 4 }));
    const w = mountIt();
    await flushPromises();
    await w.find('[data-test="mm-speaker-export-S3"]').trigger('click');
    await flushPromises();
    expect(calls.find(([a]) => a === 'meeting.exportClips')![1].segmentIds).toEqual(['g3']);
  });

  it('保存框取消（主进程回 null）：不报错、不显示结果', async () => {
    setup(() => null);
    const w = mountIt();
    await flushPromises();
    await w.find('[data-test="mm-speaker-export-S2"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-speaker-export-result"]').exists()).toBe(false);
    expect(w.find('.ss-note.danger').exists()).toBe(false);
  });

  it('导出失败：显示主进程给的原因', async () => {
    setup(() => { throw new Error('会议正在处理中，处理完再导出'); });
    const w = mountIt();
    await flushPromises();
    await w.find('[data-test="mm-speaker-export-S2"]').trigger('click');
    await flushPromises();
    expect(w.find('.ss-note.danger').text()).toContain('会议正在处理中');
  });

  it('文字记录导入的会议没有录音：按钮置灰并说明，点了也不发', async () => {
    setup(() => ({ name: 'z.wav', segments: 1, durationSec: 1 }));
    const w = mountIt(false);
    await flushPromises();
    const btn = w.find('[data-test="mm-speaker-export-S2"]');
    expect(btn.attributes('disabled')).toBeDefined();
    expect(btn.attributes('title')).toContain('没有录音');
    await btn.trigger('click');
    await flushPromises();
    expect(calls.some(([a]) => a === 'meeting.exportClips')).toBe(false);
  });
});
