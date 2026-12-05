/**
 * 招聘：JD 体检、简历结构化、三层筛选、面试题、邀约 / offer 草稿的提示词与结果校验（HR2–HR4）。
 *
 * 可信性规则（代码执行，不靠模型自觉）：
 *   - 歧视性用词由正则检查并给出原文（性别 / 年龄 / 婚育 / 户籍地域 / 民族外貌健康）
 *   - 简历字段：姓名、邮箱、电话、公司、学校必须在简历原文里出现，否则丢弃
 *   - 门禁：证据必须逐字出现在简历里；没有证据只能判 unknown——「简历未提及 ≠ 不满足」
 *   - 打分：0–4 锚定分，证据不在简历里的维度按 0 分计并标出，交人复核
 *   - 总分由代码按权重算；决定：必须项不满足 → 淘汰，必须项未知 → 待定，再按阈值
 * 思路参考 sliday/resume-job-matcher（无许可证，只借思路）、srbhr/Resume-Matcher（Apache-2.0，「分数代码算、不编造」原则）。
 */
const { appearsIn } = require('./docText.cjs');

const str = (v, n) => String(v ?? '').trim().slice(0, n);
const clip = (s, n = 16000) => (String(s || '').length > n ? `${String(s).slice(0, n)}\n…（后文略）` : String(s || ''));

// ── JD 体检（规则）──
const BIAS_RULES = [
  { kind: '性别', re: /限男|限女|仅限男|仅限女|只招男|只招女|只要男|只要女|男性优先|女性优先|男士优先|女士优先|男生优先|女生优先/g },
  { kind: '年龄', re: /\d{2}\s*(?:周岁|岁)\s*(?:以下|以内|以上|之间)|年龄\s*(?:不超过|不大于|在)\s*\d{2}|\d{2}\s*[-~至]\s*\d{2}\s*(?:周岁|岁)/g },
  { kind: '婚育', re: /已婚已育|已婚|未婚|已育|婚育|无生育计划/g },
  { kind: '户籍地域', re: /本地户口|本地户籍|限.{0,4}户籍|户籍不限外|不招.{0,6}(?:人|省籍)/g },
  { kind: '民族 / 外貌 / 健康', re: /汉族|民族限|身高\s*\d|形象(?:气质)?佳|五官端正|长相|乙肝|无纹身/g },
];

/**
 * 命中处是不是「平等声明」——只看命中词所在的那个小分句（按句号、分号、逗号、冒号等切，顿号不切）：
 *   ① 分句里在讲平等 / 不歧视（「男女平等」「不因性别、年龄、婚育状况区别对待」）；
 *   ② 「不因 / 不论 / 无论 / 不分 / 不以」**直接修饰**命中词：中间只能是并列的几个词（「无论男女」「不论已婚未婚」
 *      「不因性别、年龄、婚育状况」），不能隔着「都 / 也 / 要 / 需」这类谓语（「无论经验多少都要 35 岁以下」照报）。
 *   ③ 分句明说这一项不作要求：「婚育状况不影响录用」「不作为录用条件」「已婚、未婚均可」（年龄除外：「25-35岁均可」仍是年龄限制）；
 *   ④ 整句（只按句号 / 分号 / 问叹号 / 换行切）在讲平等，命中的是「婚育」这个类别词本身、且它所在分句没有在提要求：
 *      「对于性别、年龄、婚育状况等，我们一视同仁。」不报；「公司倡导平等，要求婚育状况稳定。」照报。
 * 原来按整句判断：「35岁以下，男性优先，团队氛围平等开放。」因为同一句里有「平等」，两个问题全被放过——
 * 所以整句豁免只给类别词，「男性优先」「已婚」这类具体要求必须在自己的分句里被否定 / 讲平等才豁免。
 */
const CLAUSE_BREAK = /[。；;！!？?\n，,：:]/;
const SENTENCE_BREAK = /[。；;！!？?\n]/;
const NEGATION_WORDS = /不会因|不因|不论|无论|不分|不以|不受/g;
const EQUALITY_CLAUSE = /平等|一视同仁|区别对待|歧视|多元|包容/;
const PREDICATE_BETWEEN = /都|也|均|皆|一律|要|需|须|必|应|仅|只|限|优先|招|聘|录用|考虑/;
const NOT_REQUIRED_SRC = '不影响|不作为|不作要求|不做要求|不作限制|不做限制|不设限制?|无关|均可|皆可|都可以|(?:都|均)欢迎';
const NOT_REQUIRED_CLAUSE = new RegExp(NOT_REQUIRED_SRC);
const NOT_REQUIRED_ALL = new RegExp(NOT_REQUIRED_SRC, 'g');
/** 分句在提要求（去掉「不作要求 / 不设限制」这些词之后再看） */
const REQUIREMENT_CLAUSE = /要求|限|仅|只|须|需|必|优先|以下|以上|以内|之间|不超过|不大于|最好|为宜|者佳|稳定/;
/** 只是提到类别、本身不是要求的命中词（整句讲平等时可豁免） */
const CATEGORY_HIT = /^婚育$/;
function spanAround(text, index, length, breakRe) {
  let start = index;
  while (start > 0 && !breakRe.test(text[start - 1])) start--;
  let end = index + length;
  while (end < text.length && !breakRe.test(text[end])) end++;
  return { start, end };
}
function isEqualityStatement(text, index, length = 0, kind = '') {
  const { start, end } = spanAround(text, index, length, CLAUSE_BREAK);
  const clause = text.slice(start, end);
  if (EQUALITY_CLAUSE.test(clause)) return true;
  const before = text.slice(start, index);
  let last = null;
  for (const m of before.matchAll(NEGATION_WORDS)) last = m;
  if (last) {
    const between = before.slice(last.index + last[0].length);
    if (between.length <= 24 && !PREDICATE_BETWEEN.test(between)) return true;
  }
  if (kind === '年龄' || REQUIREMENT_CLAUSE.test(clause.replace(NOT_REQUIRED_ALL, ''))) return false;
  if (NOT_REQUIRED_CLAUSE.test(clause)) return true;
  if (!CATEGORY_HIT.test(text.slice(index, index + length))) return false;
  const sentence = spanAround(text, index, length, SENTENCE_BREAK);
  const whole = text.slice(sentence.start, sentence.end);
  return EQUALITY_CLAUSE.test(whole) || NOT_REQUIRED_CLAUSE.test(whole);
}

function scanBias(text, source) {
  const out = [];
  const s = String(text || '');
  for (const rule of BIAS_RULES) {
    for (const m of s.matchAll(rule.re)) {
      if (isEqualityStatement(s, m.index, m[0].length, rule.kind)) continue;
      out.push({ kind: rule.kind, text: m[0], ...(source ? { source } : {}) });
    }
  }
  return out;
}

/**
 * JD 体检：JD 正文、硬条件，以及用户自己填的岗位补充说明都查。
 * 用户在补充说明里写「35 岁以下，男性优先」，模型生成 JD 时会悄悄删掉——不查补充说明，用户就不知道自己的要求有问题。
 */
function checkJd(jd, gates = [], notes = '') {
  const issues = [...scanBias(jd), ...scanBias(gates.map((g) => g.condition).join('。'), 'gates'), ...scanBias(notes, 'notes')];
  const must = gates.filter((g) => g.severity === 'must').length;
  const warnings = [];
  if (must > 8) warnings.push(`必备条件 ${must} 条，过多会把合适的人筛掉，建议压到 8 条以内`);
  if (String(jd || '').length < 120) warnings.push('JD 太短，候选人看不清岗位职责');
  return { issues, warnings, mustCount: must };
}

/** 公司名没填时，生成内容里一律写这个占位，由人补；绝不能用软件厂商的名字 */
const COMPANY_PLACEHOLDER = '【请填写公司名称】';
function companyLine(company) {
  return company
    ? `招聘单位是「${company}」，文中提到公司名时只用这个名字。`
    : `招聘单位名称还没提供：文中所有需要公司名称的地方一律写「${COMPANY_PLACEHOLDER}」，不要自己编公司名，也不要写本软件或任何软件厂商的名字（例如「泰途」）。`;
}
/** 生成内容里混进的软件厂商名（模型人设带来的）换成用户的公司名或占位 */
const VENDOR_RE = /北京泰途科技有限公司|泰途科技有限公司|泰途科技|泰途\s*AI|泰途/g;
function scrubVendor(text, company) {
  const c = String(company || '');
  if (c && /泰途/.test(c)) return String(text || ''); // 用户自己就是泰途
  return String(text || '').replace(VENDOR_RE, c || COMPANY_PLACEHOLDER);
}
/** 去掉 Markdown 记号（正式文件里不该出现 ** # 等符号） */
function stripMarkdown(text) {
  return String(text || '')
    .replace(/\*\*([^*\n]+)\*\*/g, '$1')
    .replace(/__([^_\n]+)__/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s{0,3}>\s?/gm, '')
    .replace(/`([^`\n]+)`/g, '$1')
    .replace(/\*\*/g, '');
}
/** 「张伟先生 / 张伟女士」→「张伟」：简历里没有性别信息，不能凭名字猜 */
function dropGenderHonorific(text, name) {
  const n = String(name || '').trim();
  if (!n) return String(text || '');
  const esc = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return String(text || '').replace(new RegExp(`${esc}\\s*(?:先生|女士|小姐)`, 'g'), n);
}

/** 解析「2021.07 / 2021-7 / 2021年7月 / 至今」→ 月序号（年×12+月）；解析不了返回 null */
function monthIndex(s, now = new Date()) {
  const v = String(s || '').trim();
  if (!v || /至今|现在|今|present|now/i.test(v)) return now.getFullYear() * 12 + now.getMonth();
  const m = /(\d{4})\s*(?:[.\-/年]\s*(\d{1,2}))?/.exec(v);
  if (!m) return null;
  const mon = m[2] ? Math.min(12, Math.max(1, Number(m[2]))) : 1;
  return Number(m[1]) * 12 + mon - 1;
}
/**
 * 工作年限（程序算）：各段经历合并区间后的总月数。模型自己算会出错（「2021.07 至今约 4 年+」，实际 5 年多）。
 * @returns {{ months: number, text: string } | null}
 */
function experienceSpan(work, now = new Date()) {
  const ranges = (Array.isArray(work) ? work : [])
    .map((w) => [monthIndex(w.startDate, now), monthIndex(w.endDate || '至今', now)])
    .filter(([a, b]) => a != null && b != null && b >= a)
    .sort((x, y) => x[0] - y[0]);
  if (!ranges.length) return null;
  let months = 0;
  let [cs, ce] = ranges[0];
  for (const [a, b] of ranges.slice(1)) {
    if (a <= ce) ce = Math.max(ce, b);
    else {
      months += ce - cs;
      [cs, ce] = [a, b];
    }
  }
  months += ce - cs;
  const y = Math.floor(months / 12);
  const mo = months % 12;
  return { months, text: y ? `${y} 年${mo ? ` ${mo} 个月` : ''}` : `${mo} 个月` };
}

function jdPrompt(info, company) {
  return [
    `你是招聘专员。按下面的岗位信息写一份 JD，并拆出筛选标准。${companyLine(company)}`,
    `岗位：${info.title}；部门：${info.dept || '—'}；地点：${info.location || '—'}；薪资：${info.salary || '面议'}；人数：${info.headcount || 1}`,
    info.notes ? `补充：${info.notes}` : '',
    '要求：',
    '1. JD 含岗位职责、任职要求（区分必备与加分）、我们提供；不得出现性别、年龄、婚育、户籍、民族、外貌等歧视性要求。',
    '2. gates：硬条件（能在简历里核实的，如学历、年限、证书、技能），severity=must（必备）/prefer（加分），最多 10 条。',
    '3. dimensions：3–6 个评分维度，weight 权重（整数，合计 100），anchors 写 0–4 分各自的标准。',
    '只输出 JSON：{"jd":"完整 JD 文本","gates":[{"condition":"","severity":"must"}],"dimensions":[{"name":"","weight":30,"anchors":["0分…","1分…","2分…","3分…","4分…"]}]}',
  ]
    .filter(Boolean)
    .join('\n');
}

function normalizeJd(raw) {
  const gates = (Array.isArray(raw?.gates) ? raw.gates : [])
    .map((g, i) => ({ id: `g${i + 1}`, condition: str(g?.condition, 120), severity: g?.severity === 'must' ? 'must' : 'prefer' }))
    .filter((g) => g.condition)
    .slice(0, 12);
  const dims = (Array.isArray(raw?.dimensions) ? raw.dimensions : [])
    .map((d, i) => ({
      id: `d${i + 1}`,
      name: str(d?.name, 30),
      weight: Math.max(0, Number(d?.weight) || 0),
      anchors: Array.from({ length: 5 }, (_, k) => str(Array.isArray(d?.anchors) ? d.anchors[k] : '', 120)),
    }))
    .filter((d) => d.name)
    .slice(0, 8);
  return { jd: str(raw?.jd, 6000), gates, dims: normalizeWeights(dims) };
}

/** 权重归一到合计 100（整数，余数给最大的那项）；全 0 时平均 */
function normalizeWeights(dims) {
  if (!dims.length) return dims;
  const sum = dims.reduce((n, d) => n + (Number(d.weight) || 0), 0);
  const out = dims.map((d) => ({ ...d, weight: sum > 0 ? Math.floor(((Number(d.weight) || 0) * 100) / sum) : Math.floor(100 / dims.length) }));
  const rest = 100 - out.reduce((n, d) => n + d.weight, 0);
  const top = out.reduce((a, b) => (b.weight > a.weight ? b : a), out[0]);
  top.weight += rest;
  return out;
}

// ── 简历结构化（JSON Resume + 中文扩展字段）──
function resumePrompt(text) {
  return [
    '把下面的简历整理成结构化数据。只写简历里有的内容，没有的留空，不要推测或补全。',
    '只输出 JSON：{"basics":{"name":"","email":"","phone":"","location":""},"work":[{"name":"公司","position":"职位","startDate":"","endDate":"","summary":""}],"education":[{"institution":"学校","area":"专业","studyType":"学历","endDate":""}],"skills":[{"name":""}],"cn":{"expectedSalary":"","availableFrom":"","hometown":"","yearsOfExperience":""}}',
    '',
    '简历：',
    clip(text),
  ].join('\n');
}

function normalizeResume(raw, text) {
  const has = (v) => !!v && appearsIn(text, v);
  const b = raw?.basics || {};
  const email = /^[\w.+-]+@[\w-]+\.[\w.]+$/.test(str(b.email, 80)) && has(b.email) ? str(b.email, 80) : '';
  const phoneDigits = String(b.phone || '').replace(/\D/g, '');
  const phone = phoneDigits.length >= 7 && String(text).replace(/\D/g, '').includes(phoneDigits) ? str(b.phone, 30) : '';
  const work = (Array.isArray(raw?.work) ? raw.work : [])
    .filter((w) => has(w?.name))
    .map((w) => ({ name: str(w.name, 80), position: str(w.position, 60), startDate: str(w.startDate, 20), endDate: str(w.endDate, 20), summary: str(w.summary, 300) }))
    .slice(0, 12);
  const education = (Array.isArray(raw?.education) ? raw.education : [])
    .filter((e) => has(e?.institution))
    .map((e) => ({ institution: str(e.institution, 80), area: str(e.area, 60), studyType: str(e.studyType, 20), endDate: str(e.endDate, 20) }))
    .slice(0, 6);
  const skills = (Array.isArray(raw?.skills) ? raw.skills : []).map((s) => str(s?.name ?? s, 30)).filter((s) => s && has(s)).slice(0, 30);
  const cn = raw?.cn || {};
  return {
    basics: { name: has(b.name) ? str(b.name, 30) : '', email, phone, location: has(b.location) ? str(b.location, 40) : '' },
    work,
    education,
    skills,
    cn: { expectedSalary: has(cn.expectedSalary) ? str(cn.expectedSalary, 30) : '', availableFrom: has(cn.availableFrom) ? str(cn.availableFrom, 30) : '', hometown: has(cn.hometown) ? str(cn.hometown, 30) : '', yearsOfExperience: has(cn.yearsOfExperience) ? str(cn.yearsOfExperience, 20) : '' },
  };
}

// ── 筛选 ──
function screenPrompt(job, text) {
  return [
    `岗位：${job.title}`,
    '按下面的硬条件和评分维度评估这份简历。',
    '硬条件（逐条判断）：',
    ...job.gates.map((g) => `- ${g.id} [${g.severity === 'must' ? '必备' : '加分'}] ${g.condition}`),
    '评分维度（0–4 分，按锚点）：',
    ...job.dims.map((d) => `- ${d.id} ${d.name}：${d.anchors.map((a, i) => `${i}分=${a}`).join('；')}`),
    '',
    '规则：',
    '1. evidence 必须是简历里逐字摘出来的一句话（10–80 字），不能改写。',
    '2. 简历没提到的硬条件判 unknown，不要判 unmet；只有简历里有反证时才判 unmet，并给出反证原话。',
    '3. 打分必须有证据；找不到证据的维度给 0 分、evidence 留空。',
    '只输出 JSON：{"gates":[{"id":"g1","verdict":"met|unmet|unknown","evidence":""}],"scores":[{"id":"d1","score":0,"evidence":""}],"highlights":["优势，最多 3 条"],"gaps":["差距，最多 3 条"]}',
    '',
    '简历：',
    clip(text),
  ].join('\n');
}

/**
 * 校验筛选结果并由代码算总分与决定。
 * @returns ScreeningResult（与 todo 10 的数据结构一致，另带 flags）
 */
function normalizeScreening(raw, job, text, thresholds = { advance: 70, hold: 50 }) {
  const flags = [];
  const gates = job.gates.map((g) => {
    const r = (Array.isArray(raw?.gates) ? raw.gates : []).find((x) => x?.id === g.id) || {};
    let verdict = ['met', 'unmet', 'unknown'].includes(r.verdict) ? r.verdict : 'unknown';
    let evidence = str(r.evidence, 200);
    if (evidence && !appearsIn(text, evidence)) {
      flags.push(`${g.condition}：模型给的证据在简历里找不到`);
      evidence = '';
    }
    if (!evidence && verdict !== 'unknown') verdict = 'unknown'; // 没有原文证据，不能判满足或不满足
    return { id: g.id, condition: g.condition, severity: g.severity, verdict, evidence };
  });
  const scores = job.dims.map((d) => {
    const r = (Array.isArray(raw?.scores) ? raw.scores : []).find((x) => x?.id === d.id) || {};
    let score = Math.max(0, Math.min(4, Math.round(Number(r.score) || 0)));
    let evidence = str(r.evidence, 200);
    if (evidence && !appearsIn(text, evidence)) {
      flags.push(`${d.name}：证据在简历里找不到，按 0 分计`);
      evidence = '';
    }
    if (!evidence && score > 0) {
      if (!flags.some((f) => f.startsWith(`${d.name}：`))) flags.push(`${d.name}：没有证据，按 0 分计`);
      score = 0;
    }
    return { id: d.id, dimension: d.name, weight: d.weight, score, evidence };
  });
  const total = Math.round(scores.reduce((n, s) => n + (s.weight * s.score) / 4, 0) * 10) / 10;
  const mustUnmet = gates.filter((g) => g.severity === 'must' && g.verdict === 'unmet');
  const mustUnknown = gates.filter((g) => g.severity === 'must' && g.verdict === 'unknown');
  let decision;
  let why;
  if (mustUnmet.length) {
    decision = 'reject';
    why = `必备条件不满足：${mustUnmet.map((g) => g.condition).join('；')}`;
  } else if (mustUnknown.length) {
    decision = 'hold';
    why = `必备条件简历未体现，需人工确认：${mustUnknown.map((g) => g.condition).join('；')}`;
  } else if (total >= thresholds.advance) {
    decision = 'advance';
    why = `总分 ${total} ≥ ${thresholds.advance}`;
  } else if (total >= thresholds.hold) {
    decision = 'hold';
    why = `总分 ${total} 在 ${thresholds.hold}–${thresholds.advance} 之间`;
  } else {
    decision = 'reject';
    why = `总分 ${total} < ${thresholds.hold}`;
  }
  return {
    gates,
    scores,
    total,
    decision,
    why,
    flags,
    highlights: (Array.isArray(raw?.highlights) ? raw.highlights : []).map((x) => str(x, 80)).filter(Boolean).slice(0, 3),
    gaps: (Array.isArray(raw?.gaps) ? raw.gaps : []).map((x) => str(x, 80)).filter(Boolean).slice(0, 3),
  };
}

// ── 面试题与评分卡 ──
function interviewPrompt(job, cand) {
  return [
    `岗位：${job.title}。候选人：${cand.resume?.basics?.name || '候选人'}。`,
    `评分维度：${job.dims.map((d) => d.name).join('、')}`,
    `筛选发现的差距：${(cand.screening?.gaps || []).join('；') || '无'}；需确认的必备条件：${(cand.screening?.gates || []).filter((g) => g.verdict === 'unknown').map((g) => g.condition).join('；') || '无'}`,
    '出 6 道胜任力行为面试题（针对差距与待确认项优先）+ 2 道情景题；每题写考察维度和好回答的要点。',
    '只输出 JSON：{"questions":[{"q":"","dimension":"","lookFor":""}]}',
  ].join('\n');
}

function normalizeInterview(raw, job) {
  const names = new Set(job.dims.map((d) => d.name));
  const questions = (Array.isArray(raw?.questions) ? raw.questions : [])
    .map((x) => ({ q: str(x?.q, 300), dimension: names.has(x?.dimension) ? x.dimension : str(x?.dimension, 30), lookFor: str(x?.lookFor, 300) }))
    .filter((x) => x.q)
    .slice(0, 10);
  const scorecard = job.dims.map((d) => ({ dimension: d.name, weight: d.weight, anchors: d.anchors, score: null, note: '' }));
  return { questions, scorecard };
}

function invitePrompt(job, cand, company, now = new Date()) {
  const exp = experienceSpan(cand.resume?.work, now);
  return [
    `以招聘负责人的口吻，给候选人 ${cand.resume?.basics?.name || ''} 写一封面试邀约邮件（岗位：${job.title}）。${companyLine(company)}`,
    `结合 TA 的经历写一句个性化的开头：${(cand.screening?.highlights || []).join('；')}`,
    exp ? `候选人工作年限（程序按简历日期算到今天）：约 ${exp.text}。提到年限只能用这个数，不要自己算。` : '不要写候选人的工作年限。',
    '称呼用全名加「您好」，不要用先生 / 女士（简历里没有性别信息）。正文用纯文本，不要 Markdown 符号。',
    '面试时间写成「【请填写】」占位，由人填；不要承诺薪资。',
    '只输出 JSON：{"subject":"","body":""}',
  ]
    .filter(Boolean)
    .join('\n');
}

function offerPrompt(job, cand, offer, company) {
  return [
    `以人事部的口吻写一封录用通知书（offer）。${companyLine(company)}`,
    `候选人：${cand.resume?.basics?.name || ''}；岗位：${job.title}；部门：${job.info?.dept || ''}；`,
    `薪资：${offer.salary || '【请填写】'}；入职日期：${offer.startDate || '【请填写】'}；试用期：${offer.probation || '【请填写】'}；工作地点：${job.info?.location || '【请填写】'}`,
    '内容：岗位与薪资、入职日期与报到材料、试用期、回复期限；试用期需符合劳动合同法。',
    '称呼用全名（如「张三：」或「张三，您好」），不要写先生 / 女士——简历里没有性别信息，不能凭名字猜。',
    '只输出正文，不要再写「录用通知书」标题（导出时会自动加），不要用 Markdown 符号（** # - 等），用纯文本分段。',
  ].join('\n');
}

const STAGES = ['sourcing', 'screening', 'interview', 'offer', 'onboarding', 'rejected'];
const DEFAULT_ONBOARDING = [
  '签订劳动合同与保密协议',
  '社保 / 公积金增员',
  '开通邮箱、办公软件与业务系统账号',
  '准备电脑与工位',
  '指定导师',
  '首日：公司介绍与制度培训',
  '首周：岗位培训与第一个小任务',
  '试用期目标与考核标准确认',
];

// ── HR3 向量预筛：本地特征哈希向量（中文字 2-gram + 英文 / 数字词），余弦相似度；不调模型 ──
const VEC_DIM = 1024;
function hashVec(text) {
  const v = new Float64Array(VEC_DIM);
  const s = String(text || '').toLowerCase();
  const add = (tok, w = 1) => {
    let h = 2166136261;
    for (let i = 0; i < tok.length; i++) h = Math.imul(h ^ tok.charCodeAt(i), 16777619);
    v[(h >>> 0) % VEC_DIM] += w;
  };
  const han = s.replace(/[^\u4e00-\u9fff]+/g, ' ').split(' ').filter(Boolean);
  for (const seg of han) for (let i = 0; i + 1 < seg.length; i++) add(seg.slice(i, i + 2));
  for (const w of s.match(/[a-z][a-z0-9+#.]{1,30}|\d{2,}/g) || []) add(w, 1.5);
  let n = 0;
  for (let i = 0; i < VEC_DIM; i++) n += v[i] * v[i];
  n = Math.sqrt(n) || 1;
  for (let i = 0; i < VEC_DIM; i++) v[i] /= n;
  return v;
}
function cosine(a, b) {
  let d = 0;
  for (let i = 0; i < a.length; i++) d += a[i] * b[i];
  return d;
}
/** 岗位要求文本：JD + 门禁条件 + 维度名 */
function jobQueryText(job) {
  return [job.title, job.jd, ...(job.gates || []).map((g) => g.condition), ...(job.dims || []).map((d) => d.name)].filter(Boolean).join('\n');
}
/**
 * 按与岗位要求的相似度排序，只保留前 keepRatio（0–1）；返回 { keep:Set, scores:Map }。
 * 至少保留 1 份；keepRatio ≥ 1 或无效时全保留。
 */
function vectorPrefilter(job, candidates, keepRatio) {
  const q = hashVec(jobQueryText(job));
  const scores = new Map(candidates.map((c) => [c.id, Math.round(cosine(q, hashVec(c.text)) * 1000) / 1000]));
  if (!(keepRatio > 0 && keepRatio < 1)) return { keep: new Set(candidates.map((c) => c.id)), scores };
  const n = Math.max(1, Math.ceil(candidates.length * keepRatio));
  const keep = new Set([...candidates].sort((a, b) => scores.get(b.id) - scores.get(a.id)).slice(0, n).map((c) => c.id));
  return { keep, scores };
}

module.exports = {
  vectorPrefilter,
  hashVec,
  checkJd,
  jdPrompt,
  normalizeJd,
  normalizeWeights,
  resumePrompt,
  normalizeResume,
  screenPrompt,
  normalizeScreening,
  interviewPrompt,
  normalizeInterview,
  invitePrompt,
  offerPrompt,
  STAGES,
  DEFAULT_ONBOARDING,
  BIAS_RULES,
  COMPANY_PLACEHOLDER,
  scrubVendor,
  stripMarkdown,
  dropGenderHonorific,
  experienceSpan,
};
