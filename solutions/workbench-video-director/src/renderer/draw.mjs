/** 字幕图和文字卡：用界面的字体在画布上画好，再交给主进程叠到画面上（各平台、各语言都能画对） */
const FONT = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", "Segoe UI", sans-serif';
const CJK = /[\u3400-\u9fff\u3040-\u30ff\uac00-\ud7af]/;

function canvas(w, h) {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  const c = el.getContext('2d');
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  return [el, c];
}
function wrap(c, text, max) {
  const lines = [];
  for (const para of String(text).split('\n')) {
    const units = CJK.test(para) ? Array.from(para) : para.split(/(?<=\s)/);
    let cur = '';
    for (const u of units) {
      if (cur && c.measureText((cur + u).trim()).width > max) { lines.push(cur.trim()); cur = u; } else cur += u;
    }
    lines.push(cur.trim());
  }
  return lines;
}
const dir = (s) => (/[\u0590-\u08ff]/.test(s) ? 'rtl' : 'ltr');

export function captionPng(text, w, h) {
  const [el, c] = canvas(w, h);
  const size = Math.round(Math.min(w, h) * 0.052);
  c.font = `600 ${size}px ${FONT}`;
  c.direction = dir(text);
  c.lineJoin = 'round';
  c.lineWidth = Math.max(2, size * 0.18);
  c.strokeStyle = 'rgba(0,0,0,.82)';
  c.fillStyle = '#fff';
  const lines = wrap(c, text, w * 0.86);
  const lh = size * 1.35;
  const bottom = h * (h > w ? 0.86 : 0.93);
  lines.forEach((l, i) => {
    const y = bottom - (lines.length - 1 - i) * lh - size / 2;
    c.strokeText(l, w / 2, y);
    c.fillText(l, w / 2, y);
  });
  return el.toDataURL('image/png');
}

export const CARD_COLORS = [['#111827', '#1f2937', '#ffffff'], ['#f8fafc', '#e2e8f0', '#111827'], ['#1e3a8a', '#3b82f6', '#ffffff'], ['#7c2d12', '#ea580c', '#ffffff']];
export function cardPng(text, w, h, color = 0) {
  const [a, b, fg] = CARD_COLORS[color] || CARD_COLORS[0];
  const [el, c] = canvas(w, h);
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.fillStyle = fg;
  c.direction = dir(text);
  let size = Math.round(Math.min(w, h) * 0.11);
  let lines = [];
  for (; size > 20; size = Math.round(size * 0.9)) {
    c.font = `700 ${size}px ${FONT}`;
    lines = wrap(c, text, w * 0.8);
    if (lines.length * size * 1.35 < h * 0.7) break;
  }
  lines.forEach((l, i) => c.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.35));
  return el.toDataURL('image/png');
}
