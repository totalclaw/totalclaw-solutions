/**
 * 视频二创 · 渲染层小工具：主进程动作的类型、长动作 / 渲染进任务队列、本机媒体地址。
 */
import { t as i18nT } from '../../../i18n';
import { TaskCancelled, type HubContext } from '../console/hubContext';
import { hub } from '../shared';
import type { Aspect, BrandKit, ProjectSummary, Recipe, RemixProject, TargetPlatform } from '../../../../main/services/creatorHub/remix/model';
import type { RenderRecord, VoiceProfile } from '../../../../main/services/creatorHub/remix/store';
import type { EncoderProbe } from '../../../../main/services/creatorHub/remix/encoders';

export type { Aspect, BrandKit, ProjectSummary, Recipe, RemixProject, RenderRecord, TargetPlatform };
export type PublicVoice = Omit<VoiceProfile, 'sample'>;

export interface RemixListing {
  projects: ProjectSummary[];
  recipes: Recipe[];
  brandKits: BrandKit[];
  voices: PublicVoice[];
  renders: RenderRecord[];
  settings: { encoder: string; probe?: EncoderProbe; jianyingDir: string; brollDir: string };
  tools: { ok: boolean; legacy: boolean; major: number };
  tts: { hifi: boolean; reason?: string };
  keys: { elevenlabs: '' | 'saved' | 'env'; minimax: '' | 'saved' | 'env'; canSeal: boolean };
  platform: string;
  declaration: string;
}

export function rx<T = any>(action: string, payload?: unknown): Promise<T> {
  return hub<T>(`remix.${action}`, payload);
}

/** 本机媒体 → 界面可播放地址（宿主 totalclaw-media 协议，支持拖进度条） */
export function mediaUrl(absPath: string | undefined | null): string {
  const p = String(absPath || '');
  return p ? `totalclaw-media://local/${encodeURIComponent(p)}` : '';
}
/** 浏览器能直接播的视频（mkv / avi 只能出片，界面里不能预览） */
export function playable(p: string): boolean {
  return /\.(mp4|m4v|mov|webm)$/i.test(p);
}
export function isImage(p: string): boolean {
  return /\.(jpe?g|png|webp|gif|bmp)$/i.test(p);
}
export function baseName(p: string): string {
  return String(p || '').split(/[\\/]/).pop() || '';
}
export function fmtSec(sec: number): string {
  const s = Math.max(0, sec || 0);
  const m = Math.floor(s / 60);
  return `${m}:${(s - m * 60).toFixed(1).padStart(4, '0')}`;
}
export function fmtBytes(n: number): string {
  const b = Number(n) || 0;
  if (b < 1024 ** 2) return `${(b / 1024).toFixed(0)} KB`;
  if (b < 1024 ** 3) return `${(b / 1024 ** 2).toFixed(1)} MB`;
  return `${(b / 1024 ** 3).toFixed(2)} GB`;
}
export function newOpId(): string {
  return `op${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}
/** 拖进来的文件 → 本机绝对路径 */
export function droppedPaths(ev: DragEvent): string[] {
  const getPath = (window as any).electronAPI?.getPathForFile as ((x: File) => string) | undefined;
  return [...(ev.dataTransfer?.files || [])].map((f) => (getPath ? getPath(f) : (f as any).path || '')).filter(Boolean);
}

/**
 * 长动作（识别、配音、译制、看片…）：进任务队列，阶段经 remix.op 事件回来；队列里点取消 → 通知主进程停。
 */
export async function runOp<T>(ctx: HubContext, title: string, action: string, payload: Record<string, unknown>, ref?: string): Promise<T> {
  const opId = newOpId();
  return ctx.runTask({ type: 'remix.render', title, ref, page: 'remix' }, async (t) => {
    const off = ctx.on('remix.op', (e: any) => { if (e?.opId === opId) t.stage(String(e.stage || ''), Number(e.progress) || 0); });
    const timer = setInterval(() => { if (t.cancelled()) void rx('cancel', { id: opId }).catch(() => {}); }, 700);
    try {
      return await rx<T>(action, { ...payload, opId });
    } catch (e) {
      // 取消时主进程那边是被强行停掉的子进程报错：统一按取消处理
      if (t.cancelled()) throw new TaskCancelled();
      throw e;
    } finally {
      clearInterval(timer);
      off();
    }
  });
}

/**
 * 渲染：主进程排队一次跑一个；这里进任务队列、跟进度，结束后返回最终记录。
 */
export async function runRender(ctx: HubContext, project: Pick<RemixProject, 'id' | 'name'>, kind: 'full' | 'preview', at = 0): Promise<RenderRecord> {
  const title = kind === 'preview' ? i18nT('二创试看：{p0}', { p0: project.name }) : i18nT('二创渲染：{p0}', { p0: project.name });
  return ctx.runTask({ type: 'remix.render', title, ref: project.id, page: 'remix', estimateSec: kind === 'preview' ? 15 : 120 }, async (t) => {
    const rec = await rx<RenderRecord>('render', { id: project.id, kind, at });
    return new Promise<RenderRecord>((resolve, reject) => {
      let finished = false;
      const finish = (r: RenderRecord) => {
        if (finished) return;
        finished = true;
        off();
        clearInterval(timer);
        if (r.state === 'done') resolve(r);
        else if (r.state === 'cancelled') reject(t.cancelled() ? new TaskCancelled() : new Error(i18nT('已取消')));
        else reject(new Error(r.error || i18nT('渲染失败')));
      };
      const off = ctx.on('remix.progress', (r: RenderRecord) => {
        if (r?.id !== rec.id) return;
        if (r.state === 'queued') t.stage(i18nT('排队中'), 0);
        else if (r.state === 'running') t.stage(r.stage || i18nT('渲染中'), r.progress);
        else finish(r);
      });
      const timer = setInterval(() => {
        if (t.cancelled()) void rx('cancel', { id: rec.id }).catch(() => {});
        // 兜底：事件丢了也能从队列状态里看到结束
        void rx<{ renders: RenderRecord[] }>('queue').then((q) => {
          const r = q.renders.find((x) => x.id === rec.id);
          if (r && (r.state === 'done' || r.state === 'failed' || r.state === 'cancelled')) finish(r);
        }).catch(() => {});
      }, 3000);
    });
  });
}

export const PLATFORM_OPTIONS: TargetPlatform[] = ['douyin', 'xiaohongshu', 'kuaishou', 'wxchannels', 'bilibili', 'tiktok', 'rednote', 'instagram', 'youtube', 'facebook', 'twitter', 'generic'];

export const LANG_OPTIONS: Array<{ id: string; label: () => string }> = [
  { id: 'zh-CN', label: () => i18nT('中文（简体）') },
  { id: 'en-US', label: () => i18nT('英语') },
  { id: 'ar', label: () => i18nT('阿拉伯语') },
  { id: 'ja-JP', label: () => i18nT('日语') },
  { id: 'ko-KR', label: () => i18nT('韩语') },
  { id: 'es-ES', label: () => i18nT('西班牙语') },
  { id: 'fr-FR', label: () => i18nT('法语') },
  { id: 'de-DE', label: () => i18nT('德语') },
  { id: 'pt-BR', label: () => i18nT('葡萄牙语') },
  { id: 'vi-VN', label: () => i18nT('越南语') },
  { id: 'ms-MY', label: () => i18nT('马来语') },
  { id: 'id-ID', label: () => i18nT('印尼语') },
  { id: 'th-TH', label: () => i18nT('泰语') },
];

export function colorLabel(c: string): string {
  const m: Record<string, () => string> = {
    none: () => i18nT('原色'), vivid: () => i18nT('鲜艳'), warm: () => i18nT('暖调'), cool: () => i18nT('冷调'), mono: () => i18nT('黑白'), film: () => i18nT('胶片'), bright: () => i18nT('提亮'),
  };
  return (m[c] || (() => c))();
}
export function transitionLabel(c: string): string {
  const m: Record<string, () => string> = {
    none: () => i18nT('硬切'), fade: () => i18nT('淡入淡出'), dissolve: () => i18nT('溶解'), slideleft: () => i18nT('左滑'), slideright: () => i18nT('右滑'),
    wipeleft: () => i18nT('左擦除'), wiperight: () => i18nT('右擦除'), circleopen: () => i18nT('圆形展开'), smoothup: () => i18nT('上推'),
  };
  return (m[c] || (() => c))();
}
export function fitLabel(c: string): string {
  return c === 'blur' ? i18nT('模糊背景填充') : c === 'crop' ? i18nT('裁切铺满') : i18nT('完整显示（加黑边）');
}
export function motionLabel(c: string): string {
  const m: Record<string, () => string> = { none: () => i18nT('不动'), zoomIn: () => i18nT('缓推'), zoomOut: () => i18nT('缓拉'), panLeft: () => i18nT('左移'), panRight: () => i18nT('右移') };
  return (m[c] || (() => c))();
}
export function renderStateLabel(s: string): string {
  const m: Record<string, () => string> = { queued: () => i18nT('排队中'), running: () => i18nT('渲染中'), done: () => i18nT('完成'), failed: () => i18nT('失败'), cancelled: () => i18nT('已取消') };
  return (m[s] || (() => s))();
}
export function originLabel(k?: string): string {
  const m: Record<string, () => string> = {
    quick: () => i18nT('一键二创'), replica: () => i18nT('结构复刻'), highlight: () => i18nT('长片高光'), narrate: () => i18nT('看片解说'),
    hook: () => i18nT('钩子变体'), recipe: () => i18nT('配方'), dub: () => i18nT('译制'), blank: () => i18nT('空白工程'),
  };
  return k && m[k] ? m[k]() : '';
}
