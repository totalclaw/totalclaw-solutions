/**
 * 文案提取 · 渲染层：主进程 action 封装 + 任务队列镜像 + 后台续跑计划。
 *
 * 提取在主进程排队、一次跑一条（重启后没跑完的回到排队）。这里把一批任务「镜像」进统一任务队列：
 * 队列里能看到阶段与进度；在队列里点取消 → 调 tr.cancel 停掉主进程那边。
 */
import { t as i18nT } from '../../../i18n';
import { hub } from '../shared';
import { registerJob, type JobCtx } from '../console/scheduler';
import type { TaskHandle, TaskSpec } from '../console/hubContext';
import type {
  Analysis, EngineStatus, ExtractMode, SetupTest, SourceInput, TranscriptItem, TranscriptPreset, TranscriptSettings, TranscriptSummary,
} from '../../../../main/services/creatorHub/transcripts/types';

export type {
  Analysis, EngineStatus, ExtractMode, SetupTest, SourceInput, TranscriptItem, TranscriptPreset, TranscriptSettings, TranscriptSummary,
};

export interface TrList {
  items: TranscriptSummary[];
  settings: TranscriptSettings;
  presets: TranscriptPreset[];
  current: string | null;
}

export interface PickedFile { path: string; name: string; kind: string; size: number }
export interface DownloadSource { id: string; platform?: string; title: string; path: string; at: number; kind: string | null; done: boolean }
export interface LibrarySourceRow { id: string; platform?: string; title: string; kind: string; localPath?: string; source: string; at: number; done: boolean }
/** 第 1 步「待提取」里的一条（页面持有） */
export interface PickedSource {
  key: string;
  label: string;
  kind: string;
  platform?: string;
  src: SourceInput;
}
export interface EnqueueResult { ids: string[]; existing: string[]; errors: Array<{ index: number; label: string; error: string }> }

export const trApi = {
  list: () => hub<TrList>('tr.list'),
  get: (id: string) => hub<TranscriptItem>('tr.get', { id }),
  status: (ids?: string[]) => hub<TranscriptSummary[]>('tr.status', { ids: ids || [] }),
  setup: () => hub<EngineStatus>('tr.setup'),
  test: () => hub<SetupTest>('tr.test'),
  pick: () => hub<{ files: PickedFile[]; skipped: number }>('tr.pick'),
  sources: () => hub<{ downloads: DownloadSource[]; library: LibrarySourceRow[]; libraryReady: boolean }>('tr.sources'),
  enqueue: (sources: SourceInput[], opts: { mode?: ExtractMode; template?: string; force?: boolean }) => hub<EnqueueResult>('tr.enqueue', { sources, ...opts }),
  resume: () => hub<{ ids: string[] }>('tr.resume'),
  cancel: (ids: string[]) => hub<{ count: number }>('tr.cancel', { ids }),
  retry: (ids: string[], force = false) => hub<{ ids: string[] }>('tr.retry', { ids, force }),
  remove: (ids: string[]) => hub<{ count: number }>('tr.remove', { ids }),
  save: (id: string, patch: { polished?: string; segments?: Array<{ start: number; end: number; text: string }>; title?: string }) =>
    hub<{ item: TranscriptItem; sidecars: string[] }>('tr.save', { id, ...patch }),
  polish: (id: string, extra?: string) => hub<{ item: TranscriptItem; notes: string[] }>('tr.polish', { id, extra }),
  analyze: (id: string, template: string, opts: { extra?: string; platforms?: string[] } = {}) =>
    hub<{ analysis: Analysis; item: TranscriptItem }>('tr.analyze', { id, template, ...opts }),
  removeAnalysis: (id: string, analysisId: string) => hub<{ item: TranscriptItem }>('tr.analysis.remove', { id, analysisId }),
  exportOne: (id: string, format: 'txt' | 'srt' | 'md' | 'json') => hub<{ file: string }>('tr.export', { id, format }),
  exportXlsx: (ids?: string[]) => hub<{ file: string; rows: number }>('tr.exportXlsx', { ids: ids || [] }),
  sidecar: (id: string) => hub<{ files: string[] }>('tr.sidecar', { id }),
  saveSettings: (s: Partial<TranscriptSettings>) => hub<TranscriptSettings>('tr.settings.save', s),
  savePreset: (p: { id?: string; name: string; instruction: string }) => hub<{ presets: TranscriptPreset[] }>('tr.preset.save', p),
  removePreset: (id: string) => hub<{ presets: TranscriptPreset[] }>('tr.preset.remove', { id }),
};

export function isActive(s: { status: string }): boolean {
  return s.status === 'queued' || s.status === 'running';
}

// ── 任务队列镜像 ──────────────────────────────────────────

type RunTask = <T>(spec: TaskSpec, fn: (t: TaskHandle) => Promise<T>) => Promise<T>;

/** 已经有镜像在看的条目（同一条不重复进队列） */
const watched = new Set<string>();
let POLL_MS = 1500;
/** 单测用：缩短轮询间隔 */
export function __setTrPollMsForTests(ms: number): void {
  POLL_MS = ms;
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

/**
 * 把一批提取任务镜像进任务队列：轮询主进程状态写阶段与进度，全部结束才算完；
 * 队列里点取消 → 停掉还没结束的。返回成功 / 失败条数。
 */
export async function mirrorJobs(runTask: RunTask, ids: string[], opts: { title?: string; trigger?: TaskSpec['trigger'] } = {}): Promise<{ done: number; failed: number }> {
  const mine = ids.filter((id) => !watched.has(id));
  if (!mine.length) return { done: 0, failed: 0 };
  mine.forEach((id) => watched.add(id));
  const title = opts.title || i18nT('提文案 {n} 条', { n: mine.length });
  try {
    return await runTask({ type: 'transcript', title, estimateSec: 60 * mine.length, page: 'transcripts', trigger: opts.trigger || 'manual', ...(mine.length === 1 ? { ref: mine[0] } : {}) }, async (t) => {
      for (let misses = 0; ;) {
        if (t.cancelled()) {
          await trApi.cancel(mine).catch(() => undefined);
          t.throwIfCancelled();
        }
        let rows: TranscriptSummary[] = [];
        try {
          rows = await trApi.status(mine);
          misses = 0;
        } catch {
          misses += 1;
          if (misses >= 20) throw new Error(i18nT('读不到提取进度（主进程没有响应）'));
        }
        const known = rows.filter((r) => mine.includes(r.id));
        const left = known.filter(isActive);
        const doneN = known.filter((r) => r.status === 'done').length;
        const failedN = known.filter((r) => r.status === 'failed').length;
        // 被删掉的（查不到了）也算结束
        if (rows.length || misses === 0) {
          if (!left.length) {
            if (failedN && !doneN) throw new Error(known.find((r) => r.error)?.error || i18nT('提取失败'));
            t.stage(failedN ? i18nT('完成 {a} 条，失败 {b} 条', { a: doneN, b: failedN }) : i18nT('完成 {n} 条', { n: doneN }), 1);
            return { done: doneN, failed: failedN };
          }
          const running = left.find((r) => r.status === 'running');
          const finished = mine.length - left.length;
          const frac = (finished + (running?.progress || 0)) / mine.length;
          const stage = running
            ? (mine.length > 1 ? i18nT('第 {a}/{b} 条：{p0}', { a: finished + 1, b: mine.length, p0: running.stage || i18nT('处理中') }) : running.stage || i18nT('处理中'))
            : i18nT('排队中（前面还有别的文件在提取）');
          t.stage(stage, Math.max(0, Math.min(0.99, frac)));
        }
        await sleep(POLL_MS);
      }
    });
  } finally {
    mine.forEach((id) => watched.delete(id));
  }
}

// ── 后台计划：重启后接着跑没跑完的 ──────────────────────────

export async function resumeInBackground(ctx: Pick<JobCtx, 'boot' | 'runTask'>): Promise<number> {
  const b = ctx.boot();
  // 夜间休眠时段不在后台起本机重活（你在本页手动点「开始提取」不受影响）
  if (b?.quietNow) return 0;
  const active = await trApi.status().catch(() => [] as TranscriptSummary[]);
  const ids = active.filter(isActive).map((x) => x.id).filter((id) => !watched.has(id));
  if (!ids.length) return 0;
  await trApi.resume();
  // 不等它跑完：计划一次只跑一个，长任务别挡住别的计划
  void mirrorJobs(ctx.runTask, ids, { title: i18nT('继续提文案 {n} 条（上次没跑完）', { n: ids.length }), trigger: 'schedule' }).catch(() => undefined);
  return ids.length;
}

registerJob({
  id: 'transcripts.resume',
  // i18n-ignore：词典键，任务队列里经 $t() 显示
  label: '文案提取：续跑上次没完成的（本机处理，夜间休眠时段不跑）',
  everyMs: 5 * 60_000,
  firstDelayMs: 20_000,
  run: async (ctx) => { await resumeInBackground(ctx); },
});
