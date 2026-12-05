/**
 * 法务部 · 合同审查工作台 主进程入口（hostApi 2，手写 CommonJS）。
 *
 * 七步：① 上传与预分析 ② 立场声明 ③ 审查模板 ④ 条款抽取 ⑤ 逐条审查与分级 ⑥ 修订建议与采纳 ⑦ 报告与归档
 * 参照（只借功能与交互，代码自写）：xiaodingfeng/contract-review（MIT）、anthropics/knowledge-work-plugins legal（Apache-2.0）、
 * evolsb/claude-legal-skill（MIT）、CSlawyer1985/contract-review-pro（无许可证，只借思路）、CUAD 类别名（CC BY 4.0）。
 *
 * 宿主能力（只有本入口能 require host: / npm:）：workbenchLlm（模型）、documentExtractor（PDF 文字）、electron（保存对话框）。
 * 数据：legal-agent/reviews/<id>.json、legal-agent/files/<id>/、legal-agent/playbooks.json（自定义模板版本）
 */
const { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, existsSync } = require('node:fs');
const { join, basename, extname } = require('node:path');
const { randomUUID } = require('node:crypto');
const { extractParas } = require('./docText.cjs');
const R = require('./review.cjs');
const { buildDocx, buildRevisedDocx } = require('./docx.cjs');

const D = 'legal-agent';
const MAX_FILE = 20 * 1024 * 1024;
const ALLOWED = new Set(['.docx', '.pdf', '.txt', '.md']);

const BAD_FORMAT = '模型这次返回的内容格式不对，已自动重试仍未成功，请再点一次';

/** 从 start 起找配平的 {...}（跳过字符串里的括号）；找不到返回 -1 */
function balancedEnd(s, start) {
  let depth = 0;
  let inStr = false;
  for (let i = start; i < s.length; i++) {
    const c = s[i];
    if (inStr) {
      if (c === '\\') i++;
      else if (c === '"') inStr = false;
    } else if (c === '"') inStr = true;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return i;
  }
  return -1;
}

/**
 * 修补模型 JSON 里最常见的两类毛病：字符串里没转义的换行 / 制表符等控制字符，以及 } ] 前多余的逗号。
 * 只在字符串外删逗号、只在字符串内转义，不改动其它内容。
 */
function repairJson(src) {
  let out = '';
  let inStr = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inStr) {
      if (c === '\\') {
        out += c + (src[i + 1] ?? '');
        i++;
      } else if (c === '"') {
        inStr = false;
        out += c;
      } else if (c === '\n') out += '\\n';
      else if (c === '\r') out += '\\r';
      else if (c === '\t') out += '\\t';
      else if (c < ' ') out += `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`;
      else out += c;
      continue;
    }
    if (c === '"') inStr = true;
    else if (c === ',') {
      let j = i + 1;
      while (j < src.length && /\s/.test(src[j])) j++;
      if (src[j] === '}' || src[j] === ']') continue; // 尾逗号
    }
    out += c;
  }
  return out;
}

/**
 * 宽松解析模型返回的 JSON：去掉代码块标记，只认**最外层**那个对象（第一个 { 起配平到的 }，或到最后一个 }）。
 * 模型在 JSON 后面多写一段说明（或多给一个对象）时，取配平的那一段就行；有尾逗号 / 字符串里裸换行先修补再解析。
 * 仍解析不了就按格式错误处理（调用方会自动重试一次）——绝不退回到里面的某个小对象：
 * 原来外层坏了会拿到第一条风险 / 第一条门槛，审查结果变成「0 条风险、风险较低」，JD 被清空。
 * 失败抛人话错误，不把解析器原文给用户。
 */
function parseJsonLoose(text) {
  const s = String(text || '').replace(/```(?:json)?/gi, '');
  const a = s.indexOf('{');
  if (a < 0) throw new Error(BAD_FORMAT);
  const candidates = [];
  const e = balancedEnd(s, a);
  if (e > a) candidates.push(s.slice(a, e + 1));
  const b = s.lastIndexOf('}');
  if (b > a && b !== e) candidates.push(s.slice(a, b + 1));
  for (const c of candidates) {
    for (const src of [c, repairJson(c)]) {
      try {
        const v = JSON.parse(src);
        if (v && typeof v === 'object' && !Array.isArray(v)) return v;
      } catch {
        /* 下一种写法 */
      }
    }
  }
  throw new Error(BAD_FORMAT);
}

function hostLlm(ctx, deps) {
  if (!deps) return null;
  try {
    const { createWorkbenchLlm } = require('host:apps/desktop-shell/src/main/services/workbenchLlm.ts');
    const wl = createWorkbenchLlm(deps, { logTag: 'legal-agent', moduleModel: () => '' });
    return async (prompt, timeoutMs = 240_000) => (await wl.llm('legal-agent', prompt, timeoutMs)).text;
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

let llmOverride = null; // 单测注入
let activityOverride = null; // 单测注入

module.exports = {
  hostApi: 2,
  /** 单测用：模型 JSON 宽松解析 */
  __parseJsonLoose: parseJsonLoose,
  __setLlmForTests(fn) {
    llmOverride = fn;
  },
  __setActivityForTests(fn) {
    activityOverride = fn;
  },

  activate(ctx) {
    const deps = ctx.host?.deps || null;
    const llmHost = hostLlm(ctx, deps);
    const pdf = hostPdf();
    const llm = async (prompt, timeoutMs) => {
      const fn = llmOverride || llmHost;
      if (!fn) throw new Error('本机模型不可用（宿主未提供模型通道）');
      return fn(prompt, timeoutMs);
    };
    // 格式不对自动重试一次（模型偶尔在 JSON 后面多写说明 / 截断）；还不行给人话报错
    const llmJson = async (prompt) => {
      try {
        return parseJsonLoose(await llm(prompt));
      } catch (e) {
        if (e.message !== BAD_FORMAT) throw e;
        ctx.log.warn('模型返回格式不对，自动重试一次');
        return parseJsonLoose(await llm(`${prompt}\n\n（上一次的输出不是合法 JSON。这次只输出一个 JSON 对象，前后不要任何文字。）`));
      }
    };
    // LG7：调模型的几步期间报给宿主（status.report 带回主控，大屏法务部节点下显示「逐条审查」）；旧宿主没有就不报
    let reportActivity = activityOverride || null;
    if (!reportActivity && deps) {
      try {
        reportActivity = require('host:apps/desktop-shell/src/main/services/workbenchActivity.ts').reportWorkbenchActivity;
      } catch {
        reportActivity = null;
      }
    }
    const track = (label, fn) => async (p) => {
      const key = `legal:${String(p?.id || '')}`;
      const report = (a) => {
        try {
          reportActivity && reportActivity(key, a);
        } catch {
          /* 上报失败不影响工作台 */
        }
      };
      report({ legionId: 'legion-legal', label });
      try {
        return await fn(p);
      } finally {
        report(null);
      }
    };

    const clauseTypes = JSON.parse(readFileSync(ctx.packagePath('resources/clause-types.json'), 'utf8')).items;
    const statutes = JSON.parse(readFileSync(ctx.packagePath('resources/statutes.json'), 'utf8')).items;
    const builtinBooks = readdirSync(ctx.packagePath('resources/playbooks'))
      .filter((f) => f.endsWith('.json'))
      .map((f) => ({ ...JSON.parse(readFileSync(ctx.packagePath(`resources/playbooks/${f}`), 'utf8')), builtin: true }));

    /** 模板：内置 + 自定义版本快照（{ [id]: [版本1, 版本2…] }，取最新） */
    const customBooks = () => ctx.readJson(`${D}/playbooks.json`, {});
    const playbooks = () => {
      const custom = customBooks();
      return builtinBooks.map((b) => {
        const vs = custom[b.id];
        return vs && vs.length ? { ...b, ...vs[vs.length - 1], builtin: false, versions: vs.length } : { ...b, versions: 0 };
      });
    };
    const bookOf = (id, version) => {
      const b = builtinBooks.find((x) => x.id === id) || builtinBooks[0];
      const vs = customBooks()[b.id] || [];
      if (version && vs[version - 1]) return { ...b, ...vs[version - 1] };
      return vs.length ? { ...b, ...vs[vs.length - 1] } : b;
    };

    const recPath = (id) => `${D}/reviews/${String(id).replace(/[^\w-]/g, '')}.json`;
    const load = (id) => {
      const r = ctx.readJson(recPath(id), null);
      if (!r) throw new Error('找不到这份审查');
      // 旧版风险指数是「100 起扣」（数越小越危险），读出来按新算法重算一次
      if (r.review && r.summary && r.summary.indexVersion !== R.RISK_INDEX_VERSION) r.summary = R.summarize(r.review.risks, r.review.missing);
      return r;
    };
    const save = (r) => {
      r.updatedAt = Date.now();
      ctx.writeJson(recPath(r.id), r);
      ctx.emit('review-changed', { id: r.id });
      return r;
    };

    const h = (name, fn) => ctx.handle(name, fn);

    h('meta', () => ({ playbooks: playbooks(), clauseTypes, stances: R.STANCE_LABEL, hasModel: !!(llmOverride || llmHost), canPdf: !!pdf }));

    h('review.list', () => {
      const dir = ctx.dataPath(`${D}/reviews`);
      if (!existsSync(dir)) return [];
      return readdirSync(dir)
        .filter((f) => f.endsWith('.json'))
        .map((f) => ctx.readJson(`${D}/reviews/${f}`, null))
        .filter(Boolean)
        .map((r) => ({ id: r.id, fileName: r.fileName, title: r.pre?.title || '', createdAt: r.createdAt, updatedAt: r.updatedAt, summary: r.summary || null }))
        .sort((a, b) => b.updatedAt - a.updatedAt);
    });
    h('review.get', (p) => load(p?.id));
    h('review.remove', (p) => {
      const r = load(p?.id);
      rmSync(ctx.dataPath(recPath(r.id)), { force: true });
      rmSync(ctx.dataPath(`${D}/files/${r.id}`), { recursive: true, force: true });
      return { ok: true };
    });

    /** ① 上传：渲染层传 base64，落到本方案数据目录后抽取段落 */
    const storeUpload = async (id, fileName, base64) => {
      const name = basename(String(fileName || 'contract.docx')).replace(/[\\/:*?"<>|]/g, '_');
      if (!ALLOWED.has(extname(name).toLowerCase())) throw new Error('只支持 docx / pdf / txt / md');
      const buf = Buffer.from(String(base64 || ''), 'base64');
      if (!buf.length) throw new Error('文件是空的');
      if (buf.length > MAX_FILE) throw new Error('文件超过 20MB');
      const dir = ctx.dataPath(`${D}/files/${id}`);
      mkdirSync(dir, { recursive: true });
      const file = join(dir, name);
      writeFileSync(file, buf);
      return { name, doc: await extractParas(file, { pdf }) };
    };

    h('review.create', async (p) => {
      const id = `lg-${Date.now().toString(36)}-${randomUUID().slice(0, 4)}`;
      const { name, doc } = await storeUpload(id, p?.fileName, p?.base64);
      if (!doc.paras.length) throw new Error(doc.warning || '没有读到合同文字');
      return save({
        id,
        fileName: name,
        kind: doc.kind,
        ocr: doc.ocr,
        warning: doc.warning || null,
        paras: doc.paras,
        createdAt: Date.now(),
        pre: null,
        stance: { side: 'neutral', partyName: '', mustKeep: [], tradeable: [] },
        playbook: null,
        clauses: null,
        review: null,
        summary: null,
        rebuttals: {},
      });
    });

    /**
     * 运营中心派来的合同（AI 数字员工在界面上操作）：按本机路径收合同，等同用户点「上传合同」。
     * 路径来自宿主的自动操作单（运营中心附件 / 员工机临时文件），只收允许的类型，大小同上传上限。
     */
    h('review.createFromPath', async (p) => {
      const path = String(p?.path || '');
      const name = basename(String(p?.name || path));
      if (!path || !existsSync(path)) throw new Error('合同文件不存在');
      if (!ALLOWED.has(extname(path).toLowerCase()) && !ALLOWED.has(extname(name).toLowerCase())) throw new Error('只支持 docx / pdf / txt / md');
      const buf = readFileSync(path);
      if (buf.length > MAX_FILE) throw new Error('文件超过 20MB');
      const fileName = ALLOWED.has(extname(name).toLowerCase()) ? name : basename(path);
      const id = `lg-${Date.now().toString(36)}-${randomUUID().slice(0, 4)}`;
      const { name: stored, doc } = await storeUpload(id, fileName, buf.toString('base64'));
      if (!doc.paras.length) throw new Error(doc.warning || '没有读到合同文字');
      return save({
        id, fileName: stored, kind: doc.kind, ocr: doc.ocr, warning: doc.warning || null, paras: doc.paras, createdAt: Date.now(),
        pre: null, stance: { side: 'neutral', partyName: '', mustKeep: [], tradeable: [] }, playbook: null, clauses: null, review: null, summary: null, rebuttals: {},
        from: 'legion',
      });
    });

    h('review.preAnalyze', track('合同预分析', async (p) => {
      const r = load(p?.id);
      const text = r.paras.map((x) => x.text).join('\n');
      const raw = await llmJson(R.preAnalyzePrompt(text, builtinBooks));
      r.pre = R.normalizePreAnalysis(raw, text, builtinBooks);
      if (!r.playbook) r.playbook = { id: r.pre.contractType === 'other' ? builtinBooks[0].id : r.pre.contractType, version: null };
      return save(r);
    }));

    h('review.setStance', (p) => {
      const r = load(p?.id);
      const s = p?.stance || {};
      const list = (v) => (Array.isArray(v) ? v : String(v || '').split(/[\n；;]/)).map((x) => String(x).trim()).filter(Boolean).slice(0, 20);
      r.stance = { side: ['first', 'second', 'neutral'].includes(s.side) ? s.side : 'neutral', partyName: String(s.partyName || '').slice(0, 80), mustKeep: list(s.mustKeep), tradeable: list(s.tradeable) };
      return save(r);
    });

    h('playbooks.list', () => playbooks());
    h('playbook.get', (p) => ({ ...bookOf(p?.id, p?.version), versions: (customBooks()[p?.id] || []).map((v, i) => ({ version: i + 1, savedAt: v.savedAt })) }));
    h('playbook.save', (p) => {
      const base = builtinBooks.find((b) => b.id === p?.id);
      if (!base) throw new Error('没有这个模板');
      const entries = (Array.isArray(p.entries) ? p.entries : [])
        .map((e) => ({ clauseType: String(e.clauseType || ''), standard: String(e.standard || '').slice(0, 400), acceptable: String(e.acceptable || '').slice(0, 400), escalateWhen: String(e.escalateWhen || '').slice(0, 400) }))
        .filter((e) => clauseTypes.some((c) => c.id === e.clauseType) && e.standard);
      if (!entries.length) throw new Error('模板至少一条有效条目');
      const custom = customBooks();
      const vs = custom[base.id] || [];
      vs.push({ entries, required: Array.isArray(p.required) ? p.required.filter((id) => clauseTypes.some((c) => c.id === id)) : base.required, version: vs.length + 1, savedAt: Date.now() });
      custom[base.id] = vs.slice(-20);
      ctx.writeJson(`${D}/playbooks.json`, custom);
      return playbooks();
    });
    h('playbook.reset', (p) => {
      const custom = customBooks();
      delete custom[p?.id];
      ctx.writeJson(`${D}/playbooks.json`, custom);
      return playbooks();
    });
    h('review.setPlaybook', (p) => {
      const r = load(p?.id);
      if (!builtinBooks.some((b) => b.id === p?.playbookId)) throw new Error('没有这个模板');
      r.playbook = { id: p.playbookId, version: Number.isInteger(p.version) ? p.version : null };
      return save(r);
    });

    h('review.extract', track('条款抽取', async (p) => {
      const r = load(p?.id);
      const text = r.paras.map((x) => x.text).join('\n');
      const raw = await llmJson(R.extractPrompt(text, clauseTypes));
      const { clauses, dropped } = R.normalizeClauses(raw, r.paras, clauseTypes);
      r.clauses = clauses;
      r.clauseDropped = dropped;
      return save(r);
    }));

    h('review.run', track('逐条审查', async (p) => {
      const r = load(p?.id);
      if (!r.clauses) throw new Error('请先完成条款抽取');
      const text = r.paras.map((x) => x.text).join('\n');
      const playbook = bookOf(r.playbook?.id, r.playbook?.version);
      const raw = await llmJson(R.reviewPrompt({ text, stance: r.stance, playbook, clauses: r.clauses, clauseTypes }));
      r.review = R.normalizeReview(raw, { paras: r.paras, clauseTypes, statutes, playbook, clauses: r.clauses, stance: r.stance });
      r.review.playbook = { id: playbook.id, name: playbook.name, version: playbook.version || null };
      r.summary = R.summarize(r.review.risks, r.review.missing);
      return save(r);
    }));

    h('review.accept', (p) => {
      const r = load(p?.id);
      if (!r.review) throw new Error('还没有审查结果');
      for (const risk of r.review.risks) {
        if (p.all === true || p.all === false) risk.accepted = p.all;
        else if (risk.id === p.riskId) {
          risk.accepted = !!p.accepted;
          if (typeof p.suggestion === 'string') risk.suggestion = p.suggestion.slice(0, 1200);
          // 人改过的建议也过一遍立场核对（不替对方加「我方逾期视为验收通过」这类条款）
          if (typeof p.suggestion === 'string') R.guardStance(risk, r.stance?.side);
        }
      }
      return save(r);
    });

    h('review.rebuttal', track('反驳推演', async (p) => {
      const r = load(p?.id);
      const risk = r.review?.risks.find((x) => x.id === p?.riskId);
      if (!risk) throw new Error('找不到这条风险');
      r.rebuttals[risk.id] = (await llm(R.rebuttalPrompt(risk, r.stance), 120_000)).trim().slice(0, 3000);
      return save(r);
    }));

    /** 本次运行里导出过的文件：只有这些路径能从页面上「打开 / 在文件夹中显示」 */
    const exported = new Set();
    /** 保存文件：有 electron 走保存对话框（默认「文稿」），否则写到本方案数据目录 exports/；返回实际路径，页面上给打开 / 显示按钮 */
    const saveFile = async (defaultName, buffer) => {
      let target = null;
      try {
        const { dialog, BrowserWindow, app } = require('electron');
        const win = deps?.getMainWindow?.() || BrowserWindow.getFocusedWindow() || undefined;
        const res = await dialog.showSaveDialog(win, { title: '保存到…（默认「文稿」文件夹）', defaultPath: join(app.getPath('documents'), defaultName), filters: [{ name: 'Word', extensions: ['docx'] }] });
        if (res.canceled || !res.filePath) return { canceled: true };
        target = res.filePath;
      } catch {
        target = ctx.dataPath(`${D}/exports/${defaultName}`);
        mkdirSync(join(target, '..'), { recursive: true });
      }
      writeFileSync(target, buffer);
      exported.add(target);
      return { path: target };
    };
    /** 打开 / 在文件夹中显示刚导出的文件（只认本工作台导出过的路径） */
    h('file.open', async (p) => {
      const path = String(p?.path || '');
      if (!exported.has(path) || !existsSync(path)) throw new Error('文件不在了，请重新导出');
      const { shell } = require('electron');
      if (p?.reveal) shell.showItemInFolder(path);
      else {
        const err = await shell.openPath(path);
        if (err) throw new Error(`打不开这个文件：${err}`);
      }
      return { ok: true };
    });
    const stem = (r) => (r.pre?.title || r.fileName.replace(/\.[^.]+$/, '')).replace(/[\\/:*?"<>|]/g, '_').slice(0, 40);

    /** 修订稿（带修订痕迹与批注的 Word）：导出按钮与运营中心自动操作共用 */
    const buildRevised = (r) => {
      const acc = (r.review?.risks || []).filter((x) => x.accepted);
      if (!acc.length) throw new Error('还没有采纳任何修订');
      const changes = R.orderInserts(r.paras, acc.map((x) => ({
        para: x.location ? x.location.para : null,
        quote: x.location ? x.location.quote : '',
        action: x.action,
        suggestion: x.suggestion,
        note: `【${{ high: '高', medium: '中', low: '低' }[x.level]}风险】${x.reason}${x.fallback ? `\n退让方案：${x.fallback}` : ''}`,
      })));
      return buildRevisedDocx(r.paras, changes, { title: r.pre?.title || '' });
    };
    h('review.exportRevised', async (p) => {
      const r = load(p?.id);
      const out = buildRevised(r);
      const res = await saveFile(`${stem(r)}-修订稿.docx`, out.buffer);
      return { ...res, applied: out.applied, asComment: out.asComment };
    });

    /** 审查意见书 Word：导出按钮与运营中心自动操作共用 */
    const buildOpinion = (r) => {
      if (!r.review) throw new Error('还没有审查结果');
      const name = (id) => clauseTypes.find((c) => c.id === id)?.zh || (id === 'other' ? '其他' : id);
      const lv = { high: '高', medium: '中', low: '低' };
      const fw = { oneSided: '义务是否单向', exitSymmetric: '退出权是否对等', falsePremise: '是否有虚假或无法核实的前提', breachSymmetric: '违约责任是否对称' };
      const ans = { yes: '是', no: '否', unclear: '不明确' };
      const s = r.summary;
      const blocks = [
        { text: `${r.pre?.title || r.fileName} · 合同审查意见书`, style: 'title' },
        { text: `审查立场：${R.STANCE_LABEL[r.stance.side]}${r.stance.partyName ? `（${r.stance.partyName}）` : ''}　审查模板：${r.review.playbook?.name || ''}`, style: 'note' },
        { text: '一、总体结论', style: 'h1' },
        { text: `${s.verdict}。高风险 ${s.count.high} 项、中风险 ${s.count.medium} 项、低风险 ${s.count.low} 项，缺失条款 ${s.missing} 项，必争 ${s.must} 项；风险指数 ${s.index}（0–100，越高风险越大，按各级风险条数与缺失条款计算）。` },
        r.review.overall ? { text: r.review.overall } : null,
        { text: '二、基本信息', style: 'h1' },
        { table: [['项目', '内容'], ['合同主体', (r.pre?.parties || []).map((x) => `${x.role ? `${x.role}：` : ''}${x.name}`).join('；') || '—'], ['金额', r.pre?.amount || '—'], ['期限', r.pre?.term || '—']] },
        { text: '三、风险清单', style: 'h1' },
        { table: [['等级', '条款', '原文位置', '问题', '修改建议', '必争 / 可让'], ...r.review.risks.map((x) => [lv[x.level], name(x.clauseType), x.location ? `第 ${x.location.para + 1} 段${x.location.page ? ` · 第 ${x.location.page} 页` : ''}` : '新增', x.reason, x.suggestion || '—', x.priority === 'must' ? '必争' : '可让'])] },
        { text: '四、法律依据', style: 'h1' },
        { text: r.review.risks.flatMap((x) => x.legalBasis.map((b) => `${b.law}${b.article}`)).filter((v, i, a) => a.indexOf(v) === i).join('；') || '无' },
        { text: '注：法条只做了格式核对（法律名称存在、条号在该法条数内），条文内容请人工核对。', style: 'note' },
        { text: '五、缺失条款', style: 'h1' },
        { text: r.review.missing.map(name).join('、') || '无' },
        { text: '六、框架四问', style: 'h1' },
        { table: [['问题', '结论', '说明'], ...Object.entries(fw).map(([k, label]) => [label, ans[r.review.framework[k]?.answer] || '不明确', r.review.framework[k]?.note || ''])] },
        { text: `本意见书由 AI 法务生成，供内部参考，不构成正式法律意见；签约前请由执业律师复核。生成时间：${new Date().toLocaleString('zh-CN')}`, style: 'note' },
      ].filter(Boolean);
      return buildDocx(blocks);
    };
    h('review.exportOpinion', async (p) => {
      const r = load(p?.id);
      return saveFile(`${stem(r)}-审查意见书.docx`, buildOpinion(r));
    });

    /**
     * 运营中心自动操作用：意见书（+ 有采纳时的修订稿）直接写进本方案数据目录，不弹保存框，返回 [{ name, path }]，
     * 随审查结果交回运营中心（大屏实时动态里可下载）。
     */
    h('review.exportFiles', (p) => {
      const r = load(p?.id);
      const dir = ctx.dataPath(`${D}/exports/${r.id}`);
      mkdirSync(dir, { recursive: true });
      const out = [];
      const put = (name, buf) => { const path = join(dir, name); writeFileSync(path, buf); out.push({ name, path }); };
      put(`${stem(r)}-审查意见书.docx`, buildOpinion(r));
      if ((r.review?.risks || []).some((x) => x.accepted)) put(`${stem(r)}-修订稿.docx`, buildRevised(r).buffer);
      return out;
    });

    /** LG8 两版对比：上传另一版本，按段落对比 */
    h('review.compare', track('两版对比', async (p) => {
      const r = load(p?.id);
      const { name, doc } = await storeUpload(r.id, `v2-${p?.fileName}`, p?.base64);
      const diff = R.compareVersions(r.paras, doc.paras);
      r.compare = { fileName: name, at: Date.now(), diff: diff.slice(0, 500), total: diff.length };
      return save(r);
    }));

    ctx.log.info('legal-agent activated');
  },

  deactivate() {},
};
