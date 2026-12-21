/**
 * 系统对接（URS-F-27；客户问题：DMS / TMS / QMS / LIMS / MES / 数采怎么衔接、生产数据怎么拉通）。
 *
 * 一个「连接器」= 系统类型 + 方向 + 方式：
 *   拉取（pull）
 *     · 目录：对方系统的导出目录 / 共享盘（DMS 导出文件 → 知识库；LIMS / MES / 数采 / QMS 导出的 csv、xlsx → 数据集）
 *     · HTTP 接口：GET 返回 CSV 或 JSON（JSON 用路径取数组，如 data.items），落成数据集；返回文件的落进知识库
 *   推送（push，受控记录批准后自动执行，也可手动）
 *     · 文件（DMS）：批准后的 Word + 元数据 JSON 写到目录，或 POST 到接口
 *     · 培训（TMS）：SOP / SMP 批准后生成培训任务（编号、名称、版本、生效日期、培训部门）写到目录（追加 CSV）或 POST 到接口
 * 数据集可直接作为文档智能体（年度回顾等）、趋势分析、异常因素分析的数据来源。
 * 凭据（Token）只存本机账号数据目录，界面上只显示掩码；所有拉取 / 推送写审计。
 */
const { readdirSync, statSync, existsSync, mkdirSync, writeFileSync, appendFileSync } = require('node:fs');
const { join, extname, basename } = require('node:path');
const { readJson, writeJsonAtomic, newId, sha256, aiUsed } = require('./core.cjs');
const { ingest, TABLE_EXT } = require('./ingest.cjs');
const { toCsv } = require('./table.cjs');
const S = require('./stats.cjs');

const SYSTEMS = ['DMS', 'TMS', 'QMS', 'LIMS', 'MES', '数采', 'ERP', '其他'];

// ── 网页系统：内置浏览器打开并自动登录 ──
/** 只在保存的那个域名上填密码；页面被重定向到别处就不填 */
const hostOf = (u) => {
  try {
    return new URL(u).hostname;
  } catch {
    return '';
  }
};
function loginFillScript(host, username, password) {
  return `(() => {
  if (location.hostname !== ${JSON.stringify(host)}) return 'off-site';
  const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  const pw = Array.from(document.querySelectorAll('input[type="password"]')).find(vis);
  if (!pw) return 'no-form';
  const scope = pw.closest('form') || document;
  const texts = Array.from(scope.querySelectorAll('input')).filter((el) => vis(el) && ['text', 'tel', 'email', ''].includes((el.getAttribute('type') || '').toLowerCase()));
  const user = texts.filter((el) => el.compareDocumentPosition(pw) & Node.DOCUMENT_POSITION_FOLLOWING).pop() || texts[0];
  if (!user) return 'no-user';
  const set = (el, v) => { const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value'); el.focus(); d.set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
  set(user, ${JSON.stringify(username)}); set(pw, ${JSON.stringify(password)});
  return 'filled';
})()`;
}
/** 抓当前页：标题、正文、页面里最大的表格 */
const CAPTURE_SCRIPT = `(() => {
  const tables = Array.from(document.querySelectorAll('table')).map((t) => Array.from(t.rows).map((r) => Array.from(r.cells).map((c) => (c.innerText || '').trim().replace(/\\s+/g, ' ')))).filter((rows) => rows.length >= 2);
  tables.sort((a, b) => b.length * (b[0] || []).length - a.length * (a[0] || []).length);
  return { url: location.href, host: location.hostname, title: document.title, text: (document.body && document.body.innerText || '').slice(0, 400000), table: tables[0] || null, tableCount: tables.length };
})()`;
const mask = (v) => (v ? `${String(v).slice(0, 3)}***${String(v).slice(-2)}` : '');

/** JSON → 表格行：取 path 指向的数组；数组元素是对象时取键的并集作表头 */
function jsonToRows(data, path) {
  let arr = data;
  for (const k of String(path || '').split('.').filter(Boolean)) arr = arr?.[k];
  if (!Array.isArray(arr)) throw new Error(`返回的 JSON 在「${path || '根'}」处不是数组`);
  if (!arr.length) return [[]];
  if (Array.isArray(arr[0])) return arr.map((r) => r.map((x) => (x == null ? '' : String(x))));
  const keys = [...new Set(arr.flatMap((o) => Object.keys(o || {})))];
  return [keys, ...arr.map((o) => keys.map((k) => (o?.[k] == null ? '' : typeof o[k] === 'object' ? JSON.stringify(o[k]) : String(o[k]))))];
}

module.exports = function registerConnect(env) {
  const { h, P, log, records, settings } = env;
  const electron = () => {
    try {
      return require('electron');
    } catch {
      return null;
    }
  };
  // 系统钥匙串（Electron safeStorage）；单测可注入
  const safe = () => env.secureStore || electron()?.safeStorage || null;
  const canEncrypt = () => {
    try {
      return !!safe()?.isEncryptionAvailable();
    } catch {
      return false;
    }
  };
  const encrypt = (v) => safe().encryptString(String(v)).toString('base64');
  const decrypt = (c) => {
    try {
      return c && canEncrypt() ? safe().decryptString(Buffer.from(c, 'base64')) : '';
    } catch {
      return '';
    }
  };
  const tabs = () => env.browserTabs || env.ctx.host?.deps?.embeddedBrowserTabs || null;
  const all = () => readJson(P('connectors.json'), { items: [] }).items;
  const saveAll = (items) => writeJsonAtomic(P('connectors.json'), { items });
  const pub = ({ passwordCipher, ...c }) => ({ ...c, hasPassword: !!passwordCipher, headers: Object.fromEntries(Object.entries(c.headers || {}).map(([k, v]) => [k, mask(v)])) });

  // ── 数据集 ──
  const dsAll = () => readJson(P('datasets/index.json'), { items: [] }).items;
  const dsSave = (items) => writeJsonAtomic(P('datasets/index.json'), { items });
  async function addDataset(file, meta) {
    const f = await ingest(env, file);
    if (!f.isTable) throw new Error(`「${f.name}」不是表格`);
    const items = dsAll();
    const dup = items.find((x) => x.sha256 === f.sha256);
    if (dup) return { dataset: dup, duplicate: true };
    const ds = { id: newId('ds'), name: meta.name || f.name, fileName: f.name, rel: f.rel, sha256: f.sha256, system: meta.system || '其他', connectorId: meta.connectorId || null, sheets: f.sheets.map((s) => ({ name: s.name, rows: s.rows.length - 1, head: s.rows[0] || [] })), pulledAt: Date.now(), by: env.who() };
    items.unshift(ds);
    dsSave(items.slice(0, 2000));
    log('dataset.add', { type: 'dataset', id: ds.id, title: ds.name }, { after: { sha256: ds.sha256, system: ds.system }, detail: { connectorId: ds.connectorId } });
    return { dataset: ds, duplicate: false };
  }
  env.datasetRef = (id) => {
    const d = dsAll().find((x) => x.id === id);
    if (!d) throw new Error('数据集不存在');
    return { name: d.fileName, sha256: d.sha256, rel: d.rel };
  };
  h('datasets.list', (p) => dsAll().filter((d) => !p?.system || d.system === p.system));
  h('datasets.upload', async (p) => {
    const out = [];
    for (const f of Array.isArray(p?.files) ? p.files : []) out.push((await addDataset(f, { system: p.system || '其他' })).dataset);
    return out;
  });
  h('datasets.remove', (p) => {
    const items = dsAll();
    const d = items.find((x) => x.id === p?.id);
    if (!d) throw new Error('数据集不存在');
    if (!String(p.reason || '').trim()) throw new Error('删除须写明理由');
    dsSave(items.filter((x) => x.id !== d.id));
    log('dataset.remove', { type: 'dataset', id: d.id, title: d.name }, { reason: p.reason });
    return { ok: true };
  });

  // ── 连接器配置 ──
  h('connectors.list', () => ({ systems: SYSTEMS, items: all().map(pub) }));
  h('connectors.save', (p) => {
    const c = p?.item || {};
    if (!String(c.name || '').trim()) throw new Error('请填写名称');
    if (!SYSTEMS.includes(c.system)) throw new Error('请选择系统类型');
    if (c.mode === 'web') c.direction = 'web';
    if (!['pull', 'push', 'web'].includes(c.direction)) throw new Error('请选择方向');
    if (!['dir', 'http', 'web'].includes(c.mode)) throw new Error('请选择方式');
    if (c.mode === 'web' && !/^https?:\/\//i.test(String(c.url || ''))) throw new Error('请填写系统网址（http / https）');
    if (c.mode === 'dir' && !String(c.dir || '').trim()) throw new Error('请填写目录');
    if (c.mode === 'http' && !/^https?:\/\//i.test(String(c.url || ''))) throw new Error('请填写 http(s) 接口地址');
    const items = all();
    const old = c.id ? items.find((x) => x.id === c.id) : null;
    // 头部值没改（仍是掩码）就沿用旧值
    const headers = {};
    for (const [k, v] of Object.entries(c.headers || {})) {
      if (!k.trim()) continue;
      headers[k.trim()] = old && old.headers?.[k] && v === mask(old.headers[k]) ? old.headers[k] : String(v);
    }
    // 网页系统：密码只存系统钥匙串加密后的密文；留空表示沿用已保存的密码
    let passwordCipher = old?.passwordCipher || '';
    let warn = '';
    if (c.mode === 'web' && typeof c.password === 'string' && c.password) {
      if (canEncrypt()) passwordCipher = encrypt(c.password);
      else warn = '本机系统钥匙串不可用，密码没有保存，每次登录请手动输入';
    }
    if (c.mode === 'web' && c.clearPassword) passwordCipher = '';
    const next = { id: old ? old.id : newId('cn'), name: String(c.name).slice(0, 60), system: c.system, direction: c.direction, mode: c.mode, username: c.mode === 'web' ? String(c.username || '').trim().slice(0, 80) : '', passwordCipher: c.mode === 'web' ? passwordCipher : '', target: c.direction === 'pull' ? (c.target === 'kb' ? 'kb' : 'data') : null, pushKinds: c.direction === 'push' ? (Array.isArray(c.pushKinds) && c.pushKinds.length ? c.pushKinds.filter((x) => ['document', 'training'].includes(x)) : ['document']) : [], dir: String(c.dir || '').trim(), url: String(c.url || '').trim(), headers, jsonPath: String(c.jsonPath || '').trim(), enabled: c.enabled !== false, lastRun: old ? old.lastRun : null, updatedAt: Date.now(), updatedBy: env.who() };
    saveAll(old ? items.map((x) => (x.id === old.id ? next : x)) : [...items, next]);
    log(old ? 'connector.update' : 'connector.add', { type: 'connector', id: next.id, title: `${next.system} · ${next.name}` }, { after: { direction: next.direction, mode: next.mode, target: next.target, dir: next.dir, url: next.url, headers: Object.keys(headers), username: next.username || undefined, password: next.mode === 'web' ? (passwordCipher ? '已加密保存' : '未保存') : undefined } });
    return { ...pub(next), warn };
  });
  h('connectors.remove', (p) => {
    const items = all();
    const c = items.find((x) => x.id === p?.id);
    if (!c) throw new Error('没有这个连接器');
    saveAll(items.filter((x) => x.id !== c.id));
    log('connector.remove', { type: 'connector', id: c.id, title: c.name }, { reason: p.reason || null });
    return { ok: true };
  });
  const setRun = (id, lastRun) => saveAll(all().map((x) => (x.id === id ? { ...x, lastRun } : x)));

  h('connectors.test', async (p) => {
    const c = all().find((x) => x.id === p?.id);
    if (!c) throw new Error('没有这个连接器');
    if (c.mode === 'dir') return existsSync(c.dir) ? { ok: true, msg: `目录可访问，${readdirSync(c.dir).length} 个条目` } : { ok: false, msg: '目录不存在或无权限' };
    try {
      const r = await fetch(c.url, { method: 'GET', headers: c.headers, signal: AbortSignal.timeout(15000) });
      return { ok: r.ok, msg: `HTTP ${r.status} ${r.headers.get('content-type') || ''}` };
    } catch (e) {
      return { ok: false, msg: e.message };
    }
  });

  /** 拉取一次 */
  h('connectors.pull', async (p) => {
    const c = all().find((x) => x.id === p?.id);
    if (!c || c.direction !== 'pull') throw new Error('没有这个拉取连接器');
    const source = `${c.system} 对接：${c.name}`;
    let res;
    try {
      if (c.mode === 'dir' && c.target === 'kb') {
        const r = await env.syncDir(c.dir, source);
        res = { added: r.added.length, unchanged: r.unchanged, failed: r.failed.length, missing: r.missing.length };
      } else if (c.mode === 'dir') {
        if (!existsSync(c.dir)) throw new Error('目录不存在');
        let added = 0;
        let unchanged = 0;
        const failed = [];
        for (const n of readdirSync(c.dir)) {
          const f = join(c.dir, n);
          if (!TABLE_EXT.has(extname(n).toLowerCase()) || !statSync(f).isFile()) continue;
          try {
            const r = await addDataset({ name: n, path: f }, { system: c.system, connectorId: c.id, name: `${c.system}·${n}` });
            r.duplicate ? unchanged++ : added++;
          } catch (e) {
            failed.push(`${n}：${e.message}`);
          }
        }
        res = { added, unchanged, failed: failed.length, errors: failed.slice(0, 10) };
      } else {
        const r = await fetch(c.url, { method: 'GET', headers: c.headers, signal: AbortSignal.timeout(120000) });
        if (!r.ok) throw new Error(`接口返回 HTTP ${r.status}`);
        const ct = r.headers.get('content-type') || '';
        const buf = Buffer.from(await r.arrayBuffer());
        const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');
        if (c.target === 'kb') {
          const cd = r.headers.get('content-disposition') || '';
          const name = decodeURIComponent((/filename\*?=(?:UTF-8'')?"?([^";]+)/i.exec(cd) || [])[1] || basename(new URL(c.url).pathname) || `${c.name}.txt`);
          const x = await env.addDoc({ name, base64: buf.toString('base64') }, { source, sourcePath: c.url });
          res = { added: x.duplicate ? 0 : 1, unchanged: x.duplicate ? 1 : 0 };
        } else {
          let csv;
          if (/json/i.test(ct) || /^\s*[[{]/.test(buf.toString('utf8', 0, 64))) csv = toCsv(jsonToRows(JSON.parse(buf.toString('utf8')), c.jsonPath));
          else csv = buf.toString('utf8');
          const x = await addDataset({ name: `${c.name}-${stamp}.csv`, base64: Buffer.from(csv).toString('base64') }, { system: c.system, connectorId: c.id, name: `${c.system}·${c.name} ${stamp}` });
          res = { added: x.duplicate ? 0 : 1, unchanged: x.duplicate ? 1 : 0, rows: x.dataset.sheets[0]?.rows };
        }
      }
      setRun(c.id, { at: Date.now(), ok: true, ...res });
      log('connector.pull', { type: 'connector', id: c.id, title: source }, { detail: res });
      return res;
    } catch (e) {
      setRun(c.id, { at: Date.now(), ok: false, error: e.message });
      log('connector.pull', { type: 'connector', id: c.id, title: source }, { detail: { ok: false, error: e.message } });
      throw new Error(`拉取失败：${e.message}`);
    }
  });

  // ── 推送：批准后把受控文件交回 DMS、把培训任务交给 TMS ──
  const isTrainingDoc = (r) => r.kind === 'doc' && /SOP|SMP|规程|制度/i.test(`${r.content?.header?.number || ''} ${r.title} ${r.agentId || ''}`);
  async function pushOne(c, r) {
    const out = [];
    const meta = { recordId: r.id, title: r.title, number: r.content?.header?.number || r.docNo || '', version: r.content?.header?.version || String(r.version), effectiveDate: r.content?.header?.effectiveDate || '', status: r.status, approvedBy: (r.approvals || []).map((a) => a.name).join('、'), approvedAt: (r.approvals || []).slice(-1)[0]?.at || '', contentHash: r.contentHash, source: 'GxP AI 智能体平台' };
    if (c.pushKinds.includes('document') && env.exporters[r.kind]) {
      const doc = await env.exporters[r.kind](r, 'docx');
      if (c.mode === 'dir') {
        mkdirSync(c.dir, { recursive: true });
        const fn = doc.name.replace(/[\\/:*?"<>|]/g, '_');
        writeFileSync(join(c.dir, fn), doc.buffer);
        writeFileSync(join(c.dir, `${fn}.json`), JSON.stringify({ ...meta, fileName: fn, sha256: sha256(doc.buffer) }, null, 2));
      } else {
        const resp = await fetch(c.url, { method: 'POST', headers: { 'content-type': 'application/json', ...c.headers }, body: JSON.stringify({ ...meta, fileName: doc.name, base64: doc.buffer.toString('base64'), sha256: sha256(doc.buffer) }), signal: AbortSignal.timeout(120000) });
        if (!resp.ok) throw new Error(`接口返回 HTTP ${resp.status}`);
      }
      out.push('document');
    }
    if (c.pushKinds.includes('training') && isTrainingDoc(r)) {
      const task = { 文件编号: meta.number, 文件名称: meta.title, 版本: meta.version, 生效日期: meta.effectiveDate || '待定', 培训对象部门: r.dept || '待定', 批准人: meta.approvedBy, 批准时间: meta.approvedAt, 来源记录: r.id };
      if (c.mode === 'dir') {
        mkdirSync(c.dir, { recursive: true });
        const f = join(c.dir, 'GxP-培训任务.csv');
        const rows = existsSync(f) ? [Object.values(task)] : [Object.keys(task), Object.values(task)];
        appendFileSync(f, (existsSync(f) ? '\r\n' : '') + toCsv(rows).replace(/^﻿/, existsSync(f) ? '' : '﻿'));
      } else {
        const resp = await fetch(c.url, { method: 'POST', headers: { 'content-type': 'application/json', ...c.headers }, body: JSON.stringify({ type: 'training', ...task }), signal: AbortSignal.timeout(60000) });
        if (!resp.ok) throw new Error(`接口返回 HTTP ${resp.status}`);
      }
      out.push('training');
    }
    return out;
  }
  /** 批准后自动推送（失败不影响批准本身，记录在审计与记录上） */
  env.onApproved = async (r) => {
    const cs = all().filter((c) => c.enabled && c.direction === 'push');
    const results = [];
    for (const c of cs) {
      try {
        const kinds = await pushOne(c, r);
        if (kinds.length) results.push({ connector: c.name, system: c.system, ok: true, kinds });
      } catch (e) {
        results.push({ connector: c.name, system: c.system, ok: false, error: e.message });
      }
    }
    if (results.length) {
      r.pushes = [...(r.pushes || []), ...results.map((x) => ({ ...x, at: Date.now() }))];
      records.put(r);
      records.log(r, 'connector.push', { detail: results });
    }
    return results;
  };
  h('connectors.pushRecord', async (p) => {
    const r = records.get(p?.id);
    if (r.status !== 'approved') throw new Error('只有已批准的记录可以推送');
    return env.onApproved(r);
  });

  /** 打开网页系统并自动填写登录（验证码、滑块、点登录由人完成） */
  h('connectors.openWeb', async (p) => {
    const c = all().find((x) => x.id === p?.id);
    if (!c || c.mode !== 'web') throw new Error('没有这个网页系统');
    const tb = tabs();
    if (!tb) throw new Error('内置浏览器不可用（需要在 TotalClaw 企业助手里运行）');
    const host = hostOf(c.url);
    const tab = await tb.create({ url: c.url, contextId: `gxp-${c.id}`, source: 'agent', activate: true });
    try { tb.setAutomationPaused(tab.id, true); } catch { /* 没有自动化在跑 */ }
    try { tb.setVisible(true); } catch { /* 忽略 */ }
    let password = decrypt(c.passwordCipher);
    let result = !c.username || !password ? 'no-credential' : 'no-form';
    for (let i = 0; i < 20 && (result === 'no-form' || result === 'off-site'); i += 1) {
      await new Promise((r) => setTimeout(r, p?.fast ? 50 : 750));
      if (hostOf(tb.currentUrlOf(tab.id)) !== host) { result = 'off-site'; continue; }
      try { result = String(await tb.evalInTab(tab.id, loginFillScript(host, c.username, password))); } catch { result = 'no-form'; }
      if (result === 'no-user') break;
    }
    password = '';
    setRun(c.id, { at: Date.now(), ok: result === 'filled' || result === 'no-form', opened: true, filled: result === 'filled' });
    log('connector.webOpen', { type: 'connector', id: c.id, title: `${c.system} · ${c.name}` }, { detail: { url: c.url, filled: result === 'filled', reason: result } });
    return { opened: true, filled: result === 'filled', reason: result, tabId: tab.id };
  });

  /** 抓取已打开网页：正文存入知识库，或页面里最大的表格存为数据集 */
  h('connectors.webCapture', async (p) => {
    const c = all().find((x) => x.id === p?.id);
    if (!c || c.mode !== 'web') throw new Error('没有这个网页系统');
    const tb = tabs();
    if (!tb) throw new Error('内置浏览器不可用');
    const tabId = tb.tabIdForAgentContext(`gxp-${c.id}`);
    if (!tabId) throw new Error('请先「打开并登录」，再到要抓取的页面');
    if (hostOf(tb.currentUrlOf(tabId)) !== hostOf(c.url)) throw new Error('当前页面不在这个系统的域名下，已拦下');
    const pg = await tb.evalInTab(tabId, CAPTURE_SCRIPT);
    const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');
    const safe = String(pg.title || c.name).replace(/[\\/:*?"<>|]/g, '_').slice(0, 60);
    let res;
    if (p.as === 'data') {
      if (!pg.table) throw new Error('当前页面没有找到表格');
      const x = await addDataset({ name: `${safe}-${stamp}.csv`, base64: Buffer.from(toCsv(pg.table)).toString('base64') }, { system: c.system, connectorId: c.id, name: `${c.system}·${safe} ${stamp}` });
      res = { as: 'data', rows: pg.table.length - 1, duplicate: x.duplicate, datasetId: x.dataset.id };
    } else {
      if (!String(pg.text || '').trim()) throw new Error('当前页面没有文字');
      const x = await env.addDoc({ name: `${safe}.txt`, base64: Buffer.from(`${pg.title}\n来源：${pg.url}\n抓取：${new Date().toLocaleString('zh-CN')}\n\n${pg.text}`).toString('base64') }, { source: `${c.system} 网页`, sourcePath: pg.url, status: '参考' });
      res = { as: 'kb', duplicate: x.duplicate, docId: x.doc.id };
    }
    log('connector.webCapture', { type: 'connector', id: c.id, title: `${c.system} · ${c.name}` }, { detail: { url: pg.url, ...res } });
    return res;
  });

  env.exporters.trend = (r) => {
    const { buildControlledDocx } = require('./gxpDocx.cjs');
    const t = r.content.result;
    const blocks = [
      { text: r.title, style: 'title' },
      { text: `数据：${r.content.fileName}（${r.content.sheet}），横轴：${t.xName}`, style: 'note' },
      { table: [['指标', 'n', '均值', '标准差', '范围', '控制限', 'Cpk', '失控点', '连续同侧', '连续升降', '超标'], ...t.metrics.map((m) => [m.name, String(m.n), String(m.mean), String(m.sd), `${m.min}~${m.max}`, `${m.lcl}~${m.ucl}`, m.cpk == null ? '—' : String(m.cpk), m.outControl.join('、') || '0', m.run9.join('、') || '0', m.trend6.join('、') || '0', m.oos.join('、') || '0'])] },
      { text: '统计口径（默认，待用户方确认）', style: 'h1' },
      { table: [['项目', '定义'], ...t.definitions] },
    ];
    return { name: `${r.title}-V${r.version}.docx`, buffer: buildControlledDocx({ header: { company: settings().company || '', title: r.title, version: String(r.version).padStart(2, '0') }, draft: r.status !== 'approved', ai: aiUsed(r), blocks, signatures: env.sigRows(r), rules: settings().bilingual }) };
  };

  // ── 趋势分析（数据集或上传表） ──
  h('trend.run', async (p) => {
    const ref = p?.datasetId ? env.datasetRef(p.datasetId) : p?.ref;
    if (!ref?.rel) throw new Error('请选择数据集或上传数据表');
    const { parseStored } = require('./ingest.cjs');
    const f = await parseStored(env, ref);
    const sh = f.sheets.find((x) => x.name === p.sheet) || f.sheets[0];
    const t = S.trend(sh.rows, { xCol: p.xCol, cols: p.cols, specs: p.specs || {}, decimals: settings().mapping.decimals + 1 });
    return records.create({ kind: 'trend', title: String(p.title || `趋势分析：${f.name}`).slice(0, 120), content: { fileName: f.name, sheet: sh.name, result: t, facts: S.trendFactsText(t) }, inputs: [{ name: f.name, sha256: f.sha256 }], trace: { method: '程序计算（控制限、Nelson 规则 2/3、Cpk）' }, pending: 0 });
  });
};

module.exports.jsonToRows = jsonToRows;
module.exports.loginFillScript = loginFillScript;
