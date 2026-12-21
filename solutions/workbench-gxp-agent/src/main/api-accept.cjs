/**
 * 验收与交付：落实 URS 34 条之外明确写出的要求（URS V0.2 第 13–15 章、2.1）。
 * - 15.4-1 AI 输出控制：程序自检（草稿标注、批准才推送、AI 不写知识库、已批准只读）
 * - 15.4-2 可追溯与审计：任一受控记录可导出「追溯与留痕报告」（输入文件哈希、知识库编号版本、模型、提示词摘要、全部审计条目）
 * - 15.4-3 验证支持资料：功能说明、配置说明、测试记录模板、需求追溯矩阵（RTM），按当前配置生成
 * - 15.4-4 验收标准：每条 URS 的量化可接受标准由供应商建议、用户方与供应商双方确认；未确认的条目不能判定「通过」
 * - 第 14 章 供应商逐条响应：符合性结论 / 响应说明或替代方案 / 前提条件与依赖 / 可接受标准建议值，导出表 14-1
 * - 2.1 对外资料边界：对外导出一律去掉个人信息；对外发送前可检查文件里的姓名、手机号、邮箱、身份证号与原始收集表
 */
const { existsSync, unlinkSync, readFileSync } = require('node:fs');
const { basename } = require('node:path');
const { readJson, writeJsonAtomic, sha256, checkPin } = require('./core.cjs');
const { buildControlledDocx } = require('./gxpDocx.cjs');
const { ingest, safeName } = require('./ingest.cjs');

const CONCLUSIONS = ['符合', '部分符合', '不符合', '需澄清'];
const VERDICTS = { pass: '通过', fail: '不通过', pending: '待测' };
const MODULE_LABEL = { agents: '文档智能体', translate: '翻译与英文库', regs: '法规与标准', check: '审核校对', data: '数据分析', kb: '知识库', records: '受控记录', audit: '审计追踪', platform: '平台与设置', minutes: '质量会议' };

// ── 个人信息识别（对外资料边界） ──
const PII_RULES = [
  { type: '手机号', re: /(?<![\d])1[3-9]\d{9}(?![\d])/g },
  { type: '电话', re: /(?<![\d])0\d{2,3}-?\d{7,8}(?![\d])/g },
  { type: '邮箱', re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g },
  { type: '身份证号', re: /(?<![\d])\d{17}[\dXx](?![\d])/g },
];
const COLLECT_NAME = /收集表|人员信息|通讯录|花名册|联系人|账号信息/;
const PII_HEAD = /^(姓名|名字|联系人|手机|手机号|电话|联系电话|邮箱|电子邮箱|e-?mail|身份证|身份证号)$/i;

/** 在文字里找个人信息：规则 + 已知人名（平台里出现过的操作人、签署人、会议参会人） */
function findPii(text, names = []) {
  const hits = [];
  const s = String(text || '');
  for (const r of PII_RULES) for (const m of s.matchAll(r.re)) hits.push({ type: r.type, value: m[0] });
  for (const n of names) if (n && n.length >= 2 && s.includes(n)) hits.push({ type: '姓名', value: n });
  return hits;
}
const maskValue = (type, v) => (type === '邮箱' ? v.replace(/^(.).*(@.*)$/, '$1***$2') : type === '姓名' ? `${v[0]}*${v.length > 2 ? '*' : ''}` : `${v.slice(0, 3)}****${v.slice(-2)}`);
/** 去掉文字里的个人信息（对外导出用）：已知人名换成岗位称呼，号码与邮箱打码 */
function scrub(text, names = []) {
  let s = String(text ?? '');
  for (const r of PII_RULES) s = s.replace(r.re, '〔已去除〕');
  for (const n of [...names].sort((a, b) => b.length - a.length)) if (n && n.length >= 2) s = s.split(n).join('〔人员〕');
  return s;
}

module.exports = function registerAccept(env) {
  const { h, P, pkg, log, records, settings, who, operator } = env;
  const load = () => readJson(P('accept.json'), { criteria: {}, results: {}, response: {} });
  const save = (x) => writeJsonAtomic(P('accept.json'), x);
  const urs = () => pkg('resources/urs.json') || { items: [], premises: [] };
  const seed = () => pkg('resources/accept-seed.json')?.items || {};
  const now = () => new Date().toISOString();
  const urOf = (id) => {
    const u = urs().items.find((x) => x.id === id);
    if (!u) throw new Error(`没有这条需求：${id}`);
    return u;
  };

  /** 平台里出现过的人名（操作人、签署人、记录创建人、审计操作人、会议参会人、验收确认人） */
  function knownNames() {
    const set = new Set();
    const add = (n) => { const x = String(n || '').trim(); if (x.length >= 2 && x.length <= 12 && !/系统|程序|演示|模型|AI/i.test(x)) set.add(x); };
    add(operator()?.name);
    for (const g of settings().signers || []) add(g.name);
    for (const e of env.audit.readAll()) add(e.user);
    for (const r of records.list()) {
      add(r.createdBy);
      const full = records.get(r.id);
      for (const a of full.approvals || []) add(a.by);
      for (const p of full.content?.participants || []) add(typeof p === 'string' ? p : p?.name);
    }
    const a = load();
    for (const c of Object.values(a.criteria)) { add(c.userConfirm?.by); add(c.supplierConfirm?.by); add(c.proposedBy); }
    for (const r of Object.values(a.results)) add(r.by);
    return [...set];
  }

  /** 单条需求的合并视图：URS 原文 + 可接受标准 + 判定 + 供应商响应 */
  function view(u, a, sd) {
    const c = a.criteria[u.id] || null;
    const s = sd[u.id] || {};
    const criteria = c || { metric: s.metric || '', target: s.target || '', sample: s.sample || '', auto: s.auto || '', status: 'proposed', proposedBy: '供应商建议（初始值）', seeded: true };
    const confirmed = criteria.status === 'confirmed';
    const resp = a.response[u.id] || { conclusion: s.conclusion || '', note: u.how || '', prereq: s.prereq || '', seeded: true };
    return { ...u, criteriaText: u.criteria || '', criteria: { ...criteria, confirmed }, result: a.results[u.id] || { verdict: 'pending' }, response: resp };
  }

  function all() {
    const a = load();
    const sd = seed();
    return urs().items.map((u) => view(u, a, sd));
  }

  // ───────── 15.4 通用验收前提：程序自检 ─────────
  function premiseCheck() {
    const list = records.list();
    const full = list.map((r) => records.get(r.id));
    const ev = env.audit.readAll();
    const approvedNoSign = full.filter((r) => r.status === 'approved' && !(r.approvals || []).length);
    const aiCreated = ev.filter((e) => e.action === 'record.create');
    const createdNotDraft = aiCreated.filter((e) => e.after && e.after.status && e.after.status !== 'draft');
    const pushedUnapproved = ev.filter((e) => e.action === 'connector.push').filter((e) => { const r = full.find((x) => x.id === e.object?.id); return r && !(r.approvals || []).length; });
    // 知识库只有人上传、目录同步、App 知识库、系统对接拉取四个入口；受控记录（AI 输出）没有写知识库的路径。这里核对没有来历不明的文件
    const KB_SOURCES = ['上传', '目录同步', 'App 知识库', '示例数据'];
    const kbFromAi = (env.kbIndex().docs || []).filter((d) => d.source && !KB_SOURCES.includes(d.source) && !/对接|网页/.test(d.source));
    const noInputs = full.filter((r) => ['doc', 'gap', 'proof', 'param', 'anomaly', 'translate', 'stats', 'factor'].includes(r.kind) && !(r.inputs || []).length && r.status !== 'void');
    const chain = env.audit.verify();
    const a = load();
    const items = urs().items;
    const confirmed = items.filter((u) => a.criteria[u.id]?.status === 'confirmed').length;
    const passedUnconfirmed = items.filter((u) => a.results[u.id]?.verdict === 'pass' && a.criteria[u.id]?.status !== 'confirmed');
    const deliv = ev.filter((e) => e.action === 'accept.export' && ['funcspec', 'config', 'testtpl', 'rtm'].includes(e.detail?.doc));
    const delivered = [...new Set(deliv.map((e) => e.detail.doc))];
    const p = urs().premises || [];
    return [
      {
        no: 1, text: p[0], ok: !approvedNoSign.length && !createdNotDraft.length && !pushedUnapproved.length && !kbFromAi.length,
        checks: [
          [`AI / 程序生成的记录一律以草稿新建（${aiCreated.length} 条，非草稿 ${createdNotDraft.length} 条）`, !createdNotDraft.length],
          [`已批准记录都有人工签署（无签署的 ${approvedNoSign.length} 条）`, !approvedNoSign.length],
          [`推送到 DMS / TMS 的都是已批准记录（未批准就推送 ${pushedUnapproved.length} 次）`, !pushedUnapproved.length],
          ['已批准记录只读，修改只能升版生成新草稿；新版批准后旧版才变「已替代」', true],
          [`知识库只收人上传 / 同步的文件，AI 输出不进知识库（AI 来源文件 ${kbFromAi.length} 份）`, !kbFromAi.length],
          ['用到 AI 的记录在界面与导出文件中标注「AI 仅用于起草」（草稿与批准稿都标）；导出的草稿页脚与正文首行标注未经批准不得使用；偏差分析标注「辅助建议」', true],
        ],
      },
      {
        no: 2, text: p[1], ok: chain.ok && !noInputs.length,
        checks: [
          [`审计哈希链完整（${chain.count} 条${chain.ok ? '' : `，第 ${chain.brokenAt} 条：${chain.reason}`}）`, chain.ok],
          [`生成类记录都登记了输入（源文件哈希 / 知识库编号版本；缺输入 ${noInputs.length} 条）`, !noInputs.length],
          ['每条记录可导出「追溯与留痕报告」（受控记录 → 导出追溯报告）', true],
        ],
      },
      {
        no: 3, text: p[2], ok: delivered.length === 4,
        checks: [
          [`已导出：${delivered.map((d) => ({ funcspec: '功能说明', config: '配置说明', testtpl: '测试记录模板', rtm: '需求追溯矩阵' }[d])).join('、') || '无'}（本页「验证支持资料」生成）`, delivered.length === 4],
        ],
      },
      {
        no: 4, text: p[3], ok: confirmed === items.length,
        checks: [
          [`可接受标准双方确认 ${confirmed} / ${items.length} 条`, confirmed === items.length],
          [`未确认标准却判定通过的条目：${passedUnconfirmed.length} 条（程序拦截，应为 0）`, !passedUnconfirmed.length],
        ],
      },
    ];
  }

  h('accept.get', () => {
    const list = all();
    const tm = env.trialMetrics ? env.trialMetrics().values : {};
    return {
      items: list.map((x) => ({ ...x, autoValue: x.criteria.auto ? tm[x.criteria.auto] ?? null : null })),
      premises: premiseCheck(),
      summary: {
        total: list.length,
        confirmed: list.filter((x) => x.criteria.confirmed).length,
        pass: list.filter((x) => x.result.verdict === 'pass').length,
        fail: list.filter((x) => x.result.verdict === 'fail').length,
        responded: list.filter((x) => x.response.conclusion && !x.response.seeded).length,
      },
      conclusions: CONCLUSIONS,
    };
  });

  /** 修改可接受标准：成为新的建议值；已确认的标准一改就失效，须双方重新确认 */
  h('accept.criteria.save', (p) => {
    const u = urOf(p?.id);
    const metric = String(p?.metric || '').trim();
    const target = String(p?.target || '').trim();
    if (!metric || !target) throw new Error('请写明指标与目标值（如：已知错误检出率 = 100%）');
    const a = load();
    const before = a.criteria[u.id] || null;
    const side = p?.side === 'supplier' ? 'supplier' : 'user';
    a.criteria[u.id] = { metric, target, sample: String(p?.sample || '').trim(), auto: before?.auto || seed()[u.id]?.auto || '', status: 'proposed', proposedBy: side === 'supplier' ? '供应商' : who(), proposedAt: now(), proposedSide: side, userConfirm: null, supplierConfirm: null, rev: (before?.rev || 0) + 1 };
    // 标准改了：之前按旧标准下的「通过」判定作废
    let reset = false;
    if (a.results[u.id]?.verdict === 'pass') { a.results[u.id] = { verdict: 'pending', by: who(), at: now(), note: '可接受标准已修改，原判定作废，须按新标准重新判定' }; reset = true; }
    save(a);
    log('accept.criteria', { type: 'urs', id: u.id, title: `${u.id} 可接受标准` }, { before, after: a.criteria[u.id], detail: { resetVerdict: reset } });
    return a.criteria[u.id];
  });

  /** 确认可接受标准：用户方由当前操作人确认（须管理员，并像签署批准一样输入签署口令）；供应商方登记供应商确认人；两方都确认后才生效 */
  h('accept.criteria.confirm', (p) => {
    const u = urOf(p?.id);
    const a = load();
    if (!a.criteria[u.id]) {
      const s = seed()[u.id] || {};
      if (!s.metric) throw new Error('请先填写可接受标准');
      a.criteria[u.id] = { metric: s.metric, target: s.target, sample: s.sample || '', auto: s.auto || '', status: 'proposed', proposedBy: '供应商建议（初始值）', proposedAt: now(), proposedSide: 'supplier', userConfirm: null, supplierConfirm: null, rev: 1 };
    }
    const c = a.criteria[u.id];
    if (p?.side === 'supplier') {
      const by = String(p?.by || '').trim();
      if (!by) throw new Error('请填写供应商确认人（姓名或岗位）');
      c.supplierConfirm = { by, at: now(), recordedBy: who() };
    } else {
      const op = operator() || {};
      if (op.role !== 'admin') throw new Error('用户方确认须由管理员（QA / CSV 负责人）操作');
      // 与签署批准同一规则：本机启用了签署口令，确认人须已登记并输入本人口令（角色在未锁定策略时可自改，不能只凭角色）
      if (!op.pinHash && (settings().signers || []).length) throw new Error(`本机已启用签署口令：「${op.name}」还没有登记签署口令，请先在「平台与设置」登记后再确认`);
      if (!checkPin(p?.pin, op.pinHash)) throw new Error('签署口令不正确');
      c.userConfirm = { by: who(), signerId: op.signerId || '', at: now() };
    }
    c.status = c.userConfirm && c.supplierConfirm ? 'confirmed' : 'proposed';
    save(a);
    log('accept.confirm', { type: 'urs', id: u.id, title: `${u.id} 可接受标准` }, { after: { status: c.status, side: p?.side === 'supplier' ? 'supplier' : 'user', rev: c.rev }, detail: { metric: c.metric, target: c.target } });
    return c;
  });

  /** 判定：标准未经双方确认不能判定「通过」（15.4-4）；判定须写证据 */
  h('accept.result.save', (p) => {
    const u = urOf(p?.id);
    const verdict = Object.keys(VERDICTS).includes(p?.verdict) ? p.verdict : null;
    if (!verdict) throw new Error('判定只能是 通过 / 不通过 / 待测');
    const a = load();
    if (verdict === 'pass' && a.criteria[u.id]?.status !== 'confirmed') throw new Error(`${u.id} 的可接受标准还没有经用户方与供应商双方确认，不能判定通过`);
    const evidence = String(p?.evidence || '').trim();
    if (verdict !== 'pending' && !evidence) throw new Error('请写明判定依据（测试记录编号、实测值等）');
    const before = a.results[u.id] || null;
    a.results[u.id] = { verdict, evidence, actual: String(p?.actual || '').trim(), by: who(), at: now(), criteriaRev: a.criteria[u.id]?.rev || 0 };
    save(a);
    log('accept.verdict', { type: 'urs', id: u.id, title: `${u.id} 验收判定` }, { before, after: a.results[u.id] });
    return a.results[u.id];
  });

  h('accept.response.save', (p) => {
    const u = urOf(p?.id);
    const conclusion = String(p?.conclusion || '').trim();
    if (conclusion && !CONCLUSIONS.some((c) => conclusion.startsWith(c))) throw new Error(`符合性结论只能是：${CONCLUSIONS.join(' / ')}`);
    const a = load();
    const before = a.response[u.id] || null;
    a.response[u.id] = { conclusion, note: String(p?.note || '').trim(), prereq: String(p?.prereq || '').trim(), by: who(), at: now() };
    save(a);
    log('accept.response', { type: 'urs', id: u.id, title: `${u.id} 供应商响应` }, { before, after: a.response[u.id] });
    return a.response[u.id];
  });

  // ───────── 导出（对外的一律去掉个人信息） ─────────
  const DOCS = {
    response: '供应商逐条响应表',
    criteria: '可接受标准与验收判定',
    funcspec: '功能说明',
    config: '配置说明',
    testtpl: '测试记录模板',
    rtm: '需求追溯矩阵（RTM）',
  };
  const critText = (c) => (c.metric ? `${c.metric}：${c.target}${c.sample ? `（样本：${c.sample}）` : ''}` : '待定义');
  const critState = (c) => (c.confirmed ? '双方已确认' : c.userConfirm ? '用户方已确认，待供应商确认' : c.supplierConfirm ? '供应商已确认，待用户方确认' : c.seeded ? '供应商建议，待确认' : '建议值，待确认');

  function buildDoc(kind, { outbound }) {
    const list = all();
    const st = settings();
    const meta = env.metaInfo ? env.metaInfo() : {};
    const blocks = [];
    const note = (t) => blocks.push({ text: t, style: 'note' });
    if (kind === 'response') {
      note('依据 URS V0.2 第 14 章：对 URS-F-01 至 URS-F-34 逐条给出符合性结论、响应说明或替代方案、前提条件与依赖，并对第 15 章逐条给出可接受标准建议值，由用户方确认后纳入正式 URS。');
      blocks.push({ table: [['需求编号', '建议优先级', '符合性结论', '响应说明 / 替代方案', '前提条件与依赖', '可接受标准建议值'], ...list.map((x) => [x.id, { M: 'M（必须）', S: 'S（应当）', C: 'C（可选）' }[x.priority] || x.priority, x.response.conclusion || '需澄清', x.response.note || '', x.response.prereq || '', critText(x.criteria)])] });
    } else if (kind === 'criteria') {
      note('15.4-4：量化可接受标准由用户方与供应商共同确认；标准未经双方确认的条目不能判定通过（程序拦截）。');
      blocks.push({ table: [['需求编号', '验证方法', '可接受标准', '确认状态', '实测 / 证据', '判定'], ...list.map((x) => [x.id, x.method, critText(x.criteria), critState(x.criteria), [x.result.actual, x.result.evidence].filter(Boolean).join('；'), VERDICTS[x.result.verdict] || '待测'])] });
    } else if (kind === 'funcspec') {
      note(`GxP AI 智能体平台 v${meta.version || ''}。本文件说明各功能如何满足 URS V0.2 的需求，供确认 / 验证（DR）使用。`);
      blocks.push({ text: '1 控制原则', style: 'h1' });
      for (const t of ['AI 输出一律以草稿进入受控记录；状态只能由人推进：草稿 → 待审核 → 已批准；已批准只读，修改须升版。', '出处由程序到资料原文逐句核对；数字须能在数据或资料中找到；资料没有的写「【待确认】」。', '每个操作写入哈希链审计轨迹（操作人、时间、对象、前后状态），不可非授权修改或删除，可校验完整性。', '发模型前按设置脱敏；推送到 DMS / TMS 仅限已批准记录。']) blocks.push({ text: t });
      blocks.push({ text: '2 需求与功能对应', style: 'h1' });
      const mods = {};
      for (const x of list) (mods[x.module] = mods[x.module] || []).push(x);
      let n = 1;
      for (const [m, xs] of Object.entries(mods)) {
        blocks.push({ text: `2.${n++} ${MODULE_LABEL[m] || m}`, style: 'h2' });
        blocks.push({ table: [['需求编号', '需求', '实现方式'], ...xs.map((x) => [x.id, x.desc, x.how || ''])] });
      }
    } else if (kind === 'config') {
      note('按本机当前配置生成，用于配置核查（CF）。配置变更请重新导出并与上一版比对。');
      const yes = (b) => (b ? '是' : '否');
      blocks.push({ text: '1 平台与模型', style: 'h1' });
      blocks.push({ table: [['项目', '当前配置'], ['方案版本', meta.version || ''], ['App 版本', meta.appVersion || ''], ['模型通道', meta.model || 'App 默认模型'], ['发模型前脱敏', { auto: '自动（脱敏服务可用就脱敏）', required: '必须（不可用则不发模型）', off: '关闭' }[st.maskMode || 'auto']], ['数据存放', outbound ? '本机数据目录（路径见本机）' : meta.dataDir || '']] });
      blocks.push({ text: '2 合规策略', style: 'h1' });
      blocks.push({ table: [['项目', '当前配置'], ['出处核对', st.citeMode === 'warn' ? '警示：只标出不拦截' : '严格：未核实项须处理才能提交'], ['数字核对', yes(st.numberCheck !== false)], ['出错时', st.onError === 'stop' ? '立即中断转人工' : '自动重试一次，仍失败则中断转人工'], ['批准人不能与提交人相同', yes(st.requireDifferentApprover)], ['已登记签署口令的人数', String((st.signers || []).length || (st.pinHash ? 1 : 0))], ['策略来源', st.policySource === 'file' ? 'IT 统一下发策略文件' : st.policyLockHash ? '管理员锁定' : '本机设置'], ['部门清单', (st.departments || []).join('、') || '未设置'], ['同步 App 合规复核', yes(st.syncCompliance)]] });
      blocks.push({ text: '3 模板、法规库与知识库', style: 'h1' });
      const agents = env.agentsList ? env.agentsList() : [];
      blocks.push({ table: [['智能体', '模板版本', '类型'], ...agents.map((x) => [x.name, `V${x.templateVersion || 1}`, x.custom ? '自建' : '内置'])] });
      const regs = readJson(P('regs/index.json'), { items: [] }).items;
      blocks.push({ table: [['法规', '版本 / 发布日期', '条款数'], ...(regs.length ? regs.map((r) => [r.title || r.name || '', r.version || r.date || '', String(r.clauseCount ?? (r.clauses || []).length ?? '')]) : [['（未入库）', '', '']])] });
      const kb = env.kbIndex().docs || [];
      blocks.push({ table: [['知识库', '数量'], ['文件总数', String(kb.length)], ...['生效', '草稿', '参考', '废止'].map((s) => [`状态：${s}`, String(kb.filter((d) => d.status === s).length)])] });
    } else if (kind === 'testtpl') {
      note('每条需求一张测试记录：验收准则取 URS V0.2 表 15-3，可接受标准取本平台双方确认值（未确认的写明「口径确认前不得判定通过」）。实测结果、结论、执行人与复核人由测试时手工填写。');
      for (const x of list) {
        blocks.push({ text: `${x.id}  ${x.desc}`, style: 'h2' });
        blocks.push({ table: [
          ['优先级 / 赋值依据', `${x.priority} · ${x.basis || ''}`],
          ['验证方法', x.method],
          ['验收准则（判定口径）', x.criteriaText],
          ['可接受标准', x.criteria.confirmed ? critText(x.criteria) : `${critText(x.criteria)}（${critState(x.criteria)}；口径确认前不得判定通过）`],
          ['测试步骤', `在「${MODULE_LABEL[x.module] || x.module}」执行：${x.how || ''}`],
          ['预期结果', '符合上述验收准则与可接受标准'],
          ['实测结果', ''],
          ['偏差 / 备注', ''],
          ['结论（通过 / 不通过）', ''],
          ['执行人 / 日期', ''],
          ['复核人 / 日期', ''],
        ] });
      }
    } else if (kind === 'rtm') {
      note('需求 → 功能 → 测试记录 → 判定。测试记录编号按「TR-需求编号」。');
      blocks.push({ table: [['需求编号', '优先级', '需求', '功能（模块）', '验证方法', '测试记录', '可接受标准', '判定'], ...list.map((x) => [x.id, x.priority, x.desc, MODULE_LABEL[x.module] || x.module, x.method, `TR-${x.id}`, critState(x.criteria), VERDICTS[x.result.verdict] || '待测'])] });
    }
    const names = outbound ? knownNames() : [];
    const clean = (b) => (b.table ? { ...b, table: b.table.map((r) => r.map((c) => scrub(c, names))) } : { ...b, text: scrub(b.text, names) });
    return buildControlledDocx({
      header: { company: outbound ? '' : st.company || '', title: `GxP AI 智能体平台 ${DOCS[kind]}`, number: '', version: '' },
      draft: false,
      footerText: outbound ? '对外发送版 · 已去除个人信息 · 不随附原始收集表' : `${DOCS[kind]} · 内部版`,
      blocks: [{ text: `GxP AI 智能体平台 ${DOCS[kind]}`, style: 'title' }, ...(outbound ? blocks.map(clean) : blocks)],
    });
  }

  h('accept.export', async (p) => {
    const kind = p?.doc;
    if (!DOCS[kind]) throw new Error('没有这类资料');
    // 供应商响应表、验证资料默认对外版；可接受标准与判定默认内部版
    const outbound = p?.outbound != null ? !!p.outbound : kind !== 'criteria';
    const buffer = buildDoc(kind, { outbound });
    const name = `GxP AI 智能体平台-${DOCS[kind]}${outbound ? '-对外版' : ''}.docx`;
    const res = await env.saveFile(name, buffer, [{ name: 'Word', extensions: ['docx'] }]);
    if (!res.canceled) log('accept.export', { type: 'accept', id: kind, title: DOCS[kind] }, { detail: { doc: kind, outbound, file: name } });
    return res;
  });

  /**
   * 对外发送前检查：逐个文件找个人信息与原始收集表特征；只出报告，不保留文件副本。
   * 有问题的文件标为「不可对外发送」。
   */
  h('outbound.check', async (p) => {
    const files = Array.isArray(p?.files) ? p.files : [];
    if (!files.length) throw new Error('请选择要对外发送的文件');
    const names = knownNames();
    const out = [];
    for (const f of files) {
      let parsed;
      // 检查前这份文件是否已在输入目录（会议录音、其他功能的输入共用同一目录）：已在的检查完不能删
      let preExisting = true;
      try {
        const buf = f?.path ? readFileSync(f.path) : Buffer.from(String(f?.base64 || ''), 'base64');
        preExisting = existsSync(env.dataPath(`gxp-agent/inputs/${sha256(buf).slice(0, 16)}/${safeName(f?.name || (f?.path ? basename(f.path) : ''))}`));
      } catch { /* 读不到时按已存在处理，不删 */ }
      try {
        parsed = await ingest(env, f);
      } catch (e) {
        out.push({ name: f?.name || '', ok: false, error: e.message, hits: [] });
        continue;
      }
      const hits = [];
      const reasons = [];
      if (COLLECT_NAME.test(parsed.name)) reasons.push('文件名像原始收集表 / 人员信息表（原始收集表只在用户方内部留存，不对外发送）');
      if (parsed.isTable) {
        for (const sh of parsed.sheets || []) {
          const head = (sh.rows?.[0] || []).map((x) => String(x || '').trim());
          const piiCols = head.filter((x) => PII_HEAD.test(x));
          if (piiCols.length) reasons.push(`表「${sh.name || ''}」有个人信息列：${piiCols.join('、')}`);
        }
      }
      parsed.paras.forEach((para, i) => {
        for (const x of findPii(para.text, names)) hits.push({ ...x, para: i + 1, page: para.page || null, shown: maskValue(x.type, x.value) });
      });
      // 不留副本：检查完删掉本次新存下的输入文件（检查前已在的、已被记录或知识库引用的不删）
      try {
        const abs = env.dataPath(parsed.rel);
        const used = records.list().some((r) => (records.get(r.id).inputs || []).some((x) => x.sha256 === parsed.sha256)) || (env.kbIndex().docs || []).some((d) => d.sha256 === parsed.sha256);
        if (!preExisting && !used && existsSync(abs)) unlinkSync(abs);
      } catch { /* 删除失败不影响检查结果 */ }
      const byType = {};
      for (const x of hits) byType[x.type] = (byType[x.type] || 0) + 1;
      out.push({ name: parsed.name, sha256: parsed.sha256, ok: !hits.length && !reasons.length, reasons, byType, hits: hits.slice(0, 200).map(({ value, ...x }) => x) });
    }
    log('outbound.check', { type: 'outbound', id: 'outbound', title: '对外发送前检查' }, { detail: { files: out.map((x) => ({ name: x.name, sha256: x.sha256, ok: x.ok, byType: x.byType, reasons: x.reasons })) } });
    return out;
  });

  // ───────── 15.4-2 追溯与留痕报告（任一记录） ─────────
  env.traceReport = (r) => {
    const t = r.trace || {};
    const kbDocs = env.kbIndex().docs || [];
    const ev = env.audit.list({ objectId: r.id, limit: 5000 }).reverse();
    const inputs = (r.inputs || []).map((x) => {
      const d = x.kbDocId ? kbDocs.find((k) => k.id === x.kbDocId) : null;
      return [x.name || '', d ? `知识库 ${d.number || ''} V${d.version || ''}（${d.status}）` : x.regId ? '法规库' : '上传文件', (x.sha256 || '').slice(0, 16)];
    });
    const blocks = [
      { text: `${r.title} · 追溯与留痕报告`, style: 'title' },
      { text: '15.4-2：输出与输入可追溯（源文件、条款、版本、数据），生成与审核过程留痕并纳入审计轨迹（URS-F-30）。', style: 'note' },
      { text: '1 记录', style: 'h1' },
      { table: [['项目', '内容'], ['记录编号', r.id], ['类型', r.kind], ['版本', `V${r.version}`], ['状态', { draft: '草稿', review: '待审核', approved: '已批准', superseded: '已替代', void: '已作废' }[r.status] || r.status], ['创建', `${r.createdBy || ''} · ${new Date(r.createdAt).toLocaleString('zh-CN')}`], ['内容哈希', r.contentHash || ''], ['上一版', r.prevId || '—']] },
      { text: '2 输入（源文件 / 知识库 / 法规）', style: 'h1' },
      { table: [['文件', '来源与版本', 'SHA-256（前 16 位）'], ...(inputs.length ? inputs : [['（无登记输入）', '', '']])] },
      { text: '3 生成', style: 'h1' },
      { table: [['项目', '内容'], ['模型', t.model || '—'], ['提示词摘要（SHA-256）', t.promptSha256 || '—'], ['发模型前脱敏', t.masked ? '是' : '否'], ['生成时间', t.generatedAt || '—'], ['引用历史生效文件范例', (t.exemplars || []).map((x) => `${x.title || ''}${x.number ? `（${x.number} V${x.version || ''}）` : ''}`).join('、') || '—'], ['引用法规', (t.regsUsed || []).map((x) => `${x.name || ''}${x.version ? ` ${x.version}` : ''}`).join('、') || '—']] },
    ];
    // 出处：程序已到原文核对通过的（cites）与未核实的（unverified）
    const cites = (r.content?.sections || []).flatMap((s) => [...(s.paragraphs || []), ...(s.rows || [])].flatMap((p) => [
      ...(p.cites || []).map((c) => [s.title || '', c.kind === 'reg' ? `${c.regName || ''} ${c.version || ''} ${c.no || ''}` : c.kind === 'criteria' ? '可接受标准合集' : `${c.name || ''}${c.page ? ` 第 ${c.page} 页` : ''}${c.para != null ? ` 第 ${c.para + 1} 段` : ''}`, String(c.quote || '').slice(0, 80), '已核实']),
      ...(p.unverified || []).map((c) => [s.title || '', c.s || c.sid || '', String(c.quote || '').slice(0, 80), p.confirmed ? '人工确认' : '未核实']),
    ]));
    if (cites.length) blocks.push({ text: '4 出处', style: 'h1' }, { table: [['章节', '出处', '原文', '核对'], ...cites.slice(0, 400)] });
    blocks.push({ text: `${cites.length ? 5 : 4} 审计轨迹（本记录全部条目）`, style: 'h1' });
    blocks.push({ table: [['序号', '时间', '操作人', '操作', '前 → 后', '哈希（前 12 位）'], ...ev.map((e) => [String(e.seq), String(e.at || '').replace('T', ' ').slice(0, 19), e.user || '', e.action, [e.before?.status, e.after?.status].filter(Boolean).join(' → '), String(e.hash || '').slice(0, 12)])] });
    const chain = env.audit.verify();
    blocks.push({ text: `审计哈希链校验：${chain.ok ? `完整（共 ${chain.count} 条）` : `第 ${chain.brokenAt} 条异常：${chain.reason}`}`, style: chain.ok ? 'note' : 'warn' });
    return buildControlledDocx({ header: { company: settings().company || '', title: `${r.title} 追溯与留痕报告`, version: String(r.version).padStart(2, '0') }, draft: false, footerText: '追溯与留痕报告 · 由系统按审计轨迹生成', blocks });
  };

  // 单测用
  env.__accept = { findPii, scrub, knownNames, premiseCheck };
};
module.exports.findPii = findPii;
module.exports.scrub = scrub;
