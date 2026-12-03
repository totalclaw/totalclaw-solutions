/**
 * 文案提取 · 字幕格式（纯逻辑，可单测）：SRT / WebVTT 读写、时间格式。
 *
 * 读：容 BOM、CRLF、缺序号、多行文字、<i> / {\an8} 这类样式标签、VTT 的 NOTE / STYLE 块与 cue 设置；
 * 自动字幕里常见的「滚动重复」（同一句在相邻 cue 里重复出现）合并成一段。
 */
import type { Segment } from './types';

const TIME_RE = /(?:(\d{1,3}):)?(\d{1,2}):(\d{1,2})(?:[.,](\d{1,3}))?/;

/** 「01:02:03,450」「02:03.4」「1:02:03.450」→ 秒；认不出返回 null */
export function parseTimestamp(raw: string): number | null {
  const m = TIME_RE.exec(String(raw || '').trim());
  if (!m) return null;
  const h = m[1] ? Number(m[1]) : 0;
  const mi = Number(m[2]);
  const s = Number(m[3]);
  const ms = m[4] ? Number(m[4].padEnd(3, '0')) : 0;
  if (mi >= 60 || s >= 60) return null;
  return h * 3600 + mi * 60 + s + ms / 1000;
}

function pad(n: number, w = 2): string {
  return String(Math.floor(n)).padStart(w, '0');
}

function splitClock(sec: number): { h: number; m: number; s: number; ms: number } {
  const total = Math.max(0, Math.round((Number.isFinite(sec) ? sec : 0) * 1000));
  return { h: Math.floor(total / 3_600_000), m: Math.floor(total / 60_000) % 60, s: Math.floor(total / 1000) % 60, ms: total % 1000 };
}

/** SRT 时间：00:01:02,345 */
export function fmtSrtTime(sec: number): string {
  const c = splitClock(sec);
  return `${pad(c.h)}:${pad(c.m)}:${pad(c.s)},${pad(c.ms, 3)}`;
}

/** 界面 / Markdown 用：1:05、1:02:03 */
export function fmtClock(sec: number): string {
  const c = splitClock(sec);
  return c.h > 0 ? `${c.h}:${pad(c.m)}:${pad(c.s)}` : `${c.m}:${pad(c.s)}`;
}

/** 去样式标签：<i>…</i>、<font …>、{\an8}、{\b1} */
export function stripSubtitleTags(s: string): string {
  return String(s || '')
    .replace(/\{\\[^}]*\}/g, '')
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\\N/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

const ARROW_RE = /^\s*(\S+)\s*-->\s*(\S+)/;

/** 按「时间行 + 文字行」切块：SRT 与 VTT 共用 */
function parseCues(text: string): Segment[] {
  const lines = String(text || '').replace(/^﻿/, '').replace(/\r\n?/g, '\n').split('\n');
  const out: Segment[] = [];
  let i = 0;
  while (i < lines.length) {
    const m = ARROW_RE.exec(lines[i]);
    if (!m) { i += 1; continue; }
    const start = parseTimestamp(m[1]);
    const end = parseTimestamp(m[2]);
    i += 1;
    const body: string[] = [];
    while (i < lines.length && lines[i].trim() !== '' && !ARROW_RE.test(lines[i])) {
      body.push(lines[i]);
      i += 1;
    }
    // 下一块的序号行（纯数字）可能被吞进来：只在它后面紧跟时间行时才去掉
    if (body.length && /^\d+$/.test(body[body.length - 1].trim()) && i < lines.length && ARROW_RE.test(lines[i])) body.pop();
    const t = stripSubtitleTags(body.join(' '));
    if (start === null || end === null || !t) continue;
    out.push({ start, end: Math.max(start, end), text: t });
  }
  return out;
}

export function parseSrt(text: string): Segment[] {
  return tidySegments(parseCues(text));
}

export function parseVtt(text: string): Segment[] {
  // NOTE / STYLE / REGION 块里不会有「-->」行，parseCues 自然跳过；只需丢掉 cue 设置（在时间后面，正则只取前两段）
  return tidySegments(parseCues(text));
}

/** 按内容认格式（VTT 有 WEBVTT 头，否则按 SRT） */
export function parseSubtitle(text: string): Segment[] {
  return /^﻿?WEBVTT/.test(String(text || '')) ? parseVtt(text) : parseSrt(text);
}

/**
 * 整理段落：按开始时间排序；空的丢掉；相邻两段文字一样就合并；
 * 自动字幕的「滚动」（后一段以前一段开头）只留新增的那部分。
 */
export function tidySegments(segs: Segment[]): Segment[] {
  const sorted = segs
    .filter((s) => s && typeof s.text === 'string' && s.text.trim())
    .map((s) => ({ start: Math.max(0, Number(s.start) || 0), end: Math.max(0, Number(s.end) || 0), text: s.text.trim() }))
    .sort((a, b) => a.start - b.start);
  const out: Segment[] = [];
  // 上一条字幕的完整原文（滚动字幕要拿它比，而不是拿去掉重复后的那一截）
  let prevFull = '';
  for (const s of sorted) {
    const prev = out[out.length - 1];
    if (prev && s.text === prevFull) {
      prev.end = Math.max(prev.end, s.end);
      continue;
    }
    if (prev && prevFull && s.text.startsWith(prevFull) && s.start - prev.end < 0.5) {
      const rest = s.text.slice(prevFull.length).trim();
      prevFull = s.text;
      if (rest) out.push({ start: s.start, end: Math.max(s.start, s.end), text: rest });
      else prev.end = Math.max(prev.end, s.end);
      continue;
    }
    out.push({ ...s, end: Math.max(s.start, s.end) });
    prevFull = s.text;
  }
  return out;
}

/** 写 SRT（序号从 1 起；结束时间不早于开始） */
export function toSrt(segs: Segment[]): string {
  return segs
    .filter((s) => s.text.trim())
    .map((s, i) => `${i + 1}\n${fmtSrtTime(s.start)} --> ${fmtSrtTime(Math.max(s.end, s.start + 0.2))}\n${s.text.trim()}\n`)
    .join('\n');
}
