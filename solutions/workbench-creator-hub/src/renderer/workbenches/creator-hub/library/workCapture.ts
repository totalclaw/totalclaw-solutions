/**
 * 链接下载 · 在你本人登录的内置浏览器里打开作品页并读出主内容（渲染层）。
 *
 * 打开 / 等页面稳定用公共的 capturePage；之后轮询只读脚本 WORK_MEDIA_SCRIPT 等主内容出来（视频地址或图片），
 * 最后再读一次页面文字快照，保证「页面地址 / 文字 / 媒体」是同一时刻的同一页（防止自动连播跳到下一条）。
 */
import { t as i18nT } from '../../../i18n';
import type { PageCapture } from '../../../../shared/creatorHub/types';
import { CAPTURE_SCRIPT, capturePage } from '../pageIo';
import { WORK_MEDIA_SCRIPT } from './workScript';

export interface WorkExtraRaw {
  url: string;
  items: Array<{ type: 'video' | 'image'; src: string }>;
  cover: string;
  title: string;
  mainType: string;
  hints: { links: Array<[string, string]>; texts: string[]; meta: string[] };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function evalIn(contextId: string, expression: string): Promise<any> {
  const t = (window as any).electronAPI?.browserTabs;
  if (!t?.command) throw new Error(i18nT('内置浏览器接口不可用'));
  const res = await t.command({ contextId, command: 'eval', args: [expression] });
  if (res?.success === false) throw new Error(String(res?.error || i18nT('浏览器操作失败')));
  const raw = res?.data?.result;
  if (typeof raw !== 'string') return raw ?? null;
  try { return JSON.parse(raw); } catch { return raw; }
}

function samePath(a: string, b: string): boolean {
  try {
    const x = new URL(a);
    const y = new URL(b);
    return x.origin === y.origin && x.pathname.replace(/\/+$/, '') === y.pathname.replace(/\/+$/, '');
  } catch {
    return false;
  }
}

export async function captureWork(opts: {
  contextId: string;
  /** 不给 = 读这个标签当前停着的页面 */
  url?: string;
  expectVideo: boolean;
  onStage?: (text: string) => void;
  cancelled?: () => boolean;
}): Promise<{ page: PageCapture; extra: WorkExtraRaw }> {
  opts.onStage?.(opts.url ? i18nT('正在打开作品页…') : i18nT('正在读取当前页面…'));
  await capturePage({ browser: 'embedded', contextId: opts.contextId, ...(opts.url ? { url: opts.url } : {}), waitVideo: opts.expectVideo, timeoutMs: opts.expectVideo ? 20_000 : 15_000 });
  opts.onStage?.(i18nT('正在找页面上的视频 / 图片…'));
  let extra: WorkExtraRaw | null = null;
  for (let i = 0; i < 8; i += 1) {
    if (opts.cancelled?.()) break;
    const v = await evalIn(opts.contextId, WORK_MEDIA_SCRIPT).catch(() => null);
    if (v && typeof v === 'object') extra = v as WorkExtraRaw;
    const plain = extra?.items?.some((it) => /^https?:/i.test(String(it.src || '')));
    const blobOnly = !!extra?.items?.length && !plain;
    if (plain || (blobOnly && i >= 3)) break;
    await sleep(1500);
  }
  const page = await evalIn(opts.contextId, CAPTURE_SCRIPT);
  if (!page || typeof page !== 'object') throw new Error(i18nT('没能读到页面内容'));
  if (!extra) extra = { url: String((page as PageCapture).url || ''), items: [], cover: '', title: '', mainType: '', hints: { links: [], texts: [], meta: [] } };
  if (extra.url && !samePath(extra.url, String((page as PageCapture).url || ''))) {
    throw new Error(i18nT('页面在读取时跳到了别的作品（可能是自动连播）：请在浏览器里暂停后点「按当前页面保存」'));
  }
  return { page: page as PageCapture, extra };
}
