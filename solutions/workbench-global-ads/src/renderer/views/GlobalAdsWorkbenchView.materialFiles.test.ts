// @vitest-environment happy-dom
/**
 * 第 3 步「多选素材文件」（真实挂载）：选中的文件经 getPathForFile 取真实路径，
 * 素材目录换成它们所在的文件夹，图片成片只用选中的这几张（materialFiles）。
 *
 * 修前：多选文件拿不到绝对路径，第 5 步提示「请选择素材所在的文件夹」；
 * 若之前选过别的文件夹，还会悄悄用那个文件夹里的图出片。
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';

const holder = vi.hoisted(() => ({
  notif: {
    info: vi.fn(), success: vi.fn(), warn: vi.fn(), error: vi.fn(), fromException: vi.fn(),
  },
}));

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock('../stores/notification', () => ({
  useNotificationStore: () => holder.notif,
}));
vi.mock('../i18n', async (importOriginal) => ({ ...(await importOriginal<typeof import('../i18n')>()),
  t: (s: string, _p?: any) => s,
}));
vi.mock('../composables/useNativeBrowserModalLock', () => ({
  createNativeBrowserModalLock: () => ({ set: vi.fn(), release: vi.fn() }),
}));
vi.mock('../components/AutomationOpsConsole.vue', () => ({
  default: { name: 'AutomationOpsConsole', template: '<div class="aoc-stub" />' },
}));

import GlobalAdsWorkbenchView from './GlobalAdsWorkbenchView.vue';
import {
  adsPublishBusyId, adsPublishRuns, adsGenActive, adsGenNodes, adsGenMessage,
  adsGenPreviewPath, adsRunInterrupted, adsRunStartedAt,
} from '../composables/adsRunState';

const flush = () => new Promise((r) => setTimeout(r, 0));
const flushMany = async (rounds = 8) => { for (let i = 0; i < rounds; i += 1) await flush(); };

const cancelSlideshow = vi.fn(async () => ({ ok: true }));

function installApi(slideshow: (...args: any[]) => Promise<any>) {
  (window as any).electronAPI = {
    mediaModel: {
      get: vi.fn(async () => ({
        kinds: [
          {
            kind: 'video', label: '视频生成', activeProvider: 'seedance',
            providers: [{ id: 'seedance', label: 'Seedance', configured: true, keys: [] }],
          },
          { kind: 'tts', label: 'TTS', activeProvider: null, providers: [] },
        ],
      })),
      save: vi.fn(async () => ({})),
    },
    workbenches: {
      globalAds: {
        status: vi.fn(async () => ({ regionAllowed: true })),
        platforms: vi.fn(async () => ([
          { platform: 'facebook', configured: true, enabled: true, mode: 'web', webLogin: { state: 'ready' } },
        ])),
        audit: vi.fn(async () => ({ entries: [] })),
        publish: vi.fn(async () => ({ success: true })),
      },
    },
    globalAdsRun: {
      save: vi.fn(async () => ({})),
      load: vi.fn(async () => ({ state: null })),
      onSlideshowProgress: vi.fn(() => () => {}),
      slideshow: vi.fn(slideshow),
      cancelSlideshow,
    },
    solution: {
      pickFolder: vi.fn(async () => ''),
      listMediaDir: vi.fn(async (dir: string) => ({ ok: true, dir, files: [{ name: 'a.jpg', path: `${dir}/a.jpg`, kind: 'image' }] })),
      inspectMedia: vi.fn(async () => ({ ok: true })),
      previewMedia: vi.fn(async () => ({ ok: false })),
    },
    listOpenclawCronJobs: vi.fn(async () => []),
    saveOpenclawCronJobs: vi.fn(async () => ({})),
    saveWorkflow: vi.fn(async () => ({})),
    runWorkflow: vi.fn(async () => ({})),
    llmOneshot: vi.fn(async () => ({ text: '' })),
    getPathForFile: (file: File) => `/Users/me/新素材/${file.name}`,
  };
}


// 预览缩略图在测试 DOM 里加载不出来：让图片立刻报加载失败（缩略图留空），流程照常往下走
class FailingImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  set src(_value: string) { setTimeout(() => this.onerror?.(), 0); }
}
(globalThis as any).Image = FailingImage;
if (!URL.createObjectURL) (URL as any).createObjectURL = () => 'blob:test';

function pick(wrapper: ReturnType<typeof mount>, names: string[]) {
  const input = wrapper.find('input.file-input:not([webkitdirectory])');
  const files = names.map((name) => new File(['x'], name, { type: name.endsWith('.mp4') ? 'video/mp4' : 'image/jpeg' }));
  Object.defineProperty(input.element, 'files', { value: files, configurable: true });
  return input.trigger('change');
}

describe('GlobalAdsWorkbenchView 多选素材文件', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    adsPublishBusyId.value = '';
    adsPublishRuns.value = [];
    adsGenActive.value = false;
    adsGenNodes.value = [];
    adsGenMessage.value = '';
    adsGenPreviewPath.value = '';
    adsRunInterrupted.value = false;
    adsRunStartedAt.value = 0;
    // 之前选过别的素材文件夹
    localStorage.setItem('totalclaw:global-ads-material-dir:v1', '/Users/me/旧素材');
  });

  it('素材目录换成选中文件所在的文件夹，图片成片只用选中的图片', async () => {
    const slideshow = vi.fn(async () => ({ ok: false, cancelled: true, error: '已取消' }));
    installApi(slideshow);
    const wrapper = mount(GlobalAdsWorkbenchView, {
      global: { mocks: { $t: (s: string, _p?: any) => s }, stubs: { Teleport: true } },
    });
    await flushMany();
    await pick(wrapper, ['1.jpg', '2.jpg', 'clip.mp4']);
    await flushMany();
    expect(localStorage.getItem('totalclaw:global-ads-material-dir:v1')).toBe('/Users/me/新素材');

    await wrapper.findAll('.ps-modes button')[0].trigger('click');
    await flushMany(2);
    await wrapper.find('.run-button').trigger('click');
    await flushMany();
    expect(slideshow).toHaveBeenCalledTimes(1);
    const payload = (slideshow.mock.calls[0] as any[])[0];
    expect(payload.materialDir).toBe('/Users/me/新素材');
    expect(payload.materialFiles).toEqual(['/Users/me/新素材/1.jpg', '/Users/me/新素材/2.jpg']);
    wrapper.unmount();
  });

  it('取不到真实路径时清掉旧的素材目录，不悄悄用上一次的文件夹', async () => {
    installApi(async () => ({ ok: true }));
    (window as any).electronAPI.getPathForFile = () => '';
    const wrapper = mount(GlobalAdsWorkbenchView, {
      global: { mocks: { $t: (s: string, _p?: any) => s }, stubs: { Teleport: true } },
    });
    await flushMany();
    await pick(wrapper, ['1.jpg']);
    await flushMany();
    expect(localStorage.getItem('totalclaw:global-ads-material-dir:v1')).toBe('');
    wrapper.unmount();
  });

  it('导航里不显示「场景执行台」', async () => {
    installApi(async () => ({ ok: true }));
    const wrapper = mount(GlobalAdsWorkbenchView, {
      global: { mocks: { $t: (s: string, _p?: any) => s }, stubs: { Teleport: true } },
    });
    await flushMany();
    const tabs = wrapper.findAll('.ads-tabs button').map((b) => b.text());
    expect(tabs).toContain('投放工作区');
    expect(tabs.some((text) => text.includes('场景执行台'))).toBe(false);
    wrapper.unmount();
  });
});
