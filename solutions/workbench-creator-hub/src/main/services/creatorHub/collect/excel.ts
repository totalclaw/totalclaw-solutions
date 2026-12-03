/**
 * 关键词采集 / 监控记录 / 弹幕记录导出 Excel（主进程）。表头与行由纯函数生成（单测核对），写文件前逐格防公式注入。
 */
import * as XLSX from 'xlsx';
import { t as i18nT } from '@totalclaw/i18n';
import { safeCell } from '../reports';
import { platformLabel } from '../core';
import { fmtVideoTime } from './parse';
import type { CollectItem, DanmakuRecord, ItemKind, MonitorRecord } from './types';

export type Cell = string | number;

function ts(n?: number): string {
  if (!n) return '';
  const d = new Date(n);
  const p = (x: number) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function kindLabel(k: ItemKind): string {
  return k === 'video' ? i18nT('视频') : k === 'images' ? i18nT('图集') : i18nT('未确认');
}

const num = (v: number | null | undefined): Cell => (typeof v === 'number' ? v : '');

export function collectRows(items: CollectItem[]): Cell[][] {
  const rows: Cell[][] = [[
    i18nT('平台'), i18nT('关键词'), i18nT('标题'), i18nT('作者'), i18nT('作者 ID'), i18nT('点赞'), i18nT('评论'), i18nT('播放'),
    i18nT('发布时间'), i18nT('类型'), i18nT('链接'), i18nT('未核实'), i18nT('采集时间'),
  ]];
  for (const it of items) {
    rows.push([
      platformLabel(it.platform), it.keyword, it.title, it.author || '', it.authorId || '', num(it.likes), num(it.comments), num(it.plays),
      it.publishedAt || '', kindLabel(it.kind), it.url || '', it.unverified.join(' '), ts(it.at),
    ]);
  }
  return rows;
}

export function monitorRows(items: MonitorRecord[]): Cell[][] {
  const rows: Cell[][] = [[
    i18nT('平台'), i18nT('监控对象'), i18nT('标题'), i18nT('作者'), i18nT('作者 ID'), i18nT('点赞'), i18nT('评论'), i18nT('播放'),
    i18nT('发布时间'), i18nT('类型'), i18nT('新 / 历史'), i18nT('链接'), i18nT('发现时间'),
  ]];
  for (const r of items) {
    rows.push([
      platformLabel(r.platform), r.query, r.title, r.author || '', r.authorId || '', num(r.likes), num(r.comments), num(r.plays),
      r.publishedAt || '', kindLabel(r.media), r.isNew ? i18nT('新') : i18nT('历史'), r.url || '', ts(r.at),
    ]);
  }
  return rows;
}

export function danmakuRows(items: DanmakuRecord[]): Cell[][] {
  const rows: Cell[][] = [[i18nT('平台'), i18nT('视频'), i18nT('视频内时间'), i18nT('弹幕'), i18nT('点赞'), i18nT('发送时间'), i18nT('新弹幕'), i18nT('记录时间')]];
  for (const d of items) {
    rows.push([platformLabel(d.platform), d.videoTitle || '', fmtVideoTime(d.videoSec), d.text, num(d.likes), d.sentAt || '', d.isNew ? i18nT('是') : '', ts(d.at)]);
  }
  return rows;
}

/** 写一个只有一张表的 xlsx；返回数据行数 */
export function writeSheet(file: string, sheetName: string, rows: Cell[][]): number {
  const safe = rows.map((r) => r.map((c) => safeCell(c)));
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(safe);
  ws['!cols'] = (safe[0] || []).map((_, i) => ({ wch: Math.min(60, Math.max(8, ...safe.slice(0, 200).map((r) => String(r[i] ?? '').length + 2))) }));
  XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31) || 'Sheet1');
  XLSX.writeFile(wb, file);
  return Math.max(0, rows.length - 1);
}
