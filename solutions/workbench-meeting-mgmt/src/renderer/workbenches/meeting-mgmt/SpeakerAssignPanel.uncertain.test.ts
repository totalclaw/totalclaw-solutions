// @vitest-environment happy-dom
/**
 * 2026-12-04「分不清是谁的零散短句」槽位（diarize 4b）：指认发言人里这一组带「零散短句」标签，
 * 没处理时提示主持人逐段试听、在纪要里逐段改，都是杂音就整组标无效；处理掉以后只留标签不再提示；普通未识别发言人没有这些。
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import SpeakerAssignPanel from './SpeakerAssignPanel.vue';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));

function detail(strayResolved = false) {
  return {
    meeting: {
      id: 'm1', title: '周例会', status: 'pending_assign', hostId: 'u1', attendeeIds: ['u1', 'u2'],
      files: [{ id: 'f1', name: 'a.m4a', kind: 'audio', path: '/x/a.m4a', size: 1, uploadedAt: 1 }],
      speakers: [
        { label: 'S1', personId: 'u1', matchedBy: 'voiceprint', score: 0.7 },
        { label: 'S2' },
        strayResolved ? { label: 'S3', uncertain: true, kind: 'ignored', matchedBy: 'manual' } : { label: 'S3', uncertain: true },
      ],
      segments: [
        { id: 'g1', start: 0, end: 10, speakerLabel: 'S1', text: '主持人' },
        { id: 'g2', start: 12, end: 20, speakerLabel: 'S2', text: '第一段' },
        { id: 'g3', start: 21, end: 22, speakerLabel: 'S3', text: '嗯' },
        { id: 'g4', start: 40, end: 41, speakerLabel: 'S3', text: '对对' },
      ],
    },
    projectStatus: 'active',
    names: { u1: { name: '张三', deptName: '' }, u2: { name: '李四', deptName: '' } },
    my: { isHost: true, isSpeaker: true, isPlanOwner: false, myLabels: [], confirmRev: 0 },
  } as any;
}

let wrappers: VueWrapper[] = [];
function mountIt(strayResolved = false) {
  (window as any).electronAPI = { workbenches: { meetingMgmt: { invoke: vi.fn(async () => ({ depts: [], people: [] })), onEvent: () => () => {} } } };
  const w = mount(SpeakerAssignPanel, { props: { detail: detail(strayResolved) }, global: { plugins: [createPinia()], mocks: { $t } } });
  wrappers.push(w);
  return w;
}
afterEach(() => { wrappers.forEach((w) => w.unmount()); wrappers = []; });

describe('指认发言人：分不清是谁的零散短句', () => {
  it('零散短句组带标签和逐段核对提示，仍可整组标无效；普通未识别的 S2 没有', async () => {
    const w = mountIt();
    await flushPromises();
    expect(w.find('[data-test="mm-speaker-uncertain-S3"]').text()).toBe('零散短句');
    const hint = w.find('[data-test="mm-speaker-uncertain-hint-S3"]');
    expect(hint.exists()).toBe(true);
    expect(hint.text()).toContain('逐段');
    expect(hint.text()).toContain('无效');
    expect(w.find('[data-test="mm-speaker-mode-ignored-S3"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-speaker-uncertain-S2"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-speaker-uncertain-hint-S2"]').exists()).toBe(false);
  });

  it('零散短句组处理掉以后（标成无效）：留标签，不再提示', async () => {
    const w = mountIt(true);
    await flushPromises();
    expect(w.find('[data-test="mm-speaker-uncertain-S3"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-speaker-uncertain-hint-S3"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-speaker-ign-S3"]').exists()).toBe(true);
  });
});
