/**
 * 合同审查的提示词与结果校验（LG4）。模型只负责判断与措辞；位置、统计、法条格式核对、缺失条款都由代码算。
 *
 *   预分析   合同类型（必须是模板之一或 other）、主体（名字必须在原文出现）、金额 / 期限（必须在原文出现）
 *   条款抽取 模型给 {clauseType, quote}，代码在原文找位置，找不到的丢弃
 *   逐条审查 分级、理由、法条依据、修订动作与条文；法条做格式核对（法名在清单、条号在范围），不合格的丢弃
 *   缺失条款 = 模板必备条款 − 已抽到的条款类别（代码算）∪ 模型补充的（只收合法类别 id）
 *   框架四问 义务是否单向 / 退出权是否对等 / 有无虚假前提 / 违约是否对称（思路参考 CSlawyer1985/contract-review-pro，未复制其内容）
 */
const { locate, appearsIn } = require('./docText.cjs');

const LEVELS = ['high', 'medium', 'low'];
const ACTIONS = ['replace', 'insert', 'delete', 'comment'];
const MAX_TEXT = 24000;

function clipText(s, n = MAX_TEXT) {
  const t = String(s || '');
  return t.length > n ? `${t.slice(0, n)}\n…（后文略，共 ${t.length} 字）` : t;
}

const str = (v, n) => String(v ?? '').trim().slice(0, n);

// ── 预分析 ──
function preAnalyzePrompt(text, playbooks) {
  return [
    '你是企业法务。阅读下面的合同，识别基本信息。',
    `合同类型只能从这些 id 里选一个，都不像就写 other：${playbooks.map((p) => `${p.id}（${p.name}）`).join('、')}`,
    '主体、金额、期限必须是合同原文里出现的原话，原文没有就留空，不要推测。',
    '只输出 JSON：{"contractType":"id","title":"合同名称","parties":[{"name":"原文中的主体全称","role":"甲方/乙方/买方/卖方…"}],"amount":"原文金额","term":"原文期限","focus":["建议重点审查的条款，最多 6 条"]}',
    '',
    '合同：',
    clipText(text),
  ].join('\n');
}

function normalizePreAnalysis(raw, text, playbooks) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const ids = new Set(playbooks.map((p) => p.id));
  const parties = (Array.isArray(r.parties) ? r.parties : [])
    .map((p) => ({ name: str(p?.name, 80), role: str(p?.role, 20) }))
    .filter((p) => p.name && appearsIn(text, p.name));
  return {
    contractType: ids.has(r.contractType) ? r.contractType : guessType(text, playbooks),
    title: str(r.title, 80),
    parties,
    amount: r.amount && appearsIn(text, r.amount) ? str(r.amount, 60) : '',
    term: r.term && appearsIn(text, r.term) ? str(r.term, 60) : '',
    focus: (Array.isArray(r.focus) ? r.focus : []).map((x) => str(x, 40)).filter(Boolean).slice(0, 6),
  };
}

/** 模型没给或给错类型时按关键词猜 */
function guessType(text, playbooks) {
  const head = String(text || '').slice(0, 600);
  let best = 'other';
  let score = 0;
  for (const p of playbooks) {
    const n = (p.matchKeywords || []).filter((k) => head.includes(k)).length;
    if (n > score) {
      score = n;
      best = p.id;
    }
  }
  return best;
}

// ── 条款抽取 ──
function extractPrompt(text, clauseTypes) {
  return [
    '从合同里找出下列类别的条款，每条给出类别 id 与原文原话（逐字摘录一段，10–150 字，不要改写）。',
    `类别：${clauseTypes.map((c) => `${c.id}=${c.zh}`).join('；')}`,
    '合同里出现的类别都要抽，不要只抽开头几条：价款 / 金额、付款、交付验收、违约责任、保密、知识产权、解除终止、争议解决等核心条款只要原文有就必须列出；同一类别在不同位置出现时各摘一条。',
    '合同没有的类别不要写。只输出 JSON：{"clauses":[{"clauseType":"类别id","quote":"原文原话","summary":"一句话概括"}]}',
    '',
    '合同：',
    clipText(text),
  ].join('\n');
}

function normalizeClauses(raw, paras, clauseTypes) {
  const ids = new Set(clauseTypes.map((c) => c.id));
  const out = [];
  let dropped = 0;
  for (const c of Array.isArray(raw?.clauses) ? raw.clauses : []) {
    if (!ids.has(c?.clauseType)) {
      dropped++;
      continue;
    }
    const loc = locate(paras, c.quote);
    if (!loc) {
      dropped++;
      continue;
    }
    if (out.some((x) => x.clauseType === c.clauseType && x.location.para === loc.para)) continue;
    out.push({ clauseType: c.clauseType, summary: str(c.summary, 80), location: loc });
  }
  out.sort((a, b) => a.location.para - b.location.para);
  return { clauses: out, dropped };
}

// ── 逐条审查 ──
const STANCE_LABEL = { first: '甲方 / 买方 / 委托方 / 用人单位', second: '乙方 / 卖方 / 受托方 / 劳动者', neutral: '中立（只做风险提示）' };

function reviewPrompt({ text, stance, playbook, clauses, clauseTypes }) {
  const name = (id) => clauseTypes.find((c) => c.id === id)?.zh || id;
  return [
    '你是代表我方的企业法务，审查下面的合同。',
    `我方立场：${STANCE_LABEL[stance.side] || STANCE_LABEL.neutral}${stance.partyName ? `（${stance.partyName}）` : ''}。`,
    stance.mustKeep?.length ? `必守项：${stance.mustKeep.join('；')}` : '',
    stance.tradeable?.length ? `可谈项：${stance.tradeable.join('；')}` : '',
    '',
    `审查模板「${playbook.name}」（每类条款：标准立场 / 可接受范围 / 需升级的情形）：`,
    ...playbook.entries.map((e) => `- ${name(e.clauseType)}（${e.clauseType}）：标准=${e.standard}；可接受=${e.acceptable}；升级=${e.escalateWhen}`),
    '',
    `已识别的条款：${clauses.map((c) => `${name(c.clauseType)}「${c.location.quote.slice(0, 40)}」`).join('；') || '（无）'}`,
    '',
    '要求：',
    '1. 逐条给出风险：level=high/medium/low（高=超出升级情形或对我方明显不利，中=需要谈判，低=提示）。',
    '2. quote 必须逐字摘自合同原文（插入新条款时可以为空）；不要报段落号。',
    '3. legalBasis 只写你确定存在的中国法律条文：{"law":"法律名称","article":"第X条"}；不确定就留空数组，不要编。',
    '4. action=replace（改写原文）/insert（新增条款）/delete（删除）/comment（只批注）；suggestion 写可直接放进合同的条文；fallback 写退让方案；priority=must（必争）/tradeable（可让）。',
    '5. missing 列出合同缺失的条款类别 id。',
    '7. 所有修改建议（suggestion / fallback）必须站在我方立场、不得违背必守项：不能替对方增加对我方不利的约定（例如我方是甲方时，不能写「甲方逾期未回复视为验收通过 / 视为同意」这类让我方默认接受的条款）。',
    '8. 新增条款（action=insert）如果要写条号，按合同现有条号顺序接续，不要和已有条号重复。',
    '6. framework 回答四问：oneSided 义务是否单向、exitSymmetric 退出权是否对等、falsePremise 是否有虚假或无法核实的前提、breachSymmetric 违约责任是否对称；answer=yes/no/unclear。',
    '只输出 JSON：{"risks":[{"clauseType":"id","quote":"原文","level":"high","reason":"为什么","legalBasis":[{"law":"","article":""}],"cost":"违约或损失后果","action":"replace","suggestion":"","fallback":"","priority":"must"}],"missing":["id"],"framework":{"oneSided":{"answer":"","note":""},"exitSymmetric":{"answer":"","note":""},"falsePremise":{"answer":"","note":""},"breachSymmetric":{"answer":"","note":""}},"overall":"一段总体意见"}',
    '',
    '合同：',
    clipText(text),
  ]
    .filter((x) => x !== '')
    .join('\n');
}

const CN_NUM = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
/** 「第一千二百六十条」「第58条」→ 数字 */
function articleNumber(s) {
  const m = /第?\s*([\d零〇一二两三四五六七八九十百千]+)\s*条/.exec(String(s || ''));
  if (!m) return null;
  const v = m[1];
  if (/^\d+$/.test(v)) return Number(v);
  let total = 0;
  let cur = 0;
  for (const ch of v) {
    if (ch in CN_NUM) cur = CN_NUM[ch];
    else {
      const unit = ch === '十' ? 10 : ch === '百' ? 100 : 1000;
      total += (cur || 1) * unit;
      cur = 0;
    }
  }
  return total + cur;
}

/** 法条格式核对：法名在清单（全称或简称）、条号不超出条数 */
function checkLegalBasis(list, statutes) {
  const kept = [];
  let dropped = 0;
  for (const b of Array.isArray(list) ? list : []) {
    const law = str(b?.law, 60).replace(/[《》]/g, '');
    const st = statutes.find((s) => s.name === law || s.aliases.includes(law) || s.name === `中华人民共和国${law}`);
    const n = articleNumber(b?.article || b?.law);
    if (!st || !n || n < 1 || n > st.maxArticle) {
      dropped++;
      continue;
    }
    kept.push({ law: st.name, article: `第${n}条`, verified: 'format' });
  }
  return { kept, dropped };
}

const FRAMEWORK_KEYS = ['oneSided', 'exitSymmetric', 'falsePremise', 'breachSymmetric'];

/** 立场 → 我方 / 对方在合同里的常见称呼 */
const SIDE_NAMES = { first: ['甲方', '买方', '委托方', '发包方', '用人单位', '采购方'], second: ['乙方', '卖方', '受托方', '承包方', '劳动者', '供应方'] };
/**
 * 「我方逾期 / 未在期限内 …… 视为 验收通过 / 同意 / 认可 / 放弃」：让我方默认接受的条款，对我方不利。
 * 返回命中的句子（没有返回 []）。只查建议里新写的条文，不查原文。
 */
function adverseSentences(text, side) {
  const ours = SIDE_NAMES[side];
  if (!ours) return [];
  const who = ours.join('|');
  const re = new RegExp(`(?:${who})[^。；;！!\\n]{0,40}(?:逾期|未在|未于|超过|届满|未及时|未按时|未书面|未提出)[^。；;！!\\n]{0,40}视为[^。；;！!\\n]{0,12}(?:验收|合格|通过|同意|认可|接受|确认|放弃|无异议)`);
  return String(text || '')
    .split(/(?<=[。；;！!\n])/)
    .filter((sen) => re.test(sen));
}

/**
 * 修订建议立场核对：建议 / 退让方案里让我方默认接受的句子删掉并标出，删完没东西了就降为批注。
 * 模型偶尔会替对方加「我方逾期未回复视为验收通过」——放进修订稿就等于替对方写条款。
 */
function guardStance(risk, side) {
  const notes = [];
  for (const key of ['suggestion', 'fallback']) {
    const bad = adverseSentences(risk[key], side);
    if (!bad.length) continue;
    let t = risk[key];
    for (const b of bad) t = t.replace(b, '');
    risk[key] = t.trim();
    notes.push(...bad.map((b) => b.trim()));
  }
  if (!notes.length) return risk;
  risk.stanceWarning = `已删去对我方不利的表述：${notes.map((n) => `「${n}」`).join('、')}，请人工复核`;
  if (!risk.suggestion && (risk.action === 'replace' || risk.action === 'insert')) risk.action = 'comment';
  return risk;
}

function normalizeReview(raw, { paras, clauseTypes, statutes, playbook, clauses, stance }) {
  const ids = new Set(clauseTypes.map((c) => c.id));
  const risks = [];
  const stats = { droppedQuotes: 0, droppedBasis: 0 };
  for (const r of Array.isArray(raw?.risks) ? raw.risks : []) {
    const action = ACTIONS.includes(r?.action) ? r.action : 'comment';
    const reason = str(r?.reason, 400);
    if (!reason) continue;
    let location = null;
    if (r?.quote) location = locate(paras, r.quote);
    // 改写 / 删除 / 批注必须能定位到原文；新增条款可以没有锚点（放到合同末尾）
    if (!location && action !== 'insert') {
      stats.droppedQuotes++;
      continue;
    }
    const basis = checkLegalBasis(r?.legalBasis, statutes);
    stats.droppedBasis += basis.dropped;
    const risk = {
      id: `r${risks.length + 1}`,
      clauseType: ids.has(r?.clauseType) ? r.clauseType : 'other',
      location,
      level: LEVELS.includes(r?.level) ? r.level : 'medium',
      reason,
      legalBasis: basis.kept,
      cost: str(r?.cost, 200),
      action,
      suggestion: str(r?.suggestion, 1200),
      fallback: str(r?.fallback, 600),
      priority: r?.priority === 'must' ? 'must' : 'tradeable',
      accepted: false,
    };
    guardStance(risk, stance?.side);
    if (risk.stanceWarning) stats.stanceFixed = (stats.stanceFixed || 0) + 1;
    risks.push(risk);
  }
  const levelRank = { high: 0, medium: 1, low: 2 };
  risks.sort((a, b) => levelRank[a.level] - levelRank[b.level] || (a.location?.para ?? 1e9) - (b.location?.para ?? 1e9));
  const have = new Set(clauses.map((c) => c.clauseType));
  const missing = [...new Set([...(playbook.required || []).filter((id) => !have.has(id)), ...(Array.isArray(raw?.missing) ? raw.missing : []).filter((id) => ids.has(id) && !have.has(id))])];
  const framework = {};
  for (const k of FRAMEWORK_KEYS) {
    const v = raw?.framework?.[k] || {};
    framework[k] = { answer: ['yes', 'no', 'unclear'].includes(v.answer) ? v.answer : 'unclear', note: str(v.note, 200) };
  }
  return { risks, missing, framework, overall: str(raw?.overall, 1500), stats };
}

/**
 * 风险指数（代码算，0–100，越高风险越大）：高 15、中 6、低 2、缺失条款 3 分累加，再按 100·(1−e^(−x/50)) 压到 100 以内
 * （不会因为风险多而封顶失真，也不会出现「5 项高风险、风险指数 0」那种反着读的数）。
 * 版本 2：旧版是「100 起扣、扣到 0 为止」，数越小越危险，和「风险指数」的字面意思相反。
 */
const RISK_INDEX_VERSION = 2;
function riskIndex(count, missing) {
  const raw = count.high * 15 + count.medium * 6 + count.low * 2 + missing * 3;
  return Math.round(100 * (1 - Math.exp(-raw / 50)));
}
function summarize(risks, missing) {
  const count = { high: 0, medium: 0, low: 0 };
  for (const r of risks) count[r.level]++;
  const index = riskIndex(count, missing.length);
  return { count, must: risks.filter((r) => r.priority === 'must').length, missing: missing.length, index, indexVersion: RISK_INDEX_VERSION, verdict: count.high ? '建议修改后再签' : count.medium ? '可签，建议谈判' : '风险较低' };
}

// ── 修订稿：新增条款按条号排进合同 ──
/** 段首条号：「第三条」「第 12 条」→ 数字；不是条款开头返回 null */
function leadingArticle(text) {
  const m = /^\s*第\s*([\d零〇一二两三四五六七八九十百千]+)\s*条/.exec(String(text || ''));
  return m ? articleNumber(`第${m[1]}条`) : null;
}
/**
 * 签署栏：从文末往前找，只认「像签署栏」的段落，不认正文句子。
 * 原来取第一个含「签署 / 签字 / 盖章」的段落：开头「双方协商一致，签署本合同如下」会把新增条款插到第 0 段；
 * 末条「本合同自双方签字盖章之日起生效」又会让新增条款排到这一条前面。
 *   签署行：不以条号开头、较短、不是以句号结尾的整句，且是「甲方（盖章）：」「法定代表人（签字）：」「签署日期：」「（以下无正文）」这类格式；
 *   附属行：签署栏里常见的「甲方：某某公司」「地址：」「日期：  年  月  日」（标签后要有冒号，「甲方负责提供场地」这类正文不算），只在已经认出签署行时一起算进去。
 */
const SIGN_LINE_RE = /[（(]\s*(?:盖章|签章|签字|签名|公章|合同专用章)[^）)]{0,8}[）)]|(?:盖章|签章|签字|签名|签署|签订|签约)\s*(?:处|栏|页)?\s*[:：]|(?:签署|签订|签约)(?:日期|时间|地点)|以下无正文|本页无正文|此页无正文|以下为签署页|签署页/;
const SIGN_TAIL_RE = /^\s*(?:[（(]?\s*(?:甲|乙|丙|丁)方\s*[）)]?|日期|时间|地址|住所|电话|联系电话|联系人|联系方式|联系地址|通讯地址|通信地址|注册地址|办公地址|送达地址|收件人|手机|传真|邮编|邮政编码|电子邮箱|电子邮件|邮箱|E-?mail|开户行|开户银行|开户名称|开户名|开户账号|账号|账户|银行账号|银行账户|户名|税号|纳税人识别号|法定代表人|授权代表|委托代理人|经办人|签约代表|职务|统一社会信用代码|签订地点)[^:：。；;]{0,16}[:：][^。；;]{0,40}$|^\s*\d{0,4}\s*年\s*\d{0,2}\s*月\s*\d{0,2}\s*日\s*$/i;
/** 签署栏里的「标签：值」短行（标签不在上面的清单里也算，如「微信：」）；只在往前扫签署栏时用，签署行认出后往上扩时不用 */
const SIGN_TAIL_LOOSE_RE = /^\s*[^\s:：。；;，,！？]{1,10}\s*[:：][^。；;！？]{0,40}$/;
/**
 * 附件标题：「附件一：报价清单」「附件 2」「附表：付款计划」「Annex A: Price List」「Schedule 2 – Payment」。
 * 「附件为本合同不可分割的组成部分」「Schedule of payments …」这类正文不算（关键字后面要紧跟编号 / 冒号 / 顿号 / 行尾）。
 */
const ATTACH_RE = /^\s*(?:附件|附表|附录|附图)\s*[\d一二三四五六七八九十百零〇]*\s*(?:[:：、.．\-—–（(]|$)|^\s*(?:annex|appendix|schedule|exhibit|attachment)\s*(?:[A-Z]|[IVX]+|\d+)?\s*(?:[:：.\-—–(]|$)/i;
function isAttachmentHeading(text) {
  const s = String(text || '').trim();
  return !!s && s.length <= 80 && leadingArticle(s) == null && ATTACH_RE.test(s);
}
function isSignLine(text) {
  const s = String(text || '').trim();
  if (!s || s.length > 80 || leadingArticle(s) != null) return false;
  if (/[。！？]$/.test(s) || /之日起|生效|如下|约定|应当|不得/.test(s)) return false;
  return SIGN_LINE_RE.test(s);
}
function isSignTail(text, loose = false) {
  const s = String(text || '').trim();
  if (!s) return true;
  if (s.length > 60 || leadingArticle(s) != null) return false;
  return SIGN_TAIL_RE.test(s) || (loose && SIGN_TAIL_LOOSE_RE.test(s));
}
/** 从 paras[end-1] 往前找紧贴在 end 前面的签署栏，返回第一段下标；没有返回 -1 */
function signBlockBefore(paras, end) {
  let start = -1;
  for (let k = end - 1; k >= 0; k--) {
    const text = paras[k].text;
    if (isSignLine(text)) start = k;
    else if (!isSignTail(text, true)) break;
  }
  if (start < 0) return -1;
  // 签署行前面紧挨着的「甲方：某某公司」之类也算签署栏（只认清单里的标签，免得把正文「付款方式：…」吞进来）
  while (start > 0 && String(paras[start - 1].text || '').trim() && isSignTail(paras[start - 1].text)) start--;
  return start;
}
/**
 * 文末签署栏第一段在 paras 里的下标；没有签署栏返回 -1。
 * 签署栏后面可以跟附件：先试紧贴在第一个附件标题前面的签署栏（附件自己的「委托人（签字）：」不当成合同签署栏），
 * 再依次试后面的附件标题，最后试文末。
 * 找到的签署栏和正文最后一个条款（mainEnd）之间隔着附件标题的，是附件里的签字行（合同本身的签署栏认不出），不算。
 */
function signBlockStart(paras, mainEnd = lastClauseEnd(paras)) {
  const heads = [];
  for (let k = 1; k < paras.length; k++) if (isAttachmentHeading(paras[k].text)) heads.push(k);
  for (const end of [...heads, paras.length]) {
    const s = signBlockBefore(paras, end);
    if (s < 0) continue;
    if (mainEnd >= 0 && heads.some((a) => a > mainEnd && a < s)) continue;
    return s;
  }
  return -1;
}
/** 条款开头的编号：「第三条」→ 3；没有「第 N 条」时也认「三、」「3、」「3.」（不认「3.1」） */
function clauseNumber(text, style) {
  const s = String(text || '');
  if (style === 'article') return leadingArticle(s);
  if (style === 'cn') {
    const m = /^\s*([零〇一二两三四五六七八九十百]+)\s*[、.．]/.exec(s);
    return m ? articleNumber(`第${m[1]}条`) : null;
  }
  const m = /^\s*(\d{1,3})\s*(?:[、．]|\.(?!\d))/.exec(s);
  return m ? Number(m[1]) : null;
}
/** 条款续段：以「（一）」「(1)」「5.1」「①」开头的子项，或以句末标点结尾的正文；附件标题、签署行、新条款都不算 */
function isClauseContinuation(text) {
  const s = String(text || '').trim();
  if (!s || isAttachmentHeading(s) || isSignLine(s) || leadingArticle(s) != null) return false;
  return /^(?:[（(][一二三四五六七八九十\d]{1,3}[）)]|\d+(?:\.\d+)+|[①-⑳])/.test(s) || /[。；;！？.!?]$/.test(s);
}
/**
 * 认不出签署栏时，正文最后一段 = 最后一个条款（第 N 条；没有就「一、」「1、」编号）连同它的续段。
 * 条号往回跳（附件里又从「第一条」编起）就停；碰到附件标题也停。一个条款都没有返回 -1。
 */
function lastClauseEnd(paras) {
  for (const style of ['article', 'cn', 'arabic']) {
    let last = -1;
    let prev = -Infinity;
    for (let k = 0; k < paras.length; k++) {
      if (last >= 0 && isAttachmentHeading(paras[k].text)) break;
      const n = clauseNumber(paras[k].text, style);
      if (n == null) continue;
      if (n < prev) break;
      prev = n;
      last = k;
    }
    if (last < 0) continue;
    while (last + 1 < paras.length && isClauseContinuation(paras[last + 1].text)) last++;
    return last;
  }
  return -1;
}
/**
 * 已采纳的新增条款（action=insert、建议以「第 N 条」开头）重新定锚：放在原文里第一个条号大于 N 的条款之前；
 * 原文没有更大的条号，就放在最后一个条款（签署栏之前）之后、并和其它新增条款一起按条号排序。
 * 原来是模型给哪段就挂哪段：「第三条 付款」挂在第 2 段、其余新增条款挂在第 1 段，导出后第三条跑到了文末。
 * @returns 新的 changes（insert 带 para 锚点，同锚点内按条号排序）；不带条号的新增条款保持原样
 */
function orderInserts(paras, changes) {
  const heads = paras.map((p) => ({ i: p.i, n: leadingArticle(p.text) }));
  let lastBody = paras.length ? paras[paras.length - 1].i : null;
  const mainEnd = lastClauseEnd(paras);
  const signAt = signBlockStart(paras, mainEnd);
  // 正文范围：签署栏之前；认不出签署栏时到最后一个条款为止。附件里自己的「第五条」不当成插入位置
  let bodyLimit = paras.length;
  if (signAt > 0) {
    lastBody = heads[signAt - 1].i;
    bodyLimit = signAt;
  } else if (signAt < 0 && mainEnd >= 0) {
    // 认不出签署栏（签名写法不在清单里等）：放在最后一个条款（连同续段）之后，不放到文末（会落到附件 / 签名后面）
    lastBody = heads[mainEnd].i;
    bodyLimit = mainEnd + 1;
  }
  const out = changes.map((c, k) => ({ ...c, _k: k, _n: c.action === 'insert' ? leadingArticle(c.suggestion) : null }));
  for (const c of out) {
    if (c._n == null) continue;
    const next = heads.findIndex((h, k) => k < bodyLimit && h.n != null && h.n > c._n);
    if (next > 0) c.para = heads[next - 1].i;
    else if (next === 0) c.para = c.para ?? null;
    else c.para = lastBody;
  }
  // 修订稿按段落分组生成，只有「同一锚点下新增条款的先后」影响结果：其它改动原样在前，新增条款按（锚点、条号、原顺序）排
  const key = (c) => [c.para ?? Number.MAX_SAFE_INTEGER, c._n ?? Number.MAX_SAFE_INTEGER, c._k];
  const inserts = out.filter((c) => c.action === 'insert').sort((a, b) => {
    const x = key(a);
    const y = key(b);
    return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
  });
  return [...out.filter((c) => c.action !== 'insert'), ...inserts].map(({ _k, _n, ...c }) => c);
}

// ── LG8 对方反驳推演 ──
function rebuttalPrompt(risk, stance) {
  return [
    `合同条款：「${risk.location?.quote || '（新增条款）'}」`,
    `我方（${STANCE_LABEL[stance.side] || '我方'}）的修改意见：${risk.suggestion || risk.reason}`,
    '站在对方立场，预判对方会怎么反驳（2–3 条），并给出我方的回应话术与可以让步的底线。简洁，分条。',
  ].join('\n');
}

// ── LG8 两版对比（段落级 LCS） ──
/** 两段文字的字对（bigram）Dice 系数 */
function similarity(a, b) {
  const grams = (t) => {
    const m = new Map();
    for (let i = 0; i < t.length - 1; i++) m.set(t.slice(i, i + 2), (m.get(t.slice(i, i + 2)) || 0) + 1);
    return m;
  };
  const x = grams(String(a).replace(/\s+/g, ''));
  const y = grams(String(b).replace(/\s+/g, ''));
  let inter = 0;
  for (const [k, v] of x) inter += Math.min(v, y.get(k) || 0);
  const total = [...x.values()].reduce((n, v) => n + v, 0) + [...y.values()].reduce((n, v) => n + v, 0);
  return total ? (2 * inter) / total : 0;
}

function compareVersions(a, b) {
  const A = a.map((p) => p.text.trim()).filter(Boolean);
  const B = b.map((p) => p.text.trim()).filter(Boolean);
  if (A.length * B.length > 4_000_000) throw new Error('文档太长，无法逐段对比');
  const dp = Array.from({ length: A.length + 1 }, () => new Uint16Array(B.length + 1));
  for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out = [];
  let i = 0;
  let j = 0;
  while (i < A.length || j < B.length) {
    if (i < A.length && j < B.length && A[i] === B[j]) {
      out.push({ type: 'same' });
      i++;
      j++;
    } else if (i < A.length && (j >= B.length || dp[i + 1][j] >= dp[i][j + 1])) out.push({ type: 'removed', text: A[i++] });
    else out.push({ type: 'added', text: B[j++] });
  }
  // 同一段连续改动里，每个新增段配最相似的删除段（字对重合 ≥ 40%）合成「修改」；不相干的分别算删和增
  const merged = [];
  for (let k = 0; k < out.length; ) {
    let e = k;
    while (e < out.length && out[e].type !== 'same') e++;
    const block = out.slice(k, e);
    const removed = block.filter((d) => d.type === 'removed');
    const used = new Set();
    const pairOf = new Map();
    for (const a of block.filter((d) => d.type === 'added')) {
      let best = null;
      let bestSim = 0.4;
      for (const r of removed) {
        if (used.has(r)) continue;
        const sim = similarity(r.text, a.text);
        if (sim >= bestSim) {
          best = r;
          bestSim = sim;
        }
      }
      if (best) {
        used.add(best);
        pairOf.set(a, best);
      }
    }
    for (const d of block) {
      if (d.type === 'removed' && used.has(d)) continue;
      merged.push(pairOf.has(d) ? { type: 'changed', from: pairOf.get(d).text, text: d.text } : d);
    }
    k = e + 1;
  }
  return merged;
}

module.exports = {
  preAnalyzePrompt,
  normalizePreAnalysis,
  guessType,
  extractPrompt,
  normalizeClauses,
  reviewPrompt,
  normalizeReview,
  guardStance,
  adverseSentences,
  orderInserts,
  leadingArticle,
  isAttachmentHeading,
  RISK_INDEX_VERSION,
  checkLegalBasis,
  articleNumber,
  summarize,
  rebuttalPrompt,
  compareVersions,
  STANCE_LABEL,
};
