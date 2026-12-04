/**
 * 部门产出（模型写的 Markdown）→ docx.cjs 的段落块：标题、列表、表格、加粗都变成真正的 Word 格式。
 * 原来整段原文塞进一个段落，`#`、`|` 表格线、`**` 全部原样留在正式文件里（B-098）。
 *
 * 输出：[{ text, style } | { runs: string[] } | { table: string[][] }]，交给 buildDocx。
 */
const { esc } = require('./docx.cjs');

const BOLD_RUN = (text) => `<w:r><w:rPr><w:b/></w:rPr><w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
const PLAIN_RUN = (text) => `<w:r><w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
const BR = '<w:r><w:br/></w:r>';
const SEP = /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;

/** 行内：**粗体** / __粗体__ 变成粗体 run，`代码` 去掉反引号 */
function inlineRuns(line) {
  const runs = [];
  const re = /\*\*(.+?)\*\*|__(.+?)__/g;
  let last = 0;
  let m;
  const plain = (s) => {
    const v = s.replace(/`([^`]+)`/g, '$1');
    if (v) runs.push(PLAIN_RUN(v));
  };
  while ((m = re.exec(line))) {
    plain(line.slice(last, m.index));
    runs.push(BOLD_RUN(m[1] ?? m[2]));
    last = m.index + m[0].length;
  }
  plain(line.slice(last));
  return runs;
}

/** 表格单元格：去掉 Markdown 符号的纯文本 */
const cellText = (c) => c.trim().replace(/\*\*(.+?)\*\*|__(.+?)__/g, (_m, a, b) => a ?? b).replace(/`([^`]+)`/g, '$1');
const cells = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(cellText);

/**
 * @param {string} src Markdown 文本
 * @param {{ baseLevel?: number }} [o] 文中「#」对应的段落级别：1 = h1（默认 2：报告里各部门产出已在二级标题下）
 */
function markdownToBlocks(src, { baseLevel = 2 } = {}) {
  const lines = String(src || '').replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  let para = [];
  const flush = () => {
    if (!para.length) return;
    const runs = [];
    para.forEach((l, i) => {
      if (i) runs.push(BR);
      runs.push(...inlineRuns(l));
    });
    out.push({ runs });
    para = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const tr = lines[i].trim();
    if (!tr) { flush(); continue; }
    if (/^```/.test(tr)) {
      flush();
      const buf = [];
      for (i++; i < lines.length && !/^```/.test(lines[i].trim()); i++) buf.push(lines[i]);
      if (buf.length) out.push({ text: buf.join('\n') });
      continue;
    }
    const hd = /^(#{1,6})\s+(.*)$/.exec(tr);
    if (hd) {
      flush();
      const lv = hd[1].length + baseLevel - 1;
      out.push({ text: cellText(hd[2].replace(/\s+#+$/, '')), style: lv <= 1 ? 'h1' : 'h2' });
      continue;
    }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(tr)) { flush(); continue; }
    if (tr.startsWith('|') && i + 1 < lines.length && SEP.test(lines[i + 1].trim())) {
      flush();
      const rows = [cells(tr)];
      for (i += 2; i < lines.length && lines[i].trim().startsWith('|'); i++) rows.push(cells(lines[i]));
      i--;
      const w = Math.max(...rows.map((r) => r.length));
      out.push({ table: rows.map((r) => [...r, ...Array(w - r.length).fill('')]) });
      continue;
    }
    const li = /^([-*+])\s+(.*)$/.exec(tr);
    if (li) { flush(); out.push({ runs: [PLAIN_RUN('• '), ...inlineRuns(li[2])] }); continue; }
    const ol = /^(\d+[.、)])\s+(.*)$/.exec(tr);
    if (ol) { flush(); out.push({ runs: [PLAIN_RUN(`${ol[1]} `), ...inlineRuns(ol[2])] }); continue; }
    const q = /^>\s?(.*)$/.exec(tr);
    para.push(q ? q[1] : tr);
  }
  flush();
  return out;
}

/** 产出里的第一个标题（导出文件名 / 文档标题用），没有返回 '' */
function firstHeading(src) {
  const m = /^\s{0,3}#{1,3}\s+(.+?)\s*#*\s*$/m.exec(String(src || ''));
  return m ? cellText(m[1]).trim() : '';
}

/**
 * 导出文档的标题 / 文件名：优先用产出里的第一个标题（如「区域销售简报」），
 * 没有就取交办内容到第一个标点为止，不再把整句指令硬截在半个数字上（「…上月4」，B-099）。
 */
function reportTitle(t) {
  const steps = t.plan?.steps || [];
  const fromOut = firstHeading(t.summary) || (steps.length === 1 ? firstHeading(t.outputs?.[steps[0].id]?.text) : '');
  if (fromOut) return fromOut.slice(0, 40);
  const raw = String(t.title || t.text || '').replace(/\s+/g, ' ').trim();
  const cut = raw.split(/[，。；：！？,;:!?\n]/)[0].trim();
  const base = cut.length >= 4 ? cut : raw;
  if (base.length <= 30) return base;
  // 不在数字中间截断
  let end = 30;
  while (end > 10 && /[\d.]/.test(base[end - 1]) && /[\d.]/.test(base[end])) end--;
  return `${base.slice(0, end)}…`;
}

module.exports = { markdownToBlocks, firstHeading, reportTitle };
