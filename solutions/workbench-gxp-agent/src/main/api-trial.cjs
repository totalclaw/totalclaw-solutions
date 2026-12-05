/**
 * 试用与反馈（客户问题：试用怎么开始、效果怎么算「行」、各部门试用问题怎么汇总）。
 * - 试用计划：周期、参与部门、验收指标与目标值（如「出处核实率 ≥ 90%」）
 * - 指标由系统按记录与审计自动统计，不靠手填；逐项与目标比对给出「达标 / 未达标」
 * - 反馈：各部门登记问题（关联 URS 编号与模块），按部门 / URS / 状态汇总，可导出
 */
const { readJson, writeJsonAtomic, newId } = require('./core.cjs');
const { toCsv } = require('./table.cjs');

/** 可作为验收指标的系统统计量 */
const METRICS = {
  docs: { label: '智能体生成文件数', unit: '份' },
  approved: { label: '已批准记录数', unit: '条' },
  citeRate: { label: '出处核实率', unit: '%' },
  editRate: { label: '人工修改段落占比', unit: '%' },
  numberIssues: { label: '数字未核对通过（未处理）', unit: '处' },
  rejectRate: { label: '退回率', unit: '%' },
  avgHoursToApprove: { label: '生成到批准平均用时', unit: '小时' },
  decisions: { label: '人工逐条确认次数', unit: '次' },
  qaFoundRate: { label: '问答有出处比例', unit: '%' },
  feedbackOpen: { label: '未关闭反馈', unit: '条' },
};

function compare(value, target) {
  const m = /^\s*(≥|>=|>|≤|<=|<|=)?\s*(-?\d+(?:\.\d+)?)/.exec(String(target || ''));
  if (!m || value == null) return null;
  const v = Number(value);
  const t = Number(m[2]);
  switch (m[1] || '≥') {
    case '≥': case '>=': return v >= t;
    case '>': return v > t;
    case '≤': case '<=': return v <= t;
    case '<': return v < t;
    default: return v === t;
  }
}

module.exports = function registerTrial(env) {
  const { h, P, log, records } = env;
  const load = () => readJson(P('trial.json'), { plan: null, feedback: [] });
  const save = (x) => writeJsonAtomic(P('trial.json'), x);

  function metrics(since = 0, until = 0) {
    const inRange = (t) => (!since || t >= since) && (!until || t <= until);
    const list = records.list().filter((r) => inRange(r.createdAt));
    const full = list.map((r) => records.get(r.id));
    const docs = full.filter((r) => r.kind === 'doc');
    let cites = 0;
    let unver = 0;
    let numIss = 0;
    let paras = 0;
    let edited = 0;
    for (const r of docs) {
      const st = r.content.stats || {};
      cites += st.cites || 0;
      unver += st.unverified || 0;
      for (const s of r.content.sections || []) for (const x of [...(s.paragraphs || []), ...(s.rows || [])]) {
        paras++;
        if (x.edited) edited++;
        if ((x.numberIssues || []).length && !x.edited && !x.confirmed) numIss++;
      }
    }
    const audit = env.audit.readAll().filter((e) => inRange(Date.parse(e.at)));
    const submits = audit.filter((e) => e.action === 'record.submit').length;
    const rejects = audit.filter((e) => e.action === 'record.reject').length;
    const approvedRecs = full.filter((r) => (r.approvals || []).length);
    const hours = approvedRecs.map((r) => (Date.parse(r.approvals[0].at) - r.createdAt) / 3600000).filter((x) => x >= 0);
    const decisions = audit.filter((e) => /\.(decide|confirm|baseline)$/.test(e.action) || e.action === 'doc.confirm').length;
    const qa = readJson(P('kb/qa.json'), []).filter((x) => inRange(x.at));
    const fb = load().feedback;
    const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : null);
    const byKind = {};
    for (const r of list) byKind[r.kindLabel] = (byKind[r.kindLabel] || 0) + 1;
    return {
      values: {
        docs: docs.length,
        approved: approvedRecs.length,
        citeRate: pct(cites, cites + unver),
        editRate: pct(edited, paras),
        numberIssues: numIss,
        rejectRate: pct(rejects, submits),
        avgHoursToApprove: hours.length ? Math.round((hours.reduce((a, b) => a + b, 0) / hours.length) * 10) / 10 : null,
        decisions,
        qaFoundRate: pct(qa.filter((x) => x.found).length, qa.length),
        feedbackOpen: fb.filter((x) => !['已解决', '不采纳'].includes(x.status)).length,
      },
      byKind,
      counts: { records: list.length, submits, rejects, qa: qa.length, conflicts: qa.reduce((n, x) => n + (x.conflicts || []).length, 0) },
    };
  }

  env.trialMetrics = metrics;

  h('trial.get', () => {
    const t = load();
    const plan = t.plan;
    const m = metrics(plan?.start ? Date.parse(plan.start) : 0, plan?.end ? Date.parse(plan.end) + 86400000 : 0);
    const criteria = (plan?.criteria || []).map((c) => ({ ...c, label: METRICS[c.metric]?.label || c.metric, unit: METRICS[c.metric]?.unit || '', value: m.values[c.metric], pass: compare(m.values[c.metric], c.target) }));
    const fb = t.feedback;
    const group = (key) => {
      const g = {};
      for (const x of fb) {
        const k = x[key] || '未填';
        g[k] = g[k] || { total: 0, open: 0, high: 0 };
        g[k].total++;
        if (!['已解决', '不采纳'].includes(x.status)) g[k].open++;
        if (x.severity === '高') g[k].high++;
      }
      return g;
    };
    return { plan, metricsDef: METRICS, metrics: m, criteria, verdict: criteria.length ? (criteria.every((c) => c.pass) ? '达标' : criteria.some((c) => c.pass === false) ? '未达标' : '数据不足') : '未设验收指标', feedback: fb, byDept: group('dept'), byUrs: group('urs'), byModule: group('module') };
  });

  h('trial.savePlan', (p) => {
    const t = load();
    const pl = p?.plan || {};
    const plan = { name: String(pl.name || '试用').slice(0, 60), start: String(pl.start || '').slice(0, 10), end: String(pl.end || '').slice(0, 10), depts: (Array.isArray(pl.depts) ? pl.depts : String(pl.depts || '').split(/[,，、\s]+/)).map((x) => String(x).trim()).filter(Boolean).slice(0, 20), goals: String(pl.goals || '').slice(0, 1000), criteria: (Array.isArray(pl.criteria) ? pl.criteria : []).filter((c) => METRICS[c.metric] && String(c.target || '').trim()).map((c) => ({ metric: c.metric, target: String(c.target).trim().slice(0, 20) })), updatedAt: Date.now(), updatedBy: env.who() };
    const before = t.plan;
    t.plan = plan;
    save(t);
    log('trial.plan', { type: 'trial', id: 'plan', title: plan.name }, { before: before ? { criteria: before.criteria } : null, after: { start: plan.start, end: plan.end, depts: plan.depts, criteria: plan.criteria } });
    return plan;
  });

  h('trial.feedback', (p) => {
    const t = load();
    const f = p?.item || {};
    if (!String(f.issue || '').trim()) throw new Error('请填写问题描述');
    const old = f.id ? t.feedback.find((x) => x.id === f.id) : null;
    const next = { id: old ? old.id : newId('fb'), dept: String(f.dept || env.operator().dept || '').slice(0, 30), role: String(f.role || '').slice(0, 30), module: String(f.module || '').slice(0, 30), urs: String(f.urs || '').slice(0, 20), scenario: String(f.scenario || '').slice(0, 300), issue: String(f.issue).slice(0, 1000), expect: String(f.expect || '').slice(0, 500), severity: ['高', '中', '低'].includes(f.severity) ? f.severity : '中', status: ['待处理', '处理中', '已解决', '不采纳'].includes(f.status) ? f.status : '待处理', reply: String(f.reply || '').slice(0, 1000), recordId: f.recordId || null, by: old ? old.by : env.who(), at: old ? old.at : Date.now(), updatedAt: Date.now(), updatedBy: env.who() };
    t.feedback = old ? t.feedback.map((x) => (x.id === old.id ? next : x)) : [next, ...t.feedback];
    save(t);
    log(old ? 'trial.feedback.update' : 'trial.feedback.add', { type: 'feedback', id: next.id, title: next.issue.slice(0, 40) }, { before: old ? { status: old.status } : null, after: { status: next.status, dept: next.dept, severity: next.severity } });
    return next;
  });

  h('trial.export', async () => {
    const t = load();
    const rows = [['编号', '部门', '岗位', '模块', 'URS', '场景', '问题', '期望', '严重度', '状态', '答复', '登记人', '登记时间'], ...t.feedback.map((x) => [x.id, x.dept, x.role, x.module, x.urs, x.scenario, x.issue, x.expect, x.severity, x.status, x.reply, x.by, new Date(x.at).toLocaleString('zh-CN')])];
    const res = await env.saveFile(`GxP试用反馈汇总-${new Date().toISOString().slice(0, 10)}.csv`, Buffer.from(toCsv(rows)), [{ name: 'CSV', extensions: ['csv'] }]);
    if (!res.canceled) log('trial.export', { type: 'trial', id: 'feedback', title: '导出试用反馈' }, { detail: { count: t.feedback.length } });
    return res;
  });
};

module.exports.compare = compare;
module.exports.METRICS = METRICS;
