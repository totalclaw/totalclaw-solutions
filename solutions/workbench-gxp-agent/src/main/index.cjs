/**
 * GxP AI 智能体平台 主进程入口（hostApi 2，手写 CommonJS）。
 *
 * 十个模块：总览与需求追溯 · 知识库 · 文档智能体 · 翻译与英文库 · 法规与标准 · 审核校对 · 数据分析 · 会议纪要 · 审计追踪 · 平台与设置
 * 宿主能力（只有本入口能 require host:）：workbenchLlm（模型）、documentExtractor（PDF / 扫描件文字）、localAsr（本机语音转写）、electron（保存 / 选目录对话框）。
 * 数据：账号目录 gxp-agent/（settings、kb、regs、records、audit、inputs、terms、criteria、exports）。
 * 原则：AI 输出一律以草稿进入受控记录，状态只能由人推进；引用、统计、RPN 等由程序核对或计算；每个改动进审计哈希链。
 */
const { mkdirSync, writeFileSync, readdirSync, existsSync, rmSync } = require('node:fs');
const { join } = require('node:path');
const { createAudit, createRecords, sha256, readJson, writeJsonAtomic, hashPin, newId } = require('./core.cjs');
const { parseJsonLoose } = require('./gen.cjs');
const K = require('./kb.cjs');
const { createHostApi } = require('./hostapi.cjs');

const D = 'gxp-agent';

function hostLlm(ctx, deps) {
  if (!deps) return null;
  try {
    const { createWorkbenchLlm } = require('host:apps/desktop-shell/src/main/services/workbenchLlm.ts');
    const wl = createWorkbenchLlm(deps, { logTag: 'gxp-agent', moduleModel: () => '' });
    return {
      call: async (prompt, timeoutMs = 300_000) => {
        const r = await wl.llm('gxp-agent', prompt, timeoutMs);
        return { text: r.text, model: r.model || '' };
      },
      label: () => {
        try {
          return wl.moduleModel ? wl.moduleModel('gxp-agent') : '';
        } catch {
          return '';
        }
      },
    };
  } catch (e) {
    ctx.log.warn(`宿主模型模块不可用：${e.message}`);
    return null;
  }
}

function hostPdf() {
  try {
    const { extractDocument } = require('host:apps/desktop-shell/src/main/services/documentExtractor.ts');
    return (file) => extractDocument(file);
  } catch {
    return null;
  }
}

function hostAsr() {
  try {
    const m = require('host:apps/desktop-shell/src/main/services/localAsr.ts');
    return typeof m.transcribeWavLocal === 'function' ? m.transcribeWavLocal : null;
  } catch {
    return null;
  }
}

/** 宿主模块（只有入口能 require host:）；取不到返回 null，功能降级 */
function hostModule(path) {
  try {
    return require(`host:${path}`);
  } catch {
    return null;
  }
}

let llmOverride = null; // 单测注入：(prompt) => string | { text, model }
let asrOverride = null;
let saveOverride = null; // 单测注入：(name, buffer) => { path }
let hostApiOverride = null; // 单测注入：替换 qiye_api 封装
let secureOverride = null; // 单测注入：系统钥匙串
let tabsOverride = null; // 单测注入：内置浏览器

const DEFAULT_SETTINGS = {
  operator: { name: '', dept: '' },
  pinHash: '',
  company: '',
  requireDifferentApprover: false,
  risk: { high: 40, medium: 16 },
  bilingual: { zhColor: '000000', enColor: '0070C0', titleEnInline: true, bodyEnNewLine: true, bodyEnIndentChars: 2, zhFont: '宋体', enFont: 'Times New Roman' },
  mapping: { decimals: 2 },
  maskMode: 'auto', // auto：App 脱敏服务可用就先脱敏再发模型；required：不可用则不发；off：不脱敏
  syncCompliance: true, // 提交 / 批准同步进 App 合规复核队列
  citeMode: 'strict', // strict：未核实出处 / 数字未核对 / 【待确认】须人工处理后才能提交；warn：只提示
  numberCheck: true, // 生成内容中的数字须能在数据或资料里找到
  onError: 'retry', // 生成某一步出错：retry 自动重试一次仍失败再中断转人工；stop 立即中断转人工。任何情况都不自动补写内容
  departments: [], // 部门清单（可见范围）
};

/** 由管理员统一管控的策略项：锁定后改动须管理员口令；也可由 IT 用策略文件统一下发（只读） */
const POLICY_KEYS = ['citeMode', 'numberCheck', 'onError', 'maskMode', 'requireDifferentApprover', 'syncCompliance', 'departments'];

module.exports = {
  hostApi: 2,
  __setLlmForTests(fn) {
    llmOverride = fn;
  },
  __setAsrForTests(fn) {
    asrOverride = fn;
  },
  __setSaveForTests(fn) {
    saveOverride = fn;
  },
  __setHostApiForTests(api) {
    hostApiOverride = api;
  },
  __setBrowserForTests(tabs, secure) {
    tabsOverride = tabs;
    secureOverride = secure;
  },

  activate(ctx) {
    const deps = ctx.host?.deps || null;
    const llmHost = hostLlm(ctx, deps);
    const extractPdf = hostPdf();
    const asrHost = hostAsr();
    const hostApi = hostApiOverride || createHostApi({
      deps,
      workbenchApi: deps ? hostModule('apps/desktop-shell/src/main/ipc/workbenchApi.ts') : null,
      knowledge: deps ? hostModule('apps/desktop-shell/src/main/services/knowledgeBase/service.ts') : null,
      hostAudit: deps ? hostModule('apps/desktop-shell/src/main/services/audit.ts') : null,
      log: (m) => ctx.log.warn(m),
    });
    /** PDF：宿主文档抽取；没有文字层（扫描件）时改走 qiye_api /v1/doc/ocr */
    const pdf = extractPdf
      ? async (file) => {
          const doc = await extractPdf(file);
          const empty = !(doc.pages || []).some((p) => String(p.text || '').trim());
          if (!empty) return doc;
          try {
            const pages = await hostApi.ocrPdf(file);
            if (pages.some((p) => p.text.trim())) return { pages, ocr: true, warning: '扫描件，文字由 App OCR 识别，请核对' };
          } catch (e) {
            ctx.log.warn(`OCR 不可用：${e.message}`);
          }
          return doc;
        }
      : null;
    const P = (rel) => ctx.dataPath(`${D}/${rel}`);
    mkdirSync(P('.'), { recursive: true });

    // ── 设置与操作人 ──
    /** IT 统一下发的策略文件（环境变量 GXP_POLICY_FILE 或设置里的共享路径），存在时覆盖本机策略且只读 */
    const policyFile = (s) => {
      const f = String(process.env.GXP_POLICY_FILE || s.policyFile || '').trim();
      if (!f) return null;
      const v = readJson(f, null);
      return v && typeof v === 'object' ? { path: f, policy: Object.fromEntries(POLICY_KEYS.filter((k) => k in v).map((k) => [k, v[k]])) } : { path: f, policy: null, error: '策略文件读取失败' };
    };
    const settings = () => {
      const s = readJson(P('settings.json'), {});
      const pf = policyFile(s);
      const base = { ...DEFAULT_SETTINGS, ...s, operator: { ...DEFAULT_SETTINGS.operator, ...(s.operator || {}) }, risk: { ...DEFAULT_SETTINGS.risk, ...(s.risk || {}) }, bilingual: { ...DEFAULT_SETTINGS.bilingual, ...(s.bilingual || {}) }, mapping: { ...DEFAULT_SETTINGS.mapping, ...(s.mapping || {}) } };
      return { ...base, ...(pf?.policy || {}), policySource: pf?.policy ? 'file' : s.policyLockHash ? 'locked' : 'local', policyPath: pf?.path || '', policyError: pf?.error || '' };
    };
    const operator = () => ({ ...settings().operator, pinHash: settings().pinHash });
    const auditLocal = createAudit(P('audit'));
    // 每条审计同时写一份到 App 治理审计日志（logs/audit.jsonl），本地哈希链仍是判定依据
    const audit = { ...auditLocal, append: (e) => { const x = auditLocal.append(e); hostApi.mirrorAudit(x); return x; } };
    /** 部门可见范围：管理员看全部；条目没设部门的全员可见；否则只有所列部门可见 */
    const visible = (depts) => {
      const op = settings().operator;
      return op.role === 'admin' || !Array.isArray(depts) || !depts.length || depts.includes(op.dept);
    };
    const records = createRecords(P('records'), { audit, operator, settings, visible });
    const who = () => operator().name || '未设置操作人';
    const log = (action, object, extra = {}) => audit.append({ user: who(), action, object, ...extra });

    // ── 模型 ──
    const hasModel = () => !!(llmOverride || llmHost);
    const rawLlm = async (prompt, timeoutMs) => {
      if (llmOverride) {
        const r = await llmOverride(prompt);
        return typeof r === 'string' ? { text: r, model: 'test' } : r;
      }
      if (!llmHost) throw new Error('本机模型不可用（宿主未提供模型通道），请在 App 设置里配置模型');
      return llmHost.call(prompt, timeoutMs);
    };
    /** 发给模型前经 App 脱敏服务替换人名、电话、证件号等，回来后还原（还原后再做原文核对） */
    const llm = async (prompt, timeoutMs) => {
      const mode = settings().maskMode;
      let m = null;
      if (mode !== 'off') {
        try {
          m = await hostApi.mask(prompt);
        } catch (e) {
          m = null;
          ctx.log.warn(`脱敏失败：${e.message}`);
        }
        if (!m && mode === 'required') throw new Error('设置要求先脱敏再发模型，但 App 脱敏服务不可用（请登录并确认 App 底层服务已就绪）');
      }
      const r = await rawLlm(m ? m.text : prompt, timeoutMs);
      if (!m) return { ...r, masked: false };
      return { ...r, text: await hostApi.restore(m.sessionId, r.text), masked: true, maskStats: m.stats };
    };
    /** 返回 { data, model, promptSha256 }：提示词摘要与模型名写进记录 trace */
    const llmJson = async (prompt, timeoutMs) => {
      let r;
      let data;
      let retried = false;
      try {
        r = await llm(prompt, timeoutMs);
        data = parseJsonLoose(r.text);
      } catch (e) {
        // 出错策略：retry 自动重试一次（只重试调用与格式，不补写内容）；stop 直接中断转人工
        if (settings().onError !== 'retry') throw new Error(`模型这一步出错，已按策略中断，请人工处理：${e.message}`);
        retried = true;
        try {
          r = await llm(`${prompt}\n\n（上一次的输出无法解析，请严格只输出 JSON。）`, timeoutMs);
          data = parseJsonLoose(r.text);
        } catch (e2) {
          throw new Error(`模型这一步重试后仍出错，已中断，请人工处理：${e2.message}`);
        }
      }
      return { data, retried, model: r.model || (llmHost ? llmHost.label() : ''), promptSha256: sha256(prompt), raw: r.text, masked: !!r.masked, maskStats: r.maskStats || null };
    };

    // ── 知识库存储 ──
    const kbIndex = () => readJson(P('kb/index.json'), { docs: [] });
    const kbSaveIndex = (ix) => writeJsonAtomic(P('kb/index.json'), ix);
    const parasCache = new Map();
    const kbParas = (id) => {
      if (parasCache.has(id)) return parasCache.get(id);
      const d = readJson(P(`kb/docs/${String(id).replace(/[^\w-]/g, '')}.json`), null);
      if (!d) return null;
      parasCache.set(id, d.paras);
      if (parasCache.size > 200) parasCache.delete(parasCache.keys().next().value);
      return d.paras;
    };
    const kbDoc = (id) => kbIndex().docs.find((d) => d.id === id) || null;
    const kbPut = (meta, paras) => {
      writeJsonAtomic(P(`kb/docs/${meta.id}.json`), { id: meta.id, paras, chunks: K.buildChunks(paras) });
      parasCache.delete(meta.id);
    };
    const kbChunks = (ids) => {
      const ix = kbIndex();
      const docs = ix.docs.filter((d) => (!ids || !ids.length || ids.includes(d.id)) && d.status !== '废止' && visible(d.depts));
      const out = [];
      for (const d of docs) {
        const f = readJson(P(`kb/docs/${d.id}.json`), null);
        if (!f) continue;
        f.chunks.forEach((c, k) => out.push({ ...c, key: `${d.id}#${k}`, docId: d.id, docTitle: d.title, docNumber: d.number, docVersion: d.version, title: `${d.title} ${d.number}` }));
      }
      return out;
    };

    // ── 保存文件：有 electron 弹保存框，否则写数据目录 exports/ ──
    const saveFile = async (defaultName, buffer, filters) => {
      if (saveOverride) return saveOverride(defaultName, buffer);
      let target = null;
      try {
        const { dialog, BrowserWindow, app } = require('electron');
        const win = deps?.getMainWindow?.() || BrowserWindow.getFocusedWindow() || undefined;
        const res = await dialog.showSaveDialog(win, { defaultPath: join(app.getPath('documents'), defaultName), filters: filters || [{ name: 'Word', extensions: ['docx'] }] });
        if (res.canceled || !res.filePath) return { canceled: true };
        target = res.filePath;
      } catch {
        target = P(`exports/${defaultName}`);
        mkdirSync(join(target, '..'), { recursive: true });
      }
      writeFileSync(target, buffer);
      try {
        require('electron').shell.showItemInFolder(target);
      } catch {
        /* 无 electron（单测） */
      }
      return { path: target };
    };
    const pickDir = async () => {
      const { dialog, BrowserWindow } = require('electron');
      const win = deps?.getMainWindow?.() || BrowserWindow.getFocusedWindow() || undefined;
      const r = await dialog.showOpenDialog(win, { properties: ['openDirectory'] });
      return r.canceled || !r.filePaths?.length ? null : r.filePaths[0];
    };

    const h = (name, fn) => ctx.handle(name, fn);
    const pkg = (rel) => readJson(ctx.packagePath(rel), null);

    const env = {
      ctx, h, P, D, pkg, settings, operator, who, audit, records, log, llm, llmJson, hasModel,
      pdf, asr: () => asrOverride || asrHost, saveFile, pickDir, hostApi, visible, browserTabs: tabsOverride, secureStore: secureOverride,
      kbIndex, kbSaveIndex, kbParas, kbDoc, kbPut, kbChunks, parasCache,
      dataPath: (rel) => ctx.dataPath(rel), newId,
    };

    // ── 设置 / 总览 / 平台 ──
    h('meta', () => {
      const s = settings();
      return {
        version: ctx.version,
        appVersion: ctx.appVersion,
        hasModel: hasModel(),
        model: llmHost ? llmHost.label() : llmOverride ? 'test' : '',
        canPdf: !!pdf,
        canAsr: !!(asrOverride || asrHost),
        host: hostApi.info(),
        settings: { ...s, pinHash: undefined, policyLockHash: undefined, hasPin: !!s.pinHash, policyLocked: !!s.policyLockHash },
        urs: pkg('resources/urs.json')?.items || [],
        catalog: pkg('resources/regulations-catalog.json')?.items || [],
        dataDir: P('.'),
      };
    });

    const POLICY_SET = new Set(POLICY_KEYS);
    h('settings.save', (p) => {
      const cur = readJson(P('settings.json'), {});
      // 策略项：被策略文件管控时只读；被管理员锁定时须管理员口令；角色变更同样受锁定约束
      const touchesPolicy = Object.keys(p || {}).some((k) => POLICY_SET.has(k) && JSON.stringify(p[k]) !== JSON.stringify(settings()[k])) || (p?.operator && (p.operator.role || 'user') !== (cur.operator?.role || 'user'));
      if (touchesPolicy) {
        if (policyFile(cur)?.policy) throw new Error('策略由 IT 统一下发（策略文件），本机不能修改');
        if (cur.policyLockHash && !require('./core.cjs').checkPin(p.adminPin, cur.policyLockHash)) throw new Error('策略已由管理员锁定，修改须输入管理员口令');
      }
      const before = { operator: cur.operator || null, company: cur.company || '', requireDifferentApprover: !!cur.requireDifferentApprover, risk: cur.risk || null, hasPin: !!cur.pinHash, maskMode: cur.maskMode || 'auto', citeMode: cur.citeMode || 'strict', onError: cur.onError || 'retry', departments: cur.departments || [] };
      const next = { ...cur };
      if (p?.operator) next.operator = { name: String(p.operator.name || '').trim().slice(0, 30), dept: String(p.operator.dept || '').trim().slice(0, 30), role: p.operator.role === 'admin' ? 'admin' : 'user' };
      if (['strict', 'warn'].includes(p?.citeMode)) next.citeMode = p.citeMode;
      if (typeof p?.numberCheck === 'boolean') next.numberCheck = p.numberCheck;
      if (['retry', 'stop'].includes(p?.onError)) next.onError = p.onError;
      if (Array.isArray(p?.departments)) next.departments = p.departments.map((x) => String(x).trim()).filter(Boolean).slice(0, 50);
      if (typeof p?.policyFile === 'string') next.policyFile = p.policyFile.trim();
      if (typeof p?.company === 'string') next.company = p.company.trim().slice(0, 60);
      if (typeof p?.requireDifferentApprover === 'boolean') next.requireDifferentApprover = p.requireDifferentApprover;
      if (p?.risk) {
        const hi = Number(p.risk.high);
        const md = Number(p.risk.medium);
        if (!(hi > md && md > 0 && hi <= 125)) throw new Error('风险阈值需满足 0 < 中 < 高 ≤ 125');
        next.risk = { high: hi, medium: md };
      }
      if (p?.bilingual) next.bilingual = { ...DEFAULT_SETTINGS.bilingual, ...(cur.bilingual || {}), ...p.bilingual };
      if (['auto', 'required', 'off'].includes(p?.maskMode)) next.maskMode = p.maskMode;
      if (typeof p?.syncCompliance === 'boolean') next.syncCompliance = p.syncCompliance;
      if (p?.mapping) next.mapping = { ...DEFAULT_SETTINGS.mapping, ...(cur.mapping || {}), ...p.mapping };
      if (typeof p?.pin === 'string') {
        if (p.pin && p.pin.length < 4) throw new Error('签署口令至少 4 位');
        // 改口令须验证旧口令
        if (cur.pinHash && !require('./core.cjs').checkPin(p.oldPin, cur.pinHash)) throw new Error('原签署口令不正确');
        next.pinHash = p.pin ? hashPin(p.pin) : '';
      }
      writeJsonAtomic(P('settings.json'), next);
      const after = { operator: next.operator || null, company: next.company || '', requireDifferentApprover: !!next.requireDifferentApprover, risk: next.risk || null, hasPin: !!next.pinHash, maskMode: next.maskMode || 'auto', citeMode: next.citeMode || 'strict', onError: next.onError || 'retry', departments: next.departments || [] };
      log('settings.save', { type: 'settings', id: 'settings', title: '平台设置' }, { before, after });
      return { ...settings(), pinHash: undefined, policyLockHash: undefined, hasPin: !!next.pinHash };
    });

    // ── 策略锁定 / 导出 / 导入（系统级统一管控） ──
    h('policy.lock', (p) => {
      const cur = readJson(P('settings.json'), {});
      if (cur.policyLockHash) {
        if (!require('./core.cjs').checkPin(p?.adminPin, cur.policyLockHash)) throw new Error('管理员口令不正确');
        delete cur.policyLockHash;
        writeJsonAtomic(P('settings.json'), cur);
        log('policy.unlock', { type: 'policy', id: 'policy', title: '策略解锁' });
        return { locked: false };
      }
      if (String(p?.adminPin || '').length < 6) throw new Error('管理员口令至少 6 位');
      cur.policyLockHash = hashPin(p.adminPin);
      writeJsonAtomic(P('settings.json'), cur);
      log('policy.lock', { type: 'policy', id: 'policy', title: '策略锁定' }, { after: Object.fromEntries(POLICY_KEYS.map((k) => [k, settings()[k]])) });
      return { locked: true };
    });
    h('policy.export', async () => {
      const s = settings();
      const body = { $comment: 'GxP AI 智能体平台统一策略。放到共享位置，各电脑设置环境变量 GXP_POLICY_FILE 或在平台设置里填写策略文件路径，即按此执行且本机不能修改。', ...Object.fromEntries(POLICY_KEYS.map((k) => [k, s[k]])) };
      const res = await saveFile('gxp-policy.json', Buffer.from(JSON.stringify(body, null, 2)), [{ name: 'JSON', extensions: ['json'] }]);
      if (!res.canceled) log('policy.export', { type: 'policy', id: 'policy', title: '导出策略' }, { detail: body });
      return res;
    });

    h('dashboard', () => {
      const list = records.list();
      const by = (st) => list.filter((r) => r.status === st).length;
      const ix = kbIndex();
      const regs = readJson(P('regs/index.json'), { items: [] }).items;
      return {
        counts: { draft: by('draft'), review: by('review'), approved: by('approved'), pending: list.filter((r) => r.status === 'draft' && r.pending > 0).reduce((s, r) => s + r.pending, 0), kb: ix.docs.length, regs: regs.length, terms: (readJson(P('terms/terms.json'), { items: [] }).items || []).length, criteria: (readJson(P('criteria.json'), { items: [] }).items || []).length },
        review: list.filter((r) => r.status === 'review').slice(0, 20),
        recent: list.slice(0, 12),
        audit: audit.verify(),
      };
    });

    require('./api-kb.cjs')(env);
    require('./api-docs.cjs')(env);
    require('./api-quality.cjs')(env);
    require('./api-connect.cjs')(env);
    require('./api-trial.cjs')(env);
    require('./api-meeting.cjs')(env);

    ctx.log.info('gxp-agent activated');
  },

  deactivate() {},
};

// 供单测：同目录下清理
module.exports.__internals = { DEFAULT_SETTINGS, readdirSync, existsSync, rmSync };
