/**
 * 表格读取：xlsx（自己解析 OOXML）、csv / tsv（自动识别分隔符，UTF-8 不通时按 GBK 解码）。
 * 只取单元格的值（不取样式）；Excel 日期序列号在表头像「时间 / 日期」的列里换成 yyyy-mm-dd hh:mm。
 */
const { readFileSync } = require('node:fs');
const { extname } = require('node:path');
const { readZip } = require('./zip.cjs');
const { decodeXml } = require('./docText.cjs');

const MAX_ROWS = 200000;

function decodeText(buf) {
  let s = buf.toString('utf8');
  if (s.includes('�')) {
    try {
      s = new TextDecoder('gbk').decode(buf);
    } catch {
      /* 没有 GBK 解码器就按 UTF-8 */
    }
  }
  return s.replace(/^﻿/, '');
}

/** CSV：支持引号、引号内换行、"" 转义；分隔符按首行在 , \t ; 中出现最多的那个 */
function parseCsv(text) {
  const first = text.split(/\r?\n/, 1)[0] || '';
  const delim = [',', '\t', ';'].map((d) => [d, first.split(d).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = [];
  let row = [];
  let cell = '';
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else q = false;
      } else cell += c;
      continue;
    }
    if (c === '"' && cell === '') q = true;
    else if (c === delim) {
      row.push(cell);
      cell = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      if (rows.length >= MAX_ROWS) break;
    } else cell += c;
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.map((r) => r.map((x) => x.trim())).filter((r) => r.some((x) => x !== ''));
}

const colIndex = (ref) => {
  const m = /^([A-Z]+)/.exec(ref || '');
  if (!m) return -1;
  let n = 0;
  for (const ch of m[1]) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
};

/** Excel 序列号 → yyyy-mm-dd hh:mm（1900 日期系统） */
function excelDate(serial) {
  const ms = Math.round((Number(serial) - 25569) * 86400 * 1000);
  const d = new Date(ms);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
}

function readXlsx(buf) {
  const files = readZip(buf);
  const get = (n) => (files.get(n) ? files.get(n).toString('utf8') : '');
  const shared = [];
  const ss = get('xl/sharedStrings.xml');
  for (const m of ss.matchAll(/<si>([\s\S]*?)<\/si>/g)) {
    shared.push([...m[1].matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((t) => decodeXml(t[1])).join(''));
  }
  const wb = get('xl/workbook.xml');
  const rels = get('xl/_rels/workbook.xml.rels');
  const relMap = new Map([...rels.matchAll(/<Relationship\b[^>]*>/g)].map((m) => [/Id="([^"]+)"/.exec(m[0])?.[1], /Target="([^"]+)"/.exec(m[0])?.[1]]));
  const sheets = [];
  for (const m of wb.matchAll(/<sheet\b[^>]*>/g)) {
    const name = decodeXml(/name="([^"]*)"/.exec(m[0])?.[1] || `Sheet${sheets.length + 1}`);
    const rid = /r:id="([^"]+)"/.exec(m[0])?.[1];
    let target = relMap.get(rid) || `worksheets/sheet${sheets.length + 1}.xml`;
    target = target.replace(/^\/?xl\//, '').replace(/^\//, '');
    const xml = get(`xl/${target}`);
    const rows = [];
    for (const r of xml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>|<row\b[^>]*\/>/g)) {
      const row = [];
      for (const c of (r[1] || '').matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const attrs = c[1];
        const ref = /r="([A-Z]+\d+)"/.exec(attrs)?.[1];
        const t = /t="([^"]+)"/.exec(attrs)?.[1];
        const body = c[2] || '';
        let v = /<v>([\s\S]*?)<\/v>/.exec(body)?.[1];
        if (t === 's') v = shared[Number(v)] ?? '';
        else if (t === 'inlineStr') v = [...body.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((x) => decodeXml(x[1])).join('');
        else if (t === 'b') v = v === '1' ? 'TRUE' : 'FALSE';
        else v = v == null ? '' : decodeXml(v);
        const idx = ref ? colIndex(ref) : row.length;
        while (row.length < idx) row.push('');
        row[idx] = String(v).trim();
      }
      rows.push(row);
      if (rows.length >= MAX_ROWS) break;
    }
    // 去掉尾部全空行；时间列序列号转日期
    while (rows.length && !rows[rows.length - 1].some((x) => x !== '')) rows.pop();
    const head = rows[0] || [];
    head.forEach((h, j) => {
      if (!/时间|日期|time|date/i.test(h)) return;
      for (let i = 1; i < rows.length; i++) {
        const x = rows[i][j];
        if (/^\d{5}(\.\d+)?$/.test(x || '') && Number(x) > 20000 && Number(x) < 80000) rows[i][j] = excelDate(x);
      }
    });
    sheets.push({ name, rows: rows.filter((r) => r.some((x) => x !== '')) });
  }
  return sheets;
}

/** @returns {{ sheets: { name: string, rows: string[][] }[] }} */
function readTable(file, buf = null) {
  const ext = extname(file).toLowerCase();
  const data = buf || readFileSync(file);
  if (ext === '.xlsx' || ext === '.xlsm') return { sheets: readXlsx(data) };
  if (ext === '.csv' || ext === '.tsv' || ext === '.txt') return { sheets: [{ name: 'Sheet1', rows: parseCsv(decodeText(data)) }] };
  throw new Error('表格只支持 xlsx / csv');
}

/** 数值解析：去千分位、全角，支持 "12.5℃"、"-3"；不是数返回 null */
function num(v) {
  if (v == null) return null;
  const s = String(v).replace(/[，,]/g, '').replace(/[０-９．－]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).trim();
  const m = /^[-+]?\d+(\.\d+)?(e[-+]?\d+)?/i.exec(s);
  if (!m) return null;
  if (s.length > m[0].length + 4) return null; // 后面跟了很多字，不当数
  const n = Number(m[0]);
  return Number.isFinite(n) ? n : null;
}

/** 写最简 csv（UTF-8 BOM，Excel 直接打开不乱码） */
function toCsv(rows) {
  const q = (x) => {
    const s = String(x ?? '');
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return `﻿${rows.map((r) => r.map(q).join(',')).join('\r\n')}`;
}

module.exports = { readTable, readXlsx, parseCsv, decodeText, num, toCsv, excelDate, colIndex };
