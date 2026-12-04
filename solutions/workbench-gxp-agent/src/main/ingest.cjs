/**
 * 文件收取：渲染层传 base64（或本机路径），落到 gxp-agent/inputs/<sha256 前 16 位>/<文件名>，解析成段落 / 表格。
 * 同一文件（哈希相同）只存一份；返回的 sha256 写进记录的 inputs，便于追溯。
 */
const { writeFileSync, mkdirSync, existsSync, readFileSync, statSync } = require('node:fs');
const { join, basename, extname } = require('node:path');
const { extractParas } = require('./docText.cjs');
const { readTable, decodeText } = require('./table.cjs');
const { sha256 } = require('./core.cjs');

const MAX_FILE = 30 * 1024 * 1024;
const DOC_EXT = new Set(['.docx', '.pdf', '.txt', '.md']);
const TABLE_EXT = new Set(['.xlsx', '.xlsm', '.csv', '.tsv']);
const ALLOWED = new Set([...DOC_EXT, ...TABLE_EXT]);

const safeName = (n) => basename(String(n || 'file')).replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').slice(0, 120) || 'file';

/** 表格 → 段落（每行一段，「列名：值」拼接），供检索与引用核对 */
function tableParas(sheets) {
  const paras = [];
  for (const sh of sheets) {
    const head = sh.rows[0] || [];
    paras.push({ i: paras.length, page: null, text: `【${sh.name}】${head.join(' | ')}` });
    for (const r of sh.rows.slice(1, 3001)) {
      const text = r.map((v, j) => (v === '' ? '' : head[j] ? `${head[j]}：${v}` : v)).filter(Boolean).join('；');
      if (text) paras.push({ i: paras.length, page: null, text });
    }
  }
  return paras;
}

/**
 * @param {object} env { dataPath(rel), pdf? }
 * @param {{ name: string, base64?: string, path?: string }} f
 * @returns {Promise<{ name, sha256, rel, ext, isTable, paras, sheets?, warning?, ocr? }>}
 */
async function ingest(env, f) {
  const name = safeName(f?.name || (f?.path ? basename(f.path) : ''));
  const ext = extname(name).toLowerCase();
  if (!ALLOWED.has(ext)) throw new Error(`「${name}」格式不支持（支持 docx / pdf / txt / md / xlsx / csv）`);
  let buf;
  if (f.path) {
    if (!existsSync(f.path)) throw new Error(`文件不存在：${f.path}`);
    if (statSync(f.path).size > MAX_FILE) throw new Error(`「${name}」超过 30MB`);
    buf = readFileSync(f.path);
  } else buf = Buffer.from(String(f?.base64 || ''), 'base64');
  if (!buf.length) throw new Error(`「${name}」是空文件`);
  if (buf.length > MAX_FILE) throw new Error(`「${name}」超过 30MB`);
  const hash = sha256(buf);
  const rel = `gxp-agent/inputs/${hash.slice(0, 16)}/${name}`;
  const abs = env.dataPath(rel);
  if (!existsSync(abs)) {
    mkdirSync(join(abs, '..'), { recursive: true });
    writeFileSync(abs, buf);
  }
  return parseStored(env, { name, sha256: hash, rel, abs, ext });
}

/** 已存文件重新解析（重新生成时用） */
async function parseStored(env, { name, sha256: hash, rel, abs, ext }) {
  const file = abs || env.dataPath(rel);
  const e = ext || extname(name).toLowerCase();
  if (TABLE_EXT.has(e)) {
    const { sheets } = readTable(file);
    return { name, sha256: hash, rel, ext: e, isTable: true, sheets, paras: tableParas(sheets) };
  }
  // 纯文本按行分段（GMP 文件一行一项，共用的 docText 按空行分段会把字段粘在一起）
  if (e === '.txt' || e === '.md') {
    const paras = decodeText(readFileSync(file))
      .split(/\r?\n/)
      .map((t) => t.replace(/\s+$/, ''))
      .filter((t) => t.trim())
      .map((text, i) => ({ i, page: null, text: text.trim() }));
    return { name, sha256: hash, rel, ext: e, isTable: false, paras, warning: paras.length ? null : '文件是空的', ocr: false };
  }
  const doc = await extractParas(file, { pdf: env.pdf });
  return { name, sha256: hash, rel, ext: e, isTable: false, paras: doc.paras, warning: doc.warning || null, ocr: !!doc.ocr };
}

module.exports = { ingest, parseStored, tableParas, safeName, ALLOWED, DOC_EXT, TABLE_EXT, MAX_FILE };
