/**
 * 会议工作台弹窗的遮罩（2026-12-02）：--color-scrim 是「压暗用的不透明底色」，直接当背景会把整页盖成一块深色
 * （任务详情 / 指认发言人 / 新建会议弹窗都出过这个问题）。遮罩要和 App 其它弹窗一样半透明、能看到后面的页面。
 */
import { describe, expect, it } from 'vitest';

const sources = import.meta.glob('./*.vue', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

describe('弹窗遮罩', () => {
  it('没有直接把 --color-scrim 当背景的遮罩（要按 App 统一遮罩半透明）', () => {
    const bad = Object.entries(sources)
      .filter(([, src]) => /background:\s*var\(--color-scrim\b/.test(src))
      .map(([f]) => f);
    expect(bad).toEqual([]);
  });

  it('三个会议弹窗的遮罩都用 App 统一的半透明遮罩，类名以 -overlay 结尾（内置浏览器会让出位置）', () => {
    for (const f of ['./TaskDetailDialog.vue', './SpeakerAssignDialog.vue', './MeetingCreateDialog.vue']) {
      const src = sources[f];
      expect(src, f).toBeTruthy();
      expect(src, f).toMatch(/-overlay\s*\{[^}]*background:\s*color-mix\(in srgb, var\(--color-bg-overlay\) 88%, #101326 12%\)/);
    }
  });
});
