/**
 * GxP 受控文件 Word：页眉（公司 / 文件名称 / 编号 / 版本 / 生效日期 / 页码）、页脚草稿声明、签署栏、
 * 双语排版（中文黑、英文蓝；标题英文接在中文后；正文英文另起一行首行缩进 2 字符——规则可配置）。
 * 只生成 Word 能打开的最小结构，不依赖模板。共用的 docx.cjs 不改（与法务 / 人事方案逐字一致）。
 */
const { writeZip } = require('./zip.cjs');
const { esc } = require('./docx.cjs');

const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

const DEFAULT_RULES = {
  zhFont: '宋体',
  enFont: 'Times New Roman',
  zhColor: '000000',
  enColor: '0070C0',
  titleEnInline: true, // 标题：英文接在中文后面
  bodyEnNewLine: true, // 正文：英文另起一行
  bodyEnIndentChars: 2, // 英文段首行缩进字符数
  bodySize: 21, // 五号 10.5pt = 21 半磅
};

/** 写进 XML 属性的颜色：只认 6 位十六进制（可带 #）；设置里填坏了就不写颜色，不让文件打不开 */
const hexColor = (c) => {
  const v = String(c ?? '').trim().replace(/^#/, '');
  return /^[0-9A-Fa-f]{6}$/.test(v) ? v : '';
};
/** 写进 XML 属性的字号 / 缩进等数值：只认有限数，取整 */
const num = (v, fb) => (Number.isFinite(Number(v)) ? Math.round(Number(v)) : fb);

function rPr({ bold, size, color, font } = {}) {
  // 字体名来自设置（用户可填任意文字），含 & " < 时不转义 Word 就打不开
  const f = font ? esc(font) : '';
  const col = hexColor(color);
  const sz = size ? num(size, 0) : 0;
  return `<w:rPr>${f ? `<w:rFonts w:ascii="${f}" w:hAnsi="${f}" w:eastAsia="${f}" w:cs="${f}"/>` : ''}${bold ? '<w:b/>' : ''}${col ? `<w:color w:val="${col}"/>` : ''}${sz ? `<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/>` : ''}</w:rPr>`;
}
const run = (text, fmt) =>
  String(text ?? '')
    .split('\n')
    .map((line, i) => `${i ? '<w:r><w:br/></w:r>' : ''}<w:r>${rPr(fmt)}<w:t xml:space="preserve">${esc(line)}</w:t></w:r>`)
    .join('');

const STYLE = {
  title: { fmt: { bold: true, size: 32 }, pPr: '<w:jc w:val="center"/><w:spacing w:before="120" w:after="240"/>' },
  h1: { fmt: { bold: true, size: 26 }, pPr: '<w:spacing w:before="240" w:after="120"/>' },
  h2: { fmt: { bold: true, size: 23 }, pPr: '<w:spacing w:before="160" w:after="80"/>' },
  p: { fmt: {}, pPr: '<w:spacing w:after="80"/>' },
  note: { fmt: { size: 18, color: '6B7280' }, pPr: '<w:spacing w:after="60"/>' },
  warn: { fmt: { size: 18, color: 'B45309', bold: true }, pPr: '<w:spacing w:after="80"/>' },
};

function para(b, rules) {
  const st = STYLE[b.style] || STYLE.p;
  const ic = num(rules.indentChars ?? 2, 2);
  const indent = b.style === 'p' || !b.style ? `<w:ind w:firstLineChars="${ic * 100}" w:firstLine="${ic * 210}"/>` : '';
  const fmt = { ...st.fmt, color: st.fmt.color || rules.zhColor, size: st.fmt.size || rules.bodySize };
  const runs = b.runs ? b.runs.map((x) => run(x.text, { ...fmt, ...x })).join('') : run(b.text, fmt);
  return `<w:p><w:pPr>${st.pPr}${b.noIndent ? '' : indent}</w:pPr>${runs}</w:p>`;
}

/** 双语段：{ bi: { zh, en }, style } */
function biPara(b, rules) {
  const st = STYLE[b.style] || STYLE.p;
  const zhFmt = { ...st.fmt, color: rules.zhColor, size: st.fmt.size || rules.bodySize, font: rules.zhFont };
  const enFmt = { ...st.fmt, color: rules.enColor, size: st.fmt.size || rules.bodySize, font: rules.enFont };
  const { zh, en } = b.bi;
  const heading = b.style === 'title' || b.style === 'h1' || b.style === 'h2';
  if (heading && rules.titleEnInline) return `<w:p><w:pPr>${st.pPr}</w:pPr>${run(zh, zhFmt)}${en ? run(` ${en}`, enFmt) : ''}</w:p>`;
  const zhInd = heading ? '' : '<w:ind w:firstLineChars="200" w:firstLine="420"/>';
  const zhP = `<w:p><w:pPr>${st.pPr}${zhInd}</w:pPr>${run(zh, zhFmt)}</w:p>`;
  if (!en) return zhP;
  if (!rules.bodyEnNewLine) return `<w:p><w:pPr>${st.pPr}${zhInd}</w:pPr>${run(zh, zhFmt)}${run(` ${en}`, enFmt)}</w:p>`;
  const n = Math.max(0, num(rules.bodyEnIndentChars, 0));
  const enInd = heading ? '' : `<w:ind w:firstLineChars="${n * 100}" w:firstLine="${n * 210}"/>`;
  return `${zhP}<w:p><w:pPr>${st.pPr}${enInd}</w:pPr>${run(en, enFmt)}</w:p>`;
}

function cellXml(text, { head, width, shade } = {}, rules = DEFAULT_RULES) {
  return `<w:tc><w:tcPr>${width ? `<w:tcW w:w="${width}" w:type="pct"/>` : '<w:tcW w:w="0" w:type="auto"/>'}${head || shade ? '<w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/>' : ''}</w:tcPr><w:p><w:pPr><w:spacing w:after="0"/></w:pPr>${run(text, { bold: !!head, size: rules.bodySize - 1, color: rules.zhColor })}</w:p></w:tc>`;
}
const BORDERS = `<w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((b) => `<w:${b} w:val="single" w:sz="4" w:color="808080"/>`).join('')}</w:tblBorders>`;
function table(rows, rules, { headRow = true } = {}) {
  return `<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/>${BORDERS}<w:tblLayout w:type="autofit"/></w:tblPr>${rows
    .map((r, i) => `<w:tr>${r.map((c) => cellXml(c, { head: headRow && i === 0 }, rules)).join('')}</w:tr>`)
    .join('')}</w:tbl><w:p/>`;
}

/** 页眉表：公司 | 文件名称 / 编号 | 版本 | 生效日期 | 页码（PAGE / NUMPAGES 域） */
function headerXml(h, rules) {
  const page = `<w:r>${rPr({ size: 18 })}<w:t xml:space="preserve">第 </w:t></w:r><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r><w:r>${rPr({ size: 18 })}<w:t xml:space="preserve"> 页 / 共 </w:t></w:r><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> NUMPAGES </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r><w:r>${rPr({ size: 18 })}<w:t xml:space="preserve"> 页</w:t></w:r>`;
  const c = (label, value) => cellXml(`${label}${value || '—'}`, {}, { ...rules, bodySize: 19 });
  const rows = [
    `<w:tr>${cellXml(h.company || '', { shade: true }, { ...rules, bodySize: 20 })}${c('文件名称：', h.title)}${c('文件编号：', h.number)}</w:tr>`,
    `<w:tr>${c('版本号：', h.version)}${c('生效日期：', h.effectiveDate)}<w:tc><w:tcPr><w:tcW w:w="0" w:type="auto"/></w:tcPr><w:p><w:pPr><w:spacing w:after="0"/></w:pPr>${page}</w:p></w:tc></w:tr>`,
  ];
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr xmlns:w="${W}" xmlns:r="${R}"><w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/>${BORDERS}</w:tblPr>${rows.join('')}</w:tbl><w:p><w:pPr><w:spacing w:after="0"/></w:pPr></w:p></w:hdr>`;
}

function footerXml(text) {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr xmlns:w="${W}" xmlns:r="${R}"><w:p><w:pPr><w:jc w:val="center"/></w:pPr>${run(text, { size: 16, color: text.startsWith('草稿') ? 'C00000' : '6B7280', bold: text.startsWith('草稿') })}</w:p></w:ftr>`;
}

/** 正文首行声明：草稿一律标明未经批准不得使用；用到模型的再写明「AI 仅用于起草」，批准稿也保留这句 */
function aiNotice({ draft = true, ai = false } = {}) {
  if (draft) return ai ? '草稿 · AI 仅用于起草，未经授权人员审核批准不得作为受控文件使用' : '草稿 · 未经授权人员审核批准不得作为受控文件使用';
  return ai ? 'AI 仅用于起草：本文件初稿由 AI 辅助起草，内容已经人工审核并签署批准。' : '';
}
function aiFooter({ draft = true, ai = false } = {}) {
  if (draft) return ai ? '草稿 · AI 仅用于起草 · 未经批准不得使用' : '草稿 · 未经批准不得使用';
  return ai ? '受控文件 · AI 仅用于起草，经人工审核批准 · 打印件仅供参考，以系统现行版本为准' : '受控文件 · 打印件仅供参考，以系统现行版本为准';
}

/**
 * @param {object} doc
 * @param {{company?:string,title?:string,number?:string,version?:string,effectiveDate?:string}} doc.header
 * @param {boolean} doc.draft  草稿：页脚红字声明 + 正文首行声明
 * @param {boolean} [doc.ai]   内容用到了模型：草稿与批准稿都标明「AI 仅用于起草」；纯程序结果不标
 * @param {Array} doc.blocks   { text, style } | { bi:{zh,en}, style } | { table: string[][] } | { runs:[{text,color,bold}], style }
 * @param {Array<{role:string,name?:string,date?:string,meaning?:string}>} [doc.signatures]  签署栏
 * @param {object} [doc.rules] 双语与字体规则（覆盖 DEFAULT_RULES）
 */
function buildControlledDocx({ header = {}, draft = true, ai = false, blocks = [], signatures = null, rules = {}, footerText = '', format = {} }) {
  const ru = { ...DEFAULT_RULES, ...rules };
  // 口述微调的格式（白名单参数）
  if (format.bodySize) ru.bodySize = Math.round(format.bodySize * 2);
  if (format.zhFont) ru.zhFont = format.zhFont;
  if (format.enFont) ru.enFont = format.enFont;
  const lineSpacing = format.lineSpacing ? Math.round(format.lineSpacing * 240) : 360;
  if (format.firstLineIndentChars != null) ru.indentChars = format.firstLineIndentChars;
  const body = [];
  const notice = aiNotice({ draft, ai });
  if (notice) body.push(para({ text: notice, style: draft ? 'warn' : 'note', noIndent: true }, ru));
  for (const b of blocks) {
    if (!b) continue;
    if (b.table) body.push(table(b.table, ru, b));
    else if (b.bi) body.push(biPara(b, ru));
    else body.push(para(b, ru));
  }
  if (signatures && signatures.length) {
    body.push(para({ text: '签署', style: 'h1' }, ru));
    body.push(table([['职责', '姓名', '签署含义', '日期'], ...signatures.map((s) => [s.role, s.name || '', s.meaning || '', s.date || ''])], ru));
  }
  const foot = footerText || aiFooter({ draft, ai });
  const document = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="${W}" xmlns:r="${R}"><w:body>${body.join('')}<w:sectPr><w:headerReference w:type="default" r:id="rId2"/><w:footerReference w:type="default" r:id="rId3"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1700" w:right="1300" w:bottom="1300" w:left="1300" w:header="600" w:footer="600" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const enF = esc(ru.enFont || DEFAULT_RULES.enFont);
  const zhF = esc(ru.zhFont || DEFAULT_RULES.zhFont);
  const bodySz = num(ru.bodySize, DEFAULT_RULES.bodySize);
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="${W}"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${enF}" w:hAnsi="${enF}" w:eastAsia="${zhF}" w:cs="${enF}"/><w:sz w:val="${bodySz}"/><w:szCs w:val="${bodySz}"/><w:lang w:val="en-US" w:eastAsia="zh-CN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:line="${lineSpacing}" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults></w:styles>`;
  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/styles" Target="styles.xml"/><Relationship Id="rId2" Type="${R}/header" Target="header1.xml"/><Relationship Id="rId3" Type="${R}/footer" Target="footer1.xml"/></Relationships>`;
  const types = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>`;
  const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/></Relationships>`;
  return writeZip([
    { name: '[Content_Types].xml', data: types },
    { name: '_rels/.rels', data: rootRels },
    { name: 'word/document.xml', data: document },
    { name: 'word/styles.xml', data: styles },
    { name: 'word/header1.xml', data: headerXml(header, ru) },
    { name: 'word/footer1.xml', data: footerXml(foot) },
    { name: 'word/_rels/document.xml.rels', data: rels },
  ]);
}

module.exports = { buildControlledDocx, aiNotice, aiFooter, DEFAULT_RULES };
