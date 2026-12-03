/**
 * 视频二创 · 出图（@napi-rs/canvas）：标题框 / 画布图层的透明 PNG、看片写解说的时间码九宫格、图文轮播卡。
 * 排版比例与界面画布预览共用 layout.ts。
 */
import { writeFileSync } from 'node:fs';
import { createCanvas, loadImage, type SKRSContext2D } from '@napi-rs/canvas';
import { FONT_STACK, MAX_TEXT_WIDTH, coverRect, imageLayerWidth, layerFontPx, layoutCard, titleFontPx, titleSubFontPx, wrapLines, type CardText } from './layout';
import type { Layer, RemixProject } from './model';

type Ctx = SKRSContext2D;

function font(px: number, weight = 700): string {
  return `${weight} ${px}px ${FONT_STACK}`;
}

function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  const rr = Math.min(r, h / 2, w / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function hexA(hex: string, a: number): string {
  const h = /^#([0-9a-f]{6})$/i.exec(hex)?.[1] || '000000';
  return `rgba(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)},${a})`;
}

/** 描边字：纯净无框 / plain 样式用，深色描边保证在任何画面上都看得清 */
function strokeText(ctx: Ctx, text: string, x: number, y: number, px: number, fill: string): void {
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(2, px * 0.16);
  ctx.strokeStyle = 'rgba(0,0,0,0.85)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

/** 一块居中文字（可带底框），中心在 (cx, cy) */
function textBlock(ctx: Ctx, lines: string[], cx: number, cy: number, px: number, color: string, bg: string | null, radius: number, lineH = 1.28): void {
  if (!lines.length) return;
  ctx.font = font(px);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const widths = lines.map((l) => ctx.measureText(l).width);
  const pad = px * 0.45;
  const bw = Math.max(...widths) + pad * 2;
  const bh = lines.length * px * lineH + pad * 1.2;
  const top = cy - bh / 2;
  if (bg) {
    ctx.fillStyle = bg;
    roundRect(ctx, cx - bw / 2, top, bw, bh, radius);
    ctx.fill();
  }
  lines.forEach((l, i) => {
    const y = top + pad * 0.6 + px * lineH * (i + 0.5);
    if (bg) {
      ctx.fillStyle = color;
      ctx.fillText(l, cx, y);
    } else {
      strokeText(ctx, l, cx, y, px, color);
    }
  });
}

/** 标题框 PNG（整张画布大小、透明底） */
export function drawTitlePng(p: RemixProject, w: number, h: number, out: string): boolean {
  const t = p.title;
  if (!t.enabled || !t.text.trim()) return false;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  const px = titleFontPx(w, h, t.scale);
  const subPx = titleSubFontPx(w, h, t.scale);
  ctx.font = font(px, 800);
  const lines = wrapLines(t.text, w * MAX_TEXT_WIDTH - px, (s) => ctx.measureText(s).width, 3);
  ctx.font = font(subPx, 600);
  const subLines = t.sub.trim() ? wrapLines(t.sub, w * MAX_TEXT_WIDTH - px, (s) => ctx.measureText(s).width, 2) : [];
  const cx = t.x * w;
  const cy = t.y * h;
  const mainH = lines.length * px * 1.25;
  const subH = subLines.length * subPx * 1.3;
  const plain = p.clean || t.style === 'plain';
  if (plain) {
    textBlock(ctx, lines, cx, cy - subH / 2, px, t.color, null, 0, 1.25);
    if (subLines.length) textBlock(ctx, subLines, cx, cy + mainH / 2 + subH / 2 - subPx * 0.2, subPx, t.color, null, 0, 1.3);
  } else if (t.style === 'card') {
    // 卡片：一整块底板，主标题 + 副标题
    ctx.font = font(px, 800);
    const mw = Math.max(...lines.map((l) => ctx.measureText(l).width));
    ctx.font = font(subPx, 600);
    const sw = subLines.length ? Math.max(...subLines.map((l) => ctx.measureText(l).width)) : 0;
    const pad = px * 0.6;
    const bw = Math.max(mw, sw) + pad * 2;
    const bh = mainH + subH + pad * 1.4;
    ctx.fillStyle = hexA(t.bg, 0.92);
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = px * 0.5;
    roundRect(ctx, cx - bw / 2, cy - bh / 2, bw, bh, px * 0.4);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = t.color;
    ctx.font = font(px, 800);
    lines.forEach((l, i) => ctx.fillText(l, cx, cy - bh / 2 + pad * 0.7 + px * 1.25 * (i + 0.5)));
    ctx.font = font(subPx, 600);
    subLines.forEach((l, i) => ctx.fillText(l, cx, cy - bh / 2 + pad * 0.7 + mainH + subPx * 1.3 * (i + 0.5)));
  } else {
    // 条：主标题色块 + 副标题深色条
    ctx.font = font(px, 800);
    textBlock(ctx, lines, cx, cy - subH / 2, px, t.color, hexA(t.bg, 0.95), px * 0.22, 1.25);
    if (subLines.length) {
      ctx.font = font(subPx, 600);
      textBlock(ctx, subLines, cx, cy + mainH / 2 + subH / 2 + subPx * 0.3, subPx, '#FFFFFF', 'rgba(0,0,0,0.72)', subPx * 0.2, 1.3);
    }
  }
  writeFileSync(out, c.toBuffer('image/png'));
  return true;
}

async function drawLayer(ctx: Ctx, l: Layer, w: number, h: number, clean: boolean): Promise<void> {
  const cx = l.x * w;
  const cy = l.y * h;
  ctx.globalAlpha = l.opacity;
  if (l.kind === 'image' || (l.kind === 'badge' && l.image)) {
    try {
      const img = await loadImage(l.image);
      const iw = l.kind === 'image' ? imageLayerWidth(w, l.scale) : Math.round(layerFontPx('badge', w, h, l.scale) * 1.8 * (img.width / img.height));
      const ih = Math.round(iw * (img.height / img.width));
      if (l.kind === 'badge' && l.text) {
        const px = layerFontPx('badge', w, h, l.scale);
        ctx.font = font(px);
        const tw = ctx.measureText(l.text).width;
        const total = iw + px * 0.4 + tw;
        const left = cx - total / 2;
        if (!clean) {
          ctx.fillStyle = hexA(l.bg, 0.78);
          roundRect(ctx, left - px * 0.4, cy - ih / 2 - px * 0.25, total + px * 0.8, ih + px * 0.5, (ih + px * 0.5) / 2);
          ctx.fill();
        }
        ctx.drawImage(img, left, cy - ih / 2, iw, ih);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        if (clean) strokeText(ctx, l.text, left + iw + px * 0.4, cy, px, l.color);
        else { ctx.fillStyle = l.color; ctx.fillText(l.text, left + iw + px * 0.4, cy); }
      } else {
        ctx.drawImage(img, cx - iw / 2, cy - ih / 2, iw, ih);
      }
    } catch { /* 图片读不了就跳过这一层（渲染前已提示） */ }
    ctx.globalAlpha = 1;
    return;
  }
  const px = layerFontPx(l.kind, w, h, l.scale);
  ctx.font = font(px);
  const lines = wrapLines(l.text, w * MAX_TEXT_WIDTH, (s) => ctx.measureText(s).width, l.kind === 'text' ? 3 : 1);
  const bg = clean ? null : l.kind === 'text' ? null : hexA(l.bg, l.kind === 'guide' ? 0.7 : 0.78);
  textBlock(ctx, lines, cx, cy, px, l.color, bg, px, 1.25);
  ctx.globalAlpha = 1;
}

/** 画布图层 PNG（角标、引导条、文字、图片；全程显示） */
export async function drawLayersPng(p: RemixProject, w: number, h: number, out: string): Promise<boolean> {
  const layers = p.layers.filter((l) => l.visible);
  if (!layers.length) return false;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  for (const l of layers) await drawLayer(ctx, l, w, h, p.clean);
  writeFileSync(out, c.toBuffer('image/png'));
  return true;
}

/** 时间码九宫格：每格一帧 + 左上角时间码（给看图模型核对秒数） */
export async function drawContactSheet(frames: Array<{ file: string; sec: number }>, cols: number, cellW: number, out: string): Promise<{ width: number; height: number }> {
  const imgs = [];
  for (const f of frames) {
    try { imgs.push({ img: await loadImage(f.file), sec: f.sec }); } catch { /* 坏帧跳过 */ }
  }
  if (!imgs.length) throw new Error('no frames');
  const ratio = imgs[0].img.height / imgs[0].img.width;
  const cellH = Math.round(cellW * ratio);
  const rows = Math.ceil(imgs.length / cols);
  const gap = 6;
  const c = createCanvas(cols * cellW + (cols + 1) * gap, rows * cellH + (rows + 1) * gap);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#111111';
  ctx.fillRect(0, 0, c.width, c.height);
  imgs.forEach((f, i) => {
    const x = gap + (i % cols) * (cellW + gap);
    const y = gap + Math.floor(i / cols) * (cellH + gap);
    const r = coverRect(f.img.width, f.img.height, cellW, cellH);
    ctx.drawImage(f.img, r.sx, r.sy, r.sw, r.sh, x, y, cellW, cellH);
    const label = `#${i + 1}  ${Math.floor(f.sec / 60)}:${String(Math.floor(f.sec % 60)).padStart(2, '0')}.${Math.floor((f.sec % 1) * 10)}`;
    const px = Math.max(12, Math.round(cellW * 0.075));
    ctx.font = font(px);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(x, y, tw + px * 0.8, px * 1.5);
    ctx.fillStyle = '#FFD400';
    ctx.fillText(label, x + px * 0.4, y + px * 0.25);
  });
  writeFileSync(out, c.toBuffer('image/jpeg', 85));
  return { width: c.width, height: c.height };
}

/** 一张图文轮播卡（3:4 种草卡 / 4:5 Reels 卡） */
export async function drawCard(opts: {
  image: string;
  card: CardText;
  w: number;
  h: number;
  index: number;
  total: number;
  accent: string;
  badge: string;
  out: string;
}): Promise<void> {
  const { w, h } = opts;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1B1B1F';
  ctx.fillRect(0, 0, w, h);
  if (opts.image) {
    try {
      const img = await loadImage(opts.image);
      const r = coverRect(img.width, img.height, w, h, 0.5, 0.4);
      ctx.drawImage(img, r.sx, r.sy, r.sw, r.sh, 0, 0, w, h);
    } catch { /* 底图读不了就用纯色 */ }
  }
  const measure = (s: string, px: number) => { ctx.font = font(px); return ctx.measureText(s).width; };
  const lay = layoutCard(opts.card, w, h, measure);
  // 文字区渐变压暗，保证白字可读
  const grad = ctx.createLinearGradient(0, lay.top - h * 0.12, 0, h);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(0.35, 'rgba(0,0,0,0.55)');
  grad.addColorStop(1, 'rgba(0,0,0,0.85)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, lay.top - h * 0.12, w, h - lay.top + h * 0.12);
  // 阿拉伯文 / 希伯来文卡片右对齐（从右往左读）
  const rtl = /[\u0590-\u08ff]/.test(`${opts.card.title}${opts.card.body}`);
  const left = w * 0.08;
  const x = rtl ? w - left : left;
  let y = lay.top;
  ctx.textAlign = rtl ? 'right' : 'left';
  ctx.textBaseline = 'top';
  // 标题前的强调色短条
  ctx.fillStyle = opts.accent;
  const barW = lay.titlePx * 1.4;
  ctx.fillRect(rtl ? x - barW : x, y - lay.titlePx * 0.35, barW, Math.max(4, lay.titlePx * 0.12));
  ctx.font = font(lay.titlePx, 800);
  ctx.fillStyle = '#FFFFFF';
  for (const l of lay.titleLines) { ctx.fillText(l, x, y); y += lay.titlePx * 1.3; }
  if (lay.bodyLines.length) {
    y += lay.bodyPx * 0.8;
    ctx.font = font(lay.bodyPx, 500);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    for (const l of lay.bodyLines) { ctx.fillText(l, x, y); y += lay.bodyPx * 1.5; }
  }
  // 页码 + 角标
  const tagPx = Math.round(w * 0.032);
  ctx.font = font(tagPx);
  const page = `${opts.index + 1} / ${opts.total}`;
  const pw = ctx.measureText(page).width + tagPx;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, w - pw - w * 0.05, h * 0.04, pw, tagPx * 1.6, tagPx * 0.8);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillText(page, w - pw / 2 - w * 0.05, h * 0.04 + tagPx * 0.8);
  if (opts.badge) {
    const bw = ctx.measureText(opts.badge).width + tagPx * 1.2;
    ctx.fillStyle = hexA(opts.accent, 0.9);
    roundRect(ctx, w * 0.05, h * 0.04, bw, tagPx * 1.6, tagPx * 0.8);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(opts.badge, w * 0.05 + bw / 2, h * 0.04 + tagPx * 0.8);
  }
  writeFileSync(opts.out, c.toBuffer('image/png'));
}

/** 读一张小图的像素（人物居中估计用） */
export async function readPixels(file: string, maxW = 96): Promise<{ data: Uint8ClampedArray; width: number; height: number } | null> {
  try {
    const img = await loadImage(file);
    const k = Math.min(1, maxW / img.width);
    const w = Math.max(1, Math.round(img.width * k));
    const h = Math.max(1, Math.round(img.height * k));
    const c = createCanvas(w, h);
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    const d = ctx.getImageData(0, 0, w, h);
    return { data: d.data, width: w, height: h };
  } catch {
    return null;
  }
}
