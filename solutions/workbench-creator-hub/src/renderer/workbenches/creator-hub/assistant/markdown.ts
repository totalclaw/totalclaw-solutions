/**
 * AI 助手回复的极简 Markdown → HTML（先整体转义，再认几种格式）：
 * 小标题、无序 / 有序列表、粗体、行内代码、代码块、证据编号 [E3]、未核实标记。
 * 不解析任何 HTML、不加载外部图片、不生成链接，所以可以安全地 v-html。
 */

/** 与主进程 assistant/verify.ts 的 UNVERIFIED_MARK 一致（单测核对） */
export const UNVERIFIED_MARK = '⟦?⟧';

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function inline(s: string, unverifiedLabel: string): string {
  let out = esc(s);
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\[(E\d{1,2})\]/g, '<span class="cite">$1</span>');
  out = out.split(esc(UNVERIFIED_MARK)).join(`<mark class="unv">${esc(unverifiedLabel)}</mark>`);
  return out;
}

export function renderMarkdown(src: string, unverifiedLabel: string): string {
  const lines = String(src || '').replace(/\r\n/g, '\n').split('\n');
  const html: string[] = [];
  let list: 'ul' | 'ol' | null = null;
  let code: string[] | null = null;
  const closeList = () => { if (list) { html.push(`</${list}>`); list = null; } };
  for (const line of lines) {
    if (code) {
      if (/^\s*```/.test(line)) { html.push(`<pre><code>${esc(code.join('\n'))}</code></pre>`); code = null; } else code.push(line);
      continue;
    }
    if (/^\s*```/.test(line)) { closeList(); code = []; continue; }
    const h = /^\s*(#{1,4})\s+(.*)$/.exec(line);
    if (h) { closeList(); html.push(`<h${h[1].length <= 2 ? 4 : 5}>${inline(h[2], unverifiedLabel)}</h${h[1].length <= 2 ? 4 : 5}>`); continue; }
    const ul = /^\s*[-*•]\s+(.*)$/.exec(line);
    const ol = /^\s*\d{1,2}[.)、]\s+(.*)$/.exec(line);
    if (ul || ol) {
      const kind = ul ? 'ul' : 'ol';
      if (list !== kind) { closeList(); html.push(`<${kind}>`); list = kind; }
      html.push(`<li>${inline((ul || ol)![1], unverifiedLabel)}</li>`);
      continue;
    }
    closeList();
    if (!line.trim()) continue;
    html.push(`<p>${inline(line, unverifiedLabel)}</p>`);
  }
  if (code) html.push(`<pre><code>${esc(code.join('\n'))}</code></pre>`);
  closeList();
  return html.join('');
}

/** 复制用的纯文本：去掉未核实标记，换成括注 */
export function plainText(src: string, unverifiedLabel: string): string {
  return String(src || '').split(UNVERIFIED_MARK).join(` (${unverifiedLabel})`);
}

/** 生成中的正文：拆出 <think>…</think>（与主进程 verify.ts 的 splitReasoning 同一规则） */
export function splitThink(raw: string): { reasoning: string; answer: string } {
  const s = String(raw || '');
  const open = /^\s*<(think|thinking|reasoning)>/i.exec(s);
  if (!open) return { reasoning: '', answer: s };
  const close = new RegExp(`</${open[1]}>`, 'i').exec(s);
  if (!close) return { reasoning: s.slice(open[0].length).trim(), answer: '' };
  return { reasoning: s.slice(open[0].length, close.index).trim(), answer: s.slice(close.index + close[0].length).replace(/^\s+/, '') };
}
