/**
 * 文案提取 · 导出（L12）与旁路文件（L13）的内容生成（纯逻辑，可单测）。
 *
 * - TXT：精校文案（没有就逐字稿）；
 * - SRT：逐字稿带时间的段落（图片 / 文字素材没有时间，不出 SRT）；
 * - Markdown：标题 + 信息 + 精校文案 + 逐字稿（带时间）+ AI 拆解；
 * - JSON：整条记录；
 * - Excel 总表：每条一行（单元格防公式注入用报表的 safeCell）。
 */
import { basename, dirname, extname, join } from 'node:path';
import { t as i18nT } from '@totalclaw/i18n';
import { platformLabel } from '../core';
import { safeCell } from '../reports';
import { fmtClock, toSrt } from './subtitle';
import { segmentsText } from './segments';
import type { TranscriptItem, TranscriptMethod } from './types';

export type ExportFormat = 'txt' | 'srt' | 'md' | 'json';
export const EXPORT_FORMATS: readonly ExportFormat[] = ['txt', 'srt', 'md', 'json'];

export function methodLabel(m?: TranscriptMethod): string {
  switch (m) {
    case 'subtitle': return i18nT('字幕直读');
    case 'asr': return i18nT('本机语音转写');
    case 'ocr': return i18nT('本机画面识别');
    case 'text': return i18nT('原文文字');
    default: return '';
  }
}

export function canSrt(item: TranscriptItem): boolean {
  return !!item.raw?.timed && (item.raw.segments.length || 0) > 0;
}

export function toTxt(item: TranscriptItem): string {
  const body = (item.polished || '').trim() || segmentsText(item.raw?.segments || []);
  return `${body}\n`;
}

export function toSrtFile(item: TranscriptItem): string {
  return toSrt(item.raw?.segments || []);
}

function ts(n: number): string {
  const d = new Date(n);
  const p = (x: number) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function toMarkdown(item: TranscriptItem): string {
  const L: string[] = [`# ${item.title || i18nT('未命名')}`, ''];
  const meta: string[] = [];
  if (item.platform) meta.push(`${i18nT('平台')}：${platformLabel(item.platform)}`);
  if (item.mediaPath) meta.push(`${i18nT('文件')}：${basename(item.mediaPath)}`);
  if (item.method) meta.push(`${i18nT('提取方式')}：${methodLabel(item.method)}`);
  if (item.raw?.model) meta.push(`${i18nT('语音模型')}：${item.raw.model}`);
  if (item.raw?.durationSec) meta.push(`${i18nT('时长')}：${fmtClock(item.raw.durationSec)}`);
  meta.push(`${i18nT('提取时间')}：${ts(item.updatedAt)}`);
  L.push(...meta.map((m) => `- ${m}`), '');
  if (item.polished?.trim()) L.push(`## ${i18nT('精校文案')}`, '', item.polished.trim(), '');
  const segs = item.raw?.segments || [];
  if (segs.length) {
    L.push(`## ${item.method === 'ocr' ? i18nT('画面文字') : i18nT('逐字稿')}`, '');
    for (const s of segs) L.push(item.raw?.timed ? `- [${fmtClock(s.start)}] ${s.text}` : `- ${s.text}`);
    L.push('');
  }
  for (const a of item.analyses || []) {
    L.push(`## ${a.name}${a.extra ? `（${a.extra.slice(0, 40)}）` : ''}`, '', a.text.trim(), '');
    if (a.warnings?.length) L.push(...a.warnings.map((w) => `> ${w}`), '');
  }
  return `${L.join('\n').trim()}\n`;
}

export function toJsonFile(item: TranscriptItem): string {
  const { force: _f, cancelled: _c, progress: _p, ...rest } = item;
  return `${JSON.stringify(rest, null, 2)}\n`;
}

export function exportContent(item: TranscriptItem, format: ExportFormat): string {
  switch (format) {
    case 'srt': return toSrtFile(item);
    case 'md': return toMarkdown(item);
    case 'json': return toJsonFile(item);
    default: return toTxt(item);
  }
}

/** 文件名里不能有的字符 */
export function safeName(s: string, fallback = 'transcript'): string {
  return String(s || '').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || fallback;
}

/** Excel 文案总表：表头 + 每条一行 */
export function xlsxRows(items: TranscriptItem[]): Array<Array<string | number>> {
  const head = [i18nT('标题'), i18nT('平台'), i18nT('文件'), i18nT('提取方式'), i18nT('时长（秒）'), i18nT('字数'), i18nT('精校文案'), i18nT('逐字稿'), i18nT('AI 拆解'), i18nT('提取时间')];
  const rows: Array<Array<string | number>> = [head];
  for (const it of items) {
    const raw = segmentsText(it.raw?.segments || []);
    const body = (it.polished || '').trim() || raw;
    const latest = (it.analyses || [])[0];
    rows.push([
      it.title,
      it.platform ? platformLabel(it.platform) : i18nT('本地文件'),
      it.mediaPath || '',
      methodLabel(it.method),
      it.raw?.durationSec ? Math.round(it.raw.durationSec) : '',
      body.replace(/\s+/g, '').length,
      body,
      raw,
      latest ? `【${latest.name}】\n${latest.text}` : '',
      ts(it.updatedAt),
    ].map(safeCell));
  }
  return rows;
}

/**
 * 旁路文件放哪：媒体同目录、同名 + .transcript.md / .srt。
 * 同名 .srt 已经存在且不是本工作台写的（你自己的字幕）就改用 .transcript.srt，绝不覆盖你的文件。
 */
export function sidecarTargets(mediaPath: string, exists: (p: string) => boolean, ours: Set<string>, alt = 'tc'): { md: string; srt: string } {
  const dir = dirname(mediaPath);
  const base = basename(mediaPath, extname(mediaPath));
  const free = (p: string) => !exists(p) || ours.has(p);
  // 几个候选都被你自己的文件占了：返回空串 = 不写（绝不覆盖）
  const pick = (...cands: string[]) => cands.find(free) || '';
  const md = pick(join(dir, `${base}.transcript.md`), join(dir, `${base}.${alt}.transcript.md`));
  const srt = pick(join(dir, `${base}.srt`), join(dir, `${base}.transcript.srt`), join(dir, `${base}.${alt}.transcript.srt`));
  return { md, srt };
}

/**
 * 同名字幕文件候选：<名>.srt / <名>.vtt / <名>.<语言>.srt|vtt。本工作台写的旁路文件不算（那是提取结果，不是原始字幕）。
 * 中文优先、其次不带语言的、再其次英文。
 */
export function sidecarSubtitleCandidates(mediaPath: string, dirEntries: string[], ours: Set<string>): string[] {
  const dir = dirname(mediaPath);
  const base = basename(mediaPath, extname(mediaPath));
  const rank = (name: string): number => {
    const mid = name.slice(base.length + 1, name.length - 4).toLowerCase();
    if (!mid) return 1;
    if (/^(zh|chs|chi|zho|cn|zh-cn|zh-hans|sc)$/.test(mid)) return 0;
    if (/^(en|eng|en-us)$/.test(mid)) return 2;
    return 3;
  };
  return dirEntries
    .filter((n) => n.startsWith(`${base}.`) && /\.(srt|vtt)$/i.test(n) && !/\.transcript\.(srt|vtt)$/i.test(n))
    .map((n) => ({ n, p: join(dir, n) }))
    .filter((x) => !ours.has(x.p))
    .sort((a, b) => rank(a.n) - rank(b.n) || a.n.localeCompare(b.n))
    .map((x) => x.p);
}
