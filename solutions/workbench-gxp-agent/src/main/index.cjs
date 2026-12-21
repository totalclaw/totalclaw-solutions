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
const { createAudit, createRecords, sha256, readJson, writeJsonAtomic, hashPin, checkPin, newId } = require('./core.cjs');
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
let appUserOverride; // 单测注入：TotalClaw 登录账号 { id, name, dept } 或 null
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
  showDemo: false, // 显示演示模式与示例数据入口（售前演示用）；交付客户时关闭。地址带 demo=1 时仍可打开演示
};

/** 双语排版设置：字体名去掉控制字符并限长（写 Word 时另行转义），颜色只认 6 位十六进制，缩进为 0–8 的整数 */
function cleanBilingual(b) {
  const d = DEFAULT_SETTINGS.bilingual;
  const font = (v, fb) => String(v ?? '').replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 40) || fb;
  const color = (v, fb) => {
    const x = String(v ?? '').trim().replace(/^#/, '');
    return /^[0-9A-Fa-f]{6}$/.test(x) ? x.toUpperCase() : fb;
  };
  const ind = Number(b.bodyEnIndentChars);
  return {
    zhColor: color(b.zhColor, d.zhColor),
    enColor: color(b.enColor, d.enColor),
    titleEnInline: b.titleEnInline !== false,
    bodyEnNewLine: b.bodyEnNewLine !== false,
    bodyEnIndentChars: Number.isFinite(ind) ? Math.min(8, Math.max(0, Math.round(ind))) : d.bodyEnIndentChars,
    zhFont: font(b.zhFont, d.zhFont),
    enFont: font(b.enFont, d.enFont),
  };
}

/** 由管理员统一管控的策略项：锁定后改动须管理员口令；也可由 IT 用策略文件统一下发（只读） */
const POLICY_KEYS = ['citeMode', 'numberCheck', 'onError', 'maskMode', 'requireDifferentApprover', 'syncCompliance', 'departments'];
/**
 * 受管理员锁保护的设置项 = 策略项 + 策略文件路径。路径能指向本人可写的文件，换路径就等于能改全部策略
 * （citeMode:warn、maskMode:off、requireDifferentApprover:false…），所以同样受锁、受 IT 策略文件约束，并进审计。
 * 策略文件本身不能再指定 policyFile（不进 POLICY_KEYS）。
 */
const LOCKED_KEYS = [...POLICY_KEYS, 'policyFile'];

/**
 * 签署人档案：签署口令按姓名登记 [{ id, name, dept, pinHash, createdAt, createdBy }]，签署身份 = 档案 id。
 * 改姓名不会把口令带过去（换了名字就是另一位签署人）；「批准人不能与提交人相同」按档案 id 与姓名同时比对。
 * 旧版只有一个 settings.pinHash：归到改名前的操作人名下（读时推导，保存设置时落盘）。
 */
function signerList(s) {
  if (Array.isArray(s?.signers)) return s.signers.filter((x) => x && x.id && x.name && x.pinHash);
  const name = String(s?.operator?.name || '').trim();
  return s?.pinHash && name ? [legacySigner(s.pinHash, name, s.operator?.dept)] : [];
}
const legacySigner = (pinHash, name, dept) => ({ id: `sg-legacy-${sha256(pinHash).slice(0, 12)}`, name, dept: dept || '', pinHash, createdAt: 0, createdBy: name, legacy: true });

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
  __setAppUserForTests(u) {
    appUserOverride = u;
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
    /**
     * TotalClaw 当前登录账号（宿主 serviceAuth 会话）：平台里没填操作人姓名时，操作人默认就是这个账号。
     * 姓名取显示名 / 昵称，都没有时用打码的手机号；部门取账号的部门。取不到（未登录、旧版 App）返回 null。
     */
    const appUser = () => {
      if (appUserOverride !== undefined) return appUserOverride;
      try {
        const u = deps?.serviceAuth?.readSession?.()?.user;
        if (!u) return null;
        const phone = String(u.phone || '').trim();
        const name = String(u.displayName || u.nickname || (phone.length >= 7 ? `${phone.slice(0, 3)}****${phone.slice(-4)}` : phone) || '').replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 30);
        return name ? { id: String(u.id || ''), name, dept: String(u.department || '').trim().slice(0, 30) } : null;
      } catch {
        return null;
      }
    };
    const settings = () => {
      const s = readJson(P('settings.json'), {});
      const pf = policyFile(s);
      const base = { ...DEFAULT_SETTINGS, ...s, operator: { ...DEFAULT_SETTINGS.operator, ...(s.operator || {}) }, risk: { ...DEFAULT_SETTINGS.risk, ...(s.risk || {}) }, bilingual: { ...DEFAULT_SETTINGS.bilingual, ...(s.bilingual || {}) }, mapping: { ...DEFAULT_SETTINGS.mapping, ...(s.mapping || {}) } };
      // 没填操作人姓名：用 TotalClaw 登录账号（部门没填时一并带上）；填过的以平台里填的为准
      const au = base.operator.name ? null : appUser();
      base.operator = au ? { ...base.operator, name: au.name, dept: base.operator.dept || au.dept, source: 'app', appUserId: au.id } : { ...base.operator, source: base.operator.name ? 'local' : '' };
      return { ...base, ...(pf?.policy || {}), signers: signerList(s), policySource: pf?.policy ? 'file' : s.policyLockHash ? 'locked' : 'local', policyPath: pf?.path || '', policyError: pf?.error || '' };
    };
    /** 当前操作人 + 其签署人档案（口令、档案 id）。没登记口令的 signerId 为空 */
    const operator = () => {
      const s = settings();
      const sg = s.signers.find((x) => x.name === s.operator.name) || null;
      return { ...s.operator, pinHash: sg ? sg.pinHash : '', signerId: sg ? sg.id : '' };
    };
    /**
     * 身份受控：策略已由管理员锁定，或（本机 / IT 下发的）策略要求「批准人不能与提交人相同」。
     * 受控时改成未登记签署口令的姓名、登记新的签署口令都须管理员口令；切换到已登记的签署人须输入其本人口令。
     */
    const identityGuarded = (cur, eff) => !!cur.policyLockHash || !!eff.requireDifferentApprover;
    /** 给界面的设置：去掉口令哈希，签署人只给姓名 / 部门 */
    const publicSettings = (s) => {
      const signers = s.signers || [];
      return { ...s, pinHash: undefined, policyLockHash: undefined, signers: signers.map((x) => ({ name: x.name, dept: x.dept || '' })), hasPin: signers.some((x) => x.name === s.operator?.name), policyLocked: !!s.policyLockHash, identityGuarded: identityGuarded(s, s) };
    };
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

    env.metaInfo = () => ({ version: ctx.version, appVersion: ctx.appVersion, model: llmHost ? llmHost.label() : llmOverride ? 'test' : '', dataDir: P('.') });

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
        settings: publicSettings(s),
        urs: pkg('resources/urs.json')?.items || [],
        catalog: pkg('resources/regulations-catalog.json')?.items || [],
        dataDir: P('.'),
      };
    });

    /** 审计用的设置快照（不含口令哈希；签署人只记姓名与档案 id） */
    const auditView = (x) => ({
      operator: x.operator || null,
      company: x.company || '',
      requireDifferentApprover: !!x.requireDifferentApprover,
      risk: x.risk || null,
      signers: signerList(x).map((g) => ({ id: g.id, name: g.name })),
      maskMode: x.maskMode || 'auto',
      citeMode: x.citeMode || 'strict',
      numberCheck: x.numberCheck !== false,
      onError: x.onError || 'retry',
      syncCompliance: x.syncCompliance !== false,
      departments: x.departments || [],
      policyFile: x.policyFile || '',
      showDemo: !!x.showDemo,
    });
    h('settings.save', (p0) => {
      const p = p0 || {};
      const cur = readJson(P('settings.json'), {});
      const eff = settings();
      const fileManaged = !!policyFile(cur)?.policy;
      const lockHash = cur.policyLockHash || '';
      const adminOk = () => !!lockHash && checkPin(p.adminPin, lockHash);
      // 策略项（含策略文件路径）：被策略文件管控时只读；被管理员锁定时须管理员口令；角色变更同样受锁定约束
      const touchesPolicy =
        POLICY_KEYS.some((k) => k in p && p[k] !== undefined && JSON.stringify(p[k]) !== JSON.stringify(eff[k])) ||
        (typeof p.policyFile === 'string' && p.policyFile.trim() !== String(cur.policyFile || '').trim()) ||
        (p.operator && (p.operator.role || 'user') !== (cur.operator?.role || 'user'));
      if (touchesPolicy) {
        if (fileManaged) throw new Error('策略由 IT 统一下发（策略文件），本机不能修改');
        if (lockHash && !adminOk()) throw new Error('策略已由管理员锁定，修改须输入管理员口令');
      }

      // ── 操作人身份：姓名与签署人档案 ──
      const guarded = identityGuarded(cur, eff);
      const needAdmin = (what) => {
        if (!lockHash) throw new Error(`按策略（批准人不能与提交人相同），${what}须管理员口令：请管理员先在「幻觉管控与统一策略」里设置管理员口令（锁定策略）`);
        if (!adminOk()) throw new Error(`策略已由管理员锁定，${what}须输入管理员口令`);
      };
      const legacyPin = !Array.isArray(cur.signers) && cur.pinHash ? cur.pinHash : '';
      const signers = signerList(cur).map((x) => ({ ...x })); // 旧版口令按改名前的姓名登记
      const curName = String(cur.operator?.name || '').trim();
      const newName = p.operator ? String(p.operator.name || '').trim().slice(0, 30) : curName;
      let identity = null;
      if (p.operator && newName !== curName) {
        const target = signers.find((x) => x.name === newName);
        if (target) {
          // 切换到已登记签署口令的人：须其本人输入口令（无论是否受控）
          if (!p.switchPin || !checkPin(p.switchPin, target.pinHash)) throw new Error(`「${newName}」已登记签署口令，切换到该操作人须输入其本人的签署口令`);
          identity = { from: curName, to: newName, via: 'signerPin', signerId: target.id };
        } else if (curName && guarded) {
          // 受控时改成未登记的姓名（含清空）须管理员口令：否则提交后改个名就能以「另一个人」批准
          needAdmin('修改操作人姓名');
          identity = { from: curName, to: newName, via: 'adminPin' };
        } else identity = { from: curName, to: newName, via: curName ? 'free' : 'first' };
      }
      // 从没填过姓名时设的旧版口令：归到这次填的姓名
      if (legacyPin && !curName && newName && !signers.length) signers.push(legacySigner(legacyPin, newName, p.operator?.dept));

      let signer = null;
      if (typeof p.pin === 'string') {
        if (p.pin && p.pin.length < 4) throw new Error('签署口令至少 4 位');
        if (!newName) throw new Error('请先填写操作人姓名：签署口令按姓名登记');
        const mine = signers.find((x) => x.name === newName);
        if (mine) {
          // 改口令 / 清除口令须验证原口令；档案 id 不变（还是同一个人）
          if (!checkPin(p.oldPin, mine.pinHash)) throw new Error('原签署口令不正确');
          if (p.pin) {
            mine.pinHash = hashPin(p.pin);
            mine.legacy = undefined;
            signer = { op: 'change', id: mine.id, name: newName };
          } else {
            signers.splice(signers.indexOf(mine), 1);
            signer = { op: 'remove', id: mine.id, name: newName };
          }
        } else if (p.pin) {
          // 登记新的签署人。还没有任何签署人：当前操作人直接登记。已有签署人时——
          //   受控：须管理员口令（否则谁都能用自己的口令登记成别人的名字）；
          //   不受控：须任一位已登记的签署人输入其口令确认（保持「本机设了口令，没口令的人签不了」，改个名不能绕过）
          let via = 'first';
          let vouchedBy = '';
          if (signers.length) {
            if (guarded) {
              needAdmin('登记新的签署口令');
              via = 'adminPin';
            } else {
              const by = signers.find((x) => p.vouchPin && checkPin(p.vouchPin, x.pinHash));
              if (!by) throw new Error('本机已有签署人登记了签署口令：登记新的签署人须由任一位已登记的签署人输入其口令确认');
              via = `vouch:${by.id}`;
              vouchedBy = by.name;
            }
          }
          // 登记方式与担保人记进档案：锁定策略后管理员在「签署人管理」里看得出哪些名字是别人担保登记的，按需撤销
          const g = { id: newId('sg'), name: newName, dept: String(p.operator?.dept ?? cur.operator?.dept ?? '').trim().slice(0, 30), pinHash: hashPin(p.pin), createdAt: Date.now(), createdBy: curName || newName, via, ...(vouchedBy ? { vouchedBy } : {}) };
          signers.push(g);
          signer = { op: 'register', id: g.id, name: newName, via };
        }
      }

      const next = { ...cur };
      if (p.operator) next.operator = { name: newName, dept: String(p.operator.dept || '').trim().slice(0, 30), role: p.operator.role === 'admin' ? 'admin' : 'user' };
      if (['strict', 'warn'].includes(p.citeMode)) next.citeMode = p.citeMode;
      if (typeof p.numberCheck === 'boolean') next.numberCheck = p.numberCheck;
      if (['retry', 'stop'].includes(p.onError)) next.onError = p.onError;
      if (Array.isArray(p.departments)) next.departments = p.departments.map((x) => String(x).trim()).filter(Boolean).slice(0, 50);
      if (typeof p.policyFile === 'string') next.policyFile = p.policyFile.trim().slice(0, 500);
      if (typeof p.company === 'string') next.company = p.company.trim().slice(0, 60);
      if (typeof p.requireDifferentApprover === 'boolean') next.requireDifferentApprover = p.requireDifferentApprover;
      if (p.risk) {
        const hi = Number(p.risk.high);
        const md = Number(p.risk.medium);
        if (!(hi > md && md > 0 && hi <= 125)) throw new Error('风险阈值需满足 0 < 中 < 高 ≤ 125');
        next.risk = { high: hi, medium: md };
      }
      if (p.bilingual) next.bilingual = cleanBilingual({ ...DEFAULT_SETTINGS.bilingual, ...(cur.bilingual || {}), ...p.bilingual });
      if (['auto', 'required', 'off'].includes(p.maskMode)) next.maskMode = p.maskMode;
      if (typeof p.syncCompliance === 'boolean') next.syncCompliance = p.syncCompliance;
      if (typeof p.showDemo === 'boolean') next.showDemo = p.showDemo;
      if (p.mapping) next.mapping = { ...DEFAULT_SETTINGS.mapping, ...(cur.mapping || {}), ...p.mapping };
      // 旧版口令迁移进签署人档案；从没填过姓名时设的旧版口令还没有主人，先原样保留，等第一次填姓名时归过去
      if (!(legacyPin && !curName && !newName)) {
        next.signers = signers;
        delete next.pinHash;
      }
      writeJsonAtomic(P('settings.json'), next);
      log('settings.save', { type: 'settings', id: 'settings', title: '平台设置' }, { before: auditView(cur), after: auditView(next), detail: identity || signer ? { identity, signer } : null });
      return publicSettings(settings());
    });

    // ── 策略锁定 / 导出 / 导入（系统级统一管控） ──
    h('policy.lock', (p) => {
      const cur = readJson(P('settings.json'), {});
      if (cur.policyLockHash) {
        if (!checkPin(p?.adminPin, cur.policyLockHash)) throw new Error('管理员口令不正确');
        delete cur.policyLockHash;
        writeJsonAtomic(P('settings.json'), cur);
        log('policy.unlock', { type: 'policy', id: 'policy', title: '策略解锁' });
        return { locked: false };
      }
      if (String(p?.adminPin || '').length < 6) throw new Error('管理员口令至少 6 位');
      cur.policyLockHash = hashPin(p.adminPin);
      writeJsonAtomic(P('settings.json'), cur);
      log('policy.lock', { type: 'policy', id: 'policy', title: '策略锁定' }, { after: Object.fromEntries(LOCKED_KEYS.map((k) => [k, settings()[k] ?? ''])) });
      return { locked: true };
    });
    // ── 签署人管理（管理员）：列出已登记签署口令的人、撤销某人的签署口令（离职、口令泄露、没锁策略时被担保登记的名字）。
    // 撤销后此人签不了；策略锁定下重新登记（重置口令）须管理员口令。管理员口令就是策略锁口令：没锁策略就没有管理员，不能管理。
    const requireAdmin = (cur, pin) => {
      if (!cur.policyLockHash) throw new Error('还没有设置管理员口令：请先在「幻觉管控与统一策略」里锁定策略（设置管理员口令），再管理签署人');
      if (!checkPin(pin, cur.policyLockHash)) throw new Error('管理员口令不正确');
    };
    h('signer.list', (p) => {
      const cur = readJson(P('settings.json'), {});
      requireAdmin(cur, p?.adminPin);
      return signerList(cur).map((g) => ({ id: g.id, name: g.name, dept: g.dept || '', createdAt: g.createdAt || 0, createdBy: g.createdBy || '', via: g.via || (g.legacy ? 'legacy' : ''), vouchedBy: g.vouchedBy || '' }));
    });
    h('signer.revoke', (p) => {
      const cur = readJson(P('settings.json'), {});
      requireAdmin(cur, p?.adminPin);
      const signers = signerList(cur).map((x) => ({ ...x }));
      const id = String(p?.id || '').trim();
      const name = String(p?.name || '').trim();
      const target = signers.find((x) => (id ? x.id === id : !!name && x.name === name));
      if (!target) throw new Error(`没有登记这位签署人：${id || name || '（未指定）'}`);
      const next = { ...cur, signers: signers.filter((x) => x !== target) };
      delete next.pinHash; // 旧版单口令读出时已归进档案，撤销时一并去掉
      writeJsonAtomic(P('settings.json'), next);
      const reason = String(p?.reason || '').trim().slice(0, 200);
      log('signer.revoke', { type: 'settings', id: 'signers', title: '撤销签署口令' }, { reason, before: auditView(cur), after: auditView(next), detail: { signer: { op: 'revoke', id: target.id, name: target.name, via: 'adminPin' } } });
      return publicSettings(settings());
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
    require('./api-search.cjs')(env);
    require('./api-accept.cjs')(env);

    ctx.log.info('gxp-agent activated');
  },

  deactivate() {},
};

// 供单测：同目录下清理
module.exports.__internals = { DEFAULT_SETTINGS, readdirSync, existsSync, rmSync };
