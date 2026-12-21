/**
 * 质量会议（URS-F-34，功能设计参考「泰途会议智能管理」的闭环：会议 → 纪要 → 任务 → 跟进 → 归档）。
 *
 * 状态：待上传记录 → 待指认发言人 → 待发言确认 → 待生成纪要 → 待主持人终审 → 已定稿（行动项已派发）→ 已闭环归档
 * - 记录：录音转写（App 语音服务 / 本机模型）或文字稿；「姓名：内容」格式自动识别发言人，认不出的交主持人指认
 * - 发言确认：参会人逐人确认自己的发言（可改错，改动留痕）；主持人可代为确认，须写理由
 * - 纪要：模型只据记录写，每条结论 / 行动项要给记录原文（程序核对）；负责人只能是参会人
 * - 终审：主持人签署（姓名 + 口令）定稿，同时生成「会议纪要」受控记录并批准；行动项派发
 * - 跟进：负责人接收 / 提异议（主持人裁决：维持 / 调整 / 取消）/ 更新进度；纠正与预防措施完成后须做有效性确认
 * - 归档：行动项全部关闭后归档，出闭环报告
 * 全部动作写审计。
 */
const { readJson, writeJsonAtomic, newId, sha256 } = require('./core.cjs');
const { locate } = require('./docText.cjs');
const { buildControlledDocx } = require('./gxpDocx.cjs');

const TYPES = ['偏差调查会', '变更评审会', '产品质量回顾会', '管理评审会', '自检首次 / 末次会议', '供应商审计会', '验证方案审批会', '质量例会', '其他'];
const STATUS = {
  pending_upload: '待上传记录',
  pending_assign: '待指认发言人',
  pending_confirm: '待发言确认',
  pending_minutes: '待生成纪要',
  pending_review: '待主持人终审',
  finalized: '已定稿 · 跟进中',
  closed: '已闭环归档',
};
const STEPS = [
  ['上传记录', ['pending_upload']],
  ['指认发言人', ['pending_assign']],
  ['发言确认', ['pending_confirm']],
  ['生成纪要', ['pending_minutes']],
  ['主持人终审', ['pending_review']],
  ['行动项跟进', ['finalized']],
  ['闭环归档', ['closed']],
];
const TASK_TYPES = ['纠正措施', '预防措施', '跟进事项'];
const TASK_STATUS = ['待接收', '进行中', '异议处理中', '待有效性确认', '已完成', '已取消'];
const DONE = new Set(['已完成', '已取消']);
const today = () => new Date().toISOString().slice(0, 10);

/** 文字稿 → 发言段：「[时间] 姓名：内容」或「姓名: 内容」识别发言人；否则按两句一段，发言人留空待指认 */
function parseTranscript(text, attendees) {
  const names = new Set(attendees.map((a) => a.name));
  const lines = String(text || '').replace(/\r/g, '').split('\n').map((l) => l.trim()).filter(Boolean);
  const segs = [];
  const re = /^(?:\[?\d{1,2}:\d{2}(?::\d{2})?\]?\s*)?([一-龥A-Za-z·]{1,8}(?:\s?\d{1,2})?)\s*[:：]\s*(.+)$/;
  let named = 0;
  for (const l of lines) {
    const m = re.exec(l);
    if (m && (names.has(m[1]) || names.size === 0)) {
      segs.push({ speaker: m[1], text: m[2].trim() });
      named++;
    } else if (m && !names.has(m[1]) && /(主持|记录|发言人|说话人|Speaker|SPK)/i.test(m[1])) {
      segs.push({ speaker: '', label: m[1], text: m[2].trim() });
    } else if (segs.length && named && !m) {
      segs[segs.length - 1].text += l; // 同一人续行
    } else {
      // 无发言人标记：按句子两句一段
      const sents = l.split(/(?<=[。！？!?；;])/).map((x) => x.trim()).filter(Boolean);
      for (let i = 0; i < sents.length; i += 2) segs.push({ speaker: '', text: sents.slice(i, i + 2).join('') });
    }
  }
  return segs.map((s, i) => ({ id: `s${i + 1}`, ...s, origText: s.text }));
}

function minutesPrompt(m) {
  return `你是制药企业质量会议的记录员。根据【会议记录】整理${m.type}的会议纪要。只依据记录内容，不补充记录里没有的结论、数据、人名和日期。

会议：${m.title}（${m.type}，${m.date}）　主持：${m.host}
参会人：${m.attendees.map((a) => `${a.name}${a.dept ? `（${a.dept}）` : ''}`).join('、')}
${m.agenda ? `议程：${m.agenda}\n` : ''}${m.linkedNo ? `关联：${m.linkedNo}\n` : ''}
【会议记录】（每段前是段号与发言人）
${m.segments.map((s) => `${s.id}｜${s.speaker || '未知'}：${s.text}`).join('\n').slice(0, 40000)}

要求：
1. speakers：逐人总结每位发言人在会上的发言要点（提出的事实与数据、判断、意见、承诺），每人 1–6 条，每条一句话，数字与日期照抄记录；没有发言的人不列。
2. items：按议题整理，每个议题写讨论要点与结论；quote 从记录中逐字摘抄支持结论的原文（8–60 字）。
3. actions：会上明确的行动项；owner 必须是参会人之一，没有明确负责人写空；due 只写记录里出现的期限（YYYY-MM-DD），没有写空；type 为「纠正措施 / 预防措施 / 跟进事项」；quote 为记录原文。
4. risks：会上提出但未决的问题。
只输出 JSON：{"summary": "会议概要", "speakers": [{"name": "发言人", "points": ["要点"]}], "items": [{"topic": "", "discussion": "", "conclusion": "", "quote": ""}], "actions": [{"task": "", "owner": "", "due": "", "type": "", "quote": ""}], "risks": [""]}`;
}

module.exports = function registerMeeting(env) {
  const { h, P, log, records, llmJson, settings } = env;
  const ixPath = () => P('meetings/index.json');
  const file = (id) => P(`meetings/${String(id).replace(/[^\w-]/g, '')}.json`);
  const index = () => readJson(ixPath(), { items: [] }).items;
  const summaryOf = (m) => ({ id: m.id, title: m.title, type: m.type, date: m.date, host: m.host, status: m.status, statusLabel: STATUS[m.status], attendees: m.attendees.length, tasks: (m.tasks || []).length, openTasks: (m.tasks || []).filter((t) => !DONE.has(t.status)).length, overdue: (m.tasks || []).filter((t) => !DONE.has(t.status) && t.due && t.due < today()).length, updatedAt: m.updatedAt, linkedNo: m.linkedNo || '' });
  const get = (id) => {
    const m = readJson(file(id), null);
    if (!m) throw new Error('找不到这场会议');
    return m;
  };
  const save = (m, action, extra = {}) => {
    m.updatedAt = Date.now();
    writeJsonAtomic(file(m.id), m);
    const items = index().filter((x) => x.id !== m.id);
    items.unshift(summaryOf(m));
    writeJsonAtomic(ixPath(), { items });
    if (action) log(`meeting.${action}`, { type: 'meeting', id: m.id, title: m.title }, extra);
    return view(m);
  };
  const stepIndex = (st) => Math.max(0, STEPS.findIndex(([, ss]) => ss.includes(st)));
  const view = (m) => ({ ...m, statusLabel: STATUS[m.status], steps: STEPS.map(([label]) => label), step: stepIndex(m.status), speakers: [...new Set((m.segments || []).map((s) => s.speaker).filter(Boolean))], today: today() });
  const mustStatus = (m, list, what) => {
    if (!list.includes(m.status)) throw new Error(`会议当前是「${STATUS[m.status]}」，不能${what}`);
  };
  const isHost = (m) => env.who() === m.host || env.operator().role === 'admin';

  /** 发言段都有发言人、且每位发言人都确认了 → 推进状态 */
  function settle(m) {
    if (['pending_assign', 'pending_confirm'].includes(m.status)) {
      if ((m.segments || []).some((s) => !s.speaker)) m.status = 'pending_assign';
      else {
        const speakers = [...new Set(m.segments.map((s) => s.speaker))];
        m.status = speakers.every((sp) => m.confirmations?.[sp]) ? 'pending_minutes' : 'pending_confirm';
      }
    }
  }

  h('meeting.meta', () => ({ types: TYPES, steps: STEPS.map(([l]) => l), status: STATUS, taskTypes: TASK_TYPES, taskStatus: TASK_STATUS }));
  h('meeting.list', () => index());
  h('meeting.get', (p) => view(get(p?.id)));

  h('meeting.create', (p) => {
    const title = String(p?.title || '').trim();
    if (!title) throw new Error('请填写会议主题');
    const attendees = (Array.isArray(p.attendees) ? p.attendees : String(p.attendees || '').split(/\n|[,，、]/))
      .map((x) => (typeof x === 'string' ? x.trim() : x))
      .filter(Boolean)
      .map((x) => {
        if (typeof x === 'object') return { name: String(x.name || '').trim(), dept: String(x.dept || '').trim() };
        const [name, dept] = x.split(/[\/／\s]+/);
        return { name: name.trim(), dept: (dept || '').trim() };
      })
      .filter((a) => a.name);
    const host = String(p.host || env.who()).trim();
    if (!attendees.some((a) => a.name === host)) attendees.unshift({ name: host, dept: env.operator().dept || '' });
    if (attendees.length < 2) throw new Error('参会人至少 2 位（含主持人）');
    const m = { id: newId('mt'), title: title.slice(0, 80), type: TYPES.includes(p.type) ? p.type : '其他', date: String(p.date || today()).slice(0, 10), host, attendees: attendees.slice(0, 40), agenda: String(p.agenda || '').slice(0, 1000), linkedNo: String(p.linkedNo || '').slice(0, 60), status: 'pending_upload', segments: [], confirmations: {}, minutes: null, tasks: [], createdBy: env.who(), createdAt: Date.now() };
    return save(m, 'create', { after: { type: m.type, attendees: attendees.map((a) => a.name), host } });
  });

  /** 记录：文字稿（或录音转写结果） */
  h('meeting.setTranscript', (p) => {
    const m = get(p?.id);
    mustStatus(m, ['pending_upload', 'pending_assign', 'pending_confirm'], '更换会议记录');
    const text = String(p.text || '').trim();
    if (text.length < 10) throw new Error('会议记录太短');
    m.segments = parseTranscript(text, m.attendees);
    m.transcript = { engine: String(p.engine || '文字稿'), audioName: p.audioName || '', sha256: p.sha256 || sha256(text), chars: text.length, at: Date.now() };
    m.confirmations = {};
    m.status = 'pending_assign';
    settle(m);
    return save(m, 'transcript', { detail: { segments: m.segments.length, unassigned: m.segments.filter((s) => !s.speaker).length, engine: m.transcript.engine } });
  });

  /** 主持人指认发言人（可批量） */
  h('meeting.assign', (p) => {
    const m = get(p?.id);
    mustStatus(m, ['pending_assign', 'pending_confirm'], '指认发言人');
    if (!isHost(m)) throw new Error('只有主持人（或管理员）可以指认发言人');
    const sp = String(p.speaker || '');
    if (!m.attendees.some((a) => a.name === sp)) throw new Error('发言人必须是参会人');
    const ids = new Set(Array.isArray(p.segIds) ? p.segIds : [p.segId]);
    let n = 0;
    for (const s of m.segments) if (ids.has(s.id)) { s.speaker = sp; n++; }
    // 改了发言人的，这人的确认作废
    delete m.confirmations[sp];
    settle(m);
    return save(m, 'assign', { detail: { speaker: sp, segments: n } });
  });

  /** 发言确认：本人确认（可修改自己的发言，改动留痕）；主持人代为确认须写理由 */
  h('meeting.confirm', (p) => {
    const m = get(p?.id);
    mustStatus(m, ['pending_confirm'], '确认发言');
    const sp = String(p.speaker || '');
    if (!m.segments.some((s) => s.speaker === sp)) throw new Error('这位参会人没有发言段');
    const self = env.who() === sp;
    if (!self && !isHost(m)) throw new Error('只能确认自己的发言；主持人可代为确认');
    if (!self && !String(p.note || '').trim()) throw new Error('代为确认须写明理由（如：本人已口头确认 / 超时未确认）');
    const edits = [];
    for (const e of Array.isArray(p.edits) ? p.edits : []) {
      const s = m.segments.find((x) => x.id === e.segId && x.speaker === sp);
      const text = String(e.text || '').trim();
      if (s && text && text !== s.text) {
        edits.push({ segId: s.id, before: s.text, after: text });
        s.text = text;
        s.editedBy = env.who();
      }
    }
    m.confirmations[sp] = { by: env.who(), self, at: Date.now(), note: String(p.note || '').slice(0, 200), edits: edits.length };
    settle(m);
    return save(m, 'confirm', { detail: { speaker: sp, self, edits }, reason: p.note || null });
  });

  /**
   * AI 整理纪要：概要、逐人发言要点、议题与结论、行动项、未决事项。
   * 结论 / 行动项的原文由程序核对；负责人只能是参会人；发言要点只收真实发言人，附其发言段号。
   */
  async function buildMinutes(m) {
    const paras = m.segments.map((s, i) => ({ i, page: null, text: s.text, segId: s.id }));
    const r = await llmJson(minutesPrompt(m));
    const loc = (q) => {
      const l = q ? locate(paras, q) : null;
      return l && !l.approx ? m.segments[l.para].id : null;
    };
    const names = new Set(m.attendees.map((a) => a.name));
    const items = (Array.isArray(r.data?.items) ? r.data.items : []).map((x, k) => ({ id: `i${k + 1}`, topic: String(x.topic || '').slice(0, 100), discussion: String(x.discussion || '').slice(0, 800), conclusion: String(x.conclusion || '').slice(0, 600), quote: String(x.quote || '').slice(0, 200), segId: loc(x.quote) }));
    const actions = (Array.isArray(r.data?.actions) ? r.data.actions : []).map((x, k) => {
      const owner = names.has(String(x.owner || '').trim()) ? String(x.owner).trim() : '';
      return { id: `a${k + 1}`, task: String(x.task || '').slice(0, 300), owner, dept: m.attendees.find((a) => a.name === owner)?.dept || '', due: /^\d{4}-\d{2}-\d{2}$/.test(String(x.due || '')) ? x.due : '', type: TASK_TYPES.includes(x.type) ? x.type : '跟进事项', quote: String(x.quote || '').slice(0, 200), segId: loc(x.quote), ownerGuessed: !!x.owner && !owner };
    }).filter((a) => a.task);
    const minutes = { summary: String(r.data?.summary || '').slice(0, 2000), items, actions, risks: (Array.isArray(r.data?.risks) ? r.data.risks : []).map(String).filter(Boolean).slice(0, 20), model: r.model, masked: r.masked, promptSha256: r.promptSha256, at: Date.now(), unverified: items.filter((x) => !x.segId).length + actions.filter((x) => !x.segId).length };
    const segOf = new Map();
    for (const sg of m.segments) if (sg.speaker) segOf.set(sg.speaker, [...(segOf.get(sg.speaker) || []), sg.id]);
    const got = new Map((Array.isArray(r.data?.speakers) ? r.data.speakers : []).map((x) => [String(x?.name || '').trim(), (Array.isArray(x?.points) ? x.points : []).map((y) => String(y || '').trim()).filter(Boolean).slice(0, 8).map((y) => y.slice(0, 300))]));
    // 每位发言人都列出（顺序按首次发言）；模型漏掉的人标出，交人工补
    minutes.speakers = [...segOf.keys()].map((name) => ({ name, dept: m.attendees.find((a) => a.name === name)?.dept || '', points: got.get(name) || [], segIds: segOf.get(name), missing: !(got.get(name) || []).length }));
    return minutes;
  }

  h('meeting.generate', async (p) => {
    const m = get(p?.id);
    mustStatus(m, ['pending_minutes', 'pending_review'], '生成纪要');
    m.minutes = await buildMinutes(m);
    m.status = 'pending_review';
    return save(m, 'generate', { detail: { items: m.minutes.items.length, actions: m.minutes.actions.length, speakers: m.minutes.speakers.length, unverified: m.minutes.unverified, model: m.minutes.model } });
  });

  /** 主持人终审前修改纪要（议题 / 行动项） */
  h('meeting.editMinutes', (p) => {
    const m = get(p?.id);
    mustStatus(m, ['pending_review'], '修改纪要');
    if (!isHost(m)) throw new Error('只有主持人可以修改纪要');
    const mi = m.minutes;
    if (typeof p.summary === 'string') mi.summary = p.summary.slice(0, 2000);
    if (p.item) {
      const it = mi.items.find((x) => x.id === p.item.id);
      if (p.item.remove) mi.items = mi.items.filter((x) => x.id !== p.item.id);
      else if (it) for (const k of ['topic', 'discussion', 'conclusion']) if (typeof p.item[k] === 'string') { it[k] = p.item[k].slice(0, 800); it.edited = true; }
    }
    if (p.action) {
      const a = p.action;
      if (a.remove) mi.actions = mi.actions.filter((x) => x.id !== a.id);
      else {
        let x = mi.actions.find((y) => y.id === a.id);
        if (!x) mi.actions.push((x = { id: `a${Date.now().toString(36)}`, task: '', owner: '', dept: '', due: '', type: '跟进事项', quote: '', segId: null, added: true }));
        if (typeof a.task === 'string') x.task = a.task.slice(0, 300);
        if (typeof a.owner === 'string') {
          if (a.owner && !m.attendees.some((y) => y.name === a.owner)) throw new Error('负责人必须是参会人');
          x.owner = a.owner;
          x.dept = m.attendees.find((y) => y.name === a.owner)?.dept || '';
        }
        if (typeof a.due === 'string') x.due = a.due.slice(0, 10);
        if (TASK_TYPES.includes(a.type)) x.type = a.type;
        x.edited = true;
      }
    }
    return save(m, 'editMinutes', { detail: { item: p.item?.id || null, action: p.action?.id || null } });
  });

  /** 终审定稿：主持人签署 → 生成并批准「会议纪要」受控记录 → 行动项派发 */
  h('meeting.finalize', async (p) => {
    const m = get(p?.id);
    mustStatus(m, ['pending_review'], '定稿');
    if (!isHost(m)) throw new Error('只有主持人可以终审定稿');
    const mi = m.minutes;
    const bad = mi.actions.filter((a) => !a.owner || !a.due);
    if (bad.length) throw new Error(`还有 ${bad.length} 个行动项没有负责人或期限`);
    const rec = records.create({
      kind: 'minutes',
      title: `会议纪要：${m.title}`,
      content: { meetingId: m.id, meetingTitle: m.title, attendees: m.attendees.map((a) => `${a.name}${a.dept ? `（${a.dept}）` : ''}`).join('、'), date: m.date, summary: mi.summary, speakers: (mi.speakers || []).map((x) => ({ name: x.name, dept: x.dept, points: x.points, segIds: x.segIds })), items: mi.items.map((x) => ({ topic: x.topic, discussion: x.discussion, conclusion: x.conclusion, quote: x.quote, verified: !!x.segId })), actions: mi.actions.map((x) => ({ task: x.task, owner: x.owner, due: x.due, quote: x.quote, verified: !!x.segId })), transcript: m.segments.map((s) => `${s.speaker}：${s.text}`).join('\n'), engine: m.transcript?.engine || '文字稿', type: m.type, host: m.host, confirmations: m.confirmations },
      inputs: [{ name: m.transcript?.audioName || '会议记录', sha256: m.transcript?.sha256 || '' }],
      trace: { model: mi.model, promptSha256: mi.promptSha256, masked: mi.masked, meetingId: m.id },
    });
    records.submit(rec.id);
    try {
      records.approve(rec.id, { name: p.sig?.name, pin: p.sig?.pin, meaning: '主持人终审', reason: p.sig?.reason || '会议纪要定稿' });
    } catch (e) {
      // 签署失败：纪要记录退回草稿，会议保持待终审
      records.reject(rec.id, `签署未通过：${e.message}`);
      throw e;
    }
    m.minutesRecordId = rec.id;
    m.tasks = mi.actions.map((a) => ({ id: newId('tk'), fromAction: a.id, task: a.task, owner: a.owner, dept: a.dept, due: a.due, type: a.type, quote: a.quote, status: '待接收', progress: [], objection: null, effectiveness: null, createdAt: Date.now() }));
    m.finalizedAt = Date.now();
    m.status = m.tasks.length ? 'finalized' : 'closed';
    return save(m, 'finalize', { detail: { minutesRecordId: rec.id, tasks: m.tasks.length } });
  });

  // ── 行动项跟进 ──
  const task = (m, id) => {
    const t = (m.tasks || []).find((x) => x.id === id);
    if (!t) throw new Error('找不到这个行动项');
    return t;
  };
  const isOwner = (t) => env.who() === t.owner;
  h('meeting.task', (p) => {
    const m = get(p?.id);
    mustStatus(m, ['finalized'], '处理行动项');
    const t = task(m, p.taskId);
    const op = String(p.op || '');
    const note = String(p.note || '').trim().slice(0, 500);
    const proxy = !isOwner(t);
    if (proxy && !isHost(m)) throw new Error('只有负责人本人或主持人可以操作');
    const before = t.status;
    const stamp = { by: env.who(), at: Date.now(), proxy };
    if (op === 'accept') {
      if (t.status !== '待接收') throw new Error('只有待接收的行动项可以接收');
      t.status = '进行中';
      t.acceptedAt = Date.now();
    } else if (op === 'progress') {
      if (!['进行中'].includes(t.status)) throw new Error('只有进行中的行动项可以更新进度');
      const pct = Math.min(100, Math.max(0, Math.round(Number(p.pct) || 0)));
      if (!note) throw new Error('请写进度说明');
      t.progress.push({ ...stamp, pct, note });
    } else if (op === 'object') {
      if (!['待接收', '进行中'].includes(t.status)) throw new Error('当前状态不能提异议');
      if (!note) throw new Error('请写明异议理由');
      t.objection = { target: ['内容', '期限', '负责人'].includes(p.target) ? p.target : '内容', reason: note, ...stamp, prevStatus: t.status, ruling: null };
      t.status = '异议处理中';
    } else if (op === 'rule') {
      if (t.status !== '异议处理中') throw new Error('没有待裁决的异议');
      if (!isHost(m)) throw new Error('只有主持人可以裁决');
      const d = ['维持', '调整', '取消'].includes(p.decision) ? p.decision : null;
      if (!d || !note) throw new Error('请选择裁决结果并写明理由');
      if (d === '调整') {
        if (p.due) t.due = String(p.due).slice(0, 10);
        if (p.owner) {
          if (!m.attendees.some((a) => a.name === p.owner)) throw new Error('负责人必须是参会人');
          t.owner = p.owner;
          t.dept = m.attendees.find((a) => a.name === p.owner)?.dept || '';
        }
        if (typeof p.task === 'string' && p.task.trim()) t.task = p.task.trim().slice(0, 300);
      }
      t.objection.ruling = { decision: d, note, by: env.who(), at: Date.now() };
      t.status = d === '取消' ? '已取消' : t.objection.prevStatus === '待接收' ? '待接收' : '进行中';
    } else if (op === 'complete') {
      if (t.status !== '进行中') throw new Error('只有进行中的行动项可以完成');
      if (!note) throw new Error('请写完成情况与证据（如：SOP 已修订，编号 / 版本）');
      t.completion = { ...stamp, note };
      // 纠正 / 预防措施须做有效性确认，跟进事项直接完成
      t.status = t.type === '跟进事项' ? '已完成' : '待有效性确认';
    } else if (op === 'verify') {
      if (t.status !== '待有效性确认') throw new Error('没有待确认有效性的行动项');
      if (!isHost(m)) throw new Error('有效性由主持人（或 QA）确认');
      if (!['有效', '无效'].includes(p.result) || !note) throw new Error('请选择有效 / 无效并写明依据');
      t.effectiveness = { result: p.result, note, by: env.who(), at: Date.now() };
      t.status = p.result === '有效' ? '已完成' : '进行中';
    } else throw new Error('未知操作');
    return save(m, `task.${op}`, { before: { status: before }, after: { status: t.status, task: t.task.slice(0, 40), owner: t.owner, due: t.due }, reason: note || null, detail: proxy ? { proxyFor: t.owner } : null });
  });

  /** 跟进汇总（程序生成）：逾期、7 天内到期、待裁决、待有效性确认 */
  function followup(list) {
    const d = today();
    const in7 = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    const rows = [];
    for (const m of list) for (const t of m.tasks || []) rows.push({ meetingId: m.id, meeting: m.title, ...t, overdue: !DONE.has(t.status) && t.due && t.due < d, dueSoon: !DONE.has(t.status) && t.due && t.due >= d && t.due <= in7, lastPct: t.progress.length ? t.progress[t.progress.length - 1].pct : 0 });
    return { today: d, rows, counts: { open: rows.filter((r) => !DONE.has(r.status)).length, overdue: rows.filter((r) => r.overdue).length, dueSoon: rows.filter((r) => r.dueSoon).length, objection: rows.filter((r) => r.status === '异议处理中').length, verify: rows.filter((r) => r.status === '待有效性确认').length, done: rows.filter((r) => r.status === '已完成').length } };
  }
  h('meeting.tasks', () => followup(index().map((x) => readJson(file(x.id), null)).filter(Boolean)));

  /** 待我处理：按当前操作人的身份（主持人 / 发言人 / 负责人）汇总 */
  h('meeting.todos', () => {
    const me = env.who();
    const admin = env.operator().role === 'admin';
    const out = [];
    for (const x of index()) {
      const m = readJson(file(x.id), null);
      if (!m) continue;
      const host = m.host === me || admin;
      const add = (type, text, extra = {}) => out.push({ meetingId: m.id, meeting: m.title, type, text, ...extra });
      if (m.status === 'pending_upload' && host) add('上传记录', '上传录音或会议记录');
      if (m.status === 'pending_assign' && host) add('指认发言人', `${m.segments.filter((s) => !s.speaker).length} 段发言未识别发言人`);
      if (m.status === 'pending_confirm') for (const sp of [...new Set(m.segments.map((s) => s.speaker))]) if (!m.confirmations[sp] && (sp === me || host)) add('发言确认', `${sp} 的发言待确认`, { speaker: sp });
      if (m.status === 'pending_minutes' && host) add('生成纪要', '发言已全部确认，可生成纪要');
      if (m.status === 'pending_review' && host) add('纪要终审', '纪要草稿待主持人终审定稿');
      for (const t of m.tasks || []) {
        if (DONE.has(t.status)) continue;
        const mine = t.owner === me;
        if (t.status === '待接收' && (mine || host)) add('接收行动项', `${t.owner}：${t.task}`, { taskId: t.id });
        if (t.status === '进行中' && t.due && t.due < today() && (mine || host)) add('逾期', `${t.owner}：${t.task}（${t.due} 到期）`, { taskId: t.id, bad: true });
        if (t.status === '异议处理中' && host) add('异议裁决', `${t.owner} 对「${t.task}」提出异议`, { taskId: t.id });
        if (t.status === '待有效性确认' && host) add('有效性确认', `${t.owner}：${t.task}`, { taskId: t.id });
      }
      if (m.status === 'finalized' && host && (m.tasks || []).every((t) => DONE.has(t.status))) add('归档', '行动项已全部关闭，可归档');
    }
    return out;
  });

  h('meeting.archive', (p) => {
    const m = get(p?.id);
    mustStatus(m, ['finalized'], '归档');
    if (!isHost(m)) throw new Error('只有主持人可以归档');
    const open = m.tasks.filter((t) => !DONE.has(t.status));
    if (open.length) throw new Error(`还有 ${open.length} 个行动项未关闭`);
    m.status = 'closed';
    m.closedAt = Date.now();
    return save(m, 'archive', { detail: { tasks: m.tasks.length } });
  });

  /**
   * 导出会议纪要 / 闭环报告。还没有纪要时先由 AI 整理：
   * - 待生成纪要：整理后保存（同点「生成纪要」，进入待主持人终审）；
   * - 发言尚未全部确认：只用于本次导出，文件里注明「基于未确认记录的 AI 草稿」，不改会议状态。
   */
  h('meeting.export', async (p) => {
    const m = get(p?.id);
    const st = settings();
    if (!(m.segments || []).length) throw new Error('还没有会议记录，请先上传录音或粘贴文字稿');
    let mi = m.minutes;
    let note = '';
    let generated = '';
    if (!mi) {
      mi = await buildMinutes(m);
      if (m.status === 'pending_minutes') {
        m.minutes = mi;
        m.status = 'pending_review';
        generated = 'saved';
        save(m, 'generate', { detail: { items: mi.items.length, actions: mi.actions.length, speakers: mi.speakers.length, unverified: mi.unverified, model: mi.model, via: 'export' } });
      } else {
        generated = 'draft';
        note = `注意：会议当前是「${STATUS[m.status]}」，发言尚未全部确认，以下纪要为基于未确认记录的 AI 草稿，以主持人终审定稿版本为准。`;
      }
    }
    const speakers = mi.speakers || [];
    const risks = mi.risks || [];
    const blocks = [
      { text: `${m.title} · 会议纪要`, style: 'title' },
      { table: [['会议类型', m.type], ['日期', m.date], ['主持人', m.host], ['参会人', m.attendees.map((a) => `${a.name}${a.dept ? `（${a.dept}）` : ''}`).join('、')], ['议程', m.agenda || '—'], ['关联', m.linkedNo || '—'], ['状态', STATUS[m.status]]], headRow: false },
      note ? { text: note, style: 'warn' } : null,
      { text: '一、会议概要', style: 'h1' },
      { text: mi.summary || '—', style: 'p' },
      { text: '二、各发言人发言要点', style: 'h1' },
      speakers.length
        ? { table: [['发言人', '发言要点', '依据（发言段）'], ...speakers.map((x) => [`${x.name}${x.dept ? `（${x.dept}）` : ''}`, x.points.length ? x.points.map((y, n) => `${n + 1}. ${y}`).join('\n') : '（模型未总结，请人工补充）', (x.segIds || []).join('、')])] }
        : { text: '（这份纪要生成于旧版本，没有逐人要点；重新生成纪要即可补上）', style: 'note' },
      { text: '三、议题、讨论与结论', style: 'h1' },
      { table: [['议题', '讨论要点', '结论', '原文核对'], ...(mi.items || []).map((x) => [x.topic, x.discussion || '—', x.conclusion, x.segId ? `已核对（${x.segId}）` : '未找到原文'])] },
      { text: '四、行动项', style: 'h1' },
      (m.tasks || []).length
        ? { table: [['行动项', '类型', '负责人', '期限', '状态', '进度 / 完成情况', '异议与裁决', '有效性'], ...(m.tasks || []).map((t) => [t.task, t.type, t.owner, t.due, t.status, t.completion ? t.completion.note : t.progress.length ? `${t.progress[t.progress.length - 1].pct}% ${t.progress[t.progress.length - 1].note}` : '—', t.objection ? `${t.objection.reason}${t.objection.ruling ? ` → ${t.objection.ruling.decision}：${t.objection.ruling.note}` : ''}` : '—', t.effectiveness ? `${t.effectiveness.result}：${t.effectiveness.note}` : '—'])] }
        : { table: [['行动项', '类型', '负责人', '期限', '原文核对'], ...(mi.actions || []).map((x) => [x.task, x.type, x.owner || '待定', x.due || '待定', x.segId ? `已核对（${x.segId}）` : x.added ? '人工新增' : '未找到原文'])] },
      risks.length ? { text: '五、未决事项', style: 'h1' } : null,
      ...risks.map((x, n) => ({ text: `${n + 1}. ${x}`, style: 'p' })),
      { text: `${risks.length ? '六' : '五'}、发言确认`, style: 'h1' },
      Object.keys(m.confirmations || {}).length
        ? { table: [['发言人', '确认人', '方式', '修改段数', '时间'], ...Object.entries(m.confirmations || {}).map(([sp, c]) => [sp, c.by, c.self ? '本人确认' : `代为确认：${c.note}`, String(c.edits || 0), new Date(c.at).toLocaleString('zh-CN')])] }
        : { text: '尚无人确认发言。', style: 'note' },
      { text: '附：会议记录', style: 'h1' },
      { table: [['段', '发言人', '内容'], ...m.segments.map((x) => [x.id, x.speaker || x.label || '未指认', x.text])] },
      { text: `纪要由 AI 依据会议记录整理（${mi.model || '模型'}），结论与行动项逐条核对记录原文；${['finalized', 'closed'].includes(m.status) ? '已经主持人终审定稿。' : '尚未经主持人终审定稿，不得作为正式纪要使用。'}`, style: 'note' },
    ].filter(Boolean);
    const name = (m.tasks || []).length ? '会议闭环报告' : '会议纪要';
    const out = buildControlledDocx({ header: { company: st.company || '', title: `${m.title} ${name}`, number: m.linkedNo || '', version: '01' }, draft: !['finalized', 'closed'].includes(m.status), ai: true, blocks, signatures: [{ role: '主持人', name: m.host, meaning: '终审定稿', date: m.finalizedAt ? new Date(m.finalizedAt).toISOString().slice(0, 10) : '' }], rules: st.bilingual });
    const res = await env.saveFile(`${m.title}-${name}.docx`.replace(/[\\/:*?"<>|]/g, '_'), out);
    if (!res.canceled) log('meeting.export', { type: 'meeting', id: m.id, title: m.title }, { detail: { generated: generated || null } });
    return { ...res, generated, meeting: generated === 'saved' ? view(m) : null };
  });
};

module.exports.parseTranscript = parseTranscript;
module.exports.STATUS = STATUS;
