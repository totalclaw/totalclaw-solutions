/**
 * 下载历史（K12）：链接下载记录 + 「本账号作品」列表里点的下载，合成一张表（纯逻辑，可单测）。
 *
 * activity.json 不归本区写：「本账号作品」下载记录删除时只在本区记一个「已从历史移除」，不改原文件。
 */
import { t as i18nT } from '@totalclaw/i18n';
import type { DownloadRecord } from '../../../../shared/creatorHub/types';
import { platformLabel } from '../core';
import type { DlRow, LinkDlRecord } from './dto';

export const MAX_LINK_RECORDS = 500;

/**
 * 读出来的记录整理一遍：上次应用关掉时还在下的（running 但当前没有在跑），改成「没下完 / 失败」并写明原因，
 * 下次可以重试接着下。
 */
export function settleRecords(list: unknown, active: ReadonlySet<string>): LinkDlRecord[] {
  const arr = Array.isArray(list) ? (list as LinkDlRecord[]) : [];
  return arr
    .filter((r) => r && typeof r === 'object' && typeof r.id === 'string' && Array.isArray(r.files))
    .map((r) => {
      if (r.state !== 'running' || active.has(r.id)) return r;
      const any = r.files.some((f) => f.done || f.bytes > 0);
      return { ...r, state: any ? 'partial' : 'failed', error: r.error || i18nT('上次没下完（应用关闭或中断），可以重试接着下') } as LinkDlRecord;
    });
}

export function upsertRecord(list: LinkDlRecord[], rec: LinkDlRecord): LinkDlRecord[] {
  const rest = list.filter((r) => r.id !== rec.id);
  return [rec, ...rest].slice(0, MAX_LINK_RECORDS);
}

/** 记录的整体状态：全部完成 = done；有完成也有没完成 = partial；一个都没完成 = failed */
export function recordState(files: Array<{ done: boolean }>): 'done' | 'partial' | 'failed' {
  if (!files.length) return 'failed';
  const done = files.filter((f) => f.done).length;
  if (done === files.length) return 'done';
  return done > 0 ? 'partial' : 'failed';
}

export function buildRows(input: {
  link: LinkDlRecord[];
  core: DownloadRecord[];
  hiddenCore: string[];
  /** 本账号作品 id → 作品页地址（知道地址才能用链接下载重试） */
  workUrl: (workId: string) => string | undefined;
  exists: (p: string) => boolean;
}): DlRow[] {
  const rows: DlRow[] = [];
  for (const r of input.link) {
    const done = r.files.filter((f) => f.done);
    const present = done.filter((f) => input.exists(f.path)).sort((a, b) => a.index - b.index).map((f) => f.path);
    rows.push({
      id: `link:${r.id}`,
      source: 'link',
      at: r.updatedAt || r.at,
      platform: r.platform,
      title: r.title,
      url: r.url,
      kind: r.kind,
      state: r.state,
      files: present,
      missing: done.length - present.length,
      bytes: r.bytes || 0,
      ...(r.cover && input.exists(r.cover) ? { cover: r.cover } : {}),
      ...(r.error ? { error: r.error } : {}),
      ...(r.notes?.length ? { notes: r.notes } : {}),
      // 没下完，或者下完的文件被挪走 / 删掉了：都能重试（已在本机的跳过，缺的重新下）
      retryable: r.state !== 'running' && (r.state !== 'done' || done.length > present.length),
    });
  }
  const hidden = new Set(input.hiddenCore);
  for (const d of input.core) {
    if (hidden.has(d.id)) continue;
    const url = input.workUrl(d.workId);
    const present = d.path && input.exists(d.path) ? [d.path] : [];
    rows.push({
      id: `works:${d.id}`,
      source: 'works',
      at: d.at,
      platform: d.platform,
      title: d.title,
      ...(url ? { url } : {}),
      kind: 'video',
      state: d.state === 'done' ? 'done' : 'failed',
      files: present,
      missing: d.state === 'done' && d.path && !present.length ? 1 : 0,
      bytes: d.bytes || 0,
      ...(d.error ? { error: d.error } : {}),
      retryable: !!url && (d.state !== 'done' || (!!d.path && !present.length)),
    });
  }
  return rows.sort((a, b) => b.at - a.at);
}

export function historySummary(rows: Pick<DlRow, 'state'>[]): { total: number; failed: number } {
  return { total: rows.length, failed: rows.filter((r) => r.state === 'failed' || r.state === 'partial').length };
}

/** 删除：把行 id 拆成本区记录 id 与「本账号作品」下载记录 id */
export function splitRowIds(ids: unknown): { link: string[]; core: string[] } {
  const list = (Array.isArray(ids) ? ids : []).map((x) => String(x || '')).filter(Boolean).slice(0, 1000);
  return {
    link: list.filter((x) => x.startsWith('link:')).map((x) => x.slice(5)),
    core: list.filter((x) => x.startsWith('works:')).map((x) => x.slice(6)),
  };
}

function stateLabel(s: DlRow['state']): string {
  switch (s) {
    case 'done': return i18nT('已完成');
    case 'partial': return i18nT('部分完成');
    case 'running': return i18nT('下载中');
    default: return i18nT('失败');
  }
}

function ts(n?: number): string {
  if (!n) return '';
  const d = new Date(n);
  const p = (x: number) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** 导出 Excel 的行（第一行是表头；单元格防公式注入由写表时的 safeCell 处理） */
export function historySheet(rows: DlRow[]): Array<Array<string | number>> {
  const out: Array<Array<string | number>> = [[
    i18nT('时间'), i18nT('平台'), i18nT('标题'), i18nT('类型'), i18nT('来源'), i18nT('状态'), i18nT('文件数'), i18nT('大小（MB）'),
    i18nT('保存位置'), i18nT('作品链接'), i18nT('说明'),
  ]];
  for (const r of rows) {
    out.push([
      ts(r.at),
      platformLabel(r.platform),
      r.title,
      r.kind === 'images' ? i18nT('图集') : i18nT('视频'),
      r.source === 'link' ? i18nT('链接下载') : i18nT('本账号作品列表'),
      stateLabel(r.state),
      r.files.length,
      r.bytes ? Math.round((r.bytes / 1024 ** 2) * 100) / 100 : 0,
      r.files.join('\n'),
      r.url || '',
      [r.error || '', ...(r.notes || []), r.missing ? i18nT('{n} 个文件在本机已找不到', { n: r.missing }) : ''].filter(Boolean).join(i18nT('；')),
    ]);
  }
  return out;
}
