/**
 * 视频二创 · 画布排版（纯函数，主进程出图与界面画布预览共用同一套比例，所见即所得）。
 * 所有尺寸按画布短边的比例算，界面上按预览框的像素宽高代入即可。
 */
import type { LayerKind } from './model';

export const FONT_STACK = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", "Noto Sans", "Arial Unicode MS", "Geeza Pro", "Segoe UI", sans-serif';

export function titleFontPx(w: number, h: number, scale: number): number {
  return Math.max(8, Math.round(Math.min(w, h) * 0.068 * scale));
}
export function titleSubFontPx(w: number, h: number, scale: number): number {
  return Math.max(6, Math.round(titleFontPx(w, h, scale) * 0.6));
}
export function layerFontPx(kind: LayerKind, w: number, h: number, scale: number): number {
  const k = kind === 'badge' ? 0.034 : kind === 'guide' ? 0.038 : 0.05;
  return Math.max(6, Math.round(Math.min(w, h) * k * scale));
}
/** 图片图层的宽（画布宽的比例 × 缩放） */
export function imageLayerWidth(w: number, scale: number): number {
  return Math.round(w * 0.22 * scale);
}
/** 标题 / 图层最多占画布宽的多少（超出折行） */
export const MAX_TEXT_WIDTH = 0.84;

/**
 * 按像素宽折行：中日韩按字断，拉丁按词断；measure 由调用方给（canvas.measureText 或界面上的 canvas）。
 * 最多 maxLines 行，超出的最后一行用省略号收尾。
 */
export function wrapLines(text: string, maxWidth: number, measure: (s: string) => number, maxLines = 3): string[] {
  const out: string[] = [];
  for (const para of String(text || '').split(/\r?\n/)) {
    const tokens = para.match(/[\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]|[^\s\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]+|\s+/g) || [];
    let cur = '';
    for (const tok of tokens) {
      const next = cur + tok;
      if (measure(next.trimEnd()) > maxWidth && cur.trim()) {
        out.push(cur.trim());
        cur = tok.trimStart();
      } else {
        cur = next;
      }
    }
    if (cur.trim()) out.push(cur.trim());
  }
  if (out.length <= maxLines) return out;
  const kept = out.slice(0, maxLines);
  let last = kept[maxLines - 1];
  while (last && measure(`${last}…`) > maxWidth) last = last.slice(0, -1);
  kept[maxLines - 1] = `${last}…`;
  return kept;
}

/** 磁吸：离中轴（0.5）不到 tolerance 就吸到中轴；返回新值与是否吸上 */
export function snapCenter(v: number, tolerance = 0.015): { v: number; snapped: boolean } {
  return Math.abs(v - 0.5) <= tolerance ? { v: 0.5, snapped: true } : { v, snapped: false };
}

/** 滚轮缩放：每格 ±6%，夹在 [lo, hi] */
export function wheelScale(scale: number, deltaY: number, lo = 0.4, hi = 3): number {
  const next = scale * (deltaY < 0 ? 1.06 : 1 / 1.06);
  return Math.round(Math.min(hi, Math.max(lo, next)) * 1000) / 1000;
}

// ── 图文轮播卡 ──

export interface CardText {
  title: string;
  body: string;
}

export interface CardLayout {
  titleLines: string[];
  bodyLines: string[];
  titlePx: number;
  bodyPx: number;
  /** 文字块顶端（像素） */
  top: number;
}

/** 卡片排版：标题大字 + 正文小字放在下半部渐变区，放不下时先缩字号再截断 */
export function layoutCard(card: CardText, w: number, h: number, measure: (s: string, px: number) => number): CardLayout {
  const maxW = w * 0.84;
  let titlePx = Math.round(w * 0.072);
  let bodyPx = Math.round(w * 0.042);
  for (let pass = 0; pass < 4; pass += 1) {
    const titleLines = wrapLines(card.title, maxW, (s) => measure(s, titlePx), 3);
    const bodyLines = wrapLines(card.body, maxW, (s) => measure(s, bodyPx), 7);
    const blockH = titleLines.length * titlePx * 1.3 + (bodyLines.length ? bodyPx * 0.8 + bodyLines.length * bodyPx * 1.5 : 0);
    const room = h * 0.46;
    if (blockH <= room || pass === 3) {
      return { titleLines, bodyLines, titlePx, bodyPx, top: Math.round(h - h * 0.07 - Math.min(blockH, room)) };
    }
    titlePx = Math.round(titlePx * 0.88);
    bodyPx = Math.round(bodyPx * 0.9);
  }
  return { titleLines: [], bodyLines: [], titlePx, bodyPx, top: 0 };
}

/** 图片铺满（cover）的源裁切框 */
export function coverRect(srcW: number, srcH: number, dstW: number, dstH: number, focusX = 0.5, focusY = 0.5): { sx: number; sy: number; sw: number; sh: number } {
  const k = Math.max(dstW / srcW, dstH / srcH);
  const sw = dstW / k;
  const sh = dstH / k;
  return { sx: (srcW - sw) * focusX, sy: (srcH - sh) * focusY, sw, sh };
}
