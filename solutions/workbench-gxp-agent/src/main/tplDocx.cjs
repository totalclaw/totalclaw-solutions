/**
 * 以公司现行模板（docx）为底生成文件：模板里的页眉页脚（含 LOGO 图片）、样式、多级编号、页边距、字体全部原样保留，
 * 只替换正文与占位符。这是「模板格式 100% 保持」的做法——格式来自贵司模板本身，而不是我们模仿出来的。
 *
 * 约定（写在贵司模板里）：
 *   - 正文插入位置：单独一段写「{{正文}}」；没有这一段时，正文替换模板 body 的全部内容（保留分节设置）。
 *   - 占位符：{{文件名称}} {{文件编号}} {{版本号}} {{生效日期}} {{公司}} {{起草人}} {{审核人}} {{批准人}} {{批准日期}}，
 *     可放在正文、页眉、页脚、表格里；被 Word 拆成多段 run 也能替换（保留第一段 run 的格式）。
 *   - 标题用模板里的「标题 / 标题 1 / 标题 2」样式（按样式名识别，中英文都认），正文用默认段落样式。
 */
const { readZip, writeZip } = require('./zip.cjs');
const { esc } = require('./docx.cjs');
const { decodeXml } = require('./docText.cjs');

const PLACEHOLDER = /\{\{\s*([^{}]{1,20}?)\s*\}\}/g;

function styleIds(stylesXml) {
  const out = { title: null, h1: null, h2: null, normal: null, table: null };
  for (const m of String(stylesXml || '').matchAll(/<w:style\b([^>]*)>([\s\S]*?)<\/w:style>/g)) {
    const attrs = m[1];
    const id = /w:styleId="([^"]+)"/.exec(attrs)?.[1];
    const type = /w:type="([^"]+)"/.exec(attrs)?.[1];
    const name = (/<w:name w:val="([^"]+)"/.exec(m[2])?.[1] || '').toLowerCase();
    if (!id) continue;
    if (type === 'paragraph') {
      if (/w:default="1"/.test(attrs) || name === 'normal' || name === '正文') out.normal = out.normal || id;
      if (name === 'title' || name === '标题') out.title = out.title || id;
      if (name === 'heading 1' || name === '标题 1') out.h1 = out.h1 || id;
      if (name === 'heading 2' || name === '标题 2') out.h2 = out.h2 || id;
    } else if (type === 'table' && (name === 'table grid' || name === '网格型')) out.table = id;
  }
  return out;
}

/** 段落内替换占位符（文字可能被拆到多个 w:t 里）：拼出整段文字替换后写回第一个 w:t，其余清空 */
function fillXml(xml, fields, found) {
  return xml.replace(/<w:p\b[\s\S]*?<\/w:p>/g, (p) => {
    const ts = [...p.matchAll(/<w:t(\s[^>]*)?>([\s\S]*?)<\/w:t>/g)];
    if (!ts.length) return p;
    const text = ts.map((t) => decodeXml(t[2])).join('');
    if (!/\{\{/.test(text)) return p;
    const next = text.replace(PLACEHOLDER, (all, k) => {
      found && found.add(k);
      return k in fields ? String(fields[k] ?? '') : all;
    });
    if (next === text) return p;
    let i = 0;
    return p.replace(/<w:t(\s[^>]*)?>([\s\S]*?)<\/w:t>/g, () => (i++ === 0 ? `<w:t xml:space="preserve">${esc(next)}</w:t>` : '<w:t></w:t>'));
  });
}

/** 模板里出现了哪些占位符（上传模板时提示） */
function scanPlaceholders(buf) {
  const files = readZip(buf);
  const found = new Set();
  for (const [name, data] of files) if (/^word\/(document|header\d*|footer\d*)\.xml$/.test(name)) fillXml(data.toString('utf8'), {}, found);
  return [...found];
}

/**
 * @param {Buffer} templateBuf
 * @param {{ blocks: Array, fields: Record<string,string>, format?: object, rules?: object }} o
 */
function buildFromTemplate(templateBuf, { blocks, fields = {}, format = {}, rules = {} }) {
  const files = readZip(templateBuf);
  const docXml = files.get('word/document.xml')?.toString('utf8');
  if (!docXml) throw new Error('模板不是有效的 docx');
  const ids = styleIds(files.get('word/styles.xml')?.toString('utf8'));
  const f = format || {};
  // 口述微调的格式覆盖（直接格式），没有就完全用模板样式
  const rPr = (o = {}) => {
    const size = o.size || (f.bodySize ? Math.round(f.bodySize * 2) : null);
    // 字体名、颜色写进 XML 属性：字体名转义（含 & " < 也能打开），颜色只认 6 位十六进制
    const font = o.font ? esc(o.font) : null;
    const zhF = f.zhFont ? esc(f.zhFont) : '';
    const enF = f.enFont ? esc(f.enFont) : '';
    const color = ((v) => (/^[0-9A-Fa-f]{6}$/.test(v) ? v : ''))(String(o.color ?? '').trim().replace(/^#/, ''));
    const fontXml = font ? `<w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:eastAsia="${font}"/>` : zhF || enF ? `<w:rFonts${enF ? ` w:ascii="${enF}" w:hAnsi="${enF}"` : ''}${zhF ? ` w:eastAsia="${zhF}"` : ''}/>` : '';
    const inner = `${fontXml}${o.bold ? '<w:b/>' : ''}${color ? `<w:color w:val="${color}"/>` : ''}${size ? `<w:sz w:val="${size}"/><w:szCs w:val="${size}"/>` : ''}`;
    return inner ? `<w:rPr>${inner}</w:rPr>` : '';
  };
  const run = (text, o) => String(text ?? '').split('\n').map((line, i) => `${i ? '<w:r><w:br/></w:r>' : ''}<w:r>${rPr(o)}<w:t xml:space="preserve">${esc(line)}</w:t></w:r>`).join('');
  const pPr = (style, o = {}) => {
    const sid = { title: ids.title || ids.h1, h1: ids.h1, h2: ids.h2 }[style] || null;
    const body = !sid;
    const ind = body && f.firstLineIndentChars != null ? `<w:ind w:firstLineChars="${Math.round(f.firstLineIndentChars * 100)}"/>` : o.ind || '';
    const sp = body && f.lineSpacing ? `<w:spacing w:line="${Math.round(f.lineSpacing * 240)}" w:lineRule="auto"/>` : '';
    const jc = style === 'title' && f.titleAlign ? `<w:jc w:val="${f.titleAlign}"/>` : style === 'title' && !ids.title ? '<w:jc w:val="center"/>' : '';
    const inner = `${sid ? `<w:pStyle w:val="${sid}"/>` : ids.normal ? `<w:pStyle w:val="${ids.normal}"/>` : ''}${sp}${ind}${jc}`;
    return inner ? `<w:pPr>${inner}</w:pPr>` : '';
  };
  const headSize = f.headingSize ? Math.round(f.headingSize * 2) : null;
  const para = (b) => {
    if (b.bi) {
      const heading = ['title', 'h1', 'h2'].includes(b.style);
      const zh = run(b.bi.zh, { color: rules.zhColor, size: heading ? headSize : null });
      const en = b.bi.en ? run(b.bi.en, { color: rules.enColor || '0070C0', size: heading ? headSize : null }) : '';
      if (heading && rules.titleEnInline !== false) return `<w:p>${pPr(b.style)}${zh}${en ? run(' ', {}) + en : ''}</w:p>`;
      const n = Number.isFinite(Number(rules.bodyEnIndentChars ?? 2)) ? Math.max(0, Math.round(Number(rules.bodyEnIndentChars ?? 2))) : 2;
      return `<w:p>${pPr(b.style)}${zh}</w:p>${en ? (rules.bodyEnNewLine === false ? '' : `<w:p>${pPr(b.style, { ind: heading ? '' : `<w:ind w:firstLineChars="${n * 100}"/>` })}${en}</w:p>`) : ''}`;
    }
    if (b.style === 'note') return `<w:p>${pPr('p')}${run(b.text, { size: 18, color: '6B7280' })}</w:p>`;
    if (b.style === 'warn') return `<w:p>${pPr('p')}${run(b.text, { size: 18, color: 'C00000', bold: true })}</w:p>`;
    const heading = ['title', 'h1', 'h2'].includes(b.style);
    return `<w:p>${pPr(b.style || 'p')}${run(b.text, heading && headSize ? { size: headSize } : {})}</w:p>`;
  };
  const border = `<w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((x) => `<w:${x} w:val="single" w:sz="4" w:color="808080"/>`).join('')}</w:tblBorders>`;
  const table = (rows, headRow = true) => `<w:tbl><w:tblPr>${ids.table ? `<w:tblStyle w:val="${ids.table}"/>` : ''}<w:tblW w:w="5000" w:type="pct"/>${ids.table ? '' : border}</w:tblPr>${rows.map((r, i) => `<w:tr>${r.map((c) => `<w:tc><w:tcPr><w:tcW w:w="0" w:type="auto"/></w:tcPr><w:p>${ids.normal ? `<w:pPr><w:pStyle w:val="${ids.normal}"/></w:pPr>` : ''}${run(c, { bold: headRow && i === 0 })}</w:p></w:tc>`).join('')}</w:tr>`).join('')}</w:tbl><w:p/>`;
  const gen = blocks.filter(Boolean).map((b) => (b.table ? table(b.table, b.headRow !== false) : para(b))).join('');

  const a = docXml.indexOf('<w:body>');
  const z = docXml.lastIndexOf('</w:body>');
  const inner = docXml.slice(a + 8, z);
  const sect = /<w:sectPr\b[\s\S]*?<\/w:sectPr>\s*$/.exec(inner);
  const pre = sect ? inner.slice(0, sect.index) : inner;
  let body;
  const marker = [...pre.matchAll(/<w:p\b[\s\S]*?<\/w:p>/g)].find((m) => /\{\{\s*正文\s*\}\}/.test([...m[0].matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g)].map((t) => t[1]).join('')));
  if (marker) body = pre.slice(0, marker.index) + gen + pre.slice(marker.index + marker[0].length);
  else body = gen;
  const out = new Map(files);
  out.set('word/document.xml', Buffer.from(fillXml(docXml.slice(0, a + 8) + body + (sect ? sect[0] : '') + docXml.slice(z), fields)));
  for (const [name, data] of files) if (/^word\/(header|footer)\d*\.xml$/.test(name)) out.set(name, Buffer.from(fillXml(data.toString('utf8'), fields)));
  return writeZip([...out].map(([name, data]) => ({ name, data })));
}

/** 口述格式要求 → 白名单格式参数（模型给，程序校验范围） */
const FORMAT_KEYS = {
  bodySize: [7, 22], // 正文字号（磅）
  headingSize: [9, 30],
  lineSpacing: [1, 3], // 行距倍数
  firstLineIndentChars: [0, 4],
};
const FONTS = ['宋体', '仿宋', '仿宋_GB2312', '黑体', '楷体', '微软雅黑', 'Times New Roman', 'Arial', 'Calibri'];
function formatPrompt(instruction, current) {
  return `把下面的文件格式调整要求转换为 JSON 参数。只能使用这些键：bodySize（正文字号，磅；五号=10.5，小四=12，四号=14）、headingSize（标题字号，磅）、lineSpacing（行距倍数，如 1.5）、firstLineIndentChars（正文首行缩进字符数）、zhFont / enFont（只能取：${FONTS.join('、')}）、titleAlign（left/center）。要求里没提到的键不要输出。
当前参数：${JSON.stringify(current || {})}
要求：${instruction}
只输出 JSON，例如 {"bodySize": 12, "lineSpacing": 1.5}`;
}
function normalizeFormat(raw) {
  const out = {};
  for (const [k, [lo, hi]] of Object.entries(FORMAT_KEYS)) {
    const v = Number(raw?.[k]);
    if (raw && k in raw && Number.isFinite(v)) out[k] = Math.min(hi, Math.max(lo, v));
  }
  for (const k of ['zhFont', 'enFont']) if (FONTS.includes(raw?.[k])) out[k] = raw[k];
  if (['left', 'center'].includes(raw?.titleAlign)) out.titleAlign = raw.titleAlign;
  return out;
}

module.exports = { buildFromTemplate, scanPlaceholders, styleIds, fillXml, formatPrompt, normalizeFormat, FONTS };
