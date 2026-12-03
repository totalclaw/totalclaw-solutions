function ul(n, p) {
  for (var l = 0; l < p.length; l++) {
    const m = p[l];
    if (typeof m != "string" && !Array.isArray(m)) {
      for (const E in m)
        if (E !== "default" && !(E in n)) {
          const r = Object.getOwnPropertyDescriptor(m, E);
          r && Object.defineProperty(n, E, r.get ? r : {
            enumerable: !0,
            get: () => m[E]
          });
        }
    }
  }
  return Object.freeze(Object.defineProperty(n, Symbol.toStringTag, { value: "Module" }));
}
const e = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue"];
if (!e) throw new Error("宿主模块未就绪：npm:vue");
e.default;
const ct = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue-router"];
if (!ct) throw new Error("宿主模块未就绪：npm:vue-router");
ct.default;
const t = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/i18n.ts"];
if (!t) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/i18n.ts");
t.default;
const Ve = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/stores/notification.ts"];
if (!Ve) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/stores/notification.ts");
Ve.default;
const Gt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/PageBackButton.vue"];
if (!Gt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/PageBackButton.vue");
const pl = Gt.default, ht = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/ipcPlain.ts"];
if (!ht) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/ipcPlain.ts");
ht.default;
const ae = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts"];
if (!ae) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts");
ae.default;
async function ee(n, p) {
  const l = window.electronAPI?.workbenches?.meetingMgmt;
  if (!l?.invoke) throw new Error(t.t("泰途会议智能管理接口不可用，请重启应用"));
  return l.invoke(n, ht.toPlain(p ?? {}));
}
function Pe(n) {
  const p = window.electronAPI?.workbenches?.meetingMgmt;
  return p?.onEvent ? p.onEvent(n) : () => {
  };
}
const je = {
  contacts: "https://work.weixin.qq.com/wework_admin/frame#contacts",
  apps: "https://work.weixin.qq.com/wework_admin/frame#apps",
  profile: "https://work.weixin.qq.com/wework_admin/frame#profile",
  webhookDoc: "https://developer.work.weixin.qq.com/document/path/91770"
};
function De(n) {
  if (!n) return;
  const p = window.electronAPI;
  typeof p?.openExternal == "function" ? p.openExternal(n) : typeof p?.shell?.openExternal == "function" ? p.shell.openExternal(n) : window.open(n, "_blank", "noopener");
}
const pe = e.ref(null), Tt = e.ref(!1);
async function he() {
  const n = await ee("boot");
  return pe.value = n, n;
}
const dt = e.ref(""), Ie = e.ref({ tab: "home", seq: 0 });
function tt(n) {
  Ie.value = { tab: n, seq: Ie.value.seq + 1 };
}
const It = e.ref("");
function Be(n) {
  const p = n.kind === "task" ? "tasks" : n.kind === "meeting" || n.kind === "meeting_plan" ? "meetings" : "projects";
  Ie.value = { tab: p, link: n, seq: Ie.value.seq + 1 };
}
function vl(n) {
  const p = Array.isArray(n) ? n[0] : n;
  if (typeof p != "string") return null;
  const l = /^(meeting|meeting_plan|task|project|project_summary|report):([A-Za-z0-9_-]{1,80})$/.exec(p.trim());
  return l ? { kind: l[1], id: l[2] } : null;
}
const lt = {
  pending_upload: t.t("待上传"),
  processing: t.t("处理中"),
  failed: t.t("处理失败"),
  pending_assign: t.t("待指认"),
  pending_confirm: t.t("待确认"),
  pending_review: t.t("待终审"),
  finalized: t.t("已定稿"),
  ended: t.t("已结束"),
  pending_owner: t.t("待指定负责人"),
  plan_confirm: t.t("方案待确认"),
  dispatched: t.t("已派发")
}, Yt = [
  { key: "upload", label: t.t("上传"), statuses: ["pending_upload"] },
  { key: "process", label: t.t("处理"), statuses: ["processing", "failed", "pending_assign"] },
  { key: "confirm", label: t.t("发言确认"), statuses: ["pending_confirm"] },
  { key: "review", label: t.t("终审"), statuses: ["pending_review"] },
  { key: "final", label: t.t("定稿"), statuses: ["finalized", "ended"] },
  { key: "plan", label: t.t("方案"), statuses: ["pending_owner", "plan_confirm"] },
  { key: "dispatched", label: t.t("已派发"), statuses: ["dispatched"] }
];
function kl(n) {
  const p = Yt.findIndex((l) => l.statuses.includes(n));
  return p < 0 ? 0 : p;
}
const Et = {
  offline: t.t("线下"),
  tencent: t.t("腾讯会议"),
  zoom: t.t("Zoom")
}, Qe = {
  to_accept: t.t("待接收"),
  not_started: t.t("未开始"),
  in_progress: t.t("进行中"),
  done: t.t("已完成"),
  cancelled: t.t("已取消")
};
function Jt(n) {
  return n ? n.stage === "review" ? t.t("异议处理中 · 待复核") : n.stage === "dept_reply" ? t.t("异议处理中 · 待部门回应") : n.stage === "arbitration" ? t.t("异议处理中 · 待裁决") : "" : "";
}
const Nt = {
  content: t.t("任务内容"),
  time: t.t("时间节点"),
  requirement: t.t("执行要求")
}, nt = {
  active: t.t("进行中"),
  closing: t.t("结项中"),
  archived: t.t("已归档")
}, gl = {
  assign_speaker: t.t("待指认"),
  confirm_speech: t.t("发言确认"),
  review_minutes: t.t("纪要终审"),
  decide_tasks: t.t("定稿待选择"),
  assign_owner: t.t("指定负责人"),
  confirm_plan: t.t("方案确认"),
  accept_task: t.t("待接收"),
  update_progress: t.t("更新进度"),
  review_objection: t.t("异议复核"),
  dept_reply: t.t("异议回应"),
  arbitrate: t.t("待裁决"),
  review_report: t.t("报告审核"),
  retry_process: t.t("处理失败"),
  resolve_dispute: t.t("发言人说不是本人"),
  proxy_confirm: t.t("离职人员待确认")
}, yl = {
  assign_speaker: t.t("去指认"),
  confirm_speech: t.t("确认发言"),
  review_minutes: t.t("去终审"),
  decide_tasks: t.t("去选择"),
  assign_owner: t.t("去指定"),
  confirm_plan: t.t("确认方案"),
  accept_task: t.t("去接收"),
  update_progress: t.t("查看任务"),
  review_objection: t.t("去复核"),
  dept_reply: t.t("去回应"),
  arbitrate: t.t("去裁决"),
  review_report: t.t("去审核"),
  retry_process: t.t("去重试"),
  resolve_dispute: t.t("去处理"),
  proxy_confirm: t.t("去代确认")
};
t.t("发言待确认"), t.t("发言确认催办"), t.t("纪要待终审"), t.t("正式纪要已生成"), t.t("方案待确认"), t.t("新任务待接收"), t.t("进度更新提醒"), t.t("到期提醒"), t.t("逾期提醒"), t.t("异议待复核"), t.t("调整后方案待确认"), t.t("待裁决"), t.t("裁决结果"), t.t("进度汇总报告"), t.t("总结报告待审核"), t.t("项目已归档"), t.t("任务已完成"), t.t("进度更新"), t.t("发言人说不是本人"), t.t("转写完成"), t.t("转写失败"), t.t("催办");
const Mt = ["#e05a8a", "#3b82f6", "#f59e0b", "#8b5cf6", "#ef4444", "#0ea5a4", "#16a34a", "#6366f1", "#d97706", "#0284c7"];
function fe(n) {
  const p = String(n || "?");
  let l = 0;
  for (const m of p) l = l * 31 + m.charCodeAt(0) >>> 0;
  return { text: p.slice(0, 1), color: Mt[l % Mt.length] };
}
const _t = (n) => n && /^\d{4}-\d{2}-\d{2}$/.test(n) ? n.slice(5) : n || "-";
function $t(n) {
  if (!n) return "-";
  const p = new Date(n), l = (m) => String(m).padStart(2, "0");
  return `${p.getFullYear()}-${l(p.getMonth() + 1)}-${l(p.getDate())}`;
}
function we(n) {
  const p = Math.max(0, Math.floor(n || 0)), l = Math.floor(p / 3600), m = Math.floor(p % 3600 / 60), E = p % 60, r = (c) => String(c).padStart(2, "0");
  return l ? `${l}:${r(m)}:${r(E)}` : `${r(m)}:${r(E)}`;
}
function Qt(n, p = Date.now()) {
  if (!n) return "";
  const l = p - n;
  if (l < 6e4) return t.t("刚刚");
  if (l < 36e5) return t.t("{n} 分钟前", { n: Math.floor(l / 6e4) });
  const m = new Date(n), E = (d) => String(d).padStart(2, "0"), r = new Date(p), c = new Date(p - 864e5), a = `${E(m.getHours())}:${E(m.getMinutes())}`;
  return m.toDateString() === r.toDateString() ? t.t("今天 {t}", { t: a }) : m.toDateString() === c.toDateString() ? t.t("昨天 {t}", { t: a }) : `${E(m.getMonth() + 1)}-${E(m.getDate())} ${a}`;
}
const At = e.ref(!1), ft = e.ref(""), Zt = "totalclaw:meeting-mgmt-operator:v1";
function fl() {
  try {
    return localStorage.getItem(Zt) || "";
  } catch {
    return "";
  }
}
const We = e.ref(fl());
function El(n) {
  We.value = n;
  try {
    localStorage.setItem(Zt, n);
  } catch {
  }
}
let Ge = null;
function Re(n = !1) {
  if (!n && Ge && Date.now() - Ge.at < 3e4) return Ge.data;
  const p = ee("people.list").then((l) => ({ depts: l?.depts ?? [], people: l?.people ?? [] }));
  return Ge = { at: Date.now(), data: p }, p.catch(() => {
    Ge = null;
  }), p;
}
function rt() {
  Ge = null;
}
function Xt(n, p = "", l) {
  const m = p.trim().toLowerCase(), E = n.people.filter((d) => !d.left && !0 && (!m || d.name.toLowerCase().includes(m) || (d.title || "").toLowerCase().includes(m))), r = [], c = /* @__PURE__ */ new Set();
  for (const d of n.depts) {
    const y = E.filter((N) => N.deptId === d.id);
    c.add(d.id), y.length && r.push({ id: d.id, name: d.name, people: y });
  }
  const a = E.filter((d) => !c.has(d.deptId));
  return a.length && r.push({ id: "", name: t.t("其他"), people: a }), r;
}
const Te = (n) => String(n).padStart(2, "0");
function Ae(n) {
  if (!n) return "-";
  const p = new Date(n);
  return `${p.getFullYear()}-${Te(p.getMonth() + 1)}-${Te(p.getDate())} ${Te(p.getHours())}:${Te(p.getMinutes())}`;
}
function it(n) {
  if (!n) return "-";
  const p = new Date(n);
  return `${Te(p.getMonth() + 1)}-${Te(p.getDate())}`;
}
function mt(n) {
  const p = new Date(n);
  return `${p.getFullYear()}-${Te(p.getMonth() + 1)}-${Te(p.getDate())}`;
}
function Nl(n) {
  const p = new Date(n);
  return `${mt(n)}T${Te(p.getHours())}:${Te(p.getMinutes())}`;
}
function $l(n) {
  const p = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(n || "");
  return p ? new Date(+p[1], +p[2] - 1, +p[3], +p[4], +p[5]).getTime() : NaN;
}
function Vl(n) {
  const p = Number(n) || 0;
  return p >= 1024 ** 3 ? `${(p / 1024 ** 3).toFixed(2)} GB` : p >= 1024 ** 2 ? `${(p / 1024 ** 2).toFixed(1)} MB` : p >= 1024 ? `${Math.round(p / 1024)} KB` : `${p} B`;
}
function bl(n) {
  const p = Math.round(Number(n) || 0);
  if (!p) return "";
  const l = Math.max(1, Math.round(p / 60));
  return l < 60 ? t.t("{n} 分钟", { n: l }) : t.t("{h} 小时 {m} 分", { h: Math.floor(l / 60), m: Te(l % 60) });
}
function hl(n) {
  const p = Math.max(0, Math.floor(n / 1e3));
  if (p < 60) return t.t("{n} 秒", { n: p });
  const l = Math.floor(p / 60);
  return l < 60 ? t.t("{m} 分 {s} 秒", { m: l, s: p % 60 }) : t.t("{h} 小时 {m} 分", { h: Math.floor(l / 60), m: Te(l % 60) });
}
const _l = () => [t.t("周日"), t.t("周一"), t.t("周二"), t.t("周三"), t.t("周四"), t.t("周五"), t.t("周六")];
function Bl(n, p = Date.now()) {
  const l = /^(\d{4})-(\d{2})-(\d{2})$/.exec(n || "");
  if (!l) return { day: "", md: n || "-" };
  const m = `${l[2]}-${l[3]}`;
  if (n === mt(p)) return { day: t.t("今天"), md: m };
  if (n === mt(p + 864e5)) return { day: t.t("明天"), md: m };
  const E = new Date(+l[1], +l[2] - 1, +l[3]).getDay();
  return { day: _l()[E], md: m };
}
const Xe = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
function Sl(n) {
  const p = n + 1;
  let l = !1;
  try {
    l = String(t.i18n.global.locale.value || "zh-CN") === "zh-CN";
  } catch {
    l = !0;
  }
  if (!l) return String(p);
  const m = Xe[10];
  return p <= 10 ? Xe[p] : p < 20 ? m + Xe[p - 10] : p < 100 ? Xe[Math.floor(p / 10)] + m + (p % 10 ? Xe[p % 10] : "") : String(p);
}
const Bt = {
  pending_upload: "warn",
  processing: "muted",
  failed: "bad",
  pending_assign: "warn",
  pending_confirm: "brand",
  pending_review: "brand",
  finalized: "ok",
  ended: "muted",
  pending_owner: "brand",
  plan_confirm: "brand",
  dispatched: "ok"
}, Ye = {
  extract: t.t("提取音轨"),
  transcribe: t.t("转写"),
  diarize: t.t("识别发言人"),
  parse: t.t("解析文字记录"),
  organize: t.t("AI 整理纪要"),
  done: t.t("处理完成")
}, jt = {
  audio: t.t("录音"),
  video: t.t("录屏"),
  transcript: t.t("文字记录")
};
function zt(n, p) {
  const l = Array.isArray(n) ? n : [], m = /* @__PURE__ */ new Map(), E = /* @__PURE__ */ new Map();
  for (const a of l) {
    if (a.projectId) {
      const d = m.get(a.projectId) ?? { id: a.projectId, label: a.projectName || a.projectId, count: 0 };
      d.count += 1, m.set(a.projectId, d);
    }
    if (a.meetingId && (!p || a.projectId === p)) {
      const d = E.get(a.meetingId) ?? { id: a.meetingId, label: "", title: a.meetingTitle || a.meetingId, projectName: a.projectName || "", count: 0 };
      d.count += 1, E.set(a.meetingId, d);
    }
  }
  const r = [...E.values()].map((a) => ({ ...a, label: p || !a.projectName ? a.title : `${a.title} · ${a.projectName}` })), c = /* @__PURE__ */ new Map();
  for (const a of r) {
    const d = (c.get(a.label) ?? 0) + 1;
    c.set(a.label, d), d > 1 && (a.label = `${a.label} (${d})`);
  }
  return {
    projects: [...m.values()],
    meetings: r.map(({ id: a, label: d, count: y }) => ({ id: a, label: d, count: y }))
  };
}
function Lt(n, p) {
  return (Array.isArray(n) ? n : []).filter((m) => (!p.projectId || m.projectId === p.projectId) && (!p.meetingId || m.meetingId === p.meetingId));
}
const Ft = [
  "retry_process",
  "assign_speaker",
  "resolve_dispute",
  "proxy_confirm",
  "confirm_speech",
  "review_minutes",
  "decide_tasks",
  "assign_owner",
  "confirm_plan",
  "review_objection",
  "arbitrate",
  "dept_reply",
  "accept_task",
  "overdue_task",
  "update_progress",
  "review_report"
], ut = { urgent: 0, today: 1, week: 2 };
function wl(n) {
  const p = Array.isArray(n) ? n : [], l = /* @__PURE__ */ new Map();
  for (const r of p) {
    const c = r.type === "update_progress" && r.urgency === "urgent" ? "overdue_task" : r.type;
    l.has(c) || l.set(c, []), l.get(c).push(r);
  }
  const m = (r) => {
    const c = Ft.indexOf(r);
    return c < 0 ? Ft.length : c;
  }, E = [...l.entries()].map(([r, c]) => ({
    key: r,
    title: r === "overdue_task" ? t.t("任务逾期") : gl[r] || r,
    urgent: c.some((a) => a.urgency === "urgent"),
    items: [...c].sort((a, d) => ut[a.urgency] - ut[d.urgency] || (a.at || 0) - (d.at || 0))
  }));
  return E.sort((r, c) => Number(c.urgent) - Number(r.urgent) || m(r.key) - m(c.key)), E;
}
const Dl = {
  speech_confirm: t.t("等确认发言"),
  plan_confirm: t.t("等确认方案"),
  accept_task: t.t("等接收任务"),
  dept_reply: t.t("等回应驳回"),
  task_overdue: t.t("任务逾期"),
  task_progress: t.t("等更新进度")
}, Pt = ["speech_confirm", "plan_confirm", "accept_task", "dept_reply", "task_overdue", "task_progress"];
function Cl(n) {
  const p = /* @__PURE__ */ new Map();
  for (const m of Array.isArray(n) ? n : [])
    p.has(m.type) || p.set(m.type, []), p.get(m.type).push(m);
  const l = (m) => {
    const E = Pt.indexOf(m);
    return E < 0 ? Pt.length : E;
  };
  return [...p.entries()].map(([m, E]) => ({
    key: m,
    title: Dl[m] || m,
    urgent: E.some((r) => r.urgency === "urgent"),
    items: [...E].sort((r, c) => ut[r.urgency] - ut[c.urgency] || (r.since || 0) - (c.since || 0))
  })).sort((m, E) => Number(E.urgent) - Number(m.urgent) || l(m.key) - l(E.key));
}
function Tl(n) {
  if (!n) return "";
  const p = n.me?.person?.name;
  if (p && (n.projects || []).some((m) => m.ownerName === p)) return t.t("项目负责人");
  const l = new Set((n.todos || []).map((m) => m.type));
  return l.has("arbitrate") || l.has("review_report") ? t.t("项目负责人") : l.has("review_minutes") || l.has("assign_speaker") || l.has("decide_tasks") || l.has("assign_owner") || l.has("retry_process") || l.has("resolve_dispute") || l.has("proxy_confirm") ? t.t("主持人") : l.has("confirm_plan") || l.has("review_objection") ? t.t("任务负责人") : l.has("accept_task") || l.has("update_progress") || l.has("dept_reply") ? t.t("部门负责人") : l.has("confirm_speech") ? t.t("发言人") : n.me?.isAdmin ? t.t("管理员") : t.t("项目成员");
}
function Il(n, p) {
  if (!n) return "";
  const l = n.meeting.status;
  return n.my.isPlanOwner && (l === "plan_confirm" || l === "dispatched") ? t.t("任务负责人") : n.my.isHost ? t.t("主持人") : n.my.isPlanOwner ? t.t("任务负责人") : n.my.isSpeaker ? t.t("发言人") : p && n.meeting.attendeeIds.includes(p) ? t.t("参会人") : t.t("项目成员");
}
function Je(n, p) {
  return n.speakers.find((l) => l.label === p)?.personId;
}
function gt(n, p) {
  return n.speakers.find((l) => l.label === p);
}
function Ml(n, p) {
  return gt(n, p)?.kind === "ignored";
}
function at(n, p) {
  const l = gt(n.meeting, p);
  if (l?.kind === "external") return l.externalName || p;
  if (l?.kind === "ignored") return t.t("无效 / 杂音");
  const m = l?.personId;
  return m && n.names[m] ? n.names[m].name : t.t("未识别 {label}", { label: p });
}
function Al(n, p) {
  const l = gt(n.meeting, p);
  return l?.kind === "external" ? t.t("外部") : l?.personId && n.names[l.personId]?.left ? t.t("已离职") : "";
}
function ot(n, p, l) {
  if (gt(n.meeting, p)?.kind) return !1;
  if (n.my.myLabels.includes(p)) return !0;
  const m = Je(n.meeting, p);
  return !!l && m === l;
}
function jl(n, p) {
  const l = n.meeting;
  return l.status !== "pending_confirm" || !l.segments.some((E) => ot(n, E.speakerLabel, p)) ? !1 : n.my.isHost ? (p ? l.confirmations.find((E) => E.personId === p) : void 0)?.status === "pending" : !0;
}
function zl(n, p, l = 2) {
  const m = n.meeting.segments.map((r, c) => ({ s: r, idx: c })).sort((r, c) => r.s.start - c.s.start || r.idx - c.idx).map((r) => r.s), E = /* @__PURE__ */ new Map();
  for (let r = 0; r < m.length; r++) {
    const c = m[r];
    if (!ot(n, c.speakerLabel, p)) continue;
    const a = [];
    for (let d = r - 1; d >= 0 && a.length < l; d--) {
      const y = m[d];
      if (ot(n, y.speakerLabel, p)) break;
      a.unshift(y);
    }
    a.length && E.set(c.id, a);
  }
  return E;
}
function Ll(n) {
  const p = n.meeting, l = new Map(p.segments.map((a) => [a.id, a])), m = /* @__PURE__ */ new Set(), E = [], r = (a) => {
    const d = [];
    for (const y of a) {
      const N = l.get(y);
      if (!N) continue;
      const f = at(n, N.speakerLabel);
      d.includes(f) || d.push(f);
    }
    return d;
  };
  for (const a of p.topics || []) {
    const d = (a.segmentIds || []).filter((y) => l.has(y) && !m.has(y));
    d.forEach((y) => m.add(y)), E.push({ id: a.id, title: a.title, segmentIds: d, speakers: r(d) });
  }
  const c = p.segments.filter((a) => !m.has(a.id)).sort((a, d) => a.start - d.start).map((a) => a.id);
  return c.length && E.push({ id: "__rest", title: E.length ? t.t("其他发言") : t.t("全部发言"), segmentIds: c, speakers: r(c) }), E;
}
function Fl(n, p) {
  const l = n?.log?.length ? n.log[n.log.length - 1].at : void 0;
  return Math.max(p || 0, l || 0, n?.startedAt || 0) || void 0;
}
const Pl = 10 * 6e4, Ul = {
  class: "mm-ptree",
  "data-test": "mm-ptree"
}, Ol = {
  key: 0,
  class: "mm-ptree__empty"
}, Rl = ["aria-label"], ql = ["aria-level", "aria-expanded", "aria-selected", "tabindex", "data-key", "data-test", "onClick", "onDblclick"], Kl = {
  class: "mm-row__indent",
  "aria-hidden": "true"
}, Hl = ["aria-label", "data-test", "onClick"], Wl = {
  key: 1,
  class: "mm-row__caret none",
  "aria-hidden": "true"
}, Gl = { class: "mm-row__main" }, Yl = ["title"], Jl = ["title"], Ql = { class: "mm-row__meta" }, Zl = ["title"], Xl = { class: "mm-bar" }, xl = ["aria-label"], en = ["aria-label"], tn = {
  key: 0,
  class: "ri-arrow-right-s-line",
  "aria-hidden": "true"
}, ln = ["data-test", "onClick"], nn = { class: "mm-det__head" }, an = { class: "mm-det__kind" }, on = ["title"], sn = ["aria-label"], rn = ["aria-current"], cn = { class: "mm-steps__dot" }, dn = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, mn = { class: "mm-steps__label" }, un = { class: "mm-facts" }, pn = {
  key: 0,
  class: "mm-bar wide"
}, vn = {
  key: 1,
  class: "mm-kids"
}, kn = {
  key: 0,
  class: "mm-kids__none"
}, gn = { key: 1 }, yn = ["data-test", "onClick"], fn = { class: "mm-row__main" }, En = ["title"], Nn = ["title"], $n = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectTree",
  props: {
    tree: {}
  },
  setup(n) {
    const p = n, l = { project: t.t("项目"), meeting: t.t("会议"), task: t.t("任务"), other: t.t("其他任务") }, m = { project: t.t("打开项目"), meeting: t.t("打开会议"), task: t.t("打开任务"), other: "" }, E = { bad: "ri-error-warning-line", warn: "ri-time-line", ok: "ri-checkbox-circle-line" }, r = (o) => o.replace(/["\\]/g, "\\$&"), c = (o, i) => i ? Math.max(0, Math.min(100, Math.round(o / i * 100))) : 0, a = (o) => Math.max(0, Math.min(100, Math.round(Number(o) || 0)));
    function d(o) {
      const i = o.meetings.length + (o.otherTasks.length ? 1 : 0);
      return {
        key: `p:${o.id}`,
        kind: "project",
        level: 1,
        title: o.name,
        note: o.note,
        icon: "ri-folder-3-line",
        tone: o.overdue ? "bad" : o.status === "closing" ? "warn" : "brand",
        tags: [
          { text: nt[o.status] || o.status, tone: o.status === "active" ? "brand" : "warn" },
          ...o.isOwner ? [{ text: t.t("我负责"), tone: "" }] : []
        ],
        progress: o.total ? { pct: c(o.done, o.total), text: `${o.done}/${o.total}`, title: t.t("任务完成 {a}/{b}", { a: o.done, b: o.total }), bad: o.overdue > 0 } : void 0,
        hasChildren: i > 0,
        expanded: !1,
        late: o.overdue > 0
      };
    }
    function y(o, i) {
      const k = Bt[o.status];
      return {
        key: `m:${o.id}`,
        kind: "meeting",
        level: 2,
        title: o.title,
        note: `${it(o.time)} · ${o.note}`,
        icon: "ri-vidicon-line",
        tone: o.overdue ? "bad" : k,
        tags: [
          { text: lt[o.status] || o.status, tone: k },
          ...o.isHost ? [{ text: t.t("我主持"), tone: "" }] : []
        ],
        progress: o.total ? { pct: c(o.done, o.total), text: `${o.done}/${o.total}`, title: t.t("任务完成 {a}/{b}", { a: o.done, b: o.total }), bad: o.overdue > 0 } : void 0,
        hasChildren: o.tasks.length > 0,
        expanded: !1,
        late: o.overdue > 0,
        parent: i
      };
    }
    function N(o) {
      return o.status === "done" ? "ok" : o.overdue ? "bad" : o.objectionStage || o.status === "to_accept" ? "warn" : o.status === "in_progress" ? "brand" : "muted";
    }
    function f(o) {
      const i = [];
      return o.objectionStage ? i.push({ text: t.t("异议中"), tone: "warn" }) : i.push({ text: Qe[o.status] || o.status, tone: o.status === "done" ? "ok" : o.status === "to_accept" ? "warn" : o.status === "in_progress" ? "brand" : "" }), o.overdue && i.push({ text: t.t("逾期 {n} 天", { n: Math.max(1, o.overdueDays) }), tone: "bad" }), o.mine ? i.push({ text: t.t("我的"), tone: "brand" }) : o.byMe && i.push({ text: t.t("我派发"), tone: "" }), i;
    }
    function u(o, i, k) {
      return {
        key: `t:${o.id}`,
        kind: "task",
        level: k,
        title: o.title,
        note: o.note,
        icon: o.status === "done" ? "ri-checkbox-circle-fill" : o.overdue ? "ri-error-warning-fill" : "ri-checkbox-blank-circle-line",
        tone: N(o),
        tags: f(o),
        progress: o.status === "done" ? void 0 : { pct: a(o.percent), text: `${a(o.percent)}%`, title: t.t("进度 {n}%", { n: a(o.percent) }), bad: o.overdue },
        hasChildren: !1,
        expanded: !1,
        late: o.overdue,
        parent: i
      };
    }
    function b(o) {
      const i = o.otherTasks.filter((k) => k.overdue).length;
      return {
        key: `o:${o.id}`,
        kind: "other",
        level: 2,
        title: t.t("其他任务"),
        note: t.t("{n} 项任务和你有关，但所属会议你没参加", { n: o.otherTasks.length }),
        icon: "ri-stack-line",
        tone: i ? "bad" : "muted",
        tags: [],
        hasChildren: !0,
        expanded: !1,
        late: i > 0,
        parent: `p:${o.id}`
      };
    }
    const B = e.computed(() => {
      const o = /* @__PURE__ */ new Map();
      for (const i of p.tree) {
        const k = `p:${i.id}`, M = { row: d(i), project: i, kids: [] };
        o.set(k, M);
        for (const h of i.meetings) {
          const K = `m:${h.id}`, te = { row: y(h, k), project: i, meeting: h, kids: [] };
          o.set(K, te), M.kids.push(K);
          for (const R of h.tasks)
            o.set(`t:${R.id}`, { row: u(R, K, 3), project: i, meeting: h, task: R, kids: [] }), te.kids.push(`t:${R.id}`);
        }
        if (i.otherTasks.length) {
          const h = `o:${i.id}`, K = { row: b(i), project: i, kids: [] };
          o.set(h, K), M.kids.push(h);
          for (const te of i.otherTasks)
            o.set(`t:${te.id}`, { row: u(te, h, 3), project: i, task: te, kids: [] }), K.kids.push(`t:${te.id}`);
        }
      }
      return o;
    }), g = e.ref(/* @__PURE__ */ new Set()), v = /* @__PURE__ */ new Set(), $ = e.ref("");
    e.watch(B, (o) => {
      const i = /* @__PURE__ */ new Set();
      for (const [k] of o) {
        if (v.has(k)) {
          g.value.has(k) && i.add(k);
          continue;
        }
        k.startsWith("p:") && i.add(k);
      }
      g.value = i, (!$.value || !o.has($.value)) && ($.value = p.tree[0] ? `p:${p.tree[0].id}` : "");
    }, { immediate: !0 });
    const T = e.computed(() => {
      const o = [], i = (k) => {
        const M = B.value.get(k);
        if (!M) return;
        const h = g.value.has(k);
        if (o.push({ ...M.row, expanded: h }), h) for (const K of M.kids) i(K);
      };
      for (const k of p.tree) i(`p:${k.id}`);
      return o;
    });
    function O(o, i) {
      v.add(o);
      const k = new Set(g.value);
      i ? k.add(o) : k.delete(o), g.value = k;
    }
    function D(o) {
      O(o, !g.value.has(o));
    }
    function A(o, i = !1) {
      const k = B.value.get(o);
      if (!k) return;
      let M = k.row.parent;
      for (; M; )
        g.value.has(M) || O(M, !0), M = B.value.get(M)?.row.parent;
      i && k.kids.length && !g.value.has(o) && O(o, !0), $.value = o, e.nextTick(() => {
        C.value?.querySelector(`[data-key="${r(o)}"]`)?.scrollIntoView?.({ block: "nearest" });
      });
    }
    function I(o) {
      if (o.row.kind === "project") return { kind: "project", id: o.project.id };
      if (o.row.kind === "meeting" && o.meeting) return { kind: "meeting", id: o.meeting.id };
      if (o.row.kind === "task" && o.task) return { kind: "task", id: o.task.id };
    }
    function Y(o) {
      const i = B.value.get(o.key), k = i && I(i);
      k && Be(k);
    }
    const C = e.ref(null);
    function F() {
      e.nextTick(() => C.value?.querySelector(`[data-key="${r($.value)}"]`)?.focus());
    }
    function V(o) {
      const i = T.value, k = i.findIndex((K) => K.key === $.value), M = i[k];
      if (!M) return;
      let h = !0;
      o.key === "ArrowDown" ? i[k + 1] && ($.value = i[k + 1].key) : o.key === "ArrowUp" ? k > 0 && ($.value = i[k - 1].key) : o.key === "Home" ? $.value = i[0].key : o.key === "End" ? $.value = i[i.length - 1].key : o.key === "ArrowRight" ? M.hasChildren && !M.expanded ? O(M.key, !0) : M.hasChildren && i[k + 1] && ($.value = i[k + 1].key) : o.key === "ArrowLeft" ? M.hasChildren && M.expanded ? O(M.key, !1) : M.parent && ($.value = M.parent) : o.key === "Enter" ? Y(M) : h = !1, h && (o.preventDefault(), F());
    }
    const S = e.computed(() => {
      const o = [];
      let i = $.value;
      for (; i; ) {
        const k = B.value.get(i);
        if (!k) break;
        o.unshift({ key: i, title: k.row.title, icon: k.row.icon }), i = k.row.parent;
      }
      return o;
    }), q = [
      { label: t.t("录音处理"), statuses: ["pending_upload", "processing", "failed"] },
      { label: t.t("发言确认"), statuses: ["pending_assign", "pending_confirm"] },
      { label: t.t("纪要定稿"), statuses: ["pending_review", "finalized", "ended"] },
      { label: t.t("执行方案"), statuses: ["pending_owner", "plan_confirm"] },
      { label: t.t("任务派发"), statuses: ["dispatched"] }
    ], H = [
      { label: t.t("待接收"), status: "to_accept" },
      { label: t.t("未开始"), status: "not_started" },
      { label: t.t("进行中"), status: "in_progress" },
      { label: t.t("已完成"), status: "done" }
    ], ne = e.computed(() => {
      const o = B.value.get($.value);
      if (!o) return [];
      if (o.row.kind === "meeting" && o.meeting) {
        const i = o.meeting.status, k = q.findIndex((M) => M.statuses.includes(i));
        return q.map((M, h) => ({
          label: M.label,
          state: i === "dispatched" ? "done" : i === "ended" ? h <= k ? "done" : "skip" : h < k ? "done" : h === k ? i === "failed" ? "bad" : "cur" : "todo"
        }));
      }
      if (o.row.kind === "task" && o.task) {
        const i = o.task, k = H.findIndex((M) => M.status === i.status);
        return H.map((M, h) => ({
          label: M.label,
          state: i.status === "done" || h < k ? "done" : h === k ? i.overdue || i.objectionStage ? "bad" : "cur" : "todo"
        }));
      }
      return [];
    }), P = e.computed(() => {
      const o = B.value.get($.value);
      if (!o) return null;
      const i = { ...o.row, expanded: g.value.has(o.row.key) }, k = o.kids.map((h) => B.value.get(h).row), M = { ...i, link: I(o), children: k };
      if (o.row.kind === "project") {
        const h = o.project;
        return {
          ...M,
          childTitle: t.t("会议"),
          childEmpty: t.t("还没有会议"),
          facts: [
            { label: t.t("项目负责人"), value: h.isOwner ? t.t("{p0}（我）", { p0: h.ownerName }) : h.ownerName },
            { label: t.t("状态"), value: nt[h.status] || h.status },
            { label: t.t("任务完成"), value: h.total ? `${h.done}/${h.total}` : t.t("还没有派发任务"), pct: h.total ? c(h.done, h.total) : void 0, tone: h.overdue ? "bad" : void 0 },
            { label: t.t("逾期任务"), value: h.overdue ? t.t("{n} 项", { n: h.overdue }) : t.t("没有"), tone: h.overdue ? "bad" : "ok" },
            { label: t.t("会议"), value: t.t("{n} 场", { n: h.meetings.length }) }
          ]
        };
      }
      if (o.row.kind === "meeting" && o.meeting) {
        const h = o.meeting;
        return {
          ...M,
          childTitle: t.t("派发的任务"),
          childEmpty: h.status === "dispatched" ? t.t("这场会派发的任务你都看不到") : h.status === "ended" ? t.t("这场会不需要生成任务") : t.t("方案确认后才会派发任务"),
          facts: [
            { label: t.t("时间"), value: it(h.time) },
            { label: t.t("主持人"), value: h.isHost ? t.t("{p0}（我）", { p0: h.hostName }) : h.hostName },
            { label: t.t("纪要状态"), value: lt[h.status] || h.status },
            ...h.total ? [
              { label: t.t("任务完成"), value: `${h.done}/${h.total}`, pct: c(h.done, h.total), tone: h.overdue ? "bad" : void 0 },
              { label: t.t("逾期任务"), value: h.overdue ? t.t("{n} 项", { n: h.overdue }) : t.t("没有"), tone: h.overdue ? "bad" : "ok" }
            ] : []
          ]
        };
      }
      if (o.row.kind === "task" && o.task) {
        const h = o.task, K = h.due ? Bl(h.due).md : "";
        return {
          ...M,
          childTitle: "",
          childEmpty: "",
          facts: [
            { label: t.t("接收人"), value: h.mine ? t.t("{p0}（我）", { p0: h.assigneeName }) : h.assigneeName },
            ...h.deptName ? [{ label: t.t("部门"), value: h.deptName }] : [],
            { label: t.t("任务负责人"), value: h.byMe ? t.t("{p0}（我）", { p0: h.ownerNames }) : h.ownerNames },
            { label: t.t("截止"), value: h.overdue ? t.t("{p0} · 逾期 {n} 天", { p0: K, n: Math.max(1, h.overdueDays) }) : K, tone: h.overdue ? "bad" : void 0 },
            h.status === "done" ? { label: t.t("完成时间"), value: h.doneAt ? it(h.doneAt) : "—", tone: "ok" } : { label: t.t("进度"), value: `${a(h.percent)}%`, pct: a(h.percent), tone: h.overdue ? "bad" : void 0 },
            ...h.status !== "done" && h.status !== "to_accept" ? [{ label: t.t("最近更新"), value: Qt(h.lastProgressAt) }] : []
          ]
        };
      }
      return {
        ...M,
        childTitle: t.t("任务"),
        childEmpty: "",
        facts: [{ label: t.t("说明"), value: t.t("这些任务由你接收或由你派发，但所属会议你不在参会人里，所以只列任务本身") }]
      };
    });
    return (o, i) => (e.openBlock(), e.createElementBlock("div", Ul, [
      n.tree.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createCommentVNode(" 左：项目 → 会议 → 任务 三级树；每行带状态、进度和一句话说明 "),
          e.createElementVNode("div", {
            ref_key: "treeEl",
            ref: C,
            class: "mm-ptree__tree",
            role: "tree",
            "aria-label": o.$t("我的项目"),
            "data-test": "mm-ptree-tree",
            onKeydown: V
          }, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(T.value, (k) => (e.openBlock(), e.createElementBlock("div", {
                key: k.key,
                class: e.normalizeClass(["mm-row", [`lv${k.level}`, k.kind, { on: k.key === $.value, late: k.late }]]),
                role: "treeitem",
                "aria-level": k.level,
                "aria-expanded": k.hasChildren ? k.expanded : void 0,
                "aria-selected": k.key === $.value,
                tabindex: k.key === $.value ? 0 : -1,
                "data-key": k.key,
                "data-test": `mm-tree-${k.key}`,
                onClick: (M) => A(k.key, !0),
                onDblclick: (M) => Y(k)
              }, [
                e.createElementVNode("span", Kl, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(k.level - 1, (M) => (e.openBlock(), e.createElementBlock("i", { key: M }))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ]),
                k.hasChildren ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "mm-row__caret",
                  tabindex: "-1",
                  "aria-label": k.expanded ? o.$t("收起") : o.$t("展开"),
                  "data-test": `mm-tree-toggle-${k.key}`,
                  onClick: e.withModifiers((M) => D(k.key), ["stop"])
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(k.expanded ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                    },
                    null,
                    2
                    /* CLASS */
                  )
                ], 8, Hl)) : (e.openBlock(), e.createElementBlock("span", Wl)),
                e.createElementVNode(
                  "span",
                  {
                    class: e.normalizeClass(["mm-row__ico", k.tone]),
                    "aria-hidden": "true"
                  },
                  [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(k.icon)
                      },
                      null,
                      2
                      /* CLASS */
                    )
                  ],
                  2
                  /* CLASS */
                ),
                e.createElementVNode("span", Gl, [
                  e.createElementVNode("strong", {
                    title: k.title
                  }, e.toDisplayString(k.title), 9, Yl),
                  e.createElementVNode("small", {
                    title: k.note
                  }, e.toDisplayString(k.note), 9, Jl)
                ]),
                e.createElementVNode("span", Ql, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(k.tags, (M) => (e.openBlock(), e.createElementBlock(
                      "span",
                      {
                        key: M.text,
                        class: e.normalizeClass(["mm-tag", M.tone])
                      },
                      e.toDisplayString(M.text),
                      3
                      /* TEXT, CLASS */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  k.progress ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "mm-row__prog",
                    title: k.progress.title
                  }, [
                    e.createElementVNode("span", Xl, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass({ bad: k.progress.bad }),
                          style: e.normalizeStyle({ width: `${k.progress.pct}%` })
                        },
                        null,
                        6
                        /* CLASS, STYLE */
                      )
                    ]),
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(k.progress.text),
                      1
                      /* TEXT */
                    )
                  ], 8, Zl)) : e.createCommentVNode("v-if", !0)
                ])
              ], 42, ql))),
              128
              /* KEYED_FRAGMENT */
            ))
          ], 40, Rl),
          e.createCommentVNode(" 右：选中那一级的说明（上下级关系、走到哪一步、等谁、关键信息、下一级） "),
          P.value ? (e.openBlock(), e.createElementBlock("aside", {
            key: 0,
            class: "mm-ptree__detail",
            "data-test": "mm-ptree-detail",
            "aria-label": o.$t("详情")
          }, [
            e.createElementVNode("nav", {
              class: "mm-crumbs",
              "aria-label": o.$t("所在位置")
            }, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(S.value, (k, M) => (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  {
                    key: k.key
                  },
                  [
                    M ? (e.openBlock(), e.createElementBlock("i", tn)) : e.createCommentVNode("v-if", !0),
                    e.createElementVNode("button", {
                      type: "button",
                      class: e.normalizeClass(["mm-crumb", { cur: k.key === $.value }]),
                      "data-test": `mm-crumb-${k.key}`,
                      onClick: (h) => A(k.key, !0)
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(k.icon),
                          "aria-hidden": "true"
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(k.title),
                        1
                        /* TEXT */
                      )
                    ], 10, ln)
                  ],
                  64
                  /* STABLE_FRAGMENT */
                ))),
                128
                /* KEYED_FRAGMENT */
              ))
            ], 8, en),
            e.createElementVNode("header", nn, [
              e.createElementVNode(
                "span",
                an,
                e.toDisplayString(l[P.value.kind]),
                1
                /* TEXT */
              ),
              e.createElementVNode("h4", {
                title: P.value.title
              }, e.toDisplayString(P.value.title), 9, on),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(P.value.tags, (k) => (e.openBlock(), e.createElementBlock(
                  "span",
                  {
                    key: k.text,
                    class: e.normalizeClass(["mm-tag", k.tone])
                  },
                  e.toDisplayString(k.text),
                  3
                  /* TEXT, CLASS */
                ))),
                128
                /* KEYED_FRAGMENT */
              )),
              i[3] || (i[3] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              P.value.link ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "mm-btn sm soft",
                "data-test": "mm-ptree-open",
                onClick: i[0] || (i[0] = (k) => e.unref(Be)(P.value.link))
              }, [
                e.createTextVNode(
                  e.toDisplayString(m[P.value.kind]),
                  1
                  /* TEXT */
                ),
                i[2] || (i[2] = e.createElementVNode(
                  "i",
                  {
                    class: "ri-arrow-right-up-line",
                    "aria-hidden": "true"
                  },
                  null,
                  -1
                  /* CACHED */
                ))
              ])) : e.createCommentVNode("v-if", !0)
            ]),
            ne.value.length ? (e.openBlock(), e.createElementBlock("ol", {
              key: 0,
              class: "mm-steps",
              "aria-label": o.$t("进度阶段"),
              "data-test": "mm-ptree-steps"
            }, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(ne.value, (k, M) => (e.openBlock(), e.createElementBlock("li", {
                  key: k.label,
                  class: e.normalizeClass(k.state),
                  "aria-current": k.state === "cur" ? "step" : void 0
                }, [
                  e.createElementVNode("span", cn, [
                    k.state === "done" ? (e.openBlock(), e.createElementBlock("i", dn)) : (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.createTextVNode(
                          e.toDisplayString(M + 1),
                          1
                          /* TEXT */
                        )
                      ],
                      64
                      /* STABLE_FRAGMENT */
                    ))
                  ]),
                  e.createElementVNode(
                    "span",
                    mn,
                    e.toDisplayString(k.label),
                    1
                    /* TEXT */
                  )
                ], 10, rn))),
                128
                /* KEYED_FRAGMENT */
              ))
            ], 8, sn)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "p",
              {
                class: e.normalizeClass(["mm-det__note", P.value.tone]),
                "data-test": "mm-ptree-note"
              },
              [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(E[P.value.tone] || "ri-information-line"),
                    "aria-hidden": "true"
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(P.value.note),
                  1
                  /* TEXT */
                )
              ],
              2
              /* CLASS */
            ),
            e.createElementVNode("dl", un, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(P.value.facts, (k) => (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  {
                    key: k.label
                  },
                  [
                    e.createElementVNode(
                      "dt",
                      null,
                      e.toDisplayString(k.label),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "dd",
                      {
                        class: e.normalizeClass(k.tone)
                      },
                      [
                        k.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", pn, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass({ bad: k.tone === "bad" }),
                              style: e.normalizeStyle({ width: `${k.pct}%` })
                            },
                            null,
                            6
                            /* CLASS, STYLE */
                          )
                        ])) : e.createCommentVNode("v-if", !0),
                        e.createTextVNode(
                          " " + e.toDisplayString(k.value),
                          1
                          /* TEXT */
                        )
                      ],
                      2
                      /* CLASS */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                ))),
                128
                /* KEYED_FRAGMENT */
              ))
            ]),
            P.value.children.length || P.value.childEmpty ? (e.openBlock(), e.createElementBlock("section", vn, [
              e.createElementVNode("h5", null, [
                e.createTextVNode(
                  e.toDisplayString(P.value.childTitle),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(P.value.children.length),
                  1
                  /* TEXT */
                )
              ]),
              P.value.children.length ? (e.openBlock(), e.createElementBlock("ul", gn, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(P.value.children, (k) => (e.openBlock(), e.createElementBlock("li", {
                    key: k.key,
                    "data-test": `mm-kid-${k.key}`,
                    onClick: (M) => A(k.key, !0)
                  }, [
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-row__ico sm", k.tone]),
                        "aria-hidden": "true"
                      },
                      [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(k.icon)
                          },
                          null,
                          2
                          /* CLASS */
                        )
                      ],
                      2
                      /* CLASS */
                    ),
                    e.createElementVNode("span", fn, [
                      e.createElementVNode("strong", {
                        title: k.title
                      }, e.toDisplayString(k.title), 9, En),
                      e.createElementVNode("small", {
                        title: k.note
                      }, e.toDisplayString(k.note), 9, Nn)
                    ]),
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(k.tags.slice(0, 2), (M) => (e.openBlock(), e.createElementBlock(
                        "span",
                        {
                          key: M.text,
                          class: e.normalizeClass(["mm-tag", M.tone])
                        },
                        e.toDisplayString(M.text),
                        3
                        /* TEXT, CLASS */
                      ))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ], 8, yn))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : (e.openBlock(), e.createElementBlock(
                "p",
                kn,
                e.toDisplayString(P.value.childEmpty),
                1
                /* TEXT */
              ))
            ])) : e.createCommentVNode("v-if", !0)
          ], 8, xl)) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock("p", Ol, [
        i[1] || (i[1] = e.createElementVNode(
          "i",
          {
            class: "ri-folder-open-line",
            "aria-hidden": "true"
          },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(o.$t("还没有参与的项目")),
          1
          /* TEXT */
        )
      ]))
    ]));
  }
}), de = (n, p) => {
  const l = n.__vccOpts || n;
  for (const [m, E] of p)
    l[m] = E;
  return l;
}, Vn = /* @__PURE__ */ de($n, [["__scopeId", "data-v-e9657a85"]]), bn = ["data-test"], hn = { class: "mm-select" }, _n = ["value", "data-test"], Bn = { value: "" }, Sn = ["value"], wn = { class: "mm-select" }, Dn = ["value", "disabled", "data-test"], Cn = { value: "" }, Tn = ["value"], In = ["data-test"], Mn = /* @__PURE__ */ e.defineComponent({
  __name: "ScopeSelect",
  props: {
    items: {},
    modelValue: {},
    testId: {}
  },
  emits: ["update:modelValue"],
  setup(n, { emit: p }) {
    const l = n, m = p, E = e.computed(() => zt(l.items, l.modelValue.projectId));
    function r(a) {
      const d = !!l.modelValue.meetingId && zt(l.items, a).meetings.some((y) => y.id === l.modelValue.meetingId);
      m("update:modelValue", { projectId: a, meetingId: d ? l.modelValue.meetingId : "" });
    }
    function c(a) {
      m("update:modelValue", { ...l.modelValue, meetingId: a });
    }
    return e.watch(E, (a) => {
      const { projectId: d, meetingId: y } = l.modelValue, N = !!d && !a.projects.some((u) => u.id === d), f = !!y && !a.meetings.some((u) => u.id === y);
      (N || f) && m("update:modelValue", { projectId: N ? "" : d, meetingId: N || f ? "" : y });
    }), (a, d) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-scope",
      "data-test": n.testId
    }, [
      e.createElementVNode("label", hn, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(a.$t("项目：")),
          1
          /* TEXT */
        ),
        e.createElementVNode("select", {
          value: n.modelValue.projectId,
          "data-test": `${n.testId}-project`,
          onChange: d[0] || (d[0] = (y) => r(y.target.value))
        }, [
          e.createElementVNode(
            "option",
            Bn,
            e.toDisplayString(a.$t("全部")),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(E.value.projects, (y) => (e.openBlock(), e.createElementBlock("option", {
              key: y.id,
              value: y.id
            }, e.toDisplayString(y.label) + "（" + e.toDisplayString(y.count) + "）", 9, Sn))),
            128
            /* KEYED_FRAGMENT */
          ))
        ], 40, _n),
        d[3] || (d[3] = e.createElementVNode(
          "i",
          {
            class: "ri-arrow-down-s-line",
            "aria-hidden": "true"
          },
          null,
          -1
          /* CACHED */
        ))
      ]),
      e.createElementVNode("label", wn, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(a.$t("会议：")),
          1
          /* TEXT */
        ),
        e.createElementVNode("select", {
          value: n.modelValue.meetingId,
          disabled: !E.value.meetings.length,
          "data-test": `${n.testId}-meeting`,
          onChange: d[1] || (d[1] = (y) => c(y.target.value))
        }, [
          e.createElementVNode(
            "option",
            Cn,
            e.toDisplayString(a.$t("全部")),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(E.value.meetings, (y) => (e.openBlock(), e.createElementBlock("option", {
              key: y.id,
              value: y.id
            }, e.toDisplayString(y.label) + "（" + e.toDisplayString(y.count) + "）", 9, Tn))),
            128
            /* KEYED_FRAGMENT */
          ))
        ], 40, Dn),
        d[4] || (d[4] = e.createElementVNode(
          "i",
          {
            class: "ri-arrow-down-s-line",
            "aria-hidden": "true"
          },
          null,
          -1
          /* CACHED */
        ))
      ]),
      n.modelValue.projectId || n.modelValue.meetingId ? (e.openBlock(), e.createElementBlock("button", {
        key: 0,
        type: "button",
        class: "ss-link",
        "data-test": `${n.testId}-clear`,
        onClick: d[2] || (d[2] = (y) => m("update:modelValue", { projectId: "", meetingId: "" }))
      }, e.toDisplayString(a.$t("清除")), 9, In)) : e.createCommentVNode("v-if", !0)
    ], 8, bn));
  }
}), Ut = /* @__PURE__ */ de(Mn, [["__scopeId", "data-v-8187ad33"]]), An = {
  class: "mm-home",
  "data-test": "mm-home"
}, jn = {
  key: 0,
  class: "ss-note danger"
}, zn = {
  key: 1,
  class: "ss-note"
}, Ln = {
  class: "mm-card",
  "data-test": "mm-home-todos"
}, Fn = { class: "mm-card__head" }, Pn = {
  class: "mm-card__n",
  "data-test": "mm-todo-count"
}, Un = { class: "mm-card__sub" }, On = {
  key: 0,
  class: "mm-empty",
  "data-test": "mm-todo-empty"
}, Rn = {
  key: 1,
  class: "mm-cats"
}, qn = ["data-test"], Kn = { class: "mm-cat__head" }, Hn = { class: "mm-cat__n" }, Wn = ["data-test", "onClick"], Gn = { class: "mm-todo__main" }, Yn = ["title"], Jn = ["title"], Qn = { class: "mm-todo__side" }, Zn = ["onClick"], Xn = ["data-test", "onClick"], xn = {
  class: "mm-card",
  "data-test": "mm-home-followups"
}, ea = { class: "mm-card__head" }, ta = {
  class: "mm-card__n",
  "data-test": "mm-follow-count"
}, la = { class: "mm-card__sub" }, na = {
  key: 0,
  class: "ss-note danger",
  "data-test": "mm-follow-error"
}, aa = {
  key: 1,
  class: "ss-note",
  "data-test": "mm-follow-done"
}, oa = {
  key: 2,
  class: "mm-empty",
  "data-test": "mm-follow-empty"
}, sa = {
  key: 3,
  class: "mm-cats"
}, ra = ["data-test"], ia = { class: "mm-cat__head" }, ca = { class: "mm-cat__n" }, da = ["data-test", "onClick"], ma = { class: "mm-todo__main" }, ua = ["title"], pa = ["title"], va = ["data-test"], ka = { class: "mm-todo__side" }, ga = ["disabled", "title", "data-test", "onClick"], ya = ["data-test", "onClick"], fa = {
  class: "mm-card",
  "data-test": "mm-home-projects"
}, Ea = { class: "mm-card__head" }, Na = { class: "mm-card__n" }, $a = { class: "mm-card__sub" }, Va = ["aria-label"], xe = 3, ba = /* @__PURE__ */ e.defineComponent({
  __name: "HomeTab",
  emits: ["role"],
  setup(n, { expose: p, emit: l }) {
    const m = l, E = e.ref(null), r = e.ref(""), c = e.reactive({}), a = e.ref({ projectId: "", meetingId: "" }), d = e.ref({ projectId: "", meetingId: "" }), y = e.computed(() => E.value?.todos ?? []), N = e.computed(() => E.value?.followups ?? []), f = e.computed(() => E.value?.projectTree ?? []), u = e.computed(() => Lt(y.value, a.value)), b = e.computed(() => Lt(N.value, d.value)), B = e.computed(() => wl(u.value)), g = e.computed(() => Cl(b.value));
    function v(H, ne) {
      return c[H] ? ne : ne.slice(0, xe);
    }
    function $(H) {
      c[H] = !c[H];
    }
    async function T() {
      try {
        E.value = await ee("home.get"), r.value = "";
      } catch (H) {
        r.value = ae.errorMessage(H);
      }
    }
    const O = e.ref(Date.now());
    let D = null;
    const A = e.reactive({}), I = e.ref(""), Y = e.ref("");
    let C = null;
    const F = (H) => H.targets.map((ne) => ne.name).join(t.t("、"));
    function V(H) {
      return !!H.nextNudgeAt && H.nextNudgeAt > O.value;
    }
    function S(H) {
      return V(H) ? t.t("刚催过，{n} 分钟后可以再催", { n: Math.max(1, Math.ceil((H.nextNudgeAt - O.value) / 6e4)) }) : t.t("给 {p0} 发一条催办（系统内通知；接了企微也推卡片）", { p0: F(H) });
    }
    async function q(H) {
      if (!(V(H) || A[H.id])) {
        A[H.id] = !0, I.value = "";
        try {
          await ee("followup.nudge", { id: H.id }), Y.value = t.t("已催办 {p0}：{p1}", { p0: F(H), p1: H.title }), C && clearTimeout(C), C = setTimeout(() => {
            Y.value = "";
          }, 5e3), O.value = Date.now(), await T();
        } catch (ne) {
          Y.value = "", I.value = ae.errorMessage(ne);
        } finally {
          A[H.id] = !1;
        }
      }
    }
    return e.watch(() => Tl(E.value), (H) => {
      H && m("role", H);
    }, { immediate: !0 }), e.onMounted(() => {
      T(), D = setInterval(() => {
        O.value = Date.now();
      }, 3e4);
    }), e.onBeforeUnmount(() => {
      D && clearInterval(D), C && clearTimeout(C);
    }), p({ refresh: T }), (H, ne) => (e.openBlock(), e.createElementBlock("div", An, [
      r.value ? (e.openBlock(), e.createElementBlock("p", jn, [
        ne[3] || (ne[3] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(r.value),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-link",
            onClick: T
          },
          e.toDisplayString(H.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      !E.value && !r.value ? (e.openBlock(), e.createElementBlock("p", zn, [
        ne[4] || (ne[4] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(H.$t("正在加载首页…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      E.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 1. 待处理：轮到我做的事，按类型拆开；可按具体项目 / 会议筛选 "),
          e.createElementVNode("section", Ln, [
            e.createElementVNode("header", Fn, [
              ne[5] || (ne[5] = e.createElementVNode(
                "span",
                {
                  class: "mm-card__ico brand",
                  "aria-hidden": "true"
                },
                [
                  e.createElementVNode("i", { class: "ri-checkbox-circle-line" })
                ],
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(H.$t("待处理")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Pn,
                e.toDisplayString(u.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Un,
                e.toDisplayString(H.$t("轮到我做的事")),
                1
                /* TEXT */
              ),
              ne[6] || (ne[6] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createVNode(Ut, {
                modelValue: a.value,
                "onUpdate:modelValue": ne[0] || (ne[0] = (P) => a.value = P),
                items: y.value,
                "test-id": "mm-todo-scope"
              }, null, 8, ["modelValue", "items"])
            ]),
            B.value.length ? (e.openBlock(), e.createElementBlock("div", Rn, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(B.value, (P) => (e.openBlock(), e.createElementBlock("section", {
                  key: P.key,
                  class: e.normalizeClass(["mm-cat", { urgent: P.urgent }]),
                  "data-test": `mm-todo-cat-${P.key}`
                }, [
                  e.createElementVNode("header", Kn, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(P.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      Hn,
                      e.toDisplayString(P.items.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(v(`t:${P.key}`, P.items), (o) => (e.openBlock(), e.createElementBlock("article", {
                      key: o.id,
                      class: e.normalizeClass(["mm-todo", { urgent: o.urgency === "urgent" }]),
                      "data-test": `mm-todo-${o.id}`,
                      onClick: (i) => e.unref(Be)(o.link)
                    }, [
                      e.createElementVNode("div", Gn, [
                        e.createElementVNode("strong", {
                          title: o.title
                        }, e.toDisplayString(o.title), 9, Yn),
                        o.subtitle ? (e.openBlock(), e.createElementBlock("small", {
                          key: 0,
                          title: o.subtitle
                        }, e.toDisplayString(o.subtitle), 9, Jn)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", Qn, [
                        o.hint ? (e.openBlock(), e.createElementBlock(
                          "span",
                          {
                            key: 0,
                            class: e.normalizeClass(["mm-todo__hint", o.urgency])
                          },
                          e.toDisplayString(o.hint),
                          3
                          /* TEXT, CLASS */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode("button", {
                          type: "button",
                          class: e.normalizeClass(["mm-btn sm", o.urgency === "urgent" ? "primary" : "soft"]),
                          onClick: e.withModifiers((i) => e.unref(Be)(o.link), ["stop"])
                        }, e.toDisplayString(e.unref(yl)[o.type]), 11, Zn)
                      ])
                    ], 10, Wn))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  P.items.length > xe ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link mm-cat__more",
                    "data-test": `mm-todo-cat-more-${P.key}`,
                    onClick: (o) => $(`t:${P.key}`)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(c[`t:${P.key}`] ? H.$t("收起") : H.$t("展开其余 {n} 项", { n: P.items.length - xe })),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(c[`t:${P.key}`] ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
                      },
                      null,
                      2
                      /* CLASS */
                    )
                  ], 8, Xn)) : e.createCommentVNode("v-if", !0)
                ], 10, qn))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])) : (e.openBlock(), e.createElementBlock("p", On, [
              ne[7] || (ne[7] = e.createElementVNode(
                "i",
                {
                  class: "ri-check-double-line",
                  "aria-hidden": "true"
                },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(y.value.length ? H.$t("这个项目 / 会议下没有待处理的事") : H.$t("暂无待办")),
                1
                /* TEXT */
              )
            ]))
          ]),
          e.createCommentVNode(" 2. 待跟进：我派发出去、等别人处理的事（主持人 → 发言人 / 任务负责人；任务负责人 → 部门负责人），可以催办 "),
          e.createElementVNode("section", xn, [
            e.createElementVNode("header", ea, [
              ne[8] || (ne[8] = e.createElementVNode(
                "span",
                {
                  class: "mm-card__ico warn",
                  "aria-hidden": "true"
                },
                [
                  e.createElementVNode("i", { class: "ri-send-plane-line" })
                ],
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(H.$t("待跟进")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                ta,
                e.toDisplayString(b.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                la,
                e.toDisplayString(H.$t("我派发出去、等别人处理的事")),
                1
                /* TEXT */
              ),
              ne[9] || (ne[9] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createVNode(Ut, {
                modelValue: d.value,
                "onUpdate:modelValue": ne[1] || (ne[1] = (P) => d.value = P),
                items: N.value,
                "test-id": "mm-follow-scope"
              }, null, 8, ["modelValue", "items"])
            ]),
            I.value ? (e.openBlock(), e.createElementBlock("p", na, [
              ne[10] || (ne[10] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(I.value),
                1
                /* TEXT */
              )
            ])) : Y.value ? (e.openBlock(), e.createElementBlock("p", aa, [
              ne[11] || (ne[11] = e.createElementVNode(
                "i",
                { class: "ri-check-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(Y.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            g.value.length ? (e.openBlock(), e.createElementBlock("div", sa, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(g.value, (P) => (e.openBlock(), e.createElementBlock("section", {
                  key: P.key,
                  class: e.normalizeClass(["mm-cat", { urgent: P.urgent }]),
                  "data-test": `mm-follow-cat-${P.key}`
                }, [
                  e.createElementVNode("header", ia, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(P.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      ca,
                      e.toDisplayString(P.items.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(v(`f:${P.key}`, P.items), (o) => (e.openBlock(), e.createElementBlock("article", {
                      key: o.id,
                      class: e.normalizeClass(["mm-todo", { urgent: o.urgency === "urgent" }]),
                      "data-test": `mm-follow-${o.id}`,
                      onClick: (i) => e.unref(Be)(o.link)
                    }, [
                      e.createElementVNode("div", ma, [
                        e.createElementVNode("strong", {
                          title: o.title
                        }, e.toDisplayString(o.title), 9, ua),
                        e.createElementVNode("small", {
                          title: o.subtitle
                        }, e.toDisplayString(o.subtitle), 9, pa),
                        o.nudge ? (e.openBlock(), e.createElementBlock("small", {
                          key: 0,
                          class: "mm-nudged",
                          "data-test": `mm-follow-nudged-${o.id}`
                        }, [
                          ne[13] || (ne[13] = e.createElementVNode(
                            "i",
                            {
                              class: "ri-alarm-warning-line",
                              "aria-hidden": "true"
                            },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(H.$t("已催办 {n} 次 · 最近 {p0}（{p1}）", { n: o.nudge.count, p0: e.unref(Qt)(o.nudge.at), p1: o.nudge.byName })),
                            1
                            /* TEXT */
                          )
                        ], 8, va)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", ka, [
                        o.hint ? (e.openBlock(), e.createElementBlock(
                          "span",
                          {
                            key: 0,
                            class: e.normalizeClass(["mm-todo__hint", o.urgency])
                          },
                          e.toDisplayString(o.hint),
                          3
                          /* TEXT, CLASS */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode("button", {
                          type: "button",
                          class: e.normalizeClass(["mm-btn sm", V(o) ? "" : o.urgency === "urgent" ? "primary" : "soft"]),
                          disabled: V(o) || !!A[o.id],
                          title: S(o),
                          "data-test": `mm-follow-nudge-${o.id}`,
                          onClick: e.withModifiers((i) => q(o), ["stop"])
                        }, e.toDisplayString(V(o) ? H.$t("已催办") : H.$t("催办")), 11, ga)
                      ])
                    ], 10, da))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  P.items.length > xe ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link mm-cat__more",
                    "data-test": `mm-follow-cat-more-${P.key}`,
                    onClick: (o) => $(`f:${P.key}`)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(c[`f:${P.key}`] ? H.$t("收起") : H.$t("展开其余 {n} 项", { n: P.items.length - xe })),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(c[`f:${P.key}`] ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
                      },
                      null,
                      2
                      /* CLASS */
                    )
                  ], 8, ya)) : e.createCommentVNode("v-if", !0)
                ], 10, ra))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])) : (e.openBlock(), e.createElementBlock("p", oa, [
              ne[12] || (ne[12] = e.createElementVNode(
                "i",
                {
                  class: "ri-check-double-line",
                  "aria-hidden": "true"
                },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(N.value.length ? H.$t("这个项目 / 会议下没有要跟进的事") : H.$t("没有要跟进的事：你派发出去的都已处理，或还不到该催的时候")),
                1
                /* TEXT */
              )
            ]))
          ]),
          e.createCommentVNode(" 3. 我的项目：项目 → 会议 → 任务 三级树，各级的进度、状态和说明 "),
          e.createElementVNode("section", fa, [
            e.createElementVNode("header", Ea, [
              ne[19] || (ne[19] = e.createElementVNode(
                "span",
                {
                  class: "mm-card__ico brand",
                  "aria-hidden": "true"
                },
                [
                  e.createElementVNode("i", { class: "ri-node-tree" })
                ],
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(H.$t("我的项目")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Na,
                e.toDisplayString(f.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                $a,
                e.toDisplayString(H.$t("项目 → 会议 → 任务，点一行看它走到哪一步、在等谁")),
                1
                /* TEXT */
              ),
              ne[20] || (ne[20] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ul", {
                class: "mm-legend",
                "aria-label": H.$t("颜色说明"),
                "data-test": "mm-tree-legend"
              }, [
                e.createElementVNode("li", null, [
                  ne[14] || (ne[14] = e.createElementVNode(
                    "i",
                    { class: "ok" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(H.$t("已完成")),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  ne[15] || (ne[15] = e.createElementVNode(
                    "i",
                    { class: "brand" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(H.$t("进行中")),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  ne[16] || (ne[16] = e.createElementVNode(
                    "i",
                    { class: "warn" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(H.$t("等人处理")),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  ne[17] || (ne[17] = e.createElementVNode(
                    "i",
                    { class: "bad" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(H.$t("逾期 / 失败")),
                    1
                    /* TEXT */
                  )
                ])
              ], 8, Va),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-link",
                onClick: ne[2] || (ne[2] = (P) => e.unref(tt)("projects"))
              }, [
                e.createTextVNode(
                  e.toDisplayString(H.$t("全部项目")),
                  1
                  /* TEXT */
                ),
                ne[18] || (ne[18] = e.createElementVNode(
                  "i",
                  { class: "ri-arrow-right-s-line" },
                  null,
                  -1
                  /* CACHED */
                ))
              ])
            ]),
            e.createVNode(Vn, { tree: f.value }, null, 8, ["tree"])
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), ha = /* @__PURE__ */ de(ba, [["__scopeId", "data-v-e9e11137"]]), Me = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/composables/useDialog.ts"];
if (!Me) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/composables/useDialog.ts");
Me.default;
const _a = {
  class: "mm-up",
  "data-test": "mm-upload-panel"
}, Ba = {
  key: 0,
  class: "mm-up__zone"
}, Sa = ["disabled"], wa = { class: "mm-up__formats" }, Da = { class: "ss-muted" }, Ca = {
  key: 1,
  class: "ss-note"
}, Ta = {
  key: 0,
  class: "mm-up__proc",
  "data-test": "mm-process-queued"
}, Ia = { class: "mm-up__line" }, Ma = ["disabled"], Aa = { class: "ss-muted" }, ja = {
  key: 1,
  class: "mm-up__proc"
}, za = { class: "mm-up__stages" }, La = { class: "mm-up__bar" }, Fa = { class: "mm-up__line" }, Pa = {
  key: 0,
  class: "ss-muted"
}, Ua = {
  key: 1,
  class: "ss-muted"
}, Oa = ["disabled"], Ra = {
  key: 0,
  class: "ss-note warn",
  "data-test": "mm-process-stalled"
}, qa = {
  key: 1,
  class: "ss-muted"
}, Ka = {
  class: "ss-note danger",
  "data-test": "mm-process-failed"
}, Ha = { key: 0 }, Wa = { key: 1 }, Ga = { class: "ss-actions" }, Ya = ["disabled"], Ja = ["disabled"], Qa = {
  key: 2,
  class: "ss-muted"
}, Za = {
  key: 3,
  class: "ss-note danger"
}, Xa = /* @__PURE__ */ e.defineComponent({
  __name: "UploadPanel",
  props: {
    detail: {},
    live: {},
    now: {},
    waitFrom: {}
  },
  emits: ["changed", "log", "wait"],
  setup(n, { emit: p }) {
    const l = n, m = p, E = Ve.useNotificationStore(), r = e.ref(!1), c = e.ref(""), a = e.computed(() => l.detail.meeting), d = e.computed(() => l.detail.names[a.value.hostId]?.name || ""), y = e.computed(() => {
      const I = a.value.process;
      return l.live ? { stage: l.live.stage, progress: l.live.progress, text: l.live.text } : { stage: I?.stage || "extract", progress: I?.progress || 0, text: I?.log?.length ? I.log[I.log.length - 1].text : "" };
    }), N = e.computed(() => Math.max(0, Math.min(100, Math.round(y.value.progress || 0)))), f = e.computed(() => {
      const I = a.value.files || [];
      if (I.length && I.every((C) => C.kind === "transcript")) return ["parse", "organize"];
      const Y = I.some((C) => C.kind === "video") ? ["extract", "transcribe", "diarize", "organize"] : ["transcribe", "diarize", "organize"];
      return Y.includes(y.value.stage) ? Y : ["extract", "transcribe", "diarize", "parse", "organize"];
    }), u = e.computed(() => Math.max(0, f.value.indexOf(y.value.stage))), b = e.computed(() => a.value.process?.startedAt || 0), B = e.computed(() => Math.max(Fl(a.value.process, l.live?.at) || 0, l.waitFrom || 0)), g = e.computed(() => !!B.value && l.now - B.value > Pl), v = e.computed(() => Math.floor((l.now - B.value) / 6e4)), $ = e.computed(() => !!a.value.process?.queued), T = e.computed(() => !!l.detail.my.isHost && !!l.detail.can?.cancel);
    async function O() {
      if (!r.value && window.confirm(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。"))) {
        r.value = !0, c.value = "";
        try {
          await ee("meeting.process.cancel", { id: a.value.id }), E.success(t.t("已取消处理")), m("changed");
        } catch (I) {
          c.value = ae.errorMessage(I);
        } finally {
          r.value = !1;
        }
      }
    }
    async function D() {
      if (!r.value) {
        r.value = !0, c.value = "";
        try {
          await ee("meeting.pickFiles", { id: a.value.id }) && E.success(t.t("文件已上传，开始处理")), m("changed");
        } catch (I) {
          c.value = ae.errorMessage(I);
        } finally {
          r.value = !1;
        }
      }
    }
    async function A() {
      if (!r.value) {
        r.value = !0, c.value = "";
        try {
          await ee("meeting.retry", { id: a.value.id }), m("changed");
        } catch (I) {
          c.value = ae.errorMessage(I);
        } finally {
          r.value = !1;
        }
      }
    }
    return (I, Y) => (e.openBlock(), e.createElementBlock("section", _a, [
      e.createCommentVNode(" 待上传 "),
      a.value.status === "pending_upload" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          n.detail.my.isHost ? (e.openBlock(), e.createElementBlock("div", Ba, [
            Y[3] || (Y[3] = e.createElementVNode(
              "i",
              {
                class: "ri-upload-cloud-2-line mm-up__icon",
                "aria-hidden": "true"
              },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "strong",
              null,
              e.toDisplayString(I.$t("上传会议录音、录屏或文字记录")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(I.$t("优先上传录音或录屏：系统按停顿切段转写，再和本场参会人的声纹比对，自动认出谁在说话。只有文字记录时，没有发言人标注的段落要你手动分配。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: r.value,
              "data-test": "mm-pick-files",
              onClick: D
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(r.value ? "ri-loader-4-line spin" : "ri-folder-open-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(r.value ? I.$t("正在拷入文件…") : I.$t("选择文件")),
                1
                /* TEXT */
              )
            ], 8, Sa),
            e.createElementVNode("ul", wa, [
              e.createElementVNode("li", null, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(I.$t("录音")),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(I.$t("mp3、m4a、wav、aac、amr、flac、ogg、opus、wma 等")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("li", null, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(I.$t("录屏")),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(I.$t("mp4、mov、mkv、avi、flv、wmv、webm 等，自动提取音轨")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("li", null, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(I.$t("文字记录")),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(I.$t("txt、md、docx、srt、vtt、json，跳过转写，按参会昵称匹配员工")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode(
              "small",
              Da,
              e.toDisplayString(I.$t("扩展名不认识的文件会先探测，有音轨就当录音处理；可以一次选多个文件。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("p", Ca, [
            Y[4] || (Y[4] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(I.$t("等待主持人 {name} 上传会议文件", { name: d.value })),
              1
              /* TEXT */
            )
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : a.value.status === "processing" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createCommentVNode(" 处理中 "),
          $.value ? (e.openBlock(), e.createElementBlock("div", Ta, [
            e.createElementVNode("p", Ia, [
              e.createElementVNode("b", null, [
                Y[5] || (Y[5] = e.createElementVNode(
                  "i",
                  { class: "ri-time-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  " " + e.toDisplayString(I.$t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, n.detail.queue?.ahead || 0) })),
                  1
                  /* TEXT */
                )
              ]),
              Y[7] || (Y[7] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              T.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                disabled: r.value,
                "data-test": "mm-process-cancel",
                onClick: O
              }, [
                Y[6] || (Y[6] = e.createElementVNode(
                  "i",
                  { class: "ri-close-circle-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(I.$t("取消处理")),
                  1
                  /* TEXT */
                )
              ], 8, Ma)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode(
              "small",
              Aa,
              e.toDisplayString(I.$t("为了不把电脑拖慢，同一时间只处理一场会议；前面的处理完会自动开始这一场，不用守着。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("div", ja, [
            e.createElementVNode("ol", za, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(f.value, (C, F) => (e.openBlock(), e.createElementBlock(
                  "li",
                  {
                    key: C,
                    class: e.normalizeClass({ done: F < u.value, cur: F === u.value })
                  },
                  [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(F < u.value ? "ri-checkbox-circle-fill" : F === u.value ? "ri-loader-4-line spin" : "ri-checkbox-blank-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(e.unref(Ye)[C]),
                      1
                      /* TEXT */
                    )
                  ],
                  2
                  /* CLASS */
                ))),
                128
                /* KEYED_FRAGMENT */
              ))
            ]),
            e.createElementVNode("div", La, [
              e.createElementVNode(
                "i",
                {
                  style: e.normalizeStyle({ width: `${N.value}%` })
                },
                null,
                4
                /* STYLE */
              )
            ]),
            e.createElementVNode("p", Fa, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(e.unref(Ye)[y.value.stage]) + " · " + e.toDisplayString(N.value) + "%",
                1
                /* TEXT */
              ),
              y.value.text ? (e.openBlock(), e.createElementBlock(
                "span",
                Pa,
                e.toDisplayString(y.value.text),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0),
              Y[9] || (Y[9] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              b.value ? (e.openBlock(), e.createElementBlock(
                "span",
                Ua,
                e.toDisplayString(I.$t("已用时 {t}", { t: e.unref(hl)(n.now - b.value) })),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0),
              T.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 2,
                type: "button",
                class: "ss-btn sm",
                disabled: r.value,
                "data-test": "mm-process-cancel",
                onClick: O
              }, [
                Y[8] || (Y[8] = e.createElementVNode(
                  "i",
                  { class: "ri-close-circle-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(I.$t("取消处理")),
                  1
                  /* TEXT */
                )
              ], 8, Oa)) : e.createCommentVNode("v-if", !0)
            ]),
            g.value ? (e.openBlock(), e.createElementBlock("p", Ra, [
              Y[10] || (Y[10] = e.createElementVNode(
                "i",
                { class: "ri-hourglass-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(I.$t("已经 {m} 分钟没有新进度。长录音转写较慢，可以继续等待；也可以看看处理日志。", { m: v.value })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: Y[0] || (Y[0] = (C) => m("wait"))
                },
                e.toDisplayString(I.$t("继续等待")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: Y[1] || (Y[1] = (C) => m("log"))
                },
                e.toDisplayString(I.$t("查看日志")),
                1
                /* TEXT */
              )
            ])) : (e.openBlock(), e.createElementBlock(
              "small",
              qa,
              e.toDisplayString(I.$t("处理在后台进行，可以先去做别的事；完成后发言人会收到确认通知。")),
              1
              /* TEXT */
            ))
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : a.value.status === "failed" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 失败 "),
          e.createElementVNode("p", Ka, [
            Y[11] || (Y[11] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            a.value.process?.cancelled ? (e.openBlock(), e.createElementBlock(
              "span",
              Ha,
              e.toDisplayString(I.$t("已取消处理，可以重试或换文件重新上传")),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock(
              "span",
              Wa,
              e.toDisplayString(I.$t("处理失败（{stage}）：{error}", { stage: e.unref(Ye)[a.value.process?.stage || "extract"], error: a.value.process?.error || I.$t("未知原因") })),
              1
              /* TEXT */
            ))
          ]),
          e.createElementVNode("div", Ga, [
            n.detail.my.isHost ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              disabled: r.value,
              "data-test": "mm-retry",
              onClick: A
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(r.value ? "ri-loader-4-line spin" : "ri-restart-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(I.$t("重试")),
                1
                /* TEXT */
              )
            ], 8, Ya)) : e.createCommentVNode("v-if", !0),
            n.detail.my.isHost ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: r.value,
              onClick: D
            }, [
              Y[12] || (Y[12] = e.createElementVNode(
                "i",
                { class: "ri-folder-open-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(I.$t("换文件重新上传")),
                1
                /* TEXT */
              )
            ], 8, Ja)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn ghost",
              onClick: Y[2] || (Y[2] = (C) => m("log"))
            }, [
              Y[13] || (Y[13] = e.createElementVNode(
                "i",
                { class: "ri-file-list-3-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(I.$t("查看处理日志")),
                1
                /* TEXT */
              )
            ]),
            n.detail.my.isHost ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "span",
              Qa,
              e.toDisplayString(I.$t("等待主持人 {name} 重试", { name: d.value })),
              1
              /* TEXT */
            ))
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", Za, [
        Y[14] || (Y[14] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(c.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), xa = /* @__PURE__ */ de(Xa, [["__scopeId", "data-v-0f0fa138"]]), eo = ["data-test"], to = ["aria-label", "data-test", "onClick"], lo = ["data-test"], no = { class: "mm-pss__name" }, ao = { key: 0 }, oo = ["aria-label", "aria-expanded", "aria-activedescendant", "placeholder", "disabled", "data-test"], so = ["aria-label", "data-test"], ro = {
  key: 3,
  class: "ri-arrow-down-s-line mm-pss__caret",
  "aria-hidden": "true"
}, io = ["aria-multiselectable", "data-test"], co = { class: "mm-pss-pop__group" }, mo = ["id", "aria-selected", "data-test", "onMouseenter", "onClick"], uo = { class: "mm-pss-pop__name" }, po = { key: 0 }, vo = { key: 1 }, ko = {
  key: 2,
  class: "ri-check-line mm-pss-pop__check",
  "aria-hidden": "true"
}, go = {
  key: 0,
  class: "mm-pss-pop__empty"
}, yo = /* @__PURE__ */ e.defineComponent({
  __name: "PersonSearchSelect",
  props: {
    modelValue: { default: "" },
    values: { default: () => [] },
    multiple: { type: Boolean, default: !1 },
    max: { default: 0 },
    people: { default: null },
    only: {},
    exclude: {},
    pinned: {},
    pinnedLabel: { default: "" },
    extras: {},
    extrasLabel: { default: "" },
    names: {},
    hint: {},
    placeholder: { default: "" },
    ariaLabel: { default: "" },
    disabled: { type: Boolean, default: !1 },
    clearable: { type: Boolean, default: !1 },
    dataTest: { default: "" }
  },
  emits: ["update:modelValue", "change", "update:values"],
  setup(n, { emit: p }) {
    const l = n, m = p, E = e.ref(null), r = e.ref(null), c = e.ref(null), a = e.ref(!1), d = e.ref(""), y = e.ref(0), N = e.ref(null), f = e.ref(!1), u = e.ref({}), b = `mm-pss-${Math.random().toString(36).slice(2, 9)}`, B = `${b}-list`, g = e.computed(() => l.placeholder || t.t("搜索姓名、拼音或部门")), v = e.computed(() => l.people ?? N.value ?? { depts: [], people: [] }), $ = (s) => v.value.depts.find((_) => _.id === s)?.name || "";
    let T = null;
    const O = e.ref(!1);
    function D() {
      T || O.value || Promise.resolve().then(() => M_).then((s) => {
        T = s.pinyin, O.value = !0;
      }).catch(() => {
      });
    }
    const A = /* @__PURE__ */ new Map();
    function I(s) {
      if (O.value, !T || !/[㐀-鿿]/.test(s)) return "";
      const _ = A.get(s);
      if (_ !== void 0) return _;
      let w = "";
      try {
        const se = T(s, { toneType: "none", type: "array" }).map((Ee) => String(Ee).toLowerCase());
        w = `${se.join("")} ${se.map((Ee) => Ee[0] || "").join("")}`;
      } catch {
        w = "";
      }
      return A.set(s, w), w;
    }
    function Y(s, _, w, se, Ee = "") {
      const me = $(w) || Ee, Ne = fe(_), ge = l.hint?.(s) || "";
      return O.value, {
        value: s,
        label: _,
        sub: [me, se].filter(Boolean).join(" · "),
        hint: ge,
        initial: Ne.text,
        color: Ne.color,
        deptId: w,
        search: `${_} ${me} ${se || ""} ${I(_)}`.toLowerCase()
      };
    }
    const C = e.computed(() => {
      const s = l.only ? new Set(l.only) : null, _ = new Set(l.exclude ?? []);
      return v.value.people.filter((w) => !w.left && (!s || s.has(w.id)) && !_.has(w.id)).map((w) => Y(w.id, w.name, w.deptId, w.title));
    }), F = e.computed(() => (l.extras ?? []).map((s) => {
      const _ = fe(s.label);
      return { value: s.value, label: s.label, sub: s.sub || "", hint: "", initial: _.text, color: _.color, deptId: "", search: `${s.label} ${s.sub || ""} ${I(s.label)}`.toLowerCase() };
    })), V = e.computed(() => {
      const s = new Set(l.exclude ?? []);
      return (l.pinned ?? []).filter((_) => !s.has(_)).map((_) => {
        const w = v.value.people.find((Ee) => Ee.id === _);
        if (w) return Y(w.id, w.name, w.deptId, w.title);
        const se = l.names?.[_];
        return Y(_, se?.name || _, "", void 0, se?.deptName || "");
      });
    });
    function S(s, _) {
      return _ ? _.split(/\s+/).filter(Boolean).every((w) => s.search.includes(w)) : !0;
    }
    const q = e.computed(() => {
      const s = d.value.trim().toLowerCase(), _ = [], w = F.value.filter((ce) => S(ce, s));
      w.length && _.push({ key: "__extras", label: l.extrasLabel || t.t("本场发言人"), options: w });
      const se = V.value.filter((ce) => S(ce, s));
      se.length && _.push({ key: "__pinned", label: l.pinnedLabel || t.t("本场参会人"), options: se });
      const Ee = new Set(l.pinned ?? []), me = C.value.filter((ce) => !Ee.has(ce.value) && S(ce, s)), Ne = /* @__PURE__ */ new Set();
      for (const ce of v.value.depts) {
        Ne.add(ce.id);
        const _e = me.filter((Se) => Se.deptId === ce.id);
        _e.length && _.push({ key: ce.id, label: ce.name, options: _e });
      }
      const ge = me.filter((ce) => !Ne.has(ce.deptId));
      return ge.length && _.push({ key: "__other", label: t.t("其他"), options: ge }), _;
    }), H = e.computed(() => q.value.flatMap((s) => s.options)), ne = e.computed(() => l.multiple ? l.values.filter(Boolean) : l.modelValue ? [l.modelValue] : []), P = (s) => ne.value.includes(s), o = e.computed(() => l.multiple ? null : k(l.modelValue)), i = e.computed(() => ne.value.map(k).filter((s) => !!s));
    function k(s) {
      return s ? F.value.find((_) => _.value === s) ?? V.value.find((_) => _.value === s) ?? C.value.find((_) => _.value === s) ?? (() => {
        const _ = v.value.people.find((se) => se.id === s), w = l.names?.[s];
        return _ || w ? Y(s, _?.name || w.name, _?.deptId || "", _?.title, w?.deptName || "") : null;
      })() : null;
    }
    const M = (s) => `${b}-${s.value.replace(/[^A-Za-z0-9_-]/g, "_")}`;
    function h() {
      const s = E.value;
      if (!s) return;
      const _ = s.getBoundingClientRect(), w = window.innerHeight || 800, se = w - _.bottom - 12, Ee = _.top - 12, me = se < 220 && Ee > se, Ne = Math.max(160, Math.min(340, me ? Ee : se));
      u.value = {
        position: "fixed",
        left: `${Math.round(_.left)}px`,
        width: `${Math.round(Math.max(_.width, 260))}px`,
        maxHeight: `${Math.round(Ne)}px`,
        ...me ? { bottom: `${Math.round(w - _.top + 4)}px` } : { top: `${Math.round(_.bottom + 4)}px` }
      };
    }
    function K() {
      a.value && h();
    }
    function te() {
      if (l.disabled || a.value) return;
      D(), !l.people && !N.value && !f.value && (f.value = !0, Re().then((_) => {
        N.value = _;
      }).catch(() => {
      }).finally(() => {
        f.value = !1;
      })), d.value = "", a.value = !0;
      const s = H.value.findIndex((_) => P(_.value));
      y.value = s >= 0 ? s : 0, h(), window.addEventListener("scroll", K, !0), window.addEventListener("resize", K), e.nextTick(W);
    }
    function R() {
      a.value && (a.value = !1, d.value = "", window.removeEventListener("scroll", K, !0), window.removeEventListener("resize", K));
    }
    function oe(s) {
      if (!l.disabled) {
        if (s.target !== r.value && s.preventDefault(), a.value && s.target !== r.value) {
          R();
          return;
        }
        r.value?.focus(), te();
      }
    }
    function x() {
      R();
    }
    function ie(s) {
      if (!s) return;
      const _ = ne.value;
      _.includes(s) ? m("update:values", _.filter((w) => w !== s)) : (!l.max || _.length < l.max) && m("update:values", [..._, s]), d.value = "";
    }
    function ye() {
      if (l.multiple) {
        m("update:values", []);
        return;
      }
      ve("");
    }
    function ve(s) {
      if (l.multiple) {
        ie(s);
        return;
      }
      s !== l.modelValue && (m("update:modelValue", s), m("change", s)), R(), r.value?.blur();
    }
    function W() {
      const s = H.value[y.value];
      if (!s || !c.value) return;
      c.value.querySelector(`#${CSS.escape(M(s))}`)?.scrollIntoView?.({ block: "nearest" });
    }
    function L(s) {
      if (l.multiple && s.key === "Backspace" && !d.value && ne.value.length) {
        ie(ne.value[ne.value.length - 1]);
        return;
      }
      if (!a.value && (s.key === "ArrowDown" || s.key === "Enter")) {
        s.preventDefault(), te();
        return;
      }
      if (!a.value) return;
      const _ = H.value.length;
      if (s.key === "ArrowDown")
        s.preventDefault(), _ && (y.value = (y.value + 1) % _), e.nextTick(W);
      else if (s.key === "ArrowUp")
        s.preventDefault(), _ && (y.value = (y.value - 1 + _) % _), e.nextTick(W);
      else if (s.key === "Enter") {
        s.preventDefault();
        const w = H.value[y.value];
        w && ve(w.value);
      } else s.key === "Escape" ? (s.preventDefault(), s.stopPropagation(), R()) : s.key === "Tab" && R();
    }
    return e.watch(() => H.value.length, (s) => {
      y.value >= s && (y.value = Math.max(0, s - 1));
    }), e.watch(() => l.disabled, (s) => {
      s && R();
    }), e.onMounted(() => {
      !l.people && ne.value.length && (f.value = !0, Re().then((s) => {
        N.value = s;
      }).catch(() => {
      }).finally(() => {
        f.value = !1;
      }));
    }), e.onBeforeUnmount(R), (s, _) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        ref_key: "root",
        ref: E,
        class: e.normalizeClass(["mm-pss", { open: a.value, disabled: n.disabled, multi: n.multiple }]),
        onMousedown: oe
      },
      [
        _[7] || (_[7] = e.createElementVNode(
          "i",
          {
            class: "ri-search-line mm-pss__icon",
            "aria-hidden": "true"
          },
          null,
          -1
          /* CACHED */
        )),
        e.createCommentVNode(" 多选：已选的人是输入框里的小标签，点 × 去掉 "),
        n.multiple ? (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          { key: 0 },
          e.renderList(i.value, (w) => (e.openBlock(), e.createElementBlock("span", {
            key: w.value,
            class: "mm-pss__chip",
            "data-test": n.dataTest ? `${n.dataTest}-chip-${w.value}` : void 0
          }, [
            e.createElementVNode(
              "span",
              {
                class: "mm-pss__av",
                style: e.normalizeStyle({ background: w.color })
              },
              e.toDisplayString(w.initial),
              5
              /* TEXT, STYLE */
            ),
            e.createTextVNode(
              e.toDisplayString(w.label) + " ",
              1
              /* TEXT */
            ),
            n.disabled ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "mm-pss__chip-x",
              "aria-label": s.$t("移除 {name}", { name: w.label }),
              "data-test": n.dataTest ? `${n.dataTest}-chip-x-${w.value}` : void 0,
              onMousedown: _[0] || (_[0] = e.withModifiers(() => {
              }, ["prevent", "stop"])),
              onClick: (se) => ie(w.value)
            }, [..._[5] || (_[5] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 40, to))
          ], 8, eo))),
          128
          /* KEYED_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0),
        !n.multiple && !a.value && o.value ? (e.openBlock(), e.createElementBlock("span", {
          key: 1,
          class: "mm-pss__value",
          "data-test": n.dataTest ? `${n.dataTest}-value` : void 0
        }, [
          e.createElementVNode(
            "span",
            {
              class: "mm-pss__av",
              style: e.normalizeStyle({ background: o.value.color })
            },
            e.toDisplayString(o.value.initial),
            5
            /* TEXT, STYLE */
          ),
          e.createElementVNode(
            "span",
            no,
            e.toDisplayString(o.value.label),
            1
            /* TEXT */
          ),
          o.value.sub ? (e.openBlock(), e.createElementBlock(
            "small",
            ao,
            e.toDisplayString(o.value.sub),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ], 8, lo)) : e.createCommentVNode("v-if", !0),
        e.withDirectives(e.createElementVNode("input", {
          ref_key: "inputEl",
          ref: r,
          "onUpdate:modelValue": _[1] || (_[1] = (w) => d.value = w),
          class: e.normalizeClass(["mm-pss__input", { ghost: !n.multiple && !a.value && !!o.value }]),
          type: "text",
          role: "combobox",
          autocomplete: "off",
          spellcheck: "false",
          "aria-label": n.ariaLabel || g.value,
          "aria-expanded": a.value,
          "aria-autocomplete": "list",
          "aria-controls": B,
          "aria-activedescendant": a.value && H.value[y.value] ? M(H.value[y.value]) : void 0,
          placeholder: n.multiple ? ne.value.length ? "" : g.value : !a.value && o.value ? "" : g.value,
          disabled: n.disabled,
          "data-test": n.dataTest,
          onFocus: te,
          onInput: _[2] || (_[2] = (w) => y.value = 0),
          onKeydown: L,
          onBlur: x
        }, null, 42, oo), [
          [e.vModelText, d.value]
        ]),
        n.clearable && ne.value.length && !n.disabled ? (e.openBlock(), e.createElementBlock("button", {
          key: 2,
          type: "button",
          class: "mm-pss__clear",
          "aria-label": s.$t("清除"),
          "data-test": n.dataTest ? `${n.dataTest}-clear` : void 0,
          onMousedown: _[3] || (_[3] = e.withModifiers(() => {
          }, ["prevent", "stop"])),
          onClick: ye
        }, [..._[6] || (_[6] = [
          e.createElementVNode(
            "i",
            { class: "ri-close-circle-fill" },
            null,
            -1
            /* CACHED */
          )
        ])], 40, so)) : (e.openBlock(), e.createElementBlock("i", ro)),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          a.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            id: B,
            ref_key: "popEl",
            ref: c,
            class: "mm-pss-pop",
            role: "listbox",
            "aria-multiselectable": n.multiple || void 0,
            style: e.normalizeStyle(u.value),
            "data-test": n.dataTest ? `${n.dataTest}-list` : void 0,
            onMousedown: _[4] || (_[4] = e.withModifiers(() => {
            }, ["prevent"]))
          }, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(q.value, (w) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: w.key
                },
                [
                  e.createElementVNode(
                    "div",
                    co,
                    e.toDisplayString(w.label),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(w.options, (se) => (e.openBlock(), e.createElementBlock("div", {
                      id: M(se),
                      key: se.value,
                      role: "option",
                      "aria-selected": P(se.value),
                      class: e.normalizeClass(["mm-pss-pop__opt", { active: H.value[y.value]?.value === se.value, sel: P(se.value) }]),
                      "data-test": n.dataTest ? `${n.dataTest}-opt-${se.value}` : void 0,
                      onMouseenter: (Ee) => y.value = H.value.indexOf(se),
                      onClick: (Ee) => ve(se.value)
                    }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: "mm-pss__av",
                          style: e.normalizeStyle({ background: se.color })
                        },
                        e.toDisplayString(se.initial),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode(
                        "span",
                        uo,
                        e.toDisplayString(se.label),
                        1
                        /* TEXT */
                      ),
                      se.sub ? (e.openBlock(), e.createElementBlock(
                        "small",
                        po,
                        e.toDisplayString(se.sub),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      se.hint ? (e.openBlock(), e.createElementBlock(
                        "em",
                        vo,
                        e.toDisplayString(se.hint),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      P(se.value) ? (e.openBlock(), e.createElementBlock("i", ko)) : e.createCommentVNode("v-if", !0)
                    ], 42, mo))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              ))),
              128
              /* KEYED_FRAGMENT */
            )),
            H.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "div",
              go,
              e.toDisplayString(f.value ? s.$t("正在加载人员…") : d.value.trim() ? s.$t("没有找到「{q}」", { q: d.value.trim() }) : s.$t("没有可选的人员")),
              1
              /* TEXT */
            ))
          ], 44, io)) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      34
      /* CLASS, NEED_HYDRATION */
    ));
  }
}), st = /* @__PURE__ */ de(yo, [["__scopeId", "data-v-93b193b5"]]), fo = { class: "mm-sa__head" }, Eo = { class: "ss-muted" }, No = ["aria-expanded"], $o = {
  key: 0,
  class: "ss-note"
}, Vo = ["data-test"], bo = { class: "mm-sa__who" }, ho = { class: "mm-sa__label" }, _o = { class: "mm-sa__sample" }, Bo = ["src"], So = { class: "mm-sa__ops" }, wo = ["disabled", "data-test", "onClick"], Do = ["disabled", "title", "data-test", "onClick"], Co = ["data-test"], To = ["data-test"], Io = {
  key: 2,
  class: "ss-chip ok"
}, Mo = {
  key: 3,
  class: "ss-chip warn"
}, Ao = ["data-test", "onClick"], jo = ["aria-label"], zo = ["aria-checked", "data-test", "onClick"], Lo = ["disabled", "data-test", "onClick"], Fo = ["onUpdate:modelValue", "placeholder", "aria-label", "data-test", "onKeydown"], Po = ["disabled", "data-test", "onClick"], Uo = { class: "ss-muted mm-sa__hint" }, Oo = ["disabled", "data-test", "onClick"], Ro = {
  key: 2,
  class: "ss-chip warn"
}, qo = {
  key: 0,
  class: "ss-note ok",
  "data-test": "mm-speaker-export-result"
}, Ko = {
  key: 0,
  class: "ss-muted"
}, Ho = {
  key: 1,
  class: "ss-note danger"
}, Wo = { class: "ss-muted" }, Go = /* @__PURE__ */ e.defineComponent({
  __name: "SpeakerAssignPanel",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(n, { emit: p }) {
    const l = n, m = p, E = e.ref(null), r = [
      { key: "person", title: t.t("员工") },
      { key: "external", title: t.t("外部人员") },
      { key: "ignored", title: t.t("无效 / 杂音") }
    ], c = e.reactive({}), a = e.reactive({}), d = e.reactive({}), y = e.reactive({}), N = e.reactive({}), f = e.reactive({}), u = e.ref(""), b = e.ref(""), B = e.ref(null), g = Ve.useNotificationStore(), v = e.ref(""), $ = e.ref("");
    let T = !1;
    const O = e.computed(() => l.detail.meeting), D = e.computed(() => O.value.status !== "pending_assign"), A = e.ref(!D.value), I = e.computed(() => l.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(O.value.status)), Y = e.ref({ depts: [], people: [] });
    e.onMounted(async () => {
      try {
        Y.value = await Re();
      } catch {
      }
    }), e.onBeforeUnmount(() => {
      T = !0, k();
    }), e.watch(() => O.value.id, () => {
      k();
      for (const R of [c, a, d, f, y, N]) Object.keys(R).forEach((oe) => {
        delete R[oe];
      });
      v.value = "", $.value = "";
    });
    function C(R) {
      return O.value.segments.filter((oe) => oe.speakerLabel === R).map((oe) => oe.id).join(",");
    }
    e.watch(() => O.value.speakers.map((R) => `${R.label}:${C(R.label)}`).join("|"), () => {
      for (const R of Object.keys(c)) a[R] !== C(R) && (delete c[R], delete a[R]);
    });
    const F = e.computed(() => O.value.files.some((R) => (R.kind === "audio" || R.kind === "video") && !!R.path)), V = e.computed(() => l.detail.names[O.value.hostId]?.name || ""), S = (R) => l.detail.names[R]?.name || R;
    function q(R) {
      return !!R.personId || R.kind === "external" || R.kind === "ignored";
    }
    function H(R) {
      return y[R] || "person";
    }
    const ne = e.computed(() => {
      const R = O.value.speakers.map((oe) => {
        const x = O.value.segments.filter((ve) => ve.speakerLabel === oe.label).sort((ve, W) => ve.start - W.start), ie = x.filter((ve) => ve.text.trim()).slice(0, 2).map((ve) => ve.text.length > 60 ? `${ve.text.slice(0, 60)}…` : ve.text), ye = x.reduce((ve, W) => ve + Math.max(0, W.end - W.start), 0);
        return { ...oe, count: x.length, seconds: ye, samples: ie };
      });
      return [...R.filter((oe) => !q(oe)), ...R.filter((oe) => q(oe))];
    }), P = e.computed(() => ne.value.filter((R) => !q(R)));
    function o(R, oe) {
      return O.value.speakers.find((x) => x.personId === R && x.label !== oe)?.label || "";
    }
    function i(R) {
      v.value = R.label, d[R.label] = R.personId || "", y[R.label] = R.kind === "external" ? "external" : R.kind === "ignored" ? "ignored" : "person", N[R.label] = R.externalName || "";
    }
    e.watch(() => O.value.speakers.map((R) => R.label).join("|"), () => {
      for (const R of O.value.speakers) N[R.label] === void 0 && !/^S\d+$/.test(R.label) && (N[R.label] = R.externalName || R.label);
    }, { immediate: !0 });
    function k(R) {
      E.value?.querySelectorAll("audio").forEach((oe) => {
        oe !== R && oe.pause();
      });
    }
    async function M(R) {
      if (f[R]) return;
      k();
      const oe = O.value.id;
      if (c[R] && a[R] !== C(R) && (delete c[R], delete a[R]), c[R]) {
        const x = c[R];
        c[R] = "", setTimeout(() => {
          !T && O.value.id === oe && (c[R] = x);
        }, 0);
        return;
      }
      f[R] = !0, $.value = "";
      try {
        const x = await ee("meeting.speaker.clip", { id: oe, label: R });
        if (T || O.value.id !== oe) return;
        if (!x?.dataUrl) throw new Error(t.t("这位发言人没有可试听的片段"));
        k(), c[R] = x.dataUrl, a[R] = C(R);
      } catch (x) {
        !T && O.value.id === oe && ($.value = ae.errorMessage(x));
      } finally {
        delete f[R];
      }
    }
    async function h(R) {
      if (!F.value || b.value) return;
      const oe = O.value.segments.filter((x) => x.speakerLabel === R).sort((x, ie) => x.start - ie.start).map((x) => x.id);
      if (oe.length) {
        b.value = R, $.value = "";
        try {
          const x = await ee("meeting.exportClips", { id: O.value.id, segmentIds: oe, withText: !1 });
          if (!x) return;
          B.value = x, g.success(t.t("已导出：{name}", { name: x.name }));
        } catch (x) {
          $.value = ae.errorMessage(x);
        } finally {
          b.value = "";
        }
      }
    }
    async function K(R, oe) {
      const x = (N[R] || "").trim();
      if (!(oe === "external" && !x)) {
        u.value = R, $.value = "";
        try {
          await ee("meeting.speaker.mark", { id: O.value.id, label: R, kind: oe, ...oe === "external" ? { name: x } : {} }), v.value = "", m("changed");
        } catch (ie) {
          $.value = ae.errorMessage(ie);
        } finally {
          u.value = "";
        }
      }
    }
    async function te(R) {
      const oe = d[R];
      if (oe) {
        u.value = R, $.value = "";
        try {
          await ee("meeting.speaker.assign", { id: O.value.id, label: R, personId: oe }), v.value = "", m("changed");
        } catch (x) {
          $.value = ae.errorMessage(x);
        } finally {
          u.value = "";
        }
      }
    }
    return (R, oe) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        ref_key: "rootEl",
        ref: E,
        class: e.normalizeClass(["mm-sa", { quiet: D.value }]),
        "data-test": "mm-speaker-assign"
      },
      [
        e.createElementVNode("header", fo, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(D.value ? R.$t("更正发言人") : R.$t("指认发言人")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            Eo,
            e.toDisplayString(D.value ? R.$t("声纹认错了：试听后整组改给正确的人；只是个别段认错，在下面的纪要里逐段改") : P.value.length ? R.$t("{n} 位没认出来 · 试听片段后选人；客户、嘉宾标「外部人员」，杂音标「无效」", { n: P.value.length }) : R.$t("发言人都已认出")),
            1
            /* TEXT */
          ),
          oe[3] || (oe[3] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          D.value ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-link",
            "aria-expanded": A.value,
            "data-test": "mm-speaker-toggle",
            onClick: oe[0] || (oe[0] = (x) => A.value = !A.value)
          }, [
            e.createTextVNode(
              e.toDisplayString(A.value ? R.$t("收起") : R.$t("展开")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(A.value ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
              },
              null,
              2
              /* CLASS */
            )
          ], 8, No)) : e.createCommentVNode("v-if", !0)
        ]),
        !n.detail.my.isHost && !D.value ? (e.openBlock(), e.createElementBlock("p", $o, [
          oe[4] || (oe[4] = e.createElementVNode(
            "i",
            { class: "ri-time-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(R.$t("等待主持人 {name} 指认发言人", { name: V.value })),
            1
            /* TEXT */
          )
        ])) : e.createCommentVNode("v-if", !0),
        A.value ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(ne.value, (x) => (e.openBlock(), e.createElementBlock("article", {
                key: x.label,
                class: e.normalizeClass(["mm-sa__row", { unknown: !q(x), ignored: x.kind === "ignored" }]),
                "data-test": `mm-speaker-${x.label}`
              }, [
                e.createElementVNode("div", bo, [
                  e.createElementVNode(
                    "span",
                    ho,
                    e.toDisplayString(x.label),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(R.$t("{n} 段 · 约 {t}", { n: x.count, t: e.unref(we)(x.seconds) })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("div", _o, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(x.samples, (ie, ye) => (e.openBlock(), e.createElementBlock(
                      "p",
                      { key: ye },
                      e.toDisplayString(ie),
                      1
                      /* TEXT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  c[x.label] ? (e.openBlock(), e.createElementBlock("audio", {
                    key: 0,
                    src: c[x.label],
                    controls: "",
                    autoplay: "",
                    preload: "auto",
                    class: "mm-sa__audio",
                    onPlay: oe[1] || (oe[1] = (ie) => k(ie.target))
                  }, null, 40, Bo)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", So, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !!f[x.label],
                    "data-test": `mm-speaker-clip-${x.label}`,
                    onClick: (ie) => M(x.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(f[x.label] ? "ri-loader-4-line spin" : "ri-play-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(R.$t("试听")),
                      1
                      /* TEXT */
                    )
                  ], 8, wo),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !F.value || !!b.value || !x.count,
                    title: F.value ? R.$t("导出这位发言人的全部 {n} 段录音（按时间顺序合成一个文件）", { n: x.count }) : R.$t("这场会议是文字记录导入的，没有录音可以导出"),
                    "data-test": `mm-speaker-export-${x.label}`,
                    onClick: (ie) => h(x.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(b.value === x.label ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(R.$t("导出")),
                      1
                      /* TEXT */
                    )
                  ], 8, Do),
                  q(x) && v.value !== x.label ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      x.kind === "external" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 0,
                        class: "ss-chip brand",
                        "data-test": `mm-speaker-ext-${x.label}`
                      }, e.toDisplayString(R.$t("外部人员 · {name}", { name: x.externalName || x.label })), 9, Co)) : x.kind === "ignored" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 1,
                        class: "ss-chip muted",
                        "data-test": `mm-speaker-ign-${x.label}`
                      }, e.toDisplayString(R.$t("无效 / 杂音")), 9, To)) : (e.openBlock(), e.createElementBlock("span", Io, [
                        e.createTextVNode(
                          e.toDisplayString(S(x.personId)),
                          1
                          /* TEXT */
                        ),
                        x.matchedBy === "voiceprint" && x.score != null ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(R.$t("声纹 {p}", { p: x.score.toFixed(2) })),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : x.matchedBy === "nickname" ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 1 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(R.$t("昵称匹配")),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])),
                      x.personId && n.detail.names[x.personId]?.left ? (e.openBlock(), e.createElementBlock(
                        "span",
                        Mo,
                        e.toDisplayString(R.$t("已离职")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      n.detail.my.isHost && I.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 4,
                        type: "button",
                        class: "ss-link",
                        "data-test": `mm-speaker-edit-${x.label}`,
                        onClick: (ie) => i(x)
                      }, e.toDisplayString(R.$t("更正")), 9, Ao)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : n.detail.my.isHost && I.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createElementVNode("div", {
                        class: "mm-sa__modes",
                        role: "radiogroup",
                        "aria-label": R.$t("这位发言人是")
                      }, [
                        (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(r, (ie) => e.createElementVNode("button", {
                            key: ie.key,
                            type: "button",
                            role: "radio",
                            "aria-checked": H(x.label) === ie.key,
                            class: e.normalizeClass({ on: H(x.label) === ie.key }),
                            "data-test": `mm-speaker-mode-${ie.key}-${x.label}`,
                            onClick: (ye) => y[x.label] = ie.key
                          }, e.toDisplayString(ie.title), 11, zo)),
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ], 8, jo),
                      H(x.label) === "person" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createVNode(st, {
                            "model-value": d[x.label] || "",
                            "onUpdate:modelValue": (ie) => d[x.label] = ie,
                            class: "mm-sa__select",
                            people: Y.value,
                            pinned: O.value.attendeeIds,
                            "pinned-label": R.$t("本场参会人"),
                            names: n.detail.names,
                            hint: (ie) => o(ie, x.label) ? R.$t("（已指认给 {l}）", { l: o(ie, x.label) }) : "",
                            "aria-label": R.$t("选择发言人…"),
                            "data-test": `mm-speaker-pick-${x.label}`
                          }, null, 8, ["model-value", "onUpdate:modelValue", "people", "pinned", "pinned-label", "names", "hint", "aria-label", "data-test"]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !d[x.label] || u.value === x.label,
                            "data-test": `mm-speaker-save-${x.label}`,
                            onClick: (ie) => te(x.label)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(u.value === x.label ? "ri-loader-4-line spin" : "ri-check-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(R.$t("确认")),
                              1
                              /* TEXT */
                            )
                          ], 8, Lo)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : H(x.label) === "external" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (ie) => N[x.label] = ie,
                            type: "text",
                            class: "mm-sa__ext",
                            maxlength: "40",
                            placeholder: R.$t("称呼，例如「客户 王总」"),
                            "aria-label": R.$t("外部人员的称呼"),
                            "data-test": `mm-speaker-ext-input-${x.label}`,
                            onKeydown: e.withKeys((ie) => K(x.label, "external"), ["enter"])
                          }, null, 40, Fo), [
                            [e.vModelText, N[x.label]]
                          ]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !(N[x.label] || "").trim() || u.value === x.label,
                            "data-test": `mm-speaker-ext-save-${x.label}`,
                            onClick: (ie) => K(x.label, "external")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(u.value === x.label ? "ri-loader-4-line spin" : "ri-check-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(R.$t("确认")),
                              1
                              /* TEXT */
                            )
                          ], 8, Po)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode(
                            "span",
                            Uo,
                            e.toDisplayString(R.$t("不进纪要正文、不用确认")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm",
                            disabled: u.value === x.label,
                            "data-test": `mm-speaker-ign-save-${x.label}`,
                            onClick: (ie) => K(x.label, "ignored")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(u.value === x.label ? "ri-loader-4-line spin" : "ri-volume-mute-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(R.$t("标为无效")),
                              1
                              /* TEXT */
                            )
                          ], 8, Oo)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )),
                      v.value === x.label ? (e.openBlock(), e.createElementBlock(
                        "button",
                        {
                          key: 3,
                          type: "button",
                          class: "ss-link",
                          onClick: oe[2] || (oe[2] = (ie) => v.value = "")
                        },
                        e.toDisplayString(R.$t("取消")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock(
                    "span",
                    Ro,
                    e.toDisplayString(R.$t("未识别")),
                    1
                    /* TEXT */
                  ))
                ])
              ], 10, Vo))),
              128
              /* KEYED_FRAGMENT */
            )),
            B.value ? (e.openBlock(), e.createElementBlock("p", qo, [
              oe[5] || (oe[5] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-circle-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(R.$t("已导出 {name}（{n} 段，时长 {t}）", { name: B.value.name, n: B.value.segments, t: e.unref(we)(B.value.durationSec) })),
                1
                /* TEXT */
              ),
              B.value.note ? (e.openBlock(), e.createElementBlock(
                "small",
                Ko,
                e.toDisplayString(B.value.note),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])) : e.createCommentVNode("v-if", !0),
            $.value ? (e.openBlock(), e.createElementBlock("p", Ho, [
              oe[6] || (oe[6] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString($.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "small",
              Wo,
              e.toDisplayString(D.value ? R.$t("改给别人后，新的发言人要重新确认，其他人的确认保留；外部人员和杂音不用确认，也不会拿来学声纹。") : R.$t("只和本场参会人比对声纹；没来得及加进参会人的人也能直接选。客户、嘉宾等外部人员填个称呼即可；杂音、空调声标「无效」。全部指认完自动进入发言确认，系统通知每位员工发言人核对本人发言。")),
              1
              /* TEXT */
            )
          ],
          64
          /* STABLE_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0)
      ],
      2
      /* CLASS */
    ));
  }
}), Yo = /* @__PURE__ */ de(Go, [["__scopeId", "data-v-46e4d4f5"]]), Jo = {
  class: "mm-side",
  "data-test": "mm-decisions"
}, Qo = ["disabled"], Zo = ["disabled"], Xo = {
  key: 0,
  class: "ss-note warn mm-stale",
  "data-test": "mm-minutes-stale"
}, xo = ["disabled"], es = {
  key: 0,
  class: "ss-muted"
}, ts = {
  key: 1,
  class: "mm-decisions"
}, ls = { class: "mm-summary" }, ns = {
  key: 3,
  class: "ss-muted"
}, as = {
  key: 4,
  class: "ss-muted"
}, os = {
  key: 5,
  class: "ss-muted"
}, ss = {
  key: 2,
  class: "mm-mde",
  "data-test": "mm-minutes-editor"
}, rs = { class: "mm-mde__no" }, is = ["onUpdate:modelValue", "aria-label", "data-test"], cs = ["aria-label", "onClick"], ds = ["onUpdate:modelValue", "aria-label", "data-test"], ms = { class: "ss-actions" }, us = ["disabled"], ps = ["disabled"], vs = {
  key: 3,
  class: "ss-note"
}, ks = {
  key: 4,
  class: "ss-note danger"
}, gs = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesDraftSide",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(n, { emit: p }) {
    const l = n, m = p, E = e.computed(() => l.detail.meeting), r = e.computed(() => !["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"].includes(E.value.status)), c = e.computed(() => l.detail.my.isHost && l.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(E.value.status)), a = e.computed(() => l.detail.my.isHost && !r.value && l.detail.projectStatus === "active"), d = e.ref(!1), y = e.ref(""), N = e.ref(""), f = e.ref("");
    let u = 0;
    const b = e.reactive({ decisions: [], summary: ["", "", ""] });
    function B() {
      b.decisions = E.value.decisions.map((T) => ({ key: ++u, id: T.id, text: T.text })), b.summary = [0, 1, 2].map((T) => E.value.summaryLines[T] || ""), N.value = "", f.value = "", d.value = !0;
    }
    function g() {
      b.decisions.push({ key: ++u, text: "" });
    }
    async function v() {
      y.value = "save", N.value = "";
      try {
        await ee("meeting.minutes.save", {
          id: E.value.id,
          decisions: b.decisions.map((T) => ({ ...T.id ? { id: T.id } : {}, text: T.text })),
          summaryLines: b.summary.map((T) => T.trim()).filter(Boolean)
        }), d.value = !1, m("changed");
      } catch (T) {
        N.value = ae.errorMessage(T);
      } finally {
        y.value = "";
      }
    }
    async function $() {
      if (window.confirm(t.t("按现在的发言人和文字重新整理议题、决议和摘要？会覆盖现在的内容（包括你手改过的）。"))) {
        y.value = "ai", N.value = "", f.value = "";
        try {
          const T = await ee("meeting.minutes.reorganize", { id: E.value.id });
          f.value = T?.note || t.t("已重新整理"), m("changed");
        } catch (T) {
          N.value = ae.errorMessage(T);
        } finally {
          y.value = "";
        }
      }
    }
    return (T, O) => (e.openBlock(), e.createElementBlock("section", Jo, [
      e.createElementVNode("h5", null, [
        e.createTextVNode(
          e.toDisplayString(T.$t("AI 识别的决议事项")) + " ",
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(E.value.decisions.length),
          1
          /* TEXT */
        ),
        O[2] || (O[2] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        (c.value || a.value) && !d.value ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 0 },
          [
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link",
              disabled: !!y.value,
              "data-test": "mm-minutes-edit",
              onClick: B
            }, [
              O[1] || (O[1] = e.createElementVNode(
                "i",
                { class: "ri-pencil-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(T.$t("编辑")),
                1
                /* TEXT */
              )
            ], 8, Qo),
            c.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-link",
              disabled: !!y.value || !E.value.segments.length,
              "data-test": "mm-minutes-reorganize",
              onClick: $
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(y.value === "ai" ? "ri-loader-4-line spin" : "ri-sparkling-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(T.$t("AI 重新整理")),
                1
                /* TEXT */
              )
            ], 8, Zo)) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0)
      ]),
      c.value && E.value.minutesStale && !d.value ? (e.openBlock(), e.createElementBlock("p", Xo, [
        O[3] || (O[3] = e.createElementVNode(
          "i",
          { class: "ri-refresh-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(T.$t("发言人改过了，议题、决议和摘要里可能还写着原来的人，定稿前请 AI 重新整理或手动核对")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm primary",
          disabled: !!y.value || !E.value.segments.length,
          "data-test": "mm-minutes-stale-reorganize",
          onClick: $
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(y.value === "ai" ? "ri-loader-4-line spin" : "ri-sparkling-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(T.$t("AI 重新整理")),
            1
            /* TEXT */
          )
        ], 8, xo)
      ])) : e.createCommentVNode("v-if", !0),
      d.value ? (e.openBlock(), e.createElementBlock("div", ss, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(b.decisions, (D, A) => (e.openBlock(), e.createElementBlock("div", {
            key: D.key,
            class: "mm-mde__row"
          }, [
            e.createElementVNode(
              "span",
              rs,
              e.toDisplayString(A + 1),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("textarea", {
              "onUpdate:modelValue": (I) => D.text = I,
              rows: "2",
              "aria-label": T.$t("决议 {n}", { n: A + 1 }),
              "data-test": `mm-decision-input-${A}`
            }, null, 8, is), [
              [e.vModelText, D.text]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-mde__del",
              "aria-label": T.$t("删除这条决议"),
              onClick: (I) => b.decisions.splice(A, 1)
            }, [...O[4] || (O[4] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, cs)
          ]))),
          128
          /* KEYED_FRAGMENT */
        )),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-link",
          "data-test": "mm-decision-add",
          onClick: g
        }, [
          O[5] || (O[5] = e.createElementVNode(
            "i",
            { class: "ri-add-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(T.$t("加一条决议")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode(
          "h6",
          null,
          e.toDisplayString(T.$t("纪要摘要（最多 3 行）")),
          1
          /* TEXT */
        ),
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(b.summary, (D, A) => e.withDirectives((e.openBlock(), e.createElementBlock("input", {
            key: A,
            "onUpdate:modelValue": (I) => b.summary[A] = I,
            type: "text",
            maxlength: "200",
            "aria-label": T.$t("摘要第 {n} 行", { n: A + 1 }),
            "data-test": `mm-summary-input-${A}`
          }, null, 8, ds)), [
            [e.vModelText, b.summary[A]]
          ])),
          128
          /* KEYED_FRAGMENT */
        )),
        e.createElementVNode("div", ms, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn sm primary",
            disabled: !!y.value,
            "data-test": "mm-minutes-save",
            onClick: v
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(y.value === "save" ? "ri-loader-4-line spin" : "ri-check-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(T.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, us),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            disabled: !!y.value,
            onClick: O[0] || (O[0] = (D) => d.value = !1)
          }, e.toDisplayString(T.$t("取消")), 9, ps)
        ])
      ])) : (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          E.value.decisions.length ? (e.openBlock(), e.createElementBlock("ol", ts, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(E.value.decisions, (D, A) => (e.openBlock(), e.createElementBlock("li", {
                key: D.id
              }, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(A + 1),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(D.text),
                  1
                  /* TEXT */
                )
              ]))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])) : (e.openBlock(), e.createElementBlock(
            "p",
            es,
            e.toDisplayString(r.value ? T.$t("处理完成后在这里列出会上形成的决议") : T.$t("没有识别到决议事项")),
            1
            /* TEXT */
          )),
          E.value.summaryLines.length && (!r.value || c.value) ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 2 },
            [
              e.createElementVNode(
                "h6",
                null,
                e.toDisplayString(r.value ? T.$t("纪要摘要（草稿）") : T.$t("纪要摘要")),
                1
                /* TEXT */
              ),
              e.createElementVNode("ul", ls, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(E.value.summaryLines, (D, A) => (e.openBlock(), e.createElementBlock(
                    "li",
                    { key: A },
                    e.toDisplayString(D),
                    1
                    /* TEXT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ],
            64
            /* STABLE_FRAGMENT */
          )) : e.createCommentVNode("v-if", !0),
          c.value ? (e.openBlock(), e.createElementBlock(
            "small",
            ns,
            e.toDisplayString(T.$t("AI 初稿，定稿前请核对：决议会拆成任务，摘要会进纪要通知。发言人改过后可「AI 重新整理」。")),
            1
            /* TEXT */
          )) : r.value ? (e.openBlock(), e.createElementBlock(
            "small",
            as,
            e.toDisplayString(T.$t("终审通过后可选择「生成任务」或「无需生成任务」")),
            1
            /* TEXT */
          )) : a.value ? (e.openBlock(), e.createElementBlock(
            "small",
            os,
            e.toDisplayString(T.$t("纪要已定稿：发现错字可以编辑修正，已拆出的任务不跟着变。")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )),
      f.value ? (e.openBlock(), e.createElementBlock("p", vs, [
        O[6] || (O[6] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(f.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      N.value ? (e.openBlock(), e.createElementBlock("p", ks, [
        O[7] || (O[7] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(N.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), ys = /* @__PURE__ */ de(gs, [["__scopeId", "data-v-f9408fc6"]]), fs = ["data-test"], Es = ["placeholder", "aria-label", "data-test"], Ns = ["disabled", "data-test"], $s = {
  key: 1,
  class: "ss-note danger"
}, Vs = /* @__PURE__ */ e.defineComponent({
  __name: "SegmentSpeakerPicker",
  props: {
    detail: {},
    segmentId: {}
  },
  emits: ["done"],
  setup(n, { emit: p }) {
    const l = n, m = p, E = e.computed(() => l.detail.meeting), r = e.computed(() => E.value.segments.find((v) => v.id === l.segmentId)?.speakerLabel || ""), c = e.ref(`label:${r.value}`), a = e.ref(""), d = e.ref(!1), y = e.ref(""), N = e.ref({ depts: [], people: [] }), f = e.computed(() => {
      const v = E.value.speakers.map(($) => ({
        value: `label:${$.label}`,
        label: $.kind === "external" ? t.t("{name}（外部人员）", { name: $.externalName || $.label }) : $.kind === "ignored" ? t.t("无效 / 杂音") : $.personId ? `${at(l.detail, $.label)}（${$.label}）` : $.label,
        sub: $.personId && l.detail.names[$.personId]?.deptName || ""
      }));
      return v.push({ value: "external:", label: t.t("新的外部人员（客户 / 嘉宾）…"), sub: t.t("填称呼") }), E.value.speakers.some(($) => $.kind === "ignored") || v.push({ value: "ignored:", label: t.t("无效 / 杂音"), sub: t.t("不进纪要正文、不用确认") }), v;
    }), u = e.computed(() => E.value.speakers.filter((v) => !v.kind).map((v) => v.personId).filter(Boolean)), b = e.computed({
      get: () => c.value.startsWith("person:") ? c.value.slice(7) : c.value,
      set: (v) => {
        c.value = v ? /^(label|external|ignored):/.test(v) ? v : `person:${v}` : "";
      }
    }), B = e.computed(() => !c.value || c.value === `label:${r.value}` ? !1 : c.value === "external:" ? !!a.value.trim() : !0);
    async function g() {
      if (!B.value || d.value) return;
      const v = c.value.indexOf(":"), [$, T] = [c.value.slice(0, v), c.value.slice(v + 1)], O = $ === "label" ? { label: T } : $ === "external" ? { external: a.value.trim() } : $ === "ignored" ? { ignored: !0 } : { personId: T };
      d.value = !0, y.value = "";
      try {
        await ee("meeting.segment.speaker", { id: E.value.id, segmentId: l.segmentId, ...O }), m("done", !0);
      } catch (D) {
        y.value = ae.errorMessage(D);
      } finally {
        d.value = !1;
      }
    }
    return e.onMounted(async () => {
      try {
        N.value = await Re();
      } catch (v) {
        y.value = ae.errorMessage(v);
      }
    }), (v, $) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-ssp",
      "data-test": `mm-seg-speaker-${n.segmentId}`
    }, [
      e.createVNode(st, {
        modelValue: b.value,
        "onUpdate:modelValue": $[0] || ($[0] = (T) => b.value = T),
        class: "mm-ssp__select",
        people: N.value,
        extras: f.value,
        "extras-label": v.$t("本场发言人 / 非员工"),
        exclude: u.value,
        "aria-label": v.$t("这段的发言人"),
        "data-test": `mm-seg-speaker-pick-${n.segmentId}`
      }, null, 8, ["modelValue", "people", "extras", "extras-label", "exclude", "aria-label", "data-test"]),
      c.value === "external:" ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
        key: 0,
        "onUpdate:modelValue": $[1] || ($[1] = (T) => a.value = T),
        type: "text",
        class: "mm-ssp__ext",
        maxlength: "40",
        placeholder: v.$t("称呼，例如「客户 王总」"),
        "aria-label": v.$t("外部人员的称呼"),
        "data-test": `mm-seg-speaker-ext-${n.segmentId}`,
        onKeydown: e.withKeys(g, ["enter"])
      }, null, 40, Es)), [
        [e.vModelText, a.value]
      ]) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("button", {
        type: "button",
        class: "ss-btn sm primary",
        disabled: d.value || !B.value,
        "data-test": `mm-seg-speaker-save-${n.segmentId}`,
        onClick: g
      }, [
        e.createElementVNode(
          "i",
          {
            class: e.normalizeClass(d.value ? "ri-loader-4-line spin" : "ri-check-line")
          },
          null,
          2
          /* CLASS */
        ),
        e.createTextVNode(
          e.toDisplayString(v.$t("改给这个人")),
          1
          /* TEXT */
        )
      ], 8, Ns),
      e.createElementVNode(
        "button",
        {
          type: "button",
          class: "ss-link",
          onClick: $[2] || ($[2] = (T) => m("done", !1))
        },
        e.toDisplayString(v.$t("取消")),
        1
        /* TEXT */
      ),
      y.value ? (e.openBlock(), e.createElementBlock("p", $s, [
        $[3] || ($[3] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(y.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0)
    ], 8, fs));
  }
}), Ot = /* @__PURE__ */ de(Vs, [["__scopeId", "data-v-1a940a35"]]), bs = {
  class: "mm-min",
  "data-test": "mm-minutes"
}, hs = { class: "mm-min__bar" }, _s = {
  class: "mm-seg-switch",
  role: "tablist"
}, Bs = ["aria-selected"], Ss = ["aria-selected"], ws = {
  key: 0,
  class: "mm-seg-switch",
  role: "tablist"
}, Ds = ["aria-selected"], Cs = ["aria-selected"], Ts = { class: "ss-muted" }, Is = ["disabled"], Ms = {
  key: 0,
  class: "mm-min__empty"
}, As = ["data-test"], js = ["aria-expanded", "onClick"], zs = {
  key: 0,
  class: "mm-topic__body"
}, Ls = ["data-test"], Fs = ["aria-expanded", "data-test", "onClick"], Ps = ["data-test"], Us = ["data-test"], Os = { class: "mm-ctx__body" }, Rs = { class: "mm-seg__who" }, qs = { class: "mm-seg__name" }, Ks = ["title", "data-test", "onClick"], Hs = { key: 1 }, Ws = { class: "mm-ctx__text" }, Gs = { class: "mm-seg__body" }, Ys = { class: "mm-seg__who" }, Js = { class: "mm-seg__name" }, Qs = {
  key: 0,
  class: "mm-mini"
}, Zs = ["title", "data-test", "onClick"], Xs = { key: 2 }, xs = {
  key: 3,
  class: "mm-mini brand"
}, er = ["title"], tr = ["title"], lr = ["title", "data-test"], nr = ["data-test"], ar = { class: "ss-actions" }, or = ["disabled", "data-test", "onClick"], sr = {
  key: 2,
  class: "mm-seg__text"
}, rr = {
  key: 3,
  class: "mm-seg__return"
}, ir = ["placeholder", "data-test"], cr = ["disabled", "data-test", "onClick"], dr = {
  key: 0,
  class: "mm-seg__ops"
}, mr = ["data-test", "onClick"], ur = ["data-test", "onClick"], pr = ["data-test", "onClick"], vr = ["data-test", "onClick"], kr = ["data-test", "onClick"], gr = { class: "mm-timeline" }, yr = ["data-test"], fr = ["aria-expanded", "data-test", "onClick"], Er = ["data-test"], Nr = ["data-test"], $r = { class: "mm-ctx__body" }, Vr = { class: "mm-seg__who" }, br = { class: "mm-seg__name" }, hr = ["title", "data-test", "onClick"], _r = { key: 1 }, Br = { class: "mm-ctx__text" }, Sr = { class: "mm-seg__body" }, wr = { class: "mm-seg__who" }, Dr = { class: "mm-seg__name" }, Cr = {
  key: 0,
  class: "mm-mini"
}, Tr = ["title", "data-test", "onClick"], Ir = { key: 2 }, Mr = {
  key: 3,
  class: "mm-mini brand"
}, Ar = ["title"], jr = ["title"], zr = ["title", "data-test"], Lr = ["data-test"], Fr = { class: "ss-actions" }, Pr = ["disabled", "data-test", "onClick"], Ur = {
  key: 2,
  class: "mm-seg__text"
}, Or = {
  key: 3,
  class: "mm-seg__return"
}, Rr = ["placeholder", "data-test"], qr = ["disabled", "data-test", "onClick"], Kr = {
  key: 0,
  class: "mm-seg__ops"
}, Hr = ["data-test", "onClick"], Wr = ["data-test", "onClick"], Gr = ["data-test", "onClick"], Yr = ["data-test", "onClick"], Jr = ["data-test", "onClick"], Qr = {
  key: 3,
  class: "ss-note danger"
}, Zr = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesPanel",
  props: {
    detail: {},
    anchor: {},
    anchorSeq: {}
  },
  emits: ["changed"],
  setup(n, { emit: p }) {
    const l = n, m = p, E = Ve.useNotificationStore(), r = Me.useDialog(), c = e.ref("topic"), a = e.ref("all"), d = e.ref(/* @__PURE__ */ new Set()), y = e.ref(/* @__PURE__ */ new Set()), N = e.ref(""), f = e.ref(""), u = e.ref(""), b = e.ref(""), B = e.ref(""), g = e.ref(!1), v = e.ref(!1), $ = e.ref(""), T = e.computed(() => l.detail.meeting), O = e.computed(() => pe.value?.me?.person?.id), D = e.computed(() => new Map(T.value.segments.map((z) => [z.id, z]))), A = e.computed(() => Ll(l.detail)), I = e.computed(() => [...T.value.segments].sort((z, le) => z.start - le.start)), Y = e.computed(() => T.value.confirmations.find((z) => z.personId === O.value)), C = e.computed(() => T.value.segments.filter((z) => ot(l.detail, z.speakerLabel, O.value)).length), F = e.computed(() => zl(l.detail, O.value, 2)), V = e.computed(() => {
      const z = A.value.map((le, X) => ({ ...le, origIndex: X }));
      return a.value !== "mine" ? z : z.map((le) => {
        const X = le.segmentIds.filter((Z) => ye(Z));
        return { ...le, segmentIds: X, speakers: X.length ? [h(X[0])] : [] };
      }).filter((le) => le.segmentIds.length > 0);
    }), S = e.computed(() => a.value === "mine" ? I.value.filter((z) => ye(z.id)) : I.value), q = e.computed(() => T.value.status === "pending_review" && l.detail.my.isHost && l.detail.projectStatus === "active"), H = e.computed(() => l.detail.my.isHost && l.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(T.value.status)), ne = ["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"], P = e.computed(() => ne.includes(T.value.status)), o = e.computed(() => P.value && l.detail.my.isHost && l.detail.projectStatus === "active"), i = e.computed(() => T.value.files.some((z) => (z.kind === "audio" || z.kind === "video") && !!z.path)), k = e.computed(() => {
      if (a.value === "mine")
        return T.value.status === "pending_confirm" ? t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情，点「修改」编辑", { n: C.value }) : t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情", { n: C.value });
      const z = (T.value.topics || []).length, le = z ? t.t("AI 整理 · {n} 个议题", { n: z }) : t.t("AI 整理");
      return q.value ? `${le} · ${t.t("悬停段落可修改、退回或改发言人")}` : T.value.status === "pending_confirm" && l.detail.my.isHost ? `${le} · ${t.t("悬停段落可补全文字或改发言人")}` : T.value.status === "pending_confirm" && Y.value ? `${le} · ${t.t("悬停本人发言可补全、修改，或标「这段不是我」")}` : H.value ? `${le} · ${t.t("发言人认错了：悬停段落可改发言人")}` : o.value ? `${le} · ${t.t("纪要已定稿；发现错字可悬停段落修改")}` : P.value ? `${le} · ${t.t("纪要已定稿")}` : le;
    });
    function M(z) {
      return D.value.get(z)?.speakerLabel || "";
    }
    function h(z) {
      return at(l.detail, M(z));
    }
    function K(z) {
      return Al(l.detail, M(z));
    }
    const te = e.computed(() => l.detail.projectStatus === "active");
    function R(z) {
      return te.value && T.value.status === "pending_confirm" && !!Y.value && ye(z);
    }
    function oe(z) {
      const le = D.value.get(z)?.disputed;
      return !!le && le.by === O.value;
    }
    function x(z) {
      return H.value && !!D.value.get(z)?.disputed;
    }
    function ie(z) {
      return s(z) || _(z) || H.value || R(z) || x(z);
    }
    function ye(z) {
      return ot(l.detail, M(z), O.value);
    }
    function ve(z) {
      return F.value.get(z) || [];
    }
    function W(z) {
      return y.value.has(z);
    }
    function L(z) {
      const le = new Set(y.value);
      le.has(z) ? le.delete(z) : le.add(z), y.value = le;
    }
    function s(z) {
      return q.value || o.value ? !0 : T.value.status !== "pending_confirm" || l.detail.projectStatus !== "active" ? !1 : l.detail.my.isHost || ye(z);
    }
    function _(z) {
      if (!q.value) return !1;
      const le = Je(T.value, M(z));
      return !!le && T.value.confirmations.some((X) => X.personId === le);
    }
    function w(z) {
      return {
        class: ["mm-seg", {
          own: ye(z),
          hoverable: ie(z),
          hl: l.anchor === z,
          editing: N.value === z || u.value === z || B.value === z,
          ignored: Ml(T.value, M(z)),
          disputed: !!D.value.get(z)?.disputed
        }],
        "data-seg": z,
        "data-test": `mm-seg-${z}`
      };
    }
    function se(z) {
      return d.value.has(z);
    }
    function Ee(z) {
      const le = new Set(d.value);
      le.has(z) ? le.delete(z) : le.add(z), d.value = le;
    }
    const me = e.ref(""), Ne = e.ref(""), ge = /* @__PURE__ */ new Map();
    let ce = null, _e = 0, Se = !1;
    function Fe() {
      _e++, ce?.pause(), me.value = "", Ne.value = "";
    }
    function Ue(z) {
      return Ne.value === z ? "ri-loader-4-line spin" : me.value === z ? "ri-pause-fill" : "ri-play-fill";
    }
    async function U(z) {
      if (me.value === z && ce) {
        Fe();
        return;
      }
      Fe();
      const le = _e;
      Ne.value = z, $.value = "";
      try {
        const X = D.value.get(z), Z = `${T.value.id}:${z}:${X ? `${X.start}:${X.end}` : ""}`;
        let ue = ge.get(Z);
        if (!ue) {
          const Ct = await ee("meeting.segment.audio", { id: T.value.id, segmentId: z });
          if (Se || le !== _e) return;
          if (ue = Ct?.dataUrl || "", !ue) throw new Error(t.t("这段没有可播放的原声"));
          ge.size >= 30 && ge.delete(ge.keys().next().value), ge.set(Z, ue);
        }
        if (Se || le !== _e) return;
        if (ce || (ce = new Audio(), ce.onended = () => {
          me.value = "";
        }), ce.src = ue, await ce.play(), Se || le !== _e) {
          ce.pause();
          return;
        }
        me.value = z;
      } catch (X) {
        !Se && le === _e && ($.value = ae.errorMessage(X));
      } finally {
        !Se && le === _e && (Ne.value = "");
      }
    }
    e.onBeforeUnmount(() => {
      Se = !0, Fe(), ce = null;
    }), e.watch(
      [() => T.value.id, () => T.value.status, () => O.value || "", () => l.detail.my.isHost, () => Y.value?.status || "", () => C.value > 0],
      ([z, le, X], Z) => {
        a.value = jl(l.detail, O.value) ? "mine" : "all", !Z || Z[0] !== z || Z[2] !== X ? (y.value = /* @__PURE__ */ new Set(), N.value = "", u.value = "", B.value = "", Z && Z[0] !== z && Fe()) : Z[1] !== le && (N.value = "", u.value = "", B.value = "");
      },
      { immediate: !0 }
    ), e.watch([() => V.value.map((z) => z.id).join("|"), a], () => {
      if (a.value === "mine") {
        d.value = new Set(V.value.map((X) => X.id));
        return;
      }
      const z = V.value[0]?.id, le = new Set([...d.value].filter((X) => V.value.some((Z) => Z.id === X)));
      !le.size && z && le.add(z), d.value = le;
    }, { immediate: !0 }), e.watch([() => l.anchor, () => l.anchorSeq], async () => {
      const z = l.anchor;
      if (!z || !D.value.has(z)) return;
      a.value === "mine" && !ye(z) && (a.value = "all");
      const le = V.value.find((ue) => ue.segmentIds.includes(z));
      le && !d.value.has(le.id) && (d.value = /* @__PURE__ */ new Set([...d.value, le.id])), await e.nextTick();
      const X = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(z) : z.replace(/["\\]/g, "\\$&");
      document.querySelector(`[data-seg="${X}"]`)?.scrollIntoView?.({ block: "center", behavior: "smooth" });
    }, { immediate: !0 });
    async function G() {
      if (!v.value) {
        v.value = !0, $.value = "";
        try {
          const z = await ee("meeting.exportAudio", { id: T.value.id });
          z && E.success(t.t("已导出：{name}", { name: z.name }));
        } catch (z) {
          $.value = ae.errorMessage(z), E.error(ae.errorMessage(z));
        } finally {
          v.value = !1;
        }
      }
    }
    function Q(z) {
      N.value = "", u.value = "", B.value = z;
    }
    function ke(z) {
      B.value = "", z && m("changed");
    }
    function be(z) {
      B.value = "", u.value = "", N.value = z, f.value = D.value.get(z)?.text || "";
    }
    function He(z) {
      N.value = "", B.value = "", u.value = z, b.value = "";
    }
    async function j(z) {
      const le = f.value.trim();
      if (!(!le || g.value)) {
        g.value = !0, $.value = "";
        try {
          await ee("meeting.segment.edit", { id: T.value.id, segmentId: z, text: le }), N.value = "", m("changed");
        } catch (X) {
          $.value = ae.errorMessage(X);
        } finally {
          g.value = !1;
        }
      }
    }
    async function J(z) {
      if (g.value) return;
      const le = oe(z);
      let X = "";
      if (!le) {
        const Z = await r.prompt({
          title: t.t("这段不是我说的"),
          message: t.t("这段不是你说的？会退回给主持人改发言人，处理前不算进你的确认。可以写一句说明（可不填）："),
          confirmLabel: t.t("退回主持人")
        });
        if (Z === null) return;
        X = Z.trim();
      }
      g.value = !0, $.value = "";
      try {
        await ee("meeting.segment.dispute", { id: T.value.id, segmentId: z, ...le ? { withdraw: !0 } : { note: X } }), E.success(le ? t.t("已撤回") : t.t("已退回主持人处理")), m("changed");
      } catch (Z) {
        $.value = ae.errorMessage(Z);
      } finally {
        g.value = !1;
      }
    }
    async function re(z) {
      if (g.value) return;
      const le = Je(T.value, M(z)), X = le && l.detail.names[le]?.name || "";
      if (window.confirm(t.t("核实过了，这段就是 {name} 说的？{name} 需要重新确认本人发言。", { name: X }))) {
        g.value = !0, $.value = "";
        try {
          await ee("meeting.segment.dispute.keep", { id: T.value.id, segmentId: z }), m("changed");
        } catch (Z) {
          $.value = ae.errorMessage(Z);
        } finally {
          g.value = !1;
        }
      }
    }
    async function $e(z) {
      const le = Je(T.value, M(z));
      if (!le || g.value) return;
      const X = l.detail.names[le]?.name || "";
      if (window.confirm(t.t("把这段退回给 {name} 重新确认？只有 {name} 需要重新确认。", { name: X }))) {
        g.value = !0, $.value = "";
        try {
          await ee("meeting.review.return", { id: T.value.id, personId: le, note: b.value.trim() }), u.value = "", m("changed");
        } catch (Z) {
          $.value = ae.errorMessage(Z);
        } finally {
          g.value = !1;
        }
      }
    }
    return (z, le) => (e.openBlock(), e.createElementBlock("section", bs, [
      e.createElementVNode("div", hs, [
        e.createElementVNode("div", _s, [
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: c.value === "topic" }),
            "aria-selected": c.value === "topic",
            "data-test": "mm-minutes-topic",
            onClick: le[0] || (le[0] = (X) => c.value = "topic")
          }, e.toDisplayString(z.$t("按议题")), 11, Bs),
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: c.value === "timeline" }),
            "aria-selected": c.value === "timeline",
            "data-test": "mm-minutes-timeline",
            onClick: le[1] || (le[1] = (X) => c.value = "timeline")
          }, e.toDisplayString(z.$t("按时间线")), 11, Ss)
        ]),
        C.value > 0 ? (e.openBlock(), e.createElementBlock("div", ws, [
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: a.value === "mine" }),
            "aria-selected": a.value === "mine",
            "data-test": "mm-minutes-mine",
            onClick: le[2] || (le[2] = (X) => a.value = "mine")
          }, e.toDisplayString(z.$t("我的发言 {n}", { n: C.value })), 11, Ds),
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: a.value === "all" }),
            "aria-selected": a.value === "all",
            "data-test": "mm-minutes-all",
            onClick: le[3] || (le[3] = (X) => a.value = "all")
          }, e.toDisplayString(z.$t("全部发言")), 11, Cs)
        ])) : e.createCommentVNode("v-if", !0),
        e.createElementVNode(
          "span",
          Ts,
          e.toDisplayString(k.value),
          1
          /* TEXT */
        ),
        le[12] || (le[12] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        i.value ? (e.openBlock(), e.createElementBlock("button", {
          key: 1,
          type: "button",
          class: "ss-btn sm",
          disabled: v.value,
          "data-test": "mm-minutes-export-audio",
          onClick: G
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(v.value ? "ri-loader-4-line spin" : "ri-download-2-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(z.$t("导出录音")),
            1
            /* TEXT */
          )
        ], 8, Is)) : e.createCommentVNode("v-if", !0)
      ]),
      T.value.segments.length ? c.value === "topic" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createCommentVNode(" 按议题 "),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(V.value, (X) => (e.openBlock(), e.createElementBlock("div", {
              key: X.id,
              class: e.normalizeClass(["mm-topic", { open: se(X.id) }]),
              "data-test": `mm-topic-${X.id}`
            }, [
              e.createElementVNode("button", {
                type: "button",
                class: "mm-topic__head",
                "aria-expanded": se(X.id),
                onClick: (Z) => Ee(X.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(se(X.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(X.id === "__rest" ? X.title : z.$t("议题{n} · {title}", { n: e.unref(Sl)(X.origIndex), title: X.title })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("small", null, [
                  e.createTextVNode(
                    e.toDisplayString(z.$t("{n} 段", { n: X.segmentIds.length })),
                    1
                    /* TEXT */
                  ),
                  !se(X.id) && X.speakers.length ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        " · " + e.toDisplayString(X.speakers.join(e.unref(t.listSeparator)())),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ], 8, js),
              se(X.id) ? (e.openBlock(), e.createElementBlock("div", zs, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(X.segmentIds, (Z) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: Z },
                    [
                      a.value === "mine" && ve(Z).length ? (e.openBlock(), e.createElementBlock("div", {
                        key: 0,
                        class: "mm-ctx",
                        "data-test": `mm-ctx-${Z}`
                      }, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "mm-ctx__btn",
                          "aria-expanded": W(Z),
                          "data-test": `mm-ctx-toggle-${Z}`,
                          onClick: (ue) => L(Z)
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(W(Z) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(W(Z) ? z.$t("收起前情（{n} 条上文）", { n: ve(Z).length }) : z.$t("展开前情（{n} 条上文）", { n: ve(Z).length })),
                            1
                            /* TEXT */
                          )
                        ], 8, Fs),
                        W(Z) ? (e.openBlock(), e.createElementBlock("div", {
                          key: 0,
                          class: "mm-ctx__list",
                          "data-test": `mm-ctx-list-${Z}`
                        }, [
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(ve(Z), (ue) => (e.openBlock(), e.createElementBlock("div", {
                              key: ue.id,
                              class: "mm-ctx__item",
                              "data-test": `mm-ctx-seg-${ue.id}`
                            }, [
                              e.createElementVNode(
                                "span",
                                {
                                  class: "mm-av xs",
                                  style: e.normalizeStyle({ background: e.unref(fe)(h(ue.id)).color })
                                },
                                e.toDisplayString(e.unref(fe)(h(ue.id)).text),
                                5
                                /* TEXT, STYLE */
                              ),
                              e.createElementVNode("div", Os, [
                                e.createElementVNode("div", Rs, [
                                  e.createElementVNode(
                                    "span",
                                    qs,
                                    e.toDisplayString(h(ue.id)),
                                    1
                                    /* TEXT */
                                  ),
                                  i.value ? (e.openBlock(), e.createElementBlock("button", {
                                    key: 0,
                                    type: "button",
                                    class: e.normalizeClass(["mm-play", { on: me.value === ue.id }]),
                                    title: me.value === ue.id ? z.$t("暂停") : z.$t("播放这段原声"),
                                    "data-test": `mm-ctx-play-${ue.id}`,
                                    onClick: (Ct) => U(ue.id)
                                  }, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass(Ue(ue.id))
                                      },
                                      null,
                                      2
                                      /* CLASS */
                                    ),
                                    e.createElementVNode(
                                      "time",
                                      null,
                                      e.toDisplayString(e.unref(we)(ue.start)),
                                      1
                                      /* TEXT */
                                    )
                                  ], 10, Ks)) : (e.openBlock(), e.createElementBlock(
                                    "time",
                                    Hs,
                                    e.toDisplayString(e.unref(we)(ue.start)),
                                    1
                                    /* TEXT */
                                  ))
                                ]),
                                e.createElementVNode(
                                  "p",
                                  Ws,
                                  e.toDisplayString(ue.text),
                                  1
                                  /* TEXT */
                                )
                              ])
                            ], 8, Us))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ], 8, Ps)) : e.createCommentVNode("v-if", !0)
                      ], 8, Ls)) : e.createCommentVNode("v-if", !0),
                      D.value.get(Z) ? (e.openBlock(), e.createElementBlock(
                        "div",
                        e.mergeProps({
                          key: 1,
                          ref_for: !0
                        }, w(Z)),
                        [
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(fe)(h(Z)).color })
                            },
                            e.toDisplayString(e.unref(fe)(h(Z)).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode("div", Gs, [
                            e.createElementVNode("div", Ys, [
                              e.createElementVNode(
                                "span",
                                Js,
                                e.toDisplayString(h(Z)),
                                1
                                /* TEXT */
                              ),
                              K(Z) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Qs,
                                e.toDisplayString(K(Z)),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              i.value ? (e.openBlock(), e.createElementBlock("button", {
                                key: 1,
                                type: "button",
                                class: e.normalizeClass(["mm-play", { on: me.value === Z }]),
                                title: me.value === Z ? z.$t("暂停") : z.$t("播放这段原声"),
                                "data-test": `mm-seg-play-${Z}`,
                                onClick: (ue) => U(Z)
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(Ue(Z))
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createElementVNode(
                                  "time",
                                  null,
                                  e.toDisplayString(e.unref(we)(D.value.get(Z).start)),
                                  1
                                  /* TEXT */
                                )
                              ], 10, Zs)) : (e.openBlock(), e.createElementBlock(
                                "time",
                                Xs,
                                e.toDisplayString(e.unref(we)(D.value.get(Z).start)),
                                1
                                /* TEXT */
                              )),
                              ye(Z) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                xs,
                                e.toDisplayString(z.$t("本人")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              D.value.get(Z).originalText !== void 0 && D.value.get(Z).originalText !== D.value.get(Z).text ? (e.openBlock(), e.createElementBlock("span", {
                                key: 4,
                                class: "mm-mini",
                                title: z.$t("原文：{t}", { t: D.value.get(Z).originalText || "" })
                              }, e.toDisplayString(z.$t("已修改")), 9, er)) : e.createCommentVNode("v-if", !0),
                              D.value.get(Z).originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                                key: 5,
                                class: "mm-mini",
                                title: z.$t("识别时是 {l}", { l: D.value.get(Z).originalSpeakerLabel })
                              }, e.toDisplayString(z.$t("已改发言人")), 9, tr)) : e.createCommentVNode("v-if", !0),
                              D.value.get(Z).disputed ? (e.openBlock(), e.createElementBlock("span", {
                                key: 6,
                                class: "mm-mini warn",
                                title: D.value.get(Z).disputed.note || "",
                                "data-test": `mm-seg-disputed-${Z}`
                              }, e.toDisplayString(z.$t("发言人说不是本人")), 9, lr)) : e.createCommentVNode("v-if", !0)
                            ]),
                            B.value === Z && H.value ? (e.openBlock(), e.createBlock(Ot, {
                              key: 0,
                              detail: n.detail,
                              "segment-id": Z,
                              onDone: ke
                            }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                            N.value === Z && s(Z) ? (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              { key: 1 },
                              [
                                e.withDirectives(e.createElementVNode("textarea", {
                                  "onUpdate:modelValue": le[4] || (le[4] = (ue) => f.value = ue),
                                  class: "mm-seg__edit",
                                  rows: "3",
                                  "data-test": `mm-seg-edit-${Z}`
                                }, null, 8, nr), [
                                  [e.vModelText, f.value]
                                ]),
                                e.createElementVNode("div", ar, [
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "ss-btn sm primary",
                                    disabled: g.value || !f.value.trim(),
                                    "data-test": `mm-seg-save-${Z}`,
                                    onClick: (ue) => j(Z)
                                  }, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass(g.value ? "ri-loader-4-line spin" : "ri-check-line")
                                      },
                                      null,
                                      2
                                      /* CLASS */
                                    ),
                                    e.createTextVNode(
                                      e.toDisplayString(z.$t("保存")),
                                      1
                                      /* TEXT */
                                    )
                                  ], 8, or),
                                  e.createElementVNode(
                                    "button",
                                    {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: le[5] || (le[5] = (ue) => N.value = "")
                                    },
                                    e.toDisplayString(z.$t("取消")),
                                    1
                                    /* TEXT */
                                  )
                                ])
                              ],
                              64
                              /* STABLE_FRAGMENT */
                            )) : (e.openBlock(), e.createElementBlock(
                              "p",
                              sr,
                              e.toDisplayString(D.value.get(Z).text),
                              1
                              /* TEXT */
                            )),
                            u.value === Z && _(Z) ? (e.openBlock(), e.createElementBlock("div", rr, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": le[6] || (le[6] = (ue) => b.value = ue),
                                type: "text",
                                placeholder: z.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                                "data-test": `mm-seg-return-note-${Z}`
                              }, null, 8, ir), [
                                [e.vModelText, b.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm danger",
                                disabled: g.value,
                                "data-test": `mm-seg-return-ok-${Z}`,
                                onClick: (ue) => $e(Z)
                              }, e.toDisplayString(z.$t("确认退回")), 9, cr),
                              e.createElementVNode(
                                "button",
                                {
                                  type: "button",
                                  class: "ss-link",
                                  onClick: le[7] || (le[7] = (ue) => u.value = "")
                                },
                                e.toDisplayString(z.$t("取消")),
                                1
                                /* TEXT */
                              )
                            ])) : e.createCommentVNode("v-if", !0)
                          ]),
                          N.value !== Z && u.value !== Z && B.value !== Z && ie(Z) ? (e.openBlock(), e.createElementBlock("div", dr, [
                            x(Z) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-keep-${Z}`,
                              onClick: (ue) => re(Z)
                            }, [
                              le[13] || (le[13] = e.createElementVNode(
                                "i",
                                { class: "ri-user-follow-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(z.$t("确认就是本人")),
                                1
                                /* TEXT */
                              )
                            ], 8, mr)) : e.createCommentVNode("v-if", !0),
                            H.value ? (e.openBlock(), e.createElementBlock("button", {
                              key: 1,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-move-${Z}`,
                              onClick: (ue) => Q(Z)
                            }, [
                              le[14] || (le[14] = e.createElementVNode(
                                "i",
                                { class: "ri-user-shared-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(z.$t("改发言人")),
                                1
                                /* TEXT */
                              )
                            ], 8, ur)) : e.createCommentVNode("v-if", !0),
                            s(Z) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 2,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-modify-${Z}`,
                              onClick: (ue) => be(Z)
                            }, [
                              le[15] || (le[15] = e.createElementVNode(
                                "i",
                                { class: "ri-pencil-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(z.$t("修改")),
                                1
                                /* TEXT */
                              )
                            ], 8, pr)) : e.createCommentVNode("v-if", !0),
                            R(Z) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 3,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-dispute-${Z}`,
                              onClick: (ue) => J(Z)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(oe(Z) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(oe(Z) ? z.$t("撤回「不是我」") : z.$t("这段不是我")),
                                1
                                /* TEXT */
                              )
                            ], 8, vr)) : e.createCommentVNode("v-if", !0),
                            _(Z) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 4,
                              type: "button",
                              class: "mm-op danger",
                              "data-test": `mm-seg-return-${Z}`,
                              onClick: (ue) => He(Z)
                            }, e.toDisplayString(z.$t("退回给发言人")), 9, kr)) : e.createCommentVNode("v-if", !0)
                          ])) : e.createCommentVNode("v-if", !0)
                        ],
                        16
                        /* FULL_PROPS */
                      )) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0)
            ], 10, As))),
            128
            /* KEYED_FRAGMENT */
          ))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 按时间线 "),
          e.createElementVNode("div", gr, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(S.value, (X) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: X.id
                },
                [
                  a.value === "mine" && ve(X.id).length ? (e.openBlock(), e.createElementBlock("div", {
                    key: 0,
                    class: "mm-ctx",
                    "data-test": `mm-ctx-${X.id}`
                  }, [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "mm-ctx__btn",
                      "aria-expanded": W(X.id),
                      "data-test": `mm-ctx-toggle-${X.id}`,
                      onClick: (Z) => L(X.id)
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(W(X.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(W(X.id) ? z.$t("收起前情（{n} 条上文）", { n: ve(X.id).length }) : z.$t("展开前情（{n} 条上文）", { n: ve(X.id).length })),
                        1
                        /* TEXT */
                      )
                    ], 8, fr),
                    W(X.id) ? (e.openBlock(), e.createElementBlock("div", {
                      key: 0,
                      class: "mm-ctx__list",
                      "data-test": `mm-ctx-list-${X.id}`
                    }, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(ve(X.id), (Z) => (e.openBlock(), e.createElementBlock("div", {
                          key: Z.id,
                          class: "mm-ctx__item",
                          "data-test": `mm-ctx-seg-${Z.id}`
                        }, [
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av xs",
                              style: e.normalizeStyle({ background: e.unref(fe)(h(Z.id)).color })
                            },
                            e.toDisplayString(e.unref(fe)(h(Z.id)).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode("div", $r, [
                            e.createElementVNode("div", Vr, [
                              e.createElementVNode(
                                "span",
                                br,
                                e.toDisplayString(h(Z.id)),
                                1
                                /* TEXT */
                              ),
                              i.value ? (e.openBlock(), e.createElementBlock("button", {
                                key: 0,
                                type: "button",
                                class: e.normalizeClass(["mm-play", { on: me.value === Z.id }]),
                                title: me.value === Z.id ? z.$t("暂停") : z.$t("播放这段原声"),
                                "data-test": `mm-ctx-play-${Z.id}`,
                                onClick: (ue) => U(Z.id)
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(Ue(Z.id))
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createElementVNode(
                                  "time",
                                  null,
                                  e.toDisplayString(e.unref(we)(Z.start)),
                                  1
                                  /* TEXT */
                                )
                              ], 10, hr)) : (e.openBlock(), e.createElementBlock(
                                "time",
                                _r,
                                e.toDisplayString(e.unref(we)(Z.start)),
                                1
                                /* TEXT */
                              ))
                            ]),
                            e.createElementVNode(
                              "p",
                              Br,
                              e.toDisplayString(Z.text),
                              1
                              /* TEXT */
                            )
                          ])
                        ], 8, Nr))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ], 8, Er)) : e.createCommentVNode("v-if", !0)
                  ], 8, yr)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode(
                    "div",
                    e.mergeProps({ ref_for: !0 }, w(X.id)),
                    [
                      e.createElementVNode(
                        "span",
                        {
                          class: "mm-av",
                          style: e.normalizeStyle({ background: e.unref(fe)(h(X.id)).color })
                        },
                        e.toDisplayString(e.unref(fe)(h(X.id)).text),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode("div", Sr, [
                        e.createElementVNode("div", wr, [
                          e.createElementVNode(
                            "span",
                            Dr,
                            e.toDisplayString(h(X.id)),
                            1
                            /* TEXT */
                          ),
                          K(X.id) ? (e.openBlock(), e.createElementBlock(
                            "span",
                            Cr,
                            e.toDisplayString(K(X.id)),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          i.value ? (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: e.normalizeClass(["mm-play", { on: me.value === X.id }]),
                            title: me.value === X.id ? z.$t("暂停") : z.$t("播放这段原声"),
                            "data-test": `mm-seg-play-${X.id}`,
                            onClick: (Z) => U(X.id)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(Ue(X.id))
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createElementVNode(
                              "time",
                              null,
                              e.toDisplayString(e.unref(we)(X.start)),
                              1
                              /* TEXT */
                            )
                          ], 10, Tr)) : (e.openBlock(), e.createElementBlock(
                            "time",
                            Ir,
                            e.toDisplayString(e.unref(we)(X.start)),
                            1
                            /* TEXT */
                          )),
                          ye(X.id) ? (e.openBlock(), e.createElementBlock(
                            "span",
                            Mr,
                            e.toDisplayString(z.$t("本人")),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          X.originalText !== void 0 && X.originalText !== X.text ? (e.openBlock(), e.createElementBlock("span", {
                            key: 4,
                            class: "mm-mini",
                            title: z.$t("原文：{t}", { t: X.originalText || "" })
                          }, e.toDisplayString(z.$t("已修改")), 9, Ar)) : e.createCommentVNode("v-if", !0),
                          X.originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                            key: 5,
                            class: "mm-mini",
                            title: z.$t("识别时是 {l}", { l: X.originalSpeakerLabel })
                          }, e.toDisplayString(z.$t("已改发言人")), 9, jr)) : e.createCommentVNode("v-if", !0),
                          X.disputed ? (e.openBlock(), e.createElementBlock("span", {
                            key: 6,
                            class: "mm-mini warn",
                            title: X.disputed.note || "",
                            "data-test": `mm-seg-disputed-${X.id}`
                          }, e.toDisplayString(z.$t("发言人说不是本人")), 9, zr)) : e.createCommentVNode("v-if", !0)
                        ]),
                        B.value === X.id && H.value ? (e.openBlock(), e.createBlock(Ot, {
                          key: 0,
                          detail: n.detail,
                          "segment-id": X.id,
                          onDone: ke
                        }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                        N.value === X.id && s(X.id) ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 1 },
                          [
                            e.withDirectives(e.createElementVNode("textarea", {
                              "onUpdate:modelValue": le[8] || (le[8] = (Z) => f.value = Z),
                              class: "mm-seg__edit",
                              rows: "3",
                              "data-test": `mm-seg-edit-${X.id}`
                            }, null, 8, Lr), [
                              [e.vModelText, f.value]
                            ]),
                            e.createElementVNode("div", Fr, [
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm primary",
                                disabled: g.value || !f.value.trim(),
                                "data-test": `mm-seg-save-${X.id}`,
                                onClick: (Z) => j(X.id)
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(g.value ? "ri-loader-4-line spin" : "ri-check-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(z.$t("保存")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, Pr),
                              e.createElementVNode(
                                "button",
                                {
                                  type: "button",
                                  class: "ss-link",
                                  onClick: le[9] || (le[9] = (Z) => N.value = "")
                                },
                                e.toDisplayString(z.$t("取消")),
                                1
                                /* TEXT */
                              )
                            ])
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : (e.openBlock(), e.createElementBlock(
                          "p",
                          Ur,
                          e.toDisplayString(X.text),
                          1
                          /* TEXT */
                        )),
                        u.value === X.id && _(X.id) ? (e.openBlock(), e.createElementBlock("div", Or, [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": le[10] || (le[10] = (Z) => b.value = Z),
                            type: "text",
                            placeholder: z.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                            "data-test": `mm-seg-return-note-${X.id}`
                          }, null, 8, Rr), [
                            [e.vModelText, b.value]
                          ]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm danger",
                            disabled: g.value,
                            "data-test": `mm-seg-return-ok-${X.id}`,
                            onClick: (Z) => $e(X.id)
                          }, e.toDisplayString(z.$t("确认退回")), 9, qr),
                          e.createElementVNode(
                            "button",
                            {
                              type: "button",
                              class: "ss-link",
                              onClick: le[11] || (le[11] = (Z) => u.value = "")
                            },
                            e.toDisplayString(z.$t("取消")),
                            1
                            /* TEXT */
                          )
                        ])) : e.createCommentVNode("v-if", !0)
                      ]),
                      N.value !== X.id && u.value !== X.id && B.value !== X.id && ie(X.id) ? (e.openBlock(), e.createElementBlock("div", Kr, [
                        x(X.id) ? (e.openBlock(), e.createElementBlock("button", {
                          key: 0,
                          type: "button",
                          class: "mm-op",
                          "data-test": `mm-seg-keep-${X.id}`,
                          onClick: (Z) => re(X.id)
                        }, [
                          le[16] || (le[16] = e.createElementVNode(
                            "i",
                            { class: "ri-user-follow-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(z.$t("确认就是本人")),
                            1
                            /* TEXT */
                          )
                        ], 8, Hr)) : e.createCommentVNode("v-if", !0),
                        H.value ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "mm-op",
                          "data-test": `mm-seg-move-${X.id}`,
                          onClick: (Z) => Q(X.id)
                        }, [
                          le[17] || (le[17] = e.createElementVNode(
                            "i",
                            { class: "ri-user-shared-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(z.$t("改发言人")),
                            1
                            /* TEXT */
                          )
                        ], 8, Wr)) : e.createCommentVNode("v-if", !0),
                        s(X.id) ? (e.openBlock(), e.createElementBlock("button", {
                          key: 2,
                          type: "button",
                          class: "mm-op",
                          "data-test": `mm-seg-modify-${X.id}`,
                          onClick: (Z) => be(X.id)
                        }, [
                          le[18] || (le[18] = e.createElementVNode(
                            "i",
                            { class: "ri-pencil-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(z.$t("修改")),
                            1
                            /* TEXT */
                          )
                        ], 8, Gr)) : e.createCommentVNode("v-if", !0),
                        R(X.id) ? (e.openBlock(), e.createElementBlock("button", {
                          key: 3,
                          type: "button",
                          class: "mm-op",
                          "data-test": `mm-seg-dispute-${X.id}`,
                          onClick: (Z) => J(X.id)
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(oe(X.id) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createTextVNode(
                            e.toDisplayString(oe(X.id) ? z.$t("撤回「不是我」") : z.$t("这段不是我")),
                            1
                            /* TEXT */
                          )
                        ], 8, Yr)) : e.createCommentVNode("v-if", !0),
                        _(X.id) ? (e.openBlock(), e.createElementBlock("button", {
                          key: 4,
                          type: "button",
                          class: "mm-op danger",
                          "data-test": `mm-seg-return-${X.id}`,
                          onClick: (Z) => He(X.id)
                        }, e.toDisplayString(z.$t("退回给发言人")), 9, Jr)) : e.createCommentVNode("v-if", !0)
                      ])) : e.createCommentVNode("v-if", !0)
                    ],
                    16
                    /* FULL_PROPS */
                  )
                ],
                64
                /* STABLE_FRAGMENT */
              ))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ],
        2112
        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        Ms,
        e.toDisplayString(z.$t("还没有纪要内容：上传会议文件、处理完成后在这里按议题整理")),
        1
        /* TEXT */
      )),
      $.value ? (e.openBlock(), e.createElementBlock("p", Qr, [
        le[19] || (le[19] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString($.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Xr = /* @__PURE__ */ de(Zr, [["__scopeId", "data-v-19373feb"]]), yt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/markdown.ts"];
if (!yt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/markdown.ts");
yt.default;
const xr = {
  class: "mm-plan",
  "data-test": "mm-plan"
}, ei = {
  key: 0,
  class: "mm-plan__empty"
}, ti = { class: "mm-plan__head" }, li = { class: "ss-muted" }, ni = {
  key: 0,
  class: "ss-chip ok"
}, ai = {
  key: 0,
  class: "mm-plan__owner",
  "data-test": "mm-plan-owner"
}, oi = ["disabled"], si = {
  key: 1,
  class: "ss-note"
}, ri = {
  key: 2,
  class: "ss-note"
}, ii = { class: "mm-plan__summary" }, ci = { class: "mm-plan__sumhead" }, di = ["innerHTML"], mi = {
  key: 2,
  class: "ss-muted"
}, ui = { class: "mm-plan__sumhead" }, pi = { class: "ss-muted" }, vi = { class: "ss-table-wrap" }, ki = {
  key: 0,
  class: "c-del"
}, gi = { key: 0 }, yi = ["data-test"], fi = { class: "num" }, Ei = ["onUpdate:modelValue"], Ni = { value: "" }, $i = ["value"], Vi = { key: 1 }, bi = { class: "wrap" }, hi = ["onUpdate:modelValue", "placeholder"], _i = { key: 1 }, Bi = {
  key: 2,
  class: "mm-plan__from"
}, Si = { class: "wrap" }, wi = ["onUpdate:modelValue", "placeholder"], Di = { key: 1 }, Ci = ["onUpdate:modelValue", "data-test"], Ti = { key: 1 }, Ii = {
  key: 2,
  class: "mm-plan__warn"
}, Mi = { class: "mm-plan__to" }, Ai = {
  key: 0,
  class: "mm-plan__warn"
}, ji = { key: 0 }, zi = ["title"], Li = { key: 2 }, Fi = { key: 0 }, Pi = ["title", "onClick"], Ui = { key: 0 }, Oi = ["colspan"], Ri = {
  key: 3,
  class: "mm-plan__problems"
}, qi = {
  key: 4,
  class: "ss-actions"
}, Ki = ["disabled"], Hi = ["disabled"], Wi = ["disabled"], Gi = {
  key: 2,
  class: "ss-note danger"
}, Yi = /* @__PURE__ */ e.defineComponent({
  __name: "PlanPanel",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(n, { emit: p }) {
    const l = n, m = p, E = Ve.useNotificationStore(), r = e.ref({ depts: [], people: [] }), c = e.ref([]), a = e.ref(""), d = e.ref(!1), y = e.ref(!1), N = e.ref(!1), f = e.ref([]), u = e.ref(""), b = e.ref(""), B = mt(Date.now()), g = e.computed(() => l.detail.meeting), v = e.computed(() => g.value.plan), $ = e.computed(() => g.value.status === "plan_confirm" && l.detail.my.isPlanOwner), T = e.computed(() => l.detail.my.isHost && (g.value.status === "pending_owner" || g.value.status === "plan_confirm"));
    function O(h) {
      return l.detail.names[h]?.name || r.value.people.find((K) => K.id === h)?.name || h;
    }
    function D(h) {
      return r.value.depts.find((K) => K.id === h)?.name || h || "-";
    }
    function A(h) {
      const K = r.value.depts.find((R) => R.id === h)?.leaderIds?.[0], te = K ? r.value.people.find((R) => R.id === K) : void 0;
      return te && !te.left ? te.name : "";
    }
    function I(h) {
      return h ? r.value.people.filter((K) => K.deptId === h && !K.left).map((K) => K.id) : [];
    }
    function Y(h) {
      return h.assigneeId ? O(h.assigneeId) : A(h.deptId);
    }
    function C(h, K) {
      K ? h.assigneeId = K : delete h.assigneeId, d.value = !0;
    }
    function F(h) {
      return h ? g.value.decisions.findIndex((K) => K.id === h) + 1 : 0;
    }
    function V() {
      c.value = (v.value?.items || []).map((h) => ({ ...h })), a.value = v.value?.summary || "", d.value = !1, y.value = !1, N.value = !1;
    }
    e.watch(v, () => {
      d.value || V();
    }, { immediate: !0, deep: !0 });
    const S = e.computed(() => {
      const h = v.value;
      return h ? h.ownerIds?.length ? h.ownerIds : h.ownerId ? [h.ownerId] : [] : [];
    }), q = e.computed(() => S.value.map((h) => O(h)).filter(Boolean).join(t.t("、"))), H = e.computed(() => f.value.length === S.value.length && f.value.every((h) => S.value.includes(h)));
    e.watch(() => S.value.join(","), () => {
      f.value = [...S.value];
    }, { immediate: !0 });
    const ne = e.computed(() => {
      const h = [];
      return c.value.length || h.push(t.t("至少保留一项任务")), c.value.forEach((K, te) => {
        const R = te + 1;
        K.deptId || h.push(t.t("第 {n} 项没有选责任部门", { n: R })), K.title.trim() || h.push(t.t("第 {n} 项没有填执行事项", { n: R })), /^\d{4}-\d{2}-\d{2}$/.test(K.due || "") || h.push(t.t("第 {n} 项没有设完成时间", { n: R })), K.deptId && !K.assigneeId && r.value.depts.length && !A(K.deptId) && h.push(t.t("第 {n} 项的部门没有负责人，请在「下发给」里选人", { n: R }));
      }), h;
    });
    function P() {
      c.value.push({ id: `new-${Date.now().toString(36)}-${c.value.length}`, deptId: "", title: "", standard: "", due: "" }), d.value = !0;
    }
    function o(h) {
      c.value.splice(h, 1), d.value = !0;
    }
    async function i() {
      if (!(!f.value.length || u.value)) {
        u.value = "owner", b.value = "";
        try {
          const h = [...f.value];
          await ee("meeting.plan.owner", { id: g.value.id, ownerIds: h }), E.success(t.t("已指定 {name} 为任务负责人，已通知确认方案", { name: h.map((K) => O(K)).join(t.t("、")) })), m("changed");
        } catch (h) {
          b.value = ae.errorMessage(h);
        } finally {
          u.value = "";
        }
      }
    }
    async function k(h = !1) {
      if (N.value = !0, ne.value.length)
        return b.value = t.t("还有没填完的任务，先补齐再保存"), !1;
      u.value = "save", b.value = "";
      try {
        return await ee("meeting.plan.save", { id: g.value.id, items: c.value.map((K) => ({ ...K, title: K.title.trim(), standard: K.standard.trim() })), summary: a.value }), d.value = !1, y.value = !1, h || E.success(t.t("方案已保存")), m("changed"), !0;
      } catch (K) {
        return b.value = ae.errorMessage(K), !1;
      } finally {
        u.value = "";
      }
    }
    async function M() {
      if (N.value = !0, ne.value.length) {
        b.value = t.t("还有没填完的任务，先补齐再确认");
        return;
      }
      if (window.confirm(t.t("确认后将生成 {n} 项任务，按「下发给」一栏下发，方案不能再改。确定？", { n: c.value.length })) && !(d.value && !await k(!0))) {
        u.value = "confirm", b.value = "";
        try {
          await ee("meeting.plan.confirm", { id: g.value.id }), E.success(t.t("方案已确认，任务已下发")), m("changed");
        } catch (h) {
          b.value = ae.errorMessage(h);
        } finally {
          u.value = "";
        }
      }
    }
    return e.onMounted(async () => {
      try {
        r.value = await Re();
      } catch (h) {
        b.value = ae.errorMessage(h);
      }
    }), (h, K) => (e.openBlock(), e.createElementBlock("section", xr, [
      v.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("header", ti, [
            e.createElementVNode(
              "h4",
              null,
              e.toDisplayString(h.$t("AI 执行方案")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              li,
              e.toDisplayString(h.$t("生成于 {t}", { t: e.unref(Ae)(v.value.generatedAt) })),
              1
              /* TEXT */
            ),
            K[9] || (K[9] = e.createElementVNode(
              "span",
              { class: "mm-grow" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["ss-chip", S.value.length ? "brand" : "warn"]),
                "data-test": "mm-plan-owner-chip"
              },
              e.toDisplayString(S.value.length ? h.$t("任务负责人：{name}", { name: q.value }) : h.$t("还没有指定任务负责人")),
              3
              /* TEXT, CLASS */
            ),
            v.value.confirmedAt ? (e.openBlock(), e.createElementBlock(
              "span",
              ni,
              e.toDisplayString(h.$t("{t} 已确认", { t: e.unref(Ae)(v.value.confirmedAt) })),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createCommentVNode(" 主持人指定任务负责人 "),
          T.value ? (e.openBlock(), e.createElementBlock("div", ai, [
            K[10] || (K[10] = e.createElementVNode(
              "i",
              {
                class: "ri-user-star-line",
                "aria-hidden": "true"
              },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(g.value.status === "pending_owner" ? h.$t("指定任务负责人（可多选）：其中任何一位都能确认方案，确认后按部门下发给各部门负责人") : h.$t("更换任务负责人（可多选）")),
              1
              /* TEXT */
            ),
            e.createVNode(st, {
              values: f.value,
              "onUpdate:values": K[0] || (K[0] = (te) => f.value = te),
              multiple: "",
              max: 10,
              class: "mm-plan__owner-pick",
              people: r.value,
              "aria-label": h.$t("任务负责人"),
              "data-test": "mm-plan-owner-select"
            }, null, 8, ["values", "people", "aria-label"]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !f.value.length || H.value || !!u.value,
              "data-test": "mm-plan-owner-save",
              onClick: i
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(u.value === "owner" ? "ri-loader-4-line spin" : "ri-check-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(h.$t("指定")),
                1
                /* TEXT */
              )
            ], 8, oi)
          ])) : g.value.status === "pending_owner" ? (e.openBlock(), e.createElementBlock("p", si, [
            K[11] || (K[11] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(h.$t("等待主持人 {name} 指定任务负责人", { name: O(g.value.hostId) })),
              1
              /* TEXT */
            )
          ])) : g.value.status === "plan_confirm" && !n.detail.my.isPlanOwner ? (e.openBlock(), e.createElementBlock("p", ri, [
            K[12] || (K[12] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(h.$t("等待任务负责人 {name} 确认方案", { name: q.value })),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 方案概述 "),
          e.createElementVNode("div", ii, [
            e.createElementVNode("div", ci, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(h.$t("方案概述")),
                1
                /* TEXT */
              ),
              $.value && !y.value ? (e.openBlock(), e.createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: "ss-link",
                  onClick: K[1] || (K[1] = (te) => y.value = !0)
                },
                e.toDisplayString(h.$t("编辑")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            y.value ? e.withDirectives((e.openBlock(), e.createElementBlock(
              "textarea",
              {
                key: 0,
                "onUpdate:modelValue": K[2] || (K[2] = (te) => a.value = te),
                rows: "6",
                class: "mm-plan__textarea",
                onInput: K[3] || (K[3] = (te) => d.value = !0)
              },
              null,
              544
              /* NEED_HYDRATION, NEED_PATCH */
            )), [
              [e.vModelText, a.value]
            ]) : a.value.trim() ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createCommentVNode(" eslint-disable-next-line vue/no-v-html -- renderMarkdown 已过 sanitizeHtml "),
                e.createElementVNode("div", {
                  class: "mm-plan__md",
                  innerHTML: e.unref(yt.renderMarkdown)(a.value)
                }, null, 8, di)
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              "p",
              mi,
              e.toDisplayString(h.$t("（没有概述）")),
              1
              /* TEXT */
            ))
          ]),
          e.createCommentVNode(" 任务清单 "),
          e.createElementVNode("div", ui, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(h.$t("任务清单 · {n} 项", { n: c.value.length })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              pi,
              e.toDisplayString(h.$t("每项一个责任部门；「下发给」默认是该部门在通讯录里的第一位负责人，可以改成任何人")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", vi, [
            e.createElementVNode(
              "table",
              {
                class: e.normalizeClass(["ss-table mm-plan__table", { edit: $.value }])
              },
              [
                e.createElementVNode("colgroup", null, [
                  K[13] || (K[13] = e.createElementVNode(
                    "col",
                    { class: "c-no" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  K[14] || (K[14] = e.createElementVNode(
                    "col",
                    { class: "c-dept" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  K[15] || (K[15] = e.createElementVNode(
                    "col",
                    null,
                    null,
                    -1
                    /* CACHED */
                  )),
                  K[16] || (K[16] = e.createElementVNode(
                    "col",
                    null,
                    null,
                    -1
                    /* CACHED */
                  )),
                  K[17] || (K[17] = e.createElementVNode(
                    "col",
                    { class: "c-due" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  K[18] || (K[18] = e.createElementVNode(
                    "col",
                    { class: "c-to" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  $.value ? (e.openBlock(), e.createElementBlock("col", ki)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("thead", null, [
                  e.createElementVNode("tr", null, [
                    K[19] || (K[19] = e.createElementVNode(
                      "th",
                      null,
                      "#",
                      -1
                      /* CACHED */
                    )),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(h.$t("责任部门")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(h.$t("执行事项")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(h.$t("交付标准")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(h.$t("完成时间")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(h.$t("下发给")),
                      1
                      /* TEXT */
                    ),
                    $.value ? (e.openBlock(), e.createElementBlock("th", gi)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("tbody", null, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(c.value, (te, R) => (e.openBlock(), e.createElementBlock("tr", {
                      key: te.id,
                      "data-test": `mm-plan-item-${R}`
                    }, [
                      e.createElementVNode(
                        "td",
                        fi,
                        e.toDisplayString(R + 1),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", null, [
                        $.value ? e.withDirectives((e.openBlock(), e.createElementBlock("select", {
                          key: 0,
                          "onUpdate:modelValue": (oe) => te.deptId = oe,
                          onChange: K[4] || (K[4] = (oe) => d.value = !0)
                        }, [
                          e.createElementVNode(
                            "option",
                            Ni,
                            e.toDisplayString(h.$t("选择部门")),
                            1
                            /* TEXT */
                          ),
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(r.value.depts, (oe) => (e.openBlock(), e.createElementBlock("option", {
                              key: oe.id,
                              value: oe.id
                            }, e.toDisplayString(oe.name), 9, $i))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ], 40, Ei)), [
                          [e.vModelSelect, te.deptId]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          Vi,
                          e.toDisplayString(D(te.deptId)),
                          1
                          /* TEXT */
                        ))
                      ]),
                      e.createElementVNode("td", bi, [
                        $.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (oe) => te.title = oe,
                          type: "text",
                          class: "wide",
                          placeholder: h.$t("执行事项"),
                          onInput: K[5] || (K[5] = (oe) => d.value = !0)
                        }, null, 40, hi)), [
                          [e.vModelText, te.title]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          _i,
                          e.toDisplayString(te.title),
                          1
                          /* TEXT */
                        )),
                        F(te.decisionId) ? (e.openBlock(), e.createElementBlock(
                          "small",
                          Bi,
                          e.toDisplayString(h.$t("来自决议 {n}", { n: F(te.decisionId) })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("td", Si, [
                        $.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (oe) => te.standard = oe,
                          type: "text",
                          class: "wide",
                          placeholder: h.$t("交付标准"),
                          onInput: K[6] || (K[6] = (oe) => d.value = !0)
                        }, null, 40, wi)), [
                          [e.vModelText, te.standard]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          Di,
                          e.toDisplayString(te.standard || "-"),
                          1
                          /* TEXT */
                        ))
                      ]),
                      e.createElementVNode("td", null, [
                        $.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (oe) => te.due = oe,
                          type: "date",
                          "data-test": `mm-plan-due-${R}`,
                          onChange: K[7] || (K[7] = (oe) => d.value = !0)
                        }, null, 40, Ci)), [
                          [e.vModelText, te.due]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          Ti,
                          e.toDisplayString(te.due || "-"),
                          1
                          /* TEXT */
                        )),
                        te.due && te.due < e.unref(B) ? (e.openBlock(), e.createElementBlock(
                          "small",
                          Ii,
                          e.toDisplayString(h.$t("早于今天")),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("td", Mi, [
                        $.value ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createCommentVNode(" 不选 = 部门第一负责人（显示在占位里）；部门没设负责人或要交给别人时直接选人 "),
                            e.createVNode(st, {
                              "model-value": te.assigneeId || "",
                              people: r.value,
                              pinned: I(te.deptId),
                              "pinned-label": h.$t("本部门"),
                              placeholder: A(te.deptId) ? h.$t("默认：{name}", { name: A(te.deptId) }) : h.$t("选择下发给谁"),
                              "aria-label": h.$t("下发给"),
                              clearable: "",
                              "data-test": `mm-plan-to-${R}`,
                              "onUpdate:modelValue": (oe) => C(te, oe)
                            }, null, 8, ["model-value", "people", "pinned", "pinned-label", "placeholder", "aria-label", "data-test", "onUpdate:modelValue"]),
                            te.deptId && !te.assigneeId && !A(te.deptId) && r.value.depts.length ? (e.openBlock(), e.createElementBlock(
                              "small",
                              Ai,
                              e.toDisplayString(h.$t("部门没有负责人，请选人")),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0)
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 1 },
                          [
                            Y(te) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              ji,
                              e.toDisplayString(Y(te)),
                              1
                              /* TEXT */
                            )) : te.deptId ? (e.openBlock(), e.createElementBlock("span", {
                              key: 1,
                              class: "mm-plan__warn",
                              title: h.$t("企微通讯录里这个部门没有设置负责人，确认后无法下发")
                            }, e.toDisplayString(h.$t("部门没有负责人")), 9, zi)) : (e.openBlock(), e.createElementBlock("span", Li, "-"))
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ]),
                      $.value ? (e.openBlock(), e.createElementBlock("td", Fi, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link mm-plan__del",
                          title: h.$t("删除这项任务"),
                          onClick: (oe) => o(R)
                        }, [...K[20] || (K[20] = [
                          e.createElementVNode(
                            "i",
                            { class: "ri-delete-bin-line" },
                            null,
                            -1
                            /* CACHED */
                          )
                        ])], 8, Pi)
                      ])) : e.createCommentVNode("v-if", !0)
                    ], 8, yi))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  c.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", Ui, [
                    e.createElementVNode("td", {
                      colspan: $.value ? 7 : 6,
                      class: "mm-plan__none"
                    }, e.toDisplayString(h.$t("AI 没有从决议里拆出任务")), 9, Oi)
                  ]))
                ])
              ],
              2
              /* CLASS */
            )
          ]),
          $.value && ne.value.length && N.value ? (e.openBlock(), e.createElementBlock("ul", Ri, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(ne.value, (te) => (e.openBlock(), e.createElementBlock(
                "li",
                { key: te },
                e.toDisplayString(te),
                1
                /* TEXT */
              ))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])) : e.createCommentVNode("v-if", !0),
          $.value ? (e.openBlock(), e.createElementBlock("div", qi, [
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm",
              "data-test": "mm-plan-add",
              onClick: P
            }, [
              K[21] || (K[21] = e.createElementVNode(
                "i",
                { class: "ri-add-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(h.$t("添加任务")),
                1
                /* TEXT */
              )
            ]),
            K[22] || (K[22] = e.createElementVNode(
              "span",
              { class: "grow" },
              null,
              -1
              /* CACHED */
            )),
            d.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn sm",
              disabled: !!u.value,
              "data-test": "mm-plan-save",
              onClick: K[8] || (K[8] = (te) => k())
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(u.value === "save" ? "ri-loader-4-line spin" : "ri-save-3-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(h.$t("保存修改")),
                1
                /* TEXT */
              )
            ], 8, Ki)) : e.createCommentVNode("v-if", !0),
            d.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-link",
              disabled: !!u.value,
              onClick: V
            }, e.toDisplayString(h.$t("放弃修改")), 9, Hi)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: !!u.value,
              "data-test": "mm-plan-confirm",
              onClick: M
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(u.value === "confirm" ? "ri-loader-4-line spin" : "ri-send-plane-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(h.$t("确认方案并下发")),
                1
                /* TEXT */
              )
            ], 8, Wi)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        ei,
        e.toDisplayString(h.$t("纪要定稿后，主持人选择「生成任务」，AI 会在这里按决议事项生成执行方案和任务清单。")),
        1
        /* TEXT */
      )),
      b.value ? (e.openBlock(), e.createElementBlock("p", Gi, [
        K[23] || (K[23] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(b.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Ji = /* @__PURE__ */ de(Yi, [["__scopeId", "data-v-63ed3326"]]);
function Ke(n) {
  return !!n.objection && n.objection.stage !== "resolved";
}
function Qi(n) {
  if (Ke(n)) {
    const p = n.objection.stage;
    if (p === "review") return t.t("待复核");
    if (p === "dept_reply") return t.t("待部门回应");
    if (p === "arbitration") return t.t("待裁决");
  }
  return Qe[n.status] ?? n.status;
}
function Zi(n) {
  return Ke(n) ? Jt(n.objection) : Qe[n.status] ?? n.status;
}
function xt(n) {
  if (Ke(n)) return "bad";
  switch (n.status) {
    case "to_accept":
      return "warn";
    case "in_progress":
      return "brand";
    case "done":
      return "ok";
    case "cancelled":
      return "muted";
    default:
      return "";
  }
}
function Xi(n) {
  return n.status === "done" || n.status === "cancelled" ? "done" : n.status === "to_accept" || Ke(n) ? "action" : "doing";
}
function Rt(n) {
  const p = (l) => l.status === "done" || l.status === "cancelled" ? 1 : 0;
  return [...n].sort((l, m) => p(l) - p(m) || +!!m.overdue - +!!l.overdue || String(l.due || "9999").localeCompare(String(m.due || "9999")) || String(l.title).localeCompare(String(m.title)));
}
function xi(n, p) {
  if (p === "status")
    return [
      { key: "action", title: t.t("需要处理") },
      { key: "doing", title: t.t("进行中") },
      { key: "done", title: t.t("已完成") }
    ].map((E) => ({ key: E.key, title: E.title, tasks: Rt(n.filter((r) => Xi(r) === E.key)), collapsedByDefault: E.key === "done" })).filter((E) => E.tasks.length > 0);
  const l = /* @__PURE__ */ new Map();
  for (const m of n) {
    const E = p === "project" ? m.projectId : m.deptId, r = (p === "project" ? m.projectName : m.deptName) || t.t("未分类"), c = l.get(E) ?? { title: r, tasks: [] };
    c.tasks.push(m), l.set(E, c);
  }
  return [...l.entries()].map(([m, E]) => ({ key: m, title: E.title, tasks: Rt(E.tasks), collapsedByDefault: !1 })).sort((m, E) => m.title.localeCompare(E.title, "zh-CN"));
}
function ec(n, p) {
  const l = p.trim().toLowerCase();
  return l ? n.filter((m) => [m.title, m.meetingTitle, m.deptName, m.assigneeName, m.ownerName, m.projectName, m.standard].some((E) => String(E || "").toLowerCase().includes(l))) : n;
}
function ze(n) {
  const p = Number(n);
  return Number.isFinite(p) ? Math.max(0, Math.min(100, Math.round(p))) : 0;
}
function St(n, p) {
  return p > 0 ? ze(n / p * 100) : 0;
}
const Ce = (n) => String(n).padStart(2, "0");
function Le(n, p = !1) {
  if (!n) return "—";
  const l = new Date(n), m = `${l.getFullYear()}-${Ce(l.getMonth() + 1)}-${Ce(l.getDate())} ${Ce(l.getHours())}:${Ce(l.getMinutes())}`;
  return p ? `${m}:${Ce(l.getSeconds())}` : m;
}
function et(n) {
  if (!n) return "";
  const p = new Date(n);
  return `${Ce(p.getMonth() + 1)}-${Ce(p.getDate())} ${Ce(p.getHours())}:${Ce(p.getMinutes())}`;
}
function Vt(n) {
  if (!n) return "";
  const p = new Date(n);
  return `${Ce(p.getMonth() + 1)}-${Ce(p.getDate())}`;
}
function tc(n = Date.now()) {
  const p = new Date(n);
  return `${p.getFullYear()}-${Ce(p.getMonth() + 1)}-${Ce(p.getDate())}`;
}
function bt(n, p, l = "") {
  if (!p) return l;
  const m = n?.[p];
  return m ? typeof m == "string" ? m : m.name || l || p : l || p;
}
const lc = /* @__PURE__ */ new Set([
  "objection_raised",
  "review_adopt",
  "review_reject",
  "reply_accept",
  "escalated",
  "arbitrate_keep",
  "arbitrate_adjust",
  "cancelled",
  "adjusted"
]);
function nc(n) {
  switch (n.action) {
    case "created":
      return t.t("任务已下发");
    case "accepted":
      return t.t("接收了任务");
    case "progress":
      return t.t("更新了进度");
    case "done":
      return t.t("标记完成");
    case "objection_raised":
      return t.t("提出异议");
    case "review_adopt":
      return t.t("复核：采纳并调整");
    case "review_reject":
      return t.t("复核：驳回");
    case "reply_accept":
      return t.t("接受驳回");
    case "escalated":
      return t.t("不接受驳回，提交裁决");
    case "arbitrate_keep":
      return t.t("裁决：维持原方案");
    case "arbitrate_adjust":
      return t.t("裁决：按异议调整");
    case "cancelled":
      return t.t("删除了该任务");
    case "adjusted":
      return t.t("调整了任务");
    case "nudged":
      return t.t("催办");
    default:
      return n.action;
  }
}
function ac(n) {
  return (n ?? []).filter((p) => lc.has(p.action)).sort((p, l) => l.at - p.at);
}
function oc(n) {
  switch (n) {
    case "adopted":
      return t.t("已采纳并调整");
    case "accepted_reject":
      return t.t("部门接受驳回");
    case "kept":
      return t.t("裁决维持原方案");
    case "adjusted":
      return t.t("裁决按异议调整");
    case "cancelled":
      return t.t("任务已删除");
    default:
      return t.t("已结束");
  }
}
function sc(n, p) {
  const l = {}, m = n.title.trim(), E = n.standard.trim(), r = n.due.trim();
  return m && m !== p.title && (l.title = m), E && E !== p.standard && (l.standard = E), r && r !== p.due && (l.due = r), Object.keys(l).length ? l : void 0;
}
function rc(n) {
  return { title: n.title, standard: n.standard, due: n.objection?.suggestedDue || n.due };
}
function ic(n, p) {
  return p?.review || p?.reply || p?.escalate || p?.arbitrate || Ke(n) ? "objection" : "detail";
}
function cc(n, p, l, m = {}) {
  return p ? m.arbitrate ? t.t("项目负责人") : m.review ? t.t("任务负责人") : m.accept || m.object || m.progress || m.complete || m.change || m.reply || m.escalate || n.assigneeId === p ? t.t("部门负责人") : (n.ownerIds?.length ? n.ownerIds : [n.ownerId]).includes(p) ? t.t("任务负责人") : l && l === p ? t.t("项目负责人") : t.t("项目成员") : "";
}
function dc(n, p) {
  return !n || !p ? "" : n.ownerId === p ? t.t("项目负责人") : n.memberIds.includes(p) ? t.t("项目成员") : "";
}
const el = ["active", "closing", "archived"];
function mc(n) {
  const p = el.indexOf(n);
  return p < 0 ? 0 : p;
}
function uc(n) {
  return n === "active" ? "brand" : n === "closing" ? "warn" : "muted";
}
function Oe(n, p = [], l = {}) {
  if (n.kind === "objection") {
    const r = p.find((c) => c.id === n.id)?.objection?.stage === "arbitration" && l.canArbitrate ? t.t("去裁决") : t.t("去处理");
    return { chip: t.t("异议"), tone: "warn", action: r, link: { kind: "task", id: n.id } };
  }
  if (n.kind === "meeting") return { chip: t.t("会议"), tone: "brand", action: t.t("查看"), link: { kind: "meeting", id: n.id } };
  const m = p.find((E) => E.id === n.id)?.overdue;
  return { chip: m ? t.t("逾期") : t.t("未完成"), tone: m ? "bad" : "", action: t.t("查看"), link: { kind: "task", id: n.id } };
}
function qt(n) {
  const p = n ?? [], l = new Set(p.filter((m) => m.kind === "objection").map((m) => m.id));
  return p.filter((m) => !(m.kind === "task" && l.has(m.id)));
}
function pc(n) {
  return n ? n.kind === "project" ? { projectId: n.id, tab: "overview" } : n.kind === "project_summary" ? { projectId: n.id, tab: "summary" } : n.kind === "report" ? n.anchor ? { projectId: n.id, reportId: n.anchor, tab: "reports" } : { projectId: n.id, reportId: n.id, tab: "reports" } : null : null;
}
function tl(n, p, l) {
  const m = Math.max(1, Math.ceil(n.length / l)), E = Math.min(Math.max(1, p), m);
  return { rows: n.slice((E - 1) * l, E * l), page: E, pages: m };
}
function pt(n) {
  if (typeof n == "string") return n;
  if (n && typeof n == "object") {
    const p = n;
    for (const l of ["url", "link", "href"]) if (typeof p[l] == "string") return p[l];
  }
  return "";
}
function wt(n, p, l) {
  const m = l.trim().toLowerCase();
  return m ? [n.name, n.title, p].some((E) => String(E || "").toLowerCase().includes(m)) : !0;
}
function ll(n, p) {
  if (!p.length) return "none";
  const l = p.filter((m) => n.has(m)).length;
  return l === 0 ? "none" : l === p.length ? "all" : "some";
}
function vc(n, p) {
  const l = new Set(n);
  if (ll(n, p) === "all") for (const m of p) l.delete(m);
  else for (const m of p) l.add(m);
  return l;
}
function Kt(n, p, l = {}) {
  const m = n.filter((r) => !r.left);
  if (p.size) {
    const r = m.filter((c) => p.has(c.person.id));
    return { mode: "picked", rows: r, collected: r.filter((c) => c.status === "collected").length };
  }
  const E = m.filter((r) => r.status === "missing");
  return !E.length && l.fallbackAll ? { mode: "all", rows: m, collected: m.length } : { mode: "missing", rows: E, collected: 0 };
}
function kc(n, p) {
  const l = [];
  for (const m of n) {
    const E = p(m.speakerLabel), r = l.find((c) => c.name === E);
    r ? r.count += 1 : l.push({ name: E, count: 1 });
  }
  return l;
}
function gc(n, p, l) {
  return l ? n.filter((m) => p(m.speakerLabel) === l) : n;
}
function yc(n) {
  return n.reduce((p, l) => p + Math.max(0, l.end - l.start), 0);
}
async function vt(n) {
  const p = window.electronAPI;
  try {
    if (p?.writeClipboardText) {
      const l = await p.writeClipboardText(n);
      if (!l || l.ok !== !1) return !0;
    }
  } catch {
  }
  try {
    return await navigator.clipboard.writeText(n), !0;
  } catch {
    return !1;
  }
}
function fc(n) {
  if (!n) return "";
  const p = window.electronAPI?.getPathForFile;
  try {
    return (p ? p(n) : n.path) || "";
  } catch {
    return "";
  }
}
const Ec = {
  class: "mm-tc",
  "data-test": "mm-transcript-clips"
}, Nc = { class: "mm-tc__head" }, $c = ["disabled"], Vc = ["disabled", "title"], bc = ["disabled"], hc = {
  key: 0,
  class: "mm-tc__note",
  "data-test": "mm-clip-no-audio"
}, _c = {
  key: 1,
  class: "mm-tc__bar",
  "data-test": "mm-clip-bar"
}, Bc = ["aria-label"], Sc = { value: "" }, wc = ["value"], Dc = ["disabled"], Cc = {
  class: "mm-tc__count",
  "data-test": "mm-clip-count"
}, Tc = ["disabled"], Ic = {
  key: 0,
  class: "mm-tc__why",
  "data-test": "mm-clip-note"
}, Mc = {
  key: 3,
  class: "ss-note danger",
  "data-test": "mm-clip-error"
}, Ac = {
  key: 4,
  class: "mm-tc__empty"
}, jc = ["data-test"], zc = ["checked", "aria-label", "data-test", "onChange"], Lc = ["disabled", "title", "data-test", "onClick"], Fc = /* @__PURE__ */ e.defineComponent({
  __name: "TranscriptClips",
  props: {
    d: {},
    hasAudio: { type: Boolean },
    exportingAll: { type: Boolean }
  },
  emits: ["exportAudio"],
  setup(n, { emit: p }) {
    const l = n, m = p, E = Ve.useNotificationStore(), r = t.t("这场会议是文字记录导入的，没有录音可以导出"), c = e.ref(!1), a = e.ref(/* @__PURE__ */ new Set()), d = e.ref(""), y = e.ref(!1), N = e.ref(""), f = e.ref(""), u = e.ref(null), b = e.computed(() => [...l.d.meeting.segments].sort((V, S) => V.start - S.start)), B = (V) => at(l.d, V), g = e.computed(() => kc(b.value, B)), v = e.computed(() => c.value ? gc(b.value, B, d.value) : b.value), $ = e.computed(() => b.value.filter((V) => a.value.has(V.id))), T = e.computed(() => yc($.value));
    e.watch(() => l.d.meeting.segments.map((V) => V.id).join(","), () => {
      const V = new Set(l.d.meeting.segments.map((q) => q.id)), S = new Set([...a.value].filter((q) => V.has(q)));
      S.size !== a.value.size && (a.value = S);
    }), e.watch(() => l.d.meeting.id, () => {
      a.value = /* @__PURE__ */ new Set(), d.value = "", c.value = !1, u.value = null, f.value = "";
    });
    function O() {
      c.value = !c.value, c.value || (d.value = "");
    }
    function D(V) {
      const S = new Set(a.value);
      S.has(V) ? S.delete(V) : S.add(V), a.value = S;
    }
    function A() {
      const V = new Set(a.value);
      for (const S of v.value) V.add(S.id);
      a.value = V;
    }
    function I() {
      a.value = /* @__PURE__ */ new Set();
    }
    async function Y(V, S) {
      if (!(!l.hasAudio || N.value || !V.length)) {
        N.value = S, f.value = "";
        try {
          const q = await ee("meeting.exportClips", {
            id: l.d.meeting.id,
            segmentIds: V,
            withText: y.value
          });
          if (!q) return;
          u.value = q, E.success(t.t("已导出：{name}", { name: q.name }));
        } catch (q) {
          f.value = ae.errorMessage(q), E.error(f.value);
        } finally {
          N.value = "";
        }
      }
    }
    function C(V) {
      return Y([V], V);
    }
    function F() {
      return Y($.value.map((V) => V.id), "many");
    }
    return (V, S) => (e.openBlock(), e.createElementBlock("div", Ec, [
      e.createElementVNode("div", Nc, [
        e.createElementVNode(
          "b",
          null,
          e.toDisplayString(V.$t("转写原文")),
          1
          /* TEXT */
        ),
        S[4] || (S[4] = e.createElementVNode(
          "span",
          { class: "mm-tc__grow" },
          null,
          -1
          /* CACHED */
        )),
        b.value.length ? (e.openBlock(), e.createElementBlock(
          "label",
          {
            key: 0,
            class: e.normalizeClass(["mm-tc__text", { off: !n.hasAudio }])
          },
          [
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": S[0] || (S[0] = (q) => y.value = q),
              type: "checkbox",
              disabled: !n.hasAudio,
              "data-test": "mm-clip-with-text"
            }, null, 8, $c), [
              [e.vModelCheckbox, y.value]
            ]),
            e.createTextVNode(
              e.toDisplayString(V.$t("同时导出文字")),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        b.value.length ? (e.openBlock(), e.createElementBlock("button", {
          key: 1,
          type: "button",
          class: e.normalizeClass(["ss-btn sm", { on: c.value }]),
          disabled: !n.hasAudio,
          title: n.hasAudio ? "" : e.unref(r),
          "data-test": "mm-clip-select-toggle",
          onClick: O
        }, [
          S[3] || (S[3] = e.createElementVNode(
            "i",
            { class: "ri-checkbox-multiple-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(c.value ? V.$t("退出选择") : V.$t("选择发言导出")),
            1
            /* TEXT */
          )
        ], 10, Vc)) : e.createCommentVNode("v-if", !0),
        n.hasAudio ? (e.openBlock(), e.createElementBlock("button", {
          key: 2,
          type: "button",
          class: "ss-btn sm",
          disabled: n.exportingAll || !!N.value,
          "data-test": "mm-transcript-export-audio",
          onClick: S[1] || (S[1] = (q) => m("exportAudio"))
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(n.exportingAll ? "ri-loader-4-line spin" : "ri-download-2-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(V.$t("导出录音")),
            1
            /* TEXT */
          )
        ], 8, bc)) : e.createCommentVNode("v-if", !0)
      ]),
      b.value.length && !n.hasAudio ? (e.openBlock(), e.createElementBlock("p", hc, [
        S[5] || (S[5] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(e.unref(r)),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("div", _c, [
        e.withDirectives(e.createElementVNode("select", {
          "onUpdate:modelValue": S[2] || (S[2] = (q) => d.value = q),
          class: "mm-tc__sel",
          "aria-label": V.$t("按发言人筛选"),
          "data-test": "mm-clip-speaker"
        }, [
          e.createElementVNode(
            "option",
            Sc,
            e.toDisplayString(V.$t("全部发言人（{n} 段）", { n: b.value.length })),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(g.value, (q) => (e.openBlock(), e.createElementBlock("option", {
              key: q.name,
              value: q.name
            }, e.toDisplayString(V.$t("{name}（{n} 段）", { name: q.name, n: q.count })), 9, wc))),
            128
            /* KEYED_FRAGMENT */
          ))
        ], 8, Bc), [
          [e.vModelSelect, d.value]
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          disabled: !v.value.length,
          "data-test": "mm-clip-all",
          onClick: A
        }, e.toDisplayString(d.value ? V.$t("全选 {name} 的 {n} 段", { name: d.value, n: v.value.length }) : V.$t("全选 {n} 段", { n: v.value.length })), 9, Dc),
        e.createElementVNode(
          "span",
          Cc,
          e.toDisplayString(V.$t("已选 {n} 段 · 共 {t}", { n: $.value.length, t: e.unref(we)(T.value) })),
          1
          /* TEXT */
        ),
        $.value.length ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            "data-test": "mm-clip-clear",
            onClick: I
          },
          e.toDisplayString(V.$t("清空选择")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        S[6] || (S[6] = e.createElementVNode(
          "span",
          { class: "mm-tc__grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm primary",
          disabled: !$.value.length || !!N.value || !n.hasAudio,
          "data-test": "mm-clip-export",
          onClick: F
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(N.value === "many" ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(V.$t("导出所选 {n} 段", { n: $.value.length })),
            1
            /* TEXT */
          )
        ], 8, Tc)
      ])) : e.createCommentVNode("v-if", !0),
      u.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 2,
          class: e.normalizeClass(["ss-note", u.value.note ? "warn" : "ok"]),
          "data-test": "mm-clip-result"
        },
        [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(u.value.note ? "ri-alert-line" : "ri-checkbox-circle-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createElementVNode("span", null, [
            e.createTextVNode(
              e.toDisplayString(V.$t("已导出 {name}（{n} 段，时长 {t}）", { name: u.value.name, n: u.value.segments, t: e.unref(we)(u.value.durationSec) })),
              1
              /* TEXT */
            ),
            u.value.textName ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createTextVNode(
                  e.toDisplayString(V.$t("，文字：{name}", { name: u.value.textName })),
                  1
                  /* TEXT */
                )
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          u.value.note ? (e.openBlock(), e.createElementBlock(
            "small",
            Ic,
            e.toDisplayString(u.value.note),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      f.value ? (e.openBlock(), e.createElementBlock("p", Mc, [
        S[7] || (S[7] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(f.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      b.value.length ? (e.openBlock(), e.createElementBlock(
        "ol",
        {
          key: 5,
          class: e.normalizeClass(["mm-raw", { picking: c.value }]),
          "data-test": "mm-transcript"
        },
        [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(v.value, (q) => (e.openBlock(), e.createElementBlock("li", {
              key: q.id,
              class: e.normalizeClass({ on: a.value.has(q.id) }),
              "data-test": `mm-clip-row-${q.id}`
            }, [
              c.value ? (e.openBlock(), e.createElementBlock("input", {
                key: 0,
                type: "checkbox",
                checked: a.value.has(q.id),
                "aria-label": V.$t("选择这段发言"),
                "data-test": `mm-clip-pick-${q.id}`,
                onChange: (H) => D(q.id)
              }, null, 40, zc)) : e.createCommentVNode("v-if", !0),
              e.createElementVNode(
                "time",
                null,
                e.toDisplayString(e.unref(we)(q.start)),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(e.unref(at)(n.d, q.speakerLabel)),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(q.originalText || q.text),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-link mm-tc__one",
                disabled: !n.hasAudio || !!N.value,
                title: n.hasAudio ? V.$t("导出这段时间的录音（{a} - {b}）", { a: e.unref(we)(q.start), b: e.unref(we)(q.end) }) : e.unref(r),
                "data-test": `mm-clip-one-${q.id}`,
                onClick: (H) => C(q.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(N.value === q.id ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(V.$t("导出这段")),
                  1
                  /* TEXT */
                )
              ], 8, Lc)
            ], 10, jc))),
            128
            /* KEYED_FRAGMENT */
          ))
        ],
        2
        /* CLASS */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        Ac,
        e.toDisplayString(V.$t("还没有转写内容")),
        1
        /* TEXT */
      ))
    ]));
  }
}), Pc = /* @__PURE__ */ de(Fc, [["__scopeId", "data-v-549f7d5c"]]), Uc = {
  class: "mm-dt",
  "data-test": "mm-meeting-detail"
}, Oc = {
  key: 0,
  class: "ss-note danger"
}, Rc = {
  key: 1,
  class: "ss-note"
}, qc = {
  class: "mm-dt__sticky",
  "data-test": "mm-meeting-steps"
}, Kc = { class: "mm-dt__titlerow" }, Hc = { class: "mm-steps" }, Wc = ["data-test"], Gc = {
  key: 0,
  class: "mm-dt__procline"
}, Yc = { class: "mm-dt__procbar" }, Jc = { class: "mm-dt__info" }, Qc = { key: 0 }, Zc = {
  key: 0,
  class: "ss-note warn"
}, Xc = { class: "mm-banner__icon" }, xc = { class: "mm-banner__text" }, ed = { key: 0 }, td = {
  key: 0,
  class: "mm-banner__ops"
}, ld = ["disabled", "data-test", "onClick"], nd = {
  key: 0,
  class: "ri-loader-4-line spin"
}, ad = {
  key: 2,
  class: "ss-note warn",
  "data-test": "mm-reprocess-restored"
}, od = {
  key: 3,
  class: "ss-note warn",
  "data-test": "mm-dispute-note"
}, sd = {
  key: 4,
  class: "ss-note warn",
  "data-test": "mm-proxy-note"
}, rd = {
  key: 5,
  class: "ss-note danger"
}, id = {
  class: "mm-dt__tabs",
  role: "tablist"
}, cd = ["aria-selected", "data-test", "onClick"], dd = {
  key: 0,
  class: "mm-dt__extra"
}, md = { class: "mm-dt__grid" }, ud = { class: "mm-dt__main" }, pd = {
  key: 0,
  class: "mm-dt__empty"
}, vd = {
  key: 1,
  class: "ss-table-wrap"
}, kd = {
  class: "ss-table",
  "data-test": "mm-confirm-table"
}, gd = { class: "num" }, yd = ["data-test"], fd = { class: "mm-person" }, Ed = {
  key: 0,
  class: "ss-chip warn mm-dt__left"
}, Nd = { class: "num" }, $d = ["title"], Vd = {
  key: 1,
  class: "ss-chip ok"
}, bd = ["title"], hd = {
  key: 3,
  class: "ss-chip warn"
}, _d = {
  key: 4,
  class: "mm-dt__note"
}, Bd = {
  key: 5,
  class: "mm-dt__note"
}, Sd = {
  key: 6,
  class: "mm-dt__proxy"
}, wd = ["disabled", "data-test", "onClick"], Dd = ["disabled", "data-test", "onClick"], Cd = { class: "ss-muted" }, Td = { class: "mm-dt__sub" }, Id = ["disabled"], Md = ["disabled"], Ad = ["disabled", "title"], jd = {
  key: 0,
  class: "mm-dt__empty"
}, zd = {
  key: 1,
  class: "ss-table-wrap"
}, Ld = { class: "ss-table" }, Fd = { class: "num" }, Pd = { class: "num" }, Ud = ["disabled", "data-test", "onClick"], Od = {
  key: 1,
  class: "ss-muted"
}, Rd = { class: "mm-dt__sub" }, qd = {
  key: 0,
  class: "ss-muted"
}, Kd = ["disabled"], Hd = {
  key: 2,
  class: "ss-note danger"
}, Wd = {
  key: 3,
  class: "mm-dt__empty"
}, Gd = {
  key: 4,
  class: "mm-log"
}, Yd = {
  key: 0,
  class: "mm-dt__empty"
}, Jd = {
  key: 1,
  class: "mm-tasks",
  "data-test": "mm-meeting-tasks"
}, Qd = ["onClick"], Zd = { class: "mm-tasks__main" }, Xd = { class: "mm-tasks__bar" }, xd = { class: "mm-tasks__pct" }, em = {
  key: 0,
  class: "ss-chip bad"
}, tm = { class: "mm-dt__side" }, lm = { class: "mm-side" }, nm = { key: 0 }, am = { class: "mm-avatars" }, om = ["title"], sm = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingDetail",
  props: {
    meetingId: {},
    focus: {}
  },
  emits: ["changed", "role"],
  setup(n, { expose: p, emit: l }) {
    const m = n, E = l, r = Ve.useNotificationStore(), c = Me.useDialog(), a = e.ref(null), d = e.ref(""), y = e.ref(""), N = e.ref("minutes"), f = e.ref(""), u = e.ref(0), b = e.ref(null), B = e.ref(Date.now()), g = e.ref(0), v = e.computed(() => a.value?.meeting), $ = e.computed(() => pe.value?.me?.person?.id), T = e.computed(() => pe.value?.settings?.confirmTimeoutHours ?? 24), O = e.computed(() => kl(v.value.status)), D = e.computed(() => Bt[v.value.status] || "muted"), A = e.computed(() => {
      const s = v.value.status;
      return s === "pending_confirm" && a.value?.confirm.total ? t.t("待确认 {a}/{b}", { a: a.value.confirm.done, b: a.value.confirm.total }) : lt[s];
    }), I = e.computed(() => b.value?.stage || v.value.process?.stage || "extract"), Y = e.computed(() => Math.max(0, Math.min(100, Math.round(b.value?.progress ?? v.value.process?.progress ?? 0)))), C = e.computed(() => v.value.confirmations.find((s) => s.personId === $.value)), F = e.computed(() => v.value.files.some((s) => (s.kind === "audio" || s.kind === "video") && !!s.path)), V = e.computed(() => !!a.value?.my.isHost && a.value.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review", "failed"].includes(v.value.status) && F.value), S = (s) => s && a.value?.names[s]?.name || "", q = e.computed(() => {
      const s = [...new Set(v.value.files.map((_) => _.kind))].map((_) => jt[_]).join(" / ");
      return s ? `${Et[v.value.source]} ${s}` : Et[v.value.source];
    }), H = e.computed(() => {
      const s = a.value?.confirm;
      return s?.total ? s.done >= s.total ? t.t("均已确认") : t.t("已确认 {a}/{b}", { a: s.done, b: s.total }) : "";
    });
    function ne(s) {
      return !!a.value?.my.isHost && a.value.projectStatus === "active" && v.value.status === "pending_confirm" && s.status === "pending" && !!a.value.names[s.personId]?.left;
    }
    const P = e.computed(() => {
      const s = a.value;
      if (!s?.my.isHost || s.projectStatus !== "active" || s.meeting.status !== "pending_confirm") return "";
      const _ = s.meeting.confirmations.filter((w) => w.status === "pending" && s.names[w.personId]?.left).map((w) => S(w.personId));
      return _.length ? t.t("{names} 已离职，确认不了本人发言：请在「发言确认」里代为确认或跳过", { names: _.join(t.t("、")) }) : "";
    }), o = e.computed(() => {
      const s = a.value, _ = s?.disputes || 0;
      return !_ || !s ? "" : s.my.isHost ? t.t("有 {n} 段被发言人标为「不是我」（纪要里标黄的段）：改发言人，或核实后点「确认就是本人」；处理完才能终审", { n: _ }) : t.t("有 {n} 段被发言人标为「不是我」，等主持人处理", { n: _ });
    }), i = e.computed(() => {
      const s = a.value?.meeting.process;
      return !s?.restoredAt || a.value?.meeting.status === "processing" ? "" : t.t("上次重新转写没有完成（{why}），已保留原来的结果", { why: s.error || t.t("未知原因") });
    });
    function k(s) {
      return v.value.segments.filter((_) => Je(v.value, _.speakerLabel) === s).length;
    }
    function M(s) {
      return s.objection ? "warn" : s.status === "done" ? "ok" : s.status === "cancelled" ? "muted" : s.status === "to_accept" ? "brand" : "muted";
    }
    const h = e.computed(() => {
      if (!a.value) return [];
      const s = a.value.confirm, _ = [
        { key: "minutes", title: t.t("纪要内容") },
        { key: "confirm", title: t.t("发言确认"), extra: s?.total ? `${s.done}/${s.total}` : "" },
        { key: "transcript", title: t.t("转写原文") },
        { key: "files", title: t.t("文件与处理记录") }
      ];
      return (v.value.plan || ["pending_owner", "plan_confirm", "dispatched"].includes(v.value.status)) && _.push({ key: "plan", title: t.t("执行方案") }), (v.value.status === "dispatched" || a.value?.tasks.length) && _.push({ key: "tasks", title: t.t("关联任务"), extra: a.value?.tasks.length ? String(a.value.tasks.length) : "" }), _;
    });
    e.watch(h, (s) => {
      s.length && !s.some((_) => _.key === N.value) && (N.value = "minutes");
    });
    const K = e.computed(() => {
      const s = a.value;
      if (!s) return null;
      const _ = s.meeting, w = s.my, se = S(_.hostId), Ee = s.projectStatus !== "active", me = (ge, ce, _e = "primary") => Ee ? [] : [{ key: ge, label: ce, kind: _e }], Ne = (ge, ce) => ({ tone: "muted", icon: "ri-time-line", title: ge, desc: ce, actions: [] });
      switch (_.status) {
        case "pending_upload":
          return w.isHost ? { tone: "warn", icon: "ri-upload-cloud-2-line", title: t.t("上传会议文件，开始转写和整理"), desc: t.t("录音、录屏、文字记录都支持；优先上传录音或录屏，能按声纹自动认出发言人"), actions: me("pick", t.t("选择文件")) } : Ne(t.t("等待主持人 {name} 上传会议文件", { name: se }));
        case "processing": {
          const ge = s.queue?.ahead || 0, ce = w.isHost && s.can?.cancel ? me("cancel", t.t("取消处理"), "plain") : [];
          return _.process?.queued || ge > 0 ? { tone: "muted", icon: "ri-time-line", title: t.t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, ge) }), desc: t.t("同一时间只处理一场会议，轮到了自动开始"), actions: ce } : { tone: "brand", icon: "ri-loader-4-line spin", title: t.t("正在处理：{stage}", { stage: Ye[I.value] }), desc: t.t("完成后自动通知每位发言人确认本人发言"), actions: ce };
        }
        case "failed":
          return w.isHost ? { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败"), desc: _.process?.error || "", actions: me("retry", t.t("重试")) } : { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败，等待主持人 {name} 重试", { name: se }), desc: _.process?.error || "", actions: [] };
        case "pending_assign": {
          const ge = _.speakers.filter((ce) => !ce.personId && !ce.kind).length;
          return w.isHost ? { tone: "warn", icon: "ri-user-search-line", title: t.t("有 {n} 位发言人没认出来，请先指认", { n: ge }), desc: t.t("试听片段后从参会人里选人；客户、嘉宾标「外部人员」，杂音标「无效」；全部指认完自动进入发言确认"), actions: N.value === "minutes" ? [] : me("goMinutes", t.t("去指认")) } : Ne(t.t("等待主持人 {name} 指认发言人", { name: se }));
        }
        case "pending_confirm": {
          const ge = s.confirm;
          if (C.value?.status === "pending") {
            const ce = _.segments.filter((Se) => w.myLabels.includes(Se.speakerLabel) || Je(_, Se.speakerLabel) === $.value).length, _e = C.value.returnedAt ? t.t("主持人退回了你的发言：{note}。改完后重新确认。", { note: C.value.returnNote || t.t("（没有写原因）") }) : "";
            return { tone: _e ? "warn" : "brand", icon: "ri-chat-check-line", title: t.t("请核对你的 {n} 段发言", { n: ce }), desc: _e || t.t("有误的直接在纪要里修改；没问题就点「确认我的发言」"), actions: me("confirm", t.t("确认我的发言")) };
          }
          return C.value?.status === "confirmed" ? { tone: "ok", icon: "ri-check-double-line", title: t.t("你已确认本人发言"), desc: t.t("其他发言人确认中（{a}/{b}），全部确认后进入主持人终审", { a: ge.done, b: ge.total }), actions: [] } : { tone: "brand", icon: "ri-chat-check-line", title: t.t("发言人确认中 {a}/{b}", { a: ge.done, b: ge.total }), desc: w.isHost ? t.t("全部确认后自动进入你的终审；超时未确认的系统自动催办") : t.t("全部确认后进入主持人终审"), actions: N.value === "confirm" ? [] : [{ key: "goConfirm", label: t.t("查看确认进度"), kind: "soft" }] };
        }
        case "pending_review":
          return w.isHost ? { tone: "brand", icon: "ri-check-line", title: t.t("{n} 位发言人已全部确认，等你终审", { n: s.confirm.total }), desc: t.t("可直接修改任意段落，或把某段退回给指定发言人（只有被退回的人需要重新确认）"), actions: me("approve", t.t("审核通过")) } : Ne(t.t("发言人已全部确认，等待主持人 {name} 终审", { name: se }));
        case "finalized":
          return w.isHost ? {
            tone: "ok",
            icon: "ri-file-shield-2-line",
            title: t.t("纪要已定稿，下一步：是否生成任务？"),
            desc: _.decisions.length ? t.t("AI 识别出 {n} 项决议事项；选「生成任务」由 AI 拆成执行方案，再由你指定任务负责人", { n: _.decisions.length }) : t.t("没有识别到决议事项，一般选「无需生成任务」结束会议"),
            actions: Ee ? [] : [{ key: "generate", label: t.t("生成任务"), kind: "primary" }, { key: "none", label: t.t("无需生成任务"), kind: "plain" }]
          } : Ne(t.t("纪要已定稿，等待主持人 {name} 选择是否生成任务", { name: se }));
        case "ended":
          return { tone: "muted", icon: "ri-flag-line", title: t.t("会议已结束（无需生成任务）"), desc: _.finalizedAt ? t.t("纪要于 {t} 定稿", { t: Ae(_.finalizedAt) }) : "", actions: [] };
        case "pending_owner":
          return w.isHost ? { tone: "brand", icon: "ri-user-star-line", title: t.t("执行方案已生成，请指定任务负责人"), desc: t.t("任务负责人负责确认方案；确认后自动下发给各部门负责人"), actions: N.value === "plan" ? [] : me("goPlan", t.t("去指定")) } : Ne(t.t("执行方案已生成，等待主持人 {name} 指定任务负责人", { name: se }));
        case "plan_confirm":
          return w.isPlanOwner ? { tone: "brand", icon: "ri-file-list-3-line", title: t.t("请确认执行方案"), desc: t.t("可以编辑任务、增删、设完成时间；确认后按部门下发给第一负责人"), actions: N.value === "plan" ? [] : me("goPlan", t.t("去确认方案")) } : Ne(t.t("等待任务负责人 {name} 确认方案", { name: (_.plan?.ownerIds?.length ? _.plan.ownerIds : _.plan?.ownerId ? [_.plan.ownerId] : []).map((ge) => S(ge)).filter(Boolean).join(t.t("、")) }));
        case "dispatched":
          return { tone: "ok", icon: "ri-send-plane-line", title: t.t("已派发 {n} 项任务", { n: s.tasks.length || _.taskIds.length }), desc: t.t("各部门负责人接收后开始执行，进度在「任务」里跟进"), actions: N.value === "tasks" ? [] : [{ key: "goTasks", label: t.t("查看关联任务"), kind: "soft" }] };
        default:
          return null;
      }
    });
    async function te() {
      const s = m.meetingId;
      try {
        const _ = await ee("meeting.get", { id: s });
        if (s !== m.meetingId) return;
        a.value = _, d.value = "", _?.meeting?.status !== "processing" && (b.value = null);
      } catch (_) {
        d.value = ae.errorMessage(_);
      }
    }
    function R() {
      te(), E("changed");
    }
    let oe = null;
    function x() {
      oe && clearTimeout(oe), oe = setTimeout(() => {
        oe = null, te();
      }, 300);
    }
    async function ie(s) {
      if (!(!a.value || y.value)) {
        y.value = "exportAudio", d.value = "";
        try {
          const _ = await ee("meeting.exportAudio", { id: a.value.meeting.id, ...s ? { fileId: s } : {} });
          _ && r.success(t.t("已导出：{name}", { name: _.name }));
        } catch (_) {
          d.value = ae.errorMessage(_), r.error(ae.errorMessage(_));
        } finally {
          y.value = "";
        }
      }
    }
    async function ye(s) {
      if (s === "goPlan") {
        N.value = "plan";
        return;
      }
      if (s === "goTasks") {
        N.value = "tasks";
        return;
      }
      if (s === "goMinutes") {
        N.value = "minutes";
        return;
      }
      if (s === "goConfirm") {
        N.value = "confirm";
        return;
      }
      if (!a.value || y.value) return;
      const _ = a.value.meeting.id, w = a.value.my.confirmRev;
      if (!(s === "approve" && !window.confirm(a.value.meeting.minutesStale ? t.t("发言人改过后还没有重新整理纪要，决议和摘要里可能还写着原来的人。仍然审核通过？通过后纪要锁定、不能再改，并通知全部参会人。") : t.t("审核通过后纪要锁定，不能再改，并通知全部参会人。确定通过？"))) && !(s === "none" && !window.confirm(t.t("确定无需生成任务？会议将直接结束。"))) && !(s === "reprocess" && !window.confirm(t.t("用当前的转写模型把这场会议重新转写一遍？成功后发言人识别、确认状态和对纪要的修改都会换成新结果、重新走确认；重转失败或取消会保留现在的结果。"))) && !(s === "cancel" && !window.confirm(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。")))) {
        y.value = s, d.value = "";
        try {
          s === "pick" ? await ee("meeting.pickFiles", { id: _ }) && r.success(t.t("文件已上传，开始处理")) : s === "retry" ? await ee("meeting.retry", { id: _ }) : s === "reprocess" ? (await ee("meeting.reprocess", { id: _ }), r.success(t.t("已开始重新转写"))) : s === "cancel" ? (await ee("meeting.process.cancel", { id: _ }), r.success(t.t("已取消处理"))) : s === "confirm" ? (await ee("meeting.confirm", { id: _, ...typeof w == "number" ? { rev: w } : {} }), r.success(t.t("已确认你的发言"))) : s === "approve" ? (await ee("meeting.review.approve", { id: _ }), r.success(t.t("纪要已定稿，已通知参会人"))) : s === "generate" ? (await ee("meeting.decide", { id: _, decision: "generate" }), r.success(t.t("执行方案已生成，下一步指定任务负责人")), N.value = "plan") : s === "none" && await ee("meeting.decide", { id: _, decision: "none" }), await te(), E("changed");
        } catch (se) {
          if (d.value = ae.errorMessage(se), r.error(ae.errorMessage(se)), s === "confirm") {
            const Ee = ae.errorMessage(se);
            te().then(() => {
              d.value = Ee;
            });
          }
        } finally {
          y.value = "";
        }
      }
    }
    async function ve(s, _) {
      if (!a.value || y.value) return;
      const w = S(s), se = await c.prompt({
        title: _ === "skip" ? t.t("跳过确认") : t.t("代为确认"),
        message: _ === "skip" ? t.t("跳过 {name} 的确认（已离职）？可以写一句原因（可不填）：", { name: w }) : t.t("代 {name}（已离职）确认发言？请先核对过他的发言。可以写一句说明（可不填）：", { name: w }),
        confirmLabel: _ === "skip" ? t.t("跳过") : t.t("代为确认")
      });
      if (se !== null) {
        y.value = "proxy", d.value = "";
        try {
          await ee("meeting.confirm.proxy", { id: a.value.meeting.id, personId: s, mode: _, note: se.trim() }), r.success(_ === "skip" ? t.t("已跳过 {name}", { name: w }) : t.t("已代 {name} 确认", { name: w })), await te(), E("changed");
        } catch (Ee) {
          d.value = ae.errorMessage(Ee);
        } finally {
          y.value = "";
        }
      }
    }
    e.watch(() => m.focus?.seq, () => {
      const s = m.focus;
      if (!s) return;
      const _ = ["minutes", "confirm", "transcript", "files", "plan", "tasks"];
      s.tab && _.includes(s.tab) && (N.value = s.tab), s.anchor && (_.includes(s.anchor) ? N.value = s.anchor : (N.value = "minutes", f.value = s.anchor, u.value = s.seq));
    }, { immediate: !0 }), e.watch(() => Il(a.value, $.value), (s) => {
      s && E("role", s);
    }, { immediate: !0 });
    let W = null;
    e.watch(() => a.value?.meeting.status === "processing", (s) => {
      s && !W && (W = setInterval(() => {
        B.value = Date.now();
      }, 1e3)), !s && W && (clearInterval(W), W = null);
    }, { immediate: !0 });
    let L = null;
    return e.onMounted(() => {
      te(), L = Pe((s) => {
        if (s?.type === "changed") {
          (s.scope === "all" || s.scope === "meeting" && (!s.id || s.id === m.meetingId)) && x();
          return;
        }
        s?.type !== "process" || s.meetingId !== m.meetingId || (b.value = { stage: s.stage, progress: s.progress, text: s.text, at: Date.now() }, B.value = Date.now(), (s.stage === "done" || a.value && a.value.meeting.status !== "processing") && te());
      });
    }), e.onBeforeUnmount(() => {
      L?.(), oe && clearTimeout(oe), W && clearInterval(W);
    }), p({ refresh: te }), (s, _) => (e.openBlock(), e.createElementBlock("section", Uc, [
      d.value && !a.value ? (e.openBlock(), e.createElementBlock("p", Oc, [
        _[8] || (_[8] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(d.value),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-link",
            onClick: te
          },
          e.toDisplayString(s.$t("重试")),
          1
          /* TEXT */
        )
      ])) : a.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Rc, [
        _[9] || (_[9] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(s.$t("正在加载会议…")),
          1
          /* TEXT */
        )
      ])),
      a.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 顶部：标题 + 状态 + 环节进度（sticky：滚动时一直看得见） "),
          e.createElementVNode("div", qc, [
            e.createElementVNode("div", Kc, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(v.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["ss-chip", D.value]),
                  "data-test": "mm-meeting-status"
                },
                e.toDisplayString(A.value),
                3
                /* TEXT, CLASS */
              ),
              _[11] || (_[11] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ol", Hc, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(Yt), (w, se) => (e.openBlock(), e.createElementBlock("li", {
                    key: w.key,
                    class: e.normalizeClass({ done: se < O.value || v.value.status === "dispatched" && se === O.value, cur: se === O.value && v.value.status !== "dispatched", bad: se === O.value && v.value.status === "failed" }),
                    "data-test": `mm-step-${w.key}`
                  }, [
                    _[10] || (_[10] = e.createElementVNode(
                      "i",
                      { class: "mm-steps__dot" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(w.label),
                      1
                      /* TEXT */
                    )
                  ], 10, Wc))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ]),
            v.value.status === "processing" ? (e.openBlock(), e.createElementBlock("div", Gc, [
              e.createElementVNode("span", Yc, [
                e.createElementVNode(
                  "i",
                  {
                    style: e.normalizeStyle({ width: `${Y.value}%` })
                  },
                  null,
                  4
                  /* STYLE */
                )
              ]),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(s.$t("处理中 · {stage} {p}%", { stage: e.unref(Ye)[I.value], p: Y.value })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("p", Jc, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(a.value.projectName),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(e.unref(Ae)(v.value.time)),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(s.$t("主持人 {name}", { name: S(v.value.hostId) })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(q.value),
              1
              /* TEXT */
            ),
            v.value.durationSec ? (e.openBlock(), e.createElementBlock(
              "span",
              Qc,
              e.toDisplayString(e.unref(bl)(v.value.durationSec)),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          a.value.projectStatus !== "active" ? (e.openBlock(), e.createElementBlock("p", Zc, [
            _[12] || (_[12] = e.createElementVNode(
              "i",
              { class: "ri-lock-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(a.value.projectStatus === "archived" ? s.$t("项目已归档，会议只读") : s.$t("项目结项中，会议只读")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 当前环节的操作横幅 "),
          K.value ? (e.openBlock(), e.createElementBlock(
            "div",
            {
              key: 1,
              class: e.normalizeClass(["mm-banner", K.value.tone]),
              "data-test": "mm-meeting-banner"
            },
            [
              e.createElementVNode("span", Xc, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(K.value.icon)
                  },
                  null,
                  2
                  /* CLASS */
                )
              ]),
              e.createElementVNode("div", xc, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(K.value.title),
                  1
                  /* TEXT */
                ),
                K.value.desc ? (e.openBlock(), e.createElementBlock(
                  "small",
                  ed,
                  e.toDisplayString(K.value.desc),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              K.value.actions.length ? (e.openBlock(), e.createElementBlock("div", td, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(K.value.actions, (w) => (e.openBlock(), e.createElementBlock("button", {
                    key: w.key,
                    type: "button",
                    class: e.normalizeClass(["mm-btn", w.kind]),
                    disabled: !!y.value,
                    "data-test": `mm-action-${w.key}`,
                    onClick: (se) => ye(w.key)
                  }, [
                    y.value === w.key ? (e.openBlock(), e.createElementBlock("i", nd)) : e.createCommentVNode("v-if", !0),
                    e.createTextVNode(
                      e.toDisplayString(w.label),
                      1
                      /* TEXT */
                    )
                  ], 10, ld))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0)
            ],
            2
            /* CLASS */
          )) : e.createCommentVNode("v-if", !0),
          i.value ? (e.openBlock(), e.createElementBlock("p", ad, [
            _[13] || (_[13] = e.createElementVNode(
              "i",
              { class: "ri-history-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(i.value),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          o.value ? (e.openBlock(), e.createElementBlock("p", od, [
            _[14] || (_[14] = e.createElementVNode(
              "i",
              { class: "ri-user-unfollow-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(o.value),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          P.value ? (e.openBlock(), e.createElementBlock("p", sd, [
            _[15] || (_[15] = e.createElementVNode(
              "i",
              { class: "ri-user-shared-2-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(P.value),
              1
              /* TEXT */
            ),
            N.value !== "confirm" ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-link",
                onClick: _[0] || (_[0] = (w) => N.value = "confirm")
              },
              e.toDisplayString(s.$t("去处理")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0),
          d.value ? (e.openBlock(), e.createElementBlock("p", rd, [
            _[16] || (_[16] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(d.value),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 内容页签 "),
          e.createElementVNode("nav", id, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(h.value, (w) => (e.openBlock(), e.createElementBlock("button", {
                key: w.key,
                type: "button",
                role: "tab",
                class: e.normalizeClass({ on: N.value === w.key }),
                "aria-selected": N.value === w.key,
                "data-test": `mm-dtab-${w.key}`,
                onClick: (se) => N.value = w.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(w.title),
                  1
                  /* TEXT */
                ),
                w.extra ? (e.openBlock(), e.createElementBlock(
                  "span",
                  dd,
                  e.toDisplayString(w.extra),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, cd))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", md, [
            e.createElementVNode("div", ud, [
              e.createCommentVNode(" 纪要内容 "),
              N.value === "minutes" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  v.value.status === "pending_upload" || v.value.status === "processing" || v.value.status === "failed" ? (e.openBlock(), e.createBlock(xa, {
                    key: 0,
                    detail: a.value,
                    live: b.value,
                    now: B.value,
                    "wait-from": g.value,
                    onChanged: R,
                    onLog: _[1] || (_[1] = (w) => N.value = "files"),
                    onWait: _[2] || (_[2] = (w) => g.value = Date.now())
                  }, null, 8, ["detail", "live", "now", "wait-from"])) : e.createCommentVNode("v-if", !0),
                  v.value.status === "pending_assign" || a.value.my.isHost && (v.value.status === "pending_confirm" || v.value.status === "pending_review") ? (e.openBlock(), e.createBlock(Yo, {
                    key: `sa-${v.value.status}`,
                    detail: a.value,
                    onChanged: R
                  }, null, 8, ["detail"])) : e.createCommentVNode("v-if", !0),
                  v.value.segments.length || !["pending_upload", "processing", "failed"].includes(v.value.status) ? (e.openBlock(), e.createBlock(Xr, {
                    key: 2,
                    detail: a.value,
                    anchor: f.value,
                    "anchor-seq": u.value,
                    onChanged: R
                  }, null, 8, ["detail", "anchor", "anchor-seq"])) : e.createCommentVNode("v-if", !0)
                ],
                64
                /* STABLE_FRAGMENT */
              )) : N.value === "confirm" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 1 },
                [
                  e.createCommentVNode(" 发言确认 "),
                  v.value.confirmations.length ? (e.openBlock(), e.createElementBlock("div", vd, [
                    e.createElementVNode("table", kd, [
                      e.createElementVNode("thead", null, [
                        e.createElementVNode("tr", null, [
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(s.$t("发言人")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(s.$t("部门")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            gd,
                            e.toDisplayString(s.$t("发言段数")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(s.$t("状态")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(s.$t("确认时间")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(s.$t("催办")),
                            1
                            /* TEXT */
                          )
                        ])
                      ]),
                      e.createElementVNode("tbody", null, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(v.value.confirmations, (w) => (e.openBlock(), e.createElementBlock("tr", {
                            key: w.personId,
                            "data-test": `mm-confirm-${w.personId}`
                          }, [
                            e.createElementVNode("td", null, [
                              e.createElementVNode("span", fd, [
                                e.createElementVNode(
                                  "span",
                                  {
                                    class: "mm-av sm",
                                    style: e.normalizeStyle({ background: e.unref(fe)(S(w.personId)).color })
                                  },
                                  e.toDisplayString(e.unref(fe)(S(w.personId)).text),
                                  5
                                  /* TEXT, STYLE */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(S(w.personId)),
                                  1
                                  /* TEXT */
                                )
                              ]),
                              a.value.names[w.personId]?.left ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Ed,
                                e.toDisplayString(s.$t("已离职")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0)
                            ]),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(a.value.names[w.personId]?.deptName || "-"),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              Nd,
                              e.toDisplayString(k(w.personId)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", null, [
                              w.status === "confirmed" && w.proxy ? (e.openBlock(), e.createElementBlock("span", {
                                key: 0,
                                class: "ss-chip ok",
                                title: s.$t("{name} 于 {t} 操作", { name: S(w.proxy.by), t: e.unref(Ae)(w.proxy.at) })
                              }, e.toDisplayString(w.proxy.mode === "skip" ? s.$t("已跳过（离职）") : s.$t("主持人代确认")), 9, $d)) : w.status === "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Vd,
                                e.toDisplayString(s.$t("已确认")),
                                1
                                /* TEXT */
                              )) : w.returnedAt ? (e.openBlock(), e.createElementBlock("span", {
                                key: 2,
                                class: "ss-chip bad",
                                title: w.returnNote || ""
                              }, e.toDisplayString(s.$t("被退回")), 9, bd)) : (e.openBlock(), e.createElementBlock(
                                "span",
                                hd,
                                e.toDisplayString(s.$t("未确认")),
                                1
                                /* TEXT */
                              )),
                              w.returnedAt && w.returnNote && w.status !== "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "small",
                                _d,
                                e.toDisplayString(w.returnNote),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              w.proxy?.note ? (e.openBlock(), e.createElementBlock(
                                "small",
                                Bd,
                                e.toDisplayString(w.proxy.note),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              ne(w) ? (e.openBlock(), e.createElementBlock("span", Sd, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!y.value,
                                  "data-test": `mm-proxy-confirm-${w.personId}`,
                                  onClick: (se) => ve(w.personId, "confirm")
                                }, e.toDisplayString(s.$t("代为确认")), 9, wd),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!y.value,
                                  "data-test": `mm-proxy-skip-${w.personId}`,
                                  onClick: (se) => ve(w.personId, "skip")
                                }, e.toDisplayString(s.$t("跳过")), 9, Dd)
                              ])) : e.createCommentVNode("v-if", !0)
                            ]),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(w.confirmedAt ? e.unref(Ae)(w.confirmedAt) : "-"),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(w.remindedAt ? s.$t("已催办 {t}", { t: e.unref(Ae)(w.remindedAt) }) : "-"),
                              1
                              /* TEXT */
                            )
                          ], 8, yd))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    pd,
                    e.toDisplayString(s.$t("转写和发言人识别完成后，这里显示每位发言人的确认状态")),
                    1
                    /* TEXT */
                  )),
                  e.createElementVNode(
                    "small",
                    Cd,
                    e.toDisplayString(s.$t("超过 {h} 小时未确认，系统自动催办（只提醒，不改状态）；全员确认后自动进入主持人终审。", { h: T.value })),
                    1
                    /* TEXT */
                  )
                ],
                64
                /* STABLE_FRAGMENT */
              )) : N.value === "transcript" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 2 },
                [
                  e.createCommentVNode(" 转写原文 "),
                  e.createCommentVNode(" 2.0.13：每段可导出这段录音；勾选多段（可按发言人全选）合成一个文件导出，可带同名文字稿 "),
                  e.createVNode(Pc, {
                    d: a.value,
                    "has-audio": F.value,
                    "exporting-all": y.value === "exportAudio",
                    onExportAudio: _[3] || (_[3] = (w) => ie())
                  }, null, 8, ["d", "has-audio", "exporting-all"])
                ],
                64
                /* STABLE_FRAGMENT */
              )) : N.value === "files" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 3 },
                [
                  e.createCommentVNode(" 文件与处理记录 "),
                  e.createElementVNode("div", Td, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(s.$t("上传的文件")),
                      1
                      /* TEXT */
                    ),
                    _[17] || (_[17] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    a.value.my.isHost && a.value.projectStatus === "active" && (v.value.status === "pending_upload" || v.value.status === "failed") ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!y.value,
                      onClick: _[4] || (_[4] = (w) => ye("pick"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(y.value === "pick" ? "ri-loader-4-line spin" : "ri-upload-2-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(s.$t("上传文件")),
                        1
                        /* TEXT */
                      )
                    ], 8, Id)) : e.createCommentVNode("v-if", !0),
                    F.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!y.value,
                      "data-test": "mm-files-export-audio",
                      onClick: _[5] || (_[5] = (w) => ie())
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(y.value === "exportAudio" ? "ri-loader-4-line spin" : "ri-download-2-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(s.$t("导出录音")),
                        1
                        /* TEXT */
                      )
                    ], 8, Md)) : e.createCommentVNode("v-if", !0),
                    V.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 2,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!y.value,
                      "data-test": "mm-reprocess",
                      title: s.$t("换了更准的转写模型后，用现在的模型把这场会议重新转写一遍"),
                      onClick: _[6] || (_[6] = (w) => ye("reprocess"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(y.value === "reprocess" ? "ri-loader-4-line spin" : "ri-refresh-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(s.$t("用当前模型重新转写")),
                        1
                        /* TEXT */
                      )
                    ], 8, Ad)) : e.createCommentVNode("v-if", !0)
                  ]),
                  v.value.files.length ? (e.openBlock(), e.createElementBlock("div", zd, [
                    e.createElementVNode("table", Ld, [
                      e.createElementVNode("thead", null, [
                        e.createElementVNode("tr", null, [
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(s.$t("文件")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(s.$t("类型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            Fd,
                            e.toDisplayString(s.$t("大小")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(s.$t("上传时间")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(s.$t("操作")),
                            1
                            /* TEXT */
                          )
                        ])
                      ]),
                      e.createElementVNode("tbody", null, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(v.value.files, (w) => (e.openBlock(), e.createElementBlock("tr", {
                            key: w.id
                          }, [
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(w.name),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(e.unref(jt)[w.kind] || w.kind),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              Pd,
                              e.toDisplayString(e.unref(Vl)(w.size)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(e.unref(Ae)(w.uploadedAt)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", null, [
                              w.path ? (e.openBlock(), e.createElementBlock("button", {
                                key: 0,
                                type: "button",
                                class: "ss-link",
                                disabled: !!y.value,
                                "data-test": `mm-file-export-${w.id}`,
                                onClick: (se) => ie(w.id)
                              }, e.toDisplayString(s.$t("导出")), 9, Ud)) : (e.openBlock(), e.createElementBlock("span", Od, "-"))
                            ])
                          ]))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    jd,
                    e.toDisplayString(s.$t("还没有上传文件")),
                    1
                    /* TEXT */
                  )),
                  e.createElementVNode("div", Rd, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(s.$t("处理记录")),
                      1
                      /* TEXT */
                    ),
                    v.value.process ? (e.openBlock(), e.createElementBlock("span", qd, [
                      e.createTextVNode(
                        e.toDisplayString(s.$t("{stage} · {p}%", { stage: e.unref(Ye)[v.value.process.stage], p: Math.round(v.value.process.progress || 0) })),
                        1
                        /* TEXT */
                      ),
                      v.value.process.finishedAt ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createTextVNode(
                            " · " + e.toDisplayString(s.$t("完成于 {t}", { t: e.unref(Ae)(v.value.process.finishedAt) })),
                            1
                            /* TEXT */
                          )
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : e.createCommentVNode("v-if", !0)
                    ])) : e.createCommentVNode("v-if", !0),
                    _[18] || (_[18] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    a.value.my.isHost && a.value.projectStatus === "active" && v.value.status === "failed" ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm primary",
                      disabled: !!y.value,
                      "data-test": "mm-files-retry",
                      onClick: _[7] || (_[7] = (w) => ye("retry"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(y.value === "retry" ? "ri-loader-4-line spin" : "ri-restart-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(s.$t("重试")),
                        1
                        /* TEXT */
                      )
                    ], 8, Kd)) : e.createCommentVNode("v-if", !0)
                  ]),
                  v.value.process?.error ? (e.openBlock(), e.createElementBlock("p", Hd, [
                    _[19] || (_[19] = e.createElementVNode(
                      "i",
                      { class: "ri-error-warning-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(v.value.process.error),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0),
                  v.value.process?.log?.length ? (e.openBlock(), e.createElementBlock("ol", Gd, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(v.value.process.log, (w, se) => (e.openBlock(), e.createElementBlock("li", { key: se }, [
                        e.createElementVNode(
                          "time",
                          null,
                          e.toDisplayString(e.unref(Ae)(w.at)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(w.text),
                          1
                          /* TEXT */
                        )
                      ]))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Wd,
                    e.toDisplayString(s.$t("还没有处理记录")),
                    1
                    /* TEXT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : N.value === "plan" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 4 },
                [
                  e.createCommentVNode(" 执行方案 "),
                  e.createVNode(Ji, {
                    detail: a.value,
                    onChanged: R
                  }, null, 8, ["detail"])
                ],
                2112
                /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
              )) : N.value === "tasks" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 5 },
                [
                  e.createCommentVNode(" 关联任务 "),
                  a.value.tasks.length ? (e.openBlock(), e.createElementBlock("ul", Jd, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(a.value.tasks, (w) => (e.openBlock(), e.createElementBlock("li", {
                        key: w.id,
                        onClick: (se) => e.unref(Be)({ kind: "task", id: w.id })
                      }, [
                        e.createElementVNode("div", Zd, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(w.title),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(w.deptName) + " · " + e.toDisplayString(w.assigneeName) + " · " + e.toDisplayString(s.$t("截止 {d}", { d: w.due })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("span", Xd, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass({ bad: w.overdue }),
                              style: e.normalizeStyle({ width: `${Math.max(0, Math.min(100, w.percent || 0))}%` })
                            },
                            null,
                            6
                            /* CLASS, STYLE */
                          )
                        ]),
                        e.createElementVNode(
                          "small",
                          xd,
                          e.toDisplayString(Math.round(w.percent || 0)) + "%",
                          1
                          /* TEXT */
                        ),
                        w.overdue ? (e.openBlock(), e.createElementBlock(
                          "span",
                          em,
                          e.toDisplayString(s.$t("逾期 {n} 天", { n: w.overdueDays })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode(
                          "span",
                          {
                            class: e.normalizeClass(["ss-chip", M(w)])
                          },
                          e.toDisplayString(e.unref(Jt)(w.objection) || e.unref(Qe)[w.status]),
                          3
                          /* TEXT, CLASS */
                        ),
                        _[20] || (_[20] = e.createElementVNode(
                          "i",
                          {
                            class: "ri-arrow-right-s-line",
                            "aria-hidden": "true"
                          },
                          null,
                          -1
                          /* CACHED */
                        ))
                      ], 8, Qd))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Yd,
                    e.toDisplayString(s.$t("这场会议还没有派发任务")),
                    1
                    /* TEXT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createCommentVNode(" 右侧栏：决议事项 + 参会人 "),
            e.createElementVNode("aside", tm, [
              e.createVNode(ys, {
                detail: a.value,
                onChanged: R
              }, null, 8, ["detail"]),
              e.createElementVNode("section", lm, [
                e.createElementVNode("h5", null, [
                  e.createTextVNode(
                    e.toDisplayString(s.$t("参会人")) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(v.value.attendeeIds.length),
                    1
                    /* TEXT */
                  ),
                  H.value ? (e.openBlock(), e.createElementBlock(
                    "small",
                    nm,
                    " · " + e.toDisplayString(H.value),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", am, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(v.value.attendeeIds, (w) => (e.openBlock(), e.createElementBlock("span", {
                      key: w,
                      class: e.normalizeClass(["mm-av", { host: w === v.value.hostId }]),
                      style: e.normalizeStyle({ background: e.unref(fe)(S(w)).color }),
                      title: w === v.value.hostId ? s.$t("{name}（主持人）", { name: S(w) }) : S(w)
                    }, e.toDisplayString(e.unref(fe)(S(w)).text), 15, om))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])
            ])
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), rm = /* @__PURE__ */ de(sm, [["__scopeId", "data-v-c389e52a"]]), im = ["aria-label"], cm = { class: "mm-cd" }, dm = { class: "mm-cd__head" }, mm = ["title"], um = { class: "mm-cd__body" }, pm = {
  key: 0,
  class: "ss-note danger"
}, vm = {
  key: 1,
  class: "ss-note warn"
}, km = { class: "ss-field" }, gm = { value: "" }, ym = ["value"], fm = { class: "ss-field" }, Em = ["placeholder"], Nm = { class: "mm-cd__row" }, $m = { class: "ss-field" }, Vm = { class: "ss-field" }, bm = {
  class: "mm-cd__seg",
  role: "radiogroup"
}, hm = ["aria-checked", "data-test", "onClick"], _m = { class: "ss-field" }, Bm = { class: "ss-muted" }, Sm = { class: "ss-field" }, wm = { class: "ss-muted" }, Dm = {
  key: 0,
  class: "mm-cd__chips"
}, Cm = ["title", "onClick"], Tm = { class: "mm-cd__picker" }, Im = { class: "mm-cd__search" }, Mm = ["placeholder"], Am = { class: "mm-cd__groups" }, jm = { class: "mm-cd__ghead" }, zm = ["onClick"], Lm = ["data-test"], Fm = ["checked", "disabled", "onChange"], Pm = {
  key: 0,
  class: "mm-cd__none"
}, Um = { class: "ss-muted" }, Om = {
  key: 2,
  class: "ss-note danger"
}, Rm = { class: "mm-cd__foot" }, qm = { class: "ss-muted" }, Km = ["disabled"], Hm = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingCreateDialog",
  props: {
    projectId: {}
  },
  emits: ["close", "created"],
  setup(n, { emit: p }) {
    const l = n, m = p, E = ["offline", "tencent", "zoom"], r = Ve.useNotificationStore(), c = e.ref([]), a = e.ref({ depts: [], people: [] }), d = e.ref(!1), y = e.ref(""), N = e.ref(""), f = e.ref(!1), u = e.ref(""), b = e.ref(/* @__PURE__ */ new Set());
    function B() {
      const C = /* @__PURE__ */ new Date();
      return C.setMinutes(0, 0, 0), C.setHours(C.getHours() + 1), C.getTime();
    }
    const g = e.reactive({
      projectId: l.projectId || "",
      title: "",
      time: Nl(B()),
      source: "offline",
      hostId: pe.value?.me?.person?.id || ""
    }), v = e.computed(() => Xt(a.value, u.value)), $ = e.computed(() => {
      const C = new Set(b.value);
      return g.hostId && C.add(g.hostId), a.value.people.filter((F) => C.has(F.id));
    }), T = e.computed(() => $.value.length);
    function O(C) {
      if (C === g.hostId) return;
      const F = new Set(b.value);
      F.has(C) ? F.delete(C) : F.add(C), b.value = F;
    }
    function D(C) {
      const F = new Set(b.value), V = C.every((S) => F.has(S.id));
      for (const S of C)
        S.id !== g.hostId && (V ? F.delete(S.id) : F.add(S.id));
      b.value = F;
    }
    function A() {
      f.value || m("close");
    }
    function I(C) {
      C.key === "Escape" && A();
    }
    async function Y() {
      if (f.value) return;
      N.value = "";
      const C = $l(g.time);
      if (!g.projectId) {
        N.value = t.t("请选择所属项目");
        return;
      }
      if (!g.title.trim()) {
        N.value = t.t("请填写会议主题");
        return;
      }
      if (!Number.isFinite(C)) {
        N.value = t.t("请填写会议时间");
        return;
      }
      if (!g.hostId) {
        N.value = t.t("请选择主持人");
        return;
      }
      const F = [.../* @__PURE__ */ new Set([g.hostId, ...b.value])];
      if (F.length < 2) {
        N.value = t.t("请至少再选一位参会人");
        return;
      }
      f.value = !0;
      try {
        const V = await ee("meeting.create", {
          projectId: g.projectId,
          title: g.title.trim(),
          time: C,
          source: g.source,
          hostId: g.hostId,
          attendeeIds: F
        });
        r.success(t.t("会议已创建，下一步上传会议文件")), m("created", V.id);
      } catch (V) {
        N.value = ae.errorMessage(V);
      } finally {
        f.value = !1;
      }
    }
    return e.onMounted(async () => {
      document.addEventListener("keydown", I);
      try {
        const [C, F] = await Promise.all([
          ee("project.list", { status: "active" }),
          Re()
        ]);
        c.value = (Array.isArray(C) ? C : []).filter((V) => !V.status || V.status === "active"), a.value = F, !g.projectId && c.value.length === 1 && (g.projectId = c.value[0].id);
      } catch (C) {
        y.value = ae.errorMessage(C);
      } finally {
        d.value = !0;
      }
    }), e.onBeforeUnmount(() => document.removeEventListener("keydown", I)), (C, F) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode("div", {
        class: "mm-dialog-overlay",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": C.$t("创建会议"),
        "data-test": "mm-create-dialog",
        onClick: e.withModifiers(A, ["self"])
      }, [
        e.createElementVNode("section", cm, [
          e.createElementVNode("header", dm, [
            e.createElementVNode(
              "h3",
              null,
              e.toDisplayString(C.$t("创建会议")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-cd__x",
              title: C.$t("关闭"),
              onClick: A
            }, [...F[5] || (F[5] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, mm)
          ]),
          e.createElementVNode("div", um, [
            y.value ? (e.openBlock(), e.createElementBlock("p", pm, [
              F[6] || (F[6] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(y.value),
                1
                /* TEXT */
              )
            ])) : d.value && !c.value.length ? (e.openBlock(), e.createElementBlock("p", vm, [
              F[7] || (F[7] = e.createElementVNode(
                "i",
                { class: "ri-information-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(C.$t("没有进行中的项目：先在「项目」里新建项目（结项中、已归档的项目不能新建会议）。")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", km, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(C.$t("所属项目")) + " ",
                  1
                  /* TEXT */
                ),
                F[8] || (F[8] = e.createElementVNode(
                  "b",
                  { class: "req" },
                  "*",
                  -1
                  /* CACHED */
                ))
              ]),
              e.withDirectives(e.createElementVNode(
                "select",
                {
                  "onUpdate:modelValue": F[0] || (F[0] = (V) => g.projectId = V),
                  "data-test": "mm-create-project"
                },
                [
                  e.createElementVNode(
                    "option",
                    gm,
                    e.toDisplayString(C.$t("选择项目")),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(c.value, (V) => (e.openBlock(), e.createElementBlock("option", {
                      key: V.id,
                      value: V.id
                    }, e.toDisplayString(V.name), 9, ym))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ],
                512
                /* NEED_PATCH */
              ), [
                [e.vModelSelect, g.projectId]
              ])
            ]),
            e.createElementVNode("label", fm, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(C.$t("会议主题")) + " ",
                  1
                  /* TEXT */
                ),
                F[9] || (F[9] = e.createElementVNode(
                  "b",
                  { class: "req" },
                  "*",
                  -1
                  /* CACHED */
                ))
              ]),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": F[1] || (F[1] = (V) => g.title = V),
                type: "text",
                maxlength: "80",
                placeholder: C.$t("例如：A2 量产导入第 5 次周例会"),
                "data-test": "mm-create-title"
              }, null, 8, Em), [
                [e.vModelText, g.title]
              ])
            ]),
            e.createElementVNode("div", Nm, [
              e.createElementVNode("label", $m, [
                e.createElementVNode("span", null, [
                  e.createTextVNode(
                    e.toDisplayString(C.$t("会议时间")) + " ",
                    1
                    /* TEXT */
                  ),
                  F[10] || (F[10] = e.createElementVNode(
                    "b",
                    { class: "req" },
                    "*",
                    -1
                    /* CACHED */
                  ))
                ]),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": F[2] || (F[2] = (V) => g.time = V),
                    type: "datetime-local",
                    "data-test": "mm-create-time"
                  },
                  null,
                  512
                  /* NEED_PATCH */
                ), [
                  [e.vModelText, g.time]
                ])
              ]),
              e.createElementVNode("div", Vm, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(C.$t("来源")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", bm, [
                  (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(E, (V) => e.createElementVNode("button", {
                      key: V,
                      type: "button",
                      role: "radio",
                      "aria-checked": g.source === V,
                      class: e.normalizeClass({ on: g.source === V }),
                      "data-test": `mm-create-source-${V}`,
                      onClick: (S) => g.source = V
                    }, e.toDisplayString(e.unref(Et)[V]), 11, hm)),
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode("div", _m, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(C.$t("主持人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  Bm,
                  e.toDisplayString(C.$t("（默认是你，可以改；主持人负责上传、指认、终审）")),
                  1
                  /* TEXT */
                )
              ]),
              e.createVNode(st, {
                modelValue: g.hostId,
                "onUpdate:modelValue": F[3] || (F[3] = (V) => g.hostId = V),
                people: a.value,
                "aria-label": C.$t("主持人"),
                "data-test": "mm-create-host"
              }, null, 8, ["modelValue", "people", "aria-label"])
            ]),
            e.createElementVNode("div", Sm, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(C.$t("参会人")) + " ",
                  1
                  /* TEXT */
                ),
                F[11] || (F[11] = e.createElementVNode(
                  "b",
                  { class: "req" },
                  "*",
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "small",
                  wm,
                  e.toDisplayString(C.$t("已选 {n} 人（主持人自动参会）", { n: T.value })),
                  1
                  /* TEXT */
                )
              ]),
              $.value.length ? (e.openBlock(), e.createElementBlock("div", Dm, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList($.value, (V) => (e.openBlock(), e.createElementBlock("span", {
                    key: V.id,
                    class: "mm-cd__chip"
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(V.name) + " ",
                      1
                      /* TEXT */
                    ),
                    V.id !== g.hostId ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      title: C.$t("移除"),
                      onClick: (S) => O(V.id)
                    }, [...F[12] || (F[12] = [
                      e.createElementVNode(
                        "i",
                        { class: "ri-close-line" },
                        null,
                        -1
                        /* CACHED */
                      )
                    ])], 8, Cm)) : e.createCommentVNode("v-if", !0)
                  ]))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", Tm, [
                e.createElementVNode("label", Im, [
                  F[13] || (F[13] = e.createElementVNode(
                    "i",
                    {
                      class: "ri-search-line",
                      "aria-hidden": "true"
                    },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.withDirectives(e.createElementVNode("input", {
                    "onUpdate:modelValue": F[4] || (F[4] = (V) => u.value = V),
                    type: "search",
                    placeholder: C.$t("搜索姓名、职务"),
                    "data-test": "mm-create-search"
                  }, null, 8, Mm), [
                    [e.vModelText, u.value]
                  ])
                ]),
                e.createElementVNode("div", Am, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(v.value, (V) => (e.openBlock(), e.createElementBlock("div", {
                      key: V.id,
                      class: "mm-cd__group"
                    }, [
                      e.createElementVNode("div", jm, [
                        e.createElementVNode(
                          "b",
                          null,
                          e.toDisplayString(V.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(V.people.length),
                          1
                          /* TEXT */
                        ),
                        F[14] || (F[14] = e.createElementVNode(
                          "span",
                          { class: "mm-grow" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          onClick: (S) => D(V.people)
                        }, e.toDisplayString(V.people.every((S) => b.value.has(S.id)) ? C.$t("取消全选") : C.$t("全选")), 9, zm)
                      ]),
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(V.people, (S) => (e.openBlock(), e.createElementBlock("label", {
                          key: S.id,
                          class: "mm-cd__person",
                          "data-test": `mm-create-person-${S.id}`
                        }, [
                          e.createElementVNode("input", {
                            type: "checkbox",
                            checked: b.value.has(S.id) || S.id === g.hostId,
                            disabled: S.id === g.hostId,
                            onChange: (q) => O(S.id)
                          }, null, 40, Fm),
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(fe)(S.name).color })
                            },
                            e.toDisplayString(e.unref(fe)(S.name).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(S.name),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(S.title || ""),
                            1
                            /* TEXT */
                          )
                        ], 8, Lm))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  d.value && !v.value.length ? (e.openBlock(), e.createElementBlock(
                    "p",
                    Pm,
                    e.toDisplayString(u.value.trim() ? C.$t("没有找到这个人") : C.$t("组织里还没有人员")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ]),
              e.createElementVNode("small", Um, [
                F[15] || (F[15] = e.createElementVNode(
                  "i",
                  { class: "ri-information-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  " " + e.toDisplayString(C.$t("找不到人员请联系管理员同步通讯录")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            N.value ? (e.openBlock(), e.createElementBlock("p", Om, [
              F[16] || (F[16] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(N.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("footer", Rm, [
            e.createElementVNode(
              "span",
              qm,
              e.toDisplayString(C.$t("创建后在会议详情里上传录音、录屏或文字记录")),
              1
              /* TEXT */
            ),
            F[17] || (F[17] = e.createElementVNode(
              "span",
              { class: "mm-grow" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "button",
              {
                type: "button",
                class: "ss-btn",
                onClick: A
              },
              e.toDisplayString(C.$t("取消")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: f.value,
              "data-test": "mm-create-submit",
              onClick: Y
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(f.value ? "ri-loader-4-line spin" : "ri-add-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(C.$t("创建会议")),
                1
                /* TEXT */
              )
            ], 8, Km)
          ])
        ])
      ], 8, im)
    ]));
  }
}), nl = /* @__PURE__ */ de(Hm, [["__scopeId", "data-v-b8a4a4be"]]), Wm = {
  class: "mm-meetings",
  "data-test": "mm-meetings"
}, Gm = { class: "mm-meetings__head" }, Ym = { class: "mm-search" }, Jm = ["placeholder"], Qm = {
  key: 0,
  class: "ss-note danger"
}, Zm = {
  class: "mm-mlist",
  "data-test": "mm-meeting-list-pane"
}, Xm = { class: "mm-chips" }, xm = ["data-test", "onClick"], eu = {
  key: 0,
  class: "mm-mlist__state"
}, tu = {
  key: 1,
  class: "mm-mlist__empty"
}, lu = {
  key: 0,
  class: "mm-mlist__group"
}, nu = ["data-test", "onClick", "onKeydown"], au = { class: "mm-mcard__title" }, ou = { class: "mm-mcard__name" }, su = ["title"], ru = ["disabled", "title", "aria-label", "data-test", "onClick"], iu = { class: "mm-mcard__meta" }, cu = {
  key: 1,
  class: "mm-placeholder"
}, du = 20, mu = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingsTab",
  emits: ["role"],
  setup(n, { expose: p, emit: l }) {
    const m = [
      { key: "all", title: t.t("全部") },
      { key: "todo", title: t.t("待我处理") },
      { key: "processing", title: t.t("处理中") },
      { key: "final", title: t.t("已定稿") }
    ], E = l, r = Ve.useNotificationStore(), c = e.ref("all"), a = e.ref(""), d = e.ref(!1), y = e.ref(""), N = e.ref(""), f = e.ref(!1), u = e.ref(ft.value), b = e.ref(null), B = e.ref(null), g = e.reactive({ all: [], todo: [], processing: [], final: [] }), v = e.ref(null), $ = e.ref(0), T = e.ref(0);
    function O(k) {
      for (let M = k.parentElement; M; M = M.parentElement) {
        const h = getComputedStyle(M).overflowY;
        if (h === "auto" || h === "scroll") return M;
      }
      return null;
    }
    function D() {
      const k = v.value;
      if (!k) return;
      const M = O(k), h = k.getBoundingClientRect(), K = M ? h.top - M.getBoundingClientRect().top + M.scrollTop : h.top + window.scrollY, te = M ? M.clientHeight : window.innerHeight, R = M && parseFloat(getComputedStyle(M).paddingBottom) || 0, oe = window.devicePixelRatio || 1, x = h.top * oe, ie = (Math.ceil(x - 1e-3) - x) / oe;
      T.value = ie > 0.01 ? Math.round(ie * 1e3) / 1e3 : 0, $.value = Math.max(480, Math.floor(te - K - T.value - R - du));
    }
    let A = null;
    e.onMounted(() => {
      D();
      const k = v.value, M = k ? O(k) : null;
      if (typeof ResizeObserver < "u") {
        A = new ResizeObserver(() => D()), M && A.observe(M);
        const h = k?.parentElement;
        h && A.observe(h);
      }
      window.addEventListener("resize", D);
    }), e.onBeforeUnmount(() => {
      A?.disconnect(), A = null, window.removeEventListener("resize", D);
    });
    const I = e.computed(() => ({ all: g.all.length, todo: g.todo.length, processing: g.processing.length, final: g.final.length })), Y = e.computed(() => g[c.value]), C = e.computed(() => [
      { key: "mine", title: t.t("需要我处理"), items: Y.value.filter((k) => k.needsMe) },
      { key: "other", title: t.t("其他"), items: Y.value.filter((k) => !k.needsMe) }
    ]);
    let F = 0, V = "";
    async function S() {
      const k = ++F;
      d.value = !0;
      try {
        const M = a.value.trim(), h = await Promise.all(m.map((te) => ee("meeting.list", { filter: te.key, ...M ? { q: M } : {} })));
        if (k !== F) return;
        m.forEach((te, R) => {
          g[te.key] = Array.isArray(h[R]) ? h[R] : [];
        }), N.value = "";
        const K = !g.all.some((te) => te.id === u.value) && !M && u.value !== V;
        if (!u.value || K) {
          const te = g.all.find((R) => R.needsMe) || g.all[0];
          te ? H(te.id) : u.value = "";
        }
      } catch (M) {
        k === F && (N.value = ae.errorMessage(M));
      } finally {
        k === F && (d.value = !1);
      }
    }
    async function q() {
      await Promise.all([S(), B.value?.refresh?.()]);
    }
    function H(k) {
      k !== u.value && (b.value = null), u.value = k, ft.value = k;
    }
    e.watch(u, (k) => {
      k || E("role", "");
    });
    function ne(k) {
      f.value = !1, c.value = "all", a.value = "", H(k), S();
    }
    async function P(k) {
      if (y.value) return;
      const M = k.taskCount ? t.t("确定删除会议「{title}」？该会议的文件、纪要以及关联的 {n} 项任务和通知都会一并删除，无法恢复。", { title: k.title, n: k.taskCount }) : t.t("确定删除会议「{title}」？该会议的文件、纪要和相关通知都会一并删除，无法恢复。", { title: k.title });
      if (window.confirm(M)) {
        y.value = k.id;
        try {
          await ee("meeting.delete", { id: k.id }), u.value === k.id && (u.value = "", ft.value = ""), V === k.id && (V = ""), r.success(t.t("已删除会议")), await Promise.all([S(), he().catch(() => {
          })]);
        } catch (h) {
          const K = ae.errorMessage(h);
          N.value = K, r.error(K);
        } finally {
          y.value = "";
        }
      }
    }
    function o() {
      const k = Ie.value;
      k.tab !== "meetings" || !k.link || k.link.kind !== "meeting" && k.link.kind !== "meeting_plan" || (g.all.some((M) => M.id === k.link.id) || (c.value = "all", a.value = ""), V = k.link.id, H(k.link.id), b.value = { tab: k.link.kind === "meeting_plan" ? "plan" : void 0, anchor: k.link.anchor, seq: k.seq });
    }
    e.watch(() => Ie.value.seq, o);
    let i = null;
    return e.watch(a, () => {
      i && clearTimeout(i), i = setTimeout(() => {
        i = null, S();
      }, 250);
    }), e.onMounted(() => {
      o(), At.value && (At.value = !1, f.value = !0), S();
    }), e.onBeforeUnmount(() => {
      i && clearTimeout(i);
    }), p({ refresh: q }), (k, M) => (e.openBlock(), e.createElementBlock("div", Wm, [
      e.createElementVNode("header", Gm, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(k.$t("会议")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(k.$t("上传会议文件后自动转写、识别发言人、整理纪要")),
          1
          /* TEXT */
        ),
        M[7] || (M[7] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", Ym, [
          M[5] || (M[5] = e.createElementVNode(
            "i",
            {
              class: "ri-search-line",
              "aria-hidden": "true"
            },
            null,
            -1
            /* CACHED */
          )),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": M[0] || (M[0] = (h) => a.value = h),
            type: "search",
            placeholder: k.$t("搜索会议、项目"),
            "data-test": "mm-meeting-search"
          }, null, 8, Jm), [
            [e.vModelText, a.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "mm-btn primary",
          "data-test": "mm-meeting-create",
          onClick: M[1] || (M[1] = (h) => f.value = !0)
        }, [
          M[6] || (M[6] = e.createElementVNode(
            "i",
            { class: "ri-add-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(k.$t("创建会议")),
            1
            /* TEXT */
          )
        ])
      ]),
      N.value ? (e.openBlock(), e.createElementBlock("p", Qm, [
        M[8] || (M[8] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(N.value),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-link",
            onClick: q
          },
          e.toDisplayString(k.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode(
        "div",
        {
          ref_key: "gridEl",
          ref: v,
          class: "mm-meetings__grid",
          style: e.normalizeStyle($.value ? { "--mm-pane-h": `${$.value}px`, paddingTop: T.value ? `${T.value}px` : void 0 } : void 0)
        },
        [
          e.createElementVNode("aside", Zm, [
            e.createElementVNode("div", Xm, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(m, (h) => e.createElementVNode("button", {
                  key: h.key,
                  type: "button",
                  class: e.normalizeClass(["mm-chip", { on: c.value === h.key }]),
                  "data-test": `mm-meeting-filter-${h.key}`,
                  onClick: (K) => c.value = h.key
                }, [
                  e.createTextVNode(
                    e.toDisplayString(h.title) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(I.value[h.key]),
                    1
                    /* TEXT */
                  )
                ], 10, xm)),
                64
                /* STABLE_FRAGMENT */
              ))
            ]),
            d.value && !g.all.length ? (e.openBlock(), e.createElementBlock("p", eu, [
              M[9] || (M[9] = e.createElementVNode(
                "i",
                { class: "ri-loader-4-line spin" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(k.$t("正在加载会议…")),
                1
                /* TEXT */
              )
            ])) : Y.value.length ? (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              { key: 2 },
              e.renderList(C.value, (h) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: h.key
                },
                [
                  h.items.length ? (e.openBlock(), e.createElementBlock("div", lu, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(h.title),
                      1
                      /* TEXT */
                    ),
                    M[10] || (M[10] = e.createElementVNode(
                      "i",
                      null,
                      null,
                      -1
                      /* CACHED */
                    ))
                  ])) : e.createCommentVNode("v-if", !0),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(h.items, (K) => (e.openBlock(), e.createElementBlock("div", {
                      key: K.id,
                      role: "button",
                      tabindex: "0",
                      class: e.normalizeClass(["mm-mcard", { on: K.id === u.value }]),
                      "data-test": `mm-meeting-${K.id}`,
                      onClick: (te) => H(K.id),
                      onKeydown: [
                        e.withKeys(e.withModifiers((te) => H(K.id), ["self"]), ["enter"]),
                        e.withKeys(e.withModifiers((te) => H(K.id), ["self", "prevent"]), ["space"])
                      ]
                    }, [
                      e.createElementVNode("span", au, [
                        e.createElementVNode(
                          "span",
                          ou,
                          e.toDisplayString(K.title),
                          1
                          /* TEXT */
                        ),
                        K.needsMe ? (e.openBlock(), e.createElementBlock("i", {
                          key: 0,
                          class: "mm-mcard__dot",
                          title: k.$t("需要我处理")
                        }, null, 8, su)) : e.createCommentVNode("v-if", !0),
                        K.canDelete !== !1 ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "mm-mcard__del",
                          disabled: y.value === K.id,
                          title: k.$t("删除会议"),
                          "aria-label": k.$t("删除会议"),
                          "data-test": `mm-meeting-delete-${K.id}`,
                          onClick: e.withModifiers((te) => P(K), ["stop"])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(y.value === K.id ? "ri-loader-4-line spin" : "ri-delete-bin-line"),
                              "aria-hidden": "true"
                            },
                            null,
                            2
                            /* CLASS */
                          )
                        ], 8, ru)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("span", iu, [
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(K.projectName) + " · " + e.toDisplayString(e.unref(it)(K.time)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          {
                            class: e.normalizeClass(["mm-tag", e.unref(Bt)[K.status]])
                          },
                          e.toDisplayString(K.confirmText || e.unref(lt)[K.status]),
                          3
                          /* TEXT, CLASS */
                        )
                      ])
                    ], 42, nu))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              ))),
              128
              /* KEYED_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock("div", tu, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(a.value.trim() ? k.$t("没有找到匹配的会议") : c.value === "all" ? k.$t("还没有参加过会议") : k.$t("这个筛选下没有会议")),
                1
                /* TEXT */
              ),
              c.value === "all" && !a.value.trim() ? (e.openBlock(), e.createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: "ss-link",
                  onClick: M[2] || (M[2] = (h) => f.value = !0)
                },
                e.toDisplayString(k.$t("新建会议")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]))
          ]),
          u.value ? (e.openBlock(), e.createBlock(rm, {
            key: u.value,
            ref_key: "detailRef",
            ref: B,
            class: "mm-meetings__detail",
            "meeting-id": u.value,
            focus: b.value,
            onChanged: S,
            onRole: M[3] || (M[3] = (h) => E("role", h))
          }, null, 8, ["meeting-id", "focus"])) : (e.openBlock(), e.createElementBlock("section", cu, [
            M[11] || (M[11] = e.createElementVNode(
              "i",
              {
                class: "ri-file-list-3-line",
                "aria-hidden": "true"
              },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(g.all.length ? k.$t("选择左侧的会议查看详情") : k.$t("新建一场会议，上传录音或文字记录后自动整理纪要")),
              1
              /* TEXT */
            )
          ]))
        ],
        4
        /* STYLE */
      ),
      f.value ? (e.openBlock(), e.createBlock(nl, {
        key: 1,
        onClose: M[4] || (M[4] = (h) => f.value = !1),
        onCreated: ne
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), uu = /* @__PURE__ */ de(mu, [["__scopeId", "data-v-e424255a"]]), pu = ["title"], vu = { class: "mm-pc__name" }, ku = { class: "mm-pc__dept" }, gu = /* @__PURE__ */ e.defineComponent({
  __name: "PersonChip",
  props: {
    name: {},
    dept: {},
    plain: { type: Boolean }
  },
  setup(n) {
    const p = n, l = e.computed(() => fe(p.name));
    return (m, E) => (e.openBlock(), e.createElementBlock("span", {
      class: e.normalizeClass(["mm-pc", { plain: n.plain }]),
      title: n.dept ? `${n.name} · ${n.dept}` : n.name
    }, [
      e.createElementVNode(
        "i",
        {
          class: "mm-pc__av",
          style: e.normalizeStyle({ background: l.value.color }),
          "aria-hidden": "true"
        },
        e.toDisplayString(l.value.text),
        5
        /* TEXT, STYLE */
      ),
      e.createElementVNode(
        "span",
        vu,
        e.toDisplayString(n.name || "—"),
        1
        /* TEXT */
      ),
      n.dept ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          E[0] || (E[0] = e.createElementVNode(
            "span",
            {
              class: "mm-pc__dot",
              "aria-hidden": "true"
            },
            "·",
            -1
            /* CACHED */
          )),
          e.createElementVNode(
            "span",
            ku,
            e.toDisplayString(n.dept),
            1
            /* TEXT */
          )
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, pu));
  }
}), Ze = /* @__PURE__ */ de(gu, [["__scopeId", "data-v-4f4c03f2"]]), yu = { class: "mm-tt" }, fu = {
  class: "mm-tt__head",
  "aria-hidden": "true"
}, Eu = {
  key: 0,
  class: "mm-tt__empty"
}, Nu = { class: "mm-tt__group" }, $u = ["data-test", "onClick"], Vu = ["data-test", "onClick"], bu = { class: "mm-tt__title" }, hu = { key: 0 }, _u = { class: "mm-tt__prog" }, Bu = /* @__PURE__ */ e.defineComponent({
  __name: "TaskTable",
  props: {
    tasks: {},
    groupBy: { default: "status" },
    selectedId: { default: "" },
    showProject: { type: Boolean, default: !1 },
    emptyText: { default: "" }
  },
  emits: ["select"],
  setup(n, { emit: p }) {
    const l = n, m = p, E = e.computed(() => xi(l.tasks, l.groupBy)), r = e.reactive({}), c = (d) => (d.key in r ? r[d.key] : d.collapsedByDefault) && !(l.selectedId && d.tasks.some((y) => y.id === l.selectedId) && !(d.key in r));
    function a(d) {
      r[d.key] = !c(d);
    }
    return (d, y) => (e.openBlock(), e.createElementBlock("div", yu, [
      e.createElementVNode("div", fu, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(d.$t("任务")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(d.$t("部门负责人")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(d.$t("截止")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(d.$t("进度")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(d.$t("状态")),
          1
          /* TEXT */
        )
      ]),
      E.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
        "p",
        Eu,
        e.toDisplayString(n.emptyText || d.$t("没有任务")),
        1
        /* TEXT */
      )),
      (e.openBlock(!0), e.createElementBlock(
        e.Fragment,
        null,
        e.renderList(E.value, (N) => (e.openBlock(), e.createElementBlock(
          e.Fragment,
          {
            key: N.key
          },
          [
            e.createElementVNode("div", Nu, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(N.title) + " · " + e.toDisplayString(N.tasks.length),
                1
                /* TEXT */
              ),
              N.collapsedByDefault || r[N.key] ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "mm-tt__fold",
                "data-test": `mm-tt-fold-${N.key}`,
                onClick: (f) => a(N)
              }, [
                e.createTextVNode(
                  e.toDisplayString(c(N) ? d.$t("展开") : d.$t("收起")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(c(N) ? "ri-arrow-down-s-line" : "ri-arrow-up-s-line"),
                    "aria-hidden": "true"
                  },
                  null,
                  2
                  /* CLASS */
                )
              ], 8, $u)) : e.createCommentVNode("v-if", !0)
            ]),
            c(N) ? e.createCommentVNode("v-if", !0) : (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              e.renderList(N.tasks, (f) => (e.openBlock(), e.createElementBlock("button", {
                key: f.id,
                type: "button",
                class: e.normalizeClass(["mm-tt__row", { on: f.id === n.selectedId, ended: f.status === "done" || f.status === "cancelled" }]),
                "data-test": `mm-task-row-${f.id}`,
                onClick: (u) => m("select", f)
              }, [
                e.createElementVNode("span", bu, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(f.title),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(n.showProject ? `${f.projectName} · ${f.meetingTitle}` : f.meetingTitle),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("span", null, [
                  e.createVNode(Ze, {
                    name: f.assigneeName,
                    dept: f.deptName
                  }, null, 8, ["name", "dept"])
                ]),
                e.createElementVNode(
                  "span",
                  {
                    class: e.normalizeClass(["mm-tt__due", { bad: f.overdue }])
                  },
                  [
                    e.createTextVNode(
                      e.toDisplayString(e.unref(_t)(f.due)) + " ",
                      1
                      /* TEXT */
                    ),
                    f.overdue && f.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                      "small",
                      hu,
                      e.toDisplayString(d.$t("逾期 {n} 天", { n: f.overdueDays })),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0)
                  ],
                  2
                  /* CLASS */
                ),
                e.createElementVNode("span", _u, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(["mm-bar", { bad: f.overdue }])
                    },
                    [
                      e.createElementVNode(
                        "b",
                        {
                          style: e.normalizeStyle({ width: `${e.unref(ze)(f.percent)}%` })
                        },
                        null,
                        4
                        /* STYLE */
                      )
                    ],
                    2
                    /* CLASS */
                  ),
                  e.createElementVNode(
                    "em",
                    null,
                    e.toDisplayString(e.unref(ze)(f.percent)) + "%",
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("span", null, [
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["mm-tag", e.unref(xt)(f)])
                    },
                    e.toDisplayString(e.unref(Qi)(f)),
                    3
                    /* TEXT, CLASS */
                  )
                ])
              ], 10, Vu))),
              128
              /* KEYED_FRAGMENT */
            ))
          ],
          64
          /* STABLE_FRAGMENT */
        ))),
        128
        /* KEYED_FRAGMENT */
      ))
    ]));
  }
}), al = /* @__PURE__ */ de(Bu, [["__scopeId", "data-v-f1ba1ed1"]]), Su = {
  class: "mm-ob",
  "data-test": "mm-objection-panel"
}, wu = {
  key: 0,
  class: "ss-note danger"
}, Du = { class: "mm-ob__title" }, Cu = { class: "ss-chip" }, Tu = { class: "mm-ob__sides" }, Iu = {
  class: "mm-ob__side raiser",
  "data-test": "mm-ob-raiser"
}, Mu = {
  key: 0,
  class: "strong"
}, Au = {
  class: "mm-ob__side owner",
  "data-test": "mm-ob-owner"
}, ju = {
  key: 0,
  class: "strong"
}, zu = {
  key: 1,
  class: "muted"
}, Lu = { key: 2 }, Fu = {
  key: 0,
  class: "mm-ob__box",
  "data-test": "mm-ob-review"
}, Pu = { class: "sub" }, Uu = { class: "mm-ob__btns" }, Ou = ["disabled"], Ru = ["disabled"], qu = ["disabled"], Ku = {
  key: 1,
  class: "mm-ob__box",
  "data-test": "mm-ob-reply"
}, Hu = { class: "sub" }, Wu = { class: "mm-ob__btns" }, Gu = ["disabled"], Yu = ["disabled"], Ju = {
  key: 2,
  class: "mm-ob__box",
  "data-test": "mm-ob-arbitrate"
}, Qu = { class: "sub" }, Zu = { class: "mm-ob__btns" }, Xu = ["disabled"], xu = ["disabled"], ep = ["disabled"], tp = {
  key: 3,
  class: "ss-note info"
}, lp = {
  key: 4,
  class: "mm-ob__form",
  "data-test": "mm-ob-form"
}, np = { class: "ss-muted" }, ap = { class: "ss-field" }, op = { class: "ss-field" }, sp = { class: "ss-field" }, rp = { class: "ss-field" }, ip = ["placeholder"], cp = { class: "ss-actions" }, dp = ["disabled"], mp = {
  key: 2,
  class: "ss-empty"
}, up = {
  key: 3,
  class: "mm-ob__hist"
}, pp = { class: "ss-chip" }, vp = { class: "mm-ob__log" }, kp = {
  key: 0,
  class: "ss-muted"
}, gp = {
  key: 1,
  class: "mm-tl",
  "data-test": "mm-ob-log"
}, yp = /* @__PURE__ */ e.defineComponent({
  __name: "ObjectionPanel",
  props: {
    task: {},
    can: {},
    names: {}
  },
  emits: ["changed"],
  setup(n, { emit: p }) {
    const l = n, m = p, E = {
      review_adopt: t.t("采纳并调整"),
      review_reject: t.t("驳回并说明"),
      arb_keep: t.t("维持原方案"),
      arb_adjust: t.t("按异议调整")
    }, r = Me.useDialog(), c = Ve.useNotificationStore(), a = e.ref(!1), d = e.ref(""), y = e.ref(""), N = e.ref(""), f = e.reactive({ title: "", standard: "", due: "" }), u = e.computed(() => Ke(l.task) ? l.task.objection : null), b = e.computed(() => bt(l.names, u.value?.raisedBy, l.task.assigneeName)), B = e.computed(() => {
      const C = u.value?.review;
      return C ? C.decision === "adopt" ? t.t("已采纳") : t.t("已驳回") : t.t("待复核");
    }), g = e.computed(() => !!(l.can.review || l.can.reply || l.can.escalate || l.can.arbitrate)), v = e.computed(() => {
      const C = u.value?.stage;
      return C === "review" ? t.t("等待任务负责人 {name} 复核", { name: l.task.ownerName }) : C === "dept_reply" ? t.t("任务负责人已驳回，等待部门负责人 {name} 接受驳回或提交裁决", { name: b.value }) : C === "arbitration" ? t.t("已提交裁决，等待项目负责人裁决") : "";
    }), $ = e.computed(() => [...l.task.objectionHistory ?? []].sort((C, F) => (F.resolvedAt || F.raisedAt) - (C.resolvedAt || C.raisedAt))), T = e.computed(() => ac(l.task.events));
    e.watch(() => [l.task.id, u.value?.stage], () => {
      y.value = "", d.value = "";
    });
    function O(C) {
      Object.assign(f, rc(l.task)), N.value = "", y.value = C;
    }
    async function D(C, F, V) {
      a.value = !0, d.value = "";
      try {
        return await ee(C, F), c.success(V), y.value = "", m("changed"), !0;
      } catch (S) {
        return d.value = ae.errorMessage(S), !1;
      } finally {
        a.value = !1;
      }
    }
    async function A() {
      const C = l.task.id, F = N.value.trim(), V = sc(f, l.task);
      switch (y.value) {
        case "review_adopt":
          await D("task.objection.review", { id: C, decision: "adopt", note: F, changes: V }, t.t("已采纳，任务回到待接收，等待部门负责人重新确认"));
          break;
        case "review_reject":
          await D("task.objection.review", { id: C, decision: "reject", note: F }, t.t("已驳回，等待部门负责人回应"));
          break;
        case "arb_keep":
          await D("task.objection.arbitrate", { id: C, decision: "keep", note: F }, t.t("已裁决：维持原方案"));
          break;
        case "arb_adjust":
          await D("task.objection.arbitrate", { id: C, decision: "adjust", note: F, changes: V }, t.t("已裁决：按异议调整"));
          break;
      }
    }
    async function I(C) {
      await r.confirm(C === "accept" ? { title: t.t("接受驳回"), message: t.t("接受后异议结束，任务回到发起前的状态，按原方案执行。") } : { title: t.t("提交裁决"), message: t.t("提交后由项目负责人裁决，裁决结果为最终结果。") }) && await D("task.objection.reply", { id: l.task.id, decision: C }, C === "accept" ? t.t("已接受驳回") : t.t("已提交项目负责人裁决"));
    }
    async function Y(C) {
      const F = await r.prompt({
        title: t.t("删除该任务"),
        message: t.t("删除后任务变为「已取消」（终态，结项时视同完成），并通知相关负责人。请写明原因："),
        placeholder: t.t("例如：该事项已并入其它任务"),
        confirmLabel: t.t("删除任务")
      });
      if (F === null) return;
      const V = F.trim() || t.t("删除该任务");
      C === "review" ? await D("task.objection.review", { id: l.task.id, decision: "adopt", note: V, changes: { cancel: !0 } }, t.t("任务已删除")) : await D("task.objection.arbitrate", { id: l.task.id, decision: "adjust", note: V, changes: { cancel: !0 } }, t.t("任务已删除"));
    }
    return (C, F) => (e.openBlock(), e.createElementBlock("div", Su, [
      d.value ? (e.openBlock(), e.createElementBlock("p", wu, [
        F[13] || (F[13] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(d.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      u.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("h4", Du, [
            e.createTextVNode(
              e.toDisplayString(C.$t("当前分歧：{t}", { t: e.unref(Nt)[u.value.target] })) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Cu,
              e.toDisplayString(u.value.kind === "change" ? C.$t("执行中申请变更") : C.$t("接收时提出异议")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", Tu, [
            e.createElementVNode("article", Iu, [
              e.createElementVNode("header", null, [
                e.createElementVNode(
                  "i",
                  {
                    class: "av",
                    style: e.normalizeStyle({ background: e.unref(fe)(b.value).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(fe)(b.value).text),
                  5
                  /* TEXT, STYLE */
                ),
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(b.value),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(C.$t("部门负责人")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "p",
                null,
                e.toDisplayString(u.value.reason),
                1
                /* TEXT */
              ),
              u.value.suggestion || u.value.suggestedDue ? (e.openBlock(), e.createElementBlock("p", Mu, [
                e.createTextVNode(
                  e.toDisplayString(u.value.suggestion),
                  1
                  /* TEXT */
                ),
                u.value.suggestedDue ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(u.value.suggestion ? C.$t("，") : "") + e.toDisplayString(C.$t("建议截止调整为 {d}", { d: e.unref(_t)(u.value.suggestedDue) })),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode(
                "time",
                null,
                e.toDisplayString(e.unref(et)(u.value.raisedAt)),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("article", Au, [
              e.createElementVNode("header", null, [
                e.createElementVNode(
                  "i",
                  {
                    class: "av",
                    style: e.normalizeStyle({ background: e.unref(fe)(n.task.ownerName).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(fe)(n.task.ownerName).text),
                  5
                  /* TEXT, STYLE */
                ),
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(n.task.ownerName),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(B.value),
                  1
                  /* TEXT */
                )
              ]),
              u.value.review ? (e.openBlock(), e.createElementBlock(
                "p",
                ju,
                e.toDisplayString(u.value.review.note || "—"),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "p",
                zu,
                e.toDisplayString(C.$t("还没有复核意见")),
                1
                /* TEXT */
              )),
              u.value.review ? (e.openBlock(), e.createElementBlock(
                "time",
                Lu,
                e.toDisplayString(e.unref(et)(u.value.review.at)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 任务负责人复核 "),
          n.can.review ? (e.openBlock(), e.createElementBlock("section", Fu, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(C.$t("你的复核")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              Pu,
              e.toDisplayString(C.$t("采纳后任务回到待接收，由部门负责人重新确认；驳回后由部门负责人决定接受驳回还是提交裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", Uu, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: a.value,
                "data-test": "mm-ob-reject",
                onClick: F[0] || (F[0] = (V) => O("review_reject"))
              }, e.toDisplayString(C.$t("驳回并说明")), 9, Ou),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-adopt",
                onClick: F[1] || (F[1] = (V) => O("review_adopt"))
              }, e.toDisplayString(C.$t("采纳并调整")), 9, Ru)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: a.value,
              "data-test": "mm-ob-delete-review",
              onClick: F[2] || (F[2] = (V) => Y("review"))
            }, [
              e.createTextVNode(
                e.toDisplayString(C.$t("更多：删除该任务")) + " ",
                1
                /* TEXT */
              ),
              F[14] || (F[14] = e.createElementVNode(
                "i",
                { class: "ri-arrow-right-s-line" },
                null,
                -1
                /* CACHED */
              ))
            ], 8, qu)
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 部门负责人回应驳回 "),
          n.can.reply || n.can.escalate ? (e.openBlock(), e.createElementBlock("section", Ku, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(C.$t("任务负责人驳回了你的异议")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              Hu,
              e.toDisplayString(C.$t("接受驳回则回到发起前的状态按原方案执行；不接受可以提交项目负责人裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", Wu, [
              n.can.reply ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn",
                disabled: a.value,
                "data-test": "mm-ob-accept-reject",
                onClick: F[3] || (F[3] = (V) => I("accept"))
              }, e.toDisplayString(C.$t("接受驳回")), 9, Gu)) : e.createCommentVNode("v-if", !0),
              n.can.escalate ? (e.openBlock(), e.createElementBlock("button", {
                key: 1,
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-escalate",
                onClick: F[4] || (F[4] = (V) => I("escalate"))
              }, e.toDisplayString(C.$t("提交裁决")), 9, Yu)) : e.createCommentVNode("v-if", !0)
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 项目负责人裁决 "),
          n.can.arbitrate ? (e.openBlock(), e.createElementBlock("section", Ju, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(C.$t("你的裁决（最终结果）")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              Qu,
              e.toDisplayString(C.$t("裁决后通知任务负责人和部门负责人，记入总结报告")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", Zu, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: a.value,
                "data-test": "mm-ob-keep",
                onClick: F[5] || (F[5] = (V) => O("arb_keep"))
              }, e.toDisplayString(C.$t("维持原方案")), 9, Xu),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-adjust",
                onClick: F[6] || (F[6] = (V) => O("arb_adjust"))
              }, e.toDisplayString(C.$t("按异议调整")), 9, xu)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: a.value,
              "data-test": "mm-ob-delete-arbitrate",
              onClick: F[7] || (F[7] = (V) => Y("arbitrate"))
            }, [
              e.createTextVNode(
                e.toDisplayString(C.$t("更多：删除该任务")) + " ",
                1
                /* TEXT */
              ),
              F[15] || (F[15] = e.createElementVNode(
                "i",
                { class: "ri-arrow-right-s-line" },
                null,
                -1
                /* CACHED */
              ))
            ], 8, ep)
          ])) : e.createCommentVNode("v-if", !0),
          g.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", tp, [
            F[16] || (F[16] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(v.value),
              1
              /* TEXT */
            )
          ])),
          e.createCommentVNode(" 复核 / 裁决的说明与调整内容 "),
          y.value ? (e.openBlock(), e.createElementBlock("section", lp, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(E[y.value]),
              1
              /* TEXT */
            ),
            y.value === "review_adopt" || y.value === "arb_adjust" ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  np,
                  e.toDisplayString(C.$t("按异议改好任务内容；没改的项保持原样。")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("label", ap, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(C.$t("任务标题")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": F[8] || (F[8] = (V) => f.title = V),
                      type: "text",
                      "data-test": "mm-ob-title"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, f.title]
                  ])
                ]),
                e.createElementVNode("label", op, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(C.$t("交付标准")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "textarea",
                    {
                      "onUpdate:modelValue": F[9] || (F[9] = (V) => f.standard = V),
                      rows: "2"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, f.standard]
                  ])
                ]),
                e.createElementVNode("label", sp, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(C.$t("截止日期")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": F[10] || (F[10] = (V) => f.due = V),
                      type: "date",
                      "data-test": "mm-ob-due"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, f.due]
                  ])
                ])
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", rp, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(y.value === "review_reject" ? C.$t("驳回理由") : C.$t("说明（可选）")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": F[11] || (F[11] = (V) => N.value = V),
                rows: "3",
                placeholder: y.value === "review_reject" ? C.$t("写明为什么维持原方案，部门负责人会看到") : "",
                "data-test": "mm-ob-note"
              }, null, 8, ip), [
                [e.vModelText, N.value]
              ])
            ]),
            e.createElementVNode("div", cp, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary sm",
                disabled: a.value || y.value === "review_reject" && !N.value.trim(),
                "data-test": "mm-ob-submit",
                onClick: A
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(a.value ? "ri-loader-4-line spin" : "ri-check-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(C.$t("确认")),
                  1
                  /* TEXT */
                )
              ], 8, dp),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: F[12] || (F[12] = (V) => y.value = "")
                },
                e.toDisplayString(C.$t("取消")),
                1
                /* TEXT */
              )
            ])
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        mp,
        e.toDisplayString(C.$t("当前没有处理中的异议")),
        1
        /* TEXT */
      )),
      $.value.length ? (e.openBlock(), e.createElementBlock("section", up, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(C.$t("以往的异议")),
          1
          /* TEXT */
        ),
        e.createElementVNode("ul", null, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList($.value, (V) => (e.openBlock(), e.createElementBlock("li", {
              key: V.id
            }, [
              e.createElementVNode(
                "span",
                pp,
                e.toDisplayString(V.kind === "change" ? C.$t("变更申请") : C.$t("异议")) + " · " + e.toDisplayString(e.unref(Nt)[V.target]),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(V.reason),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["ss-chip", V.outcome === "adopted" || V.outcome === "adjusted" ? "ok" : V.outcome === "cancelled" ? "bad" : ""])
                },
                e.toDisplayString(e.unref(oc)(V.outcome)),
                3
                /* TEXT, CLASS */
              ),
              e.createElementVNode(
                "time",
                null,
                e.toDisplayString(e.unref(et)(V.resolvedAt || V.raisedAt)),
                1
                /* TEXT */
              )
            ]))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", vp, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(C.$t("变更记录")),
          1
          /* TEXT */
        ),
        T.value.length ? (e.openBlock(), e.createElementBlock("ol", gp, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(T.value, (V, S) => (e.openBlock(), e.createElementBlock("li", { key: S }, [
              F[17] || (F[17] = e.createElementVNode(
                "i",
                {
                  class: "mm-tl__dot",
                  "aria-hidden": "true"
                },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("div", null, [
                e.createElementVNode("p", null, [
                  e.createElementVNode(
                    "b",
                    null,
                    e.toDisplayString(e.unref(bt)(n.names, V.by, V.by)),
                    1
                    /* TEXT */
                  ),
                  e.createTextVNode(
                    " " + e.toDisplayString(e.unref(nc)(V)),
                    1
                    /* TEXT */
                  ),
                  V.note ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(C.$t("：")) + e.toDisplayString(V.note),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "time",
                  null,
                  e.toDisplayString(e.unref(et)(V.at)),
                  1
                  /* TEXT */
                )
              ])
            ]))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])) : (e.openBlock(), e.createElementBlock(
          "p",
          kp,
          e.toDisplayString(C.$t("没有变更记录")),
          1
          /* TEXT */
        ))
      ])
    ]));
  }
}), fp = /* @__PURE__ */ de(yp, [["__scopeId", "data-v-16692f6c"]]), Ep = ["aria-label"], Np = ["aria-label"], $p = {
  key: 0,
  class: "mm-td__loading"
}, Vp = {
  key: 1,
  class: "ss-note danger"
}, bp = { class: "mm-td__head" }, hp = { class: "mm-td__meta" }, _p = {
  class: "mm-td__tabs",
  role: "tablist"
}, Bp = ["aria-selected", "data-test", "onClick"], Sp = ["aria-label"], wp = { class: "mm-td__body" }, Dp = {
  key: 0,
  class: "mm-td__dl"
}, Cp = { class: "pre" }, Tp = { class: "pre" }, Ip = { class: "mm-td__prog" }, Mp = { class: "mm-td__log" }, Ap = {
  key: 0,
  class: "ss-empty"
}, jp = {
  key: 1,
  class: "mm-tl"
}, zp = {
  key: 0,
  class: "mm-tl__note"
}, Lp = {
  key: 3,
  class: "mm-td__form",
  "data-test": "mm-form-progress"
}, Fp = { class: "mm-td__range" }, Pp = { class: "mm-td__status" }, Up = { class: "mm-tag brand" }, Op = { class: "ss-field" }, Rp = ["placeholder"], qp = { class: "ss-actions" }, Kp = ["disabled"], Hp = {
  key: 4,
  class: "mm-td__form",
  "data-test": "mm-form-complete"
}, Wp = { class: "ss-muted" }, Gp = { class: "ss-field" }, Yp = ["placeholder"], Jp = { class: "ss-actions" }, Qp = ["disabled"], Zp = {
  key: 5,
  class: "mm-td__form",
  "data-test": "mm-form-raise"
}, Xp = { class: "ss-muted" }, xp = ["aria-label"], ev = ["value"], tv = { class: "ss-field" }, lv = ["placeholder"], nv = { class: "ss-field" }, av = ["placeholder"], ov = {
  key: 0,
  class: "ss-field"
}, sv = ["min"], rv = { class: "ss-actions" }, iv = ["disabled"], cv = {
  key: 0,
  class: "mm-td__foot"
}, dv = ["disabled"], mv = ["disabled"], uv = ["disabled"], pv = ["disabled"], vv = ["disabled"], kv = /* @__PURE__ */ e.defineComponent({
  __name: "TaskDetailPanel",
  props: {
    taskId: {},
    refreshSeq: { default: 0 }
  },
  emits: ["close", "changed", "role"],
  setup(n, { emit: p }) {
    const l = n, m = p, E = [
      { key: "detail", title: t.t("详情") },
      { key: "progress", title: t.t("进度记录") },
      { key: "objection", title: t.t("异议与变更") }
    ], r = Ve.useNotificationStore(), c = e.ref(null), a = e.ref(!1), d = e.ref(!1), y = e.ref(""), N = e.ref("detail"), f = e.ref(""), u = e.reactive({ percent: 0, note: "" }), b = e.ref(""), B = e.reactive({ target: "time", reason: "", suggestion: "", suggestedDue: "" }), g = e.computed(() => c.value?.task ?? null), v = e.computed(() => c.value?.can ?? {}), $ = e.computed(() => !!g.value && Ke(g.value)), T = e.computed(() => !!(v.value.accept || v.value.object || v.value.progress || v.value.complete || v.value.change)), O = e.computed(() => [...g.value?.progressLog ?? []].sort((o, i) => i.at - o.at)), D = e.computed(() => v.value.object ? t.t("提出异议") : t.t("申请变更")), A = (o) => o === "done" ? "ok" : o === "in_progress" ? "brand" : o === "to_accept" ? "warn" : "";
    let I = 0, Y = !1;
    e.onBeforeUnmount(() => {
      Y = !0;
    });
    async function C(o) {
      const i = l.taskId;
      if (!i) return;
      const k = ++I;
      a.value = !0, y.value = "";
      try {
        const M = await ee("task.get", { id: i });
        if (Y || k !== I || i !== l.taskId) return;
        c.value = M, m("role", cc(M.task, pe.value?.me.person?.id, M.project?.ownerId, M.can)), o && (N.value = ic(M.task, M.can), f.value = "");
      } catch (M) {
        if (Y || k !== I) return;
        y.value = ae.errorMessage(M), o && (c.value = null);
      } finally {
        !Y && k === I && (a.value = !1);
      }
    }
    e.watch(() => l.taskId, () => {
      c.value = null, f.value = "", y.value = "", C(!0);
    }, { immediate: !0 }), e.watch(() => l.refreshSeq, () => {
      C(!1);
    });
    function F(o) {
      const i = g.value;
      i && (o === "progress" && Object.assign(u, { percent: ze(i.percent), note: "" }), o === "complete" && (b.value = ""), o === "raise" && Object.assign(B, { target: "time", reason: "", suggestion: "", suggestedDue: "" }), f.value = o);
    }
    async function V(o, i, k) {
      if (d.value) return;
      const M = l.taskId;
      d.value = !0, y.value = "";
      try {
        if (await ee(o, i), Y) return;
        r.success(k), f.value = "", l.taskId === M ? await S() : m("changed");
      } catch (h) {
        !Y && l.taskId === M && (y.value = ae.errorMessage(h));
      } finally {
        Y || (d.value = !1);
      }
    }
    async function S() {
      await C(!1), m("changed");
    }
    function q() {
      return V("task.accept", { id: l.taskId }, t.t("已接收任务"));
    }
    function H() {
      const o = Math.max(0, Math.min(100, Math.round(Number(u.percent) || 0)));
      return V("task.progress", { id: l.taskId, percent: o, note: u.note.trim(), status: "in_progress" }, t.t("进度已更新"));
    }
    function ne() {
      return V("task.complete", { id: l.taskId, note: b.value.trim() || void 0 }, t.t("已标记完成，已通知任务负责人"));
    }
    function P() {
      const o = {
        id: l.taskId,
        target: B.target,
        reason: B.reason.trim(),
        suggestion: B.suggestion.trim()
      };
      return B.target === "time" && B.suggestedDue && (o.suggestedDue = B.suggestedDue), V("task.objection.raise", o, t.t("已提交，等待任务负责人复核")).then(() => {
        y.value || (N.value = "objection");
      });
    }
    return (o, i) => (e.openBlock(), e.createElementBlock("aside", {
      class: "mm-td",
      "aria-label": o.$t("任务详情"),
      "data-test": "mm-task-detail"
    }, [
      e.createElementVNode("button", {
        type: "button",
        class: "mm-td__close",
        "aria-label": o.$t("关闭"),
        "data-test": "mm-task-detail-close",
        onClick: i[0] || (i[0] = (k) => m("close"))
      }, [...i[18] || (i[18] = [
        e.createElementVNode(
          "i",
          { class: "ri-close-line" },
          null,
          -1
          /* CACHED */
        )
      ])], 8, Np),
      a.value && !c.value ? (e.openBlock(), e.createElementBlock("p", $p, [
        i[19] || (i[19] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(o.$t("加载中…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      y.value ? (e.openBlock(), e.createElementBlock("p", Vp, [
        i[20] || (i[20] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(y.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      c.value && g.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createElementVNode("header", bp, [
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["mm-tag", e.unref(xt)(g.value)]),
                "data-test": "mm-task-status"
              },
              e.toDisplayString(e.unref(Zi)(g.value)),
              3
              /* TEXT, CLASS */
            ),
            e.createElementVNode(
              "h3",
              null,
              e.toDisplayString(g.value.title),
              1
              /* TEXT */
            ),
            e.createElementVNode("p", hp, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(g.value.deptName) + " · " + e.toDisplayString(g.value.assigneeName),
                1
                /* TEXT */
              ),
              i[21] || (i[21] = e.createElementVNode(
                "i",
                { "aria-hidden": "true" },
                "|",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(o.$t("任务负责人 {name}", { name: g.value.ownerName })),
                1
                /* TEXT */
              ),
              i[22] || (i[22] = e.createElementVNode(
                "i",
                { "aria-hidden": "true" },
                "|",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass({ bad: g.value.overdue })
                },
                [
                  e.createTextVNode(
                    e.toDisplayString(o.$t("截止 {d}", { d: e.unref(_t)(g.value.due) })),
                    1
                    /* TEXT */
                  ),
                  $.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(o.$t("（处理期间照常计时）")),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0),
                  g.value.overdue && g.value.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createTextVNode(
                        " · " + e.toDisplayString(o.$t("逾期 {n} 天", { n: g.value.overdueDays })),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0)
                ],
                2
                /* CLASS */
              )
            ])
          ]),
          e.createElementVNode("nav", _p, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(E, (k) => e.createElementVNode("button", {
                key: k.key,
                type: "button",
                role: "tab",
                "aria-selected": N.value === k.key,
                class: e.normalizeClass({ on: N.value === k.key }),
                "data-test": `mm-td-tab-${k.key}`,
                onClick: (M) => N.value = k.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(k.title),
                  1
                  /* TEXT */
                ),
                k.key === "objection" && $.value ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  class: "mm-dot",
                  "aria-label": o.$t("有处理中的异议")
                }, null, 8, Sp)) : e.createCommentVNode("v-if", !0)
              ], 10, Bp)),
              64
              /* STABLE_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", wp, [
            e.createCommentVNode(" 详情 "),
            N.value === "detail" ? (e.openBlock(), e.createElementBlock("dl", Dp, [
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(o.$t("来源会议")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: i[1] || (i[1] = (k) => e.unref(Be)({ kind: "meeting", id: g.value.meetingId }))
                  },
                  e.toDisplayString(g.value.meetingTitle || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(o.$t("所属项目")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: i[2] || (i[2] = (k) => e.unref(Be)({ kind: "project", id: g.value.projectId }))
                  },
                  e.toDisplayString(g.value.projectName || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(o.$t("责任部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(Ze, {
                  name: g.value.assigneeName,
                  dept: g.value.deptName
                }, null, 8, ["name", "dept"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(o.$t("任务负责人")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(Ze, {
                  name: g.value.ownerName
                }, null, 8, ["name"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(o.$t("执行事项")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                Cp,
                e.toDisplayString(g.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(o.$t("交付标准")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                Tp,
                e.toDisplayString(g.value.standard || "—"),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(o.$t("完成时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                {
                  class: e.normalizeClass({ bad: g.value.overdue })
                },
                [
                  e.createTextVNode(
                    e.toDisplayString(g.value.due || "—"),
                    1
                    /* TEXT */
                  ),
                  g.value.overdue && g.value.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(o.$t("（逾期 {n} 天）", { n: g.value.overdueDays })),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0)
                ],
                2
                /* CLASS */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(o.$t("当前进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", Ip, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(["mm-bar", { bad: g.value.overdue }])
                  },
                  [
                    e.createElementVNode(
                      "b",
                      {
                        style: e.normalizeStyle({ width: `${e.unref(ze)(g.value.percent)}%` })
                      },
                      null,
                      4
                      /* STYLE */
                    )
                  ],
                  2
                  /* CLASS */
                ),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(e.unref(ze)(g.value.percent)) + "%",
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(o.$t("下发时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                null,
                e.toDisplayString(e.unref(Le)(g.value.createdAt)),
                1
                /* TEXT */
              ),
              g.value.acceptedAt ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  e.createElementVNode(
                    "dt",
                    null,
                    e.toDisplayString(o.$t("接收时间")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(Le)(g.value.acceptedAt)),
                    1
                    /* TEXT */
                  )
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0),
              g.value.doneAt ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 1 },
                [
                  e.createElementVNode(
                    "dt",
                    null,
                    e.toDisplayString(o.$t("完成于")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(Le)(g.value.doneAt)),
                    1
                    /* TEXT */
                  )
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ])) : N.value === "progress" ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createCommentVNode(" 进度记录 "),
                e.createElementVNode("div", Mp, [
                  O.value.length ? (e.openBlock(), e.createElementBlock("ol", jp, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(O.value, (k, M) => (e.openBlock(), e.createElementBlock("li", { key: M }, [
                        i[23] || (i[23] = e.createElementVNode(
                          "i",
                          {
                            class: "mm-tl__dot",
                            "aria-hidden": "true"
                          },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createElementVNode("div", null, [
                          e.createElementVNode("p", null, [
                            e.createElementVNode(
                              "b",
                              null,
                              e.toDisplayString(e.unref(bt)(c.value.names, k.by, k.by)),
                              1
                              /* TEXT */
                            ),
                            e.createTextVNode(
                              " " + e.toDisplayString(o.$t("更新进度到 {n}%", { n: e.unref(ze)(k.percent) })) + " · ",
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-tag sm", A(k.status)])
                              },
                              e.toDisplayString(e.unref(Qe)[k.status]),
                              3
                              /* TEXT, CLASS */
                            )
                          ]),
                          k.note ? (e.openBlock(), e.createElementBlock(
                            "p",
                            zp,
                            e.toDisplayString(k.note),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          e.createElementVNode(
                            "time",
                            null,
                            e.toDisplayString(e.unref(et)(k.at)),
                            1
                            /* TEXT */
                          )
                        ])
                      ]))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Ap,
                    e.toDisplayString(o.$t("还没有进度记录")),
                    1
                    /* TEXT */
                  ))
                ])
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 2 },
              [
                e.createCommentVNode(" 异议与变更 "),
                e.createVNode(fp, {
                  task: g.value,
                  can: c.value.can,
                  names: c.value.names,
                  onChanged: S
                }, null, 8, ["task", "can", "names"])
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )),
            e.createCommentVNode(" 动作表单 "),
            f.value === "progress" ? (e.openBlock(), e.createElementBlock("section", Lp, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(o.$t("更新进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", Fp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(o.$t("完成百分比")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": i[3] || (i[3] = (k) => u.percent = k),
                    type: "range",
                    min: "0",
                    max: "100",
                    step: "5"
                  },
                  null,
                  512
                  /* NEED_PATCH */
                ), [
                  [
                    e.vModelText,
                    u.percent,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": i[4] || (i[4] = (k) => u.percent = k),
                    type: "number",
                    min: "0",
                    max: "100",
                    class: "num",
                    "data-test": "mm-progress-percent"
                  },
                  null,
                  512
                  /* NEED_PATCH */
                ), [
                  [
                    e.vModelText,
                    u.percent,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                i[24] || (i[24] = e.createElementVNode(
                  "em",
                  null,
                  "%",
                  -1
                  /* CACHED */
                ))
              ]),
              e.createElementVNode("p", Pp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(o.$t("状态")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  Up,
                  e.toDisplayString(e.unref(Qe).in_progress),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(g.value.status === "not_started" ? o.$t("第一次更新进度后，任务从「未开始」变为「进行中」；做完了用「标记完成」") : o.$t("做完了用「标记完成」")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("label", Op, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(o.$t("说明")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": i[5] || (i[5] = (k) => u.note = k),
                  rows: "3",
                  placeholder: o.$t("这周做了什么、遇到什么问题"),
                  "data-test": "mm-progress-note"
                }, null, 8, Rp), [
                  [e.vModelText, u.note]
                ])
              ]),
              e.createElementVNode("div", qp, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: d.value,
                  "data-test": "mm-progress-submit",
                  onClick: H
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(d.value ? "ri-loader-4-line spin" : "ri-check-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(o.$t("提交进度")),
                    1
                    /* TEXT */
                  )
                ], 8, Kp),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: i[6] || (i[6] = (k) => f.value = "")
                  },
                  e.toDisplayString(o.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            f.value === "complete" ? (e.openBlock(), e.createElementBlock("section", Hp, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(o.$t("标记完成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                Wp,
                e.toDisplayString(o.$t("标记后通知任务负责人 {name}；完成后不能再改进度。", { name: g.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", Gp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(o.$t("完成说明（可选）")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": i[7] || (i[7] = (k) => b.value = k),
                  rows: "3",
                  placeholder: o.$t("交付物放在哪里、和交付标准的对照")
                }, null, 8, Yp), [
                  [e.vModelText, b.value]
                ])
              ]),
              e.createElementVNode("div", Jp, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: d.value,
                  "data-test": "mm-complete-submit",
                  onClick: ne
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(d.value ? "ri-loader-4-line spin" : "ri-check-double-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(o.$t("确认完成")),
                    1
                    /* TEXT */
                  )
                ], 8, Qp),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: i[8] || (i[8] = (k) => f.value = "")
                  },
                  e.toDisplayString(o.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            f.value === "raise" ? (e.openBlock(), e.createElementBlock("section", Zp, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(D.value),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                Xp,
                e.toDisplayString(o.$t("提交后由任务负责人 {name} 复核；处理期间任务照常计时，原截止日有效。", { name: g.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("div", {
                class: "mm-td__radios",
                role: "radiogroup",
                "aria-label": o.$t("分歧点")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(Nt), (k, M) => (e.openBlock(), e.createElementBlock(
                    "label",
                    {
                      key: M,
                      class: e.normalizeClass({ on: B.target === M })
                    },
                    [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": i[9] || (i[9] = (h) => B.target = h),
                        type: "radio",
                        value: M
                      }, null, 8, ev), [
                        [e.vModelRadio, B.target]
                      ]),
                      e.createTextVNode(
                        e.toDisplayString(k),
                        1
                        /* TEXT */
                      )
                    ],
                    2
                    /* CLASS */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 8, xp),
              e.createElementVNode("label", tv, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(o.$t("原因")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": i[10] || (i[10] = (k) => B.reason = k),
                  rows: "3",
                  placeholder: o.$t("为什么按原方案做不了"),
                  "data-test": "mm-raise-reason"
                }, null, 8, lv), [
                  [e.vModelText, B.reason]
                ])
              ]),
              e.createElementVNode("label", nv, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(o.$t("建议")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": i[11] || (i[11] = (k) => B.suggestion = k),
                  rows: "2",
                  placeholder: o.$t("你建议怎么调整"),
                  "data-test": "mm-raise-suggestion"
                }, null, 8, av), [
                  [e.vModelText, B.suggestion]
                ])
              ]),
              B.target === "time" ? (e.openBlock(), e.createElementBlock("label", ov, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(o.$t("建议的新截止日")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": i[12] || (i[12] = (k) => B.suggestedDue = k),
                  type: "date",
                  min: e.unref(tc)(),
                  "data-test": "mm-raise-due"
                }, null, 8, sv), [
                  [e.vModelText, B.suggestedDue]
                ])
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", rv, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: d.value || !B.reason.trim() || !B.suggestion.trim(),
                  "data-test": "mm-raise-submit",
                  onClick: P
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(d.value ? "ri-loader-4-line spin" : "ri-send-plane-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(o.$t("提交")),
                    1
                    /* TEXT */
                  )
                ], 8, iv),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: i[13] || (i[13] = (k) => f.value = "")
                  },
                  e.toDisplayString(o.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          T.value && !f.value ? (e.openBlock(), e.createElementBlock("footer", cv, [
            v.value.accept ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              disabled: d.value,
              "data-test": "mm-task-accept",
              onClick: q
            }, [
              i[25] || (i[25] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-circle-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(o.$t("接收任务")),
                1
                /* TEXT */
              )
            ], 8, dv)) : e.createCommentVNode("v-if", !0),
            v.value.object ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: d.value,
              "data-test": "mm-task-object",
              onClick: i[14] || (i[14] = (k) => F("raise"))
            }, [
              i[26] || (i[26] = e.createElementVNode(
                "i",
                { class: "ri-question-answer-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(o.$t("提出异议")),
                1
                /* TEXT */
              )
            ], 8, mv)) : e.createCommentVNode("v-if", !0),
            v.value.progress ? (e.openBlock(), e.createElementBlock("button", {
              key: 2,
              type: "button",
              class: "ss-btn primary",
              disabled: d.value,
              "data-test": "mm-task-progress",
              onClick: i[15] || (i[15] = (k) => F("progress"))
            }, [
              i[27] || (i[27] = e.createElementVNode(
                "i",
                { class: "ri-line-chart-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(o.$t("更新进度")),
                1
                /* TEXT */
              )
            ], 8, uv)) : e.createCommentVNode("v-if", !0),
            v.value.complete ? (e.openBlock(), e.createElementBlock("button", {
              key: 3,
              type: "button",
              class: "ss-btn",
              disabled: d.value,
              "data-test": "mm-task-complete",
              onClick: i[16] || (i[16] = (k) => F("complete"))
            }, [
              i[28] || (i[28] = e.createElementVNode(
                "i",
                { class: "ri-check-double-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(o.$t("标记完成")),
                1
                /* TEXT */
              )
            ], 8, pv)) : e.createCommentVNode("v-if", !0),
            v.value.change ? (e.openBlock(), e.createElementBlock("button", {
              key: 4,
              type: "button",
              class: "ss-btn ghost",
              disabled: d.value,
              "data-test": "mm-task-change",
              onClick: i[17] || (i[17] = (k) => F("raise"))
            }, [
              i[29] || (i[29] = e.createElementVNode(
                "i",
                { class: "ri-edit-2-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(o.$t("申请变更")),
                1
                /* TEXT */
              )
            ], 8, vv)) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 8, Ep));
  }
}), gv = /* @__PURE__ */ de(kv, [["__scopeId", "data-v-960b84a7"]]), yv = {
  class: "mm-tasks",
  "data-test": "mm-tasks-tab"
}, fv = { class: "mm-pagehead" }, Ev = { class: "mm-search" }, Nv = ["placeholder", "aria-label"], $v = {
  key: 0,
  class: "mm-banner",
  "data-test": "mm-plan-banner"
}, Vv = { class: "mm-banner__n" }, bv = { class: "mm-banner__text" }, hv = {
  key: 1,
  class: "ss-note danger"
}, _v = { class: "mm-tasks__main" }, Bv = { class: "mm-tasks__bar" }, Sv = ["aria-label"], wv = ["aria-selected", "title", "data-test", "onClick"], Dv = { class: "mm-select" }, Cv = { value: "status" }, Tv = { value: "project" }, Iv = { value: "dept" }, Mv = { class: "mm-select" }, Av = { value: "" }, jv = ["value"], zv = ["disabled", "aria-label", "title"], Lv = /* @__PURE__ */ e.defineComponent({
  __name: "TasksTab",
  emits: ["role"],
  setup(n, { expose: p, emit: l }) {
    const m = [
      { key: "received", title: t.t("我接收的"), hint: t.t("下发给我的部门、由我接收和执行的任务") },
      { key: "assigned", title: t.t("我分派的"), hint: t.t("我作为任务负责人确认下发的任务") },
      { key: "all", title: t.t("全部任务"), hint: t.t("我参与的项目里的全部任务") }
    ], E = {
      received: t.t("没有下发给你的任务"),
      all: t.t("你参与的项目里还没有任务"),
      assigned: t.t("你还没有下发过任务")
    }, r = e.ref("all"), c = e.ref("status"), a = e.ref(""), d = e.ref(""), y = e.ref([]), N = e.ref([]), f = e.ref([]), u = e.ref(""), b = e.ref(0), B = e.ref(!1), g = e.ref(""), v = l, $ = e.computed(() => ec(y.value, d.value)), T = e.computed(() => {
      const P = f.value[0];
      if (!P) return "";
      const o = [P.title, P.subtitle].filter(Boolean).join(" · ");
      return f.value.length > 1 ? t.t("{line} 等 {n} 份", { line: o, n: f.value.length }) : o;
    });
    let O = 0;
    async function D() {
      const P = ++O;
      B.value = !0;
      try {
        const o = await ee("task.list", { view: r.value, projectId: a.value || void 0 });
        if (P !== O) return;
        y.value = Array.isArray(o) ? o : [], g.value = "";
      } catch (o) {
        P === O && (g.value = ae.errorMessage(o));
      } finally {
        P === O && (B.value = !1);
      }
    }
    async function A() {
      const [P, o] = await Promise.allSettled([
        ee("project.list", {}),
        ee("home.get")
      ]);
      P.status === "fulfilled" && Array.isArray(P.value) && (N.value = P.value.map((i) => ({ id: i.id, name: i.name }))), o.status === "fulfilled" && (f.value = (o.value?.todos ?? []).filter((i) => i.type === "confirm_plan"));
    }
    async function I() {
      b.value += 1, await Promise.all([D(), A()]);
    }
    e.watch([r, a], () => {
      D();
    });
    function Y(P) {
      dt.value = P, v("role", P);
    }
    e.watch(u, (P) => {
      P || Y("");
    });
    function C() {
      const P = Ie.value;
      if (P.tab !== "tasks" || P.link?.kind !== "task") return;
      const o = P.link.id;
      u.value = o, d.value = "", !y.value.some((i) => i.id === o) && (r.value !== "all" || a.value) && (r.value = "all", a.value = "");
    }
    e.watch(() => Ie.value.seq, C);
    let F = null, V = null, S = 0;
    function q() {
      F && clearTimeout(F), F = setTimeout(() => {
        F = null, S = Date.now(), I();
      }, 250);
    }
    function H() {
      F || Date.now() - S < 800 || q();
    }
    p({ refresh: H });
    let ne = !1;
    return e.onMounted(async () => {
      C(), S = Date.now(), await I(), !ne && (C(), V = Pe((P) => {
        P.type !== "changed" || !["all", "task", "meeting", "project", "org"].includes(P.scope) || q();
      }));
    }), e.onBeforeUnmount(() => {
      ne = !0, V?.(), V = null, F && clearTimeout(F), dt.value = "";
    }), (P, o) => (e.openBlock(), e.createElementBlock("div", yv, [
      e.createElementVNode("header", fv, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(P.$t("任务")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(P.$t("会议决议拆出的任务，在这里接收、跟进、处理异议")),
          1
          /* TEXT */
        ),
        o[7] || (o[7] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", Ev, [
          o[6] || (o[6] = e.createElementVNode(
            "i",
            {
              class: "ri-search-line",
              "aria-hidden": "true"
            },
            null,
            -1
            /* CACHED */
          )),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": o[0] || (o[0] = (i) => d.value = i),
            type: "search",
            placeholder: P.$t("搜索任务"),
            "aria-label": P.$t("搜索任务"),
            "data-test": "mm-tasks-search"
          }, null, 8, Nv), [
            [e.vModelText, d.value]
          ])
        ])
      ]),
      f.value.length ? (e.openBlock(), e.createElementBlock("section", $v, [
        e.createElementVNode(
          "span",
          Vv,
          e.toDisplayString(f.value.length),
          1
          /* TEXT */
        ),
        e.createElementVNode("div", bv, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(P.$t("{n} 份执行方案待你确认", { n: f.value.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(T.value),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn primary",
            "data-test": "mm-plan-banner-go",
            onClick: o[1] || (o[1] = (i) => e.unref(Be)(f.value[0].link))
          },
          e.toDisplayString(P.$t("去确认方案")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      g.value ? (e.openBlock(), e.createElementBlock("p", hv, [
        o[8] || (o[8] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(g.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode(
        "section",
        {
          class: e.normalizeClass(["mm-tasks__card", { split: !!u.value }])
        },
        [
          e.createElementVNode("div", _v, [
            e.createElementVNode("div", Bv, [
              e.createElementVNode("div", {
                class: "mm-seg",
                role: "tablist",
                "aria-label": P.$t("任务视图")
              }, [
                (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(m, (i) => e.createElementVNode("button", {
                    key: i.key,
                    type: "button",
                    role: "tab",
                    "aria-selected": r.value === i.key,
                    class: e.normalizeClass({ on: r.value === i.key }),
                    title: i.hint,
                    "data-test": `mm-tasks-view-${i.key}`,
                    onClick: (k) => r.value = i.key
                  }, e.toDisplayString(i.title), 11, wv)),
                  64
                  /* STABLE_FRAGMENT */
                ))
              ], 8, Sv),
              e.createElementVNode("label", Dv, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(P.$t("分组：")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "select",
                  {
                    "onUpdate:modelValue": o[2] || (o[2] = (i) => c.value = i),
                    "data-test": "mm-tasks-groupby"
                  },
                  [
                    e.createElementVNode(
                      "option",
                      Cv,
                      e.toDisplayString(P.$t("状态")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "option",
                      Tv,
                      e.toDisplayString(P.$t("项目")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "option",
                      Iv,
                      e.toDisplayString(P.$t("部门")),
                      1
                      /* TEXT */
                    )
                  ],
                  512
                  /* NEED_PATCH */
                ), [
                  [e.vModelSelect, c.value]
                ]),
                o[9] || (o[9] = e.createElementVNode(
                  "i",
                  {
                    class: "ri-arrow-down-s-line",
                    "aria-hidden": "true"
                  },
                  null,
                  -1
                  /* CACHED */
                ))
              ]),
              e.createElementVNode("label", Mv, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(P.$t("项目：")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "select",
                  {
                    "onUpdate:modelValue": o[3] || (o[3] = (i) => a.value = i),
                    "data-test": "mm-tasks-project"
                  },
                  [
                    e.createElementVNode(
                      "option",
                      Av,
                      e.toDisplayString(P.$t("全部")),
                      1
                      /* TEXT */
                    ),
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(N.value, (i) => (e.openBlock(), e.createElementBlock("option", {
                        key: i.id,
                        value: i.id
                      }, e.toDisplayString(i.name), 9, jv))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ],
                  512
                  /* NEED_PATCH */
                ), [
                  [e.vModelSelect, a.value]
                ]),
                o[10] || (o[10] = e.createElementVNode(
                  "i",
                  {
                    class: "ri-arrow-down-s-line",
                    "aria-hidden": "true"
                  },
                  null,
                  -1
                  /* CACHED */
                ))
              ]),
              o[11] || (o[11] = e.createElementVNode(
                "span",
                { class: "grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-icon-btn",
                disabled: B.value,
                "aria-label": P.$t("刷新"),
                title: P.$t("刷新"),
                onClick: I
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(B.value ? "ri-loader-4-line spin" : "ri-refresh-line")
                  },
                  null,
                  2
                  /* CLASS */
                )
              ], 8, zv)
            ]),
            e.createVNode(al, {
              tasks: $.value,
              "group-by": c.value,
              "selected-id": u.value,
              "empty-text": B.value ? P.$t("加载中…") : d.value ? P.$t("没有匹配「{q}」的任务", { q: d.value }) : E[r.value],
              onSelect: o[4] || (o[4] = (i) => u.value = i.id)
            }, null, 8, ["tasks", "group-by", "selected-id", "empty-text"])
          ]),
          u.value ? (e.openBlock(), e.createBlock(gv, {
            key: u.value,
            "task-id": u.value,
            "refresh-seq": b.value,
            onClose: o[5] || (o[5] = (i) => u.value = ""),
            onChanged: I,
            onRole: Y
          }, null, 8, ["task-id", "refresh-seq"])) : e.createCommentVNode("v-if", !0)
        ],
        2
        /* CLASS */
      )
    ]));
  }
}), Fv = /* @__PURE__ */ de(Lv, [["__scopeId", "data-v-6a0cb0ba"]]), Pv = {
  class: "mm-rv",
  "data-test": "mm-report-view"
}, Uv = { class: "mm-rv__head" }, Ov = { class: "mm-rv__meta" }, Rv = { key: 0 }, qv = { key: 1 }, Kv = {
  key: 2,
  class: "ok"
}, Hv = ["aria-label"], Wv = { key: 0 }, Gv = { class: "mm-rv__hint" }, Yv = ["innerHTML"], Jv = /* @__PURE__ */ e.defineComponent({
  __name: "ReportView",
  props: {
    report: {},
    approverName: {}
  },
  setup(n) {
    const p = n, l = e.computed(() => p.report.stats ?? { total: 0, done: 0, cancelled: 0, overdue: 0, onTime: 0, late: 0, completionRate: 0 }), m = e.computed(() => yt.renderMarkdown(p.report.markdown || ""));
    return (E, r) => (e.openBlock(), e.createElementBlock("article", Pv, [
      e.createElementVNode("header", Uv, [
        e.createElementVNode("div", Ov, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(n.report.kind === "summary" ? E.$t("项目总结报告") : E.$t("进度汇总报告")),
            1
            /* TEXT */
          ),
          n.report.periodFrom && n.report.periodTo ? (e.openBlock(), e.createElementBlock(
            "span",
            Rv,
            e.toDisplayString(E.$t("统计区间 {a} ~ {b}", { a: e.unref($t)(n.report.periodFrom), b: e.unref($t)(n.report.periodTo) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(E.$t("生成于 {t}", { t: e.unref(Le)(n.report.generatedAt) })),
            1
            /* TEXT */
          ),
          n.report.editedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            qv,
            e.toDisplayString(E.$t("修改于 {t}", { t: e.unref(Le)(n.report.editedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          n.report.approvedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            Kv,
            e.toDisplayString(E.$t("{who} 于 {t} 审核通过", { who: n.approverName || "—", t: e.unref(Le)(n.report.approvedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode("ul", {
          class: "mm-rv__stats",
          "aria-label": E.$t("统计（由系统计算）")
        }, [
          e.createElementVNode("li", null, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(l.value.done) + "/" + e.toDisplayString(l.value.total),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(E.$t("已完成")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(e.unref(ze)(l.value.completionRate)) + "%",
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(E.$t("完成率")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(l.value.onTime),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(E.$t("按期")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode(
            "li",
            {
              class: e.normalizeClass({ warn: l.value.late > 0 })
            },
            [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(l.value.late),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(E.$t("延期")),
                1
                /* TEXT */
              )
            ],
            2
            /* CLASS */
          ),
          e.createElementVNode(
            "li",
            {
              class: e.normalizeClass({ bad: l.value.overdue > 0 })
            },
            [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(l.value.overdue),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(E.$t("逾期")),
                1
                /* TEXT */
              )
            ],
            2
            /* CLASS */
          ),
          l.value.cancelled ? (e.openBlock(), e.createElementBlock("li", Wv, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(l.value.cancelled),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(E.$t("已取消")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ], 8, Hv),
        e.createElementVNode("p", Gv, [
          r[0] || (r[0] = e.createElementVNode(
            "i",
            {
              class: "ri-calculator-line",
              "aria-hidden": "true"
            },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(E.$t("报告里的数字由系统按任务数据计算，模型只写叙述")),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createCommentVNode(" eslint-disable-next-line vue/no-v-html -- renderMarkdown 出口已净化 "),
      e.createElementVNode("div", {
        class: "mm-rv__md",
        innerHTML: m.value
      }, null, 8, Yv)
    ]));
  }
}), ol = /* @__PURE__ */ de(Jv, [["__scopeId", "data-v-776da457"]]), Qv = {
  class: "mm-prp",
  "data-test": "mm-project-reports"
}, Zv = { class: "mm-prp__bar" }, Xv = { class: "ss-muted" }, xv = ["disabled"], ek = {
  key: 0,
  class: "ss-note warn"
}, tk = {
  key: 1,
  class: "ss-note danger"
}, lk = {
  key: 2,
  class: "ss-empty"
}, nk = {
  key: 3,
  class: "mm-prp__split"
}, ak = ["aria-label"], ok = ["aria-selected", "data-test", "onClick"], sk = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectReports",
  props: {
    project: {},
    focusReportId: { default: "" },
    canGenerate: { type: Boolean, default: !1 }
  },
  emits: ["changed"],
  setup(n, { emit: p }) {
    const l = n, m = p, E = Ve.useNotificationStore(), r = e.ref(!1), c = e.ref(""), a = e.ref(0), d = e.ref(""), y = e.ref(null);
    let N = null;
    const f = e.computed(() => {
      const g = [...l.project.weeklyReports ?? []];
      return y.value && !g.some((v) => v.id === y.value.id) && g.push(y.value), g.sort((v, $) => $.generatedAt - v.generatedAt);
    }), u = e.computed(() => f.value.find((g) => g.id === d.value) ?? f.value[0] ?? null), b = e.computed(() => pe.value?.settings.reportCycleDays ?? 7);
    e.watch(() => [l.project.id, l.focusReportId], () => {
      d.value = l.focusReportId && f.value.some((g) => g.id === l.focusReportId) ? l.focusReportId : "";
    }, { immediate: !0 }), e.watch(() => l.project.id, () => {
      y.value = null, c.value = "";
    });
    async function B() {
      r.value = !0, c.value = "", a.value = 0;
      const g = Date.now();
      N = setInterval(() => {
        a.value = Math.floor((Date.now() - g) / 1e3);
      }, 1e3);
      try {
        const v = await ee("project.report.generate", { id: l.project.id });
        v?.id && (y.value = v, d.value = v.id), E.success(t.t("进度报告已生成")), m("changed");
      } catch (v) {
        c.value = ae.errorMessage(v);
      } finally {
        r.value = !1, N && clearInterval(N), N = null;
      }
    }
    return e.onBeforeUnmount(() => {
      N && clearInterval(N);
    }), (g, v) => (e.openBlock(), e.createElementBlock("div", Qv, [
      e.createElementVNode("div", Zv, [
        e.createElementVNode(
          "p",
          Xv,
          e.toDisplayString(n.canGenerate ? g.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人；项目负责人也可以现在手动生成一份。", { n: b.value }) : g.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人。", { n: b.value })),
          1
          /* TEXT */
        ),
        v[0] || (v[0] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        l.canGenerate ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: "ss-btn primary sm",
          disabled: r.value,
          "data-test": "mm-report-generate",
          onClick: B
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(r.value ? "ri-loader-4-line spin" : "ri-file-chart-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(r.value ? g.$t("生成中… {s} 秒", { s: a.value }) : g.$t("生成一份进度报告")),
            1
            /* TEXT */
          )
        ], 8, xv)) : e.createCommentVNode("v-if", !0)
      ]),
      r.value && a.value > 60 ? (e.openBlock(), e.createElementBlock("p", ek, [
        v[1] || (v[1] = e.createElementVNode(
          "i",
          { class: "ri-time-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(g.$t("比平时慢，模型还在写叙述；数字已由系统算好，模型不可用时会用模板兜底。")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", tk, [
        v[2] || (v[2] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(c.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      f.value.length ? (e.openBlock(), e.createElementBlock("div", nk, [
        e.createElementVNode("ul", {
          class: "mm-prp__list",
          role: "listbox",
          "aria-label": g.$t("进度报告列表")
        }, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(f.value, ($) => (e.openBlock(), e.createElementBlock("li", {
              key: $.id
            }, [
              e.createElementVNode("button", {
                type: "button",
                role: "option",
                "aria-selected": $.id === d.value,
                class: e.normalizeClass({ on: $.id === d.value }),
                "data-test": `mm-report-${$.id}`,
                onClick: (T) => d.value = $.id
              }, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString($.periodFrom && $.periodTo ? `${e.unref(Vt)($.periodFrom)} ~ ${e.unref(Vt)($.periodTo)}` : e.unref(Le)($.generatedAt)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(g.$t("完成率 {p}% · 逾期 {n}", { p: e.unref(ze)($.stats?.completionRate), n: $.stats?.overdue ?? 0 })),
                  1
                  /* TEXT */
                )
              ], 10, ok)
            ]))),
            128
            /* KEYED_FRAGMENT */
          ))
        ], 8, ak),
        u.value ? (e.openBlock(), e.createBlock(ol, {
          key: 0,
          report: u.value
        }, null, 8, ["report"])) : e.createCommentVNode("v-if", !0)
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        lk,
        e.toDisplayString(g.$t("还没有进度报告")),
        1
        /* TEXT */
      ))
    ]));
  }
}), rk = /* @__PURE__ */ de(sk, [["__scopeId", "data-v-27c1c06c"]]), ik = {
  class: "mm-psm",
  "data-test": "mm-project-summary"
}, ck = {
  key: 0,
  class: "ss-note danger"
}, dk = {
  key: 1,
  class: "ss-empty"
}, mk = {
  key: 0,
  class: "mm-psm__wait",
  "data-test": "mm-summary-waiting"
}, uk = {
  key: 1,
  class: "mm-psm__wait failed",
  "data-test": "mm-summary-missing"
}, pk = ["disabled"], vk = {
  key: 0,
  class: "ss-note info"
}, kk = {
  key: 1,
  class: "mm-psm__bar"
}, gk = { class: "ss-muted" }, yk = ["disabled"], fk = ["disabled"], Ek = ["disabled"], Nk = { class: "ss-muted" }, $k = ["disabled"], Vk = ["disabled"], bk = {
  key: 2,
  class: "ss-note info"
}, hk = {
  key: 3,
  class: "ss-note ok"
}, _k = ["aria-label"], Bk = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectSummary",
  props: {
    project: {},
    can: {},
    members: { default: () => [] },
    generating: { type: Boolean, default: !1 },
    isOwner: { type: Boolean, default: !1 }
  },
  emits: ["changed"],
  setup(n, { emit: p }) {
    const l = n, m = p, E = Me.useDialog(), r = Ve.useNotificationStore(), c = e.ref(!1), a = e.ref(""), d = e.ref(""), y = e.ref(!1), N = e.ref(""), f = e.ref(Date.now());
    let u = null;
    const b = e.computed(() => l.project.summary ?? null), B = e.computed(() => l.members?.find((A) => A.id === b.value?.approvedBy)?.name || ""), g = e.computed(() => {
      const A = l.project.closeCheck?.at, I = A ? Math.max(0, Math.floor((f.value - A) / 1e3)) : 0;
      return A ? I > 300 ? t.t("已经 {m} 分钟了，比平时慢；可以点「重新生成」再试一次", { m: Math.floor(I / 60) }) : t.t("已用时 {s} 秒；生成完会自动显示在这里", { s: I }) : t.t("生成完会自动显示在这里");
    });
    e.watch(() => l.project.id, () => {
      y.value = !1, d.value = "";
    }), e.onMounted(() => {
      u = setInterval(() => {
        f.value = Date.now();
      }, 1e3);
    }), e.onBeforeUnmount(() => {
      u && clearInterval(u);
    });
    async function v(A, I, Y, C) {
      c.value = !0, a.value = A, d.value = "";
      try {
        return await ee(I, Y), r.success(C), m("changed"), !0;
      } catch (F) {
        return d.value = ae.errorMessage(F), !1;
      } finally {
        c.value = !1, a.value = "";
      }
    }
    function $() {
      N.value = b.value?.markdown ?? "", y.value = !0;
    }
    async function T() {
      await v("save", "project.summary.save", { id: l.project.id, markdown: N.value }, t.t("总结报告已保存")) && (y.value = !1);
    }
    async function O(A) {
      A && !await E.confirm({
        title: t.t("重新生成总结报告"),
        message: b.value?.editedAt ? t.t("重新生成会覆盖你在线修改过的内容，确定吗？") : t.t("按当前项目数据重新生成一份总结报告？"),
        danger: !!b.value?.editedAt
      }) || await v("regen", "project.summary.regenerate", { id: l.project.id }, t.t("总结报告已重新生成"));
    }
    async function D() {
      await E.confirm({
        title: t.t("审核通过并归档"),
        message: t.t("归档后项目全部只读、不能重新激活，并通知全部项目成员。确定审核通过吗？"),
        confirmLabel: t.t("通过并归档")
      }) && await v("approve", "project.summary.approve", { id: l.project.id }, t.t("项目已归档"));
    }
    return (A, I) => (e.openBlock(), e.createElementBlock("div", ik, [
      d.value ? (e.openBlock(), e.createElementBlock("p", ck, [
        I[4] || (I[4] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(d.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      n.project.status === "active" ? (e.openBlock(), e.createElementBlock(
        "p",
        dk,
        e.toDisplayString(A.$t("项目还在进行中。项目负责人「发起结项」且检查通过后，AI 会在这里生成项目总结报告（概况、关键决策、任务按期 / 延期完成情况、变更与裁决记录），审核通过后归档。")),
        1
        /* TEXT */
      )) : b.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          n.generating ? (e.openBlock(), e.createElementBlock("p", vk, [
            I[8] || (I[8] = e.createElementVNode(
              "i",
              { class: "ri-loader-4-line spin" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(A.$t("AI 正在重新生成总结报告，生成完会自动刷新")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          n.project.status === "closing" && n.can.reviewSummary ? (e.openBlock(), e.createElementBlock("div", kk, [
            y.value ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createElementVNode(
                  "p",
                  Nk,
                  e.toDisplayString(A.$t("直接改 Markdown 正文；统计数字以系统计算为准，不随正文修改。")),
                  1
                  /* TEXT */
                ),
                I[11] || (I[11] = e.createElementVNode(
                  "span",
                  { class: "grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm",
                  disabled: c.value,
                  onClick: I[2] || (I[2] = (Y) => y.value = !1)
                }, e.toDisplayString(A.$t("取消")), 9, $k),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: c.value || !N.value.trim(),
                  "data-test": "mm-summary-save",
                  onClick: T
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(c.value ? "ri-loader-4-line spin" : "ri-save-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(A.$t("保存修改")),
                    1
                    /* TEXT */
                  )
                ], 8, Vk)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  gk,
                  e.toDisplayString(A.$t("看一遍总结，需要的话在线修改；审核通过后项目归档，全部只读，并通知项目成员。")),
                  1
                  /* TEXT */
                ),
                I[10] || (I[10] = e.createElementVNode(
                  "span",
                  { class: "grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm",
                  disabled: c.value || n.generating,
                  "data-test": "mm-summary-edit",
                  onClick: $
                }, [
                  I[9] || (I[9] = e.createElementVNode(
                    "i",
                    { class: "ri-edit-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(A.$t("在线修改")),
                    1
                    /* TEXT */
                  )
                ], 8, yk),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm",
                  disabled: c.value || n.generating,
                  "data-test": "mm-summary-regen",
                  onClick: I[1] || (I[1] = (Y) => O(!0))
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(c.value && a.value === "regen" ? "ri-loader-4-line spin" : "ri-refresh-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(A.$t("重新生成")),
                    1
                    /* TEXT */
                  )
                ], 8, fk),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: c.value || n.generating,
                  "data-test": "mm-summary-approve",
                  onClick: D
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(c.value && a.value === "approve" ? "ri-loader-4-line spin" : "ri-checkbox-circle-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(A.$t("审核通过并归档")),
                    1
                    /* TEXT */
                  )
                ], 8, Ek)
              ],
              64
              /* STABLE_FRAGMENT */
            ))
          ])) : n.project.status === "closing" ? (e.openBlock(), e.createElementBlock("p", bk, [
            I[12] || (I[12] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(A.$t("总结报告待项目负责人审核，审核通过后项目归档。")),
              1
              /* TEXT */
            )
          ])) : n.project.status === "archived" ? (e.openBlock(), e.createElementBlock("p", hk, [
            I[13] || (I[13] = e.createElementVNode(
              "i",
              { class: "ri-archive-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(A.$t("项目已归档，全部内容只读。")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          y.value ? e.withDirectives((e.openBlock(), e.createElementBlock("textarea", {
            key: 4,
            "onUpdate:modelValue": I[3] || (I[3] = (Y) => N.value = Y),
            class: "mm-psm__editor",
            rows: "24",
            "aria-label": A.$t("总结报告正文"),
            "data-test": "mm-summary-editor"
          }, null, 8, _k)), [
            [e.vModelText, N.value]
          ]) : (e.openBlock(), e.createBlock(ol, {
            key: 5,
            report: b.value,
            "approver-name": B.value
          }, null, 8, ["report", "approver-name"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          n.generating || c.value && a.value === "regen" ? (e.openBlock(), e.createElementBlock("div", mk, [
            I[5] || (I[5] = e.createElementVNode(
              "i",
              {
                class: "ri-loader-4-line spin",
                "aria-hidden": "true"
              },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode("div", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(A.$t("AI 正在生成项目总结报告…")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(g.value),
                1
                /* TEXT */
              )
            ])
          ])) : (e.openBlock(), e.createElementBlock("div", uk, [
            I[7] || (I[7] = e.createElementVNode(
              "i",
              {
                class: "ri-file-warning-line",
                "aria-hidden": "true"
              },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode("div", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(A.$t("总结报告还没有生成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(n.isOwner ? A.$t("上次生成可能没成功，点「重新生成」再试一次") : A.$t("等项目负责人重新生成")),
                1
                /* TEXT */
              )
            ]),
            n.isOwner ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn sm primary",
              disabled: c.value,
              "data-test": "mm-summary-regen-empty",
              onClick: I[0] || (I[0] = (Y) => O(!1))
            }, [
              I[6] || (I[6] = e.createElementVNode(
                "i",
                { class: "ri-refresh-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(A.$t("重新生成")),
                1
                /* TEXT */
              )
            ], 8, pk)) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      ))
    ]));
  }
}), Sk = /* @__PURE__ */ de(Bk, [["__scopeId", "data-v-a7ff6e93"]]), sl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/TModal.vue"];
if (!sl) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/TModal.vue");
const kt = sl.default, wk = { class: "mm-pp" }, Dk = {
  key: 0,
  class: "mm-pp__chosen"
}, Ck = ["aria-label", "onClick"], Tk = { key: 1 }, Ik = { class: "mm-pp__search" }, Mk = ["placeholder"], Ak = ["aria-multiselectable"], jk = { class: "mm-pp__dept" }, zk = ["aria-selected", "disabled", "data-test", "onClick"], Lk = { key: 0 }, Fk = {
  key: 1,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Pk = {
  key: 0,
  class: "mm-pp__empty"
}, Uk = /* @__PURE__ */ e.defineComponent({
  __name: "PersonPicker",
  props: {
    people: {},
    depts: {},
    modelValue: {},
    multiple: { type: Boolean, default: !0 },
    locked: {},
    lockedHint: {},
    maxHeight: { default: 220 }
  },
  emits: ["update:modelValue"],
  setup(n, { emit: p }) {
    const l = n, m = p, E = e.ref(""), r = e.computed(() => {
      const u = l.modelValue;
      return Array.isArray(u) ? u : u ? [u] : [];
    }), c = (u) => r.value.includes(u), a = (u) => l.depts.find((b) => b.id === u)?.name || "", d = e.computed(() => l.people.filter((u) => !u.left)), y = e.computed(() => r.value.map((u) => l.people.find((b) => b.id === u)).filter((u) => !!u)), N = e.computed(() => {
      const u = [], b = /* @__PURE__ */ new Map();
      for (const B of d.value) {
        if (!wt(B, a(B.deptId), E.value)) continue;
        const g = b.get(B.deptId) ?? [];
        g.push(B), b.set(B.deptId, g);
      }
      for (const B of l.depts) {
        const g = b.get(B.id);
        g?.length && u.push({ id: B.id, name: B.name, people: g }), b.delete(B.id);
      }
      for (const [B, g] of b) u.push({ id: B, name: a(B) || "—", people: g });
      return u;
    });
    function f(u) {
      if (!l.multiple) {
        m("update:modelValue", u);
        return;
      }
      if (c(u)) {
        if (l.locked?.includes(u)) return;
        m("update:modelValue", r.value.filter((b) => b !== u));
      } else
        m("update:modelValue", [...r.value, u]);
    }
    return (u, b) => (e.openBlock(), e.createElementBlock("div", wk, [
      n.multiple && y.value.length ? (e.openBlock(), e.createElementBlock("div", Dk, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(y.value, (B) => (e.openBlock(), e.createElementBlock("span", {
            key: B.id,
            class: "mm-pp__chip"
          }, [
            e.createElementVNode(
              "i",
              {
                style: e.normalizeStyle({ background: e.unref(fe)(B.name).color }),
                "aria-hidden": "true"
              },
              e.toDisplayString(e.unref(fe)(B.name).text),
              5
              /* TEXT, STYLE */
            ),
            e.createTextVNode(
              e.toDisplayString(B.name) + " ",
              1
              /* TEXT */
            ),
            n.locked?.includes(B.id) ? (e.openBlock(), e.createElementBlock(
              "em",
              Tk,
              e.toDisplayString(n.lockedHint || ""),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              "aria-label": u.$t("移除 {name}", { name: B.name }),
              onClick: (g) => f(B.id)
            }, [...b[1] || (b[1] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, Ck))
          ]))),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", Ik, [
        b[2] || (b[2] = e.createElementVNode(
          "i",
          {
            class: "ri-search-line",
            "aria-hidden": "true"
          },
          null,
          -1
          /* CACHED */
        )),
        e.withDirectives(e.createElementVNode("input", {
          "onUpdate:modelValue": b[0] || (b[0] = (B) => E.value = B),
          type: "search",
          placeholder: u.$t("搜索姓名、部门")
        }, null, 8, Mk), [
          [e.vModelText, E.value]
        ])
      ]),
      e.createElementVNode("ul", {
        class: "mm-pp__list",
        style: e.normalizeStyle({ maxHeight: `${n.maxHeight}px` }),
        role: "listbox",
        "aria-multiselectable": n.multiple
      }, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(N.value, (B) => (e.openBlock(), e.createElementBlock("li", {
            key: B.id
          }, [
            e.createElementVNode(
              "p",
              jk,
              e.toDisplayString(B.name),
              1
              /* TEXT */
            ),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(B.people, (g) => (e.openBlock(), e.createElementBlock("button", {
                key: g.id,
                type: "button",
                role: "option",
                class: e.normalizeClass(["mm-pp__opt", { on: c(g.id) }]),
                "aria-selected": c(g.id),
                disabled: n.locked?.includes(g.id) && c(g.id),
                "data-test": `mm-pp-${g.id}`,
                onClick: (v) => f(g.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    style: e.normalizeStyle({ background: e.unref(fe)(g.name).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(fe)(g.name).text),
                  5
                  /* TEXT, STYLE */
                ),
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(g.name),
                  1
                  /* TEXT */
                ),
                g.title ? (e.openBlock(), e.createElementBlock(
                  "small",
                  Lk,
                  e.toDisplayString(g.title),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                c(g.id) ? (e.openBlock(), e.createElementBlock("b", Fk)) : e.createCommentVNode("v-if", !0)
              ], 10, zk))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]))),
          128
          /* KEYED_FRAGMENT */
        )),
        N.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "li",
          Pk,
          e.toDisplayString(u.$t("没有匹配的人员")),
          1
          /* TEXT */
        ))
      ], 12, Ak)
    ]));
  }
}), qe = /* @__PURE__ */ de(Uk, [["__scopeId", "data-v-60f28bb6"]]), Ok = {
  class: "mm-pmd",
  "data-test": "mm-project-members"
}, Rk = { class: "ss-muted" }, qk = {
  key: 0,
  class: "ss-muted"
}, Kk = {
  key: 1,
  class: "ss-note danger",
  "data-test": "mm-pm-error"
}, Hk = ["disabled"], Wk = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectMembersDialog",
  props: {
    open: { type: Boolean },
    projectId: {},
    ownerId: {},
    memberIds: {},
    members: {}
  },
  emits: ["close", "saved"],
  setup(n, { emit: p }) {
    const l = n, m = p, E = e.ref([]), r = e.ref([]), c = e.ref([]), a = e.ref(!1), d = e.ref(""), y = e.computed(() => c.value.length !== l.memberIds.length || c.value.some((u) => !l.memberIds.includes(u))), N = e.computed(() => l.memberIds.filter((u) => !c.value.includes(u)).map((u) => E.value.find((b) => b.id === u)?.name || l.members?.find((b) => b.id === u)?.name || u));
    e.watch(() => l.open, async (u) => {
      if (u) {
        c.value = [...l.memberIds], d.value = "";
        try {
          const b = await ee("people.list"), B = (l.members ?? []).filter((g) => !(b?.people ?? []).some((v) => v.id === g.id)).map((g) => ({ ...g, left: !1 }));
          E.value = [...b?.people ?? [], ...B], r.value = b?.depts ?? [];
        } catch (b) {
          d.value = ae.errorMessage(b);
        }
      }
    }, { immediate: !0 });
    async function f() {
      a.value = !0, d.value = "";
      try {
        const u = [.../* @__PURE__ */ new Set([l.ownerId, ...c.value])], b = await ee("project.members", { id: l.projectId, memberIds: u });
        m("saved", b);
      } catch (u) {
        d.value = ae.errorMessage(u);
      } finally {
        a.value = !1;
      }
    }
    return (u, b) => (e.openBlock(), e.createBlock(kt, {
      open: n.open,
      title: u.$t("编辑成员"),
      icon: "ri-team-line",
      size: "md",
      onClose: b[2] || (b[2] = (B) => m("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: b[1] || (b[1] = (B) => m("close"))
          },
          e.toDisplayString(u.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: a.value || !y.value,
          "data-test": "mm-pm-save",
          onClick: f
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(a.value ? "ri-loader-4-line spin" : "ri-check-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(u.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, Hk)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", Ok, [
          e.createElementVNode(
            "p",
            Rk,
            e.toDisplayString(u.$t("项目负责人不能移除；成员还有未完成的待办或任务时也不能移除。")),
            1
            /* TEXT */
          ),
          e.createVNode(qe, {
            modelValue: c.value,
            "onUpdate:modelValue": b[0] || (b[0] = (B) => c.value = B),
            people: E.value,
            depts: r.value,
            locked: [n.ownerId],
            "locked-hint": u.$t("负责人"),
            "max-height": 300
          }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"]),
          N.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            qk,
            e.toDisplayString(u.$t("将移除：{names}", { names: N.value.join(u.$t("、")) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          d.value ? (e.openBlock(), e.createElementBlock("p", Kk, [
            b[3] || (b[3] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(d.value),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      _: 1
      /* STABLE */
    }, 8, ["open", "title"]));
  }
}), Gk = /* @__PURE__ */ de(Wk, [["__scopeId", "data-v-a1802897"]]), Yk = {
  class: "mm-pd",
  "data-test": "mm-project-detail"
}, Jk = {
  key: 0,
  class: "mm-pd__loading"
}, Qk = {
  key: 1,
  class: "ss-note danger"
}, Zk = { class: "mm-pd__head" }, Xk = { class: "mm-pd__titlerow" }, xk = ["aria-label"], eg = ["aria-current"], tg = ["aria-label", "aria-expanded"], lg = {
  key: 0,
  class: "mm-more__menu",
  role: "menu"
}, ng = ["disabled"], ag = ["disabled"], og = { class: "mm-pd__meta" }, sg = {
  key: 0,
  class: "mm-pd__desc"
}, rg = {
  key: 1,
  class: "mm-pd__fail",
  "data-test": "mm-close-fail"
}, ig = ["aria-label"], cg = { class: "ss-muted" }, dg = { class: "mm-block-list" }, mg = { class: "t" }, ug = ["onClick"], pg = {
  class: "mm-pd__stats",
  "data-test": "mm-project-stats"
}, vg = { class: "brand" }, kg = {
  class: "mm-pd__tabs",
  role: "tablist"
}, gg = ["aria-selected", "data-test", "onClick"], yg = { key: 0 }, fg = {
  key: 2,
  class: "mm-pd__ov"
}, Eg = { class: "mm-pd__ovl" }, Ng = {
  key: 0,
  class: "mm-pd__blockers",
  "data-test": "mm-close-blockers"
}, $g = { class: "mm-block-list" }, Vg = ["title"], bg = { key: 0 }, hg = ["data-test", "onClick"], _g = {
  key: 1,
  class: "ss-note ok"
}, Bg = { class: "mm-pd__depts" }, Sg = {
  key: 0,
  class: "ss-muted"
}, wg = { key: 1 }, Dg = { class: "n" }, Cg = { class: "mm-bar wide" }, Tg = { class: "v" }, Ig = { class: "mm-pd__ovr" }, Mg = { class: "mm-pd__decisions" }, Ag = {
  key: 0,
  class: "ss-muted"
}, jg = {
  key: 1,
  class: "mm-tl"
}, zg = ["onClick"], Lg = { class: "mm-pd__members" }, Fg = { class: "mm-avs" }, Pg = ["title", "aria-label"], Ug = { class: "mm-pd__list" }, Og = { class: "mm-pd__listbar" }, Rg = { class: "ss-muted" }, qg = {
  key: 0,
  class: "ss-empty"
}, Kg = ["data-test", "onClick"], Hg = { class: "t" }, Wg = {
  key: 0,
  class: "mm-tag warn"
}, Gg = { class: "mm-pd__list" }, Yg = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectDetail",
  props: {
    projectId: {},
    refreshSeq: { default: 0 },
    focus: { default: null }
  },
  emits: ["changed", "role"],
  setup(n, { emit: p }) {
    const l = n, m = p, E = Me.useDialog(), r = Ve.useNotificationStore(), c = e.ref(null), a = e.ref(!1), d = e.ref(!1), y = e.ref(""), N = e.ref("overview"), f = e.ref(""), u = e.ref(null), b = e.ref(!1), B = e.ref(!1), g = e.ref(!1), v = e.ref(null), $ = e.computed(() => c.value?.project ?? null), T = e.computed(() => $.value ? mc($.value.status) : 0), O = e.computed(() => qt(c.value?.closeBlockers)), D = e.computed(() => !!$.value && $.value.ownerId === pe.value?.me.person?.id), A = e.computed(() => [
      { key: "overview", title: t.t("概览"), count: void 0 },
      { key: "meetings", title: t.t("会议"), count: c.value?.meetings.length ?? 0 },
      { key: "tasks", title: t.t("任务"), count: c.value?.tasks.length ?? 0 },
      { key: "reports", title: t.t("进度报告"), count: $.value?.weeklyReports?.length ?? 0 },
      { key: "summary", title: t.t("总结报告"), count: void 0 }
    ]);
    function I(P) {
      return P === "failed" ? "bad" : P === "dispatched" || P === "ended" ? "ok" : P === "processing" ? "brand" : "warn";
    }
    let Y = 0, C = !1;
    async function F() {
      const P = l.projectId;
      if (!P) return;
      const o = ++Y;
      a.value = !0;
      try {
        const i = await ee("project.get", { id: P });
        if (C || o !== Y || P !== l.projectId) return;
        c.value = i, m("role", dc(i.project, pe.value?.me.person?.id)), y.value = "";
      } catch (i) {
        !C && o === Y && (y.value = ae.errorMessage(i));
      } finally {
        !C && o === Y && (a.value = !1);
      }
    }
    e.watch(() => l.projectId, () => {
      c.value = null, u.value = null, b.value = !1, B.value = !1, g.value = !1, f.value = "", N.value = "overview", F();
    }, { immediate: !0 }), e.watch(() => l.refreshSeq, () => {
      F();
    }), e.watch(() => l.focus?.seq, () => {
      l.focus && (N.value = l.focus.tab, f.value = l.focus.reportId || "");
    }, { immediate: !0 });
    async function V() {
      if (!$.value || d.value) return;
      const P = $.value.id;
      if (!(!await E.confirm({
        title: t.t("发起结项"),
        message: t.t("先检查：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。通过后项目进入「结项中」，不能再新建会议和任务，也不能撤回；AI 随后生成总结报告交你审核。"),
        confirmLabel: t.t("检查并结项")
      }) || C || l.projectId !== P)) {
        d.value = !0, y.value = "";
        try {
          const i = await ee("project.close", { id: P });
          if (C) return;
          if (l.projectId !== P) {
            m("changed");
            return;
          }
          i?.ok ? (u.value = null, r.success(t.t("结项检查通过，项目进入结项中，AI 正在生成总结报告")), N.value = "summary") : u.value = qt(i?.items), await F(), m("changed");
        } catch (i) {
          !C && l.projectId === P && (y.value = ae.errorMessage(i));
        } finally {
          C || (d.value = !1);
        }
      }
    }
    async function S() {
      await F(), m("changed");
    }
    async function q() {
      B.value = !1, r.success(t.t("成员已更新")), await F(), m("changed");
    }
    function H(P) {
      g.value = !1, m("changed"), P && Be({ kind: "meeting", id: P });
    }
    function ne(P) {
      b.value && v.value && !v.value.contains(P.target) && (b.value = !1);
    }
    return e.onMounted(() => document.addEventListener("click", ne)), e.onBeforeUnmount(() => {
      C = !0, document.removeEventListener("click", ne);
    }), (P, o) => (e.openBlock(), e.createElementBlock("section", Yk, [
      a.value && !c.value ? (e.openBlock(), e.createElementBlock("p", Jk, [
        o[8] || (o[8] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(P.$t("加载中…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      y.value ? (e.openBlock(), e.createElementBlock("p", Qk, [
        o[9] || (o[9] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(y.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      c.value && $.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 顶部：名称 + 状态 + 进度条（sticky，滚动时始终可见） "),
          e.createElementVNode("header", Zk, [
            e.createElementVNode("div", Xk, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString($.value.name),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", e.unref(uc)($.value.status)]),
                  "data-test": "mm-project-status"
                },
                e.toDisplayString(e.unref(nt)[$.value.status]),
                3
                /* TEXT, CLASS */
              ),
              o[14] || (o[14] = e.createElementVNode(
                "span",
                { class: "grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ol", {
                class: "mm-steps",
                "aria-label": P.$t("项目状态")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(el), (i, k) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: i },
                    [
                      k > 0 ? (e.openBlock(), e.createElementBlock(
                        "li",
                        {
                          key: 0,
                          class: e.normalizeClass(["mm-steps__line", { done: k <= T.value }]),
                          "aria-hidden": "true"
                        },
                        null,
                        2
                        /* CLASS */
                      )) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("li", {
                        class: e.normalizeClass(["mm-steps__step", { done: k < T.value, on: k === T.value }]),
                        "aria-current": k === T.value ? "step" : void 0
                      }, [
                        o[10] || (o[10] = e.createElementVNode(
                          "i",
                          { "aria-hidden": "true" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(e.unref(nt)[i]),
                          1
                          /* TEXT */
                        )
                      ], 10, eg)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 8, xk),
              e.createElementVNode(
                "div",
                {
                  ref_key: "moreEl",
                  ref: v,
                  class: "mm-more"
                },
                [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "mm-more__btn",
                    "aria-label": P.$t("更多"),
                    "aria-expanded": b.value,
                    "data-test": "mm-project-more",
                    onClick: o[0] || (o[0] = e.withModifiers((i) => b.value = !b.value, ["stop"]))
                  }, [...o[11] || (o[11] = [
                    e.createElementVNode(
                      "i",
                      { class: "ri-more-fill" },
                      null,
                      -1
                      /* CACHED */
                    )
                  ])], 8, tg),
                  b.value ? (e.openBlock(), e.createElementBlock("div", lg, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      disabled: !c.value.can.editMembers,
                      "data-test": "mm-project-edit-members",
                      onClick: o[1] || (o[1] = (i) => {
                        b.value = !1, B.value = !0;
                      })
                    }, [
                      o[12] || (o[12] = e.createElementVNode(
                        "i",
                        { class: "ri-team-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(P.$t("编辑成员")),
                        1
                        /* TEXT */
                      )
                    ], 8, ng),
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      onClick: o[2] || (o[2] = (i) => {
                        b.value = !1, F();
                      })
                    }, [
                      o[13] || (o[13] = e.createElementVNode(
                        "i",
                        { class: "ri-refresh-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(P.$t("刷新")),
                        1
                        /* TEXT */
                      )
                    ])
                  ])) : e.createCommentVNode("v-if", !0)
                ],
                512
                /* NEED_PATCH */
              ),
              c.value.can.close && $.value.status === "active" ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn primary",
                disabled: d.value,
                "data-test": "mm-project-close",
                onClick: V
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(d.value ? "ri-loader-4-line spin" : "ri-flag-2-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(P.$t("发起结项")),
                  1
                  /* TEXT */
                )
              ], 8, ag)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode(
              "p",
              og,
              e.toDisplayString(P.$t("负责人 {owner} · {n} 位成员 · {date} 创建", { owner: c.value.ownerName, n: c.value.members.length, date: e.unref($t)($.value.createdAt) })),
              1
              /* TEXT */
            )
          ]),
          $.value.desc ? (e.openBlock(), e.createElementBlock(
            "p",
            sg,
            e.toDisplayString($.value.desc),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 结项检查不通过：列出未完成事项 "),
          u.value ? (e.openBlock(), e.createElementBlock("section", rg, [
            e.createElementVNode("header", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(P.$t("结项检查未通过，还有 {n} 项未完成", { n: u.value.length })),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-x",
                "aria-label": P.$t("关闭"),
                onClick: o[3] || (o[3] = (i) => u.value = null)
              }, [...o[15] || (o[15] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-close-line" },
                  null,
                  -1
                  /* CACHED */
                )
              ])], 8, ig)
            ]),
            e.createElementVNode(
              "p",
              cg,
              e.toDisplayString(P.$t("结项要求：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("ul", dg, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(u.value, (i) => (e.openBlock(), e.createElementBlock("li", {
                  key: `${i.kind}-${i.id}`
                }, [
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["mm-tag", e.unref(Oe)(i, c.value.tasks, { canArbitrate: !!c.value.can.close }).tone])
                    },
                    e.toDisplayString(e.unref(Oe)(i, c.value.tasks, { canArbitrate: !!c.value.can.close }).chip),
                    3
                    /* TEXT, CLASS */
                  ),
                  e.createElementVNode("span", mg, [
                    e.createTextVNode(
                      e.toDisplayString(i.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "small",
                      null,
                      " · " + e.toDisplayString(i.reason),
                      1
                      /* TEXT */
                    )
                  ]),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    onClick: (k) => e.unref(Be)(e.unref(Oe)(i, c.value.tasks, { canArbitrate: !!c.value.can.close }).link)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(e.unref(Oe)(i, c.value.tasks, { canArbitrate: !!c.value.can.close }).action) + " ",
                      1
                      /* TEXT */
                    ),
                    o[16] || (o[16] = e.createElementVNode(
                      "i",
                      { class: "ri-arrow-right-s-line" },
                      null,
                      -1
                      /* CACHED */
                    ))
                  ], 8, ug)
                ]))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 5 个统计 "),
          e.createElementVNode("ul", pg, [
            e.createElementVNode("li", null, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(P.$t("{n} 场", { n: c.value.stats.meetings })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(P.$t("会议")),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("li", null, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(c.value.stats.done) + " / " + e.toDisplayString(c.value.stats.total),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(P.$t("任务完成")),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode(
              "li",
              {
                class: e.normalizeClass({ bad: c.value.stats.overdue > 0 })
              },
              [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(c.value.stats.overdue),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(P.$t("逾期任务")),
                  1
                  /* TEXT */
                )
              ],
              2
              /* CLASS */
            ),
            e.createElementVNode(
              "li",
              {
                class: e.normalizeClass({ warn: c.value.stats.objections > 0 })
              },
              [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(c.value.stats.objections),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(P.$t("处理中异议")),
                  1
                  /* TEXT */
                )
              ],
              2
              /* CLASS */
            ),
            e.createElementVNode("li", vg, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(e.unref(ze)(c.value.stats.weekRate)) + "%",
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(P.$t("本周完成率")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("nav", kg, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(A.value, (i) => (e.openBlock(), e.createElementBlock("button", {
                key: i.key,
                type: "button",
                role: "tab",
                "aria-selected": N.value === i.key,
                class: e.normalizeClass({ on: N.value === i.key }),
                "data-test": `mm-pd-tab-${i.key}`,
                onClick: (k) => N.value = i.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(i.title),
                  1
                  /* TEXT */
                ),
                i.count !== void 0 ? (e.openBlock(), e.createElementBlock(
                  "em",
                  yg,
                  e.toDisplayString(i.count),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, gg))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          e.createCommentVNode(" 概览 "),
          N.value === "overview" ? (e.openBlock(), e.createElementBlock("div", fg, [
            e.createElementVNode("div", Eg, [
              $.value.status === "active" && O.value.length ? (e.openBlock(), e.createElementBlock("section", Ng, [
                e.createElementVNode(
                  "h4",
                  null,
                  e.toDisplayString(P.$t("结项前需处理 · {n} 项", { n: O.value.length })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("ul", $g, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(O.value, (i) => (e.openBlock(), e.createElementBlock("li", {
                      key: `${i.kind}-${i.id}`
                    }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: e.normalizeClass(["mm-tag", e.unref(Oe)(i, c.value.tasks, { canArbitrate: !!c.value.can.close }).tone])
                        },
                        e.toDisplayString(e.unref(Oe)(i, c.value.tasks, { canArbitrate: !!c.value.can.close }).chip),
                        3
                        /* TEXT, CLASS */
                      ),
                      e.createElementVNode("span", {
                        class: "t",
                        title: i.reason ? `${i.title} · ${i.reason}` : i.title
                      }, [
                        e.createTextVNode(
                          e.toDisplayString(i.title),
                          1
                          /* TEXT */
                        ),
                        i.reason ? (e.openBlock(), e.createElementBlock(
                          "small",
                          bg,
                          " · " + e.toDisplayString(i.reason),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ], 8, Vg),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-link",
                        "data-test": `mm-blocker-${i.id}`,
                        onClick: (k) => e.unref(Be)(e.unref(Oe)(i, c.value.tasks, { canArbitrate: !!c.value.can.close }).link)
                      }, [
                        e.createTextVNode(
                          e.toDisplayString(e.unref(Oe)(i, c.value.tasks, { canArbitrate: !!c.value.can.close }).action) + " ",
                          1
                          /* TEXT */
                        ),
                        o[17] || (o[17] = e.createElementVNode(
                          "i",
                          { class: "ri-arrow-right-s-line" },
                          null,
                          -1
                          /* CACHED */
                        ))
                      ], 8, hg)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])) : $.value.status === "active" ? (e.openBlock(), e.createElementBlock("p", _g, [
                o[18] || (o[18] = e.createElementVNode(
                  "i",
                  { class: "ri-checkbox-circle-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(P.$t("会议、任务都已收尾，没有处理中的异议，可以发起结项。")),
                  1
                  /* TEXT */
                )
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("section", Bg, [
                e.createElementVNode(
                  "h4",
                  null,
                  e.toDisplayString(P.$t("各部门任务进度")),
                  1
                  /* TEXT */
                ),
                c.value.deptProgress.length ? (e.openBlock(), e.createElementBlock("ul", wg, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(c.value.deptProgress, (i) => (e.openBlock(), e.createElementBlock("li", {
                      key: i.deptId
                    }, [
                      e.createElementVNode(
                        "span",
                        Dg,
                        e.toDisplayString(i.name),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("i", Cg, [
                        e.createElementVNode(
                          "b",
                          {
                            style: e.normalizeStyle({ width: `${e.unref(St)(i.done, i.total)}%` })
                          },
                          null,
                          4
                          /* STYLE */
                        )
                      ]),
                      e.createElementVNode(
                        "span",
                        Tg,
                        e.toDisplayString(i.done) + "/" + e.toDisplayString(i.total),
                        1
                        /* TEXT */
                      )
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])) : (e.openBlock(), e.createElementBlock(
                  "p",
                  Sg,
                  e.toDisplayString(P.$t("还没有任务")),
                  1
                  /* TEXT */
                ))
              ])
            ]),
            e.createElementVNode("div", Ig, [
              e.createElementVNode("section", Mg, [
                e.createElementVNode("h4", null, [
                  e.createTextVNode(
                    e.toDisplayString(P.$t("关键决策")) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(P.$t("来自会议纪要")),
                    1
                    /* TEXT */
                  )
                ]),
                c.value.decisions.length ? (e.openBlock(), e.createElementBlock("ol", jg, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(c.value.decisions, (i, k) => (e.openBlock(), e.createElementBlock("li", { key: k }, [
                      o[20] || (o[20] = e.createElementVNode(
                        "i",
                        {
                          class: "mm-tl__dot",
                          "aria-hidden": "true"
                        },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createElementVNode("div", null, [
                        e.createElementVNode(
                          "p",
                          null,
                          e.toDisplayString(i.text),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode("time", null, [
                          e.createTextVNode(
                            e.toDisplayString(e.unref(Vt)(i.at)),
                            1
                            /* TEXT */
                          ),
                          i.meetingTitle ? (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            { key: 0 },
                            [
                              o[19] || (o[19] = e.createTextVNode(
                                " · ",
                                -1
                                /* CACHED */
                              )),
                              i.meetingId ? (e.openBlock(), e.createElementBlock("button", {
                                key: 0,
                                type: "button",
                                class: "mm-linkish",
                                onClick: (M) => e.unref(Be)({ kind: "meeting", id: i.meetingId })
                              }, e.toDisplayString(i.meetingTitle), 9, zg)) : (e.openBlock(), e.createElementBlock(
                                e.Fragment,
                                { key: 1 },
                                [
                                  e.createTextVNode(
                                    e.toDisplayString(i.meetingTitle),
                                    1
                                    /* TEXT */
                                  )
                                ],
                                64
                                /* STABLE_FRAGMENT */
                              ))
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : e.createCommentVNode("v-if", !0)
                        ])
                      ])
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])) : (e.openBlock(), e.createElementBlock(
                  "p",
                  Ag,
                  e.toDisplayString(P.$t("还没有定稿的决议")),
                  1
                  /* TEXT */
                ))
              ]),
              e.createElementVNode("section", Lg, [
                e.createElementVNode("h4", null, [
                  e.createTextVNode(
                    e.toDisplayString(P.$t("成员")) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(c.value.members.length),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("div", Fg, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(c.value.members, (i) => (e.openBlock(), e.createElementBlock("i", {
                      key: i.id,
                      style: e.normalizeStyle({ background: e.unref(fe)(i.name).color }),
                      title: i.name,
                      "aria-label": i.name
                    }, e.toDisplayString(e.unref(fe)(i.name).text), 13, Pg))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])
            ])
          ])) : N.value === "meetings" ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 3 },
            [
              e.createCommentVNode(" 会议 "),
              e.createElementVNode("div", Ug, [
                e.createElementVNode("div", Og, [
                  e.createElementVNode(
                    "p",
                    Rg,
                    e.toDisplayString($.value.status === "active" ? P.$t("项目进行中才能新建会议。") : P.$t("项目已结项，不能再新建会议。")),
                    1
                    /* TEXT */
                  ),
                  o[22] || (o[22] = e.createElementVNode(
                    "span",
                    { class: "grow" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  c.value.can.createMeeting ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn primary sm",
                    "data-test": "mm-project-new-meeting",
                    onClick: o[4] || (o[4] = (i) => g.value = !0)
                  }, [
                    o[21] || (o[21] = e.createElementVNode(
                      "i",
                      { class: "ri-add-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(P.$t("新建会议")),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0)
                ]),
                c.value.meetings.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                  "p",
                  qg,
                  e.toDisplayString(P.$t("这个项目还没有会议")),
                  1
                  /* TEXT */
                )),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(c.value.meetings, (i) => (e.openBlock(), e.createElementBlock("button", {
                    key: i.id,
                    type: "button",
                    class: "mm-mrow",
                    "data-test": `mm-pd-meeting-${i.id}`,
                    onClick: (k) => e.unref(Be)({ kind: "meeting", id: i.id })
                  }, [
                    e.createElementVNode("span", Hg, [
                      e.createElementVNode(
                        "strong",
                        null,
                        e.toDisplayString(i.title),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("small", null, [
                        e.createTextVNode(
                          e.toDisplayString(e.unref(Le)(i.time)),
                          1
                          /* TEXT */
                        ),
                        i.confirmText ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(i.confirmText),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])
                    ]),
                    i.needsMe ? (e.openBlock(), e.createElementBlock(
                      "span",
                      Wg,
                      e.toDisplayString(P.$t("待你处理")),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", I(i.status)])
                      },
                      e.toDisplayString(e.unref(lt)[i.status] || i.status),
                      3
                      /* TEXT, CLASS */
                    ),
                    o[23] || (o[23] = e.createElementVNode(
                      "i",
                      {
                        class: "ri-arrow-right-s-line",
                        "aria-hidden": "true"
                      },
                      null,
                      -1
                      /* CACHED */
                    ))
                  ], 8, Kg))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ],
            2112
            /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
          )) : N.value === "tasks" ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 4 },
            [
              e.createCommentVNode(" 任务 "),
              e.createElementVNode("div", Gg, [
                e.createVNode(al, {
                  tasks: c.value.tasks,
                  "group-by": "status",
                  "empty-text": P.$t("这个项目还没有任务"),
                  onSelect: o[5] || (o[5] = (i) => e.unref(Be)({ kind: "task", id: i.id }))
                }, null, 8, ["tasks", "empty-text"])
              ])
            ],
            2112
            /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
          )) : N.value === "reports" ? (e.openBlock(), e.createBlock(rk, {
            key: 5,
            project: $.value,
            "focus-report-id": f.value,
            "can-generate": c.value.can.generateReport ?? $.value.status !== "archived",
            onChanged: S
          }, null, 8, ["project", "focus-report-id", "can-generate"])) : (e.openBlock(), e.createBlock(Sk, {
            key: 6,
            project: $.value,
            can: c.value.can,
            members: c.value.members,
            generating: !!c.value.summaryGenerating,
            "is-owner": D.value,
            onChanged: S
          }, null, 8, ["project", "can", "members", "generating", "is-owner"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      c.value && $.value ? (e.openBlock(), e.createBlock(Gk, {
        key: 3,
        open: B.value,
        "project-id": $.value.id,
        "owner-id": $.value.ownerId,
        "member-ids": $.value.memberIds,
        members: c.value.members,
        onClose: o[6] || (o[6] = (i) => B.value = !1),
        onSaved: q
      }, null, 8, ["open", "project-id", "owner-id", "member-ids", "members"])) : e.createCommentVNode("v-if", !0),
      c.value && $.value && g.value ? (e.openBlock(), e.createBlock(nl, {
        key: 4,
        "project-id": $.value.id,
        onClose: o[7] || (o[7] = (i) => g.value = !1),
        onCreated: H
      }, null, 8, ["project-id"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Jg = /* @__PURE__ */ de(Yg, [["__scopeId", "data-v-1cad72dc"]]), Qg = {
  class: "mm-pcd",
  "data-test": "mm-project-create"
}, Zg = { class: "ss-field" }, Xg = ["placeholder"], xg = { class: "ss-field" }, ey = ["placeholder"], ty = { class: "mm-pcd__cols" }, ly = { class: "mm-pcd__f" }, ny = { class: "mm-pcd__f" }, ay = { class: "ss-muted" }, oy = {
  key: 0,
  class: "ss-note danger"
}, sy = ["disabled"], ry = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectCreateDialog",
  props: {
    open: { type: Boolean }
  },
  emits: ["close", "created"],
  setup(n, { emit: p }) {
    const l = n, m = p, E = e.ref([]), r = e.ref([]), c = e.ref(!1), a = e.ref(""), d = e.reactive({ name: "", desc: "", ownerId: "", memberIds: [] }), y = e.computed(() => [.../* @__PURE__ */ new Set([...d.ownerId ? [d.ownerId] : [], ...d.memberIds])]);
    e.watch(() => l.open, async (f) => {
      if (!f) return;
      const u = pe.value?.me.person?.id || "";
      Object.assign(d, { name: "", desc: "", ownerId: u, memberIds: u ? [u] : [] }), a.value = "";
      try {
        const b = await ee("people.list");
        E.value = b?.people ?? [], r.value = b?.depts ?? [];
      } catch (b) {
        a.value = ae.errorMessage(b);
      }
    }, { immediate: !0 }), e.watch(() => d.ownerId, (f) => {
      f && !d.memberIds.includes(f) && (d.memberIds = [f, ...d.memberIds]);
    });
    async function N() {
      c.value = !0, a.value = "";
      try {
        const f = await ee("project.create", { name: d.name.trim(), desc: d.desc.trim(), ownerId: d.ownerId, memberIds: y.value });
        m("created", f);
      } catch (f) {
        a.value = ae.errorMessage(f);
      } finally {
        c.value = !1;
      }
    }
    return (f, u) => (e.openBlock(), e.createBlock(kt, {
      open: n.open,
      title: f.$t("新建项目"),
      icon: "ri-folder-add-line",
      size: "lg",
      onClose: u[5] || (u[5] = (b) => m("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: u[4] || (u[4] = (b) => m("close"))
          },
          e.toDisplayString(f.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: c.value || !d.name.trim() || !d.ownerId,
          "data-test": "mm-pc-submit",
          onClick: N
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(c.value ? "ri-loader-4-line spin" : "ri-check-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(f.$t("创建项目")),
            1
            /* TEXT */
          )
        ], 8, sy)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", Qg, [
          e.createElementVNode("label", Zg, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(f.$t("项目名称")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": u[0] || (u[0] = (b) => d.name = b),
              type: "text",
              maxlength: "60",
              placeholder: f.$t("如：A2 量产导入项目"),
              "data-test": "mm-pc-name"
            }, null, 8, Xg), [
              [e.vModelText, d.name]
            ])
          ]),
          e.createElementVNode("label", xg, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(f.$t("项目说明")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("textarea", {
              "onUpdate:modelValue": u[1] || (u[1] = (b) => d.desc = b),
              rows: "3",
              placeholder: f.$t("项目目标、范围、关键节点"),
              "data-test": "mm-pc-desc"
            }, null, 8, ey), [
              [e.vModelText, d.desc]
            ])
          ]),
          e.createElementVNode("div", ty, [
            e.createElementVNode("div", ly, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(f.$t("项目负责人")),
                1
                /* TEXT */
              ),
              e.createVNode(qe, {
                modelValue: d.ownerId,
                "onUpdate:modelValue": u[2] || (u[2] = (b) => d.ownerId = b),
                people: E.value,
                depts: r.value,
                multiple: !1,
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("div", ny, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(f.$t("项目成员（{n} 人）", { n: y.value.length })),
                1
                /* TEXT */
              ),
              e.createVNode(qe, {
                modelValue: d.memberIds,
                "onUpdate:modelValue": u[3] || (u[3] = (b) => d.memberIds = b),
                people: E.value,
                depts: r.value,
                locked: d.ownerId ? [d.ownerId] : [],
                "locked-hint": f.$t("负责人"),
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"])
            ])
          ]),
          e.createElementVNode(
            "p",
            ay,
            e.toDisplayString(f.$t("项目负责人自动成为成员；之后会议的主持人、参会人、任务负责人和接收任务的部门负责人也会自动加入。")),
            1
            /* TEXT */
          ),
          a.value ? (e.openBlock(), e.createElementBlock("p", oy, [
            u[6] || (u[6] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(a.value),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      _: 1
      /* STABLE */
    }, 8, ["open", "title"]));
  }
}), iy = /* @__PURE__ */ de(ry, [["__scopeId", "data-v-ed67c1d7"]]), cy = {
  class: "mm-projects",
  "data-test": "mm-projects-tab"
}, dy = { class: "mm-pagehead" }, my = {
  key: 0,
  class: "ss-note danger"
}, uy = { class: "mm-projects__grid" }, py = { class: "mm-plist" }, vy = { class: "mm-search" }, ky = ["placeholder", "aria-label"], gy = ["aria-label"], yy = ["aria-selected", "data-test", "onClick"], fy = {
  key: 0,
  class: "mm-plist__empty"
}, Ey = {
  key: 1,
  class: "mm-plist__empty"
}, Ny = ["data-test", "onClick"], $y = { class: "mm-pcard__top" }, Vy = {
  key: 0,
  class: "mm-pcard__over"
}, by = { class: "mm-pcard__bot" }, hy = { class: "mm-bar" }, _y = { class: "owner" }, By = { class: "mm-plist__foot" }, Sy = { class: "mm-projects__detail" }, wy = {
  key: 1,
  class: "mm-projects__none"
}, Dy = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectsTab",
  emits: ["role"],
  setup(n, { expose: p, emit: l }) {
    const m = ["active", "closing", "archived"], E = {
      active: t.t("没有进行中的项目"),
      closing: t.t("没有结项中的项目"),
      archived: t.t("没有已归档的项目")
    }, r = Ve.useNotificationStore(), c = e.ref([]), a = e.ref("active"), d = e.ref(""), y = e.ref(""), N = e.ref(0), f = e.ref(null), u = e.ref(!1), b = e.ref(!1), B = e.ref(""), g = l;
    function v(i) {
      dt.value = i, g("role", i);
    }
    e.watch(y, (i) => {
      i || v("");
    });
    const $ = e.computed(() => Object.fromEntries(m.map((i) => [i, c.value.filter((k) => k.status === i).length]))), T = e.computed(() => {
      const i = d.value.trim().toLowerCase();
      return c.value.filter((k) => k.status === a.value && (!i || `${k.name} ${k.ownerName}`.toLowerCase().includes(i)));
    }), O = (i) => typeof i.rate == "number" && Number.isFinite(i.rate) ? ze(i.rate) : St(i.done, i.total);
    async function D() {
      b.value = !0;
      try {
        const i = await ee("project.list", {});
        c.value = Array.isArray(i) ? i : [], B.value = "", I();
      } catch (i) {
        B.value = ae.errorMessage(i);
      } finally {
        b.value = !1;
      }
    }
    let A = !0;
    function I() {
      const i = c.value.find((k) => k.id === y.value);
      if (i) {
        i.status !== a.value && (a.value = i.status);
        return;
      }
      if (!(y.value && f.value)) {
        if (A && !$.value[a.value]) {
          const k = m.find((M) => $.value[M] > 0);
          k && (a.value = k);
        }
        A = !1, y.value = T.value[0]?.id ?? "";
      }
    }
    e.watch(a, () => {
      T.value.some((i) => i.id === y.value) || (y.value = T.value[0]?.id ?? "");
    });
    function Y(i) {
      y.value = i, f.value = null;
    }
    async function C(i) {
      if (c.value.some((k) => k.id === i)) return i;
      for (const k of c.value)
        try {
          const M = await ee("project.get", { id: k.id });
          if (M?.project?.weeklyReports?.some((h) => h.id === i) || M?.project?.summary?.id === i) return k.id;
        } catch {
        }
      return "";
    }
    async function F() {
      const i = Ie.value;
      if (i.tab !== "projects") return;
      const k = pc(i.link);
      if (!k) return;
      let M = k.projectId || "", h = k.reportId;
      if (i.link?.kind === "report" && !i.link.anchor && (M = await C(i.link.id), M === i.link.id && (h = void 0)), !M) {
        r.warn(t.t("没找到要打开的项目或报告"));
        return;
      }
      const K = c.value.find((te) => te.id === M);
      K && (a.value = K.status), d.value = "", y.value = M, f.value = { tab: k.tab, reportId: h, seq: i.seq };
    }
    e.watch(() => Ie.value.seq, () => {
      F();
    });
    async function V(i) {
      u.value = !1, r.success(t.t("项目已创建")), a.value = "active", d.value = "", await D(), i?.id && Y(i.id);
    }
    let S = null, q = null, H = 0;
    function ne() {
      S && clearTimeout(S), S = setTimeout(() => {
        S = null, H = Date.now(), D(), N.value += 1;
      }, 250);
    }
    function P() {
      S || Date.now() - H < 800 || ne();
    }
    p({ refresh: P });
    let o = !1;
    return e.onMounted(async () => {
      H = Date.now(), await D(), !o && (await F(), !o && (q = Pe((i) => {
        i.type !== "changed" || !["all", "project", "task", "meeting", "org"].includes(i.scope) || ne();
      })));
    }), e.onBeforeUnmount(() => {
      o = !0, q?.(), q = null, S && clearTimeout(S), dt.value = "";
    }), (i, k) => (e.openBlock(), e.createElementBlock("div", cy, [
      e.createElementVNode("header", dy, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(i.$t("项目")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(i.$t("汇总查看项目下的会议、任务和报告")),
          1
          /* TEXT */
        ),
        k[5] || (k[5] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.unref(pe)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: "ss-btn",
          "data-test": "mm-project-new",
          onClick: k[0] || (k[0] = (M) => u.value = !0)
        }, [
          k[4] || (k[4] = e.createElementVNode(
            "i",
            { class: "ri-add-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(i.$t("新建项目")),
            1
            /* TEXT */
          )
        ])) : e.createCommentVNode("v-if", !0)
      ]),
      B.value ? (e.openBlock(), e.createElementBlock("p", my, [
        k[6] || (k[6] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(B.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", uy, [
        e.createElementVNode("aside", py, [
          e.createElementVNode("label", vy, [
            k[7] || (k[7] = e.createElementVNode(
              "i",
              {
                class: "ri-search-line",
                "aria-hidden": "true"
              },
              null,
              -1
              /* CACHED */
            )),
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": k[1] || (k[1] = (M) => d.value = M),
              type: "search",
              placeholder: i.$t("搜索项目"),
              "aria-label": i.$t("搜索项目"),
              "data-test": "mm-projects-search"
            }, null, 8, ky), [
              [e.vModelText, d.value]
            ])
          ]),
          e.createElementVNode("div", {
            class: "mm-plist__filters",
            role: "tablist",
            "aria-label": i.$t("项目状态")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(m, (M) => e.createElementVNode("button", {
                key: M,
                type: "button",
                role: "tab",
                "aria-selected": a.value === M,
                class: e.normalizeClass({ on: a.value === M }),
                "data-test": `mm-projects-filter-${M}`,
                onClick: (h) => a.value = M
              }, [
                e.createTextVNode(
                  e.toDisplayString(e.unref(nt)[M]) + " ",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString($.value[M]),
                  1
                  /* TEXT */
                )
              ], 10, yy)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, gy),
          b.value && !c.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            fy,
            e.toDisplayString(i.$t("加载中…")),
            1
            /* TEXT */
          )) : T.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            Ey,
            e.toDisplayString(d.value ? i.$t("没有匹配的项目") : E[a.value]),
            1
            /* TEXT */
          )),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(T.value, (M) => (e.openBlock(), e.createElementBlock("button", {
              key: M.id,
              type: "button",
              class: e.normalizeClass(["mm-pcard", { on: M.id === y.value }]),
              "data-test": `mm-project-card-${M.id}`,
              onClick: (h) => Y(M.id)
            }, [
              e.createElementVNode("span", $y, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(M.name),
                  1
                  /* TEXT */
                ),
                M.overdue > 0 ? (e.openBlock(), e.createElementBlock(
                  "span",
                  Vy,
                  e.toDisplayString(i.$t("逾期 {n}", { n: M.overdue })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("span", by, [
                e.createElementVNode("i", hy, [
                  e.createElementVNode(
                    "b",
                    {
                      style: e.normalizeStyle({ width: `${O(M)}%` })
                    },
                    null,
                    4
                    /* STYLE */
                  )
                ]),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(O(M)) + "%",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  _y,
                  e.toDisplayString(M.ownerName),
                  1
                  /* TEXT */
                )
              ])
            ], 10, Ny))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode(
            "p",
            By,
            e.toDisplayString(i.$t("只显示你参与的项目")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", Sy, [
          y.value ? (e.openBlock(), e.createBlock(Jg, {
            key: 0,
            "project-id": y.value,
            "refresh-seq": N.value,
            focus: f.value,
            onChanged: D,
            onRole: v
          }, null, 8, ["project-id", "refresh-seq", "focus"])) : (e.openBlock(), e.createElementBlock("div", wy, [
            k[9] || (k[9] = e.createElementVNode(
              "i",
              {
                class: "ri-folder-open-line",
                "aria-hidden": "true"
              },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(c.value.length ? i.$t("选择左侧的一个项目查看详情") : i.$t("还没有你参与的项目")),
              1
              /* TEXT */
            ),
            !c.value.length && e.unref(pe)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              onClick: k[2] || (k[2] = (M) => u.value = !0)
            }, [
              k[8] || (k[8] = e.createElementVNode(
                "i",
                { class: "ri-add-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(i.$t("新建项目")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]))
        ])
      ]),
      e.createVNode(iy, {
        open: u.value,
        onClose: k[3] || (k[3] = (M) => u.value = !1),
        onCreated: V
      }, null, 8, ["open"])
    ]));
  }
}), Cy = /* @__PURE__ */ de(Dy, [["__scopeId", "data-v-0f0a7b72"]]), Ty = {
  class: "mm-rec",
  "data-test": "mm-rec"
}, Iy = { class: "mm-rec__tip" }, My = {
  class: "mm-rec__script",
  "data-test": "mm-rec-script"
}, Ay = { class: "mm-rec__bar" }, jy = ["disabled"], zy = {
  key: 0,
  class: "mm-rec__dot"
}, Ly = { class: "mm-rec__meter" }, Fy = {
  key: 0,
  class: "ss-note warn"
}, Py = ["src"], Uy = {
  key: 2,
  class: "ss-note danger",
  "data-test": "mm-rec-error"
}, Ht = 10, Oy = 15, Ry = /* @__PURE__ */ e.defineComponent({
  __name: "VoiceRecorder",
  props: {
    script: {},
    disabled: { type: Boolean }
  },
  emits: ["recorded", "reset"],
  setup(n, { emit: p }) {
    const l = p, m = e.ref("idle"), E = e.ref(0), r = e.ref(0), c = e.ref(""), a = e.ref("");
    let d = null, y = null, N = [], f = null, u = 0, b = null, B = 0;
    function g() {
      f && (clearInterval(f), f = null), u && (cancelAnimationFrame(u), u = 0);
      try {
        d?.getTracks().forEach((D) => D.stop());
      } catch {
      }
      d = null;
      try {
        b?.close();
      } catch {
      }
      b = null, r.value = 0;
    }
    function v() {
      for (const D of ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"])
        try {
          if (typeof MediaRecorder < "u" && MediaRecorder.isTypeSupported(D)) return D;
        } catch {
        }
      return "";
    }
    async function $() {
      c.value = "", a.value && (URL.revokeObjectURL(a.value), a.value = ""), l("reset");
      try {
        d = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !0, noiseSuppression: !1, autoGainControl: !0 } });
      } catch (A) {
        c.value = A?.name === "NotAllowedError" ? t.t("没有麦克风权限：请在系统设置 → 隐私与安全性 → 麦克风里允许本应用，或改用「导入录音文件」") : t.t("打不开麦克风：{p0}", { p0: A?.message || "-" }), g();
        return;
      }
      const D = v();
      try {
        y = D ? new MediaRecorder(d, { mimeType: D }) : new MediaRecorder(d);
      } catch (A) {
        c.value = t.t("这台电脑不支持录音：{p0}", { p0: A?.message || "-" }), g();
        return;
      }
      N = [], y.ondataavailable = (A) => {
        A.data && A.data.size && N.push(A.data);
      }, y.onstop = () => void O(y?.mimeType || D);
      try {
        b = new AudioContext();
        const A = b.createAnalyser();
        A.fftSize = 1024, b.createMediaStreamSource(d).connect(A);
        const I = new Uint8Array(A.fftSize), Y = () => {
          A.getByteTimeDomainData(I);
          let C = 0;
          for (const F of I) C = Math.max(C, Math.abs(F - 128));
          r.value = Math.min(100, Math.round(C / 128 * 140)), u = requestAnimationFrame(Y);
        };
        Y();
      } catch {
      }
      B = Date.now(), E.value = 0, m.value = "recording", y.start(250), f = setInterval(() => {
        E.value = Math.floor((Date.now() - B) / 1e3), E.value >= Oy && T();
      }, 200);
    }
    function T() {
      y && y.state !== "inactive" && y.stop(), f && (clearInterval(f), f = null);
    }
    async function O(D) {
      const A = Math.round((Date.now() - B) / 100) / 10;
      g(), m.value = "done", E.value = Math.round(A);
      const I = new Blob(N, { type: D || "audio/webm" });
      if (!I.size) {
        c.value = t.t("没有录到声音，请重录");
        return;
      }
      a.value = URL.createObjectURL(I);
      const Y = new Uint8Array(await I.arrayBuffer());
      let C = "";
      for (let V = 0; V < Y.length; V += 32768) C += String.fromCharCode(...Y.subarray(V, V + 32768));
      const F = /ogg/.test(D) ? "ogg" : /mp4/.test(D) ? "m4a" : "webm";
      l("recorded", { data: btoa(C), ext: F, seconds: A });
    }
    return e.onBeforeUnmount(() => {
      try {
        y && y.state !== "inactive" && y.stop();
      } catch {
      }
      g(), a.value && URL.revokeObjectURL(a.value);
    }), (D, A) => (e.openBlock(), e.createElementBlock("div", Ty, [
      e.createElementVNode(
        "p",
        Iy,
        e.toDisplayString(D.$t("请在安静的地方，用平时开会说话的音量和语速，朗读下面这段话：")),
        1
        /* TEXT */
      ),
      e.createElementVNode(
        "blockquote",
        My,
        e.toDisplayString(n.script),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", Ay, [
        m.value !== "recording" ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: e.normalizeClass(["ss-btn", m.value === "idle" ? "primary" : ""]),
          disabled: n.disabled,
          "data-test": "mm-rec-start",
          onClick: $
        }, [
          A[0] || (A[0] = e.createElementVNode(
            "i",
            { class: "ri-mic-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(m.value === "idle" ? D.$t("开始录音") : D.$t("重录")),
            1
            /* TEXT */
          )
        ], 10, jy)) : (e.openBlock(), e.createElementBlock("button", {
          key: 1,
          type: "button",
          class: "ss-btn danger",
          "data-test": "mm-rec-stop",
          onClick: T
        }, [
          A[1] || (A[1] = e.createElementVNode(
            "i",
            { class: "ri-stop-circle-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(D.$t("停止录音")),
            1
            /* TEXT */
          )
        ])),
        e.createElementVNode(
          "span",
          {
            class: e.normalizeClass(["mm-rec__time", { live: m.value === "recording", short: E.value > 0 && E.value < Ht && m.value !== "recording" }])
          },
          [
            m.value === "recording" ? (e.openBlock(), e.createElementBlock("i", zy)) : e.createCommentVNode("v-if", !0),
            e.createTextVNode(
              e.toDisplayString(D.$t("{s} 秒", { s: E.value })),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        ),
        e.createElementVNode("i", Ly, [
          e.createElementVNode(
            "b",
            {
              style: e.normalizeStyle({ width: `${r.value}%` })
            },
            null,
            4
            /* STYLE */
          )
        ])
      ]),
      m.value === "done" && E.value < Ht ? (e.openBlock(), e.createElementBlock("p", Fy, [
        A[2] || (A[2] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(D.$t("录音不足 10 秒，建议重录")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      a.value ? (e.openBlock(), e.createElementBlock("audio", {
        key: 1,
        src: a.value,
        controls: "",
        class: "mm-rec__audio",
        "data-test": "mm-rec-preview"
      }, null, 8, Py)) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", Uy, [
        A[3] || (A[3] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(c.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), rl = /* @__PURE__ */ de(Ry, [["__scopeId", "data-v-f9d93abd"]]), qy = {
  class: "mm-sv",
  "data-test": "mm-voiceprint"
}, Ky = { class: "mm-sp__head" }, Hy = { class: "ss-actions" }, Wy = ["disabled"], Gy = ["disabled", "title"], Yy = {
  key: 0,
  class: "ss-note warn"
}, Jy = { class: "ss-muted mm-sv__tip" }, Qy = {
  key: 2,
  class: "ss-note danger"
}, Zy = {
  key: 3,
  class: "mm-sv__picked",
  "data-test": "mm-vp-picked"
}, Xy = {
  class: "mm-sv__cov",
  "data-test": "mm-vp-coverage"
}, xy = { class: "mm-sv__num" }, ef = { class: "mm-sv__bar" }, tf = { class: "mm-bar" }, lf = { class: "mm-sv__tools" }, nf = {
  class: "mm-subtabs",
  role: "tablist"
}, af = ["aria-selected", "data-test", "onClick"], of = { class: "mm-search" }, sf = ["placeholder", "aria-label"], rf = { class: "ss-table-wrap" }, cf = { class: "ss-table mm-sv__table" }, df = { class: "mm-sv__ck" }, mf = ["checked", "disabled", "aria-label", "title"], uf = { class: "num" }, pf = { key: 0 }, vf = {
  colspan: "7",
  class: "mm-sv__empty"
}, kf = ["data-test"], gf = { class: "mm-sv__ck" }, yf = ["checked", "disabled", "aria-label", "title", "data-test", "onChange"], ff = ["data-test"], Ef = { class: "mm-sv__st" }, Nf = ["title"], $f = ["title", "data-test"], Vf = ["title", "data-test"], bf = { class: "mono" }, hf = ["data-test"], _f = { class: "mono" }, Bf = { class: "num" }, Sf = ["disabled", "data-test", "onClick"], wf = ["disabled", "onClick"], Df = ["disabled", "data-test", "onClick"], Cf = ["disabled", "data-test", "title", "onClick"], Tf = ["disabled", "data-test", "onClick"], If = ["disabled", "data-test", "onClick"], Mf = ["disabled", "data-test", "onClick"], Af = ["disabled", "data-test", "onClick"], jf = ["disabled", "data-test", "onClick"], zf = ["onClick"], Lf = { class: "mm-sv__foot" }, Ff = ["aria-label"], Pf = ["disabled", "aria-label"], Uf = ["aria-current", "onClick"], Of = ["disabled", "aria-label"], Rf = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-import-dialog"
}, qf = { class: "mm-sv__f" }, Kf = { class: "mm-sv__f" }, Hf = {
  key: 0,
  class: "ss-muted"
}, Wf = { class: "mm-sv__consent" }, Gf = {
  key: 0,
  class: "ss-note danger"
}, Yf = ["disabled"], Jf = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-record-dialog"
}, Qf = { class: "mm-sv__f" }, Zf = {
  key: 0,
  class: "mm-sv__pick",
  "data-test": "mm-vp-rec-pick-hint"
}, Xf = { class: "mm-sv__consent" }, xf = ["disabled"], e1 = { key: 0 }, t1 = { key: 1 }, l1 = {
  key: 1,
  class: "ss-note danger"
}, n1 = ["disabled"], a1 = 8, o1 = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsVoiceprint",
  props: {
    people: {},
    depts: {},
    refreshSeq: { default: 0 }
  },
  setup(n) {
    const p = [
      { key: "all", title: t.t("全部人员") },
      { key: "missing", title: t.t("未采集") },
      { key: "collected", title: t.t("已采集") }
    ], l = n, m = Me.useDialog(), E = Ve.useNotificationStore(), r = e.ref([]), c = e.ref(!1), a = e.ref(!1), d = e.ref(""), y = e.ref({}), N = e.ref(null), f = e.ref("all"), u = e.ref(""), b = e.ref(1), B = e.ref(!1), g = e.reactive({ personId: "", path: "", consent: !1 }), v = e.ref(""), $ = e.ref(null), T = e.ref(!1), O = e.reactive({ personId: "", consent: !1, recorded: null }), D = e.ref(""), A = e.computed(() => !!pe.value?.pushChannel || !!pe.value?.wecomConnected), I = e.computed(() => pe.value?.me.person?.id || ""), Y = e.computed(() => !!pe.value?.me.isAdmin);
    function C(U) {
      const G = U.collectedBy && U.collectedBy !== U.person.id ? t.t("{name} 代为采集", { name: U.collectedByName || U.collectedBy }) : t.t("本人采集");
      return t.t("{who}授权 · {by}", { who: U.consentBy && U.consentBy !== U.person.id ? U.consentByName || U.consentBy : t.t("本人"), by: G });
    }
    function F(U) {
      const G = U.quality;
      return G ? t.t("有效语音 {s} 秒 · 信噪比 {snr} dB · 音量 {lv} dB", { s: G.speechSec, snr: G.snrDb, lv: G.levelDb }) : "";
    }
    function V(U) {
      return (U.samples || []).map((G) => t.t("{title}（{s} 秒）", { title: G.meetingTitle || G.meetingId, s: G.seconds })).join(`
`);
    }
    const S = e.computed(() => pe.value?.pushChannel === "webhook"), q = e.computed(() => r.value.filter((U) => U.status === "collected").length), H = e.computed(() => St(q.value, r.value.length)), ne = (U) => U === "all" ? r.value.length : r.value.filter((G) => G.status === U).length, P = e.computed(() => r.value.filter((U) => f.value === "all" || U.status === f.value).filter((U) => wt(U.person, U.deptName, u.value)).sort((U, G) => U.status === G.status ? (G.enrolledAt || 0) - (U.enrolledAt || 0) : U.status === "missing" ? -1 : 1)), o = e.computed(() => tl(P.value, b.value, a1)), i = e.ref(/* @__PURE__ */ new Set()), k = e.ref(null), M = e.computed(() => i.value.size > 0), h = e.computed(() => P.value.filter((U) => !U.left).map((U) => U.person.id)), K = e.computed(() => ll(i.value, h.value));
    e.watch([K, k], ([U, G]) => {
      G && (G.indeterminate = U === "some");
    }, { immediate: !0 });
    const te = e.computed(() => Kt(r.value, i.value)), R = e.computed(() => r.value.filter((U) => !U.left && U.status === "missing").length), oe = e.computed(() => M.value ? t.t("复制所选 {n} 人的链接", { n: te.value.rows.length }) : R.value ? t.t("复制采集链接（未采集 {n} 人）", { n: R.value }) : t.t("复制采集链接")), x = e.computed(() => M.value ? S.value ? t.t("发到企微群（所选 {n} 人）", { n: te.value.rows.length }) : t.t("推送给所选 {n} 人", { n: te.value.rows.length }) : S.value ? t.t("发送到企微群（未采集 {n} 人）", { n: R.value }) : t.t("推送到企微（未采集 {n} 人）", { n: R.value }));
    function ie(U) {
      if (U.left) return;
      const G = new Set(i.value);
      G.has(U.person.id) ? G.delete(U.person.id) : G.add(U.person.id), i.value = G;
    }
    function ye() {
      i.value = vc(i.value, h.value);
    }
    function ve() {
      i.value = /* @__PURE__ */ new Set();
    }
    async function W() {
      c.value = !0;
      try {
        const U = await ee("voiceprint.list");
        if (r.value = Array.isArray(U) ? U : [], i.value.size) {
          const G = new Set(r.value.filter((ke) => !ke.left).map((ke) => ke.person.id)), Q = new Set([...i.value].filter((ke) => G.has(ke)));
          Q.size !== i.value.size && (i.value = Q);
        }
        d.value = "";
      } catch (U) {
        d.value = ae.errorMessage(U);
      } finally {
        c.value = !1;
      }
    }
    e.watch(() => l.refreshSeq, () => {
      W();
    }, { immediate: !0 }), e.watch(() => O.personId, () => {
      O.consent = !1;
    });
    const L = (U) => r.value.find((G) => G.person.id === U)?.person.name || l.people.find((G) => G.id === U)?.name || U, s = e.computed(() => {
      const U = r.value.find((ke) => ke.person.id === O.personId), G = U?.person || l.people.find((ke) => ke.id === O.personId), Q = U?.deptName || l.depts.find((ke) => ke.id === G?.deptId)?.name || "";
      return t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
        dept: Q,
        name: G?.name || ""
      });
    });
    async function _() {
      const U = await ee("voiceprint.link"), G = {};
      if (U && typeof U == "object" && Array.isArray(U.links))
        for (const be of U.links) be?.personId && be.url && (G[be.personId] = be.url);
      const Q = pe.value?.me.person?.id, ke = pt(U);
      if (Q && ke && !G[Q] && (G[Q] = ke), !Object.keys(G).length) throw new Error(t.t("没拿到采集链接，请先在「手机端」开启手机页服务"));
      return y.value = G, G;
    }
    async function w() {
      a.value = !0, d.value = "";
      try {
        const U = await _(), G = Kt(r.value, i.value, { fallbackAll: !0 }), Q = G.rows.filter((be) => U[be.person.id]);
        if (!Q.length) throw new Error(t.t("没拿到所选员工的采集链接"));
        const ke = Q.map((be) => `${be.person.name}${be.deptName ? ` · ${be.deptName}` : ""}${t.t("：")}${U[be.person.id]}`).join(`
`);
        await vt(ke) ? E.success(G.mode === "picked" ? t.t("已复制所选 {n} 人的采集链接（每人一条，请分别发给本人）", { n: Q.length }) : G.mode === "missing" ? t.t("已复制 {n} 位未采集员工的采集链接（每人一条，请分别发给本人）", { n: Q.length }) : t.t("已复制 {n} 人的采集链接", { n: Q.length })) : d.value = t.t("复制失败，请重试");
      } catch (U) {
        d.value = ae.errorMessage(U);
      } finally {
        a.value = !1;
      }
    }
    async function se(U) {
      a.value = !0, d.value = "";
      try {
        const Q = (y.value[U.person.id] ? y.value : await _())[U.person.id];
        if (!Q) throw new Error(t.t("没拿到 {name} 的采集链接", { name: U.person.name }));
        await vt(Q) && E.success(t.t("已复制 {name} 的采集链接", { name: U.person.name }));
      } catch (G) {
        d.value = ae.errorMessage(G);
      } finally {
        a.value = !1;
      }
    }
    async function Ee() {
      const U = te.value, G = U.mode === "picked", Q = G && U.collected ? t.t("其中 {k} 人已采集过声纹，会收到重新采集邀请。", { k: U.collected }) : "";
      if (await m.confirm({
        title: S.value ? t.t("发送到企微群") : t.t("推送到企微"),
        message: G ? (S.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒所选的 {n} 人？", { n: U.rows.length }) : t.t("给所选的 {n} 人逐个推送声纹采集卡片？", { n: U.rows.length })) + Q : S.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒还没采集的人（已采集的不打扰）？") : t.t("给还没采集的人逐个推送声纹采集卡片（已采集的不打扰）？")
      })) {
        a.value = !0, d.value = "", N.value = null;
        try {
          const be = await ee(
            "voiceprint.send",
            G ? { personIds: U.rows.map((He) => He.person.id) } : void 0
          );
          N.value = { sent: Number(be?.sent) || 0, failed: Array.isArray(be?.failed) ? be.failed : [] }, be?.skipped ? E.success(t.t("所有人都已采集过声纹，不用再发")) : N.value.failed.length || E.success(be?.group ? t.t("采集邀请已发到企微群") : t.t("采集卡片已推送到企微"));
        } catch (be) {
          d.value = ae.errorMessage(be);
        } finally {
          a.value = !1;
        }
      }
    }
    async function me(U) {
      if (await m.confirm({
        title: t.t("删除声纹（撤回授权）"),
        message: t.t("删除 {name} 的声纹样本和授权记录？之后的会议里不再能自动识别 TA，需要重新授权采集。", { name: U.person.name }),
        danger: !0,
        confirmLabel: t.t("删除")
      })) {
        a.value = !0, d.value = "";
        try {
          await ee("voiceprint.delete", { personId: U.person.id }), E.success(t.t("已删除并撤回授权")), await W();
        } catch (Q) {
          d.value = ae.errorMessage(Q);
        } finally {
          a.value = !1;
        }
      }
    }
    async function Ne(U) {
      if (await m.confirm({
        title: t.t("删除补充样本"),
        message: t.t("删除 {name} 从会议里补充的 {n} 条声纹样本？注册时录的声纹不受影响。", { name: U.person.name, n: U.extraCount || 0 }),
        confirmLabel: t.t("删除"),
        danger: !0
      })) {
        a.value = !0, d.value = "";
        try {
          await ee("voiceprint.samples.clear", { personId: U.person.id }), E.success(t.t("已删除补充样本")), await W();
        } catch (Q) {
          d.value = ae.errorMessage(Q);
        } finally {
          a.value = !1;
        }
      }
    }
    async function ge(U) {
      const G = !U.autoLearn;
      if (!(!G && !await m.confirm({
        title: t.t("关闭会议补充"),
        message: t.t("关闭后不再从会议里补充样本，已补充的 {n} 条样本会一并删除；注册时录的声纹不受影响。", { n: U.extraCount || 0 }),
        confirmLabel: t.t("关闭并删除样本"),
        danger: !0
      }))) {
        a.value = !0, d.value = "";
        try {
          await ee("voiceprint.autoLearn.set", { enabled: G, ...U.person.id !== I.value ? { personId: U.person.id } : {} }), E.success(G ? t.t("已开启：之后确认会议发言时会自动补充声纹") : t.t("已关闭并删除会议补充样本")), await W();
        } catch (Q) {
          d.value = ae.errorMessage(Q);
        } finally {
          a.value = !1;
        }
      }
    }
    function ce(U) {
      Object.assign(g, { personId: U, path: "", consent: !1 }), v.value = "", $.value && ($.value.value = ""), B.value = !0;
    }
    function _e(U) {
      const G = U.target.files?.[0];
      g.path = fc(G), v.value = G && !g.path ? t.t("读不到这个文件的本机路径，请选择电脑上的录音文件") : "";
    }
    async function Se() {
      a.value = !0, v.value = "";
      try {
        await ee("voiceprint.enroll", { personId: g.personId, path: g.path, consent: !0 }), B.value = !1, E.success(t.t("声纹已采集")), await W();
      } catch (U) {
        v.value = ae.errorMessage(U);
      } finally {
        a.value = !1;
      }
    }
    function Fe(U) {
      Object.assign(O, { personId: U, consent: !1, recorded: null }), D.value = "", T.value = !0;
    }
    async function Ue() {
      if (!(!O.recorded || !O.personId)) {
        a.value = !0, D.value = "";
        try {
          const U = await ee("voiceprint.enrollData", {
            personId: O.personId,
            consent: !0,
            data: O.recorded.data,
            ext: O.recorded.ext
          });
          T.value = !1, E.success(U?.seconds ? t.t("声纹已采集（{s} 秒）", { s: U.seconds }) : t.t("声纹已采集")), await W();
        } catch (U) {
          D.value = ae.errorMessage(U);
        } finally {
          a.value = !1;
        }
      }
    }
    return (U, G) => (e.openBlock(), e.createElementBlock("div", qy, [
      e.createElementVNode("header", Ky, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(U.$t("声纹库")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(U.$t("员工在企微里打开采集链接，授权同意后录 10～15 秒，用于会议发言人识别（只在本场参会人中比对）")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", Hy, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value || M.value && !te.value.rows.length,
            "data-test": "mm-vp-copy",
            onClick: w
          }, [
            G[16] || (G[16] = e.createElementVNode(
              "i",
              { class: "ri-link" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(oe.value),
              1
              /* TEXT */
            )
          ], 8, Wy),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !A.value || M.value && !te.value.rows.length,
            title: A.value ? "" : U.$t("未连接企微"),
            "data-test": "mm-vp-send",
            onClick: Ee
          }, [
            G[17] || (G[17] = e.createElementVNode(
              "i",
              { class: "ri-send-plane-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(x.value),
              1
              /* TEXT */
            )
          ], 8, Gy)
        ])
      ]),
      A.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Yy, [
        G[18] || (G[18] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(U.$t("未连接企微：先在「消息推送」里配置企微自建应用或群机器人才能推送；也可以复制采集链接自己发。采集链接要先在「手机端」开启手机页服务。")),
          1
          /* TEXT */
        )
      ])),
      e.createElementVNode(
        "p",
        Jy,
        e.toDisplayString(U.$t("每人的采集链接都带本人令牌（等同免登），只能本人打开录自己的声纹；复制时按人一条一行。")),
        1
        /* TEXT */
      ),
      N.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 1,
          class: e.normalizeClass(["ss-note", N.value.failed.length ? "warn" : "ok"]),
          "data-test": "mm-vp-send-result"
        },
        [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(N.value.failed.length ? "ri-alert-line" : "ri-checkbox-circle-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            " " + e.toDisplayString(U.$t("已推送 {a} 人", { a: N.value.sent })),
            1
            /* TEXT */
          ),
          N.value.failed.length ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(U.$t("，{b} 人失败：{names}", { b: N.value.failed.length, names: N.value.failed.slice(0, 6).map((Q) => U.$t("{p0}（{p1}）", { p0: L(Q.personId), p1: Q.error })).join(U.$t("；")) })),
                1
                /* TEXT */
              )
            ],
            64
            /* STABLE_FRAGMENT */
          )) : e.createCommentVNode("v-if", !0)
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      d.value ? (e.openBlock(), e.createElementBlock("p", Qy, [
        G[19] || (G[19] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(d.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      M.value ? (e.openBlock(), e.createElementBlock("div", Zy, [
        G[20] || (G[20] = e.createElementVNode(
          "i",
          { class: "ri-checkbox-multiple-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("span", null, [
          e.createTextVNode(
            e.toDisplayString(U.$t("已选 {n} 人", { n: te.value.rows.length })),
            1
            /* TEXT */
          ),
          te.value.collected ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(U.$t("（其中 {k} 人已采集，会收到重新采集邀请）", { k: te.value.collected })),
                1
                /* TEXT */
              )
            ],
            64
            /* STABLE_FRAGMENT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        G[21] || (G[21] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-link",
            "data-test": "mm-vp-pick-clear",
            onClick: ve
          },
          e.toDisplayString(U.$t("清空选择")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", Xy, [
        e.createElementVNode("div", xy, [
          e.createElementVNode(
            "b",
            null,
            e.toDisplayString(q.value),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            "/ " + e.toDisplayString(U.$t("{n} 人", { n: r.value.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(U.$t("已采集")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", ef, [
          e.createElementVNode("i", tf, [
            e.createElementVNode(
              "b",
              {
                style: e.normalizeStyle({ width: `${H.value}%` })
              },
              null,
              4
              /* STYLE */
            )
          ]),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(U.$t("覆盖率 {p}% · 还有 {n} 人未采集", { p: H.value, n: r.value.length - q.value })),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", lf, [
        e.createElementVNode("nav", nf, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(p, (Q) => e.createElementVNode("button", {
              key: Q.key,
              type: "button",
              role: "tab",
              "aria-selected": f.value === Q.key,
              class: e.normalizeClass({ on: f.value === Q.key }),
              "data-test": `mm-vp-filter-${Q.key}`,
              onClick: (ke) => {
                f.value = Q.key, b.value = 1;
              }
            }, [
              e.createTextVNode(
                e.toDisplayString(Q.title) + " ",
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "em",
                null,
                e.toDisplayString(ne(Q.key)),
                1
                /* TEXT */
              )
            ], 10, af)),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        G[25] || (G[25] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", of, [
          G[22] || (G[22] = e.createElementVNode(
            "i",
            {
              class: "ri-search-line",
              "aria-hidden": "true"
            },
            null,
            -1
            /* CACHED */
          )),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": G[0] || (G[0] = (Q) => u.value = Q),
            type: "search",
            placeholder: U.$t("搜索员工"),
            "aria-label": U.$t("搜索员工"),
            onInput: G[1] || (G[1] = (Q) => b.value = 1)
          }, null, 40, sf), [
            [e.vModelText, u.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-record",
          onClick: G[2] || (G[2] = (Q) => Fe(""))
        }, [
          G[23] || (G[23] = e.createElementVNode(
            "i",
            { class: "ri-mic-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(U.$t("现场录音")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-import",
          onClick: G[3] || (G[3] = (Q) => ce(""))
        }, [
          G[24] || (G[24] = e.createElementVNode(
            "i",
            { class: "ri-upload-2-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(U.$t("导入录音代为采集")),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", rf, [
        e.createElementVNode("table", cf, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode("th", df, [
                e.createElementVNode("input", {
                  ref_key: "allEl",
                  ref: k,
                  type: "checkbox",
                  checked: K.value === "all",
                  disabled: !h.value.length,
                  "aria-label": U.$t("全选当前筛选结果"),
                  title: U.$t("全选当前筛选结果（共 {n} 人，跨分页）", { n: h.value.length }),
                  "data-test": "mm-vp-pick-all",
                  onChange: ye
                }, null, 40, mf)
              ]),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(U.$t("员工")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(U.$t("部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(U.$t("状态")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(U.$t("授权时间（个保法单独同意）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(U.$t("采集时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                uf,
                e.toDisplayString(U.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            o.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", pf, [
              e.createElementVNode(
                "td",
                vf,
                e.toDisplayString(c.value ? U.$t("加载中…") : U.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(o.value.rows, (Q) => (e.openBlock(), e.createElementBlock("tr", {
                key: Q.person.id,
                class: e.normalizeClass({ picked: i.value.has(Q.person.id) }),
                "data-test": `mm-vp-row-${Q.person.id}`
              }, [
                e.createElementVNode("td", gf, [
                  e.createElementVNode("input", {
                    type: "checkbox",
                    checked: i.value.has(Q.person.id),
                    disabled: !!Q.left,
                    "aria-label": U.$t("选择 {name}", { name: Q.person.name }),
                    title: Q.left ? U.$t("已离职，不能发送") : "",
                    "data-test": `mm-vp-pick-${Q.person.id}`,
                    onChange: (ke) => ie(Q)
                  }, null, 40, yf)
                ]),
                e.createElementVNode("td", null, [
                  e.createVNode(Ze, {
                    name: Q.person.name
                  }, null, 8, ["name"]),
                  Q.left ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sv__left",
                    "data-test": `mm-vp-left-${Q.person.id}`
                  }, e.toDisplayString(U.$t("已离职")), 9, ff)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(Q.deptName || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", null, [
                  e.createElementVNode("span", Ef, [
                    e.createElementVNode("span", {
                      class: e.normalizeClass(["ss-chip", Q.status === "collected" ? "ok" : "warn"]),
                      title: F(Q)
                    }, e.toDisplayString(Q.status === "collected" ? U.$t("已采集") : U.$t("未采集")), 11, Nf),
                    Q.needsUpdate ? (e.openBlock(), e.createElementBlock("span", {
                      key: 0,
                      class: "ss-chip warn",
                      title: U.$t("这份声纹是旧模型采的。本机已装更准的声纹模型，请本人用采集链接重录一次（只要有一位参会人还是旧声纹，整场就只能用旧模型认人）"),
                      "data-test": `mm-vp-old-${Q.person.id}`
                    }, e.toDisplayString(U.$t("建议重录")), 9, $f)) : e.createCommentVNode("v-if", !0),
                    Q.autoLearn ? (e.openBlock(), e.createElementBlock("span", {
                      key: 1,
                      class: "mm-sv__learn",
                      title: U.$t("确认会议发言后，用本人的发言自动补充声纹"),
                      "data-test": `mm-vp-learn-${Q.person.id}`
                    }, [
                      G[26] || (G[26] = e.createElementVNode(
                        "i",
                        { class: "ri-loop-right-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(Q.extraCount ? U.$t("会议补充 {n} 条", { n: Q.extraCount }) : U.$t("会议补充已开")),
                        1
                        /* TEXT */
                      )
                    ], 8, Vf)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("td", bf, [
                  e.createTextVNode(
                    e.toDisplayString(Q.consentAt ? e.unref(Le)(Q.consentAt, !0) : "—") + " ",
                    1
                    /* TEXT */
                  ),
                  Q.consentAt ? (e.openBlock(), e.createElementBlock("small", {
                    key: 0,
                    class: "mm-sv__who",
                    "data-test": `mm-vp-who-${Q.person.id}`
                  }, e.toDisplayString(C(Q)), 9, hf)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  _f,
                  e.toDisplayString(Q.enrolledAt ? e.unref(Le)(Q.enrolledAt) : "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", Bf, [
                  Q.status === "collected" && Q.left ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link danger",
                    disabled: a.value,
                    "data-test": `mm-vp-del-${Q.person.id}`,
                    onClick: (ke) => me(Q)
                  }, e.toDisplayString(U.$t("删除（已离职）")), 9, Sf)) : Q.status === "collected" ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      Q.person.id === I.value ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": "mm-vp-learn-toggle",
                            onClick: (ke) => ge(Q)
                          }, e.toDisplayString(Q.autoLearn ? U.$t("关闭会议补充") : U.$t("开启会议补充")), 9, wf),
                          G[27] || (G[27] = e.createElementVNode(
                            "span",
                            {
                              class: "mm-sv__sep",
                              "aria-hidden": "true"
                            },
                            "·",
                            -1
                            /* CACHED */
                          ))
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : Y.value && Q.autoLearn ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": `mm-vp-learn-off-${Q.person.id}`,
                            onClick: (ke) => ge(Q)
                          }, e.toDisplayString(U.$t("关闭会议补充")), 9, Df),
                          G[28] || (G[28] = e.createElementVNode(
                            "span",
                            {
                              class: "mm-sv__sep",
                              "aria-hidden": "true"
                            },
                            "·",
                            -1
                            /* CACHED */
                          ))
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : e.createCommentVNode("v-if", !0),
                      Q.extraCount && (Q.person.id === I.value || Y.value) ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": `mm-vp-samples-clear-${Q.person.id}`,
                            title: V(Q),
                            onClick: (ke) => Ne(Q)
                          }, e.toDisplayString(U.$t("删除补充样本")), 9, Cf),
                          G[29] || (G[29] = e.createElementVNode(
                            "span",
                            {
                              class: "mm-sv__sep",
                              "aria-hidden": "true"
                            },
                            "·",
                            -1
                            /* CACHED */
                          ))
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : e.createCommentVNode("v-if", !0),
                      Q.needsUpdate ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 3 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": `mm-vp-copy-${Q.person.id}`,
                            onClick: (ke) => se(Q)
                          }, e.toDisplayString(U.$t("复制重录链接")), 9, Tf),
                          G[30] || (G[30] = e.createElementVNode(
                            "span",
                            {
                              class: "mm-sv__sep",
                              "aria-hidden": "true"
                            },
                            "·",
                            -1
                            /* CACHED */
                          ))
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-link",
                        disabled: a.value,
                        "data-test": `mm-vp-rec-${Q.person.id}`,
                        onClick: (ke) => Fe(Q.person.id)
                      }, e.toDisplayString(U.$t("现场重录")), 9, If),
                      G[31] || (G[31] = e.createElementVNode(
                        "span",
                        {
                          class: "mm-sv__sep",
                          "aria-hidden": "true"
                        },
                        "·",
                        -1
                        /* CACHED */
                      )),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-link danger",
                        disabled: a.value,
                        "data-test": `mm-vp-del-${Q.person.id}`,
                        onClick: (ke) => me(Q)
                      }, e.toDisplayString(U.$t("删除（撤回授权）")), 9, Mf)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 2 },
                    [
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-link",
                        disabled: a.value,
                        "data-test": `mm-vp-rec-${Q.person.id}`,
                        onClick: (ke) => Fe(Q.person.id)
                      }, e.toDisplayString(U.$t("现场录音")), 9, Af),
                      G[32] || (G[32] = e.createElementVNode(
                        "span",
                        {
                          class: "mm-sv__sep",
                          "aria-hidden": "true"
                        },
                        "·",
                        -1
                        /* CACHED */
                      )),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-link",
                        disabled: a.value,
                        "data-test": `mm-vp-copy-${Q.person.id}`,
                        onClick: (ke) => se(Q)
                      }, e.toDisplayString(U.$t("复制链接")), 9, jf),
                      G[33] || (G[33] = e.createElementVNode(
                        "span",
                        {
                          class: "mm-sv__sep",
                          "aria-hidden": "true"
                        },
                        "·",
                        -1
                        /* CACHED */
                      )),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-link",
                        onClick: (ke) => ce(Q.person.id)
                      }, e.toDisplayString(U.$t("代为采集")), 9, zf)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ], 10, kf))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ]),
      e.createElementVNode("footer", Lf, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(U.$t("共 {n} 人", { n: P.value.length })),
          1
          /* TEXT */
        ),
        G[36] || (G[36] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        o.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": U.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: o.value.page <= 1,
            "aria-label": U.$t("上一页"),
            onClick: G[4] || (G[4] = (Q) => b.value = o.value.page - 1)
          }, [...G[34] || (G[34] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, Pf),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(o.value.pages, (Q) => (e.openBlock(), e.createElementBlock("button", {
              key: Q,
              type: "button",
              class: e.normalizeClass({ on: Q === o.value.page }),
              "aria-current": Q === o.value.page ? "page" : void 0,
              onClick: (ke) => b.value = Q
            }, e.toDisplayString(Q), 11, Uf))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: o.value.page >= o.value.pages,
            "aria-label": U.$t("下一页"),
            onClick: G[5] || (G[5] = (Q) => b.value = o.value.page + 1)
          }, [...G[35] || (G[35] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, Of)
        ], 8, Ff)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createVNode(kt, {
        open: B.value,
        title: U.$t("导入录音代为采集"),
        icon: "ri-mic-line",
        size: "md",
        description: U.$t("管理员代员工导入一段 10～15 秒、只有本人说话的清晰录音。必须先取得本人对采集声纹的单独同意。"),
        onClose: G[9] || (G[9] = (Q) => B.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: G[8] || (G[8] = (Q) => B.value = !1)
            },
            e.toDisplayString(U.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !g.personId || !g.path || !g.consent,
            "data-test": "mm-vp-import-submit",
            onClick: Se
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(a.value ? "ri-loader-4-line spin" : "ri-check-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(U.$t("校验并采集")),
              1
              /* TEXT */
            )
          ], 8, Yf)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", Rf, [
            e.createElementVNode("div", qf, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(U.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(qe, {
                modelValue: g.personId,
                "onUpdate:modelValue": G[6] || (G[6] = (Q) => g.personId = Q),
                people: n.people,
                depts: n.depts,
                multiple: !1,
                "max-height": 200
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("label", Kf, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(U.$t("录音文件")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "input",
                {
                  ref_key: "fileEl",
                  ref: $,
                  type: "file",
                  accept: ".mp3,.m4a,.wav,.aac,.amr,.flac,.ogg,.opus,.wma,.webm,.caf,.aiff,audio/*",
                  "data-test": "mm-vp-file",
                  onChange: _e
                },
                null,
                544
                /* NEED_HYDRATION, NEED_PATCH */
              ),
              g.path ? (e.openBlock(), e.createElementBlock(
                "small",
                Hf,
                e.toDisplayString(g.path),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("label", Wf, [
              e.withDirectives(e.createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": G[7] || (G[7] = (Q) => g.consent = Q),
                  type: "checkbox",
                  "data-test": "mm-vp-consent"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [e.vModelCheckbox, g.consent]
              ]),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(U.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )
            ]),
            v.value ? (e.openBlock(), e.createElementBlock("p", Gf, [
              G[37] || (G[37] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(v.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ])
        ]),
        _: 1
        /* STABLE */
      }, 8, ["open", "title", "description"]),
      e.createVNode(kt, {
        open: T.value,
        title: U.$t("现场录音采集声纹"),
        icon: "ri-mic-line",
        size: "md",
        description: U.$t("直接用本机麦克风录 10～15 秒声音；请由被采集人本人朗读并授权同意。"),
        onClose: G[15] || (G[15] = (Q) => T.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: G[14] || (G[14] = (Q) => T.value = !1)
            },
            e.toDisplayString(U.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !O.personId || !O.recorded || !O.consent,
            "data-test": "mm-vp-rec-submit",
            onClick: Ue
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(a.value ? "ri-loader-4-line spin" : "ri-check-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(U.$t("提交声纹")),
              1
              /* TEXT */
            )
          ], 8, n1)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", Jf, [
            e.createElementVNode("div", Qf, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(U.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(qe, {
                modelValue: O.personId,
                "onUpdate:modelValue": G[10] || (G[10] = (Q) => O.personId = Q),
                people: n.people,
                depts: n.depts,
                multiple: !1,
                "max-height": 180
              }, null, 8, ["modelValue", "people", "depts"]),
              O.personId ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                "small",
                Zf,
                e.toDisplayString(U.$t("先选被采集的是谁：不会默认成你自己，免得把别人的声音记到你名下")),
                1
                /* TEXT */
              ))
            ]),
            T.value ? (e.openBlock(), e.createBlock(rl, {
              key: 0,
              script: s.value,
              disabled: a.value,
              onRecorded: G[11] || (G[11] = (Q) => O.recorded = Q),
              onReset: G[12] || (G[12] = (Q) => O.recorded = null)
            }, null, 8, ["script", "disabled"])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", Xf, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": G[13] || (G[13] = (Q) => O.consent = Q),
                type: "checkbox",
                disabled: !O.personId,
                "data-test": "mm-vp-rec-consent"
              }, null, 8, xf), [
                [e.vModelCheckbox, O.consent]
              ]),
              O.personId ? (e.openBlock(), e.createElementBlock(
                "span",
                t1,
                e.toDisplayString(O.personId === I.value ? U.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。") : U.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "span",
                e1,
                e.toDisplayString(U.$t("选好员工后在这里确认授权")),
                1
                /* TEXT */
              ))
            ]),
            D.value ? (e.openBlock(), e.createElementBlock("p", l1, [
              G[38] || (G[38] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(D.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ])
        ]),
        _: 1
        /* STABLE */
      }, 8, ["open", "title", "description"])
    ]));
  }
}), s1 = /* @__PURE__ */ de(o1, [["__scopeId", "data-v-de34ed81"]]), r1 = {
  class: "mm-so",
  "data-test": "mm-org"
}, i1 = { class: "mm-sp__head" }, c1 = { class: "ss-actions" }, d1 = ["disabled"], m1 = ["disabled"], u1 = {
  key: 0,
  class: "ss-note warn"
}, p1 = {
  key: 1,
  class: "ss-note warn",
  "data-test": "mm-org-warnings"
}, v1 = {
  key: 2,
  class: "ss-note danger"
}, k1 = {
  key: 3,
  class: "mm-so__last",
  "data-test": "mm-org-last"
}, g1 = { class: "mm-so__lasthead" }, y1 = {
  key: 0,
  class: "ss-chip bad"
}, f1 = {
  key: 0,
  class: "ss-note danger"
}, E1 = { class: "mm-so__diff" }, N1 = ["disabled", "aria-expanded", "onClick"], $1 = {
  key: 1,
  class: "mm-so__names"
}, V1 = {
  key: 4,
  class: "ss-muted"
}, b1 = { class: "mm-so__cols" }, h1 = ["aria-label"], _1 = { class: "mm-so__cap" }, B1 = ["data-test", "onClick"], S1 = {
  key: 0,
  class: "ss-muted"
}, w1 = { class: "ss-table-wrap" }, D1 = { class: "ss-table" }, C1 = { key: 0 }, T1 = {
  colspan: "7",
  class: "mm-so__empty"
}, I1 = ["data-test"], M1 = ["placeholder"], A1 = ["placeholder"], j1 = { class: "mm-so__ops" }, z1 = ["disabled", "onClick"], L1 = ["title"], F1 = { class: "mono" }, P1 = { class: "mm-so__ops" }, U1 = ["data-test", "onClick"], O1 = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsOrg",
  props: {
    people: {},
    depts: {}
  },
  emits: ["changed"],
  setup(n, { emit: p }) {
    const l = [
      { key: "added", title: t.t("新增") },
      { key: "changed", title: t.t("变更") },
      { key: "left", title: t.t("离职") }
    ], m = n, E = p, r = Ve.useNotificationStore(), c = e.ref(!1), a = e.ref(""), d = e.ref(null), y = e.ref(""), N = e.ref(""), f = e.computed(() => !!pe.value?.wecomConnected), u = (V) => pe.value?.org.source !== "demo" || !!V.wecomIdManual, b = (V) => V.mobile || V.wecomUserId && u(V) ? t.t("群消息能提醒到本人") : t.t("没有手机号和企微账号：群消息里只写姓名"), B = e.ref(""), g = e.reactive({ mobile: "", wecomUserId: "" });
    function v(V) {
      B.value = V.id, g.mobile = V.mobile || "", g.wecomUserId = V.wecomUserId && u(V) ? V.wecomUserId : "";
    }
    async function $(V) {
      c.value = !0, a.value = "";
      try {
        const S = { personId: V.id, mobile: g.mobile.trim() };
        (g.wecomUserId.trim() || u(V)) && (S.wecomUserId = g.wecomUserId.trim()), await ee("org.person.contact", S), B.value = "", r.success(t.t("已保存")), E("changed");
      } catch (S) {
        a.value = ae.errorMessage(S);
      } finally {
        c.value = !1;
      }
    }
    async function T() {
      c.value = !0, a.value = "";
      try {
        const V = await ee("org.importFile");
        if (!V) return;
        d.value = V, r.success(t.t("导入完成：新增 {a}、变更 {b}、离职 {c}", { a: V.added.length, b: V.changed.length, c: V.left.length })), E("changed");
      } catch (V) {
        a.value = ae.errorMessage(V);
      } finally {
        c.value = !1;
      }
    }
    const O = e.computed(() => d.value ?? pe.value?.org.lastSync ?? null), D = e.computed(() => m.people.filter((V) => V.deptId === N.value && !V.left)), A = (V) => m.people.find((S) => S.id === V)?.name || V, I = (V) => m.people.filter((S) => S.deptId === V && !S.left).length, Y = (V) => V.leaderIds.map(A).join(t.t("、")), C = (V) => {
      const S = m.depts.find((q) => q.id === N.value);
      return S ? S.leaderIds.indexOf(V) + 1 : 0;
    };
    e.watch(() => m.depts, (V) => {
      V.some((S) => S.id === N.value) || (N.value = V[0]?.id ?? "");
    }, { immediate: !0 });
    async function F() {
      c.value = !0, a.value = "";
      try {
        const V = await ee("org.sync");
        d.value = V, V?.error ? a.value = V.error : r.success(t.t("同步完成：新增 {a}、变更 {b}、离职 {c}", { a: V?.added?.length ?? 0, b: V?.changed?.length ?? 0, c: V?.left?.length ?? 0 })), E("changed");
      } catch (V) {
        a.value = ae.errorMessage(V);
      } finally {
        c.value = !1;
      }
    }
    return (V, S) => (e.openBlock(), e.createElementBlock("div", r1, [
      e.createElementVNode("header", i1, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(V.$t("通讯录同步")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(V.$t("人员只来自企微通讯录：部门、部门负责人（任务下发给第一位）、成员、职务、直属上级。系统内不维护人员信息；离职人员保留历史数据，不能再被选。")),
            1
            /* TEXT */
          ),
          e.createElementVNode("p", null, [
            e.createTextVNode(
              e.toDisplayString(V.$t("没有企微自建应用时，可以导入企微管理后台导出的通讯录表格（通讯录 → 批量导入/导出 → 导出成员）。群消息按手机号或企微账号提醒本人，表里没有的可以在下面逐个填。")) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link",
              "data-test": "mm-org-link-contacts",
              onClick: S[0] || (S[0] = (q) => e.unref(De)(e.unref(je).contacts))
            }, [
              e.createTextVNode(
                e.toDisplayString(V.$t("去企微后台导出")) + " ",
                1
                /* TEXT */
              ),
              S[4] || (S[4] = e.createElementVNode(
                "i",
                { class: "ri-external-link-line" },
                null,
                -1
                /* CACHED */
              ))
            ])
          ])
        ]),
        e.createElementVNode("div", c1, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: c.value,
            "data-test": "mm-org-import",
            onClick: T
          }, [
            S[5] || (S[5] = e.createElementVNode(
              "i",
              { class: "ri-file-excel-2-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(V.$t("导入通讯录表格")),
              1
              /* TEXT */
            )
          ], 8, d1),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: c.value,
            "data-test": "mm-org-sync",
            onClick: F
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(c.value ? "ri-loader-4-line spin" : "ri-refresh-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(V.$t("立即同步")),
              1
              /* TEXT */
            )
          ], 8, m1)
        ])
      ]),
      f.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", u1, [
        S[6] || (S[6] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(V.$t("未连接企微：「立即同步」会载入演示组织。到「消息推送」里填好 CorpID / AgentID / Secret 后再同步，就是真实通讯录。")),
          1
          /* TEXT */
        )
      ])),
      O.value?.warnings?.length ? (e.openBlock(), e.createElementBlock("div", p1, [
        S[7] || (S[7] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("div", null, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(O.value.warnings, (q, H) => (e.openBlock(), e.createElementBlock(
              "p",
              { key: H },
              e.toDisplayString(q),
              1
              /* TEXT */
            ))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      a.value ? (e.openBlock(), e.createElementBlock("p", v1, [
        S[8] || (S[8] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(a.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      O.value ? (e.openBlock(), e.createElementBlock("section", k1, [
        e.createElementVNode("div", g1, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(V.$t("上次同步")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(e.unref(Le)(O.value.at)),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(V.$t("操作人 {name}", { name: A(O.value.by) })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            {
              class: e.normalizeClass(["ss-chip", O.value.source === "demo" ? "brand" : "ok"])
            },
            e.toDisplayString(O.value.source === "wecom" ? V.$t("企微通讯录") : O.value.source === "import" ? V.$t("导入的通讯录") : V.$t("演示组织")),
            3
            /* TEXT, CLASS */
          ),
          O.value.error ? (e.openBlock(), e.createElementBlock(
            "span",
            y1,
            e.toDisplayString(V.$t("同步出错")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        O.value.error ? (e.openBlock(), e.createElementBlock(
          "p",
          f1,
          e.toDisplayString(O.value.error),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("ul", E1, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(l, (q) => e.createElementVNode(
              "li",
              {
                key: q.key,
                class: e.normalizeClass(q.key)
              },
              [
                e.createElementVNode("button", {
                  type: "button",
                  disabled: !O.value[q.key].length,
                  "aria-expanded": y.value === q.key,
                  onClick: (H) => y.value = y.value === q.key ? "" : q.key
                }, [
                  e.createElementVNode(
                    "b",
                    null,
                    e.toDisplayString(O.value[q.key].length),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(q.title),
                    1
                    /* TEXT */
                  )
                ], 8, N1)
              ],
              2
              /* CLASS */
            )),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        y.value && O.value[y.value].length ? (e.openBlock(), e.createElementBlock(
          "p",
          $1,
          e.toDisplayString(O.value[y.value].map(A).join(V.$t("、"))),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        V1,
        e.toDisplayString(V.$t("还没有同步过")),
        1
        /* TEXT */
      )),
      e.createElementVNode("div", b1, [
        e.createElementVNode("nav", {
          class: "mm-so__depts",
          "aria-label": V.$t("部门")
        }, [
          e.createElementVNode(
            "p",
            _1,
            e.toDisplayString(V.$t("部门（{n}）", { n: n.depts.length })),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(n.depts, (q) => (e.openBlock(), e.createElementBlock("button", {
              key: q.id,
              type: "button",
              class: e.normalizeClass({ on: N.value === q.id }),
              "data-test": `mm-org-dept-${q.id}`,
              onClick: (H) => N.value = q.id
            }, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(q.name),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(V.$t("{n} 人", { n: I(q.id) })) + " · " + e.toDisplayString(V.$t("负责人 {names}", { names: Y(q) || "—" })),
                1
                /* TEXT */
              )
            ], 10, B1))),
            128
            /* KEYED_FRAGMENT */
          )),
          n.depts.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            S1,
            e.toDisplayString(V.$t("还没有部门")),
            1
            /* TEXT */
          ))
        ], 8, h1),
        e.createElementVNode("div", w1, [
          e.createElementVNode("table", D1, [
            e.createElementVNode("thead", null, [
              e.createElementVNode("tr", null, [
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(V.$t("姓名")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(V.$t("职务")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(V.$t("直属上级")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(V.$t("部门负责人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(V.$t("企微账号")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(V.$t("手机号")),
                  1
                  /* TEXT */
                ),
                S[9] || (S[9] = e.createElementVNode(
                  "th",
                  null,
                  null,
                  -1
                  /* CACHED */
                ))
              ])
            ]),
            e.createElementVNode("tbody", null, [
              D.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", C1, [
                e.createElementVNode(
                  "td",
                  T1,
                  e.toDisplayString(V.$t("这个部门没有成员")),
                  1
                  /* TEXT */
                )
              ])),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(D.value, (q) => (e.openBlock(), e.createElementBlock("tr", {
                  key: q.id,
                  "data-test": `mm-org-row-${q.id}`
                }, [
                  e.createElementVNode("td", null, [
                    e.createVNode(Ze, {
                      name: q.name
                    }, null, 8, ["name"])
                  ]),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(q.title || "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(q.leaderId ? A(q.leaderId) : "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("td", null, [
                    C(q.id) > 0 ? (e.openBlock(), e.createElementBlock(
                      "span",
                      {
                        key: 0,
                        class: e.normalizeClass(["ss-chip", C(q.id) === 1 ? "brand" : ""])
                      },
                      e.toDisplayString(C(q.id) === 1 ? V.$t("第一负责人") : V.$t("负责人 {n}", { n: C(q.id) })),
                      3
                      /* TEXT, CLASS */
                    )) : e.createCommentVNode("v-if", !0)
                  ]),
                  B.value === q.id ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": S[1] || (S[1] = (H) => g.wecomUserId = H),
                          class: "mm-so__in mono",
                          placeholder: V.$t("企微账号"),
                          spellcheck: "false",
                          "data-test": "mm-org-edit-uid"
                        }, null, 8, M1), [
                          [e.vModelText, g.wecomUserId]
                        ])
                      ]),
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": S[2] || (S[2] = (H) => g.mobile = H),
                          class: "mm-so__in mono",
                          type: "tel",
                          placeholder: V.$t("手机号"),
                          "data-test": "mm-org-edit-mobile"
                        }, null, 8, A1), [
                          [e.vModelText, g.mobile]
                        ])
                      ]),
                      e.createElementVNode("td", j1, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          disabled: c.value,
                          "data-test": "mm-org-edit-save",
                          onClick: (H) => $(q)
                        }, e.toDisplayString(V.$t("保存")), 9, z1),
                        e.createElementVNode(
                          "button",
                          {
                            type: "button",
                            class: "ss-link",
                            onClick: S[3] || (S[3] = (H) => B.value = "")
                          },
                          e.toDisplayString(V.$t("取消")),
                          1
                          /* TEXT */
                        )
                      ])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createElementVNode("td", {
                        class: "mono",
                        title: b(q)
                      }, e.toDisplayString(q.wecomUserId && u(q) ? q.wecomUserId : "—"), 9, L1),
                      e.createElementVNode(
                        "td",
                        F1,
                        e.toDisplayString(q.mobile || "—"),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", P1, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          "data-test": `mm-org-edit-${q.id}`,
                          onClick: (H) => v(q)
                        }, e.toDisplayString(V.$t("编辑")), 9, U1)
                      ])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ], 8, I1))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])
        ])
      ])
    ]));
  }
}), R1 = /* @__PURE__ */ de(O1, [["__scopeId", "data-v-8cd11796"]]), q1 = {
  class: "mm-sr",
  "data-test": "mm-roles"
}, K1 = { class: "mm-sp__head" }, H1 = {
  key: 0,
  class: "ss-note danger"
}, W1 = { class: "mm-sr__cols" }, G1 = { class: "mm-sr__card" }, Y1 = { class: "ss-muted" }, J1 = { class: "mm-sr__card" }, Q1 = { class: "ss-muted" }, Z1 = {
  key: 1,
  class: "ss-note warn"
}, X1 = { class: "ss-actions" }, x1 = ["disabled"], eE = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsRoles",
  props: {
    settings: {},
    people: {},
    depts: {}
  },
  emits: ["saved"],
  setup(n, { emit: p }) {
    const l = n, m = p, E = Me.useDialog(), r = Ve.useNotificationStore(), c = e.ref(!1), a = e.ref(""), d = e.reactive({ adminIds: [], projectCreatorIds: [] }), y = (g, v) => g.length === v.length && g.every(($) => v.includes($)), N = e.computed(() => !y(d.adminIds, l.settings.adminIds) || !y(d.projectCreatorIds, l.settings.projectCreatorIds)), f = e.computed(() => pe.value?.me.person?.id || ""), u = e.computed(() => !!f.value && l.settings.adminIds.includes(f.value) && !d.adminIds.includes(f.value));
    function b() {
      d.adminIds = [...l.settings.adminIds], d.projectCreatorIds = [...l.settings.projectCreatorIds];
    }
    e.watch(() => l.settings, b, { immediate: !0 });
    async function B() {
      if (!(u.value && !await E.confirm({ title: t.t("去掉自己的管理员"), message: t.t("保存后你将无法再进入系统设置，确定吗？"), danger: !0 }))) {
        c.value = !0, a.value = "";
        try {
          const g = await ee("settings.save", { patch: { adminIds: d.adminIds, projectCreatorIds: d.projectCreatorIds } });
          r.success(t.t("角色权限已保存")), m("saved", g);
        } catch (g) {
          a.value = ae.errorMessage(g);
        } finally {
          c.value = !1;
        }
      }
    }
    return (g, v) => (e.openBlock(), e.createElementBlock("div", q1, [
      e.createElementVNode("header", K1, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(g.$t("角色权限")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(g.$t("菜单对所有人相同，按钮按角色显示。系统级角色只有两类：管理员（系统设置、切换当前身份）和可新建项目的人；项目负责人、主持人、发言人、任务负责人、部门负责人都按项目 / 会议自动产生。")),
            1
            /* TEXT */
          )
        ])
      ]),
      a.value ? (e.openBlock(), e.createElementBlock("p", H1, [
        v[2] || (v[2] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(a.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", W1, [
        e.createElementVNode("section", G1, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(g.$t("管理员（{n}）", { n: d.adminIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            Y1,
            e.toDisplayString(g.$t("管理员可以进入系统设置、代办与演示时切换当前身份，也可以新建项目。至少保留一位。")),
            1
            /* TEXT */
          ),
          e.createVNode(qe, {
            modelValue: d.adminIds,
            "onUpdate:modelValue": v[0] || (v[0] = ($) => d.adminIds = $),
            people: n.people,
            depts: n.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ]),
        e.createElementVNode("section", J1, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(g.$t("可新建项目的人（{n}）", { n: d.projectCreatorIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            Q1,
            e.toDisplayString(g.$t("除管理员外，还有谁可以新建项目；建项目时指定的项目负责人不需要在这里。")),
            1
            /* TEXT */
          ),
          e.createVNode(qe, {
            modelValue: d.projectCreatorIds,
            "onUpdate:modelValue": v[1] || (v[1] = ($) => d.projectCreatorIds = $),
            people: n.people,
            depts: n.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ])
      ]),
      u.value ? (e.openBlock(), e.createElementBlock("p", Z1, [
        v[3] || (v[3] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(g.$t("你把自己从管理员里去掉了：保存后将无法再进入系统设置。")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", X1, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: c.value || !N.value || !d.adminIds.length,
          "data-test": "mm-roles-save",
          onClick: B
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(c.value ? "ri-loader-4-line spin" : "ri-save-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(g.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, x1),
        N.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: b
          },
          e.toDisplayString(g.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), tE = /* @__PURE__ */ de(eE, [["__scopeId", "data-v-cae13c9f"]]), lE = {
  class: "mm-asr",
  "data-test": "mm-asr"
}, nE = ["aria-label"], aE = ["aria-checked"], oE = ["aria-checked"], sE = {
  key: 0,
  class: "ss-muted"
}, rE = { class: "mm-asr__tag" }, iE = {
  key: 0,
  class: "ss-chip ok",
  "data-test": "mm-asr-best-ready"
}, cE = { class: "mm-asr__facts" }, dE = {
  key: 0,
  class: "ss-note warn mm-asr__why"
}, mE = { class: "mm-asr__act" }, uE = ["disabled"], pE = { key: 0 }, vE = ["disabled"], kE = {
  class: "mm-asr__more",
  "data-test": "mm-asr-more"
}, gE = { class: "ss-table-wrap" }, yE = { class: "ss-table mm-asr__table" }, fE = { class: "num" }, EE = { class: "num" }, NE = { class: "num" }, $E = { class: "num" }, VE = { class: "num" }, bE = ["data-test"], hE = { class: "num" }, _E = { class: "num" }, BE = { class: "num" }, SE = { class: "num" }, wE = { class: "num" }, DE = { class: "mm-asr__cell-act" }, CE = { class: "ss-chip ok" }, TE = ["disabled", "data-test", "onClick"], IE = ["disabled", "data-test", "onClick"], ME = {
  key: 2,
  class: "ss-muted"
}, AE = { class: "ss-muted mm-asr__src" }, jE = { class: "ss-field mm-asr__pref" }, zE = { value: "auto" }, LE = {
  key: 2,
  class: "mm-asr__cloud",
  "data-test": "mm-asr-cloud"
}, FE = { class: "ss-field" }, PE = { value: "dashscope" }, UE = { value: "siliconflow" }, OE = { value: "custom" }, RE = { class: "ss-field" }, qE = { class: "ss-field" }, KE = { id: "mm-asr-models" }, HE = ["value"], WE = { class: "ss-field" }, GE = {
  key: 0,
  class: "mm-asr__set"
}, YE = { class: "mm-asr__secret" }, JE = ["type", "placeholder"], QE = ["title"], ZE = { class: "ss-note info" }, XE = { class: "mm-asr__act" }, xE = ["disabled"], eN = ["disabled"], tN = ["disabled"], lN = {
  key: 3,
  class: "mm-asr__bar",
  "data-test": "mm-asr-bar"
}, nN = {
  key: 4,
  class: "ss-muted mono mm-asr__log",
  "data-test": "mm-asr-log"
}, aN = {
  key: 5,
  class: "ss-note danger",
  "data-test": "mm-asr-error"
}, oN = /* @__PURE__ */ e.defineComponent({
  __name: "AsrModelPicker",
  emits: ["changed"],
  setup(n, { expose: p, emit: l }) {
    const m = l, E = Ve.useNotificationStore(), r = e.ref(null), c = e.ref(!1), a = e.ref(!1), d = e.ref(""), y = e.ref(""), N = e.ref(""), f = e.ref(""), u = e.ref(null), b = /* @__PURE__ */ new Set(["asr-meeting-sensevoice", "asr-meeting-firered2"]), B = e.ref("local"), g = e.ref("auto"), v = e.reactive({ provider: "dashscope", baseUrl: "", model: "", apiKey: "" }), $ = e.ref(!1), T = e.ref(""), O = e.ref(!1), D = e.computed(() => r.value?.asr.presets ?? []), A = e.computed(() => D.value.find((W) => W.id === v.provider)), I = e.computed(() => A.value?.models ?? []), Y = e.computed(() => A.value?.keyUrl || ""), C = e.computed(() => !!r.value?.models.asrReady), F = e.computed(() => r.value?.recommend.engine === "firered" ? { title: t.t("FireRedASR2（最准）+ SenseVoice 兜底"), desc: t.t("实测最准的本机模型：普通话、各地口音、吴语 / 上海话 / 闽南语 / 粤语和专业名词都明显好于以前的 Whisper。嘈杂片段自动换 SenseVoice 的结果，不会出乱码。") } : { title: t.t("SenseVoice（快速）"), desc: t.t("又快又小：普通话、口音和粤语都认，带标点，比以前的 Whisper 准一倍，1 小时录音一两分钟转完。") }), V = e.computed(() => {
      const W = r.value?.recommend, L = r.value?.hardware;
      if (!W?.downgradeReason || !L) return "";
      const s = W.downgradeReason === "memory" ? t.t("内存 {n} GB", { n: L.memGb }) : W.downgradeReason === "cores" ? t.t("处理器 {n} 核", { n: L.cores }) : t.t("磁盘只剩 {n} GB", { n: L.freeDiskGb ?? 0 });
      return t.t("最准的 FireRedASR2 需要 16 GB 以上内存、8 核以上处理器和约 1.5 GB 磁盘，这台电脑{why}，所以推荐 SenseVoice。", { why: s });
    }), S = e.computed(() => {
      const W = r.value;
      if (!W) return [];
      const L = W.estimates;
      return [
        { key: "firered", name: "FireRedASR2", note: t.t("最准，含方言"), room: "12.5%", phone: "10.6%", wu: "18.5%", time: L ? t.t("约 {n} 分钟", { n: L.firered }) : "—", size: "1.2 GB", ready: !!W.models.fireRed, installId: "asr-meeting-firered2" },
        { key: "sensevoice", name: "SenseVoice", note: t.t("快、小，也做兜底"), room: "14.3%", phone: "20.3%", wu: "34.5%", time: L ? t.t("约 {n} 分钟", { n: L.sensevoice }) : "—", size: "228 MB", ready: !!W.models.senseVoice, installId: "asr-meeting-sensevoice" },
        { key: "whisper", name: "Whisper large-v3", note: t.t("只在阿拉伯语等其他语种时用"), room: "31.7%", phone: "34.5%", wu: "77.7%", time: t.t("约 16 分钟"), size: "2.9 GB", ready: W.models.asrModel === "large-v3", installId: "" }
      ];
    });
    function q(W) {
      B.value = W.asr.mode, g.value = W.asr.localModel;
      const L = W.asr.cloud, s = L?.provider ?? "dashscope", _ = W.asr.presets.find((w) => w.id === s);
      Object.assign(v, { provider: s, baseUrl: L?.baseUrl ?? _?.baseUrl ?? "", model: L?.model ?? _?.models[0] ?? "", apiKey: "" });
    }
    function H(W) {
      if (!W) return;
      const L = W.activeId && b.has(W.activeId) ? W.activeId : (W.queue || []).find((_) => b.has(_)) || "", s = !!N.value;
      N.value = L, L ? (f.value = W.line || t.t("正在下载…"), u.value = typeof W.percent == "number" ? W.percent : null, y.value = "") : (u.value = null, W.error ? (y.value = W.error, f.value = "") : s && (f.value = W.line || t.t("下载完成")));
    }
    async function ne() {
      c.value = !0;
      try {
        const W = await ee("setup.status");
        r.value = W, W && (q(W), H(W.modelDownload)), W?.modelDownload?.error || (y.value = "");
      } catch (W) {
        y.value = ae.errorMessage(W);
      } finally {
        c.value = !1;
      }
    }
    async function P(W, L) {
      a.value = !0, d.value = W, y.value = "";
      try {
        await L();
      } catch (s) {
        y.value = ae.errorMessage(s);
      } finally {
        a.value = !1, d.value = "";
      }
    }
    function o(W) {
      if (T.value = "", W === "cloud") {
        B.value = "cloud";
        return;
      }
      B.value = "local", r.value?.asr.mode !== "local" && i();
    }
    function i() {
      return P("mode", async () => {
        const W = await ee("asr.mode.save", { mode: B.value === "cloud" ? "cloud" : "local", localModel: g.value });
        r.value && W && (r.value.asr = W), m("changed");
      });
    }
    function k() {
      const W = A.value;
      v.baseUrl = W?.baseUrl ?? "", v.model = W?.models[0] ?? "", T.value = "";
    }
    function M() {
      return { provider: v.provider, baseUrl: v.baseUrl.trim(), model: v.model.trim(), apiKey: v.apiKey.trim() };
    }
    function h() {
      return T.value = "", P("test", async () => {
        const W = await ee("asr.cloud.test", M());
        O.value = !!W?.ok, T.value = W?.ok ? t.t("连接正常（{n} 毫秒），地址、模型和 API Key 都对", { n: W.ms ?? 0 }) : W?.error || t.t("连接失败");
      });
    }
    function K() {
      return P("save", async () => {
        await ee("asr.cloud.save", M());
        const W = await ee("asr.mode.save", { mode: "cloud", localModel: g.value });
        r.value && W && (r.value.asr = W), v.apiKey = "", $.value = !1, E.success(t.t("已改为在线接口转写")), m("changed");
      });
    }
    function te() {
      return window.confirm(t.t("清除在线接口和保存的 API Key？会议转写会改回本机模型。")) ? P("clear", async () => {
        const W = await ee("asr.cloud.save", { clear: !0 });
        r.value && W && (r.value.asr = W, q(r.value)), m("changed");
      }) : Promise.resolve();
    }
    async function R() {
      if ($.value) {
        $.value = !1;
        return;
      }
      if (!v.apiKey && r.value?.asr.cloud?.hasKey)
        try {
          v.apiKey = (await ee("asr.cloud.reveal"))?.apiKey || "";
        } catch (W) {
          y.value = ae.errorMessage(W);
          return;
        }
      $.value = !0;
    }
    function oe() {
      De(Y.value);
    }
    const x = () => window.electronAPI?.pyExt;
    async function ie(W, L = !1) {
      const s = L ? [...W] : W.filter((w) => !(w === "asr-meeting-firered2" && r.value?.models.fireRed) && !(w === "asr-meeting-sensevoice" && r.value?.models.senseVoice));
      if (!s.length) {
        f.value = t.t("下载完成"), m("changed");
        return;
      }
      y.value = "", N.value = s[0], u.value = 0, f.value = t.t("开始下载…");
      try {
        const w = await ee("model.download.start", { ids: s, ...L ? { force: !0 } : {} });
        H(w);
        return;
      } catch (w) {
        const se = ae.errorMessage(w);
        if (!/未知操作|unexpected action/i.test(se)) {
          N.value = "", u.value = null, y.value = se;
          return;
        }
      }
      const _ = x();
      if (!_?.install) {
        N.value = "", u.value = null, y.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        for (const w of s) {
          N.value = w, f.value = t.t("开始下载…"), L && _.remove && await _.remove(w);
          const se = await _.install(w);
          if (!se?.ok) {
            y.value = se?.error || t.t("下载失败");
            break;
          }
          await ne();
        }
        y.value || (f.value = t.t("下载完成")), m("changed");
      } catch (w) {
        y.value = ae.errorMessage(w);
      } finally {
        N.value = "", u.value = null;
      }
    }
    let ye = null, ve = null;
    return e.onMounted(() => {
      ne(), ve = Pe((L) => {
        if (L.type !== "model_download") return;
        const s = N.value;
        H(L.status), s && !N.value && ne().then(() => m("changed"));
      });
      const W = x();
      W?.onInstallProgress && (ye = W.onInstallProgress((L) => {
        L?.id && L.id === N.value && L.line && (f.value = String(L.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        ye?.();
      } catch {
      }
      try {
        ve?.();
      } catch {
      }
    }), p({ reload: ne }), (W, L) => (e.openBlock(), e.createElementBlock("section", lE, [
      e.createElementVNode("div", {
        class: "mm-asr__modes",
        role: "radiogroup",
        "aria-label": W.$t("转写方式")
      }, [
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": B.value !== "cloud",
          class: e.normalizeClass({ on: B.value !== "cloud" }),
          "data-test": "mm-asr-mode-local",
          onClick: L[0] || (L[0] = (s) => o("local"))
        }, [
          L[10] || (L[10] = e.createElementVNode(
            "i",
            { class: "ri-computer-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createElementVNode("span", null, [
            e.createElementVNode(
              "strong",
              null,
              e.toDisplayString(W.$t("本机模型")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(W.$t("推荐 · 录音不出这台电脑")),
              1
              /* TEXT */
            )
          ])
        ], 10, aE),
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": B.value === "cloud",
          class: e.normalizeClass({ on: B.value === "cloud" }),
          "data-test": "mm-asr-mode-cloud",
          onClick: L[1] || (L[1] = (s) => o("cloud"))
        }, [
          L[11] || (L[11] = e.createElementVNode(
            "i",
            { class: "ri-cloud-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createElementVNode("span", null, [
            e.createElementVNode(
              "strong",
              null,
              e.toDisplayString(W.$t("在线接口")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(W.$t("填自己的语音识别 API")),
              1
              /* TEXT */
            )
          ])
        ], 10, oE)
      ], 8, nE),
      c.value && !r.value ? (e.openBlock(), e.createElementBlock("p", sE, [
        L[12] || (L[12] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          " " + e.toDisplayString(W.$t("正在检测这台电脑…")),
          1
          /* TEXT */
        )
      ])) : r.value && B.value !== "cloud" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode(
            "article",
            {
              class: e.normalizeClass(["mm-asr__best", { ready: C.value }]),
              "data-test": "mm-asr-best"
            },
            [
              e.createElementVNode("header", null, [
                e.createElementVNode("span", rE, [
                  L[13] || (L[13] = e.createElementVNode(
                    "i",
                    { class: "ri-medal-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(W.$t("为这台电脑推荐")),
                    1
                    /* TEXT */
                  )
                ]),
                C.value ? (e.openBlock(), e.createElementBlock(
                  "span",
                  iE,
                  e.toDisplayString(W.$t("已就绪")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(F.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                null,
                e.toDisplayString(F.value.desc),
                1
                /* TEXT */
              ),
              e.createElementVNode("ul", cE, [
                e.createElementVNode("li", null, [
                  L[14] || (L[14] = e.createElementVNode(
                    "i",
                    { class: "ri-hard-drive-2-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(W.$t("约 {n} MB", { n: r.value.recommend.sizeMb })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  L[15] || (L[15] = e.createElementVNode(
                    "i",
                    { class: "ri-timer-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(W.$t("1 小时录音约 {n} 分钟", { n: r.value.recommend.estMinPerHour })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  L[16] || (L[16] = e.createElementVNode(
                    "i",
                    { class: "ri-shield-check-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(W.$t("全程在本机")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              r.value.recommend.downgradeReason ? (e.openBlock(), e.createElementBlock("p", dE, [
                L[17] || (L[17] = e.createElementVNode(
                  "i",
                  { class: "ri-information-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(V.value),
                  1
                  /* TEXT */
                )
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", mE, [
                C.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "ss-btn sm",
                  disabled: !!N.value,
                  "data-test": "mm-asr-best-reinstall",
                  onClick: L[3] || (L[3] = (s) => ie(r.value.recommend.installIds, !0))
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(N.value ? "ri-loader-4-line spin" : "ri-refresh-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(W.$t("重新下载")),
                    1
                    /* TEXT */
                  )
                ], 8, vE)) : (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn primary",
                      disabled: !!N.value,
                      "data-test": "mm-asr-best-install",
                      onClick: L[2] || (L[2] = (s) => ie(r.value.recommend.installIds))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(N.value ? "ri-loader-4-line spin" : "ri-download-2-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(W.$t("一键下载")),
                        1
                        /* TEXT */
                      )
                    ], 8, uE),
                    r.value.recommend.installIds.length > 1 ? (e.openBlock(), e.createElementBlock(
                      "small",
                      pE,
                      e.toDisplayString(W.$t("会依次下载 SenseVoice（嘈杂片段的兜底）和 FireRedASR2")),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0)
                  ],
                  64
                  /* STABLE_FRAGMENT */
                ))
              ])
            ],
            2
            /* CLASS */
          ),
          e.createElementVNode("details", kE, [
            e.createElementVNode(
              "summary",
              null,
              e.toDisplayString(W.$t("全部本机模型与实测对比")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", gE, [
              e.createElementVNode("table", yE, [
                e.createElementVNode("thead", null, [
                  e.createElementVNode("tr", null, [
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(W.$t("模型")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      fE,
                      e.toDisplayString(W.$t("会议室录音")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      EE,
                      e.toDisplayString(W.$t("电话音质")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      NE,
                      e.toDisplayString(W.$t("吴语方言")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      $E,
                      e.toDisplayString(W.$t("1 小时耗时")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      VE,
                      e.toDisplayString(W.$t("体积")),
                      1
                      /* TEXT */
                    ),
                    L[18] || (L[18] = e.createElementVNode(
                      "th",
                      null,
                      null,
                      -1
                      /* CACHED */
                    ))
                  ])
                ]),
                e.createElementVNode("tbody", null, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(S.value, (s) => (e.openBlock(), e.createElementBlock("tr", {
                      key: s.key,
                      "data-test": `mm-asr-row-${s.key}`
                    }, [
                      e.createElementVNode("td", null, [
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(s.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(s.note),
                          1
                          /* TEXT */
                        )
                      ]),
                      e.createElementVNode(
                        "td",
                        hE,
                        e.toDisplayString(s.room),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        _E,
                        e.toDisplayString(s.phone),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        BE,
                        e.toDisplayString(s.wu),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        SE,
                        e.toDisplayString(s.time),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        wE,
                        e.toDisplayString(s.size),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", DE, [
                        s.ready ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createElementVNode(
                              "span",
                              CE,
                              e.toDisplayString(W.$t("已下载")),
                              1
                              /* TEXT */
                            ),
                            s.installId ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "ss-btn sm",
                              disabled: !!N.value,
                              "data-test": `mm-asr-reinstall-${s.key}`,
                              onClick: (_) => ie([s.installId], !0)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(N.value === s.installId ? "ri-loader-4-line spin" : "ri-refresh-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(W.$t("重新下载")),
                                1
                                /* TEXT */
                              )
                            ], 8, TE)) : e.createCommentVNode("v-if", !0)
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : s.installId ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "ss-btn sm",
                          disabled: !!N.value,
                          "data-test": `mm-asr-install-${s.key}`,
                          onClick: (_) => ie([s.installId])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(N.value === s.installId ? "ri-loader-4-line spin" : "ri-download-2-line")
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createTextVNode(
                            e.toDisplayString(W.$t("下载")),
                            1
                            /* TEXT */
                          )
                        ], 8, IE)) : (e.openBlock(), e.createElementBlock(
                          "small",
                          ME,
                          e.toDisplayString(W.$t("在 设置 → 语音 下载")),
                          1
                          /* TEXT */
                        ))
                      ])
                    ], 8, bE))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode(
              "p",
              AE,
              e.toDisplayString(W.$t("表中是字错率（越低越准），用同一批带标准答案的录音在本机实测；耗时按这台电脑的配置估算。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("label", jE, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(W.$t("转写时用")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode(
                "select",
                {
                  "onUpdate:modelValue": L[4] || (L[4] = (s) => g.value = s),
                  "data-test": "mm-asr-pref",
                  onChange: L[5] || (L[5] = (s) => i())
                },
                [
                  e.createElementVNode(
                    "option",
                    zE,
                    e.toDisplayString(W.$t("自动（推荐）：装了 FireRedASR2 用它，否则 SenseVoice")),
                    1
                    /* TEXT */
                  ),
                  L[19] || (L[19] = e.createElementVNode(
                    "option",
                    { value: "firered" },
                    "FireRedASR2",
                    -1
                    /* CACHED */
                  )),
                  L[20] || (L[20] = e.createElementVNode(
                    "option",
                    { value: "sensevoice" },
                    "SenseVoice",
                    -1
                    /* CACHED */
                  )),
                  L[21] || (L[21] = e.createElementVNode(
                    "option",
                    { value: "whisper" },
                    "Whisper large-v3",
                    -1
                    /* CACHED */
                  ))
                ],
                544
                /* NEED_HYDRATION, NEED_PATCH */
              ), [
                [e.vModelSelect, g.value]
              ])
            ])
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : r.value && B.value === "cloud" ? (e.openBlock(), e.createElementBlock("div", LE, [
        e.createElementVNode("label", FE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(W.$t("服务商")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "select",
            {
              "onUpdate:modelValue": L[6] || (L[6] = (s) => v.provider = s),
              "data-test": "mm-asr-cloud-provider",
              onChange: k
            },
            [
              e.createElementVNode(
                "option",
                PE,
                e.toDisplayString(W.$t("阿里云百炼 · Qwen3-ASR-Flash（方言好）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "option",
                UE,
                e.toDisplayString(W.$t("硅基流动 · SenseVoice / TeleSpeech 方言")),
                1
                /* TEXT */
              ),
              L[22] || (L[22] = e.createElementVNode(
                "option",
                { value: "openai" },
                "OpenAI",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "option",
                OE,
                e.toDisplayString(W.$t("其他（OpenAI 兼容接口）")),
                1
                /* TEXT */
              )
            ],
            544
            /* NEED_HYDRATION, NEED_PATCH */
          ), [
            [e.vModelSelect, v.provider]
          ])
        ]),
        e.createElementVNode("label", RE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(W.$t("接口地址")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": L[7] || (L[7] = (s) => v.baseUrl = s),
              type: "url",
              spellcheck: "false",
              placeholder: "https://…/v1",
              "data-test": "mm-asr-cloud-url"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelText, v.baseUrl]
          ])
        ]),
        e.createElementVNode("label", qE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(W.$t("模型")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": L[8] || (L[8] = (s) => v.model = s),
              type: "text",
              spellcheck: "false",
              list: "mm-asr-models",
              "data-test": "mm-asr-cloud-model"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelText, v.model]
          ]),
          e.createElementVNode("datalist", KE, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(I.value, (s) => (e.openBlock(), e.createElementBlock("option", {
                key: s,
                value: s
              }, null, 8, HE))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ]),
        e.createElementVNode("label", WE, [
          e.createElementVNode("span", null, [
            L[23] || (L[23] = e.createTextVNode(
              "API Key ",
              -1
              /* CACHED */
            )),
            r.value.asr.cloud?.hasKey ? (e.openBlock(), e.createElementBlock(
              "em",
              GE,
              e.toDisplayString(W.$t("已保存")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("span", YE, [
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": L[9] || (L[9] = (s) => v.apiKey = s),
              type: $.value ? "text" : "password",
              autocomplete: "new-password",
              spellcheck: "false",
              placeholder: r.value.asr.cloud?.hasKey ? W.$t("已保存，点右边的眼睛查看") : W.$t("粘贴 API Key"),
              "data-test": "mm-asr-cloud-key"
            }, null, 8, JE), [
              [e.vModelDynamic, v.apiKey]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-asr__eye",
              title: $.value ? W.$t("隐藏") : W.$t("查看"),
              "data-test": "mm-asr-cloud-eye",
              onClick: R
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass($.value ? "ri-eye-off-line" : "ri-eye-line")
                },
                null,
                2
                /* CLASS */
              )
            ], 8, QE)
          ]),
          Y.value ? (e.openBlock(), e.createElementBlock(
            "a",
            {
              key: 0,
              class: "ss-link mm-asr__keylink",
              href: "#",
              onClick: e.withModifiers(oe, ["prevent"])
            },
            e.toDisplayString(W.$t("去哪拿 API Key")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode("p", ZE, [
          L[24] || (L[24] = e.createElementVNode(
            "i",
            { class: "ri-information-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(W.$t("选在线接口后，会议录音会按片段（每段不超过 20 秒）上传到这个服务转写，按服务商的价格计费；认人（声纹）仍在本机。API Key 只加密保存在这台电脑。")),
            1
            /* TEXT */
          )
        ]),
        T.value ? (e.openBlock(), e.createElementBlock(
          "p",
          {
            key: 0,
            class: e.normalizeClass(["ss-note", O.value ? "ok" : "danger"]),
            "data-test": "mm-asr-cloud-test-msg"
          },
          [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(O.value ? "ri-checkbox-circle-line" : "ri-error-warning-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(T.value),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", XE, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value,
            "data-test": "mm-asr-cloud-test",
            onClick: h
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(d.value === "test" ? "ri-loader-4-line spin" : "ri-plug-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(W.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, xE),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !v.model.trim() || !(v.apiKey.trim() || r.value.asr.cloud?.hasKey),
            "data-test": "mm-asr-cloud-save",
            onClick: K
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(d.value === "save" ? "ri-loader-4-line spin" : "ri-save-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(W.$t("保存并使用")),
              1
              /* TEXT */
            )
          ], 8, eN),
          r.value.asr.cloud ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-link",
            disabled: a.value,
            "data-test": "mm-asr-cloud-clear",
            onClick: te
          }, e.toDisplayString(W.$t("清除在线接口")), 9, tN)) : e.createCommentVNode("v-if", !0)
        ])
      ])) : e.createCommentVNode("v-if", !0),
      N.value && u.value !== null ? (e.openBlock(), e.createElementBlock("div", lN, [
        e.createElementVNode(
          "i",
          {
            style: e.normalizeStyle({ width: `${u.value}%` })
          },
          null,
          4
          /* STYLE */
        )
      ])) : e.createCommentVNode("v-if", !0),
      f.value ? (e.openBlock(), e.createElementBlock(
        "p",
        nN,
        e.toDisplayString(f.value),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0),
      y.value ? (e.openBlock(), e.createElementBlock("p", aN, [
        L[25] || (L[25] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(y.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), il = /* @__PURE__ */ de(oN, [["__scopeId", "data-v-aa00b6e5"]]), sN = {
  class: "mm-sa",
  "data-test": "mm-ai"
}, rN = { class: "mm-sp__head" }, iN = {
  key: 0,
  class: "ss-note danger"
}, cN = { class: "mm-sa__block" }, dN = { class: "ss-muted" }, mN = { class: "mm-sa__block" }, uN = { class: "mm-sa__range" }, pN = { class: "ss-muted" }, vN = { class: "mm-sa__block" }, kN = { class: "ss-field" }, gN = ["placeholder"], yN = { class: "ss-field" }, fN = ["placeholder"], EN = { class: "ss-field" }, NN = ["placeholder"], $N = { class: "ss-actions" }, VN = ["disabled"], bN = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsAi",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(n, { emit: p }) {
    const l = n, m = p, E = Ve.useNotificationStore(), r = e.ref(!1), c = e.ref(""), a = e.reactive({ voiceprintThreshold: 0.55, planPrompt: "", summaryPrompt: "", organizePrompt: "" });
    function d(u) {
      const b = u.ai ?? { voiceprintThreshold: 0.55 };
      return {
        voiceprintThreshold: Number.isFinite(b.voiceprintThreshold) ? b.voiceprintThreshold : 0.55,
        planPrompt: b.planPrompt ?? "",
        summaryPrompt: b.summaryPrompt ?? "",
        organizePrompt: b.organizePrompt ?? ""
      };
    }
    const y = e.computed(() => JSON.stringify(d(l.settings)) !== JSON.stringify({ ...a, voiceprintThreshold: Number(a.voiceprintThreshold) }));
    function N() {
      Object.assign(a, d(l.settings));
    }
    e.watch(() => l.settings, N, { immediate: !0 });
    async function f() {
      r.value = !0, c.value = "";
      try {
        const u = Math.max(0, Math.min(1, Number(a.voiceprintThreshold) || 0.55)), b = {
          voiceprintThreshold: Math.round(u * 100) / 100,
          // 空串 = 用内置（不用 undefined：JSON 往返会丢字段，主进程深合并时清不掉旧提示词）
          planPrompt: a.planPrompt.trim(),
          summaryPrompt: a.summaryPrompt.trim(),
          organizePrompt: a.organizePrompt.trim()
        }, B = await ee("settings.save", { patch: { ai: b } });
        E.success(t.t("AI 能力配置已保存")), m("saved", B);
      } catch (u) {
        c.value = ae.errorMessage(u);
      } finally {
        r.value = !1;
      }
    }
    return (u, b) => (e.openBlock(), e.createElementBlock("div", sN, [
      e.createElementVNode("header", rN, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(u.$t("AI 能力配置")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(u.$t("转写、声纹识别、执行方案和总结报告用到的 AI。文字类 AI 用你在应用里选的模型；模型不可用时都有确定性兜底，流程不会断。报告里的数字由系统计算，模型只写叙述。")),
            1
            /* TEXT */
          )
        ])
      ]),
      c.value ? (e.openBlock(), e.createElementBlock("p", iN, [
        b[4] || (b[4] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(c.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", cN, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(u.$t("转写")),
          1
          /* TEXT */
        ),
        e.createVNode(il),
        e.createElementVNode(
          "p",
          dN,
          e.toDisplayString(u.$t("录音和录屏都按停顿切片后逐段转写；文字记录（txt / docx / srt / vtt 等）跳过转写。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", mN, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(u.$t("声纹识别")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", uN, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(u.$t("相似度下限")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": b[0] || (b[0] = (B) => a.voiceprintThreshold = B),
              type: "range",
              min: "0.3",
              max: "0.9",
              step: "0.01",
              "data-test": "mm-ai-threshold"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [
              e.vModelText,
              a.voiceprintThreshold,
              void 0,
              { number: !0 }
            ]
          ]),
          e.createElementVNode(
            "b",
            null,
            e.toDisplayString(Number(a.voiceprintThreshold).toFixed(2)),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode(
          "p",
          pN,
          e.toDisplayString(u.$t("只和本场参会人的声纹比对；低于下限的发言人留给主持人试听后指认。调高更严（指认更多），调低更松（可能认错）。默认 0.55。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", vN, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(u.$t("提示词")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(u.$t("留空 = 用内置提示词")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", kN, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(u.$t("纪要整理（按议题 / 时间线整理、识别决议、3 行摘要）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": b[1] || (b[1] = (B) => a.organizePrompt = B),
            rows: "4",
            placeholder: u.$t("留空使用内置")
          }, null, 8, gN), [
            [e.vModelText, a.organizePrompt]
          ])
        ]),
        e.createElementVNode("label", yN, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(u.$t("执行方案（从决议拆任务：每项一个责任部门、执行事项、交付标准、建议完成时间）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": b[2] || (b[2] = (B) => a.planPrompt = B),
            rows: "4",
            placeholder: u.$t("留空使用内置")
          }, null, 8, fN), [
            [e.vModelText, a.planPrompt]
          ])
        ]),
        e.createElementVNode("label", EN, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(u.$t("项目总结（概况、关键决策、任务完成情况、变更与裁决记录）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": b[3] || (b[3] = (B) => a.summaryPrompt = B),
            rows: "4",
            placeholder: u.$t("留空使用内置")
          }, null, 8, NN), [
            [e.vModelText, a.summaryPrompt]
          ])
        ])
      ]),
      e.createElementVNode("div", $N, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: r.value || !y.value,
          "data-test": "mm-ai-save",
          onClick: f
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(r.value ? "ri-loader-4-line spin" : "ri-save-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(u.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, VN),
        y.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: N
          },
          e.toDisplayString(u.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), hN = /* @__PURE__ */ de(bN, [["__scopeId", "data-v-4bd27b96"]]), _N = {
  class: "mm-pf",
  "data-test": "mm-push-failed"
}, BN = { class: "mm-pf__head" }, SN = ["disabled", "title"], wN = { class: "ss-muted" }, DN = {
  key: 1,
  class: "ss-note danger"
}, CN = {
  key: 2,
  class: "mm-pf__empty"
}, TN = {
  key: 3,
  class: "ss-table-wrap"
}, IN = { class: "ss-table" }, MN = { class: "num" }, AN = ["data-test"], jN = { class: "nowrap" }, zN = { class: "nowrap" }, LN = { class: "mm-pf__err" }, FN = { class: "num" }, PN = ["disabled", "data-test", "onClick"], UN = {
  key: 4,
  class: "ss-muted"
}, ON = /* @__PURE__ */ e.defineComponent({
  __name: "PushFailedList",
  setup(n) {
    const p = e.ref([]), l = e.ref(0), m = e.ref(!1), E = e.ref(""), r = e.ref(""), c = e.ref(null), a = e.computed(() => !!pe.value?.pushChannel || !!pe.value?.wecomConnected);
    async function d() {
      try {
        const f = await ee("notice.push.failed");
        p.value = f?.items ?? [], l.value = f?.total ?? 0, r.value = "";
      } catch (f) {
        r.value = ae.errorMessage(f);
      } finally {
        m.value = !0;
      }
    }
    async function y(f) {
      E.value = f || "all", r.value = "", c.value = null;
      try {
        c.value = await ee("notice.push.retry", f ? { ids: [f] } : { all: !0 }), await Promise.all([d(), he().catch(() => null)]);
      } catch (u) {
        r.value = ae.errorMessage(u);
      } finally {
        E.value = "";
      }
    }
    let N = null;
    return e.onMounted(() => {
      d(), N = Pe((f) => {
        f.type === "changed" && f.scope === "notice" && !E.value && d();
      });
    }), e.onBeforeUnmount(() => N?.()), (f, u) => (e.openBlock(), e.createElementBlock("section", _N, [
      e.createElementVNode("div", BN, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(f.$t("推送失败记录")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(f.$t("{n} 条", { n: l.value })),
            1
            /* TEXT */
          )
        ]),
        u[1] || (u[1] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        l.value ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: "ss-btn sm primary",
          disabled: !!E.value || !a.value,
          title: a.value ? "" : f.$t("先配置并连接企业微信"),
          "data-test": "mm-push-retry-all",
          onClick: u[0] || (u[0] = (b) => y())
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(E.value === "all" ? "ri-loader-4-line spin" : "ri-send-plane-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(f.$t("全部重发")),
            1
            /* TEXT */
          )
        ], 8, SN)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createElementVNode(
        "p",
        wN,
        e.toDisplayString(f.$t("企微卡片没发出去的通知（系统内消息中心照常有）。常见原因：手机页服务没开、接收人不在企微应用可见范围。处理好原因后再重发。")),
        1
        /* TEXT */
      ),
      c.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 0,
          class: e.normalizeClass(["ss-note", c.value.failed ? "danger" : "ok"]),
          "data-test": "mm-push-result"
        },
        [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(c.value.failed ? "ri-error-warning-line" : "ri-checkbox-circle-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(f.$t("重发成功 {a} 条，仍失败 {b} 条", { a: c.value.sent, b: c.value.failed })),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      r.value ? (e.openBlock(), e.createElementBlock("p", DN, [
        u[2] || (u[2] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(r.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      !p.value.length && m.value ? (e.openBlock(), e.createElementBlock(
        "p",
        CN,
        e.toDisplayString(f.$t("没有发送失败的通知")),
        1
        /* TEXT */
      )) : p.value.length ? (e.openBlock(), e.createElementBlock("div", TN, [
        e.createElementVNode("table", IN, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(f.$t("时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(f.$t("接收人")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(f.$t("通知")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(f.$t("失败原因")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                MN,
                e.toDisplayString(f.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(p.value, (b) => (e.openBlock(), e.createElementBlock("tr", {
                key: b.id,
                "data-test": `mm-push-row-${b.id}`
              }, [
                e.createElementVNode(
                  "td",
                  jN,
                  e.toDisplayString(e.unref(Ae)(b.at)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  zN,
                  e.toDisplayString(b.toName),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(b.title),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  LN,
                  e.toDisplayString(b.error),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", FN, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !!E.value || !a.value,
                    "data-test": `mm-push-retry-${b.id}`,
                    onClick: (B) => y(b.id)
                  }, e.toDisplayString(E.value === b.id ? f.$t("发送中…") : f.$t("重发")), 9, PN)
                ])
              ], 8, AN))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ])) : e.createCommentVNode("v-if", !0),
      l.value > p.value.length ? (e.openBlock(), e.createElementBlock(
        "small",
        UN,
        e.toDisplayString(f.$t("只列出最近 {n} 条", { n: p.value.length })),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), RN = /* @__PURE__ */ de(ON, [["__scopeId", "data-v-f0a4a0e3"]]), qN = {
  class: "mm-sw",
  "data-test": "mm-wecom"
}, KN = { class: "mm-sp__head" }, HN = {
  key: 0,
  class: "ss-note danger"
}, WN = { class: "mm-sw__form" }, GN = { class: "ss-grid" }, YN = { class: "ss-field" }, JN = { class: "ss-field" }, QN = { class: "ss-field" }, ZN = {
  key: 0,
  class: "mm-sw__set"
}, XN = { class: "mm-sw__secret" }, xN = ["type", "placeholder"], e$ = ["title", "disabled"], t$ = { class: "ss-field" }, l$ = ["placeholder"], n$ = { class: "ss-muted" }, a$ = { class: "ss-actions" }, o$ = ["disabled"], s$ = ["disabled"], r$ = {
  class: "mm-sw__form",
  "data-test": "mm-webhook"
}, i$ = { class: "mm-sw__h" }, c$ = { class: "mm-sw__steps" }, d$ = { class: "ss-field" }, m$ = {
  key: 0,
  class: "mm-sw__set",
  "data-test": "mm-webhook-set"
}, u$ = ["placeholder"], p$ = { class: "ss-muted" }, v$ = { class: "ss-actions" }, k$ = ["disabled"], g$ = ["disabled"], y$ = ["disabled"], f$ = { class: "mm-sw__events" }, E$ = { class: "ss-table-wrap" }, N$ = { class: "ss-table" }, $$ = { class: "num" }, V$ = { class: "wrap" }, b$ = { class: "wrap" }, h$ = { class: "ss-muted" }, _$ = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsWecom",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(n, { emit: p }) {
    const l = n, m = p, E = t.t("标题 + 摘要 + 按钮"), r = [
      { event: t.t("发言待确认 / 未确认催办"), to: t.t("发言人"), card: E },
      { event: t.t("纪要待终审"), to: t.t("主持人"), card: E },
      { event: t.t("正式纪要已生成"), to: t.t("参会人"), card: t.t("会议主题 + 3 行摘要") },
      { event: t.t("执行方案待确认"), to: t.t("任务负责人"), card: t.t("任务名 + 截止") },
      { event: t.t("新任务待接收"), to: t.t("部门负责人"), card: t.t("任务名 + 截止") },
      { event: t.t("进度更新 / 到期 / 逾期提醒"), to: t.t("部门负责人（逾期同时通知任务负责人）"), card: E },
      { event: t.t("任务进度有更新 / 任务已完成"), to: t.t("任务负责人（可多位，每位都发）"), card: t.t("任务名 + 进度 / 说明") },
      { event: t.t("异议待复核"), to: t.t("任务负责人"), card: E },
      { event: t.t("调整后方案待确认"), to: t.t("部门负责人"), card: t.t("任务名 + 截止") },
      { event: t.t("待裁决"), to: t.t("项目负责人"), card: E },
      { event: t.t("裁决结果"), to: t.t("任务负责人、部门负责人"), card: E },
      { event: t.t("进度汇总报告"), to: t.t("任务负责人、项目负责人"), card: t.t("完成率 + 逾期数") },
      { event: t.t("总结报告待审核"), to: t.t("项目负责人"), card: E },
      { event: t.t("项目已归档"), to: t.t("项目成员"), card: t.t("项目已归档") }
    ], c = Me.useDialog(), a = Ve.useNotificationStore(), d = e.ref(!1), y = e.ref(""), N = e.ref(""), f = e.ref(null), u = e.reactive({ corpId: "", agentId: "", secret: "", cardBaseUrl: "" }), b = e.computed(() => !!pe.value?.wecomConnected), B = e.computed(() => pe.value?.pushChannel ?? (b.value ? "app" : null)), g = e.ref(""), v = e.ref(!1);
    async function $() {
      if (!v.value && !u.secret && l.settings.wecom.hasSecret)
        try {
          const S = await ee("wecom.secret.reveal");
          u.secret = S?.secret || "";
        } catch (S) {
          N.value = ae.errorMessage(S);
          return;
        }
      v.value = !v.value;
    }
    const T = e.ref(null), O = e.computed(() => !u.corpId.trim() && !u.agentId.trim()), D = e.computed(() => O.value ? !!(l.settings.wecom.corpId || l.settings.wecom.agentId || l.settings.wecom.hasSecret) : !!u.corpId.trim() && !!u.agentId.trim() && (l.settings.wecom.hasSecret || !!u.secret));
    e.watch(() => l.settings.wecom, (S) => {
      Object.assign(u, { corpId: S?.corpId ?? "", agentId: S?.agentId ?? "", secret: u.secret, cardBaseUrl: S?.cardBaseUrl ?? "" });
    }, { immediate: !0 });
    async function A() {
      if (!(O.value && !await c.confirm({
        title: t.t("断开企微"),
        message: t.t("清空企微配置后，通讯录不再从企微同步，通知只进系统内消息中心。确定吗？"),
        danger: !0
      }))) {
        d.value = !0, y.value = "save", N.value = "", f.value = null;
        try {
          const S = { corpId: u.corpId.trim(), agentId: u.agentId.trim(), cardBaseUrl: u.cardBaseUrl.trim() };
          u.secret && (S.secret = u.secret), await ee("wecom.save", S), O.value && (u.secret = "", v.value = !1), a.success(O.value ? t.t("已断开企微") : t.t("企微配置已保存")), m("saved"), await he().catch(() => null);
        } catch (S) {
          N.value = ae.errorMessage(S);
        } finally {
          d.value = !1, y.value = "";
        }
      }
    }
    async function I(S, q) {
      d.value = !0, y.value = S, N.value = "", T.value = null;
      try {
        await q();
      } catch (H) {
        T.value = { ok: !1, error: ae.errorMessage(H) };
      } finally {
        d.value = !1, y.value = "";
      }
    }
    function Y() {
      return I("hook", async () => {
        await ee("wecom.webhook.save", { url: g.value.trim() }), g.value = "", a.success(t.t("群机器人已保存")), m("saved"), await he().catch(() => null);
      });
    }
    function C() {
      return I("hookTest", async () => {
        const S = await ee("wecom.webhook.test");
        T.value = { ok: !!S?.ok, error: S?.error };
      });
    }
    async function F() {
      await c.confirm({ title: t.t("移除群机器人"), message: t.t("移除后通知不再发到企微群（自建应用照常）。确定吗？"), danger: !0 }) && await I("hook", async () => {
        await ee("wecom.webhook.save", { url: "" }), a.success(t.t("已移除群机器人")), m("saved"), await he().catch(() => null);
      });
    }
    async function V() {
      d.value = !0, y.value = "test", N.value = "", f.value = null;
      try {
        const S = await ee("wecom.test");
        f.value = { ok: !!S?.ok, error: S?.error }, await he().catch(() => null);
      } catch (S) {
        f.value = { ok: !1, error: ae.errorMessage(S) };
      } finally {
        d.value = !1, y.value = "";
      }
    }
    return (S, q) => (e.openBlock(), e.createElementBlock("div", qN, [
      e.createElementVNode("header", KN, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(S.$t("消息推送")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(S.$t("配置企业微信自建应用后，通讯录真实同步、14 类通知以卡片推到企微；没配置时用演示组织，通知只进系统内消息中心。卡片只放标题、摘要和按钮，长文在系统内看。")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(S.$t("配不了自建应用（要 CorpID、Secret 和企业可信 IP）时，可以只配一个「企微群机器人」：通知发到一个企微群里并点名提醒相关的人，见下方。")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode(
          "span",
          {
            class: e.normalizeClass(["ss-chip", B.value ? "ok" : "warn"]),
            "data-test": "mm-wecom-state"
          },
          e.toDisplayString(B.value === "app" ? S.$t("企微已连接") : B.value === "webhook" ? S.$t("群机器人已连接") : S.$t("未连接企微")),
          3
          /* TEXT, CLASS */
        )
      ]),
      N.value ? (e.openBlock(), e.createElementBlock("p", HN, [
        q[8] || (q[8] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(N.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      f.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 1,
          class: e.normalizeClass(["ss-note", f.value.ok ? "ok" : "danger"]),
          "data-test": "mm-wecom-test-result"
        },
        [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(f.value.ok ? "ri-checkbox-circle-line" : "ri-error-warning-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(f.value.ok ? S.$t("连接正常") : f.value.error || S.$t("连接失败")),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", WN, [
        e.createElementVNode("div", GN, [
          e.createElementVNode("label", YN, [
            q[9] || (q[9] = e.createElementVNode(
              "span",
              null,
              "CorpID",
              -1
              /* CACHED */
            )),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": q[0] || (q[0] = (H) => u.corpId = H),
                type: "text",
                autocomplete: "off",
                spellcheck: "false",
                "data-test": "mm-wecom-corp"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, u.corpId]
            ])
          ]),
          e.createElementVNode("label", JN, [
            q[10] || (q[10] = e.createElementVNode(
              "span",
              null,
              "AgentID",
              -1
              /* CACHED */
            )),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": q[1] || (q[1] = (H) => u.agentId = H),
                type: "text",
                autocomplete: "off",
                spellcheck: "false",
                "data-test": "mm-wecom-agent"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, u.agentId]
            ])
          ]),
          e.createElementVNode("label", QN, [
            e.createElementVNode("span", null, [
              q[11] || (q[11] = e.createTextVNode(
                "Secret ",
                -1
                /* CACHED */
              )),
              n.settings.wecom.hasSecret ? (e.openBlock(), e.createElementBlock(
                "em",
                ZN,
                e.toDisplayString(S.$t("已配置")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("span", XN, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": q[2] || (q[2] = (H) => u.secret = H),
                type: v.value ? "text" : "password",
                autocomplete: "new-password",
                spellcheck: "false",
                placeholder: n.settings.wecom.hasSecret ? S.$t("已保存，点右边的眼睛查看") : S.$t("应用的 Secret"),
                "data-test": "mm-wecom-secret"
              }, null, 8, xN), [
                [e.vModelDynamic, u.secret]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-sw__eye",
                title: v.value ? S.$t("隐藏") : S.$t("查看"),
                disabled: d.value,
                "data-test": "mm-wecom-secret-eye",
                onClick: $
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(v.value ? "ri-eye-off-line" : "ri-eye-line")
                  },
                  null,
                  2
                  /* CLASS */
                )
              ], 8, e$)
            ])
          ])
        ]),
        e.createElementVNode("label", t$, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(S.$t("卡片跳转地址前缀")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": q[3] || (q[3] = (H) => u.cardBaseUrl = H),
            type: "url",
            placeholder: S.$t("留空 = 用手机页服务的局域网地址，如 http://192.168.1.10:8260"),
            spellcheck: "false",
            "data-test": "mm-wecom-base"
          }, null, 8, l$), [
            [e.vModelText, u.cardBaseUrl]
          ])
        ]),
        e.createElementVNode(
          "p",
          n$,
          e.toDisplayString(S.$t("Secret 只保存在本机（系统加密存储），不会显示出来。卡片按钮会跳到「前缀 + 每人专属链接」，员工手机要能访问这个地址（同一局域网或可信域名）。CorpID 和 AgentID 都清空后保存 = 断开企微。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("div", a$, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: d.value || !D.value,
            "data-test": "mm-wecom-save",
            onClick: A
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(d.value && y.value === "save" ? "ri-loader-4-line spin" : "ri-save-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(S.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, o$),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: d.value || !n.settings.wecom.hasSecret && !b.value,
            "data-test": "mm-wecom-test",
            onClick: V
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(d.value && y.value === "test" ? "ri-loader-4-line spin" : "ri-plug-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(S.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, s$),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-profile",
            onClick: q[4] || (q[4] = (H) => e.unref(De)(e.unref(je).profile))
          }, [
            e.createTextVNode(
              e.toDisplayString(S.$t("打开企微·我的企业")) + " ",
              1
              /* TEXT */
            ),
            q[12] || (q[12] = e.createElementVNode(
              "i",
              { class: "ri-external-link-line" },
              null,
              -1
              /* CACHED */
            ))
          ]),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-apps",
            onClick: q[5] || (q[5] = (H) => e.unref(De)(e.unref(je).apps))
          }, [
            e.createTextVNode(
              e.toDisplayString(S.$t("打开企微·应用管理")) + " ",
              1
              /* TEXT */
            ),
            q[13] || (q[13] = e.createElementVNode(
              "i",
              { class: "ri-external-link-line" },
              null,
              -1
              /* CACHED */
            ))
          ])
        ])
      ]),
      e.createElementVNode("section", r$, [
        e.createElementVNode("h4", i$, [
          e.createTextVNode(
            e.toDisplayString(S.$t("企微群机器人")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(S.$t("没有自建应用时用：通知发到一个企微群里，并点名提醒要处理的人")),
            1
            /* TEXT */
          ),
          q[15] || (q[15] = e.createTextVNode()),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-webhook-doc",
            onClick: q[6] || (q[6] = (H) => e.unref(De)(e.unref(je).webhookDoc))
          }, [
            e.createTextVNode(
              e.toDisplayString(S.$t("查看企微官方说明")) + " ",
              1
              /* TEXT */
            ),
            q[14] || (q[14] = e.createElementVNode(
              "i",
              { class: "ri-external-link-line" },
              null,
              -1
              /* CACHED */
            ))
          ])
        ]),
        e.createElementVNode("ol", c$, [
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(S.$t("在企业微信里打开要接收通知的内部群，点右上角「…」")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(S.$t("选「消息推送」（旧版叫「群机器人」）→「添加」→ 新建一个，名字可以叫「会议助手」")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(S.$t("复制生成的 Webhook 地址，粘贴到下面保存，再点「测试发送」看群里有没有收到")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", d$, [
          e.createElementVNode("span", null, [
            e.createTextVNode(
              e.toDisplayString(S.$t("Webhook 地址")) + " ",
              1
              /* TEXT */
            ),
            n.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock(
              "em",
              m$,
              e.toDisplayString(S.$t("已配置")) + " " + e.toDisplayString(n.settings.wecom.webhookMasked),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": q[7] || (q[7] = (H) => g.value = H),
            type: "password",
            autocomplete: "off",
            spellcheck: "false",
            placeholder: n.settings.wecom.hasWebhook ? S.$t("已配置，要换地址再粘贴") : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
            "data-test": "mm-webhook-url"
          }, null, 8, u$), [
            [e.vModelText, g.value]
          ])
        ]),
        e.createElementVNode(
          "p",
          p$,
          e.toDisplayString(S.$t("地址里的 key 等于发消息的凭据，只保存在本机（系统加密存储），不会显示出来。配了自建应用时通知发给个人，群机器人不再发。群消息里的按钮不带个人令牌：手机上打开过自己专属链接的人点了能直接进入。每个机器人每分钟最多发 20 条，同一事件的几个人合成一条。")),
          1
          /* TEXT */
        ),
        T.value ? (e.openBlock(), e.createElementBlock(
          "p",
          {
            key: 0,
            class: e.normalizeClass(["ss-note", T.value.ok ? "ok" : "danger"]),
            "data-test": "mm-webhook-result"
          },
          [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(T.value.ok ? "ri-checkbox-circle-line" : "ri-error-warning-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(T.value.ok ? S.$t("已发到群里，请到企微群里看一眼") : T.value.error || S.$t("发送失败")),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", v$, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: d.value || !g.value.trim(),
            "data-test": "mm-webhook-save",
            onClick: Y
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(d.value && y.value === "hook" ? "ri-loader-4-line spin" : "ri-save-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(S.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, k$),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: d.value || !n.settings.wecom.hasWebhook,
            "data-test": "mm-webhook-test",
            onClick: C
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(d.value && y.value === "hookTest" ? "ri-loader-4-line spin" : "ri-send-plane-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(S.$t("测试发送")),
              1
              /* TEXT */
            )
          ], 8, g$),
          n.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-btn",
            disabled: d.value,
            "data-test": "mm-webhook-remove",
            onClick: F
          }, [
            q[16] || (q[16] = e.createElementVNode(
              "i",
              { class: "ri-delete-bin-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(S.$t("移除")),
              1
              /* TEXT */
            )
          ], 8, y$)) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      e.createVNode(RN),
      e.createElementVNode("section", f$, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(S.$t("14 类通知")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(S.$t("只发提醒，不改任何状态")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", E$, [
          e.createElementVNode("table", N$, [
            e.createElementVNode("thead", null, [
              e.createElementVNode("tr", null, [
                q[17] || (q[17] = e.createElementVNode(
                  "th",
                  null,
                  "#",
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(S.$t("事件")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(S.$t("接收人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(S.$t("卡片内容")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode("tbody", null, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(r, (H, ne) => e.createElementVNode("tr", { key: ne }, [
                  e.createElementVNode(
                    "td",
                    $$,
                    e.toDisplayString(ne + 1),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(H.event),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    V$,
                    e.toDisplayString(H.to),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    b$,
                    e.toDisplayString(H.card),
                    1
                    /* TEXT */
                  )
                ])),
                64
                /* STABLE_FRAGMENT */
              ))
            ])
          ])
        ]),
        e.createElementVNode(
          "p",
          h$,
          e.toDisplayString(S.$t("提醒周期（发言确认超时、到期提前、进度跟踪、周报）在「参数设置」里改。")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), B$ = /* @__PURE__ */ de(_$, [["__scopeId", "data-v-c940056b"]]), S$ = {
  adminIds: [],
  projectCreatorIds: [],
  confirmTimeoutHours: 24,
  dueRemindDays: 1,
  trackCycleDays: 7,
  reportCycleDays: 7,
  wecom: { corpId: "", agentId: "", hasSecret: !1 },
  // 声纹认人门槛：2026-11-16 用真实 67 分钟会议录音实测，同一会议室不同人之间余弦最高 0.53、本人 0.67~0.77，取 0.55
  ai: { asr: "local", voiceprintThreshold: 0.55 }
}, w$ = {
  class: "mm-spa",
  "data-test": "mm-params"
}, D$ = { class: "mm-sp__head" }, C$ = {
  key: 0,
  class: "ss-note danger"
}, T$ = { class: "mm-spa__list" }, I$ = { class: "mm-spa__num" }, M$ = ["onUpdate:modelValue", "min", "max", "aria-label", "data-test"], A$ = {
  key: 1,
  class: "ss-note warn"
}, j$ = { class: "ss-actions" }, z$ = ["disabled"], L$ = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsParams",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(n, { emit: p }) {
    const l = [
      { key: "confirmTimeoutHours", title: t.t("发言确认超时"), hint: t.t("发言人超过这么久没确认，就催办一次（不改状态）"), unit: t.t("小时"), min: 1, max: 720 },
      { key: "dueRemindDays", title: t.t("到期提前提醒"), hint: t.t("任务截止前几天提醒部门负责人"), unit: t.t("天"), min: 0, max: 30 },
      { key: "trackCycleDays", title: t.t("进度跟踪周期"), hint: t.t("多久提醒部门负责人更新一次进度"), unit: t.t("天"), min: 1, max: 90 },
      { key: "reportCycleDays", title: t.t("周报周期"), hint: t.t("多久给任务负责人和项目负责人发一份进度汇总报告"), unit: t.t("天"), min: 1, max: 90 }
    ], m = n, E = p, r = Ve.useNotificationStore(), c = e.ref(!1), a = e.ref(""), d = e.reactive({ confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7 }), y = e.computed(() => l.some((B) => Number(d[B.key]) !== m.settings[B.key])), N = e.computed(() => {
      for (const B of l) {
        const g = Number(d[B.key]);
        if (!Number.isInteger(g) || g < B.min || g > B.max) return t.t("「{t}」要填 {a}～{b} 之间的整数", { t: B.title, a: B.min, b: B.max });
      }
      return "";
    });
    function f() {
      for (const B of l) d[B.key] = m.settings[B.key];
    }
    function u() {
      for (const B of l) d[B.key] = S$[B.key];
    }
    e.watch(() => m.settings, f, { immediate: !0 });
    async function b() {
      c.value = !0, a.value = "";
      try {
        const B = Object.fromEntries(l.map((v) => [v.key, Number(d[v.key])])), g = await ee("settings.save", { patch: B });
        r.success(t.t("参数已保存")), E("saved", g);
      } catch (B) {
        a.value = ae.errorMessage(B);
      } finally {
        c.value = !1;
      }
    }
    return (B, g) => (e.openBlock(), e.createElementBlock("div", w$, [
      e.createElementVNode("header", D$, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(B.$t("参数设置")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(B.$t("催办与提醒周期。提醒只推消息，不改任何状态；逾期是任务上的标记，不是状态。")),
            1
            /* TEXT */
          )
        ])
      ]),
      a.value ? (e.openBlock(), e.createElementBlock("p", C$, [
        g[0] || (g[0] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(a.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("ul", T$, [
        (e.openBlock(), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(l, (v) => e.createElementVNode("li", {
            key: v.key
          }, [
            e.createElementVNode("div", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(v.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(v.hint),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("label", I$, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": ($) => d[v.key] = $,
                type: "number",
                min: v.min,
                max: v.max,
                step: "1",
                "aria-label": v.title,
                "data-test": `mm-param-${v.key}`
              }, null, 8, M$), [
                [
                  e.vModelText,
                  d[v.key],
                  void 0,
                  { number: !0 }
                ]
              ]),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(v.unit),
                1
                /* TEXT */
              )
            ])
          ])),
          64
          /* STABLE_FRAGMENT */
        ))
      ]),
      N.value ? (e.openBlock(), e.createElementBlock("p", A$, [
        g[1] || (g[1] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(N.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", j$, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: c.value || !y.value || !!N.value,
          "data-test": "mm-params-save",
          onClick: b
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(c.value ? "ri-loader-4-line spin" : "ri-save-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(B.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, z$),
        y.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: f
          },
          e.toDisplayString(B.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-link",
            onClick: u
          },
          e.toDisplayString(B.$t("恢复默认")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), F$ = /* @__PURE__ */ de(L$, [["__scopeId", "data-v-ae3507ae"]]), cl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:qrcode"];
if (!cl) throw new Error("宿主模块未就绪：npm:qrcode");
const dl = cl.default, P$ = {
  class: "mm-sm",
  "data-test": "mm-mobile-settings"
}, U$ = { class: "mm-sp__head" }, O$ = {
  key: 0,
  class: "ss-note danger"
}, R$ = { class: "mm-sm__svc" }, q$ = { class: "mm-sm__addr" }, K$ = {
  key: 0,
  class: "mono"
}, H$ = {
  key: 1,
  class: "muted"
}, W$ = { class: "ss-muted" }, G$ = { class: "mm-sm__tools" }, Y$ = { class: "mm-sm__qr" }, J$ = { class: "mm-search" }, Q$ = ["placeholder", "aria-label"], Z$ = { class: "ss-table-wrap" }, X$ = { class: "ss-table" }, x$ = { class: "num" }, eV = { key: 0 }, tV = {
  colspan: "4",
  class: "mm-sm__empty"
}, lV = { class: "mm-sm__link" }, nV = { class: "mono" }, aV = ["src", "alt"], oV = {
  key: 1,
  class: "ss-muted"
}, sV = { class: "num" }, rV = ["disabled", "title", "data-test", "onClick"], iV = ["disabled", "data-test", "onClick"], cV = { class: "mm-sm__foot" }, dV = ["aria-label"], mV = ["disabled", "aria-label"], uV = ["onClick"], pV = ["disabled", "aria-label"], vV = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsMobile",
  props: {
    people: {},
    depts: {}
  },
  setup(n) {
    const p = n, l = Me.useDialog(), m = Ve.useNotificationStore(), E = e.ref({ running: !!pe.value?.mobile.running, url: pe.value?.mobile.url }), r = e.ref(""), c = e.ref(""), a = e.ref(""), d = e.ref(1), y = e.ref(!1), N = e.reactive({}), f = e.reactive({}), u = (D) => p.depts.find((A) => A.id === D)?.name || "", b = e.computed(() => p.people.filter((D) => !D.left && wt(D, u(D.deptId), a.value))), B = e.computed(() => tl(b.value, d.value, 10));
    e.watch(a, () => {
      d.value = 1;
    });
    async function g() {
      try {
        const D = await ee("mobile.status");
        D && (E.value = { running: !!D.running, url: D.url });
      } catch (D) {
        c.value = ae.errorMessage(D);
      }
    }
    async function v(D) {
      !N[D] || f[D] || (f[D] = await dl.toDataURL(N[D], { margin: 1, width: 240 }).catch(() => ""));
    }
    async function $(D) {
      r.value = D.id, c.value = "";
      try {
        if (!N[D.id]) {
          const A = pt(await ee("mobile.link", { personId: D.id }));
          if (!A) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          N[D.id] = A;
        }
        y.value && await v(D.id), await vt(N[D.id]) && m.success(t.t("已复制 {name} 的专属链接", { name: D.name }));
      } catch (A) {
        c.value = ae.errorMessage(A);
      } finally {
        r.value = "";
      }
    }
    async function T(D) {
      if (await l.confirm({
        title: t.t("重置专属链接"),
        message: t.t("重置后 {name} 的旧链接立即失效（包括已发出的企微卡片按钮），需要把新链接重新发给本人。确定吗？", { name: D.name }),
        danger: !0,
        confirmLabel: t.t("重置")
      })) {
        r.value = D.id, c.value = "";
        try {
          const I = pt(await ee("mobile.link", { personId: D.id, reset: !0 }));
          if (!I) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          N[D.id] = I, delete f[D.id], y.value && await v(D.id), m.success(t.t("已重置 {name} 的专属链接", { name: D.name }));
        } catch (I) {
          c.value = ae.errorMessage(I);
        } finally {
          r.value = "";
        }
      }
    }
    e.watch(y, (D) => {
      D && Object.keys(N).forEach((A) => {
        v(A);
      });
    });
    let O = null;
    return e.onMounted(() => {
      g(), O = Pe((D) => {
        D.type === "mobile" && (E.value = { running: D.running, url: D.url }, D.running || (Object.keys(N).forEach((A) => delete N[A]), Object.keys(f).forEach((A) => delete f[A])));
      });
    }), e.onBeforeUnmount(() => O?.()), (D, A) => (e.openBlock(), e.createElementBlock("div", P$, [
      e.createElementVNode("header", U$, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(D.$t("手机端")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(D.$t("在本机开一个手机页服务，同一局域网里的手机用浏览器打开。每个人一个带令牌的专属链接（等同企微免登），功能与电脑端一致，另有声纹采集页；企微卡片的按钮也跳到这里。")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode(
          "span",
          {
            class: e.normalizeClass(["ss-chip", E.value.running ? "ok" : ""]),
            "data-test": "mm-mobile-settings-state"
          },
          e.toDisplayString(E.value.running ? D.$t("运行中") : D.$t("未开启")),
          3
          /* TEXT, CLASS */
        )
      ]),
      c.value ? (e.openBlock(), e.createElementBlock("p", O$, [
        A[5] || (A[5] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(c.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", R$, [
        e.createElementVNode("div", q$, [
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(D.$t("局域网地址")),
            1
            /* TEXT */
          ),
          E.value.running && E.value.url ? (e.openBlock(), e.createElementBlock(
            "b",
            K$,
            e.toDisplayString(E.value.url),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock(
            "b",
            H$,
            e.toDisplayString(D.$t("服务未开启")),
            1
            /* TEXT */
          ))
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn",
          "data-test": "mm-mobile-goto-home",
          onClick: A[0] || (A[0] = (I) => e.unref(tt)("home"))
        }, [
          A[6] || (A[6] = e.createElementVNode(
            "i",
            { class: "ri-home-4-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(D.$t("到首页开关服务、扫码")),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode(
        "p",
        W$,
        e.toDisplayString(D.$t("专属链接只发给本人，泄露了可以让管理员重置。")),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", G$, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(D.$t("每人专属链接")),
          1
          /* TEXT */
        ),
        A[8] || (A[8] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", Y$, [
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": A[1] || (A[1] = (I) => y.value = I),
              type: "checkbox",
              "data-test": "mm-mobile-qr"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelCheckbox, y.value]
          ]),
          e.createTextVNode(
            e.toDisplayString(D.$t("同时显示二维码")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", J$, [
          A[7] || (A[7] = e.createElementVNode(
            "i",
            {
              class: "ri-search-line",
              "aria-hidden": "true"
            },
            null,
            -1
            /* CACHED */
          )),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": A[2] || (A[2] = (I) => a.value = I),
            type: "search",
            placeholder: D.$t("搜索员工"),
            "aria-label": D.$t("搜索员工")
          }, null, 8, Q$), [
            [e.vModelText, a.value]
          ])
        ])
      ]),
      e.createElementVNode("div", Z$, [
        e.createElementVNode("table", X$, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(D.$t("员工")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(D.$t("部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(D.$t("专属链接")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                x$,
                e.toDisplayString(D.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            B.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", eV, [
              e.createElementVNode(
                "td",
                tV,
                e.toDisplayString(D.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(B.value.rows, (I) => (e.openBlock(), e.createElementBlock("tr", {
                key: I.id
              }, [
                e.createElementVNode("td", null, [
                  e.createVNode(Ze, {
                    name: I.name
                  }, null, 8, ["name"])
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(u(I.deptId) || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", lV, [
                  N[I.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode(
                        "span",
                        nV,
                        e.toDisplayString(N[I.id]),
                        1
                        /* TEXT */
                      ),
                      y.value && f[I.id] ? (e.openBlock(), e.createElementBlock("img", {
                        key: 0,
                        src: f[I.id],
                        alt: D.$t("{name} 的专属链接二维码", { name: I.name }),
                        width: "120",
                        height: "120"
                      }, null, 8, aV)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock("span", oV, "—"))
                ]),
                e.createElementVNode("td", sV, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !E.value.running || r.value === I.id,
                    title: E.value.running ? "" : D.$t("先开启手机页服务"),
                    "data-test": `mm-mobile-link-${I.id}`,
                    onClick: (Y) => $(I)
                  }, e.toDisplayString(N[I.id] ? D.$t("复制链接") : D.$t("生成并复制")), 9, rV),
                  N[I.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      A[9] || (A[9] = e.createElementVNode(
                        "span",
                        {
                          class: "mm-sm__sep",
                          "aria-hidden": "true"
                        },
                        "·",
                        -1
                        /* CACHED */
                      )),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-link danger",
                        disabled: r.value === I.id,
                        "data-test": `mm-mobile-reset-${I.id}`,
                        onClick: (Y) => T(I)
                      }, e.toDisplayString(D.$t("重置")), 9, iV)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ]))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ]),
      e.createElementVNode("footer", cV, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(D.$t("共 {n} 人", { n: b.value.length })),
          1
          /* TEXT */
        ),
        A[12] || (A[12] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        B.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": D.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: B.value.page <= 1,
            "aria-label": D.$t("上一页"),
            onClick: A[3] || (A[3] = (I) => d.value = B.value.page - 1)
          }, [...A[10] || (A[10] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, mV),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(B.value.pages, (I) => (e.openBlock(), e.createElementBlock("button", {
              key: I,
              type: "button",
              class: e.normalizeClass({ on: I === B.value.page }),
              onClick: (Y) => d.value = I
            }, e.toDisplayString(I), 11, uV))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: B.value.page >= B.value.pages,
            "aria-label": D.$t("下一页"),
            onClick: A[4] || (A[4] = (I) => d.value = B.value.page + 1)
          }, [...A[11] || (A[11] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, pV)
        ], 8, dV)) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), kV = /* @__PURE__ */ de(vV, [["__scopeId", "data-v-cee4d1a1"]]), gV = {
  class: "mm-sd",
  "data-test": "mm-demo"
}, yV = { class: "mm-sp__head" }, fV = {
  key: 0,
  class: "ss-note danger"
}, EV = { class: "ss-note warn" }, NV = { class: "mm-sd__cards" }, $V = { class: "mm-sd__card" }, VV = ["disabled"], bV = { class: "mm-sd__card" }, hV = ["disabled"], _V = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsDemo",
  emits: ["changed"],
  setup(n, { emit: p }) {
    const l = p, m = Me.useDialog(), E = Ve.useNotificationStore(), r = e.ref(!1), c = e.ref(""), a = e.ref("");
    async function d(f, u) {
      r.value = !0, c.value = f, a.value = "";
      try {
        await ee(f === "load" ? "demo.load" : "demo.clear"), await he().catch(() => null), E.success(u), l("changed");
      } catch (b) {
        a.value = ae.errorMessage(b);
      } finally {
        r.value = !1, c.value = "";
      }
    }
    async function y() {
      await m.confirm({
        title: t.t("载入演示数据"),
        message: t.t("载入演示组织和示例项目？工作台里已有正式数据时，请先确认不会和演示数据混在一起。"),
        confirmLabel: t.t("载入")
      }) && await d("load", t.t("演示数据已载入"));
    }
    async function N() {
      await m.confirm({
        title: t.t("清空数据"),
        message: t.t("删除全部项目、会议（含上传的文件）、任务和通知，不能撤销；组织、声纹与系统设置保留。确定清空吗？"),
        confirmLabel: t.t("清空"),
        danger: !0
      }) && await d("clear", t.t("数据已清空"));
    }
    return (f, u) => (e.openBlock(), e.createElementBlock("div", gV, [
      e.createElementVNode("header", yV, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(f.$t("演示数据")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(f.$t("一键载入演示组织（20 人、6 个部门）和 3 个项目，以及若干会议、任务、异议，与原型同名，用来演示完整闭环或培训；也可以一键清空。")),
            1
            /* TEXT */
          )
        ])
      ]),
      a.value ? (e.openBlock(), e.createElementBlock("p", fV, [
        u[0] || (u[0] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(a.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("p", EV, [
        u[1] || (u[1] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(f.$t("演示数据和正式数据在同一个工作台里。正式使用前请先清空演示数据；清空不能撤销。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("div", NV, [
        e.createElementVNode("section", $V, [
          u[2] || (u[2] = e.createElementVNode(
            "i",
            {
              class: "ri-database-2-line",
              "aria-hidden": "true"
            },
            null,
            -1
            /* CACHED */
          )),
          e.createElementVNode("div", null, [
            e.createElementVNode(
              "strong",
              null,
              e.toDisplayString(f.$t("载入演示数据")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(f.$t("载入后右上角「当前身份」可以切到任意演示人员，看每个角色的按钮")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: r.value,
            "data-test": "mm-demo-load",
            onClick: y
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(r.value && c.value === "load" ? "ri-loader-4-line spin" : "ri-download-2-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(f.$t("载入")),
              1
              /* TEXT */
            )
          ], 8, VV)
        ]),
        e.createElementVNode("section", bV, [
          u[3] || (u[3] = e.createElementVNode(
            "i",
            {
              class: "ri-delete-bin-6-line danger",
              "aria-hidden": "true"
            },
            null,
            -1
            /* CACHED */
          )),
          e.createElementVNode("div", null, [
            e.createElementVNode(
              "strong",
              null,
              e.toDisplayString(f.$t("清空数据")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(f.$t("删除全部项目、会议（含上传的文件）、任务和通知；组织、声纹与系统设置保留")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn danger",
            disabled: r.value,
            "data-test": "mm-demo-clear",
            onClick: N
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(r.value && c.value === "clear" ? "ri-loader-4-line spin" : "ri-delete-bin-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(f.$t("清空")),
              1
              /* TEXT */
            )
          ], 8, hV)
        ])
      ])
    ]));
  }
}), BV = /* @__PURE__ */ de(_V, [["__scopeId", "data-v-2c906f2d"]]), SV = {
  class: "mm-settings",
  "data-test": "mm-settings-tab"
}, wV = { class: "mm-pagehead" }, DV = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-settings-denied"
}, CV = {
  key: 1,
  class: "mm-settings__grid"
}, TV = ["aria-label"], IV = ["aria-current", "data-test", "onClick"], MV = { class: "mm-settings__panel" }, AV = {
  key: 0,
  class: "ss-note danger"
}, jV = {
  key: 1,
  class: "ss-muted"
}, zV = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsTab",
  setup(n, { expose: p }) {
    const l = [
      { key: "voiceprint", title: t.t("声纹库"), sub: t.t("采集链接与采集情况") },
      { key: "org", title: t.t("通讯录同步"), sub: t.t("企微部门与成员") },
      { key: "roles", title: t.t("角色权限"), sub: t.t("管理员与可创建项目人员") },
      { key: "ai", title: t.t("AI 能力配置"), sub: t.t("转写、声纹、方案、总结") },
      { key: "wecom", title: t.t("消息推送"), sub: t.t("14 类企微通知") },
      { key: "params", title: t.t("参数设置"), sub: t.t("催办与提醒周期") },
      { key: "mobile", title: t.t("手机端"), sub: t.t("手机页服务与专属链接") },
      { key: "demo", title: t.t("演示数据"), sub: t.t("载入或清空演示组织与项目") }
    ], m = e.ref("voiceprint");
    e.watch(It, (T) => {
      T && l.some((O) => O.key === T) && (m.value = T), T && (It.value = "");
    }, { immediate: !0 });
    const E = e.ref(null), r = e.ref([]), c = e.ref([]), a = e.ref(0), d = e.ref(""), y = e.computed(() => !!pe.value?.me.isAdmin);
    async function N() {
      try {
        E.value = await ee("settings.get"), d.value = "";
      } catch (T) {
        d.value = ae.errorMessage(T);
      }
    }
    async function f() {
      try {
        const T = await ee("people.list");
        r.value = T?.people ?? [], c.value = T?.depts ?? [];
      } catch (T) {
        d.value = ae.errorMessage(T);
      }
    }
    let u = 0;
    async function b() {
      u = Date.now(), a.value += 1, await Promise.all([N(), f(), he().catch(() => null)]);
    }
    async function B(T) {
      T && typeof T == "object" && "adminIds" in T ? E.value = T : await N(), await he().catch(() => null);
    }
    let g = null, v = null;
    e.onMounted(() => {
      y.value && b(), v = Pe((T) => {
        T.type !== "changed" || !["all", "org", "settings"].includes(T.scope) || (g && clearTimeout(g), g = setTimeout(() => {
          g = null, y.value && b();
        }, 300));
      });
    }), e.watch(y, (T) => {
      T && !E.value && b();
    });
    function $() {
      g || !y.value || Date.now() - u < 800 || (g = setTimeout(() => {
        g = null, b();
      }, 300));
    }
    return p({ refresh: $ }), e.onBeforeUnmount(() => {
      v?.(), g && clearTimeout(g);
    }), (T, O) => (e.openBlock(), e.createElementBlock("div", SV, [
      e.createElementVNode("header", wV, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(T.$t("系统设置")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(T.$t("仅管理员可见")),
          1
          /* TEXT */
        )
      ]),
      y.value ? (e.openBlock(), e.createElementBlock("div", CV, [
        e.createElementVNode("nav", {
          class: "mm-smenu",
          "aria-label": T.$t("设置项")
        }, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(l, (D) => e.createElementVNode("button", {
              key: D.key,
              type: "button",
              class: e.normalizeClass({ on: m.value === D.key }),
              "aria-current": m.value === D.key ? "page" : void 0,
              "data-test": `mm-settings-menu-${D.key}`,
              onClick: (A) => m.value = D.key
            }, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(D.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(D.sub),
                1
                /* TEXT */
              )
            ], 10, IV)),
            64
            /* STABLE_FRAGMENT */
          ))
        ], 8, TV),
        e.createElementVNode("section", MV, [
          d.value ? (e.openBlock(), e.createElementBlock("p", AV, [
            O[0] || (O[0] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(d.value),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          !E.value && !d.value ? (e.openBlock(), e.createElementBlock(
            "p",
            jV,
            e.toDisplayString(T.$t("加载中…")),
            1
            /* TEXT */
          )) : E.value ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 2 },
            [
              m.value === "voiceprint" ? (e.openBlock(), e.createBlock(s1, {
                key: 0,
                people: r.value,
                depts: c.value,
                "refresh-seq": a.value
              }, null, 8, ["people", "depts", "refresh-seq"])) : m.value === "org" ? (e.openBlock(), e.createBlock(R1, {
                key: 1,
                people: r.value,
                depts: c.value,
                onChanged: b
              }, null, 8, ["people", "depts"])) : m.value === "roles" ? (e.openBlock(), e.createBlock(tE, {
                key: 2,
                settings: E.value,
                people: r.value,
                depts: c.value,
                onSaved: B
              }, null, 8, ["settings", "people", "depts"])) : m.value === "ai" ? (e.openBlock(), e.createBlock(hN, {
                key: 3,
                settings: E.value,
                onSaved: B
              }, null, 8, ["settings"])) : m.value === "wecom" ? (e.openBlock(), e.createBlock(B$, {
                key: 4,
                settings: E.value,
                onSaved: B
              }, null, 8, ["settings"])) : m.value === "params" ? (e.openBlock(), e.createBlock(F$, {
                key: 5,
                settings: E.value,
                onSaved: B
              }, null, 8, ["settings"])) : m.value === "mobile" ? (e.openBlock(), e.createBlock(kV, {
                key: 6,
                people: r.value,
                depts: c.value
              }, null, 8, ["people", "depts"])) : (e.openBlock(), e.createBlock(BV, {
                key: 7,
                onChanged: b
              }))
            ],
            64
            /* STABLE_FRAGMENT */
          )) : e.createCommentVNode("v-if", !0)
        ])
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        DV,
        e.toDisplayString(T.$t("只有管理员可以查看和修改系统设置。如需调整，请联系管理员。")),
        1
        /* TEXT */
      ))
    ]));
  }
}), LV = /* @__PURE__ */ de(zV, [["__scopeId", "data-v-0fcda9a3"]]), FV = { class: "mm-mob__bar" }, PV = { class: "mm-mob__visual" }, UV = ["title"], OV = ["src", "alt"], RV = {
  key: 1,
  class: "mm-mob__qr-ph"
}, qV = {
  key: 1,
  class: "mm-mob__idle-ico",
  "aria-hidden": "true"
}, KV = { class: "mm-mob__info" }, HV = { class: "mm-mob__top" }, WV = { class: "mm-mob__title" }, GV = { class: "mm-mob__pill" }, YV = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, JV = {
  key: 1,
  class: "muted"
}, QV = {
  key: 0,
  class: "mm-mob__pill info",
  "data-test": "mm-mobile-public"
}, ZV = {
  key: 0,
  class: "mm-mob__desc"
}, XV = { class: "mm-mob__note" }, xV = { class: "mm-mob__ops" }, eb = ["disabled"], tb = ["disabled"], lb = {
  key: 0,
  class: "ss-note danger mm-mob__strip"
}, nb = {
  key: 1,
  class: "ss-note warn mm-mob__lan mm-mob__strip",
  "data-test": "mm-mobile-lan"
}, ab = { class: "mm-card__head" }, ob = ["disabled"], sb = ["disabled"], rb = {
  key: 0,
  class: "ss-note danger"
}, ib = { class: "mm-mob__addr" }, cb = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, db = {
  key: 1,
  class: "muted"
}, mb = {
  key: 1,
  class: "mm-mob__qr"
}, ub = ["src", "alt"], pb = {
  key: 1,
  class: "mm-mob__qr-ph"
}, vb = { class: "mm-mob__qr-text" }, kb = { class: "mm-mob__qr-acts" }, gb = {
  key: 2,
  class: "ss-note warn mm-mob__lan",
  "data-test": "mm-mobile-lan"
}, yb = {
  key: 3,
  class: "ss-note info",
  "data-test": "mm-mobile-public"
}, fb = { class: "mm-mob__note" }, Eb = { class: "mm-mob-modal__box" }, Nb = { class: "mm-mob-modal__head" }, $b = ["src", "alt"], Vb = {
  key: 0,
  class: "mono"
}, bb = /* @__PURE__ */ e.defineComponent({
  __name: "MobileAccessCard",
  props: {
    compact: { type: Boolean }
  },
  setup(n) {
    const p = Ve.useNotificationStore(), l = e.ref({ ...pe.value?.mobile ?? {}, running: !!pe.value?.mobile.running }), m = e.ref(!1), E = e.ref(""), r = e.ref(""), c = e.ref(""), a = e.ref(!1), d = e.computed(() => pe.value?.me?.person ?? null), y = e.computed(() => !!pe.value?.me?.isAdmin);
    async function N() {
      if (r.value = "", c.value = "", a.value = !1, !(!l.value.running || !d.value))
        try {
          const v = pt(await ee("mobile.link", {}));
          if (!v) return;
          r.value = v, c.value = await dl.toDataURL(v, { margin: 1, width: 264 }).catch(() => "");
        } catch (v) {
          E.value = ae.errorMessage(v);
        }
    }
    async function f() {
      try {
        const v = await ee("mobile.status");
        v && (l.value = { ...v, running: !!v.running });
      } catch (v) {
        E.value = ae.errorMessage(v);
      }
    }
    async function u(v) {
      m.value = !0, E.value = "";
      try {
        const $ = await ee(v ? "mobile.start" : "mobile.stop");
        $ && typeof $ == "object" && "running" in $ ? l.value = { ...$, running: !!$.running } : await f(), p.success(v ? t.t("手机页服务已开启") : t.t("手机页服务已停止"));
      } catch ($) {
        E.value = ae.errorMessage($);
      } finally {
        m.value = !1;
      }
    }
    async function b() {
      r.value && await vt(r.value) && p.success(t.t("已复制专属链接"));
    }
    function B(v) {
      v.key === "Escape" && a.value && (a.value = !1);
    }
    e.watch(() => [l.value.running, l.value.url, d.value?.id], () => {
      N();
    });
    let g = null;
    return e.onMounted(() => {
      f().then(N), g = Pe((v) => {
        v.type === "mobile" && (l.value = { ...l.value, running: v.running, url: v.url }, pe.value && (pe.value.mobile = { ...pe.value.mobile, running: v.running, url: v.url }), f());
      }), document.addEventListener("keydown", B);
    }), e.onBeforeUnmount(() => {
      g?.(), document.removeEventListener("keydown", B);
    }), (v, $) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        class: e.normalizeClass(["mm-card mm-mob", { "mm-mob--compact": n.compact }]),
        "data-test": "mm-mobile"
      },
      [
        n.compact ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 0 },
          [
            e.createElementVNode("div", FV, [
              e.createElementVNode("div", PV, [
                l.value.running ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    c.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-mob__qr-btn",
                      title: v.$t("用手机扫码打开"),
                      onClick: $[0] || ($[0] = (T) => a.value = !0)
                    }, [
                      e.createElementVNode("img", {
                        src: c.value,
                        alt: v.$t("我的手机端专属链接二维码"),
                        width: "84",
                        height: "84",
                        "data-test": "mm-mobile-qr"
                      }, null, 8, OV),
                      $[9] || ($[9] = e.createElementVNode(
                        "span",
                        {
                          class: "mm-mob__qr-zoom",
                          "aria-hidden": "true"
                        },
                        [
                          e.createElementVNode("i", { class: "ri-zoom-in-line" })
                        ],
                        -1
                        /* CACHED */
                      ))
                    ], 8, UV)) : (e.openBlock(), e.createElementBlock("span", RV, [...$[10] || ($[10] = [
                      e.createElementVNode(
                        "i",
                        { class: "ri-loader-4-line spin" },
                        null,
                        -1
                        /* CACHED */
                      )
                    ])]))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : (e.openBlock(), e.createElementBlock("span", qV, [...$[11] || ($[11] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-smartphone-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])]))
              ]),
              e.createElementVNode("div", KV, [
                e.createElementVNode("div", HV, [
                  e.createElementVNode("span", WV, [
                    $[12] || ($[12] = e.createElementVNode(
                      "span",
                      {
                        class: "mm-mob__badge-ico",
                        "aria-hidden": "true"
                      },
                      [
                        e.createElementVNode("i", { class: "ri-smartphone-line" })
                      ],
                      -1
                      /* CACHED */
                    )),
                    e.createElementVNode(
                      "h3",
                      null,
                      e.toDisplayString(v.$t("手机端")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", l.value.running ? "ok" : ""]),
                        "data-test": "mm-mobile-state"
                      },
                      e.toDisplayString(l.value.running ? v.$t("运行中") : v.$t("未开启")),
                      3
                      /* TEXT, CLASS */
                    )
                  ]),
                  e.createElementVNode("span", GV, [
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(v.$t("局域网地址")),
                      1
                      /* TEXT */
                    ),
                    l.value.running && l.value.url ? (e.openBlock(), e.createElementBlock(
                      "b",
                      YV,
                      e.toDisplayString(l.value.url),
                      1
                      /* TEXT */
                    )) : (e.openBlock(), e.createElementBlock(
                      "b",
                      JV,
                      e.toDisplayString(y.value ? v.$t("服务未开启") : v.$t("服务未开启，请管理员点右上角「手机端」开启")),
                      1
                      /* TEXT */
                    ))
                  ]),
                  l.value.publicBase && !(l.value.running && l.value.lanOnly) ? (e.openBlock(), e.createElementBlock("span", QV, [
                    $[13] || ($[13] = e.createElementVNode(
                      "i",
                      { class: "ri-global-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(v.$t("消息里的链接用外网地址：{url}", { url: l.value.publicBase })),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0)
                ]),
                l.value.running ? (e.openBlock(), e.createElementBlock("p", ZV, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(v.$t("用手机扫码打开")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(d.value ? v.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: d.value.name }) : v.$t("当前身份无效，无法生成专属链接")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode(
                  "p",
                  XV,
                  e.toDisplayString(v.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("div", xV, [
                l.value.running && r.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      "data-test": "mm-mobile-copy",
                      onClick: b
                    }, [
                      $[14] || ($[14] = e.createElementVNode(
                        "i",
                        { class: "ri-file-copy-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(v.$t("复制链接")),
                        1
                        /* TEXT */
                      )
                    ]),
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      "data-test": "mm-mobile-open",
                      onClick: $[1] || ($[1] = (T) => e.unref(De)(r.value))
                    }, [
                      $[15] || ($[15] = e.createElementVNode(
                        "i",
                        { class: "ri-external-link-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(v.$t("在浏览器打开")),
                        1
                        /* TEXT */
                      )
                    ])
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0),
                y.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 1 },
                  [
                    l.value.running ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: m.value,
                      "data-test": "mm-mobile-stop",
                      onClick: $[3] || ($[3] = (T) => u(!1))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(m.value ? "ri-loader-4-line spin" : "ri-stop-circle-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(v.$t("停止服务")),
                        1
                        /* TEXT */
                      )
                    ], 8, tb)) : (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn primary sm",
                      disabled: m.value,
                      "data-test": "mm-mobile-start",
                      onClick: $[2] || ($[2] = (T) => u(!0))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(m.value ? "ri-loader-4-line spin" : "ri-play-circle-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(v.$t("开启手机页服务")),
                        1
                        /* TEXT */
                      )
                    ], 8, eb))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ]),
            E.value ? (e.openBlock(), e.createElementBlock("p", lb, [
              $[16] || ($[16] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(E.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            l.value.running && l.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", nb, [
              $[17] || ($[17] = e.createElementVNode(
                "i",
                { class: "ri-wifi-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(v.$t("这是公司内网地址：手机要连公司 Wi-Fi（和这台电脑同一个网络）才能打开，用 4G 或在公司外面打不开。发到企业微信的消息里也会注明这一点。")) + " ",
                  1
                  /* TEXT */
                ),
                y.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(v.$t("要在外面也能打开，需要一个外网能访问到这台电脑的地址，填到 系统设置 → 企业微信 →「卡片跳转地址前缀」。")),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ])) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )) : (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            e.createElementVNode("header", ab, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(v.$t("手机端")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", l.value.running ? "ok" : ""]),
                  "data-test": "mm-mobile-state"
                },
                e.toDisplayString(l.value.running ? v.$t("运行中") : v.$t("未开启")),
                3
                /* TEXT, CLASS */
              ),
              $[18] || ($[18] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              y.value ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  l.value.running ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-btn sm",
                    disabled: m.value,
                    "data-test": "mm-mobile-stop",
                    onClick: $[5] || ($[5] = (T) => u(!1))
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(m.value ? "ri-loader-4-line spin" : "ri-stop-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(v.$t("停止服务")),
                      1
                      /* TEXT */
                    )
                  ], 8, sb)) : (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn primary sm",
                    disabled: m.value,
                    "data-test": "mm-mobile-start",
                    onClick: $[4] || ($[4] = (T) => u(!0))
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(m.value ? "ri-loader-4-line spin" : "ri-play-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(v.$t("开启手机页服务")),
                      1
                      /* TEXT */
                    )
                  ], 8, ob))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            E.value ? (e.openBlock(), e.createElementBlock("p", rb, [
              $[19] || ($[19] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(E.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("div", ib, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(v.$t("局域网地址")),
                1
                /* TEXT */
              ),
              l.value.running && l.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                cb,
                e.toDisplayString(l.value.url),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "b",
                db,
                e.toDisplayString(y.value ? v.$t("服务未开启") : v.$t("服务未开启，请管理员点右上角「手机端」开启")),
                1
                /* TEXT */
              ))
            ]),
            l.value.running ? (e.openBlock(), e.createElementBlock("div", mb, [
              c.value ? (e.openBlock(), e.createElementBlock("img", {
                key: 0,
                src: c.value,
                alt: v.$t("我的手机端专属链接二维码"),
                width: "132",
                height: "132",
                "data-test": "mm-mobile-qr"
              }, null, 8, ub)) : (e.openBlock(), e.createElementBlock("span", pb, [...$[20] || ($[20] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-loader-4-line spin" },
                  null,
                  -1
                  /* CACHED */
                )
              ])])),
              e.createElementVNode("div", vb, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(v.$t("用手机扫码打开")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(d.value ? v.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: d.value.name }) : v.$t("当前身份无效，无法生成专属链接")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", kb, [
                  r.value ? (e.openBlock(), e.createElementBlock(
                    "button",
                    {
                      key: 0,
                      type: "button",
                      class: "ss-link",
                      "data-test": "mm-mobile-copy",
                      onClick: b
                    },
                    e.toDisplayString(v.$t("复制链接")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  r.value ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-link",
                    "data-test": "mm-mobile-open",
                    onClick: $[6] || ($[6] = (T) => e.unref(De)(r.value))
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(v.$t("在浏览器打开")) + " ",
                      1
                      /* TEXT */
                    ),
                    $[21] || ($[21] = e.createElementVNode(
                      "i",
                      { class: "ri-external-link-line" },
                      null,
                      -1
                      /* CACHED */
                    ))
                  ])) : e.createCommentVNode("v-if", !0)
                ])
              ])
            ])) : e.createCommentVNode("v-if", !0),
            l.value.running && l.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", gb, [
              $[22] || ($[22] = e.createElementVNode(
                "i",
                { class: "ri-wifi-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(v.$t("这是公司内网地址：手机要连公司 Wi-Fi（和这台电脑同一个网络）才能打开，用 4G 或在公司外面打不开。发到企业微信的消息里也会注明这一点。")) + " ",
                  1
                  /* TEXT */
                ),
                y.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(v.$t("要在外面也能打开，需要一个外网能访问到这台电脑的地址，填到 系统设置 → 企业微信 →「卡片跳转地址前缀」。")),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ])) : l.value.publicBase ? (e.openBlock(), e.createElementBlock("p", yb, [
              $[23] || ($[23] = e.createElementVNode(
                "i",
                { class: "ri-global-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(v.$t("消息里的链接用外网地址：{url}", { url: l.value.publicBase })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "p",
              fb,
              e.toDisplayString(v.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
              1
              /* TEXT */
            )
          ],
          64
          /* STABLE_FRAGMENT */
        )),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          a.value && c.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            class: "mm-mob-modal",
            role: "dialog",
            "aria-modal": "true",
            onClick: $[8] || ($[8] = e.withModifiers((T) => a.value = !1, ["self"]))
          }, [
            e.createElementVNode("div", Eb, [
              e.createElementVNode("div", Nb, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(v.$t("用手机扫码打开")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("button", {
                  type: "button",
                  class: "mm-mob-modal__close",
                  onClick: $[7] || ($[7] = (T) => a.value = !1)
                }, [...$[24] || ($[24] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-close-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])])
              ]),
              e.createElementVNode("img", {
                src: c.value,
                alt: v.$t("我的手机端专属链接二维码"),
                width: "220",
                height: "220"
              }, null, 8, $b),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(d.value ? v.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: d.value.name }) : ""),
                1
                /* TEXT */
              ),
              l.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                Vb,
                e.toDisplayString(l.value.url),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])
          ])) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      2
      /* CLASS */
    ));
  }
}), ml = /* @__PURE__ */ de(bb, [["__scopeId", "data-v-4b081dd9"]]), hb = ["aria-label"], _b = { class: "mm-sw2" }, Bb = { class: "mm-sw2__head" }, Sb = { class: "mm-sw2__title" }, wb = {
  class: "mm-sw2__progress",
  "data-test": "mm-setup-progress"
}, Db = { class: "mm-bar" }, Cb = { class: "mm-sw2__body" }, Tb = ["aria-label"], Ib = ["data-test", "onClick"], Mb = { class: "mm-sw2__num" }, Ab = {
  key: 0,
  class: "ri-check-line"
}, jb = { class: "mm-sw2__stxt" }, zb = { class: "mm-sw2__panel" }, Lb = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-identity"
}, Fb = { class: "ss-muted" }, Pb = ["placeholder"], Ub = { class: "mm-sw2__people" }, Ob = ["disabled", "data-test", "onClick"], Rb = {
  key: 0,
  class: "ss-muted"
}, qb = {
  key: 0,
  class: "ss-note danger"
}, Kb = {
  key: 0,
  class: "ss-note danger"
}, Hb = {
  key: 1,
  class: "ss-note"
}, Wb = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-models"
}, Gb = { class: "ss-muted" }, Yb = {
  class: "mm-sw2__hw",
  "data-test": "mm-setup-hw"
}, Jb = { class: "mm-sw2__items" }, Qb = {
  class: "ss-chip ok",
  "data-test": "mm-setup-spk-ok"
}, Zb = ["disabled"], Xb = ["disabled"], xb = {
  class: "ss-chip ok",
  "data-test": "mm-setup-ovl-ok"
}, eh = ["disabled"], th = ["disabled"], lh = {
  key: 0,
  class: "ss-muted mono mm-sw2__log",
  "data-test": "mm-setup-install-log"
}, nh = {
  key: 1,
  class: "ss-note danger"
}, ah = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-org"
}, oh = { class: "ss-muted" }, sh = {
  class: "ss-note info",
  "data-test": "mm-setup-org-now"
}, rh = { class: "mm-sw2__opts" }, ih = ["disabled"], ch = { class: "mm-sw2__row" }, dh = ["disabled"], mh = { class: "mm-sw2__links" }, uh = { class: "mm-sw2__form" }, ph = { class: "mm-sw2__secret" }, vh = ["type", "placeholder"], kh = ["title", "disabled"], gh = ["disabled"], yh = {
  class: "mm-sw2__guide",
  "data-test": "mm-setup-app-guide"
}, fh = { class: "mm-sw2__ol" }, Eh = {
  key: 0,
  class: "ss-note warn mm-sw2__ip",
  "data-test": "mm-setup-egress-ip"
}, Nh = { class: "mono" }, $h = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-push"
}, Vh = { class: "ss-muted" }, bh = { class: "mm-sw2__box" }, hh = { class: "mm-sw2__boxhead" }, _h = { class: "mm-sw2__ol" }, Bh = { class: "mm-sw2__row" }, Sh = ["placeholder"], wh = ["disabled"], Dh = ["disabled"], Ch = { class: "mm-sw2__box" }, Th = {
  class: "ss-muted",
  "data-test": "mm-setup-mentionable"
}, Ih = { class: "mm-sw2__row" }, Mh = { class: "mm-sw2__who" }, Ah = ["placeholder"], jh = ["disabled"], zh = { class: "ss-muted" }, Lh = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-mobile-step"
}, Fh = { class: "ss-muted" }, Ph = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-voice"
}, Uh = { class: "ss-muted" }, Oh = {
  key: 0,
  class: "ss-note warn"
}, Rh = { class: "mm-sw2__consent" }, qh = { class: "mm-sw2__row" }, Kh = ["disabled"], Hh = ["disabled"], Wh = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-ai"
}, Gh = { class: "ss-muted" }, Yh = ["disabled"], Jh = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-finish"
}, Qh = { class: "mm-sw2__sum" }, Zh = ["onClick"], Xh = { class: "ss-muted" }, xh = {
  key: 7,
  class: "ss-note danger",
  "data-test": "mm-setup-error"
}, e_ = { class: "mm-sw2__foot" }, t_ = ["disabled"], l_ = ["disabled"], n_ = /* @__PURE__ */ e.defineComponent({
  __name: "SetupWizard",
  emits: ["close", "done"],
  setup(n, { emit: p }) {
    const l = [
      { key: "models", title: t.t("电脑配置与语音模型") },
      { key: "org", title: t.t("组织架构") },
      { key: "push", title: t.t("通知推送") },
      { key: "mobile", title: t.t("手机端") },
      { key: "voice", title: t.t("采集你的声纹") },
      { key: "ai", title: t.t("大模型") }
    ], m = [...l.map((j) => j.key), "finish"], E = p, r = e.ref(null), c = e.ref("models"), a = e.computed(() => m.indexOf(c.value)), d = e.reactive(/* @__PURE__ */ new Set()), y = e.ref(""), N = e.ref(""), f = e.ref(!1), u = e.ref(""), b = e.ref(""), B = e.ref(""), g = e.ref(null), v = e.reactive({ corpId: "", agentId: "", secret: "" }), $ = e.ref(""), T = e.ref(null), O = e.ref(""), D = e.ref(!1), A = e.ref(null), I = e.ref(null), Y = e.ref(null), C = e.ref(!1), F = e.ref(!1), V = e.ref(!1), S = e.ref([]), q = e.ref([]), H = e.ref(""), ne = e.computed(() => {
      const j = H.value.trim(), J = j ? S.value.filter((z) => z.name.includes(j)) : S.value, re = [];
      for (const z of q.value) {
        const le = J.filter((X) => X.deptId === z.id);
        le.length && re.push({ id: z.id, name: z.name, people: le });
      }
      const $e = J.filter((z) => !q.value.some((le) => le.id === z.deptId));
      return $e.length && re.push({ id: "_", name: t.t("其他"), people: $e }), re;
    }), P = e.computed(() => /60020|可信 IP|trusted IP/i.test(N.value) ? /(\d{1,3}(?:\.\d{1,3}){3})/.exec(N.value)?.[1] ?? "" : "");
    async function o() {
      try {
        await navigator.clipboard.writeText(P.value);
      } catch {
      }
    }
    const i = /当前身份无效|请先选择身份|identity is invalid|select an identity/i;
    async function k() {
      try {
        r.value = await ee("setup.status"), y.value = "", V.value = !1, O.value = r.value.me.mobile || "", !v.corpId && r.value.wecom?.corpId && (v.corpId = r.value.wecom.corpId), !v.agentId && r.value.wecom?.agentId && (v.agentId = r.value.wecom.agentId), ge(r.value.modelDownload);
      } catch (j) {
        const J = ae.errorMessage(j);
        i.test(J) ? await M() : y.value = J;
      }
    }
    async function M() {
      try {
        const j = await ee("people.list");
        q.value = j?.depts ?? [], S.value = j?.people ?? [];
      } catch {
      }
      H.value = "", V.value = !0;
    }
    function h(j) {
      return s("identity", async () => {
        await ee("identity.set", { personId: j }), rt(), await he().catch(() => null), V.value = !1, await k();
      });
    }
    async function K() {
      if (!F.value && !v.secret && r.value?.wecom?.hasSecret)
        try {
          const j = await ee("wecom.secret.reveal");
          v.secret = j?.secret || "";
        } catch (j) {
          N.value = ae.errorMessage(j);
          return;
        }
      F.value = !F.value;
    }
    function te(j) {
      const J = r.value;
      if (!J) return !1;
      switch (j) {
        case "models":
          return (J.models.asrReady || J.asr?.mode === "cloud" && !!J.asr.cloud?.hasKey) && J.models.speaker && J.models.python && J.models.ffmpeg;
        case "org":
          return J.org.people > 0 && (J.org.source !== "demo" || C.value);
        case "push":
          return !!J.push.channel;
        case "mobile":
          return J.mobile.running;
        case "voice":
          return J.me.voiceprint;
        case "ai":
          return !!Y.value?.ok;
      }
    }
    function R(j) {
      return j === "finish" ? "todo" : te(j) ? "done" : d.has(j) ? "skipped" : "todo";
    }
    const oe = e.computed(() => l.filter((j) => te(j.key)).length);
    function x(j) {
      const J = r.value;
      if (!J) return "";
      switch (j) {
        case "models": {
          const re = J.asr?.mode === "cloud" ? t.t("在线接口") : J.recommend.engine === "firered" ? "FireRedASR2" : "SenseVoice";
          return te(j) ? t.t("{m} 和声纹模型已就绪", { m: re }) : t.t("推荐 {m}", { m: re });
        }
        case "org":
          return t.t("{src} · {n} 人", { src: ie.value, n: J.org.people });
        case "push":
          return J.push.channel === "app" ? t.t("企微自建应用") : J.push.channel === "webhook" ? t.t("企微群机器人") : t.t("只进消息中心");
        case "mobile":
          return J.mobile.running ? t.t("运行中") : t.t("未开启");
        case "voice":
          return J.me.voiceprint ? t.t("已采集") : t.t("未采集");
        case "ai":
          return Y.value ? Y.value.ok ? t.t("可用") : t.t("没连上") : t.t("未测试");
      }
    }
    const ie = e.computed(() => {
      const j = r.value?.org.source;
      return j === "wecom" ? t.t("企微通讯录") : j === "import" ? t.t("导入的通讯录") : j === "demo" ? t.t("演示组织") : t.t("还没有组织");
    }), ye = e.computed(() => ({ good: t.t("配置很好"), ok: t.t("够用"), weak: t.t("偏弱") })[r.value?.recommend.tier || "ok"]), ve = e.computed(() => ({ good: "ok", ok: "brand", weak: "warn" })[r.value?.recommend.tier || "ok"]), W = e.computed(() => t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
      dept: r.value?.me.deptName || "",
      name: r.value?.me.name || ""
    }));
    let L = 0;
    async function s(j, J) {
      L++, f.value = !0, u.value = j, N.value = "";
      try {
        await J();
      } catch (re) {
        N.value = ae.errorMessage(re);
      } finally {
        L = Math.max(0, L - 1), f.value = L > 0, L || (u.value = "");
      }
    }
    function _(j) {
      j && (c.value = j, N.value = "");
    }
    function w() {
      c.value !== "finish" && d.add(c.value), _(m[a.value + 1]);
    }
    e.watch(c, (j) => {
      j === "mobile" && r.value && !r.value.mobile.running && s("mobile", async () => {
        await ee("mobile.start"), await k(), await he().catch(() => null);
      });
    });
    const se = () => window.electronAPI?.pyExt;
    let Ee = null, me = null;
    const Ne = e.computed(() => r.value?.recommend.overlapInstallId || "speaker-overlap-seg3");
    function ge(j) {
      if (!j) return;
      const J = [r.value?.recommend.speakerInstallId || "speaker-campplus", Ne.value], re = J.find((z) => j.activeId === z) || J.find((z) => (j.queue || []).includes(z)) || "", $e = !!b.value;
      b.value = re, re ? (B.value = j.activeId === re ? j.line || t.t("正在下载…") : t.t("已排队，等待前一个模型完成…"), N.value = "") : $e && (j.error ? (N.value = j.error, B.value = "") : B.value = j.line || t.t("下载完成"));
    }
    async function ce(j, J = !1) {
      b.value = j, B.value = t.t("开始下载…"), N.value = "";
      try {
        const $e = await ee("model.download.start", { ids: [j], ...J ? { force: !0 } : {} });
        ge($e);
        return;
      } catch ($e) {
        const z = ae.errorMessage($e);
        if (!/未知操作|unexpected action/i.test(z)) {
          b.value = "", N.value = z;
          return;
        }
      }
      const re = se();
      if (!re?.install) {
        b.value = "", N.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        J && re.remove && await re.remove(j);
        const $e = await re.install(j);
        $e?.ok ? B.value = t.t("下载完成") : N.value = $e?.error || t.t("下载失败"), await k();
      } catch ($e) {
        N.value = ae.errorMessage($e);
      } finally {
        b.value = "";
      }
    }
    function _e() {
      return s("demo", async () => {
        const j = r.value?.org.source !== "demo" ? await ee("org.sync", { source: "demo" }) : null;
        if (j?.error) throw new Error(j.error);
        C.value = !0, await he().catch(() => null), j?.needIdentity ? await M() : await k();
      });
    }
    function Se() {
      return s("import", async () => {
        const j = await ee("org.importFile");
        j && (g.value = j, await he().catch(() => null), j.needIdentity ? await M() : await k());
      });
    }
    function Fe() {
      return s("app", async () => {
        const j = { corpId: v.corpId.trim(), agentId: v.agentId.trim() };
        v.secret && (j.secret = v.secret), await ee("wecom.save", j);
        const J = await ee("org.sync");
        if (J?.error) throw new Error(J.error);
        await he().catch(() => null), J?.needIdentity ? await M() : await k();
      });
    }
    function Ue() {
      return s("hook", async () => {
        T.value = null, await ee("wecom.webhook.save", { url: $.value.trim() }), $.value = "", await k(), await he().catch(() => null);
      });
    }
    function U() {
      return s("hookTest", async () => {
        const j = await ee("wecom.webhook.test");
        T.value = { ok: !!j?.ok, error: j?.error };
      });
    }
    function G() {
      return s("mobileNo", async () => {
        r.value && (await ee("org.person.contact", { personId: r.value.me.id, mobile: O.value.trim() }), await k());
      });
    }
    function Q() {
      return s("voice", async () => {
        if (!(!A.value || !r.value)) {
          I.value = null;
          try {
            const j = await ee("voiceprint.enrollData", { personId: r.value.me.id, consent: !0, data: A.value.data, ext: A.value.ext });
            I.value = { ok: !0, seconds: j?.seconds };
          } catch (j) {
            I.value = { ok: !1, error: ae.errorMessage(j) };
          }
          await k();
        }
      });
    }
    function ke() {
      return s("voice", async () => {
        if (r.value) {
          I.value = null;
          try {
            const j = await ee("voiceprint.import", { personId: r.value.me.id, consent: !0 });
            j && (I.value = { ok: !0, seconds: j.seconds });
          } catch (j) {
            I.value = { ok: !1, error: ae.errorMessage(j) };
          }
          await k();
        }
      });
    }
    function be() {
      return s("llm", async () => {
        Y.value = await ee("setup.llmTest");
      });
    }
    function He() {
      return s("finish", async () => {
        await ee("setup.finish"), await he().catch(() => null), E("done");
      });
    }
    return e.onMounted(() => {
      k(), me = Pe((J) => {
        if (J.type !== "model_download") return;
        const re = b.value;
        ge(J.status), re && !b.value && k();
      });
      const j = se();
      j?.onInstallProgress && (Ee = j.onInstallProgress((J) => {
        J?.id && J.id === b.value && J.line && (B.value = String(J.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        Ee?.();
      } catch {
      }
      try {
        me?.();
      } catch {
      }
    }), (j, J) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-setup-overlay",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": j.$t("配置引导"),
      "data-test": "mm-setup"
    }, [
      e.createElementVNode("div", _b, [
        e.createElementVNode("header", Bb, [
          e.createElementVNode("div", Sb, [
            e.createElementVNode(
              "h2",
              null,
              e.toDisplayString(j.$t("配置引导")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(j.$t("把泰途会议智能管理要用到的配置一步步配好。每一步都可以先跳过，之后点右上角「配置引导」继续。")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              "data-test": "mm-setup-later",
              onClick: J[0] || (J[0] = (re) => E("close"))
            },
            e.toDisplayString(j.$t("稍后再说")),
            1
            /* TEXT */
          )
        ]),
        e.createCommentVNode(" 进度条固定在顶部，内容区自己滚 "),
        e.createElementVNode("div", wb, [
          e.createElementVNode("i", Db, [
            e.createElementVNode(
              "b",
              {
                style: e.normalizeStyle({ width: `${Math.round(oe.value / l.length * 100)}%` })
              },
              null,
              4
              /* STYLE */
            )
          ]),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(j.$t("已完成 {a} / {b}", { a: oe.value, b: l.length })),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", Cb, [
          e.createElementVNode("nav", {
            class: "mm-sw2__steps",
            "aria-label": j.$t("步骤")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(l, (re, $e) => e.createElementVNode("button", {
                key: re.key,
                type: "button",
                class: e.normalizeClass({ on: c.value === re.key, ok: R(re.key) === "done", skip: R(re.key) === "skipped" }),
                "data-test": `mm-setup-step-${re.key}`,
                onClick: (z) => _(re.key)
              }, [
                e.createElementVNode("span", Mb, [
                  R(re.key) === "done" ? (e.openBlock(), e.createElementBlock("i", Ab)) : (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createTextVNode(
                        e.toDisplayString($e + 1),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ]),
                e.createElementVNode("span", jb, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(re.title),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(x(re.key)),
                    1
                    /* TEXT */
                  )
                ])
              ], 10, Ib)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, Tb),
          e.createElementVNode("section", zb, [
            e.createCommentVNode(" 通讯录换成新的（企微同步 / 导入）后，原来的身份不在里面了：直接在这里选「你是谁」，选中的人成为管理员 "),
            V.value ? (e.openBlock(), e.createElementBlock("div", Lb, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(j.$t("通讯录已更新，你是哪一位？")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                Fb,
                e.toDisplayString(j.$t("组织已经换成新的通讯录（{n} 人），原来的演示身份不在里面了。选你自己，之后按你的身份继续配置；你会成为泰途会议智能管理的管理员。", { n: S.value.length })),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": J[1] || (J[1] = (re) => H.value = re),
                class: "mm-sw2__search",
                type: "search",
                placeholder: j.$t("搜索姓名"),
                "data-test": "mm-setup-identity-search"
              }, null, 8, Pb), [
                [e.vModelText, H.value]
              ]),
              e.createElementVNode("div", Ub, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(ne.value, (re) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    {
                      key: re.id
                    },
                    [
                      e.createElementVNode(
                        "h5",
                        null,
                        e.toDisplayString(re.name),
                        1
                        /* TEXT */
                      ),
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(re.people, ($e) => (e.openBlock(), e.createElementBlock("button", {
                          key: $e.id,
                          type: "button",
                          class: "mm-sw2__person",
                          disabled: f.value,
                          "data-test": `mm-setup-me-${$e.id}`,
                          onClick: (z) => h($e.id)
                        }, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString($e.name),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString($e.title || ""),
                            1
                            /* TEXT */
                          )
                        ], 8, Ob))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                ne.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                  "p",
                  Rb,
                  e.toDisplayString(j.$t("没有找到这个人")),
                  1
                  /* TEXT */
                ))
              ]),
              N.value ? (e.openBlock(), e.createElementBlock("p", qb, [
                J[23] || (J[23] = e.createElementVNode(
                  "i",
                  { class: "ri-error-warning-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(N.value),
                  1
                  /* TEXT */
                )
              ])) : e.createCommentVNode("v-if", !0)
            ])) : (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                y.value ? (e.openBlock(), e.createElementBlock("p", Kb, [
                  J[24] || (J[24] = e.createElementVNode(
                    "i",
                    { class: "ri-error-warning-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(y.value),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                !r.value && !y.value ? (e.openBlock(), e.createElementBlock("p", Hb, [
                  J[25] || (J[25] = e.createElementVNode(
                    "i",
                    { class: "ri-loader-4-line spin" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(j.$t("正在检测…")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                r.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 2 },
                  [
                    e.createCommentVNode(" 1 电脑配置与语音模型 "),
                    c.value === "models" ? (e.openBlock(), e.createElementBlock("div", Wb, [
                      e.createElementVNode(
                        "h3",
                        null,
                        e.toDisplayString(j.$t("电脑配置与语音模型")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "p",
                        Gb,
                        e.toDisplayString(j.$t("按这台电脑的配置推荐跑得动的最准的转写模型（录音不出电脑）；也可以改填自己的在线语音识别接口。认人（声纹）始终在本机。")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("div", Yb, [
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(j.$t("处理器")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "b",
                            null,
                            e.toDisplayString(r.value.hardware.cpu || r.value.hardware.arch),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "em",
                            null,
                            e.toDisplayString(j.$t("{n} 核", { n: r.value.hardware.cores })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(j.$t("内存")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "b",
                            null,
                            e.toDisplayString(j.$t("{n} GB", { n: r.value.hardware.memGb })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(j.$t("模型所在磁盘剩余")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "b",
                            null,
                            e.toDisplayString(r.value.hardware.freeDiskGb === null ? "—" : j.$t("{n} GB", { n: r.value.hardware.freeDiskGb })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(j.$t("评级")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("b", null, [
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["ss-chip", ve.value])
                              },
                              e.toDisplayString(ye.value),
                              3
                              /* TEXT, CLASS */
                            )
                          ])
                        ])
                      ]),
                      e.createVNode(il, {
                        "data-test": "mm-setup-asr",
                        onChanged: k
                      }),
                      e.createElementVNode("ul", Jb, [
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(j.$t("声纹模型 CAM++")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(j.$t("用来按声音认出是谁在发言")),
                              1
                              /* TEXT */
                            )
                          ]),
                          r.value.models.speaker ? (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            { key: 0 },
                            [
                              e.createElementVNode(
                                "span",
                                Qb,
                                e.toDisplayString(j.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!b.value,
                                "data-test": "mm-setup-spk-reinstall",
                                onClick: J[2] || (J[2] = (re) => ce(r.value.recommend.speakerInstallId, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(b.value === r.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-refresh-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(j.$t("重新下载")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, Zb)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn primary sm",
                            disabled: !!b.value,
                            "data-test": "mm-setup-spk-install",
                            onClick: J[3] || (J[3] = (re) => ce(r.value.recommend.speakerInstallId))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(b.value === r.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-download-2-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(j.$t("下载")),
                              1
                              /* TEXT */
                            )
                          ], 8, Xb))
                        ]),
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(j.$t("重叠说话检测模型")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(j.$t("可选，1.5 MB：两人同时说话时分开认人；不装也能正常处理")),
                              1
                              /* TEXT */
                            )
                          ]),
                          r.value.models.overlap ? (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            { key: 0 },
                            [
                              e.createElementVNode(
                                "span",
                                xb,
                                e.toDisplayString(j.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!b.value,
                                "data-test": "mm-setup-ovl-reinstall",
                                onClick: J[4] || (J[4] = (re) => ce(Ne.value, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(b.value === Ne.value ? "ri-loader-4-line spin" : "ri-refresh-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(j.$t("重新下载")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, eh)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn sm",
                            disabled: !!b.value,
                            "data-test": "mm-setup-ovl-install",
                            onClick: J[5] || (J[5] = (re) => ce(Ne.value))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(b.value === Ne.value ? "ri-loader-4-line spin" : "ri-download-2-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(j.$t("下载")),
                              1
                              /* TEXT */
                            )
                          ], 8, th))
                        ]),
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(j.$t("本机语音运行组件")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(j.$t("随应用自带的 Python 和 ffmpeg")),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode(
                            "span",
                            {
                              class: e.normalizeClass(["ss-chip", r.value.models.python && r.value.models.ffmpeg ? "ok" : "bad"])
                            },
                            e.toDisplayString(r.value.models.python && r.value.models.ffmpeg ? j.$t("正常") : j.$t("缺失")),
                            3
                            /* TEXT, CLASS */
                          )
                        ])
                      ]),
                      B.value ? (e.openBlock(), e.createElementBlock(
                        "p",
                        lh,
                        e.toDisplayString(B.value),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      r.value.models.python && r.value.models.ffmpeg ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", nh, [
                        J[26] || (J[26] = e.createElementVNode(
                          "i",
                          { class: "ri-error-warning-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(j.$t("本机语音运行组件不完整，录音没法处理。请重新安装应用，或到应用的 设置 → 语音 里修复。")),
                          1
                          /* TEXT */
                        )
                      ]))
                    ])) : c.value === "org" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.createCommentVNode(" 2 组织架构 "),
                        e.createElementVNode("div", ah, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(j.$t("组织架构")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            oh,
                            e.toDisplayString(j.$t("任务按部门派给部门负责人，发言人只在本场参会人里认，都要先有组织架构。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("p", sh, [
                            J[27] || (J[27] = e.createElementVNode(
                              "i",
                              { class: "ri-team-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(j.$t("现在：{src} · {n} 人 · {d} 个部门", { src: ie.value, n: r.value.org.people, d: r.value.org.depts })),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode("div", rh, [
                            e.createElementVNode("article", null, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(j.$t("先用演示组织")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(j.$t("20 人、6 个部门，和原型同名，适合演示和培训。右上角「当前身份」能切到任意人推进流程。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: f.value,
                                "data-test": "mm-setup-org-demo",
                                onClick: _e
                              }, e.toDisplayString(r.value.org.source === "demo" ? j.$t("就用演示组织") : j.$t("换回演示组织")), 9, ih)
                            ]),
                            e.createElementVNode("article", null, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(j.$t("导入通讯录表格（推荐）")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(j.$t("企业微信管理后台 → 通讯录 → 批量导入/导出 → 导出成员，把导出的表格直接导进来。自己整理的表格也行：至少要有「姓名」「部门」，「手机」「账号」「是否部门负责人」「直属上级」有就更好。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("div", ch, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-btn primary sm",
                                  disabled: f.value,
                                  "data-test": "mm-setup-org-import",
                                  onClick: Se
                                }, [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(u.value === "import" ? "ri-loader-4-line spin" : "ri-file-excel-2-line")
                                    },
                                    null,
                                    2
                                    /* CLASS */
                                  ),
                                  e.createTextVNode(
                                    e.toDisplayString(j.$t("选择表格导入")),
                                    1
                                    /* TEXT */
                                  )
                                ], 8, dh),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-contacts",
                                  onClick: J[6] || (J[6] = (re) => e.unref(De)(e.unref(je).contacts))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(j.$t("去企微后台导出")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  J[28] || (J[28] = e.createElementVNode(
                                    "i",
                                    { class: "ri-external-link-line" },
                                    null,
                                    -1
                                    /* CACHED */
                                  ))
                                ])
                              ])
                            ]),
                            e.createElementVNode("article", null, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(j.$t("企业微信自建应用")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(j.$t("有自建应用（CorpID、AgentID、Secret，且本机出口 IP 在企业可信 IP 里）时，直接从企微同步通讯录，通知按人发卡片。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("div", mh, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-profile",
                                  onClick: J[7] || (J[7] = (re) => e.unref(De)(e.unref(je).profile))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(j.$t("打开企微·我的企业（查 CorpID）")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  J[29] || (J[29] = e.createElementVNode(
                                    "i",
                                    { class: "ri-external-link-line" },
                                    null,
                                    -1
                                    /* CACHED */
                                  ))
                                ]),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-apps",
                                  onClick: J[8] || (J[8] = (re) => e.unref(De)(e.unref(je).apps))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(j.$t("打开企微·应用管理")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  J[30] || (J[30] = e.createElementVNode(
                                    "i",
                                    { class: "ri-external-link-line" },
                                    null,
                                    -1
                                    /* CACHED */
                                  ))
                                ])
                              ]),
                              e.createElementVNode("div", uh, [
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": J[9] || (J[9] = (re) => v.corpId = re),
                                    type: "text",
                                    placeholder: "CorpID",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-corp"
                                  },
                                  null,
                                  512
                                  /* NEED_PATCH */
                                ), [
                                  [e.vModelText, v.corpId]
                                ]),
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": J[10] || (J[10] = (re) => v.agentId = re),
                                    type: "text",
                                    placeholder: "AgentID",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-agent"
                                  },
                                  null,
                                  512
                                  /* NEED_PATCH */
                                ), [
                                  [e.vModelText, v.agentId]
                                ]),
                                e.createElementVNode("span", ph, [
                                  e.withDirectives(e.createElementVNode("input", {
                                    "onUpdate:modelValue": J[11] || (J[11] = (re) => v.secret = re),
                                    type: F.value ? "text" : "password",
                                    placeholder: r.value.wecom?.hasSecret ? j.$t("已保存，点右边的眼睛查看") : "Secret",
                                    autocomplete: "new-password",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-secret"
                                  }, null, 8, vh), [
                                    [e.vModelDynamic, v.secret]
                                  ]),
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "mm-sw2__eye",
                                    title: F.value ? j.$t("隐藏") : j.$t("查看"),
                                    disabled: f.value,
                                    "data-test": "mm-setup-secret-eye",
                                    onClick: K
                                  }, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass(F.value ? "ri-eye-off-line" : "ri-eye-line")
                                      },
                                      null,
                                      2
                                      /* CLASS */
                                    )
                                  ], 8, kh)
                                ])
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: f.value || !v.corpId.trim() || !v.agentId.trim() || !v.secret && !r.value.push.appConfigured,
                                "data-test": "mm-setup-app-sync",
                                onClick: Fe
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(u.value === "app" ? "ri-loader-4-line spin" : "ri-refresh-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(j.$t("保存并同步通讯录")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, gh),
                              e.createElementVNode("details", yh, [
                                e.createElementVNode(
                                  "summary",
                                  null,
                                  e.toDisplayString(j.$t("第一次接入：在企业微信管理后台做这几步")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode("ol", fh, [
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(j.$t("应用管理 → 自建 → 创建应用；可见范围选全公司（应用只能读到可见范围里的部门和成员）")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: J[12] || (J[12] = (re) => e.unref(De)(e.unref(je).apps))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(j.$t("去打开")) + " ",
                                        1
                                        /* TEXT */
                                      ),
                                      J[31] || (J[31] = e.createElementVNode(
                                        "i",
                                        { class: "ri-external-link-line" },
                                        null,
                                        -1
                                        /* CACHED */
                                      ))
                                    ])
                                  ]),
                                  e.createElementVNode(
                                    "li",
                                    null,
                                    e.toDisplayString(j.$t("应用详情 → 开发者接口 → 网页授权及 JS-SDK → 设置可信域名：填公司备案的域名，下载 WW_verify 开头的验证文件，放到网站根目录后点验证")),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "li",
                                    null,
                                    e.toDisplayString(j.$t("同一页「企业可信 IP」：填这台电脑所在网络的公网出口 IP。不知道就先点上面的「保存并同步通讯录」，失败时这里会显示要填的 IP")),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(j.$t("「我的企业」页面底部复制企业 ID（CorpID），应用详情里复制 AgentId 和 Secret，填到上面，再点「保存并同步通讯录」")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: J[13] || (J[13] = (re) => e.unref(De)(e.unref(je).profile))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(j.$t("去打开")) + " ",
                                        1
                                        /* TEXT */
                                      ),
                                      J[32] || (J[32] = e.createElementVNode(
                                        "i",
                                        { class: "ri-external-link-line" },
                                        null,
                                        -1
                                        /* CACHED */
                                      ))
                                    ])
                                  ])
                                ])
                              ])
                            ])
                          ]),
                          P.value ? (e.openBlock(), e.createElementBlock("p", Eh, [
                            J[34] || (J[34] = e.createElementVNode(
                              "i",
                              { class: "ri-global-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createElementVNode("span", null, [
                              e.createTextVNode(
                                e.toDisplayString(j.$t("企业微信要求把这个 IP 加进应用的「企业可信 IP」：")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "b",
                                Nh,
                                e.toDisplayString(P.value),
                                1
                                /* TEXT */
                              )
                            ]),
                            e.createElementVNode(
                              "button",
                              {
                                type: "button",
                                class: "ss-btn sm",
                                onClick: o
                              },
                              e.toDisplayString(j.$t("复制")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              "data-test": "mm-setup-ip-open",
                              onClick: J[14] || (J[14] = (re) => e.unref(De)(e.unref(je).apps))
                            }, [
                              e.createTextVNode(
                                e.toDisplayString(j.$t("去应用管理填写")) + " ",
                                1
                                /* TEXT */
                              ),
                              J[33] || (J[33] = e.createElementVNode(
                                "i",
                                { class: "ri-external-link-line" },
                                null,
                                -1
                                /* CACHED */
                              ))
                            ])
                          ])) : e.createCommentVNode("v-if", !0),
                          g.value ? (e.openBlock(), e.createElementBlock(
                            "div",
                            {
                              key: 1,
                              class: e.normalizeClass(["ss-note", g.value.warnings?.length ? "warn" : "ok"]),
                              "data-test": "mm-setup-import-result"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(g.value.warnings?.length ? "ri-alert-line" : "ri-checkbox-circle-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createElementVNode("div", null, [
                                e.createElementVNode(
                                  "p",
                                  null,
                                  e.toDisplayString(j.$t("已导入 {n} 人、{d} 个部门（新增 {a}，变更 {c}，不在表里的 {l} 人标为离职）", { n: g.value.people, d: g.value.depts, a: g.value.added.length, c: g.value.changed.length, l: g.value.left.length })),
                                  1
                                  /* TEXT */
                                ),
                                (e.openBlock(!0), e.createElementBlock(
                                  e.Fragment,
                                  null,
                                  e.renderList(g.value.warnings || [], (re, $e) => (e.openBlock(), e.createElementBlock(
                                    "p",
                                    { key: $e },
                                    e.toDisplayString(re),
                                    1
                                    /* TEXT */
                                  ))),
                                  128
                                  /* KEYED_FRAGMENT */
                                ))
                              ])
                            ],
                            2
                            /* CLASS */
                          )) : e.createCommentVNode("v-if", !0)
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : c.value === "push" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 2 },
                      [
                        e.createCommentVNode(" 3 通知推送 "),
                        e.createElementVNode("div", $h, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(j.$t("通知推送")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            Vh,
                            e.toDisplayString(j.$t("发言待确认、新任务、到期提醒这些通知发到哪里。不配也能用，通知只进系统内的消息中心。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            {
                              class: e.normalizeClass(["ss-note", r.value.push.channel ? "ok" : "warn"]),
                              "data-test": "mm-setup-push-now"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(r.value.push.channel ? "ri-checkbox-circle-line" : "ri-information-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                " " + e.toDisplayString(r.value.push.channel === "app" ? j.$t("已连接企业微信自建应用：通知按人发卡片") : r.value.push.channel === "webhook" ? j.$t("已连接企微群机器人：通知发到群里") : j.$t("还没配置：通知只进消息中心")),
                                1
                                /* TEXT */
                              )
                            ],
                            2
                            /* CLASS */
                          ),
                          e.createElementVNode("article", bh, [
                            e.createElementVNode("div", hh, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(j.$t("企微群机器人（推荐，最省事）")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-link",
                                "data-test": "mm-setup-link-webhook-doc",
                                onClick: J[15] || (J[15] = (re) => e.unref(De)(e.unref(je).webhookDoc))
                              }, [
                                e.createTextVNode(
                                  e.toDisplayString(j.$t("查看企微官方说明")) + " ",
                                  1
                                  /* TEXT */
                                ),
                                J[35] || (J[35] = e.createElementVNode(
                                  "i",
                                  { class: "ri-external-link-line" },
                                  null,
                                  -1
                                  /* CACHED */
                                ))
                              ])
                            ]),
                            e.createElementVNode("ol", _h, [
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(j.$t("在企业微信里打开要接收通知的内部群，点右上角「…」")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(j.$t("选「消息推送」（旧版叫「群机器人」）→「添加」→ 新建一个，名字可以叫「会议助手」")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(j.$t("复制生成的 Webhook 地址，粘贴到下面保存，再点「测试发送」看群里有没有收到")),
                                1
                                /* TEXT */
                              )
                            ]),
                            e.createElementVNode("div", Bh, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": J[16] || (J[16] = (re) => $.value = re),
                                type: "password",
                                spellcheck: "false",
                                autocomplete: "off",
                                placeholder: r.value.push.hasWebhook ? j.$t("已配置 {m}，要换地址再粘贴", { m: r.value.push.webhookMasked }) : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
                                "data-test": "mm-setup-hook"
                              }, null, 8, Sh), [
                                [e.vModelText, $.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn primary sm",
                                disabled: f.value || !$.value.trim(),
                                "data-test": "mm-setup-hook-save",
                                onClick: Ue
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(u.value === "hook" ? "ri-loader-4-line spin" : "ri-save-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(j.$t("保存")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, wh),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: f.value || !r.value.push.hasWebhook,
                                "data-test": "mm-setup-hook-test",
                                onClick: U
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(u.value === "hookTest" ? "ri-loader-4-line spin" : "ri-send-plane-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(j.$t("测试发送")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, Dh)
                            ]),
                            T.value ? (e.openBlock(), e.createElementBlock(
                              "p",
                              {
                                key: 0,
                                class: e.normalizeClass(["ss-note", T.value.ok ? "ok" : "danger"]),
                                "data-test": "mm-setup-hook-result"
                              },
                              e.toDisplayString(T.value.ok ? j.$t("已发到群里，请到企微群里看一眼") : T.value.error),
                              3
                              /* TEXT, CLASS */
                            )) : e.createCommentVNode("v-if", !0)
                          ]),
                          e.createElementVNode("article", Ch, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(j.$t("让群消息真正提醒到人")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(j.$t("群机器人按手机号或企微账号提醒本人（对方企微里会有提醒）。导入的通讯录里带了就不用管；演示时可以把你自己的手机号填上，群里就会提醒到你。")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "p",
                              Th,
                              e.toDisplayString(j.$t("现在能提醒到本人的：{a} / {b} 人", { a: r.value.org.mentionable, b: r.value.org.people })),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("div", Ih, [
                              e.createElementVNode(
                                "span",
                                Mh,
                                e.toDisplayString(r.value.me.name),
                                1
                                /* TEXT */
                              ),
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": J[17] || (J[17] = (re) => O.value = re),
                                type: "tel",
                                placeholder: j.$t("你的手机号"),
                                "data-test": "mm-setup-mobile"
                              }, null, 8, Ah), [
                                [e.vModelText, O.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: f.value || O.value.trim() === (r.value.me.mobile || ""),
                                "data-test": "mm-setup-mobile-save",
                                onClick: G
                              }, e.toDisplayString(j.$t("保存")), 9, jh)
                            ]),
                            e.createElementVNode(
                              "p",
                              zh,
                              e.toDisplayString(j.$t("其他人的手机号、企微账号在「系统设置 → 通讯录」里逐个填。")),
                              1
                              /* TEXT */
                            )
                          ])
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : c.value === "mobile" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 3 },
                      [
                        e.createCommentVNode(" 4 手机端 "),
                        e.createElementVNode("div", Lh, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(j.$t("手机端")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            Fh,
                            e.toDisplayString(j.$t("同事用手机确认发言、接任务、录声纹，企微消息里的按钮也跳到这里。手机要和这台电脑在同一个网络。")),
                            1
                            /* TEXT */
                          ),
                          e.createVNode(ml)
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : c.value === "voice" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 4 },
                      [
                        e.createCommentVNode(" 5 声纹 "),
                        e.createElementVNode("div", Ph, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(j.$t("采集你的声纹")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            Uh,
                            e.toDisplayString(j.$t("采集过声纹的人，上传会议录音后会被自动认出来。先录你自己的；其他同事可以扫码在手机上自己录，或管理员在「系统设置 → 声纹库」代为导入。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            {
                              class: e.normalizeClass(["ss-note", r.value.me.voiceprint ? "ok" : "info"]),
                              "data-test": "mm-setup-voice-now"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(r.value.me.voiceprint ? "ri-checkbox-circle-line" : "ri-mic-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                " " + e.toDisplayString(r.value.me.voiceprint ? j.$t("{name} 的声纹已采集（重新录会覆盖）", { name: r.value.me.name }) : j.$t("{name} 还没有采集声纹", { name: r.value.me.name })) + " · " + e.toDisplayString(j.$t("全公司已采集 {a} / {b} 人", { a: r.value.voiceprints.collected, b: r.value.voiceprints.total })),
                                1
                                /* TEXT */
                              )
                            ],
                            2
                            /* CLASS */
                          ),
                          r.value.models.speaker ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Oh, [
                            J[36] || (J[36] = e.createElementVNode(
                              "i",
                              { class: "ri-alert-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(j.$t("还没有下载声纹模型：请先在第 1 步下载。")),
                              1
                              /* TEXT */
                            )
                          ])),
                          e.createElementVNode("label", Rh, [
                            e.withDirectives(e.createElementVNode(
                              "input",
                              {
                                "onUpdate:modelValue": J[18] || (J[18] = (re) => D.value = re),
                                type: "checkbox",
                                "data-test": "mm-setup-consent"
                              },
                              null,
                              512
                              /* NEED_PATCH */
                            ), [
                              [e.vModelCheckbox, D.value]
                            ]),
                            e.createElementVNode(
                              "span",
                              null,
                              e.toDisplayString(j.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。")),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createVNode(rl, {
                            script: W.value,
                            disabled: f.value || !r.value.models.speaker,
                            onRecorded: J[19] || (J[19] = (re) => A.value = re),
                            onReset: J[20] || (J[20] = (re) => A.value = null)
                          }, null, 8, ["script", "disabled"]),
                          e.createElementVNode("div", qh, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-btn primary",
                              disabled: f.value || !D.value || !A.value || !r.value.models.speaker,
                              "data-test": "mm-setup-voice-submit",
                              onClick: Q
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(u.value === "voice" ? "ri-loader-4-line spin" : "ri-upload-2-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(j.$t("提交声纹")),
                                1
                                /* TEXT */
                              )
                            ], 8, Kh),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              disabled: f.value || !D.value || !r.value.models.speaker,
                              "data-test": "mm-setup-voice-import",
                              onClick: ke
                            }, e.toDisplayString(j.$t("改用已有的录音文件")), 9, Hh)
                          ]),
                          I.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 1,
                              class: e.normalizeClass(["ss-note", I.value.ok ? "ok" : "danger"]),
                              "data-test": "mm-setup-voice-result"
                            },
                            e.toDisplayString(I.value.ok ? j.$t("声纹已采集（{s} 秒）", { s: I.value.seconds }) : I.value.error),
                            3
                            /* TEXT, CLASS */
                          )) : e.createCommentVNode("v-if", !0)
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : c.value === "ai" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 5 },
                      [
                        e.createCommentVNode(" 6 大模型 "),
                        e.createElementVNode("div", Wh, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(j.$t("大模型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            Gh,
                            e.toDisplayString(j.$t("整理议题和决议、生成执行方案、写周报和项目总结，用的是应用里当前选的大模型（会议转写和声纹不用它，只在本机）。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn primary",
                            disabled: f.value,
                            "data-test": "mm-setup-llm-test",
                            onClick: be
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(u.value === "llm" ? "ri-loader-4-line spin" : "ri-flashlight-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(j.$t("测试连接")),
                              1
                              /* TEXT */
                            )
                          ], 8, Yh),
                          Y.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 0,
                              class: e.normalizeClass(["ss-note", Y.value.ok ? "ok" : "warn"]),
                              "data-test": "mm-setup-llm-result"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(Y.value.ok ? "ri-checkbox-circle-line" : "ri-alert-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                " " + e.toDisplayString(Y.value.ok ? j.$t("大模型可用：回复「{r}」，用时 {s} 秒", { r: Y.value.reply, s: ((Y.value.ms || 0) / 1e3).toFixed(1) }) : j.$t("没连上大模型：纪要整理和拆任务会按规则兜底，效果差很多。请到应用的「设置 → 模型」里选一个能用的模型，再回来测试。")),
                                1
                                /* TEXT */
                              )
                            ],
                            2
                            /* CLASS */
                          )) : e.createCommentVNode("v-if", !0)
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : c.value === "finish" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 6 },
                      [
                        e.createCommentVNode(" 完成 "),
                        e.createElementVNode("div", Jh, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(j.$t("配置完成情况")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("ul", Qh, [
                            (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(l, (re) => e.createElementVNode(
                                "li",
                                {
                                  key: re.key,
                                  class: e.normalizeClass(R(re.key))
                                },
                                [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(R(re.key) === "done" ? "ri-checkbox-circle-fill" : "ri-error-warning-line")
                                    },
                                    null,
                                    2
                                    /* CLASS */
                                  ),
                                  e.createElementVNode(
                                    "strong",
                                    null,
                                    e.toDisplayString(re.title),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "span",
                                    null,
                                    e.toDisplayString(x(re.key)),
                                    1
                                    /* TEXT */
                                  ),
                                  R(re.key) !== "done" ? (e.openBlock(), e.createElementBlock("button", {
                                    key: 0,
                                    type: "button",
                                    class: "ss-link",
                                    onClick: ($e) => _(re.key)
                                  }, e.toDisplayString(j.$t("去配置")), 9, Zh)) : e.createCommentVNode("v-if", !0)
                                ],
                                2
                                /* CLASS */
                              )),
                              64
                              /* STABLE_FRAGMENT */
                            ))
                          ]),
                          e.createElementVNode(
                            "p",
                            Xh,
                            e.toDisplayString(j.$t("没配好的也可以先用，之后点右上角「配置引导」继续。")),
                            1
                            /* TEXT */
                          )
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : e.createCommentVNode("v-if", !0),
                    N.value ? (e.openBlock(), e.createElementBlock("p", xh, [
                      J[37] || (J[37] = e.createElementVNode(
                        "i",
                        { class: "ri-error-warning-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(N.value),
                        1
                        /* TEXT */
                      )
                    ])) : e.createCommentVNode("v-if", !0)
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ],
              64
              /* STABLE_FRAGMENT */
            ))
          ])
        ]),
        e.createElementVNode("footer", e_, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value <= 0,
            "data-test": "mm-setup-prev",
            onClick: J[21] || (J[21] = (re) => _(m[a.value - 1]))
          }, e.toDisplayString(j.$t("上一步")), 9, t_),
          J[38] || (J[38] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          c.value !== "finish" && R(c.value) !== "done" ? (e.openBlock(), e.createElementBlock(
            "button",
            {
              key: 0,
              type: "button",
              class: "ss-link",
              "data-test": "mm-setup-skip",
              onClick: w
            },
            e.toDisplayString(j.$t("先跳过")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          c.value !== "finish" ? (e.openBlock(), e.createElementBlock(
            "button",
            {
              key: 1,
              type: "button",
              class: "ss-btn primary",
              "data-test": "mm-setup-next",
              onClick: J[22] || (J[22] = (re) => _(m[a.value + 1]))
            },
            e.toDisplayString(j.$t("下一步")),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn primary",
            disabled: f.value,
            "data-test": "mm-setup-done",
            onClick: He
          }, e.toDisplayString(j.$t("完成")), 9, l_))
        ])
      ])
    ], 8, hb));
  }
}), a_ = /* @__PURE__ */ de(n_, [["__scopeId", "data-v-e9f14774"]]), o_ = {
  class: "mm-wb",
  "data-test": "mm-workbench"
}, s_ = { class: "mm-head" }, r_ = { class: "mm-head__top" }, i_ = { class: "mm-head__sub" }, c_ = ["title"], d_ = ["aria-expanded", "title"], m_ = ["aria-label"], u_ = ["disabled", "title"], p_ = {
  key: 2,
  class: "ri-arrow-down-s-line"
}, v_ = {
  key: 0,
  class: "mm-id__panel",
  "data-test": "mm-identity-panel"
}, k_ = { class: "mm-id__tip" }, g_ = ["placeholder"], y_ = {
  key: 1,
  class: "mm-id__state"
}, f_ = {
  key: 2,
  class: "mm-id__state danger"
}, E_ = {
  key: 3,
  class: "mm-id__list"
}, N_ = ["disabled", "data-test", "onClick"], $_ = { class: "mm-id__name" }, V_ = {
  key: 0,
  class: "mm-id__tag"
}, b_ = {
  key: 0,
  class: "mm-id__state"
}, h_ = {
  class: "mm-tabs",
  role: "tablist"
}, __ = ["aria-selected", "data-test", "onClick"], B_ = {
  key: 0,
  class: "mm-badge"
}, S_ = {
  key: 0,
  class: "ss-note danger"
}, w_ = {
  key: 1,
  class: "ss-note"
}, D_ = {
  key: 0,
  class: "ss-note info mm-setup",
  "data-test": "mm-no-org"
}, C_ = ["disabled"], T_ = {
  key: 1,
  class: "ss-note warn"
}, Wt = "totalclaw:meeting-mgmt-tab:v1", I_ = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingMgmtWorkbenchView",
  setup(n) {
    const p = [
      { key: "home", title: t.t("首页") },
      { key: "meetings", title: t.t("会议") },
      { key: "tasks", title: t.t("任务") },
      { key: "projects", title: t.t("项目") },
      { key: "settings", title: t.t("系统设置") }
    ], l = Ve.useNotificationStore(), m = pe, E = e.computed(() => m.value?.me ?? null), r = e.computed(() => Ie.value.tab), c = e.ref(""), a = e.ref(!1), d = e.ref(0), y = e.ref(null), N = e.reactive({}), f = e.ref(!1), u = e.computed(() => !!E.value?.isAdmin || (m.value?.settings.adminIds.length ?? 0) === 0), b = e.computed(() => !!m.value && (m.value.canSwitchIdentity ?? (u.value || !!We.value))), B = e.computed(() => p.filter((L) => L.key !== "settings" || !!E.value?.isAdmin)), g = e.computed(() => `${E.value?.person?.id || "none"}:${d.value}`);
    function v(L) {
      const s = m.value?.badges;
      return s ? L === "home" ? s.home : L === "meetings" ? s.meetings : L === "tasks" ? s.tasks : 0 : 0;
    }
    function $(L, s) {
      N[L] = typeof s == "string" ? s : "";
    }
    const T = e.computed(() => {
      if (r.value === "settings") return t.t("管理员");
      const L = N[r.value];
      return L || (E.value?.isAdmin ? t.t("管理员") : t.t("项目成员"));
    }), O = e.ref(null), D = e.ref(!1), A = e.ref(""), I = e.ref(!1), Y = e.ref(""), C = e.ref(!1), F = e.ref({ depts: [], people: [] }), V = e.computed(() => Xt(F.value, A.value)), S = e.computed(() => F.value.people.find((L) => L.id === We.value)?.name || ""), q = (L) => (m.value?.settings.adminIds || []).includes(L);
    async function H() {
      if (b.value) {
        D.value = !0, A.value = "", I.value = !0, Y.value = "";
        try {
          F.value = await Re();
        } catch (L) {
          Y.value = ae.errorMessage(L);
        } finally {
          I.value = !1;
        }
      }
    }
    function ne() {
      if (D.value) {
        D.value = !1;
        return;
      }
      H();
    }
    async function P(L) {
      if (!C.value) {
        if (L === E.value?.person?.id) {
          D.value = !1;
          return;
        }
        C.value = !0;
        try {
          await ee("identity.set", { personId: L }), await he(), D.value = !1;
          const s = E.value?.person?.name || "";
          l.success(t.t("当前身份已切换为 {name}", { name: s }));
        } catch (s) {
          Y.value = ae.errorMessage(s), l.error(ae.errorMessage(s));
        } finally {
          C.value = !1;
        }
      }
    }
    const o = e.ref(null), i = e.ref(!1);
    function k(L) {
      L.key === "Escape" && i.value && (i.value = !1);
    }
    function M(L) {
      if (i.value && L.target instanceof Element && !o.value?.contains(L.target) && !L.target.closest(".mm-mob-modal") && (i.value = !1), !D.value) return;
      const s = O.value;
      s && L.target instanceof Node && s.contains(L.target) || (D.value = !1);
    }
    async function h() {
      c.value = "";
      try {
        await he();
      } catch (L) {
        c.value = ae.errorMessage(L);
      }
    }
    async function K() {
      if (!a.value) {
        a.value = !0;
        try {
          await ee("demo.load"), rt(), await he(), d.value += 1, l.success(t.t("演示数据已载入"));
        } catch (L) {
          l.error(ae.errorMessage(L));
        } finally {
          a.value = !1;
        }
      }
    }
    let te = null;
    function R() {
      te || (te = setTimeout(() => {
        te = null, he().catch(() => {
        });
        try {
          y.value?.refresh?.();
        } catch {
        }
      }, 300));
    }
    const oe = e.computed(() => !!m.value && !E.value?.person && m.value.org.peopleCount > 0 && !!m.value.canSwitchIdentity);
    e.watch(() => m.value?.setupPending, (L) => {
      L && !Tt.value && (Tt.value = !0, f.value = !0);
    }, { immediate: !0 }), e.watch(oe, (L) => {
      L && (f.value = !0);
    }, { immediate: !0 });
    function x() {
      f.value = !1, rt(), d.value += 1, l.success(t.t("配置已保存，可以开始使用了"));
    }
    e.watch(() => E.value, (L) => {
      L?.isAdmin && L.person?.id && El(L.person.id);
    }, { immediate: !0 }), e.watch(() => E.value?.person?.id, () => {
      for (const L of Object.keys(N)) delete N[L];
    }), e.watch([r, () => E.value?.isAdmin, m], () => {
      m.value && r.value === "settings" && !E.value?.isAdmin && tt("home");
    }), e.watch(r, (L) => {
      try {
        localStorage.setItem(Wt, L);
      } catch {
      }
    });
    const ie = ct.useRoute(), ye = ct.useRouter();
    function ve() {
      const L = ie?.query || {}, s = vl(L.mmOpen);
      if (!s) return;
      Be(s);
      const _ = {};
      for (const [w, se] of Object.entries(L)) w !== "mmOpen" && w !== "mmN" && (_[w] = se);
      try {
        Promise.resolve(ye?.replace?.({ path: ie.path, query: _ })).catch(() => {
        });
      } catch {
      }
    }
    e.watch(() => [ie?.query?.mmOpen, ie?.query?.mmN], ve, { immediate: !0 });
    let W = null;
    return e.onMounted(() => {
      if (Ie.value.seq === 0)
        try {
          const L = localStorage.getItem(Wt);
          L && p.some((s) => s.key === L) && L !== "home" && tt(L);
        } catch {
        }
      h(), W = Pe((L) => {
        L && (L.type === "changed" ? ((L.scope === "org" || L.scope === "all") && rt(), R()) : L.type === "mobile" && m.value && (m.value = { ...m.value, mobile: { running: L.running, url: L.url } }));
      }), document.addEventListener("mousedown", M), document.addEventListener("keydown", k);
    }), e.onBeforeUnmount(() => {
      W?.(), te && clearTimeout(te), document.removeEventListener("mousedown", M), document.removeEventListener("keydown", k);
    }), (L, s) => (e.openBlock(), e.createElementBlock("div", o_, [
      e.createElementVNode("section", s_, [
        e.createElementVNode("div", r_, [
          e.createVNode(pl),
          s[13] || (s[13] = e.createElementVNode(
            "span",
            {
              class: "mm-mark",
              "aria-hidden": "true"
            },
            null,
            -1
            /* CACHED */
          )),
          e.createElementVNode(
            "h1",
            null,
            e.toDisplayString(L.$t("泰途会议智能管理")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            i_,
            e.toDisplayString(L.$t("会议 → 纪要 → 任务 → 跟进 → 归档，全流程闭环")),
            1
            /* TEXT */
          ),
          s[14] || (s[14] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          e.unref(m) ? (e.openBlock(), e.createElementBlock("span", {
            key: 0,
            class: e.normalizeClass(["mm-wecom", { on: e.unref(m).wecomConnected || e.unref(m).pushChannel === "webhook" }]),
            title: e.unref(m).wecomConnected ? L.$t("通讯录与消息卡片走企业微信") : e.unref(m).pushChannel === "webhook" ? L.$t("通知发到企微群（群机器人）") : L.$t("没有配置企业微信：通知只进系统内消息中心"),
            "data-test": "mm-wecom"
          }, e.toDisplayString(e.unref(m).wecomConnected ? L.$t("企微已连接") : e.unref(m).pushChannel === "webhook" ? L.$t("群机器人已连接") : L.$t("未连接企微")), 11, c_)) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 手机端：原来在首页底部的横条，收进这个按钮（点开是同一张卡：服务开关、地址、本人专属二维码） "),
          e.unref(m) ? (e.openBlock(), e.createElementBlock(
            "div",
            {
              key: 1,
              ref_key: "mobRoot",
              ref: o,
              class: "mm-mobbtn"
            },
            [
              e.createElementVNode("button", {
                type: "button",
                class: e.normalizeClass(["ss-btn sm", { on: i.value }]),
                "aria-expanded": i.value,
                title: e.unref(m).mobile?.running ? L.$t("手机页服务运行中，点开扫码") : L.$t("手机页服务未开启"),
                "data-test": "mm-mobile-toggle",
                onClick: s[0] || (s[0] = (_) => i.value = !i.value)
              }, [
                s[9] || (s[9] = e.createElementVNode(
                  "i",
                  { class: "ri-smartphone-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(L.$t("手机端")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(["mm-mobbtn__dot", { on: e.unref(m).mobile?.running }]),
                    "aria-hidden": "true"
                  },
                  null,
                  2
                  /* CLASS */
                )
              ], 10, d_),
              i.value ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-mobbtn__panel",
                role: "dialog",
                "aria-label": L.$t("手机端"),
                "data-test": "mm-mobile-panel"
              }, [
                e.createVNode(ml)
              ], 8, m_)) : e.createCommentVNode("v-if", !0)
            ],
            512
            /* NEED_PATCH */
          )) : e.createCommentVNode("v-if", !0),
          e.unref(m) && (E.value?.isAdmin || oe.value) ? (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn sm",
            "data-test": "mm-setup-open",
            onClick: s[1] || (s[1] = (_) => f.value = !0)
          }, [
            s[10] || (s[10] = e.createElementVNode(
              "i",
              { class: "ri-settings-4-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(L.$t("配置引导")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createElementVNode(
            "div",
            {
              ref_key: "idRoot",
              ref: O,
              class: "mm-id"
            },
            [
              e.createElementVNode("button", {
                type: "button",
                class: e.normalizeClass(["mm-id__pill", { switchable: b.value }]),
                disabled: !e.unref(m),
                title: b.value ? L.$t("切换当前身份") : L.$t("只有管理员可以切换身份"),
                "data-test": "mm-identity",
                onClick: ne
              }, [
                E.value?.person ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(T.value) + " · " + e.toDisplayString(E.value.person.name),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 1 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(L.$t("选择身份")),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )),
                b.value ? (e.openBlock(), e.createElementBlock("i", p_)) : e.createCommentVNode("v-if", !0)
              ], 10, u_),
              D.value ? (e.openBlock(), e.createElementBlock("div", v_, [
                e.createElementVNode(
                  "p",
                  k_,
                  e.toDisplayString(L.$t("切换后按这个人的角色显示按钮（管理员代办、演示用）")),
                  1
                  /* TEXT */
                ),
                e.unref(We) && e.unref(We) !== E.value?.person?.id && S.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "mm-id__back",
                  onClick: s[2] || (s[2] = (_) => P(e.unref(We)))
                }, [
                  s[11] || (s[11] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-go-back-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(L.$t("回到 {name}（管理员）", { name: S.value })),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": s[3] || (s[3] = (_) => A.value = _),
                  class: "mm-id__search",
                  type: "search",
                  placeholder: L.$t("搜索姓名")
                }, null, 8, g_), [
                  [e.vModelText, A.value]
                ]),
                I.value ? (e.openBlock(), e.createElementBlock("p", y_, [
                  s[12] || (s[12] = e.createElementVNode(
                    "i",
                    { class: "ri-loader-4-line spin" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(L.$t("正在加载人员…")),
                    1
                    /* TEXT */
                  )
                ])) : Y.value ? (e.openBlock(), e.createElementBlock(
                  "p",
                  f_,
                  e.toDisplayString(Y.value),
                  1
                  /* TEXT */
                )) : (e.openBlock(), e.createElementBlock("div", E_, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(V.value, (_) => (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      {
                        key: _.id
                      },
                      [
                        e.createElementVNode(
                          "h5",
                          null,
                          e.toDisplayString(_.name),
                          1
                          /* TEXT */
                        ),
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(_.people, (w) => (e.openBlock(), e.createElementBlock("button", {
                            key: w.id,
                            type: "button",
                            class: e.normalizeClass(["mm-id__row", { on: w.id === E.value?.person?.id }]),
                            disabled: C.value,
                            "data-test": `mm-identity-${w.id}`,
                            onClick: (se) => P(w.id)
                          }, [
                            e.createElementVNode(
                              "span",
                              {
                                class: "mm-av",
                                style: e.normalizeStyle({ background: e.unref(fe)(w.name).color })
                              },
                              e.toDisplayString(e.unref(fe)(w.name).text),
                              5
                              /* TEXT, STYLE */
                            ),
                            e.createElementVNode(
                              "span",
                              $_,
                              e.toDisplayString(w.name),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(w.title || ""),
                              1
                              /* TEXT */
                            ),
                            q(w.id) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              V_,
                              e.toDisplayString(L.$t("管理员")),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0)
                          ], 10, N_))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ],
                      64
                      /* STABLE_FRAGMENT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  V.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                    "p",
                    b_,
                    e.toDisplayString(L.$t("找不到人员请联系管理员同步通讯录")),
                    1
                    /* TEXT */
                  ))
                ]))
              ])) : e.createCommentVNode("v-if", !0)
            ],
            512
            /* NEED_PATCH */
          )
        ]),
        e.createElementVNode("nav", h_, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(B.value, (_) => (e.openBlock(), e.createElementBlock("button", {
              key: _.key,
              type: "button",
              role: "tab",
              class: e.normalizeClass(["mm-tab", { active: r.value === _.key }]),
              "aria-selected": r.value === _.key,
              "data-test": `mm-tab-${_.key}`,
              onClick: (w) => e.unref(tt)(_.key)
            }, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(_.title),
                1
                /* TEXT */
              ),
              v(_.key) ? (e.openBlock(), e.createElementBlock(
                "em",
                B_,
                e.toDisplayString(v(_.key)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ], 10, __))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      c.value && !e.unref(m) ? (e.openBlock(), e.createElementBlock("p", S_, [
        s[15] || (s[15] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(c.value),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-link",
            onClick: h
          },
          e.toDisplayString(L.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.unref(m) ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.unref(m).org.peopleCount === 0 ? (e.openBlock(), e.createElementBlock("p", D_, [
            s[17] || (s[17] = e.createElementVNode(
              "i",
              { class: "ri-team-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(u.value ? L.$t("还没有组织人员：可在「系统设置 → 通讯录同步」同步企业微信通讯录，也可以先载入演示数据走一遍全流程。") : L.$t("还没有组织人员，请联系管理员同步通讯录。")),
              1
              /* TEXT */
            ),
            u.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn sm primary",
              disabled: a.value,
              "data-test": "mm-demo-load",
              onClick: K
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(a.value ? "ri-loader-4-line spin" : "ri-magic-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(L.$t("载入演示数据")),
                1
                /* TEXT */
              )
            ], 8, C_)) : e.createCommentVNode("v-if", !0)
          ])) : E.value?.person ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", T_, [
            s[18] || (s[18] = e.createElementVNode(
              "i",
              { class: "ri-user-search-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(L.$t("还没有选择当前身份：点右上角选择你是谁，按钮按你的角色显示。")),
              1
              /* TEXT */
            ),
            b.value ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                onClick: H
              },
              e.toDisplayString(L.$t("选择身份")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])),
          (e.openBlock(), e.createElementBlock("div", {
            key: g.value,
            class: "mm-body"
          }, [
            E.value?.person ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                r.value === "home" ? (e.openBlock(), e.createBlock(
                  ha,
                  {
                    key: 0,
                    ref_key: "tabRef",
                    ref: y,
                    onRole: s[4] || (s[4] = (_) => $("home", _))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : r.value === "meetings" ? (e.openBlock(), e.createBlock(
                  uu,
                  {
                    key: 1,
                    ref_key: "tabRef",
                    ref: y,
                    onRole: s[5] || (s[5] = (_) => $("meetings", _))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : r.value === "tasks" ? (e.openBlock(), e.createBlock(
                  Fv,
                  {
                    key: 2,
                    ref_key: "tabRef",
                    ref: y,
                    onRole: s[6] || (s[6] = (_) => $("tasks", _))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : r.value === "projects" ? (e.openBlock(), e.createBlock(
                  Cy,
                  {
                    key: 3,
                    ref_key: "tabRef",
                    ref: y,
                    onRole: s[7] || (s[7] = (_) => $("projects", _))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : e.createCommentVNode("v-if", !0)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.createCommentVNode("v-if", !0),
            r.value === "settings" ? (e.openBlock(), e.createBlock(
              LV,
              {
                key: 1,
                ref_key: "tabRef",
                ref: y
              },
              null,
              512
              /* NEED_PATCH */
            )) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock("p", w_, [
        s[16] || (s[16] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(L.$t("正在加载工作台…")),
          1
          /* TEXT */
        )
      ])),
      f.value ? (e.openBlock(), e.createBlock(a_, {
        key: 3,
        onClose: s[8] || (s[8] = (_) => f.value = !1),
        onDone: x
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), A_ = /* @__PURE__ */ de(I_, [["__scopeId", "data-v-af0caf2f"]]), Dt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:pinyin-pro"];
if (!Dt) throw new Error("宿主模块未就绪：npm:pinyin-pro");
Dt.default;
const M_ = /* @__PURE__ */ ul({
  __proto__: null
}, [Dt]);
export {
  A_ as default
};
