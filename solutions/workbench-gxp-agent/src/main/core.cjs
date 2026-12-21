/**
 * 受控记录 + 审计追踪（URS-F-30、15.4）。
 *
 * 审计：只追加的 JSONL，每条带上一条的哈希（哈希链），head.json 记最后序号与哈希。中间任何一条被改、删、插都能被校验出来，
 *       只截掉末尾（不动 head.json）也能发现；但能同时改写这两个文件的人删掉末尾几条再把 head.json 改成新末行，本机校验发现不了
 *       ——这种情况要与 App 治理审计日志（每条同步写入）或已导出的审计 CSV 对照。界面文案按此如实说明，不宣称「任何删改都能发现」。
 * 记录状态机：draft（草稿）→ review（待审核）→ approved（已批准）；review 可退回 draft；draft 可作废 void；
 *            approved 只读，修改只能「升版」生成 version+1 的新草稿，新版批准后旧版变 superseded（已替代）。
 * 状态只能由人推进；AI 产生的内容一律以草稿进入。
 */
const { appendFileSync, readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, renameSync } = require('node:fs');
const { join, dirname } = require('node:path');
const { createHash, randomUUID, scryptSync, randomBytes, timingSafeEqual } = require('node:crypto');
const os = require('node:os');

const sha256 = (v) => createHash('sha256').update(Buffer.isBuffer(v) ? v : String(v)).digest('hex');
const stable = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x));
const contentHash = (v) => sha256(stable(v ?? null));
const newId = (p) => `${p}-${Date.now().toString(36)}-${randomUUID().slice(0, 6)}`;

function writeJsonAtomic(file, v) {
  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(v, null, 1));
  renameSync(tmp, file);
}
function readJson(file, fb) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return fb;
  }
}

let sysUser = '';
try {
  sysUser = os.userInfo().username;
} catch {
  sysUser = '';
}

// ───────────────────────── 审计 ─────────────────────────

function createAudit(dir) {
  const logFile = join(dir, 'log.jsonl');
  const headFile = join(dir, 'head.json');
  mkdirSync(dir, { recursive: true });

  const readAll = () => {
    if (!existsSync(logFile)) return [];
    return readFileSync(logFile, 'utf8')
      .split('\n')
      .filter(Boolean)
      .map((l, i) => {
        try {
          return JSON.parse(l);
        } catch {
          return { seq: i + 1, corrupt: true, raw: l.slice(0, 200) };
        }
      });
  };
  let head = readJson(headFile, { seq: 0, hash: 'GENESIS' });

  /** entry: { user, action, object:{type,id,title}, detail?, before?, after?, reason? } */
  function append(entry) {
    const e = {
      seq: head.seq + 1,
      at: new Date().toISOString(),
      user: String(entry.user || '未设置操作人').slice(0, 60),
      sysUser,
      action: String(entry.action || ''),
      object: entry.object || null,
      detail: entry.detail ?? null,
      before: entry.before ?? null,
      after: entry.after ?? null,
      reason: entry.reason ? String(entry.reason).slice(0, 500) : null,
      prev: head.hash,
    };
    e.hash = sha256(stable(e));
    appendFileSync(logFile, `${JSON.stringify(e)}\n`);
    head = { seq: e.seq, hash: e.hash };
    writeJsonAtomic(headFile, head);
    return e;
  }

  /** 完整性校验：逐条重算哈希、核对前后链接与 head */
  function verify() {
    const all = readAll();
    let prev = 'GENESIS';
    for (let i = 0; i < all.length; i++) {
      const e = all[i];
      if (e.corrupt) return { ok: false, count: all.length, brokenAt: i + 1, reason: '记录无法解析' };
      const { hash, ...rest } = e;
      if (e.seq !== i + 1) return { ok: false, count: all.length, brokenAt: i + 1, reason: '序号不连续（有记录被删除或插入）' };
      if (e.prev !== prev) return { ok: false, count: all.length, brokenAt: e.seq, reason: '与上一条的链接不符' };
      if (sha256(stable(rest)) !== hash) return { ok: false, count: all.length, brokenAt: e.seq, reason: '内容与哈希不符（记录被修改）' };
      prev = hash;
    }
    const h = readJson(headFile, { seq: 0, hash: 'GENESIS' });
    if (h.seq !== all.length || h.hash !== prev) return { ok: false, count: all.length, brokenAt: all.length, reason: '日志尾部与校验头不符（日志被截断或替换）' };
    return { ok: true, count: all.length, head: prev };
  }

  function list({ q = '', action = '', objectId = '', user = '', from = 0, to = 0, limit = 500 } = {}) {
    const s = String(q || '').toLowerCase();
    return readAll()
      .filter((e) => !action || e.action === action || e.action.startsWith(`${action}.`))
      .filter((e) => !objectId || e.object?.id === objectId)
      .filter((e) => !user || e.user === user)
      .filter((e) => (!from || Date.parse(e.at) >= from) && (!to || Date.parse(e.at) <= to))
      .filter((e) => !s || JSON.stringify(e).toLowerCase().includes(s))
      .reverse()
      .slice(0, Math.min(5000, limit));
  }

  return { append, verify, list, readAll };
}

// ───────────────────────── 操作人与签署口令 ─────────────────────────

function hashPin(pin) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(String(pin), salt, 32).toString('hex')}`;
}
function checkPin(pin, stored) {
  if (!stored) return true;
  const [salt, h] = String(stored).split(':');
  const a = Buffer.from(scryptSync(String(pin || ''), salt, 32).toString('hex'));
  const b = Buffer.from(h);
  return a.length === b.length && timingSafeEqual(a, b);
}

// ───────────────────────── 受控记录 ─────────────────────────

const STATUS_LABEL = { draft: '草稿', review: '待审核', approved: '已批准', superseded: '已替代', void: '已作废' };
const KIND_LABEL = {
  doc: '智能体文件',
  gap: '法规差距分析',
  proof: '包材校稿',
  param: '关键参数联动校对',
  anomaly: '异常审核',
  stats: '库房验证统计',
  factor: '异常因素分析',
  translate: '翻译',
  minutes: '会议纪要',
  doccheck: '文件信息核对',
  trend: '趋势分析',
};

/**
 * 这条记录的内容是否用到了模型（界面与导出标「AI 仅用于起草」）：生成时发过提示词、按模型重写过章节，
 * 或升版自 AI 起草的记录（r.ai）。纯程序计算 / 比对的记录（统计、校稿、核对）不算。
 */
function aiUsed(r) {
  if (!r) return false;
  if (r.ai === true) return true;
  const t = r.trace || {};
  return !!(t.model || t.promptSha256 || t.review?.promptSha256 || t.lastRegenerate || (Array.isArray(t.perDoc) && t.perDoc.some((x) => x && (x.model || x.promptSha256))));
}

/**
 * @param {string} dir   records 目录
 * @param {{ audit, operator: () => {name:string,pin?:string}, settings: () => object }} env
 */
function createRecords(dir, env) {
  mkdirSync(dir, { recursive: true });
  const file = (id) => join(dir, `${String(id).replace(/[^\w-]/g, '')}.json`);
  const who = () => env.operator().name || '未设置操作人';

  const get = (id) => {
    const r = readJson(file(id), null);
    if (!r) throw new Error('找不到这条记录');
    // 派生标记：旧版记录没有 ai 字段、草稿后来按模型重写过章节，都按生成追溯信息补出（不影响内容哈希）
    r.ai = aiUsed(r);
    return r;
  };
  const put = (r) => {
    r.updatedAt = Date.now();
    r.contentHash = contentHash(r.content);
    writeJsonAtomic(file(r.id), r);
    return r;
  };
  const log = (r, action, extra = {}) =>
    env.audit.append({ user: who(), action, object: { type: r.kind, id: r.id, title: `${r.title} V${r.version}` }, ...extra });

  function list({ kind = '', status = '' } = {}) {
    if (!existsSync(dir)) return [];
    return readdirSync(dir)
      .filter((f) => f.endsWith('.json'))
      .map((f) => readJson(join(dir, f), null))
      .filter(Boolean)
      .filter((r) => (!kind || r.kind === kind) && (!status || r.status === status))
      .filter((r) => !env.visible || env.visible(r.dept ? [r.dept] : []))
      .map((r) => ({ id: r.id, kind: r.kind, kindLabel: KIND_LABEL[r.kind] || r.kind, title: r.title, agentId: r.agentId || null, docNo: r.docNo || '', version: r.version, status: r.status, statusLabel: STATUS_LABEL[r.status], ai: aiUsed(r), createdBy: r.createdBy, createdAt: r.createdAt, updatedAt: r.updatedAt, pending: r.pending || 0 }))
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }

  /** AI 或程序生成的结果一律以草稿新建 */
  function create({ kind, title, agentId = null, docNo = '', content, inputs = [], trace = {}, prevId = null, version = 1, pending = 0 }) {
    const r = {
      id: newId(kind),
      kind,
      title: String(title || KIND_LABEL[kind] || '记录').slice(0, 120),
      agentId,
      docNo,
      version,
      status: 'draft',
      content,
      inputs,
      trace: { ...trace, generatedAt: new Date().toISOString() },
      pending,
      createdBy: who(),
      dept: env.operator().dept || '',
      createdAt: Date.now(),
      prevId,
      nextId: null,
      approvals: [],
      history: [{ at: Date.now(), by: who(), action: 'create', to: 'draft' }],
    };
    r.ai = trace.ai === true || aiUsed(r);
    put(r);
    log(r, 'record.create', { after: { status: 'draft', contentHash: r.contentHash }, detail: { kind, agentId, inputs: inputs.map((x) => ({ name: x.name, sha256: x.sha256 })), model: trace.model || null, promptSha256: trace.promptSha256 || null } });
    return r;
  }

  const mustDraft = (r) => {
    if (r.status === 'approved' || r.status === 'superseded') throw new Error('已批准的记录只读；需要修改请「升版」生成新版本');
    if (r.status === 'review') throw new Error('记录在审核中，请先退回再修改');
    if (r.status === 'void') throw new Error('记录已作废');
  };

  /** 人工修改内容（草稿态），记录前后哈希 */
  function update(id, mutate, { action = 'record.edit', reason = null, detail = null } = {}) {
    const r = get(id);
    mustDraft(r);
    const before = r.contentHash;
    mutate(r);
    put(r);
    if (before !== r.contentHash || detail) log(r, action, { before: { contentHash: before }, after: { contentHash: r.contentHash }, reason, detail });
    return r;
  }

  function transition(r, to, action, extra = {}) {
    const from = r.status;
    r.status = to;
    r.history.push({ at: Date.now(), by: who(), action, from, to, note: extra.reason || null });
    put(r);
    log(r, `record.${action}`, { before: { status: from }, after: { status: to, contentHash: r.contentHash }, reason: extra.reason || null, detail: extra.detail || null });
    return r;
  }

  function submit(id) {
    const r = get(id);
    if (r.status !== 'draft') throw new Error('只有草稿可以提交审核');
    if (r.pending > 0) throw new Error(`还有 ${r.pending} 项需人工确认，确认完才能提交审核`);
    const op = env.operator();
    if (env.settings().requireDifferentApprover && !op.name) throw new Error('按设置（批准人不能与提交人相同），提交前须先在「平台与设置」填写操作人姓名');
    r.submittedBy = who();
    // 提交人的签署人档案 id（登记了签署口令才有）：双人复核按档案 id 与姓名同时比对，改名换不掉
    r.submittedById = op.signerId || '';
    return transition(r, 'review', 'submit', { detail: r.submittedById ? { signerId: r.submittedById } : null });
  }

  /**
   * 签署：再次输入姓名（须与当前操作人一致）+ 该操作人的签署口令，含义与理由；签署身份 = 签署人档案 id。
   * 本机一个签署口令都没登记时只核对姓名（与旧版一致）；有人登记了，没登记的操作人不能签（改个名绕不过口令）。
   */
  function sign(r, sig, meaning) {
    const op = env.operator();
    if (!op.name) throw new Error('请先在「平台与设置」填写操作人姓名');
    if (String(sig?.name || '').trim() !== op.name) throw new Error('签署姓名与当前操作人不一致');
    if (!op.pinHash && (env.settings().signers || []).length) throw new Error(`本机已启用签署口令：「${op.name}」还没有登记签署口令，请先在「平台与设置」登记后再签署`);
    if (!checkPin(sig?.pin, op.pinHash)) throw new Error('签署口令不正确');
    return { name: op.name, signerId: op.signerId || '', dept: op.dept || '', meaning, at: new Date().toISOString(), reason: String(sig?.reason || '').slice(0, 300) };
  }

  /** 双人复核：批准人与提交人按签署人档案 id 或姓名任一相同即视为同一人 */
  function sameAsSubmitter(r) {
    const op = env.operator();
    if (r.submittedBy && r.submittedBy === op.name) return true;
    return !!(r.submittedById && op.signerId && r.submittedById === op.signerId);
  }

  function approve(id, sig) {
    const r = get(id);
    if (r.status !== 'review') throw new Error('只有待审核的记录可以批准');
    if (env.settings().requireDifferentApprover && sameAsSubmitter(r)) throw new Error('按设置，批准人不能与提交人相同');
    const s = sign(r, sig, sig?.meaning || '批准');
    r.approvals.push(s);
    transition(r, 'approved', 'approve', { reason: s.reason, detail: { signature: { name: s.name, signerId: s.signerId || null, meaning: s.meaning, at: s.at } } });
    if (r.prevId) {
      try {
        const prev = get(r.prevId);
        if (prev.status === 'approved') transition(prev, 'superseded', 'supersede', { reason: `被 V${r.version} 替代` });
      } catch {
        /* 上一版不在了 */
      }
    }
    return r;
  }

  function reject(id, reason) {
    const r = get(id);
    if (r.status !== 'review') throw new Error('只有待审核的记录可以退回');
    if (!String(reason || '').trim()) throw new Error('退回必须写明理由');
    return transition(r, 'draft', 'reject', { reason });
  }

  function voidRecord(id, reason) {
    const r = get(id);
    if (r.status !== 'draft') throw new Error('只有草稿可以作废');
    if (!String(reason || '').trim()) throw new Error('作废必须写明理由');
    return transition(r, 'void', 'void', { reason });
  }

  /** 升版：已批准 → 新草稿 version+1，内容以上一版为基线；旧版保留，新版批准后才被替代 */
  function revise(id, reason) {
    const r = get(id);
    if (r.status !== 'approved') throw new Error('只有已批准的记录可以升版');
    if (r.nextId) {
      const n = readJson(file(r.nextId), null);
      if (n && n.status !== 'void') throw new Error('这条记录已有升版中的新版本');
    }
    const next = create({ kind: r.kind, title: r.title, agentId: r.agentId, docNo: r.docNo, content: JSON.parse(JSON.stringify(r.content)), inputs: r.inputs, trace: { revisedFrom: { id: r.id, version: r.version, contentHash: r.contentHash }, reason: reason || '', ai: aiUsed(r) }, prevId: r.id, version: r.version + 1 });
    next.content.baseline = { id: r.id, version: r.version };
    put(next);
    r.nextId = next.id;
    put(r);
    log(r, 'record.revise', { detail: { nextId: next.id, nextVersion: next.version }, reason });
    return next;
  }

  return { list, get, create, update, submit, approve, reject, void: voidRecord, revise, put, log, STATUS_LABEL, KIND_LABEL };
}

module.exports = { aiUsed, createAudit, createRecords, sha256, stable, contentHash, newId, hashPin, checkPin, writeJsonAtomic, readJson, STATUS_LABEL, KIND_LABEL };
