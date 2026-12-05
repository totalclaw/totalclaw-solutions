// @vitest-environment happy-dom
/**
 * 会议工作台弹窗的遮罩（2026-12-02）：--color-scrim 是「压暗用的不透明底色」，直接当背景会把整页盖成一块深色
 * （任务详情 / 指认发言人 / 新建会议弹窗都出过这个问题）。遮罩要和 App 其它弹窗一样半透明、能看到后面的页面。
 * 2026-12-05 起也在这里核对「新建会议」弹窗不会被误关（拖选文字拖到遮罩上松手、输入法拼字时按 Esc）。
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import MeetingCreateDialog from './MeetingCreateDialog.vue';
import ProjectCreateDialog from './ProjectCreateDialog.vue';
import { mmBoot } from './shared';
import { clearPeopleCache } from './meetingUi';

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

describe('新建会议弹窗：填到一半不会被误关（审查 R8）', () => {
  const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));
  let wrappers: VueWrapper[] = [];
  async function mountDialog() {
    const invoke = vi.fn(async (action: string) => (action === 'project.list' ? [{ id: 'p1', name: 'A2 量产导入项目', status: 'active' }] : action === 'people.list' ? { depts: [], people: [] } : {}));
    (window as any).electronAPI = { workbenches: { meetingMgmt: { invoke, onEvent: () => () => {} } } };
    const w = mount(MeetingCreateDialog, { attachTo: document.body, global: { plugins: [createPinia()], mocks: { $t }, stubs: { teleport: true } } });
    wrappers.push(w);
    await flushPromises();
    return w;
  }
  afterEach(() => {
    wrappers.forEach((w) => w.unmount());
    wrappers = [];
    delete (window as any).electronAPI;
    clearPeopleCache();
  });

  it('在输入框里按下鼠标拖选文字、拖到遮罩上松手：不关；在遮罩上按下并松开才关', async () => {
    const w = await mountDialog();
    const overlay = w.find('[data-test="mm-create-dialog"]');
    const title = w.find('[data-test="mm-create-title"]');
    await title.setValue('A2 量产导入第 5 次周例会');
    // 输入框里按下、遮罩上松开：浏览器把 click 派给两者的共同祖先，也就是遮罩
    await title.trigger('mousedown');
    await overlay.trigger('mouseup');
    await overlay.trigger('click');
    expect(w.emitted('close')).toBeUndefined();
    // 反过来（遮罩上按下、拖进弹窗里松开）也不关；紧接着再从输入框拖到遮罩，上一次按在遮罩上的记录不能留到这一次
    await overlay.trigger('mousedown');
    await title.trigger('mouseup');
    await overlay.trigger('click');
    await title.trigger('mousedown');
    await overlay.trigger('mouseup');
    await overlay.trigger('click');
    expect(w.emitted('close')).toBeUndefined();
    expect((title.element as HTMLInputElement).value).toBe('A2 量产导入第 5 次周例会');
    // 真的点遮罩：关
    await overlay.trigger('mousedown');
    await overlay.trigger('mouseup');
    await overlay.trigger('click');
    expect(w.emitted('close')).toHaveLength(1);
  });

  it('输入法拼字时按 Esc（取消候选字）不关弹窗；平时按 Esc 关', async () => {
    const w = await mountDialog();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', isComposing: true }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 229 }));
    expect(w.emitted('close')).toBeUndefined();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(w.emitted('close')).toHaveLength(1);
  });
});

describe('新建项目弹窗：填到一半不会被误关（审查 R8；外壳是宿主的通用弹层 TModal）', () => {
  const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));
  let w: VueWrapper | null = null;
  afterEach(() => {
    w?.unmount();
    w = null;
    delete (window as any).electronAPI;
    mmBoot.value = null;
  });

  it('表单里按下鼠标拖到遮罩上松手、拼字时按 Esc：不关；平时按 Esc、点遮罩、点 ×、点取消：照常关', async () => {
    mmBoot.value = { me: { person: { id: 'u1', name: '林晓', deptId: 'd1' }, isAdmin: true, canCreateProject: true } } as any;
    (window as any).electronAPI = { workbenches: { meetingMgmt: { invoke: vi.fn(async () => ({ depts: [], people: [] })), onEvent: () => () => {} } } };
    w = mount(ProjectCreateDialog, { props: { open: true }, attachTo: document.body, global: { plugins: [createPinia()], mocks: { $t }, stubs: { teleport: true } } });
    await flushPromises();
    const overlay = w.find('.tm-overlay');
    const name = w.find('[data-test="mm-pc-name"]');
    const closes = () => w!.emitted('close')?.length ?? 0;
    await name.setValue('A3 试产项目');
    // 名称框里按下、拖到遮罩上松开：click 落在遮罩上
    await name.trigger('mousedown');
    await overlay.trigger('mouseup');
    await overlay.trigger('click');
    expect(closes()).toBe(0);
    // 拼字时按 Esc 取消候选字
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', isComposing: true }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 229 }));
    expect(closes()).toBe(0);
    expect((name.element as HTMLInputElement).value).toBe('A3 试产项目');
    // 该关的照常关：平时按 Esc
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(closes()).toBe(1);
    // 点遮罩（按下、松开都在遮罩上）
    await name.trigger('mousedown');
    await name.trigger('mouseup');
    await overlay.trigger('mousedown');
    await overlay.trigger('mouseup');
    await overlay.trigger('click');
    expect(closes()).toBe(2);
    // 刚在表单里点过，再去点右上角 ×
    await name.trigger('mousedown');
    await name.trigger('mouseup');
    await w.find('.tm-close').trigger('mousedown');
    await w.find('.tm-close').trigger('click');
    expect(closes()).toBe(3);
    // 刚在表单里点过，再点「取消」
    await name.trigger('mousedown');
    await w.findAll('.ss-btn').find((b) => b.text() === '取消')!.trigger('click');
    expect(closes()).toBe(4);
  });
});
