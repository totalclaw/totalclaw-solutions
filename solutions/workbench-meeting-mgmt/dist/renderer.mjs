function Ol(l, s) {
  for (var n = 0; n < s.length; n++) {
    const i = s[n];
    if (typeof i != "string" && !Array.isArray(i)) {
      for (const m in i)
        if (m !== "default" && !(m in l)) {
          const a = Object.getOwnPropertyDescriptor(i, m);
          a && Object.defineProperty(l, m, a.get ? a : {
            enumerable: !0,
            get: () => i[m]
          });
        }
    }
  }
  return Object.freeze(Object.defineProperty(l, Symbol.toStringTag, { value: "Module" }));
}
const e = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue"];
if (!e) throw new Error("宿主模块未就绪：npm:vue");
e.default;
const Et = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue-router"];
if (!Et) throw new Error("宿主模块未就绪：npm:vue-router");
Et.default;
const t = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/i18n.ts"];
if (!t) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/i18n.ts");
t.default;
const $e = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/stores/notification.ts"];
if (!$e) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/stores/notification.ts");
$e.default;
const kl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/PageBackButton.vue"];
if (!kl) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/PageBackButton.vue");
const Ul = kl.default, Ut = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/ipcPlain.ts"];
if (!Ut) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/ipcPlain.ts");
Ut.default;
const Rt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/humanize.ts"];
if (!Rt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/humanize.ts");
Rt.default;
const se = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts"];
if (!se) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts");
se.default;
function be(l, s) {
  return l == null || l === "" ? s || "" : Rt.humanizeErrorMessage(l, s || t.t("操作失败，请稍后重试"));
}
const Yt = "⟪totalclaw-ipc-meta⟫";
function jt(l) {
  const s = l, n = [typeof l == "string" ? l : s?.message, s?.sourceMessage, s?.stack].filter((m) => typeof m == "string" && !!m), i = [];
  for (const m of n) {
    const a = m.indexOf(Yt);
    if (i.push(a >= 0 ? m.slice(0, a) : m), !(a < 0))
      try {
        const c = JSON.parse(m.slice(a + Yt.length).split(/\r?\n/, 1)[0] || "")?.sourceMessage;
        typeof c == "string" && c && i.push(c);
      } catch {
      }
  }
  return i.join(`
`);
}
async function ne(l, s) {
  const n = window.electronAPI?.workbenches?.meetingMgmt;
  if (!n?.invoke) throw new Error(t.t("泰途会议智能管理接口不可用，请重启应用"));
  return n.invoke(l, Ut.toPlain(s ?? {}));
}
function Re(l) {
  const s = window.electronAPI?.workbenches?.meetingMgmt;
  return s?.onEvent ? s.onEvent(l) : () => {
  };
}
const Ue = {
  contacts: "https://work.weixin.qq.com/wework_admin/frame#contacts",
  apps: "https://work.weixin.qq.com/wework_admin/frame#apps",
  profile: "https://work.weixin.qq.com/wework_admin/frame#profile",
  webhookDoc: "https://developer.work.weixin.qq.com/document/path/91770"
};
function Ae(l) {
  if (!l) return;
  const s = window.electronAPI;
  typeof s?.openExternal == "function" ? s.openExternal(l) : typeof s?.shell?.openExternal == "function" ? s.shell.openExternal(l) : window.open(l, "_blank", "noopener");
}
const ke = e.ref(null), Jt = e.ref(!1);
async function _e() {
  const l = await ne("boot");
  return ke.value = l, l;
}
const bt = e.ref(""), Pe = e.ref({ tab: "home", seq: 0 });
function dt(l) {
  Pe.value = { tab: l, seq: Pe.value.seq + 1 };
}
const Qt = e.ref("");
function Ce(l) {
  const s = l.kind === "task" ? "tasks" : l.kind === "meeting" || l.kind === "meeting_plan" ? "meetings" : "projects";
  Pe.value = { tab: s, link: l, seq: Pe.value.seq + 1 };
}
function Rl(l) {
  const s = Array.isArray(l) ? l[0] : l;
  if (typeof s != "string") return null;
  const n = /^(meeting|meeting_plan|task|project|project_summary|report):([A-Za-z0-9_-]{1,80})$/.exec(s.trim());
  return n ? { kind: n[1], id: n[2] } : null;
}
const It = {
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
}, gl = [
  { key: "upload", label: t.t("上传"), statuses: ["pending_upload"] },
  { key: "process", label: t.t("处理"), statuses: ["processing", "failed", "pending_assign"] },
  { key: "confirm", label: t.t("发言确认"), statuses: ["pending_confirm"] },
  { key: "review", label: t.t("终审"), statuses: ["pending_review"] },
  { key: "final", label: t.t("定稿"), statuses: ["finalized", "ended"] },
  { key: "plan", label: t.t("方案"), statuses: ["pending_owner", "plan_confirm"] },
  { key: "dispatched", label: t.t("已派发"), statuses: ["dispatched"] }
];
function ql(l) {
  const s = gl.findIndex((n) => n.statuses.includes(l));
  return s < 0 ? 0 : s;
}
const Lt = {
  offline: t.t("线下"),
  tencent: t.t("腾讯会议"),
  zoom: t.t("Zoom")
}, st = {
  to_accept: t.t("待接收"),
  not_started: t.t("未开始"),
  in_progress: t.t("进行中"),
  done: t.t("已完成"),
  cancelled: t.t("已取消")
};
function yl(l) {
  return l ? l.stage === "review" ? t.t("异议处理中 · 待复核") : l.stage === "dept_reply" ? t.t("异议处理中 · 待部门回应") : l.stage === "arbitration" ? t.t("异议处理中 · 待裁决") : "" : "";
}
const Ft = {
  content: t.t("任务内容"),
  time: t.t("时间节点"),
  requirement: t.t("执行要求")
}, mt = {
  active: t.t("进行中"),
  closing: t.t("结项中"),
  archived: t.t("已归档")
}, Hl = {
  assign_speaker: t.t("待指认"),
  confirm_speech: t.t("发言确认"),
  review_minutes: t.t("纪要终审"),
  decide_tasks: t.t("定稿待选择"),
  assign_owner: t.t("指定负责人"),
  confirm_plan: t.t("方案确认"),
  accept_task: t.t("待接收"),
  update_progress: t.t("更新进度"),
  do_task: t.t("我接收的任务"),
  review_objection: t.t("异议复核"),
  dept_reply: t.t("异议回应"),
  arbitrate: t.t("待裁决"),
  review_report: t.t("报告审核"),
  retry_process: t.t("处理失败"),
  resolve_dispute: t.t("发言人说不是本人"),
  proxy_confirm: t.t("离职人员待确认")
}, Kl = {
  assign_speaker: t.t("去指认"),
  confirm_speech: t.t("确认发言"),
  review_minutes: t.t("去终审"),
  decide_tasks: t.t("去选择"),
  assign_owner: t.t("去指定"),
  confirm_plan: t.t("确认方案"),
  accept_task: t.t("去接收"),
  update_progress: t.t("查看任务"),
  do_task: t.t("查看任务"),
  review_objection: t.t("去复核"),
  dept_reply: t.t("去回应"),
  arbitrate: t.t("去裁决"),
  review_report: t.t("去审核"),
  retry_process: t.t("去重试"),
  resolve_dispute: t.t("去处理"),
  proxy_confirm: t.t("去代确认")
};
t.t("发言待确认"), t.t("发言确认催办"), t.t("纪要待终审"), t.t("正式纪要已生成"), t.t("方案待确认"), t.t("新任务待接收"), t.t("进度更新提醒"), t.t("到期提醒"), t.t("逾期提醒"), t.t("异议待复核"), t.t("调整后方案待确认"), t.t("待裁决"), t.t("裁决结果"), t.t("进度汇总报告"), t.t("总结报告待审核"), t.t("项目已归档"), t.t("任务已完成"), t.t("进度更新"), t.t("发言人说不是本人"), t.t("转写完成"), t.t("转写失败"), t.t("催办");
const Xt = ["#e05a8a", "#3b82f6", "#f59e0b", "#8b5cf6", "#ef4444", "#0ea5a4", "#16a34a", "#6366f1", "#d97706", "#0284c7"];
function fe(l) {
  const s = String(l || "?");
  let n = 0;
  for (const i of s) n = n * 31 + i.charCodeAt(0) >>> 0;
  return { text: s.slice(0, 1), color: Xt[n % Xt.length] };
}
const qt = (l) => l && /^\d{4}-\d{2}-\d{2}$/.test(l) ? l.slice(5) : l || "-";
function Pt(l) {
  if (!l) return "-";
  const s = new Date(l), n = (i) => String(i).padStart(2, "0");
  return `${s.getFullYear()}-${n(s.getMonth() + 1)}-${n(s.getDate())}`;
}
function je(l) {
  const s = Math.max(0, Math.floor(l || 0)), n = Math.floor(s / 3600), i = Math.floor(s % 3600 / 60), m = s % 60, a = (c) => String(c).padStart(2, "0");
  return n ? `${n}:${a(i)}:${a(m)}` : `${a(i)}:${a(m)}`;
}
function fl(l, s = Date.now()) {
  if (!l) return "";
  const n = s - l;
  if (n < 6e4) return t.t("刚刚");
  if (n < 36e5) return t.t("{n} 分钟前", { n: Math.floor(n / 6e4) });
  const i = new Date(l), m = (d) => String(d).padStart(2, "0"), a = new Date(s), c = new Date(s - 864e5), o = `${m(i.getHours())}:${m(i.getMinutes())}`;
  return i.toDateString() === a.toDateString() ? t.t("今天 {t}", { t: o }) : i.toDateString() === c.toDateString() ? t.t("昨天 {t}", { t: o }) : `${m(i.getMonth() + 1)}-${m(i.getDate())} ${o}`;
}
const Zt = e.ref(!1), zt = e.ref(""), $l = "totalclaw:meeting-mgmt-operator:v1";
function Wl() {
  try {
    return localStorage.getItem($l) || "";
  } catch {
    return "";
  }
}
const tt = e.ref(Wl());
function Gl(l) {
  tt.value = l;
  try {
    localStorage.setItem($l, l);
  } catch {
  }
}
let lt = null;
function Qe(l = !1) {
  if (!l && lt && Date.now() - lt.at < 3e4) return lt.data;
  const s = ne("people.list").then((n) => ({ depts: n?.depts ?? [], people: n?.people ?? [] }));
  return lt = { at: Date.now(), data: s }, s.catch(() => {
    lt = null;
  }), s;
}
function Nt() {
  lt = null;
}
function Nl(l, s = "", n) {
  const i = s.trim().toLowerCase(), m = l.people.filter((d) => !d.left && !0 && (!i || d.name.toLowerCase().includes(i) || (d.title || "").toLowerCase().includes(i))), a = [], c = /* @__PURE__ */ new Set();
  for (const d of l.depts) {
    const r = m.filter((N) => N.deptId === d.id);
    c.add(d.id), r.length && a.push({ id: d.id, name: d.name, people: r });
  }
  const o = m.filter((d) => !c.has(d.deptId));
  return o.length && a.push({ id: "", name: t.t("其他"), people: o }), a;
}
const Fe = (l) => String(l).padStart(2, "0");
function Oe(l) {
  if (!l) return "-";
  const s = new Date(l);
  return `${s.getFullYear()}-${Fe(s.getMonth() + 1)}-${Fe(s.getDate())} ${Fe(s.getHours())}:${Fe(s.getMinutes())}`;
}
function Vt(l) {
  if (!l) return "-";
  const s = new Date(l);
  return `${Fe(s.getMonth() + 1)}-${Fe(s.getDate())}`;
}
function ht(l) {
  const s = new Date(l);
  return `${s.getFullYear()}-${Fe(s.getMonth() + 1)}-${Fe(s.getDate())}`;
}
function Yl(l) {
  const s = new Date(l);
  return `${ht(l)}T${Fe(s.getHours())}:${Fe(s.getMinutes())}`;
}
function Jl(l) {
  const s = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(l || "");
  return s ? new Date(+s[1], +s[2] - 1, +s[3], +s[4], +s[5]).getTime() : NaN;
}
function Ql(l) {
  const s = Number(l) || 0;
  return s >= 1024 ** 3 ? `${(s / 1024 ** 3).toFixed(2)} GB` : s >= 1024 ** 2 ? `${(s / 1024 ** 2).toFixed(1)} MB` : s >= 1024 ? `${Math.round(s / 1024)} KB` : `${s} B`;
}
function Xl(l) {
  const s = Math.round(Number(l) || 0);
  if (!s) return "";
  const n = Math.max(1, Math.round(s / 60));
  return n < 60 ? t.t("{n} 分钟", { n }) : t.t("{h} 小时 {m} 分", { h: Math.floor(n / 60), m: Fe(n % 60) });
}
function Zl(l) {
  const s = Math.max(0, Math.floor(l / 1e3));
  if (s < 60) return t.t("{n} 秒", { n: s });
  const n = Math.floor(s / 60);
  return n < 60 ? t.t("{m} 分 {s} 秒", { m: n, s: s % 60 }) : t.t("{h} 小时 {m} 分", { h: Math.floor(n / 60), m: Fe(n % 60) });
}
const xl = () => [t.t("周日"), t.t("周一"), t.t("周二"), t.t("周三"), t.t("周四"), t.t("周五"), t.t("周六")];
function en(l, s = Date.now()) {
  const n = /^(\d{4})-(\d{2})-(\d{2})$/.exec(l || "");
  if (!n) return { day: "", md: l || "-" };
  const i = `${n[2]}-${n[3]}`;
  if (l === ht(s)) return { day: t.t("今天"), md: i };
  if (l === ht(s + 864e5)) return { day: t.t("明天"), md: i };
  const m = new Date(+n[1], +n[2] - 1, +n[3]).getDay();
  return { day: xl()[m], md: i };
}
const it = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
function tn(l) {
  const s = l + 1;
  let n = !1;
  try {
    n = String(t.i18n.global.locale.value || "zh-CN") === "zh-CN";
  } catch {
    n = !0;
  }
  if (!n) return String(s);
  const i = it[10];
  return s <= 10 ? it[s] : s < 20 ? i + it[s - 10] : s < 100 ? it[Math.floor(s / 10)] + i + (s % 10 ? it[s % 10] : "") : String(s);
}
const _t = {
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
}, ot = {
  extract: t.t("提取音轨"),
  transcribe: t.t("转写"),
  diarize: t.t("识别发言人"),
  parse: t.t("解析文字记录"),
  organize: t.t("AI 整理纪要"),
  done: t.t("处理完成")
}, xt = {
  audio: t.t("录音"),
  video: t.t("录屏"),
  transcript: t.t("文字记录")
};
function el(l, s) {
  const n = Array.isArray(l) ? l : [], i = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Map();
  for (const o of n) {
    if (o.projectId) {
      const d = i.get(o.projectId) ?? { id: o.projectId, label: o.projectName || o.projectId, count: 0 };
      d.count += 1, i.set(o.projectId, d);
    }
    if (o.meetingId && (!s || o.projectId === s)) {
      const d = m.get(o.meetingId) ?? { id: o.meetingId, label: "", title: o.meetingTitle || o.meetingId, projectName: o.projectName || "", count: 0 };
      d.count += 1, m.set(o.meetingId, d);
    }
  }
  const a = [...m.values()].map((o) => ({ ...o, label: s || !o.projectName ? o.title : `${o.title} · ${o.projectName}` })), c = /* @__PURE__ */ new Map();
  for (const o of a) {
    const d = (c.get(o.label) ?? 0) + 1;
    c.set(o.label, d), d > 1 && (o.label = `${o.label} (${d})`);
  }
  return {
    projects: [...i.values()],
    meetings: a.map(({ id: o, label: d, count: r }) => ({ id: o, label: d, count: r }))
  };
}
function tl(l, s) {
  return (Array.isArray(l) ? l : []).filter((i) => (!s.projectId || i.projectId === s.projectId) && (!s.meetingId || i.meetingId === s.meetingId));
}
const ll = [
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
  "do_task",
  "review_report"
], Bt = { urgent: 0, today: 1, week: 2 };
function ln(l) {
  const s = Array.isArray(l) ? l : [], n = /* @__PURE__ */ new Map();
  for (const a of s) {
    const c = a.type === "update_progress" && a.urgency === "urgent" ? "overdue_task" : a.type;
    n.has(c) || n.set(c, []), n.get(c).push(a);
  }
  const i = (a) => {
    const c = ll.indexOf(a);
    return c < 0 ? ll.length : c;
  }, m = [...n.entries()].map(([a, c]) => ({
    key: a,
    title: a === "overdue_task" ? t.t("任务逾期") : Hl[a] || a,
    urgent: c.some((o) => o.urgency === "urgent"),
    items: [...c].sort((o, d) => Bt[o.urgency] - Bt[d.urgency] || (o.at || 0) - (d.at || 0))
  }));
  return m.sort((a, c) => Number(c.urgent) - Number(a.urgent) || i(a.key) - i(c.key)), m;
}
const nn = {
  speech_confirm: t.t("等确认发言"),
  plan_confirm: t.t("等确认方案"),
  accept_task: t.t("等接收任务"),
  dept_reply: t.t("等回应驳回"),
  task_overdue: t.t("任务逾期"),
  task_progress: t.t("等更新进度")
}, nl = ["speech_confirm", "plan_confirm", "accept_task", "dept_reply", "task_overdue", "task_progress"];
function an(l) {
  const s = /* @__PURE__ */ new Map();
  for (const i of Array.isArray(l) ? l : [])
    s.has(i.type) || s.set(i.type, []), s.get(i.type).push(i);
  const n = (i) => {
    const m = nl.indexOf(i);
    return m < 0 ? nl.length : m;
  };
  return [...s.entries()].map(([i, m]) => ({
    key: i,
    title: nn[i] || i,
    urgent: m.some((a) => a.urgency === "urgent"),
    items: [...m].sort((a, c) => Bt[a.urgency] - Bt[c.urgency] || (a.since || 0) - (c.since || 0))
  })).sort((i, m) => Number(m.urgent) - Number(i.urgent) || n(i.key) - n(m.key));
}
function on(l) {
  if (!l) return "";
  const s = l.me?.person?.name;
  if (s && (l.projects || []).some((i) => i.ownerName === s)) return t.t("项目负责人");
  const n = new Set((l.todos || []).map((i) => i.type));
  return n.has("arbitrate") || n.has("review_report") ? t.t("项目负责人") : n.has("review_minutes") || n.has("assign_speaker") || n.has("decide_tasks") || n.has("assign_owner") || n.has("retry_process") || n.has("resolve_dispute") || n.has("proxy_confirm") ? t.t("主持人") : n.has("confirm_plan") || n.has("review_objection") ? t.t("任务负责人") : n.has("accept_task") || n.has("update_progress") || n.has("do_task") || n.has("dept_reply") ? t.t("部门负责人") : n.has("confirm_speech") ? t.t("发言人") : l.me?.isAdmin ? t.t("管理员") : t.t("项目成员");
}
function sn(l, s) {
  if (!l) return "";
  const n = l.meeting.status;
  return l.my.isPlanOwner && (n === "plan_confirm" || n === "dispatched") ? t.t("任务负责人") : l.my.isHost ? t.t("主持人") : l.my.isPlanOwner ? t.t("任务负责人") : l.my.isSpeaker ? t.t("发言人") : s && l.meeting.attendeeIds.includes(s) ? t.t("参会人") : t.t("项目成员");
}
function Je(l, s) {
  return l.speakers.find((n) => n.label === s)?.personId;
}
function Mt(l, s) {
  return l.speakers.find((n) => n.label === s);
}
function rn(l, s) {
  return Mt(l, s)?.kind === "ignored";
}
function ut(l, s) {
  const n = Mt(l.meeting, s);
  if (n?.kind === "external") return n.externalName || s;
  if (n?.kind === "ignored") return t.t("无效 / 杂音");
  const i = n?.personId;
  return i && l.names[i] ? l.names[i].name : t.t("未识别 {label}", { label: s });
}
function cn(l, s) {
  const n = Mt(l.meeting, s);
  return n?.kind === "external" ? t.t("外部") : n?.personId && l.names[n.personId]?.left ? t.t("已离职") : "";
}
function pt(l, s, n) {
  if (Mt(l.meeting, s)?.kind) return !1;
  if (l.my.myLabels.includes(s)) return !0;
  const i = Je(l.meeting, s);
  return !!n && i === n;
}
function dn(l, s) {
  const n = l.meeting;
  return n.status !== "pending_confirm" || !n.segments.some((m) => pt(l, m.speakerLabel, s)) ? !1 : l.my.isHost ? (s ? n.confirmations.find((m) => m.personId === s) : void 0)?.status === "pending" : !0;
}
function mn(l, s, n = 2) {
  const i = l.meeting.segments.map((a, c) => ({ s: a, idx: c })).sort((a, c) => a.s.start - c.s.start || a.idx - c.idx).map((a) => a.s), m = /* @__PURE__ */ new Map();
  for (let a = 0; a < i.length; a++) {
    const c = i[a];
    if (!pt(l, c.speakerLabel, s)) continue;
    const o = [];
    for (let d = a - 1; d >= 0 && o.length < n; d--) {
      const r = i[d];
      if (pt(l, r.speakerLabel, s)) break;
      o.unshift(r);
    }
    o.length && m.set(c.id, o);
  }
  return m;
}
function un(l) {
  const s = l.meeting, n = new Map(s.segments.map((o) => [o.id, o])), i = /* @__PURE__ */ new Set(), m = [], a = (o) => {
    const d = [];
    for (const r of o) {
      const N = n.get(r);
      if (!N) continue;
      const f = ut(l, N.speakerLabel);
      d.includes(f) || d.push(f);
    }
    return d;
  };
  for (const o of s.topics || []) {
    const d = (o.segmentIds || []).filter((r) => n.has(r) && !i.has(r));
    d.forEach((r) => i.add(r)), m.push({ id: o.id, title: o.title, segmentIds: d, speakers: a(d) });
  }
  const c = s.segments.filter((o) => !i.has(o.id)).sort((o, d) => o.start - d.start).map((o) => o.id);
  return c.length && m.push({ id: "__rest", title: m.length ? t.t("其他发言") : t.t("全部发言"), segmentIds: c, speakers: a(c) }), m;
}
function pn(l, s) {
  const n = l?.log?.length ? l.log[l.log.length - 1].at : void 0;
  return Math.max(s || 0, n || 0, l?.startedAt || 0) || void 0;
}
const vn = 10 * 6e4, kn = {
  key: 0,
  class: "mm-pcols__empty"
}, gn = {
  class: "mm-pcol c1",
  "data-test": "mm-pcol-projects"
}, yn = { class: "mm-pcol__head" }, fn = { class: "mm-pcol__n" }, $n = ["aria-label"], Nn = ["aria-selected", "tabindex", "data-key", "data-test", "title", "onClick", "onDblclick"], Vn = { class: "mm-item__main" }, En = ["title"], bn = ["title"], hn = { class: "mm-item__foot" }, _n = ["title"], Bn = { class: "mm-bar" }, wn = {
  class: "mm-pcol c2",
  "data-test": "mm-pcol-meetings"
}, Sn = { class: "mm-pcol__head" }, Dn = { class: "mm-pcol__n" }, Cn = {
  key: 0,
  class: "mm-pcol__ctx",
  "data-test": "mm-pcol-project-ctx"
}, Tn = ["title"], In = ["aria-label"], Mn = {
  key: 0,
  class: "mm-pcol__none",
  "data-test": "mm-pcol-meetings-empty"
}, An = ["aria-selected", "tabindex", "data-key", "data-test", "title", "onClick", "onDblclick"], zn = { class: "mm-item__main" }, jn = ["title"], Ln = ["title"], Fn = { class: "mm-item__foot" }, Pn = ["title"], On = { class: "mm-bar" }, Un = {
  class: "mm-pcol prog",
  "data-test": "mm-pcol-progress"
}, Rn = { class: "mm-pcol__head" }, qn = ["title"], Hn = { class: "mm-prog__head" }, Kn = ["aria-label"], Wn = ["aria-current"], Gn = { class: "mm-steps__dot" }, Yn = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Jn = { class: "mm-steps__label" }, Qn = { class: "mm-facts" }, Xn = {
  key: 0,
  class: "mm-bar wide"
}, Zn = {
  key: 1,
  class: "mm-prog__note",
  "data-test": "mm-prog-note"
}, xn = { class: "mm-facts" }, ea = {
  key: 0,
  class: "mm-bar wide"
}, ta = {
  key: 3,
  class: "mm-ptasks",
  "data-test": "mm-prog-tasks"
}, la = {
  key: 0,
  class: "mm-pcol__none inline"
}, na = { key: 1 }, aa = ["data-test"], oa = ["aria-expanded", "data-test", "onClick"], sa = {
  class: "mm-ptask__ico",
  "aria-hidden": "true"
}, ra = { class: "mm-item__main" }, ia = ["title"], ca = ["title"], da = { class: "mm-item__foot" }, ma = ["title"], ua = { class: "mm-bar" }, pa = ["data-test"], va = ["aria-label", "data-test"], ka = ["aria-current"], ga = { class: "mm-steps__dot" }, ya = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, fa = { class: "mm-steps__label" }, $a = { class: "mm-facts" }, Na = {
  key: 0,
  class: "mm-bar wide"
}, Va = { class: "mm-ptask__act" }, Ea = ["data-test", "onClick"], ba = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectColumns",
  props: {
    tree: {}
  },
  setup(l) {
    const s = l, n = { bad: "ri-error-warning-line", warn: "ri-time-line", ok: "ri-checkbox-circle-line" }, i = (k) => k.replace(/["\\]/g, "\\$&"), m = (k, x) => x ? Math.max(0, Math.min(100, Math.round(k / x * 100))) : 0, a = (k) => Math.max(0, Math.min(100, Math.round(Number(k) || 0))), c = (k, x, H) => x ? { pct: m(k, x), text: `${k}/${x}`, title: t.t("任务完成 {a}/{b}", { a: k, b: x }), bad: H > 0 } : void 0, o = e.computed(() => s.tree.map((k) => ({
      key: `p:${k.id}`,
      id: k.id,
      kind: "project",
      title: k.name,
      note: k.note,
      icon: "ri-folder-3-line",
      tone: k.overdue ? "bad" : k.status === "closing" ? "warn" : "brand",
      tags: [
        { text: mt[k.status] || k.status, tone: k.status === "active" ? "brand" : "warn" },
        ...k.isOwner ? [{ text: t.t("我负责"), tone: "" }] : []
      ],
      progress: c(k.done, k.total, k.overdue),
      late: k.overdue > 0
    })));
    function d(k) {
      return k.overdue ? "bad" : _t[k.status] || "";
    }
    function r(k) {
      return [
        { text: It[k.status] || k.status, tone: _t[k.status] || "" },
        ...k.isHost ? [{ text: t.t("我主持"), tone: "" }] : []
      ];
    }
    const N = e.ref(""), f = e.ref(""), y = /* @__PURE__ */ new Map(), b = e.computed(() => s.tree.find((k) => k.id === N.value)), B = e.computed(() => {
      const k = b.value;
      if (!k) return [];
      const x = k.meetings.map((H) => ({
        key: `m:${H.id}`,
        id: H.id,
        kind: "meeting",
        title: H.title,
        note: `${Vt(H.time)} · ${H.note}`,
        icon: "ri-vidicon-line",
        tone: d(H),
        tags: r(H),
        progress: c(H.done, H.total, H.overdue),
        late: H.overdue > 0
      }));
      if (k.otherTasks.length) {
        const H = k.otherTasks.filter((de) => de.overdue).length;
        x.push({
          key: `o:${k.id}`,
          id: k.id,
          kind: "other",
          title: t.t("其他任务"),
          note: t.t("{n} 项任务和你有关，但所属会议你没参加", { n: k.otherTasks.length }),
          icon: "ri-stack-line",
          tone: H ? "bad" : "muted",
          tags: [],
          progress: c(k.otherTasks.filter((de) => de.status === "done").length, k.otherTasks.length, H),
          late: H > 0
        });
      }
      return x;
    }), u = e.computed(() => f.value.startsWith("m:") ? b.value?.meetings.find((k) => `m:${k.id}` === f.value) : void 0), p = e.computed(() => !!b.value && f.value === `o:${b.value.id}`), g = e.computed(() => u.value?.tasks ?? (p.value ? b.value.otherTasks : [])), j = e.computed(() => {
      const k = u.value;
      return k ? k.status === "dispatched" ? t.t("这场会派发的任务你都看不到") : k.status === "ended" ? t.t("这场会不需要生成任务") : t.t("方案确认后才会派发任务") : "";
    }), z = e.computed(() => u.value?.title ?? (p.value ? t.t("其他任务") : b.value?.name ?? ""));
    function w() {
      const k = B.value.map((H) => H.key);
      if (k.includes(f.value)) return;
      const x = y.get(N.value);
      f.value = x && k.includes(x) ? x : k[0] ?? "";
    }
    e.watch(() => s.tree, (k) => {
      k.some((x) => x.id === N.value) || (N.value = k[0]?.id ?? ""), w();
    }, { immediate: !0 });
    const C = e.ref(null), M = e.ref(null), R = e.ref(null);
    function h(k) {
      k !== N.value && (N.value = k, f.value = "", w(), e.nextTick(() => {
        M.value?.scrollTo?.({ top: 0 }), R.value?.scrollTo?.({ top: 0 });
      }));
    }
    function $(k) {
      k !== f.value && (f.value = k, y.set(N.value, k), e.nextTick(() => R.value?.scrollTo?.({ top: 0 })));
    }
    const V = e.ref(/* @__PURE__ */ new Set());
    function E(k) {
      const x = new Set(V.value);
      x.has(k) ? x.delete(k) : x.add(k), V.value = x;
    }
    function A(k) {
      return k.status === "done" ? "ok" : k.overdue ? "bad" : k.objectionStage || k.status === "to_accept" ? "warn" : k.status === "in_progress" ? "brand" : "muted";
    }
    function K(k) {
      return k.status === "done" ? "ri-checkbox-circle-fill" : k.overdue ? "ri-error-warning-fill" : k.objectionStage ? "ri-question-answer-line" : "ri-checkbox-blank-circle-line";
    }
    function J(k) {
      const x = [];
      return k.objectionStage ? x.push({ text: t.t("异议中"), tone: "warn" }) : x.push({ text: st[k.status] || k.status, tone: k.status === "done" ? "ok" : k.status === "to_accept" ? "warn" : k.status === "in_progress" ? "brand" : "" }), k.overdue && x.push({ text: t.t("逾期 {n} 天", { n: Math.max(1, k.overdueDays) }), tone: "bad" }), k.mine ? x.push({ text: t.t("我的"), tone: "brand" }) : k.byMe && x.push({ text: t.t("我派发"), tone: "" }), x;
    }
    const W = [
      { label: t.t("录音处理"), statuses: ["pending_upload", "processing", "failed"] },
      { label: t.t("发言确认"), statuses: ["pending_assign", "pending_confirm"] },
      { label: t.t("纪要定稿"), statuses: ["pending_review", "finalized", "ended"] },
      { label: t.t("执行方案"), statuses: ["pending_owner", "plan_confirm"] },
      { label: t.t("任务派发"), statuses: ["dispatched"] }
    ], I = [
      { label: t.t("待接收"), status: "to_accept" },
      { label: t.t("未开始"), status: "not_started" },
      { label: t.t("进行中"), status: "in_progress" },
      { label: t.t("已完成"), status: "done" }
    ];
    function _(k) {
      const x = k.status, H = W.findIndex((de) => de.statuses.includes(x));
      return W.map((de, X) => ({
        label: de.label,
        state: x === "dispatched" ? "done" : x === "ended" ? X <= H ? "done" : "skip" : X < H ? "done" : X === H ? x === "failed" ? "bad" : "cur" : "todo"
      }));
    }
    function Q(k) {
      const x = I.findIndex((H) => H.status === k.status);
      return I.map((H, de) => ({
        label: H.label,
        state: k.status === "done" || de < x ? "done" : de === x ? k.overdue || k.objectionStage ? "bad" : "cur" : "todo"
      }));
    }
    function oe(k) {
      return [
        { label: t.t("时间"), value: Vt(k.time) },
        { label: t.t("主持人"), value: k.isHost ? t.t("{p0}（我）", { p0: k.hostName }) : k.hostName },
        ...k.total ? [
          { label: t.t("任务完成"), value: `${k.done}/${k.total}`, pct: m(k.done, k.total), tone: k.overdue ? "bad" : void 0 },
          { label: t.t("逾期任务"), value: k.overdue ? t.t("{n} 项", { n: k.overdue }) : t.t("没有"), tone: k.overdue ? "bad" : "ok" }
        ] : []
      ];
    }
    function ce(k) {
      return [
        { label: t.t("项目负责人"), value: k.isOwner ? t.t("{p0}（我）", { p0: k.ownerName }) : k.ownerName },
        { label: t.t("状态"), value: mt[k.status] || k.status },
        { label: t.t("任务完成"), value: k.total ? `${k.done}/${k.total}` : t.t("还没有派发任务"), pct: k.total ? m(k.done, k.total) : void 0, tone: k.overdue ? "bad" : void 0 },
        { label: t.t("逾期任务"), value: k.overdue ? t.t("{n} 项", { n: k.overdue }) : t.t("没有"), tone: k.overdue ? "bad" : "ok" }
      ];
    }
    function U(k) {
      const x = k.due ? en(k.due).md : "—";
      return [
        { label: t.t("接收人"), value: k.mine ? t.t("{p0}（我）", { p0: k.assigneeName }) : k.assigneeName },
        ...k.deptName ? [{ label: t.t("部门"), value: k.deptName }] : [],
        { label: t.t("任务负责人"), value: k.byMe ? t.t("{p0}（我）", { p0: k.ownerNames }) : k.ownerNames },
        { label: t.t("截止"), value: k.overdue ? t.t("{p0} · 逾期 {n} 天", { p0: x, n: Math.max(1, k.overdueDays) }) : x, tone: k.overdue ? "bad" : void 0 },
        k.status === "done" ? { label: t.t("完成时间"), value: k.doneAt ? Vt(k.doneAt) : "—", tone: "ok" } : { label: t.t("进度"), value: `${a(k.percent)}%`, pct: a(k.percent), tone: k.overdue ? "bad" : void 0 },
        ...k.status !== "done" && k.status !== "to_accept" ? [{ label: t.t("最近更新"), value: fl(k.lastProgressAt) }] : []
      ];
    }
    function F(k, x) {
      e.nextTick(() => {
        const H = k?.querySelector(`[data-key="${i(x)}"]`);
        H?.focus(), H?.scrollIntoView?.({ block: "nearest" });
      });
    }
    function D(k, x) {
      const H = x === 0 ? o.value : B.value, de = x === 0 ? `p:${N.value}` : f.value, X = H.findIndex((Y) => Y.key === de), L = (Y) => {
        Y && (x === 0 ? h(Y.id) : $(Y.key), F(x === 0 ? C.value : M.value, Y.key));
      };
      let T = !0;
      if (k.key === "ArrowDown") L(H[Math.min(H.length - 1, X + 1)]);
      else if (k.key === "ArrowUp") L(H[Math.max(0, X - 1)]);
      else if (k.key === "Home") L(H[0]);
      else if (k.key === "End") L(H[H.length - 1]);
      else if (k.key === "ArrowRight")
        x === 0 && f.value ? F(M.value, f.value) : x === 1 && e.nextTick(() => R.value?.querySelector("button")?.focus());
      else if (k.key === "ArrowLeft")
        x === 1 && F(C.value, `p:${N.value}`);
      else if (k.key === "Enter") {
        const Y = H[X];
        Y?.kind === "project" ? Ce({ kind: "project", id: Y.id }) : Y?.kind === "meeting" && Ce({ kind: "meeting", id: Y.id });
      } else T = !1;
      T && k.preventDefault();
    }
    function ae(k) {
      k.key !== "ArrowLeft" || !f.value || (k.preventDefault(), F(M.value, f.value));
    }
    return (k, x) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        class: e.normalizeClass(["mm-pcols", { empty: !l.tree.length }]),
        "data-test": "mm-pcols"
      },
      [
        l.tree.length ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            e.createCommentVNode(" ① 项目 "),
            e.createElementVNode("section", gn, [
              e.createElementVNode("header", yn, [
                x[5] || (x[5] = e.createElementVNode(
                  "span",
                  {
                    class: "mm-pcol__no",
                    "aria-hidden": "true"
                  },
                  "1",
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(k.$t("项目")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  fn,
                  e.toDisplayString(l.tree.length),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("div", {
                ref_key: "col1",
                ref: C,
                class: "mm-pcol__body",
                role: "listbox",
                "aria-label": k.$t("项目"),
                onKeydown: x[0] || (x[0] = (H) => D(H, 0))
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(o.value, (H) => (e.openBlock(), e.createElementBlock("div", {
                    key: H.key,
                    class: e.normalizeClass(["mm-item", { on: H.id === N.value, late: H.late }]),
                    role: "option",
                    "aria-selected": H.id === N.value,
                    tabindex: H.id === N.value ? 0 : -1,
                    "data-key": H.key,
                    "data-test": `mm-pcol-p-${H.id}`,
                    title: k.$t("双击打开项目"),
                    onClick: (de) => h(H.id),
                    onDblclick: (de) => e.unref(Ce)({ kind: "project", id: H.id })
                  }, [
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-item__ico", H.tone]),
                        "aria-hidden": "true"
                      },
                      [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(H.icon)
                          },
                          null,
                          2
                          /* CLASS */
                        )
                      ],
                      2
                      /* CLASS */
                    ),
                    e.createElementVNode("span", Vn, [
                      e.createElementVNode("strong", {
                        title: H.title
                      }, e.toDisplayString(H.title), 9, En),
                      e.createElementVNode("small", {
                        title: H.note
                      }, e.toDisplayString(H.note), 9, bn),
                      e.createElementVNode("span", hn, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(H.tags, (de) => (e.openBlock(), e.createElementBlock(
                            "span",
                            {
                              key: de.text,
                              class: e.normalizeClass(["mm-tag", de.tone])
                            },
                            e.toDisplayString(de.text),
                            3
                            /* TEXT, CLASS */
                          ))),
                          128
                          /* KEYED_FRAGMENT */
                        )),
                        H.progress ? (e.openBlock(), e.createElementBlock("span", {
                          key: 0,
                          class: "mm-item__prog",
                          title: H.progress.title
                        }, [
                          e.createElementVNode("span", Bn, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass({ bad: H.progress.bad }),
                                style: e.normalizeStyle({ width: `${H.progress.pct}%` })
                              },
                              null,
                              6
                              /* CLASS, STYLE */
                            )
                          ]),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(H.progress.text),
                            1
                            /* TEXT */
                          )
                        ], 8, _n)) : e.createCommentVNode("v-if", !0)
                      ])
                    ]),
                    x[6] || (x[6] = e.createElementVNode(
                      "i",
                      {
                        class: "ri-arrow-right-s-line mm-item__go",
                        "aria-hidden": "true"
                      },
                      null,
                      -1
                      /* CACHED */
                    ))
                  ], 42, Nn))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 40, $n)
            ]),
            e.createCommentVNode(" ② 会议（选中项目的） "),
            e.createElementVNode("section", wn, [
              e.createElementVNode("header", Sn, [
                x[8] || (x[8] = e.createElementVNode(
                  "span",
                  {
                    class: "mm-pcol__no",
                    "aria-hidden": "true"
                  },
                  "2",
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(k.$t("会议")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  Dn,
                  e.toDisplayString(b.value?.meetings.length ?? 0),
                  1
                  /* TEXT */
                ),
                x[9] || (x[9] = e.createElementVNode(
                  "span",
                  { class: "mm-grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                b.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "ss-link mm-pcol__link",
                  "data-test": "mm-pcol-open-project",
                  onClick: x[1] || (x[1] = (H) => e.unref(Ce)({ kind: "project", id: b.value.id }))
                }, [
                  e.createTextVNode(
                    e.toDisplayString(k.$t("打开项目")),
                    1
                    /* TEXT */
                  ),
                  x[7] || (x[7] = e.createElementVNode(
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
              b.value ? (e.openBlock(), e.createElementBlock("p", Cn, [
                x[10] || (x[10] = e.createElementVNode(
                  "i",
                  {
                    class: "ri-folder-3-line",
                    "aria-hidden": "true"
                  },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode("span", {
                  title: b.value.name
                }, e.toDisplayString(b.value.name), 9, Tn),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(k.$t("负责人 {p0}", { p0: b.value.isOwner ? k.$t("{p0}（我）", { p0: b.value.ownerName }) : b.value.ownerName })),
                  1
                  /* TEXT */
                )
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", {
                ref_key: "col2",
                ref: M,
                class: "mm-pcol__body",
                role: "listbox",
                "aria-label": k.$t("会议"),
                onKeydown: x[2] || (x[2] = (H) => D(H, 1))
              }, [
                B.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                  "p",
                  Mn,
                  e.toDisplayString(k.$t("这个项目还没有和你有关的会议")),
                  1
                  /* TEXT */
                )),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(B.value, (H) => (e.openBlock(), e.createElementBlock("div", {
                    key: H.key,
                    class: e.normalizeClass(["mm-item", [H.kind, { on: H.key === f.value, late: H.late }]]),
                    role: "option",
                    "aria-selected": H.key === f.value,
                    tabindex: H.key === f.value ? 0 : -1,
                    "data-key": H.key,
                    "data-test": H.kind === "other" ? `mm-pcol-o-${N.value}` : `mm-pcol-m-${H.id}`,
                    title: H.kind === "meeting" ? k.$t("双击打开会议") : void 0,
                    onClick: (de) => $(H.key),
                    onDblclick: (de) => H.kind === "meeting" && e.unref(Ce)({ kind: "meeting", id: H.id })
                  }, [
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-item__ico", H.tone]),
                        "aria-hidden": "true"
                      },
                      [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(H.icon)
                          },
                          null,
                          2
                          /* CLASS */
                        )
                      ],
                      2
                      /* CLASS */
                    ),
                    e.createElementVNode("span", zn, [
                      e.createElementVNode("strong", {
                        title: H.title
                      }, e.toDisplayString(H.title), 9, jn),
                      e.createElementVNode("small", {
                        title: H.note
                      }, e.toDisplayString(H.note), 9, Ln),
                      e.createElementVNode("span", Fn, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(H.tags, (de) => (e.openBlock(), e.createElementBlock(
                            "span",
                            {
                              key: de.text,
                              class: e.normalizeClass(["mm-tag", de.tone])
                            },
                            e.toDisplayString(de.text),
                            3
                            /* TEXT, CLASS */
                          ))),
                          128
                          /* KEYED_FRAGMENT */
                        )),
                        H.progress ? (e.openBlock(), e.createElementBlock("span", {
                          key: 0,
                          class: "mm-item__prog",
                          title: H.progress.title
                        }, [
                          e.createElementVNode("span", On, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass({ bad: H.progress.bad }),
                                style: e.normalizeStyle({ width: `${H.progress.pct}%` })
                              },
                              null,
                              6
                              /* CLASS, STYLE */
                            )
                          ]),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(H.progress.text),
                            1
                            /* TEXT */
                          )
                        ], 8, Pn)) : e.createCommentVNode("v-if", !0)
                      ])
                    ]),
                    x[11] || (x[11] = e.createElementVNode(
                      "i",
                      {
                        class: "ri-arrow-right-s-line mm-item__go",
                        "aria-hidden": "true"
                      },
                      null,
                      -1
                      /* CACHED */
                    ))
                  ], 42, An))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 40, In)
            ]),
            e.createCommentVNode(" ③ 进展（选中会议的；项目还没有会议时是项目概况） "),
            e.createElementVNode("section", Un, [
              e.createElementVNode("header", Rn, [
                x[12] || (x[12] = e.createElementVNode(
                  "span",
                  {
                    class: "mm-pcol__no",
                    "aria-hidden": "true"
                  },
                  "3",
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(k.$t("进展")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("small", {
                  class: "mm-pcol__sub",
                  title: z.value
                }, e.toDisplayString(z.value), 9, qn)
              ]),
              e.createElementVNode(
                "div",
                {
                  ref_key: "col3",
                  ref: R,
                  class: "mm-pcol__body prog",
                  onKeydown: ae
                },
                [
                  u.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("div", Hn, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(r(u.value), (H) => (e.openBlock(), e.createElementBlock(
                            "span",
                            {
                              key: H.text,
                              class: e.normalizeClass(["mm-tag", H.tone])
                            },
                            e.toDisplayString(H.text),
                            3
                            /* TEXT, CLASS */
                          ))),
                          128
                          /* KEYED_FRAGMENT */
                        )),
                        x[14] || (x[14] = e.createElementVNode(
                          "span",
                          { class: "mm-grow" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createElementVNode("button", {
                          type: "button",
                          class: "mm-btn sm soft",
                          "data-test": "mm-prog-open",
                          onClick: x[3] || (x[3] = (H) => e.unref(Ce)({ kind: "meeting", id: u.value.id }))
                        }, [
                          e.createTextVNode(
                            e.toDisplayString(k.$t("打开会议")),
                            1
                            /* TEXT */
                          ),
                          x[13] || (x[13] = e.createElementVNode(
                            "i",
                            {
                              class: "ri-arrow-right-up-line",
                              "aria-hidden": "true"
                            },
                            null,
                            -1
                            /* CACHED */
                          ))
                        ])
                      ]),
                      e.createElementVNode("ol", {
                        class: "mm-steps",
                        "aria-label": k.$t("进度阶段"),
                        "data-test": "mm-prog-steps"
                      }, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(_(u.value), (H, de) => (e.openBlock(), e.createElementBlock("li", {
                            key: H.label,
                            class: e.normalizeClass(H.state),
                            "aria-current": H.state === "cur" ? "step" : void 0
                          }, [
                            e.createElementVNode("span", Gn, [
                              H.state === "done" ? (e.openBlock(), e.createElementBlock("i", Yn)) : (e.openBlock(), e.createElementBlock(
                                e.Fragment,
                                { key: 1 },
                                [
                                  e.createTextVNode(
                                    e.toDisplayString(de + 1),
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
                              Jn,
                              e.toDisplayString(H.label),
                              1
                              /* TEXT */
                            )
                          ], 10, Wn))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ], 8, Kn),
                      e.createElementVNode(
                        "p",
                        {
                          class: e.normalizeClass(["mm-prog__note", d(u.value)]),
                          "data-test": "mm-prog-note"
                        },
                        [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(n[d(u.value)] || "ri-information-line"),
                              "aria-hidden": "true"
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(u.value.note),
                            1
                            /* TEXT */
                          )
                        ],
                        2
                        /* CLASS */
                      ),
                      e.createElementVNode("dl", Qn, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(oe(u.value), (H) => (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            {
                              key: H.label
                            },
                            [
                              e.createElementVNode(
                                "dt",
                                null,
                                e.toDisplayString(H.label),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "dd",
                                {
                                  class: e.normalizeClass(H.tone)
                                },
                                [
                                  H.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", Xn, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass({ bad: H.tone === "bad" }),
                                        style: e.normalizeStyle({ width: `${H.pct}%` })
                                      },
                                      null,
                                      6
                                      /* CLASS, STYLE */
                                    )
                                  ])) : e.createCommentVNode("v-if", !0),
                                  e.createTextVNode(
                                    e.toDisplayString(H.value),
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
                      ])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : p.value && b.value ? (e.openBlock(), e.createElementBlock("p", Zn, [
                    x[15] || (x[15] = e.createElementVNode(
                      "i",
                      {
                        class: "ri-information-line",
                        "aria-hidden": "true"
                      },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(k.$t("这些任务由你接收或由你派发，但所属会议你不在参会人里，所以只列任务本身")),
                      1
                      /* TEXT */
                    )
                  ])) : b.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 2 },
                    [
                      e.createElementVNode(
                        "p",
                        {
                          class: e.normalizeClass(["mm-prog__note", b.value.overdue ? "bad" : ""]),
                          "data-test": "mm-prog-note"
                        },
                        [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(b.value.overdue ? n.bad : "ri-information-line"),
                              "aria-hidden": "true"
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(b.value.note),
                            1
                            /* TEXT */
                          )
                        ],
                        2
                        /* CLASS */
                      ),
                      e.createElementVNode("dl", xn, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(ce(b.value), (H) => (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            {
                              key: H.label
                            },
                            [
                              e.createElementVNode(
                                "dt",
                                null,
                                e.toDisplayString(H.label),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "dd",
                                {
                                  class: e.normalizeClass(H.tone)
                                },
                                [
                                  H.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", ea, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass({ bad: H.tone === "bad" }),
                                        style: e.normalizeStyle({ width: `${H.pct}%` })
                                      },
                                      null,
                                      6
                                      /* CLASS, STYLE */
                                    )
                                  ])) : e.createCommentVNode("v-if", !0),
                                  e.createTextVNode(
                                    e.toDisplayString(H.value),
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
                      ])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0),
                  e.createCommentVNode(" 任务：每条一行（状态、进度、说明），点开看它自己的阶段和关键信息 "),
                  u.value || p.value ? (e.openBlock(), e.createElementBlock("section", ta, [
                    e.createElementVNode("h5", null, [
                      e.createTextVNode(
                        e.toDisplayString(u.value ? k.$t("派发的任务") : k.$t("任务")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(g.value.length),
                        1
                        /* TEXT */
                      )
                    ]),
                    g.value.length ? (e.openBlock(), e.createElementBlock("ul", na, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(g.value, (H) => (e.openBlock(), e.createElementBlock("li", {
                          key: H.id,
                          class: e.normalizeClass(["mm-ptask", [A(H), { open: V.value.has(H.id) }]]),
                          "data-test": `mm-prog-t-${H.id}`
                        }, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "mm-ptask__row",
                            "aria-expanded": V.value.has(H.id),
                            "data-test": `mm-prog-ttoggle-${H.id}`,
                            onClick: (de) => E(H.id)
                          }, [
                            e.createElementVNode("span", sa, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(K(H))
                                },
                                null,
                                2
                                /* CLASS */
                              )
                            ]),
                            e.createElementVNode("span", ra, [
                              e.createElementVNode("strong", {
                                title: H.title
                              }, e.toDisplayString(H.title), 9, ia),
                              e.createElementVNode("small", {
                                title: H.note
                              }, e.toDisplayString(H.note), 9, ca),
                              e.createElementVNode("span", da, [
                                (e.openBlock(!0), e.createElementBlock(
                                  e.Fragment,
                                  null,
                                  e.renderList(J(H), (de) => (e.openBlock(), e.createElementBlock(
                                    "span",
                                    {
                                      key: de.text,
                                      class: e.normalizeClass(["mm-tag", de.tone])
                                    },
                                    e.toDisplayString(de.text),
                                    3
                                    /* TEXT, CLASS */
                                  ))),
                                  128
                                  /* KEYED_FRAGMENT */
                                )),
                                H.status !== "done" ? (e.openBlock(), e.createElementBlock("span", {
                                  key: 0,
                                  class: "mm-item__prog",
                                  title: k.$t("进度 {n}%", { n: a(H.percent) })
                                }, [
                                  e.createElementVNode("span", ua, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass({ bad: H.overdue }),
                                        style: e.normalizeStyle({ width: `${a(H.percent)}%` })
                                      },
                                      null,
                                      6
                                      /* CLASS, STYLE */
                                    )
                                  ]),
                                  e.createElementVNode(
                                    "small",
                                    null,
                                    e.toDisplayString(a(H.percent)) + "%",
                                    1
                                    /* TEXT */
                                  )
                                ], 8, ma)) : e.createCommentVNode("v-if", !0)
                              ])
                            ]),
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(["mm-ptask__caret", V.value.has(H.id) ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line"]),
                                "aria-hidden": "true"
                              },
                              null,
                              2
                              /* CLASS */
                            )
                          ], 8, oa),
                          V.value.has(H.id) ? (e.openBlock(), e.createElementBlock("div", {
                            key: 0,
                            class: "mm-ptask__det",
                            "data-test": `mm-prog-tdet-${H.id}`
                          }, [
                            e.createElementVNode("ol", {
                              class: "mm-steps sm",
                              "aria-label": k.$t("进度阶段"),
                              "data-test": `mm-prog-tsteps-${H.id}`
                            }, [
                              (e.openBlock(!0), e.createElementBlock(
                                e.Fragment,
                                null,
                                e.renderList(Q(H), (de, X) => (e.openBlock(), e.createElementBlock("li", {
                                  key: de.label,
                                  class: e.normalizeClass(de.state),
                                  "aria-current": de.state === "cur" ? "step" : void 0
                                }, [
                                  e.createElementVNode("span", ga, [
                                    de.state === "done" ? (e.openBlock(), e.createElementBlock("i", ya)) : (e.openBlock(), e.createElementBlock(
                                      e.Fragment,
                                      { key: 1 },
                                      [
                                        e.createTextVNode(
                                          e.toDisplayString(X + 1),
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
                                    fa,
                                    e.toDisplayString(de.label),
                                    1
                                    /* TEXT */
                                  )
                                ], 10, ka))),
                                128
                                /* KEYED_FRAGMENT */
                              ))
                            ], 8, va),
                            e.createElementVNode("dl", $a, [
                              (e.openBlock(!0), e.createElementBlock(
                                e.Fragment,
                                null,
                                e.renderList(U(H), (de) => (e.openBlock(), e.createElementBlock(
                                  e.Fragment,
                                  {
                                    key: de.label
                                  },
                                  [
                                    e.createElementVNode(
                                      "dt",
                                      null,
                                      e.toDisplayString(de.label),
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode(
                                      "dd",
                                      {
                                        class: e.normalizeClass(de.tone)
                                      },
                                      [
                                        de.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", Na, [
                                          e.createElementVNode(
                                            "i",
                                            {
                                              class: e.normalizeClass({ bad: de.tone === "bad" }),
                                              style: e.normalizeStyle({ width: `${de.pct}%` })
                                            },
                                            null,
                                            6
                                            /* CLASS, STYLE */
                                          )
                                        ])) : e.createCommentVNode("v-if", !0),
                                        e.createTextVNode(
                                          e.toDisplayString(de.value),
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
                            e.createElementVNode("div", Va, [
                              e.createElementVNode("button", {
                                type: "button",
                                class: "mm-btn sm soft",
                                "data-test": `mm-prog-topen-${H.id}`,
                                onClick: (de) => e.unref(Ce)({ kind: "task", id: H.id })
                              }, [
                                e.createTextVNode(
                                  e.toDisplayString(k.$t("打开任务")),
                                  1
                                  /* TEXT */
                                ),
                                x[16] || (x[16] = e.createElementVNode(
                                  "i",
                                  {
                                    class: "ri-arrow-right-up-line",
                                    "aria-hidden": "true"
                                  },
                                  null,
                                  -1
                                  /* CACHED */
                                ))
                              ], 8, Ea)
                            ])
                          ], 8, pa)) : e.createCommentVNode("v-if", !0)
                        ], 10, aa))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ])) : (e.openBlock(), e.createElementBlock(
                      "p",
                      la,
                      e.toDisplayString(j.value),
                      1
                      /* TEXT */
                    ))
                  ])) : e.createCommentVNode("v-if", !0)
                ],
                544
                /* NEED_HYDRATION, NEED_PATCH */
              )
            ])
          ],
          64
          /* STABLE_FRAGMENT */
        )) : (e.openBlock(), e.createElementBlock("p", kn, [
          x[4] || (x[4] = e.createElementVNode(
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
            e.toDisplayString(k.$t("还没有参与的项目")),
            1
            /* TEXT */
          )
        ]))
      ],
      2
      /* CLASS */
    ));
  }
}), pe = (l, s) => {
  const n = l.__vccOpts || l;
  for (const [i, m] of s)
    n[i] = m;
  return n;
}, ha = /* @__PURE__ */ pe(ba, [["__scopeId", "data-v-5438e5bb"]]), _a = ["data-test"], Ba = { class: "mm-select" }, wa = ["value", "data-test"], Sa = { value: "" }, Da = ["value"], Ca = { class: "mm-select" }, Ta = ["value", "disabled", "data-test"], Ia = { value: "" }, Ma = ["value"], Aa = ["data-test"], za = /* @__PURE__ */ e.defineComponent({
  __name: "ScopeSelect",
  props: {
    items: {},
    modelValue: {},
    testId: {}
  },
  emits: ["update:modelValue"],
  setup(l, { emit: s }) {
    const n = l, i = s, m = e.computed(() => el(n.items, n.modelValue.projectId));
    function a(o) {
      const d = !!n.modelValue.meetingId && el(n.items, o).meetings.some((r) => r.id === n.modelValue.meetingId);
      i("update:modelValue", { projectId: o, meetingId: d ? n.modelValue.meetingId : "" });
    }
    function c(o) {
      i("update:modelValue", { ...n.modelValue, meetingId: o });
    }
    return e.watch(m, (o) => {
      const { projectId: d, meetingId: r } = n.modelValue, N = !!d && !o.projects.some((y) => y.id === d), f = !!r && !o.meetings.some((y) => y.id === r);
      (N || f) && i("update:modelValue", { projectId: N ? "" : d, meetingId: N || f ? "" : r });
    }), (o, d) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-scope",
      "data-test": l.testId
    }, [
      e.createElementVNode("label", Ba, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(o.$t("项目：")),
          1
          /* TEXT */
        ),
        e.createElementVNode("select", {
          value: l.modelValue.projectId,
          "data-test": `${l.testId}-project`,
          onChange: d[0] || (d[0] = (r) => a(r.target.value))
        }, [
          e.createElementVNode(
            "option",
            Sa,
            e.toDisplayString(o.$t("全部")),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(m.value.projects, (r) => (e.openBlock(), e.createElementBlock("option", {
              key: r.id,
              value: r.id
            }, e.toDisplayString(o.$t("{p0}（{p1}）", { p0: r.label, p1: r.count })), 9, Da))),
            128
            /* KEYED_FRAGMENT */
          ))
        ], 40, wa),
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
      e.createElementVNode("label", Ca, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(o.$t("会议：")),
          1
          /* TEXT */
        ),
        e.createElementVNode("select", {
          value: l.modelValue.meetingId,
          disabled: !m.value.meetings.length,
          "data-test": `${l.testId}-meeting`,
          onChange: d[1] || (d[1] = (r) => c(r.target.value))
        }, [
          e.createElementVNode(
            "option",
            Ia,
            e.toDisplayString(o.$t("全部")),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(m.value.meetings, (r) => (e.openBlock(), e.createElementBlock("option", {
              key: r.id,
              value: r.id
            }, e.toDisplayString(o.$t("{p0}（{p1}）", { p0: r.label, p1: r.count })), 9, Ma))),
            128
            /* KEYED_FRAGMENT */
          ))
        ], 40, Ta),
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
      l.modelValue.projectId || l.modelValue.meetingId ? (e.openBlock(), e.createElementBlock("button", {
        key: 0,
        type: "button",
        class: "ss-link",
        "data-test": `${l.testId}-clear`,
        onClick: d[2] || (d[2] = (r) => i("update:modelValue", { projectId: "", meetingId: "" }))
      }, e.toDisplayString(o.$t("清除")), 9, Aa)) : e.createCommentVNode("v-if", !0)
    ], 8, _a));
  }
}), al = /* @__PURE__ */ pe(za, [["__scopeId", "data-v-0ef27d05"]]), ja = {
  class: "mm-home",
  "data-test": "mm-home"
}, La = {
  key: 0,
  class: "ss-note danger"
}, Fa = {
  key: 1,
  class: "ss-note"
}, Pa = {
  class: "mm-card",
  "data-test": "mm-home-todos"
}, Oa = { class: "mm-card__head" }, Ua = {
  class: "mm-card__n",
  "data-test": "mm-todo-count"
}, Ra = { class: "mm-card__sub" }, qa = {
  key: 0,
  class: "mm-empty",
  "data-test": "mm-todo-empty"
}, Ha = {
  key: 1,
  class: "mm-cats"
}, Ka = ["data-test"], Wa = { class: "mm-cat__head" }, Ga = { class: "mm-cat__n" }, Ya = ["data-test", "onClick"], Ja = { class: "mm-todo__main" }, Qa = ["title"], Xa = ["title"], Za = { class: "mm-todo__side" }, xa = ["onClick"], eo = ["data-test", "onClick"], to = {
  class: "mm-card",
  "data-test": "mm-home-followups"
}, lo = { class: "mm-card__head" }, no = {
  class: "mm-card__n",
  "data-test": "mm-follow-count"
}, ao = { class: "mm-card__sub" }, oo = {
  key: 0,
  class: "ss-note danger",
  "data-test": "mm-follow-error"
}, so = {
  key: 1,
  class: "ss-note",
  "data-test": "mm-follow-done"
}, ro = {
  key: 2,
  class: "mm-empty",
  "data-test": "mm-follow-empty"
}, io = {
  key: 3,
  class: "mm-cats"
}, co = ["data-test"], mo = { class: "mm-cat__head" }, uo = { class: "mm-cat__n" }, po = ["data-test", "onClick"], vo = { class: "mm-todo__main" }, ko = ["title"], go = ["title"], yo = ["data-test"], fo = { class: "mm-todo__side" }, $o = ["disabled", "title", "data-test", "onClick"], No = ["data-test", "onClick"], Vo = {
  class: "mm-card",
  "data-test": "mm-home-projects"
}, Eo = { class: "mm-card__head" }, bo = { class: "mm-card__n" }, ho = { class: "mm-card__sub" }, _o = ["aria-label"], ct = 3, Bo = /* @__PURE__ */ e.defineComponent({
  __name: "HomeTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const i = n, m = e.ref(null), a = e.ref(""), c = e.reactive({}), o = e.ref({ projectId: "", meetingId: "" }), d = e.ref({ projectId: "", meetingId: "" }), r = e.computed(() => m.value?.todos ?? []), N = e.computed(() => m.value?.followups ?? []), f = e.computed(() => m.value?.projectTree ?? []), y = e.computed(() => tl(r.value, o.value)), b = e.computed(() => tl(N.value, d.value)), B = e.computed(() => ln(y.value)), u = e.computed(() => an(b.value));
    function p(K, J) {
      return c[K] ? J : J.slice(0, ct);
    }
    function g(K) {
      c[K] = !c[K];
    }
    async function j() {
      try {
        m.value = await ne("home.get"), a.value = "";
      } catch (K) {
        a.value = se.errorMessage(K);
      }
    }
    const z = e.ref(Date.now());
    let w = null;
    const C = e.reactive({}), M = e.ref(""), R = e.ref("");
    let h = null;
    const $ = (K) => K.targets.map((J) => J.name).join(t.t("、"));
    function V(K) {
      return !!K.nextNudgeAt && K.nextNudgeAt > z.value;
    }
    function E(K) {
      return V(K) ? t.t("刚催过，{n} 分钟后可以再催", { n: Math.max(1, Math.ceil((K.nextNudgeAt - z.value) / 6e4)) }) : t.t("给 {p0} 发一条催办（系统内通知；接了企微也推卡片）", { p0: $(K) });
    }
    async function A(K) {
      if (!(V(K) || C[K.id])) {
        C[K.id] = !0, M.value = "";
        try {
          await ne("followup.nudge", { id: K.id }), R.value = t.t("已催办 {p0}：{p1}", { p0: $(K), p1: K.title }), h && clearTimeout(h), h = setTimeout(() => {
            R.value = "";
          }, 5e3), z.value = Date.now(), await j();
        } catch (J) {
          R.value = "", M.value = se.errorMessage(J);
        } finally {
          C[K.id] = !1;
        }
      }
    }
    return e.watch(() => on(m.value), (K) => {
      K && i("role", K);
    }, { immediate: !0 }), e.onMounted(() => {
      j(), w = setInterval(() => {
        z.value = Date.now();
      }, 3e4);
    }), e.onBeforeUnmount(() => {
      w && clearInterval(w), h && clearTimeout(h);
    }), s({ refresh: j }), (K, J) => (e.openBlock(), e.createElementBlock("div", ja, [
      a.value ? (e.openBlock(), e.createElementBlock("p", La, [
        J[3] || (J[3] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(a.value),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-link",
            onClick: j
          },
          e.toDisplayString(K.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      !m.value && !a.value ? (e.openBlock(), e.createElementBlock("p", Fa, [
        J[4] || (J[4] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(K.$t("正在加载首页…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      m.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 1. 待处理：轮到我做的事，按类型拆开；可按具体项目 / 会议筛选 "),
          e.createElementVNode("section", Pa, [
            e.createElementVNode("header", Oa, [
              J[5] || (J[5] = e.createElementVNode(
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
                e.toDisplayString(K.$t("待处理")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Ua,
                e.toDisplayString(y.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Ra,
                e.toDisplayString(K.$t("轮到我做的事")),
                1
                /* TEXT */
              ),
              J[6] || (J[6] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createVNode(al, {
                modelValue: o.value,
                "onUpdate:modelValue": J[0] || (J[0] = (W) => o.value = W),
                items: r.value,
                "test-id": "mm-todo-scope"
              }, null, 8, ["modelValue", "items"])
            ]),
            B.value.length ? (e.openBlock(), e.createElementBlock("div", Ha, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(B.value, (W) => (e.openBlock(), e.createElementBlock("section", {
                  key: W.key,
                  class: e.normalizeClass(["mm-cat", { urgent: W.urgent }]),
                  "data-test": `mm-todo-cat-${W.key}`
                }, [
                  e.createElementVNode("header", Wa, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(W.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      Ga,
                      e.toDisplayString(W.items.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(p(`t:${W.key}`, W.items), (I) => (e.openBlock(), e.createElementBlock("article", {
                      key: I.id,
                      class: e.normalizeClass(["mm-todo", { urgent: I.urgency === "urgent" }]),
                      "data-test": `mm-todo-${I.id}`,
                      onClick: (_) => e.unref(Ce)(I.link)
                    }, [
                      e.createElementVNode("div", Ja, [
                        e.createElementVNode("strong", {
                          title: I.title
                        }, e.toDisplayString(I.title), 9, Qa),
                        I.subtitle ? (e.openBlock(), e.createElementBlock("small", {
                          key: 0,
                          title: I.subtitle
                        }, e.toDisplayString(I.subtitle), 9, Xa)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", Za, [
                        I.hint ? (e.openBlock(), e.createElementBlock(
                          "span",
                          {
                            key: 0,
                            class: e.normalizeClass(["mm-todo__hint", I.urgency])
                          },
                          e.toDisplayString(I.hint),
                          3
                          /* TEXT, CLASS */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode("button", {
                          type: "button",
                          class: e.normalizeClass(["mm-btn sm", I.urgency === "urgent" ? "primary" : "soft"]),
                          onClick: e.withModifiers((_) => e.unref(Ce)(I.link), ["stop"])
                        }, e.toDisplayString(e.unref(Kl)[I.type]), 11, xa)
                      ])
                    ], 10, Ya))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  W.items.length > ct ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link mm-cat__more",
                    "data-test": `mm-todo-cat-more-${W.key}`,
                    onClick: (I) => g(`t:${W.key}`)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(c[`t:${W.key}`] ? K.$t("收起") : K.$t("展开其余 {n} 项", { n: W.items.length - ct })),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(c[`t:${W.key}`] ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
                      },
                      null,
                      2
                      /* CLASS */
                    )
                  ], 8, eo)) : e.createCommentVNode("v-if", !0)
                ], 10, Ka))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])) : (e.openBlock(), e.createElementBlock("p", qa, [
              J[7] || (J[7] = e.createElementVNode(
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
                e.toDisplayString(r.value.length ? K.$t("这个项目 / 会议下没有待处理的事") : K.$t("暂无待办")),
                1
                /* TEXT */
              )
            ]))
          ]),
          e.createCommentVNode(" 2. 待跟进：我派发出去、等别人处理的事（主持人 → 发言人 / 任务负责人；任务负责人 → 部门负责人），可以催办 "),
          e.createElementVNode("section", to, [
            e.createElementVNode("header", lo, [
              J[8] || (J[8] = e.createElementVNode(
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
                e.toDisplayString(K.$t("待跟进")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                no,
                e.toDisplayString(b.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                ao,
                e.toDisplayString(K.$t("我派发出去、等别人处理的事")),
                1
                /* TEXT */
              ),
              J[9] || (J[9] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createVNode(al, {
                modelValue: d.value,
                "onUpdate:modelValue": J[1] || (J[1] = (W) => d.value = W),
                items: N.value,
                "test-id": "mm-follow-scope"
              }, null, 8, ["modelValue", "items"])
            ]),
            M.value ? (e.openBlock(), e.createElementBlock("p", oo, [
              J[10] || (J[10] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(M.value),
                1
                /* TEXT */
              )
            ])) : R.value ? (e.openBlock(), e.createElementBlock("p", so, [
              J[11] || (J[11] = e.createElementVNode(
                "i",
                { class: "ri-check-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(R.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            u.value.length ? (e.openBlock(), e.createElementBlock("div", io, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(u.value, (W) => (e.openBlock(), e.createElementBlock("section", {
                  key: W.key,
                  class: e.normalizeClass(["mm-cat", { urgent: W.urgent }]),
                  "data-test": `mm-follow-cat-${W.key}`
                }, [
                  e.createElementVNode("header", mo, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(W.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      uo,
                      e.toDisplayString(W.items.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(p(`f:${W.key}`, W.items), (I) => (e.openBlock(), e.createElementBlock("article", {
                      key: I.id,
                      class: e.normalizeClass(["mm-todo", { urgent: I.urgency === "urgent" }]),
                      "data-test": `mm-follow-${I.id}`,
                      onClick: (_) => e.unref(Ce)(I.link)
                    }, [
                      e.createElementVNode("div", vo, [
                        e.createElementVNode("strong", {
                          title: I.title
                        }, e.toDisplayString(I.title), 9, ko),
                        e.createElementVNode("small", {
                          title: I.subtitle
                        }, e.toDisplayString(I.subtitle), 9, go),
                        I.nudge ? (e.openBlock(), e.createElementBlock("small", {
                          key: 0,
                          class: "mm-nudged",
                          "data-test": `mm-follow-nudged-${I.id}`
                        }, [
                          J[13] || (J[13] = e.createElementVNode(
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
                            e.toDisplayString(K.$t("已催办 {n} 次 · 最近 {p0}（{p1}）", { n: I.nudge.count, p0: e.unref(fl)(I.nudge.at), p1: I.nudge.byName })),
                            1
                            /* TEXT */
                          )
                        ], 8, yo)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", fo, [
                        I.hint ? (e.openBlock(), e.createElementBlock(
                          "span",
                          {
                            key: 0,
                            class: e.normalizeClass(["mm-todo__hint", I.urgency])
                          },
                          e.toDisplayString(I.hint),
                          3
                          /* TEXT, CLASS */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode("button", {
                          type: "button",
                          class: e.normalizeClass(["mm-btn sm", V(I) ? "" : I.urgency === "urgent" ? "primary" : "soft"]),
                          disabled: V(I) || !!C[I.id],
                          title: E(I),
                          "data-test": `mm-follow-nudge-${I.id}`,
                          onClick: e.withModifiers((_) => A(I), ["stop"])
                        }, e.toDisplayString(V(I) ? K.$t("已催办") : K.$t("催办")), 11, $o)
                      ])
                    ], 10, po))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  W.items.length > ct ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link mm-cat__more",
                    "data-test": `mm-follow-cat-more-${W.key}`,
                    onClick: (I) => g(`f:${W.key}`)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(c[`f:${W.key}`] ? K.$t("收起") : K.$t("展开其余 {n} 项", { n: W.items.length - ct })),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(c[`f:${W.key}`] ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
                      },
                      null,
                      2
                      /* CLASS */
                    )
                  ], 8, No)) : e.createCommentVNode("v-if", !0)
                ], 10, co))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])) : (e.openBlock(), e.createElementBlock("p", ro, [
              J[12] || (J[12] = e.createElementVNode(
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
                e.toDisplayString(N.value.length ? K.$t("这个项目 / 会议下没有要跟进的事") : K.$t("没有要跟进的事：你派发出去的都已处理，或还不到该催的时候")),
                1
                /* TEXT */
              )
            ]))
          ]),
          e.createCommentVNode(" 3. 我的项目：项目 / 会议 / 进展 三栏联动 "),
          e.createElementVNode("section", Vo, [
            e.createElementVNode("header", Eo, [
              J[19] || (J[19] = e.createElementVNode(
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
                e.toDisplayString(K.$t("我的项目")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                bo,
                e.toDisplayString(f.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                ho,
                e.toDisplayString(K.$t("选项目看它的会议，选会议看进展：走到哪一步、在等谁、任务完成得怎样")),
                1
                /* TEXT */
              ),
              J[20] || (J[20] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ul", {
                class: "mm-legend",
                "aria-label": K.$t("颜色说明"),
                "data-test": "mm-tree-legend"
              }, [
                e.createElementVNode("li", null, [
                  J[14] || (J[14] = e.createElementVNode(
                    "i",
                    { class: "ok" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(K.$t("已完成")),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  J[15] || (J[15] = e.createElementVNode(
                    "i",
                    { class: "brand" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(K.$t("进行中")),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  J[16] || (J[16] = e.createElementVNode(
                    "i",
                    { class: "warn" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(K.$t("等人处理")),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  J[17] || (J[17] = e.createElementVNode(
                    "i",
                    { class: "bad" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(K.$t("逾期 / 失败")),
                    1
                    /* TEXT */
                  )
                ])
              ], 8, _o),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-link",
                onClick: J[2] || (J[2] = (W) => e.unref(dt)("projects"))
              }, [
                e.createTextVNode(
                  e.toDisplayString(K.$t("全部项目")),
                  1
                  /* TEXT */
                ),
                J[18] || (J[18] = e.createElementVNode(
                  "i",
                  { class: "ri-arrow-right-s-line" },
                  null,
                  -1
                  /* CACHED */
                ))
              ])
            ]),
            e.createVNode(ha, { tree: f.value }, null, 8, ["tree"])
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), wo = /* @__PURE__ */ pe(Bo, [["__scopeId", "data-v-3408c213"]]);
function ol(l) {
  for (let s = l.parentElement; s; s = s.parentElement) {
    const n = getComputedStyle(s).overflowY;
    if (n === "auto" || n === "scroll") return s;
  }
  return null;
}
function Vl(l, s = {}) {
  const n = s.minHeight ?? 480, i = s.bottomGap ?? 20, m = e.ref(0), a = e.ref(0);
  function c() {
    const N = l.value;
    if (!N) return;
    const f = ol(N), y = N.getBoundingClientRect(), b = f ? y.top - f.getBoundingClientRect().top + f.scrollTop : y.top + window.scrollY, B = f ? f.clientHeight : window.innerHeight, u = f && parseFloat(getComputedStyle(f).paddingBottom) || 0, p = window.devicePixelRatio || 1, g = y.top * p, j = (Math.ceil(g - 1e-3) - g) / p;
    a.value = j > 0.01 ? Math.round(j * 1e3) / 1e3 : 0, m.value = Math.max(n, Math.floor(B - b - a.value - u - i));
  }
  let o = null;
  function d() {
    o?.disconnect(), o = null;
    const N = l.value;
    if (!N || (c(), typeof ResizeObserver > "u")) return;
    const f = ol(N);
    o = new ResizeObserver(() => c()), f && o.observe(f), N.parentElement && o.observe(N.parentElement);
  }
  e.onMounted(() => {
    d(), window.addEventListener("resize", c);
  }), e.watch(l, () => {
    e.nextTick(d);
  }), e.onBeforeUnmount(() => {
    o?.disconnect(), o = null, window.removeEventListener("resize", c);
  });
  const r = e.computed(() => m.value ? { "--mm-pane-h": `${m.value}px`, paddingTop: a.value ? `${a.value}px` : void 0 } : void 0);
  return { paneH: m, paneNudge: a, paneStyle: r, fit: c };
}
const Me = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/composables/useDialog.ts"];
if (!Me) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/composables/useDialog.ts");
Me.default;
function He(l, s = {}) {
  return Me.useDialog().confirm({
    message: l,
    ...s.title ? { title: s.title } : {},
    ...s.okText ? { confirmLabel: s.okText } : {},
    ...s.cancelText ? { cancelLabel: s.cancelText } : {},
    ...s.danger ? { danger: !0 } : {}
  });
}
function Ht(l, s, n) {
  if (!s || s === n || l.status !== "pending_confirm" && l.status !== "pending_review") return null;
  const i = l.confirmations.find((m) => m.personId === s);
  return i ? i.status === "confirmed" ? "confirmed" : null : l.status === "pending_review" ? "new" : null;
}
async function Kt(l, s, n, i) {
  const m = s === "new" ? t.t("其他发言人都已确认，{name} 不在确认名单里。这次把发言改到他名下，要请他确认吗？", { name: l }) : n === "text" ? t.t("{name} 已经确认过自己的发言。这次改了他的发言内容，要请他重新确认吗？", { name: l }) : t.t("{name} 已经确认过自己的发言。这次把发言改到他名下，要请他重新确认吗？", { name: l }), a = await Me.useDialog().choice({
    title: t.t("要不要重新确认"),
    message: m,
    options: [
      {
        value: "again",
        label: s === "new" ? t.t("请 {name} 确认", { name: l }) : t.t("请 {name} 重新确认", { name: l }),
        description: i ? t.t("他会收到通知；会议退回「待确认」，他确认后再回到终审") : t.t("他回到「未确认」并收到通知"),
        confirmLabel: t.t("请他确认")
      },
      {
        value: "keep",
        label: t.t("不用，直接生效"),
        description: s === "new" ? t.t("记为主持人代确认，不通知他") : t.t("保留他的确认，不通知他"),
        confirmLabel: t.t("直接生效")
      }
    ],
    defaultValue: "again"
  });
  return a === null ? null : a === "again";
}
async function So() {
  return Me.useDialog().choice({
    title: t.t("纪要可能还写着原来的人"),
    message: t.t("发言人改过以后纪要还没重新整理，决议和摘要里可能还写着原来的人。"),
    options: [
      {
        value: "reorganize",
        label: t.t("先 AI 重新整理"),
        description: t.t("按现在的发言人和文字重新生成议题、决议和摘要；整理完你核对一下再审核通过"),
        confirmLabel: t.t("开始整理")
      },
      {
        value: "approve",
        label: t.t("仍然审核通过"),
        description: t.t("纪要锁定、不能再改，并通知全部参会人"),
        confirmLabel: t.t("审核通过")
      }
    ],
    defaultValue: "reorganize"
  });
}
const Do = {
  class: "mm-up",
  "data-test": "mm-upload-panel"
}, Co = {
  key: 0,
  class: "mm-up__zone"
}, To = ["disabled"], Io = { class: "mm-up__formats" }, Mo = { class: "ss-muted" }, Ao = {
  key: 1,
  class: "ss-note"
}, zo = {
  key: 0,
  class: "mm-up__proc",
  "data-test": "mm-process-queued"
}, jo = { class: "mm-up__line" }, Lo = ["disabled"], Fo = { class: "ss-muted" }, Po = {
  key: 1,
  class: "mm-up__proc"
}, Oo = { class: "mm-up__stages" }, Uo = { class: "mm-up__bar" }, Ro = { class: "mm-up__line" }, qo = {
  key: 0,
  class: "ss-muted"
}, Ho = {
  key: 1,
  class: "ss-muted"
}, Ko = ["disabled"], Wo = {
  key: 0,
  class: "ss-note warn",
  "data-test": "mm-process-stalled"
}, Go = {
  key: 1,
  class: "ss-muted"
}, Yo = {
  class: "ss-note danger",
  "data-test": "mm-process-failed"
}, Jo = { key: 0 }, Qo = { key: 1 }, Xo = { class: "ss-actions" }, Zo = ["disabled"], xo = ["disabled"], es = {
  key: 2,
  class: "ss-muted"
}, ts = {
  key: 3,
  class: "ss-note danger"
}, ls = /* @__PURE__ */ e.defineComponent({
  __name: "UploadPanel",
  props: {
    detail: {},
    live: {},
    now: {},
    waitFrom: {}
  },
  emits: ["changed", "log", "wait"],
  setup(l, { emit: s }) {
    const n = l, i = s, m = $e.useNotificationStore(), a = e.ref(!1), c = e.ref(""), o = e.computed(() => n.detail.meeting), d = e.computed(() => n.detail.names[o.value.hostId]?.name || ""), r = e.computed(() => {
      const M = o.value.process;
      return n.live ? { stage: n.live.stage, progress: n.live.progress, text: n.live.text } : { stage: M?.stage || "extract", progress: M?.progress || 0, text: M?.log?.length ? M.log[M.log.length - 1].text : "" };
    }), N = e.computed(() => Math.max(0, Math.min(100, Math.round(r.value.progress || 0)))), f = e.computed(() => {
      const M = o.value.files || [];
      if (M.length && M.every((h) => h.kind === "transcript")) return ["parse", "organize"];
      const R = M.some((h) => h.kind === "video") ? ["extract", "transcribe", "diarize", "organize"] : ["transcribe", "diarize", "organize"];
      return R.includes(r.value.stage) ? R : ["extract", "transcribe", "diarize", "parse", "organize"];
    }), y = e.computed(() => Math.max(0, f.value.indexOf(r.value.stage))), b = e.computed(() => o.value.process?.startedAt || 0), B = e.computed(() => Math.max(pn(o.value.process, n.live?.at) || 0, n.waitFrom || 0)), u = e.computed(() => !!B.value && n.now - B.value > vn), p = e.computed(() => Math.floor((n.now - B.value) / 6e4)), g = e.computed(() => !!o.value.process?.queued), j = e.computed(() => !!n.detail.my.isHost && !!n.detail.can?.cancel);
    async function z() {
      if (!a.value && await He(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。"))) {
        a.value = !0, c.value = "";
        try {
          await ne("meeting.process.cancel", { id: o.value.id }), m.success(t.t("已取消处理")), i("changed");
        } catch (M) {
          c.value = se.errorMessage(M);
        } finally {
          a.value = !1;
        }
      }
    }
    async function w() {
      if (!a.value) {
        a.value = !0, c.value = "";
        try {
          await ne("meeting.pickFiles", { id: o.value.id }) && m.success(t.t("文件已上传，开始处理")), i("changed");
        } catch (M) {
          c.value = se.errorMessage(M);
        } finally {
          a.value = !1;
        }
      }
    }
    async function C() {
      if (!a.value) {
        a.value = !0, c.value = "";
        try {
          await ne("meeting.retry", { id: o.value.id }), i("changed");
        } catch (M) {
          c.value = se.errorMessage(M);
        } finally {
          a.value = !1;
        }
      }
    }
    return (M, R) => (e.openBlock(), e.createElementBlock("section", Do, [
      e.createCommentVNode(" 待上传 "),
      o.value.status === "pending_upload" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          l.detail.my.isHost ? (e.openBlock(), e.createElementBlock("div", Co, [
            R[3] || (R[3] = e.createElementVNode(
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
              e.toDisplayString(M.$t("上传会议录音、录屏或文字记录")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(M.$t("优先上传录音或录屏：系统按停顿切段转写，再和本场参会人的声纹比对，自动认出谁在说话。只有文字记录时，没有发言人标注的段落要你手动分配。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: a.value,
              "data-test": "mm-pick-files",
              onClick: w
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(a.value ? "ri-loader-4-line spin" : "ri-folder-open-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(a.value ? M.$t("正在拷入文件…") : M.$t("选择文件")),
                1
                /* TEXT */
              )
            ], 8, To),
            e.createElementVNode("ul", Io, [
              e.createElementVNode("li", null, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(M.$t("录音")),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(M.$t("mp3、m4a、wav、aac、amr、flac、ogg、opus、wma 等")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("li", null, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(M.$t("录屏")),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(M.$t("mp4、mov、mkv、avi、flv、wmv、webm 等，自动提取音轨")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("li", null, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(M.$t("文字记录")),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(M.$t("txt、md、docx、srt、vtt、json，跳过转写，按参会昵称匹配员工")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode(
              "small",
              Mo,
              e.toDisplayString(M.$t("扩展名不认识的文件会先探测，有音轨就当录音处理；可以一次选多个文件。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("p", Ao, [
            R[4] || (R[4] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(M.$t("等待主持人 {name} 上传会议文件", { name: d.value })),
              1
              /* TEXT */
            )
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : o.value.status === "processing" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createCommentVNode(" 处理中 "),
          g.value ? (e.openBlock(), e.createElementBlock("div", zo, [
            e.createElementVNode("p", jo, [
              e.createElementVNode("b", null, [
                R[5] || (R[5] = e.createElementVNode(
                  "i",
                  { class: "ri-time-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  " " + e.toDisplayString(M.$t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, l.detail.queue?.ahead || 0) })),
                  1
                  /* TEXT */
                )
              ]),
              R[7] || (R[7] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              j.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                disabled: a.value,
                "data-test": "mm-process-cancel",
                onClick: z
              }, [
                R[6] || (R[6] = e.createElementVNode(
                  "i",
                  { class: "ri-close-circle-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(M.$t("取消处理")),
                  1
                  /* TEXT */
                )
              ], 8, Lo)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode(
              "small",
              Fo,
              e.toDisplayString(M.$t("为了不把电脑拖慢，同一时间只处理一场会议；前面的处理完会自动开始这一场，不用守着。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("div", Po, [
            e.createElementVNode("ol", Oo, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(f.value, (h, $) => (e.openBlock(), e.createElementBlock(
                  "li",
                  {
                    key: h,
                    class: e.normalizeClass({ done: $ < y.value, cur: $ === y.value })
                  },
                  [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass($ < y.value ? "ri-checkbox-circle-fill" : $ === y.value ? "ri-loader-4-line spin" : "ri-checkbox-blank-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(e.unref(ot)[h]),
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
            e.createElementVNode("div", Uo, [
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
            e.createElementVNode("p", Ro, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(e.unref(ot)[r.value.stage]) + " · " + e.toDisplayString(N.value) + "%",
                1
                /* TEXT */
              ),
              r.value.text ? (e.openBlock(), e.createElementBlock(
                "span",
                qo,
                e.toDisplayString(r.value.text),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0),
              R[9] || (R[9] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              b.value ? (e.openBlock(), e.createElementBlock(
                "span",
                Ho,
                e.toDisplayString(M.$t("已用时 {t}", { t: e.unref(Zl)(l.now - b.value) })),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0),
              j.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 2,
                type: "button",
                class: "ss-btn sm",
                disabled: a.value,
                "data-test": "mm-process-cancel",
                onClick: z
              }, [
                R[8] || (R[8] = e.createElementVNode(
                  "i",
                  { class: "ri-close-circle-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(M.$t("取消处理")),
                  1
                  /* TEXT */
                )
              ], 8, Ko)) : e.createCommentVNode("v-if", !0)
            ]),
            u.value ? (e.openBlock(), e.createElementBlock("p", Wo, [
              R[10] || (R[10] = e.createElementVNode(
                "i",
                { class: "ri-hourglass-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(M.$t("已经 {m} 分钟没有新进度。长录音转写较慢，可以继续等待；也可以看看处理日志。", { m: p.value })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: R[0] || (R[0] = (h) => i("wait"))
                },
                e.toDisplayString(M.$t("继续等待")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: R[1] || (R[1] = (h) => i("log"))
                },
                e.toDisplayString(M.$t("查看日志")),
                1
                /* TEXT */
              )
            ])) : (e.openBlock(), e.createElementBlock(
              "small",
              Go,
              e.toDisplayString(M.$t("处理在后台进行，可以先去做别的事；完成后发言人会收到确认通知。")),
              1
              /* TEXT */
            ))
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : o.value.status === "failed" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 失败 "),
          e.createElementVNode("p", Yo, [
            R[11] || (R[11] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            o.value.process?.cancelled ? (e.openBlock(), e.createElementBlock(
              "span",
              Jo,
              e.toDisplayString(M.$t("已取消处理，可以重试或换文件重新上传")),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock(
              "span",
              Qo,
              e.toDisplayString(M.$t("处理失败（{stage}）：{error}", { stage: e.unref(ot)[o.value.process?.stage || "extract"], error: e.unref(be)(o.value.process?.error, M.$t("未知原因")) })),
              1
              /* TEXT */
            ))
          ]),
          e.createElementVNode("div", Xo, [
            l.detail.my.isHost ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              disabled: a.value,
              "data-test": "mm-retry",
              onClick: C
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(a.value ? "ri-loader-4-line spin" : "ri-restart-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(M.$t("重试")),
                1
                /* TEXT */
              )
            ], 8, Zo)) : e.createCommentVNode("v-if", !0),
            l.detail.my.isHost ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: a.value,
              onClick: w
            }, [
              R[12] || (R[12] = e.createElementVNode(
                "i",
                { class: "ri-folder-open-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(M.$t("换文件重新上传")),
                1
                /* TEXT */
              )
            ], 8, xo)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn ghost",
              onClick: R[2] || (R[2] = (h) => i("log"))
            }, [
              R[13] || (R[13] = e.createElementVNode(
                "i",
                { class: "ri-file-list-3-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(M.$t("查看处理日志")),
                1
                /* TEXT */
              )
            ]),
            l.detail.my.isHost ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "span",
              es,
              e.toDisplayString(M.$t("等待主持人 {name} 重试", { name: d.value })),
              1
              /* TEXT */
            ))
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", ts, [
        R[14] || (R[14] = e.createElementVNode(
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
}), ns = /* @__PURE__ */ pe(ls, [["__scopeId", "data-v-c3cdec41"]]), as = ["data-test"], os = ["aria-label", "data-test", "onClick"], ss = ["data-test"], rs = { class: "mm-pss__name" }, is = { key: 0 }, cs = ["aria-label", "aria-expanded", "aria-activedescendant", "placeholder", "disabled", "data-test"], ds = ["aria-label", "data-test"], ms = {
  key: 3,
  class: "ri-arrow-down-s-line mm-pss__caret",
  "aria-hidden": "true"
}, us = ["aria-multiselectable", "data-test"], ps = { class: "mm-pss-pop__group" }, vs = ["id", "aria-selected", "data-test", "onMouseenter", "onClick"], ks = { class: "mm-pss-pop__name" }, gs = { key: 0 }, ys = { key: 1 }, fs = {
  key: 2,
  class: "ri-check-line mm-pss-pop__check",
  "aria-hidden": "true"
}, $s = {
  key: 0,
  class: "mm-pss-pop__empty"
}, Ns = /* @__PURE__ */ e.defineComponent({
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
  setup(l, { emit: s }) {
    const n = l, i = s, m = e.ref(null), a = e.ref(null), c = e.ref(null), o = e.ref(!1), d = e.ref(""), r = e.ref(0), N = e.ref(null), f = e.ref(!1), y = e.ref({}), b = `mm-pss-${Math.random().toString(36).slice(2, 9)}`, B = `${b}-list`, u = e.computed(() => n.placeholder || t.t("搜索姓名、拼音或部门")), p = e.computed(() => n.people ?? N.value ?? { depts: [], people: [] }), g = (T) => p.value.depts.find((Y) => Y.id === T)?.name || "";
    let j = null;
    const z = e.ref(!1);
    function w() {
      j || z.value || Promise.resolve().then(() => Dw).then((T) => {
        j = T.pinyin, z.value = !0;
      }).catch(() => {
      });
    }
    const C = /* @__PURE__ */ new Map();
    function M(T) {
      if (z.value, !j || !/[㐀-鿿]/.test(T)) return "";
      const Y = C.get(T);
      if (Y !== void 0) return Y;
      let re = "";
      try {
        const me = j(T, { toneType: "none", type: "array" }).map((ye) => String(ye).toLowerCase());
        re = `${me.join("")} ${me.map((ye) => ye[0] || "").join("")}`;
      } catch {
        re = "";
      }
      return C.set(T, re), re;
    }
    function R(T, Y, re, me, ye = "") {
      const he = g(re) || ye, Ve = fe(Y), Se = n.hint?.(T) || "";
      return z.value, {
        value: T,
        label: Y,
        sub: [he, me].filter(Boolean).join(" · "),
        hint: Se,
        initial: Ve.text,
        color: Ve.color,
        deptId: re,
        search: `${Y} ${he} ${me || ""} ${M(Y)}`.toLowerCase()
      };
    }
    const h = e.computed(() => {
      const T = n.only ? new Set(n.only) : null, Y = new Set(n.exclude ?? []);
      return p.value.people.filter((re) => !re.left && (!T || T.has(re.id)) && !Y.has(re.id)).map((re) => R(re.id, re.name, re.deptId, re.title));
    }), $ = e.computed(() => (n.extras ?? []).map((T) => {
      const Y = fe(T.label);
      return { value: T.value, label: T.label, sub: T.sub || "", hint: "", initial: Y.text, color: Y.color, deptId: "", search: `${T.label} ${T.sub || ""} ${M(T.label)}`.toLowerCase() };
    })), V = e.computed(() => {
      const T = new Set(n.exclude ?? []);
      return (n.pinned ?? []).filter((Y) => !T.has(Y)).map((Y) => {
        const re = p.value.people.find((ye) => ye.id === Y);
        if (re) return R(re.id, re.name, re.deptId, re.title);
        const me = n.names?.[Y];
        return R(Y, me?.name || Y, "", void 0, me?.deptName || "");
      });
    });
    function E(T, Y) {
      return Y ? Y.split(/\s+/).filter(Boolean).every((re) => T.search.includes(re)) : !0;
    }
    const A = e.computed(() => {
      const T = d.value.trim().toLowerCase(), Y = [], re = $.value.filter((ge) => E(ge, T));
      re.length && Y.push({ key: "__extras", label: n.extrasLabel || t.t("本场发言人"), options: re });
      const me = V.value.filter((ge) => E(ge, T));
      me.length && Y.push({ key: "__pinned", label: n.pinnedLabel || t.t("本场参会人"), options: me });
      const ye = new Set(n.pinned ?? []), he = h.value.filter((ge) => !ye.has(ge.value) && E(ge, T)), Ve = /* @__PURE__ */ new Set();
      for (const ge of p.value.depts) {
        Ve.add(ge.id);
        const Te = he.filter((Ie) => Ie.deptId === ge.id);
        Te.length && Y.push({ key: ge.id, label: ge.name, options: Te });
      }
      const Se = he.filter((ge) => !Ve.has(ge.deptId));
      return Se.length && Y.push({ key: "__other", label: t.t("其他"), options: Se }), Y;
    }), K = e.computed(() => A.value.flatMap((T) => T.options)), J = e.computed(() => n.multiple ? n.values.filter(Boolean) : n.modelValue ? [n.modelValue] : []), W = (T) => J.value.includes(T), I = e.computed(() => n.multiple ? null : Q(n.modelValue)), _ = e.computed(() => J.value.map(Q).filter((T) => !!T));
    function Q(T) {
      return T ? $.value.find((Y) => Y.value === T) ?? V.value.find((Y) => Y.value === T) ?? h.value.find((Y) => Y.value === T) ?? (() => {
        const Y = p.value.people.find((me) => me.id === T), re = n.names?.[T];
        return Y || re ? R(T, Y?.name || re.name, Y?.deptId || "", Y?.title, re?.deptName || "") : null;
      })() : null;
    }
    const oe = (T) => `${b}-${T.value.replace(/[^A-Za-z0-9_-]/g, "_")}`;
    function ce() {
      const T = m.value;
      if (!T) return;
      const Y = T.getBoundingClientRect(), re = window.innerHeight || 800, me = re - Y.bottom - 12, ye = Y.top - 12, he = me < 220 && ye > me, Ve = Math.max(160, Math.min(340, he ? ye : me));
      y.value = {
        position: "fixed",
        left: `${Math.round(Y.left)}px`,
        width: `${Math.round(Math.max(Y.width, 260))}px`,
        maxHeight: `${Math.round(Ve)}px`,
        ...he ? { bottom: `${Math.round(re - Y.top + 4)}px` } : { top: `${Math.round(Y.bottom + 4)}px` }
      };
    }
    function U() {
      o.value && ce();
    }
    function F() {
      if (n.disabled || o.value) return;
      w(), !n.people && !N.value && !f.value && (f.value = !0, Qe().then((Y) => {
        N.value = Y;
      }).catch(() => {
      }).finally(() => {
        f.value = !1;
      })), d.value = "", o.value = !0;
      const T = K.value.findIndex((Y) => W(Y.value));
      r.value = T >= 0 ? T : 0, ce(), window.addEventListener("scroll", U, !0), window.addEventListener("resize", U), e.nextTick(X);
    }
    function D() {
      o.value && (o.value = !1, d.value = "", window.removeEventListener("scroll", U, !0), window.removeEventListener("resize", U));
    }
    function ae(T) {
      if (!n.disabled) {
        if (T.target !== a.value && T.preventDefault(), o.value && T.target !== a.value) {
          D();
          return;
        }
        a.value?.focus(), F();
      }
    }
    function k() {
      D();
    }
    function x(T) {
      if (!T) return;
      const Y = J.value;
      Y.includes(T) ? i("update:values", Y.filter((re) => re !== T)) : (!n.max || Y.length < n.max) && i("update:values", [...Y, T]), d.value = "";
    }
    function H() {
      if (n.multiple) {
        i("update:values", []);
        return;
      }
      de("");
    }
    function de(T) {
      if (n.multiple) {
        x(T);
        return;
      }
      T !== n.modelValue && (i("update:modelValue", T), i("change", T)), D(), a.value?.blur();
    }
    function X() {
      const T = K.value[r.value];
      if (!T || !c.value) return;
      c.value.querySelector(`#${CSS.escape(oe(T))}`)?.scrollIntoView?.({ block: "nearest" });
    }
    function L(T) {
      if (n.multiple && T.key === "Backspace" && !d.value && J.value.length) {
        x(J.value[J.value.length - 1]);
        return;
      }
      if (!o.value && (T.key === "ArrowDown" || T.key === "Enter")) {
        T.preventDefault(), F();
        return;
      }
      if (!o.value) return;
      const Y = K.value.length;
      if (T.key === "ArrowDown")
        T.preventDefault(), Y && (r.value = (r.value + 1) % Y), e.nextTick(X);
      else if (T.key === "ArrowUp")
        T.preventDefault(), Y && (r.value = (r.value - 1 + Y) % Y), e.nextTick(X);
      else if (T.key === "Enter") {
        T.preventDefault();
        const re = K.value[r.value];
        re && de(re.value);
      } else T.key === "Escape" ? (T.preventDefault(), T.stopPropagation(), D()) : T.key === "Tab" && D();
    }
    return e.watch(() => K.value.length, (T) => {
      r.value >= T && (r.value = Math.max(0, T - 1));
    }), e.watch(() => n.disabled, (T) => {
      T && D();
    }), e.onMounted(() => {
      !n.people && J.value.length && (f.value = !0, Qe().then((T) => {
        N.value = T;
      }).catch(() => {
      }).finally(() => {
        f.value = !1;
      }));
    }), e.onBeforeUnmount(D), (T, Y) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        ref_key: "root",
        ref: m,
        class: e.normalizeClass(["mm-pss", { open: o.value, disabled: l.disabled, multi: l.multiple }]),
        onMousedown: ae
      },
      [
        Y[7] || (Y[7] = e.createElementVNode(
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
        l.multiple ? (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          { key: 0 },
          e.renderList(_.value, (re) => (e.openBlock(), e.createElementBlock("span", {
            key: re.value,
            class: "mm-pss__chip",
            "data-test": l.dataTest ? `${l.dataTest}-chip-${re.value}` : void 0
          }, [
            e.createElementVNode(
              "span",
              {
                class: "mm-pss__av",
                style: e.normalizeStyle({ background: re.color })
              },
              e.toDisplayString(re.initial),
              5
              /* TEXT, STYLE */
            ),
            e.createTextVNode(
              e.toDisplayString(re.label) + " ",
              1
              /* TEXT */
            ),
            l.disabled ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "mm-pss__chip-x",
              "aria-label": T.$t("移除 {name}", { name: re.label }),
              "data-test": l.dataTest ? `${l.dataTest}-chip-x-${re.value}` : void 0,
              onMousedown: Y[0] || (Y[0] = e.withModifiers(() => {
              }, ["prevent", "stop"])),
              onClick: (me) => x(re.value)
            }, [...Y[5] || (Y[5] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 40, os))
          ], 8, as))),
          128
          /* KEYED_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0),
        !l.multiple && !o.value && I.value ? (e.openBlock(), e.createElementBlock("span", {
          key: 1,
          class: "mm-pss__value",
          "data-test": l.dataTest ? `${l.dataTest}-value` : void 0
        }, [
          e.createElementVNode(
            "span",
            {
              class: "mm-pss__av",
              style: e.normalizeStyle({ background: I.value.color })
            },
            e.toDisplayString(I.value.initial),
            5
            /* TEXT, STYLE */
          ),
          e.createElementVNode(
            "span",
            rs,
            e.toDisplayString(I.value.label),
            1
            /* TEXT */
          ),
          I.value.sub ? (e.openBlock(), e.createElementBlock(
            "small",
            is,
            e.toDisplayString(I.value.sub),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ], 8, ss)) : e.createCommentVNode("v-if", !0),
        e.withDirectives(e.createElementVNode("input", {
          ref_key: "inputEl",
          ref: a,
          "onUpdate:modelValue": Y[1] || (Y[1] = (re) => d.value = re),
          class: e.normalizeClass(["mm-pss__input", { ghost: !l.multiple && !o.value && !!I.value }]),
          type: "text",
          role: "combobox",
          autocomplete: "off",
          spellcheck: "false",
          "aria-label": l.ariaLabel || u.value,
          "aria-expanded": o.value,
          "aria-autocomplete": "list",
          "aria-controls": B,
          "aria-activedescendant": o.value && K.value[r.value] ? oe(K.value[r.value]) : void 0,
          placeholder: l.multiple ? J.value.length ? "" : u.value : !o.value && I.value ? "" : u.value,
          disabled: l.disabled,
          "data-test": l.dataTest,
          onFocus: F,
          onInput: Y[2] || (Y[2] = (re) => r.value = 0),
          onKeydown: L,
          onBlur: k
        }, null, 42, cs), [
          [e.vModelText, d.value]
        ]),
        l.clearable && J.value.length && !l.disabled ? (e.openBlock(), e.createElementBlock("button", {
          key: 2,
          type: "button",
          class: "mm-pss__clear",
          "aria-label": T.$t("清除"),
          "data-test": l.dataTest ? `${l.dataTest}-clear` : void 0,
          onMousedown: Y[3] || (Y[3] = e.withModifiers(() => {
          }, ["prevent", "stop"])),
          onClick: H
        }, [...Y[6] || (Y[6] = [
          e.createElementVNode(
            "i",
            { class: "ri-close-circle-fill" },
            null,
            -1
            /* CACHED */
          )
        ])], 40, ds)) : (e.openBlock(), e.createElementBlock("i", ms)),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          o.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            id: B,
            ref_key: "popEl",
            ref: c,
            class: "mm-pss-pop",
            role: "listbox",
            "aria-multiselectable": l.multiple || void 0,
            style: e.normalizeStyle(y.value),
            "data-test": l.dataTest ? `${l.dataTest}-list` : void 0,
            onMousedown: Y[4] || (Y[4] = e.withModifiers(() => {
            }, ["prevent"]))
          }, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(A.value, (re) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: re.key
                },
                [
                  e.createElementVNode(
                    "div",
                    ps,
                    e.toDisplayString(re.label),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(re.options, (me) => (e.openBlock(), e.createElementBlock("div", {
                      id: oe(me),
                      key: me.value,
                      role: "option",
                      "aria-selected": W(me.value),
                      class: e.normalizeClass(["mm-pss-pop__opt", { active: K.value[r.value]?.value === me.value, sel: W(me.value) }]),
                      "data-test": l.dataTest ? `${l.dataTest}-opt-${me.value}` : void 0,
                      onMouseenter: (ye) => r.value = K.value.indexOf(me),
                      onClick: (ye) => de(me.value)
                    }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: "mm-pss__av",
                          style: e.normalizeStyle({ background: me.color })
                        },
                        e.toDisplayString(me.initial),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode(
                        "span",
                        ks,
                        e.toDisplayString(me.label),
                        1
                        /* TEXT */
                      ),
                      me.sub ? (e.openBlock(), e.createElementBlock(
                        "small",
                        gs,
                        e.toDisplayString(me.sub),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      me.hint ? (e.openBlock(), e.createElementBlock(
                        "em",
                        ys,
                        e.toDisplayString(me.hint),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      W(me.value) ? (e.openBlock(), e.createElementBlock("i", fs)) : e.createCommentVNode("v-if", !0)
                    ], 42, vs))),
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
            K.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "div",
              $s,
              e.toDisplayString(f.value ? T.$t("正在加载人员…") : d.value.trim() ? T.$t("没有找到「{q}」", { q: d.value.trim() }) : T.$t("没有可选的人员")),
              1
              /* TEXT */
            ))
          ], 44, us)) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      34
      /* CLASS, NEED_HYDRATION */
    ));
  }
}), vt = /* @__PURE__ */ pe(Ns, [["__scopeId", "data-v-93b193b5"]]), Vs = { class: "mm-sa__head" }, Es = { key: 0 }, bs = { class: "ss-muted" }, hs = ["aria-expanded"], _s = {
  key: 0,
  class: "ss-note"
}, Bs = ["data-test"], ws = { class: "mm-sa__who" }, Ss = { class: "mm-sa__label" }, Ds = ["data-test"], Cs = { class: "mm-sa__sample" }, Ts = ["data-test"], Is = ["src"], Ms = { class: "mm-sa__ops" }, As = ["disabled", "data-test", "onClick"], zs = ["disabled", "title", "data-test", "onClick"], js = ["data-test"], Ls = ["data-test"], Fs = {
  key: 2,
  class: "ss-chip ok"
}, Ps = {
  key: 3,
  class: "ss-chip warn"
}, Os = ["data-test", "onClick"], Us = ["aria-label"], Rs = ["aria-checked", "data-test", "onClick"], qs = ["disabled", "data-test", "onClick"], Hs = ["onUpdate:modelValue", "placeholder", "aria-label", "data-test", "onKeydown"], Ks = ["disabled", "data-test", "onClick"], Ws = { class: "ss-muted mm-sa__hint" }, Gs = ["disabled", "data-test", "onClick"], Ys = {
  key: 3,
  class: "ss-chip warn"
}, Js = {
  key: 0,
  class: "ss-note ok",
  "data-test": "mm-speaker-export-result"
}, Qs = {
  key: 0,
  class: "ss-muted"
}, Xs = {
  key: 1,
  class: "ss-note danger"
}, Zs = { class: "ss-muted" }, xs = /* @__PURE__ */ e.defineComponent({
  __name: "SpeakerAssignPanel",
  props: {
    detail: {},
    inDialog: { type: Boolean }
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, i = s, m = e.ref(null), a = [
      { key: "person", title: t.t("员工") },
      { key: "external", title: t.t("外部人员") },
      { key: "ignored", title: t.t("无效 / 杂音") }
    ], c = e.reactive({}), o = e.reactive({}), d = e.reactive({}), r = e.reactive({}), N = e.reactive({}), f = e.reactive({}), y = e.ref(""), b = e.ref(""), B = e.ref(null), u = $e.useNotificationStore(), p = e.ref(""), g = e.ref("");
    let j = !1;
    const z = e.computed(() => n.detail.meeting), w = e.computed(() => z.value.status !== "pending_assign"), C = e.ref(!w.value || !!n.inDialog), M = e.computed(() => n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(z.value.status)), R = e.ref({ depts: [], people: [] });
    e.onMounted(async () => {
      try {
        R.value = await Qe();
      } catch {
      }
    }), e.onBeforeUnmount(() => {
      j = !0, Q();
    }), e.watch(() => z.value.id, () => {
      Q();
      for (const D of [c, o, d, f, r, N]) Object.keys(D).forEach((ae) => {
        delete D[ae];
      });
      p.value = "", g.value = "";
    });
    function h(D) {
      return z.value.segments.filter((ae) => ae.speakerLabel === D).map((ae) => ae.id).join(",");
    }
    e.watch(() => z.value.speakers.map((D) => `${D.label}:${h(D.label)}`).join("|"), () => {
      for (const D of Object.keys(c)) o[D] !== h(D) && (delete c[D], delete o[D]);
    });
    const $ = e.computed(() => z.value.files.some((D) => (D.kind === "audio" || D.kind === "video") && !!D.path)), V = e.computed(() => n.detail.names[z.value.hostId]?.name || ""), E = (D) => n.detail.names[D]?.name || D;
    function A(D) {
      return !!D.personId || D.kind === "external" || D.kind === "ignored";
    }
    function K(D) {
      return r[D] || "person";
    }
    const J = e.computed(() => {
      const D = z.value.speakers.map((ae) => {
        const k = z.value.segments.filter((de) => de.speakerLabel === ae.label).sort((de, X) => de.start - X.start), x = k.filter((de) => de.text.trim()).slice(0, 2).map((de) => de.text.length > 60 ? `${de.text.slice(0, 60)}…` : de.text), H = k.reduce((de, X) => de + Math.max(0, X.end - X.start), 0);
        return { ...ae, count: k.length, seconds: H, samples: x };
      });
      return [...D.filter((ae) => !A(ae)), ...D.filter((ae) => A(ae))];
    }), W = e.computed(() => J.value.filter((D) => !A(D)));
    function I(D, ae) {
      return z.value.speakers.find((k) => k.personId === D && k.label !== ae)?.label || "";
    }
    function _(D) {
      p.value = D.label, d[D.label] = D.personId || "", r[D.label] = D.kind === "external" ? "external" : D.kind === "ignored" ? "ignored" : "person", N[D.label] = D.externalName || "";
    }
    e.watch(() => z.value.speakers.map((D) => D.label).join("|"), () => {
      for (const D of z.value.speakers) N[D.label] === void 0 && !/^S\d+$/.test(D.label) && (N[D.label] = D.externalName || D.label);
    }, { immediate: !0 });
    function Q(D) {
      m.value?.querySelectorAll("audio").forEach((ae) => {
        ae !== D && ae.pause();
      });
    }
    async function oe(D) {
      if (f[D]) return;
      Q();
      const ae = z.value.id;
      if (c[D] && o[D] !== h(D) && (delete c[D], delete o[D]), c[D]) {
        const k = c[D];
        c[D] = "", setTimeout(() => {
          !j && z.value.id === ae && (c[D] = k);
        }, 0);
        return;
      }
      f[D] = !0, g.value = "";
      try {
        const k = await ne("meeting.speaker.clip", { id: ae, label: D });
        if (j || z.value.id !== ae) return;
        if (!k?.dataUrl) throw new Error(t.t("这位发言人没有可试听的片段"));
        Q(), c[D] = k.dataUrl, o[D] = h(D);
      } catch (k) {
        !j && z.value.id === ae && (g.value = se.errorMessage(k));
      } finally {
        delete f[D];
      }
    }
    async function ce(D) {
      if (!$.value || b.value) return;
      const ae = z.value.segments.filter((k) => k.speakerLabel === D).sort((k, x) => k.start - x.start).map((k) => k.id);
      if (ae.length) {
        b.value = D, g.value = "";
        try {
          const k = await ne("meeting.exportClips", { id: z.value.id, segmentIds: ae, withText: !1 });
          if (!k) return;
          B.value = k, u.success(t.t("已导出：{name}", { name: k.name }));
        } catch (k) {
          g.value = se.errorMessage(k);
        } finally {
          b.value = "";
        }
      }
    }
    async function U(D, ae) {
      const k = (N[D] || "").trim();
      if (!(ae === "external" && !k)) {
        y.value = D, g.value = "";
        try {
          await ne("meeting.speaker.mark", { id: z.value.id, label: D, kind: ae, ...ae === "external" ? { name: k } : {} }), p.value = "", i("changed");
        } catch (x) {
          g.value = se.errorMessage(x);
        } finally {
          y.value = "";
        }
      }
    }
    async function F(D) {
      const ae = d[D];
      if (!ae) return;
      let k;
      const x = Ht(z.value, ae, ke.value?.me?.person?.id);
      if (x) {
        const H = n.detail.names[ae]?.name || R.value.people.find((X) => X.id === ae)?.name || ae, de = await Kt(H, x, "speaker", z.value.status === "pending_review");
        if (de === null) return;
        k = de;
      }
      y.value = D, g.value = "";
      try {
        await ne("meeting.speaker.assign", { id: z.value.id, label: D, personId: ae, ...k === void 0 ? {} : { reconfirm: k } }), p.value = "", i("changed");
      } catch (H) {
        g.value = se.errorMessage(H);
      } finally {
        y.value = "";
      }
    }
    return (D, ae) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        ref_key: "rootEl",
        ref: m,
        class: e.normalizeClass(["mm-sa", { quiet: w.value, flat: l.inDialog }]),
        "data-test": "mm-speaker-assign"
      },
      [
        e.createElementVNode("header", Vs, [
          l.inDialog ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "h4",
            Es,
            e.toDisplayString(w.value ? D.$t("更正发言人") : D.$t("指认发言人")),
            1
            /* TEXT */
          )),
          e.createElementVNode(
            "span",
            bs,
            e.toDisplayString(w.value ? D.$t("声纹认错了：试听后整组改给正确的人；只是个别段认错，在下面的纪要里逐段改") : W.value.length ? D.$t("{n} 位没认出来 · 试听片段后选人；客户、嘉宾标「外部人员」，杂音标「无效」", { n: W.value.length }) : D.$t("发言人都已认出")),
            1
            /* TEXT */
          ),
          ae[3] || (ae[3] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          w.value && !l.inDialog ? (e.openBlock(), e.createElementBlock("button", {
            key: 1,
            type: "button",
            class: "ss-link",
            "aria-expanded": C.value,
            "data-test": "mm-speaker-toggle",
            onClick: ae[0] || (ae[0] = (k) => C.value = !C.value)
          }, [
            e.createTextVNode(
              e.toDisplayString(C.value ? D.$t("收起") : D.$t("展开")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(C.value ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
              },
              null,
              2
              /* CLASS */
            )
          ], 8, hs)) : e.createCommentVNode("v-if", !0)
        ]),
        !l.detail.my.isHost && !w.value ? (e.openBlock(), e.createElementBlock("p", _s, [
          ae[4] || (ae[4] = e.createElementVNode(
            "i",
            { class: "ri-time-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(D.$t("等待主持人 {name} 指认发言人", { name: V.value })),
            1
            /* TEXT */
          )
        ])) : e.createCommentVNode("v-if", !0),
        C.value ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(J.value, (k) => (e.openBlock(), e.createElementBlock("article", {
                key: k.label,
                class: e.normalizeClass(["mm-sa__row", { unknown: !A(k), ignored: k.kind === "ignored" }]),
                "data-test": `mm-speaker-${k.label}`
              }, [
                e.createElementVNode("div", ws, [
                  e.createElementVNode(
                    "span",
                    Ss,
                    e.toDisplayString(k.label),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(D.$t("{n} 段 · 约 {t}", { n: k.count, t: e.unref(je)(k.seconds) })),
                    1
                    /* TEXT */
                  ),
                  k.uncertain ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sa__unsure-chip",
                    "data-test": `mm-speaker-uncertain-${k.label}`
                  }, e.toDisplayString(D.$t("零散短句")), 9, Ds)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", Cs, [
                  k.uncertain && !A(k) ? (e.openBlock(), e.createElementBlock("p", {
                    key: 0,
                    class: "ss-note warn mm-sa__unsure",
                    "data-test": `mm-speaker-uncertain-hint-${k.label}`
                  }, [
                    ae[5] || (ae[5] = e.createElementVNode(
                      "i",
                      { class: "ri-error-warning-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(D.$t("这些是声音太短、和本场谁都不像的零散短句，系统分不清是谁，可能来自不同的人。请逐段试听，在下面的纪要里逐段改发言人；都是杂音就整组标「无效」。")),
                      1
                      /* TEXT */
                    )
                  ], 8, Ts)) : e.createCommentVNode("v-if", !0),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(k.samples, (x, H) => (e.openBlock(), e.createElementBlock(
                      "p",
                      { key: H },
                      e.toDisplayString(x),
                      1
                      /* TEXT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  c[k.label] ? (e.openBlock(), e.createElementBlock("audio", {
                    key: 1,
                    src: c[k.label],
                    controls: "",
                    autoplay: "",
                    preload: "auto",
                    class: "mm-sa__audio",
                    onPlay: ae[1] || (ae[1] = (x) => Q(x.target))
                  }, null, 40, Is)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", Ms, [
                  e.createCommentVNode(" 文字记录导入的会议没有录音，不给「试听」（B-105） "),
                  $.value ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !!f[k.label],
                    "data-test": `mm-speaker-clip-${k.label}`,
                    onClick: (x) => oe(k.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(f[k.label] ? "ri-loader-4-line spin" : "ri-play-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(D.$t("试听")),
                      1
                      /* TEXT */
                    )
                  ], 8, As)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !$.value || !!b.value || !k.count,
                    title: $.value ? D.$t("导出这位发言人的全部 {n} 段录音（按时间顺序合成一个文件）", { n: k.count }) : D.$t("这场会议是文字记录导入的，没有录音可以导出"),
                    "data-test": `mm-speaker-export-${k.label}`,
                    onClick: (x) => ce(k.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(b.value === k.label ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(D.$t("导出")),
                      1
                      /* TEXT */
                    )
                  ], 8, zs),
                  A(k) && p.value !== k.label ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      k.kind === "external" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 0,
                        class: "ss-chip brand",
                        "data-test": `mm-speaker-ext-${k.label}`
                      }, e.toDisplayString(D.$t("外部人员 · {name}", { name: k.externalName || k.label })), 9, js)) : k.kind === "ignored" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 1,
                        class: "ss-chip muted",
                        "data-test": `mm-speaker-ign-${k.label}`
                      }, e.toDisplayString(D.$t("无效 / 杂音")), 9, Ls)) : (e.openBlock(), e.createElementBlock("span", Fs, [
                        e.createTextVNode(
                          e.toDisplayString(E(k.personId)),
                          1
                          /* TEXT */
                        ),
                        k.matchedBy === "voiceprint" && k.score != null ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(D.$t("声纹 {p}", { p: k.score.toFixed(2) })),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : k.matchedBy === "nickname" ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 1 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(D.$t("昵称匹配")),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])),
                      k.personId && l.detail.names[k.personId]?.left ? (e.openBlock(), e.createElementBlock(
                        "span",
                        Ps,
                        e.toDisplayString(D.$t("已离职")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      l.detail.my.isHost && M.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 4,
                        type: "button",
                        class: "ss-link",
                        "data-test": `mm-speaker-edit-${k.label}`,
                        onClick: (x) => _(k)
                      }, e.toDisplayString(D.$t("更正")), 9, Os)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : l.detail.my.isHost && M.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 2 },
                    [
                      e.createElementVNode("div", {
                        class: "mm-sa__modes",
                        role: "radiogroup",
                        "aria-label": D.$t("这位发言人是")
                      }, [
                        (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(a, (x) => e.createElementVNode("button", {
                            key: x.key,
                            type: "button",
                            role: "radio",
                            "aria-checked": K(k.label) === x.key,
                            class: e.normalizeClass({ on: K(k.label) === x.key }),
                            "data-test": `mm-speaker-mode-${x.key}-${k.label}`,
                            onClick: (H) => r[k.label] = x.key
                          }, e.toDisplayString(x.title), 11, Rs)),
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ], 8, Us),
                      K(k.label) === "person" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createVNode(vt, {
                            "model-value": d[k.label] || "",
                            "onUpdate:modelValue": (x) => d[k.label] = x,
                            class: "mm-sa__select",
                            people: R.value,
                            pinned: z.value.attendeeIds,
                            "pinned-label": D.$t("本场参会人"),
                            names: l.detail.names,
                            hint: (x) => I(x, k.label) ? D.$t("（已指认给 {l}）", { l: I(x, k.label) }) : "",
                            "aria-label": D.$t("选择发言人…"),
                            "data-test": `mm-speaker-pick-${k.label}`
                          }, null, 8, ["model-value", "onUpdate:modelValue", "people", "pinned", "pinned-label", "names", "hint", "aria-label", "data-test"]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !d[k.label] || y.value === k.label,
                            "data-test": `mm-speaker-save-${k.label}`,
                            onClick: (x) => F(k.label)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(y.value === k.label ? "ri-loader-4-line spin" : "ri-check-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(D.$t("确认")),
                              1
                              /* TEXT */
                            )
                          ], 8, qs)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : K(k.label) === "external" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (x) => N[k.label] = x,
                            type: "text",
                            class: "mm-sa__ext",
                            maxlength: "40",
                            placeholder: D.$t("称呼，例如「客户 王总」"),
                            "aria-label": D.$t("外部人员的称呼"),
                            "data-test": `mm-speaker-ext-input-${k.label}`,
                            onKeydown: e.withKeys((x) => U(k.label, "external"), ["enter"])
                          }, null, 40, Hs), [
                            [e.vModelText, N[k.label]]
                          ]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !(N[k.label] || "").trim() || y.value === k.label,
                            "data-test": `mm-speaker-ext-save-${k.label}`,
                            onClick: (x) => U(k.label, "external")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(y.value === k.label ? "ri-loader-4-line spin" : "ri-check-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(D.$t("确认")),
                              1
                              /* TEXT */
                            )
                          ], 8, Ks)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode(
                            "span",
                            Ws,
                            e.toDisplayString(D.$t("不进纪要正文、不用确认")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm",
                            disabled: y.value === k.label,
                            "data-test": `mm-speaker-ign-save-${k.label}`,
                            onClick: (x) => U(k.label, "ignored")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(y.value === k.label ? "ri-loader-4-line spin" : "ri-volume-mute-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(D.$t("标为无效")),
                              1
                              /* TEXT */
                            )
                          ], 8, Gs)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )),
                      p.value === k.label ? (e.openBlock(), e.createElementBlock(
                        "button",
                        {
                          key: 3,
                          type: "button",
                          class: "ss-link",
                          onClick: ae[2] || (ae[2] = (x) => p.value = "")
                        },
                        e.toDisplayString(D.$t("取消")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock(
                    "span",
                    Ys,
                    e.toDisplayString(D.$t("未识别")),
                    1
                    /* TEXT */
                  ))
                ])
              ], 10, Bs))),
              128
              /* KEYED_FRAGMENT */
            )),
            B.value ? (e.openBlock(), e.createElementBlock("p", Js, [
              ae[6] || (ae[6] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-circle-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(D.$t("已导出 {name}（{n} 段，时长 {t}）", { name: B.value.name, n: B.value.segments, t: e.unref(je)(B.value.durationSec) })),
                1
                /* TEXT */
              ),
              B.value.note ? (e.openBlock(), e.createElementBlock(
                "small",
                Qs,
                e.toDisplayString(B.value.note),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])) : e.createCommentVNode("v-if", !0),
            g.value ? (e.openBlock(), e.createElementBlock("p", Xs, [
              ae[7] || (ae[7] = e.createElementVNode(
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
              "small",
              Zs,
              e.toDisplayString(w.value ? D.$t("改给别人后，新的发言人要重新确认，其他人的确认保留；外部人员和杂音不用确认，也不会拿来学声纹。") : D.$t("只和本场参会人比对声纹；没来得及加进参会人的人也能直接选。客户、嘉宾等外部人员填个称呼即可；杂音、空调声标「无效」。全部指认完自动进入发言确认，系统通知每位员工发言人核对本人发言。")),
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
}), er = /* @__PURE__ */ pe(xs, [["__scopeId", "data-v-eee6fe04"]]), tr = ["aria-label"], lr = { class: "mm-sad" }, nr = { class: "mm-sad__head" }, ar = { class: "mm-sad__title" }, or = ["title"], sr = ["title", "aria-label"], rr = { class: "mm-sad__body" }, ir = /* @__PURE__ */ e.defineComponent({
  __name: "SpeakerAssignDialog",
  props: {
    detail: {}
  },
  emits: ["close", "changed"],
  setup(l, { emit: s }) {
    const n = l, i = s, m = e.computed(() => n.detail.meeting.status !== "pending_assign"), a = e.computed(() => m.value ? t.t("更正发言人") : t.t("指认发言人"));
    function c(o) {
      o.key === "Escape" && !o.defaultPrevented && i("close");
    }
    return e.onMounted(() => document.addEventListener("keydown", c)), e.onBeforeUnmount(() => document.removeEventListener("keydown", c)), (o, d) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode("div", {
        class: "mm-sad-overlay",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": a.value,
        "data-test": "mm-speaker-dialog",
        onClick: d[2] || (d[2] = e.withModifiers((r) => i("close"), ["self"]))
      }, [
        e.createElementVNode("section", lr, [
          e.createElementVNode("header", nr, [
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["mm-sad__icon", { warn: !m.value }]),
                "aria-hidden": "true"
              },
              [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(m.value ? "ri-user-settings-line" : "ri-user-search-line")
                  },
                  null,
                  2
                  /* CLASS */
                )
              ],
              2
              /* CLASS */
            ),
            e.createElementVNode("div", ar, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(a.value),
                1
                /* TEXT */
              ),
              e.createElementVNode("small", {
                title: l.detail.meeting.title
              }, e.toDisplayString(l.detail.meeting.title), 9, or)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-sad__x",
              title: o.$t("关闭"),
              "aria-label": o.$t("关闭"),
              "data-test": "mm-speaker-dialog-close",
              onClick: d[0] || (d[0] = (r) => i("close"))
            }, [...d[3] || (d[3] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, sr)
          ]),
          e.createElementVNode("div", rr, [
            (e.openBlock(), e.createBlock(er, {
              key: m.value ? "correct" : "assign",
              detail: l.detail,
              "in-dialog": "",
              onChanged: d[1] || (d[1] = (r) => i("changed"))
            }, null, 8, ["detail"]))
          ])
        ])
      ], 8, tr)
    ]));
  }
}), cr = /* @__PURE__ */ pe(ir, [["__scopeId", "data-v-a9932f8e"]]), dr = ["disabled"], mr = ["disabled"], ur = {
  key: 0,
  class: "ss-note warn mm-stale",
  "data-test": "mm-minutes-stale"
}, pr = ["disabled"], vr = { class: "mm-side__cols" }, kr = { class: "mm-side__col" }, gr = {
  key: 0,
  class: "ss-muted"
}, yr = {
  key: 1,
  class: "mm-decisions"
}, fr = {
  key: 0,
  class: "mm-side__col",
  "data-test": "mm-summary"
}, $r = { class: "mm-summary" }, Nr = {
  key: 0,
  class: "ss-muted"
}, Vr = {
  key: 1,
  class: "ss-muted"
}, Er = {
  key: 2,
  class: "ss-muted"
}, br = {
  key: 2,
  class: "mm-mde",
  "data-test": "mm-minutes-editor"
}, hr = { class: "mm-mde__no" }, _r = ["onUpdate:modelValue", "aria-label", "data-test"], Br = ["aria-label", "onClick"], wr = ["onUpdate:modelValue", "aria-label", "data-test"], Sr = { class: "ss-actions" }, Dr = ["disabled"], Cr = ["disabled"], Tr = {
  key: 3,
  class: "ss-note"
}, Ir = {
  key: 4,
  class: "ss-note danger"
}, Mr = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesDraftSide",
  props: {
    detail: {},
    wide: { type: Boolean, default: !1 }
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, i = s, m = e.computed(() => n.detail.meeting), a = e.computed(() => !["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"].includes(m.value.status)), c = e.computed(() => n.detail.my.isHost && n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(m.value.status)), o = e.computed(() => n.detail.my.isHost && !a.value && n.detail.projectStatus === "active"), d = e.ref(!1), r = e.ref(""), N = e.ref(""), f = e.ref("");
    let y = 0;
    const b = e.reactive({ decisions: [], summary: ["", "", ""] });
    function B() {
      b.decisions = m.value.decisions.map((j) => ({ key: ++y, id: j.id, text: j.text })), b.summary = [0, 1, 2].map((j) => m.value.summaryLines[j] || ""), N.value = "", f.value = "", d.value = !0;
    }
    function u() {
      b.decisions.push({ key: ++y, text: "" });
    }
    async function p() {
      r.value = "save", N.value = "";
      try {
        await ne("meeting.minutes.save", {
          id: m.value.id,
          decisions: b.decisions.map((j) => ({ ...j.id ? { id: j.id } : {}, text: j.text })),
          summaryLines: b.summary.map((j) => j.trim()).filter(Boolean)
        }), d.value = !1, i("changed");
      } catch (j) {
        N.value = se.errorMessage(j);
      } finally {
        r.value = "";
      }
    }
    async function g() {
      r.value = "ai", N.value = "", f.value = "";
      try {
        const j = await ne("meeting.minutes.reorganize", { id: m.value.id });
        f.value = j?.note || t.t("已重新整理"), i("changed");
      } catch (j) {
        N.value = se.errorMessage(j);
      } finally {
        r.value = "";
      }
    }
    return (j, z) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        class: e.normalizeClass(["mm-side", { wide: l.wide }]),
        "data-test": "mm-decisions"
      },
      [
        e.createElementVNode("h5", null, [
          e.createTextVNode(
            e.toDisplayString(j.$t("AI 识别的决议事项")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(m.value.decisions.length),
            1
            /* TEXT */
          ),
          z[2] || (z[2] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          (c.value || o.value) && !d.value ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-link",
                disabled: !!r.value,
                "data-test": "mm-minutes-edit",
                onClick: B
              }, [
                z[1] || (z[1] = e.createElementVNode(
                  "i",
                  { class: "ri-pencil-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(j.$t("编辑")),
                  1
                  /* TEXT */
                )
              ], 8, dr),
              c.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-link",
                disabled: !!r.value || !m.value.segments.length,
                "data-test": "mm-minutes-reorganize",
                onClick: g
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(r.value === "ai" ? "ri-loader-4-line spin" : "ri-sparkling-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(j.$t("AI 重新整理")),
                  1
                  /* TEXT */
                )
              ], 8, mr)) : e.createCommentVNode("v-if", !0)
            ],
            64
            /* STABLE_FRAGMENT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        c.value && m.value.minutesStale && !d.value ? (e.openBlock(), e.createElementBlock("p", ur, [
          z[3] || (z[3] = e.createElementVNode(
            "i",
            { class: "ri-refresh-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(j.$t("发言人改过了，议题、决议和摘要里可能还写着原来的人，定稿前请 AI 重新整理或手动核对")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn sm primary",
            disabled: !!r.value || !m.value.segments.length,
            "data-test": "mm-minutes-stale-reorganize",
            onClick: g
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(r.value === "ai" ? "ri-loader-4-line spin" : "ri-sparkling-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(j.$t("AI 重新整理")),
              1
              /* TEXT */
            )
          ], 8, pr)
        ])) : e.createCommentVNode("v-if", !0),
        d.value ? (e.openBlock(), e.createElementBlock("div", br, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(b.decisions, (w, C) => (e.openBlock(), e.createElementBlock("div", {
              key: w.key,
              class: "mm-mde__row"
            }, [
              e.createElementVNode(
                "span",
                hr,
                e.toDisplayString(C + 1),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": (M) => w.text = M,
                rows: "2",
                "aria-label": j.$t("决议 {n}", { n: C + 1 }),
                "data-test": `mm-decision-input-${C}`
              }, null, 8, _r), [
                [e.vModelText, w.text]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-mde__del",
                "aria-label": j.$t("删除这条决议"),
                onClick: (M) => b.decisions.splice(C, 1)
              }, [...z[4] || (z[4] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-close-line" },
                  null,
                  -1
                  /* CACHED */
                )
              ])], 8, Br)
            ]))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-decision-add",
            onClick: u
          }, [
            z[5] || (z[5] = e.createElementVNode(
              "i",
              { class: "ri-add-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(j.$t("加一条决议")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode(
            "h6",
            null,
            e.toDisplayString(j.$t("纪要摘要（最多 3 行）")),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(b.summary, (w, C) => e.withDirectives((e.openBlock(), e.createElementBlock("input", {
              key: C,
              "onUpdate:modelValue": (M) => b.summary[C] = M,
              type: "text",
              maxlength: "200",
              "aria-label": j.$t("摘要第 {n} 行", { n: C + 1 }),
              "data-test": `mm-summary-input-${C}`
            }, null, 8, wr)), [
              [e.vModelText, b.summary[C]]
            ])),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("div", Sr, [
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !!r.value,
              "data-test": "mm-minutes-save",
              onClick: p
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(r.value === "save" ? "ri-loader-4-line spin" : "ri-check-line")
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
            ], 8, Dr),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link",
              disabled: !!r.value,
              onClick: z[0] || (z[0] = (w) => d.value = !1)
            }, e.toDisplayString(j.$t("取消")), 9, Cr)
          ])
        ])) : (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            e.createCommentVNode(" 纪要内容页签里铺满宽度：决议在左、摘要在右（窄了上下排） "),
            e.createElementVNode("div", vr, [
              e.createElementVNode("div", kr, [
                m.value.decisions.length ? (e.openBlock(), e.createElementBlock("ol", yr, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(m.value.decisions, (w, C) => (e.openBlock(), e.createElementBlock("li", {
                      key: w.id
                    }, [
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(C + 1),
                        1
                        /* TEXT */
                      ),
                      e.createTextVNode(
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
                  gr,
                  e.toDisplayString(a.value ? j.$t("处理完成后在这里列出会上形成的决议") : j.$t("没有识别到决议事项")),
                  1
                  /* TEXT */
                ))
              ]),
              m.value.summaryLines.length && (!a.value || c.value) ? (e.openBlock(), e.createElementBlock("div", fr, [
                e.createElementVNode(
                  "h6",
                  null,
                  e.toDisplayString(a.value ? j.$t("纪要摘要（草稿）") : j.$t("纪要摘要")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("ul", $r, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(m.value.summaryLines, (w, C) => (e.openBlock(), e.createElementBlock(
                      "li",
                      { key: C },
                      e.toDisplayString(w),
                      1
                      /* TEXT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])) : e.createCommentVNode("v-if", !0)
            ]),
            c.value ? (e.openBlock(), e.createElementBlock(
              "small",
              Nr,
              e.toDisplayString(j.$t("AI 初稿，定稿前请核对：决议会拆成任务，摘要会进纪要通知。发言人改过后可「AI 重新整理」。")),
              1
              /* TEXT */
            )) : a.value ? (e.openBlock(), e.createElementBlock(
              "small",
              Vr,
              e.toDisplayString(j.$t("终审通过后可选择「生成任务」或「无需生成任务」")),
              1
              /* TEXT */
            )) : o.value ? (e.openBlock(), e.createElementBlock(
              "small",
              Er,
              e.toDisplayString(j.$t("纪要已定稿：发现错字可以编辑修正，已拆出的任务不跟着变。")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )),
        f.value ? (e.openBlock(), e.createElementBlock("p", Tr, [
          z[6] || (z[6] = e.createElementVNode(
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
        N.value ? (e.openBlock(), e.createElementBlock("p", Ir, [
          z[7] || (z[7] = e.createElementVNode(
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
      2
      /* CLASS */
    ));
  }
}), Ar = /* @__PURE__ */ pe(Mr, [["__scopeId", "data-v-40fe5195"]]), zr = ["data-test"], jr = ["placeholder", "aria-label", "data-test"], Lr = ["disabled", "data-test"], Fr = {
  key: 1,
  class: "ss-note danger"
}, Pr = /* @__PURE__ */ e.defineComponent({
  __name: "SegmentSpeakerPicker",
  props: {
    detail: {},
    segmentId: {}
  },
  emits: ["done"],
  setup(l, { emit: s }) {
    const n = l, i = s, m = e.computed(() => n.detail.meeting), a = e.computed(() => m.value.segments.find((p) => p.id === n.segmentId)?.speakerLabel || ""), c = e.ref(`label:${a.value}`), o = e.ref(""), d = e.ref(!1), r = e.ref(""), N = e.ref({ depts: [], people: [] }), f = e.computed(() => {
      const p = m.value.speakers.map((g) => ({
        value: `label:${g.label}`,
        label: g.kind === "external" ? t.t("{name}（外部人员）", { name: g.externalName || g.label }) : g.kind === "ignored" ? t.t("无效 / 杂音") : g.personId ? t.t("{p0}（{p1}）", { p0: ut(n.detail, g.label), p1: g.label }) : g.label,
        sub: g.personId && n.detail.names[g.personId]?.deptName || ""
      }));
      return p.push({ value: "external:", label: t.t("新的外部人员（客户 / 嘉宾）…"), sub: t.t("填称呼") }), m.value.speakers.some((g) => g.kind === "ignored") || p.push({ value: "ignored:", label: t.t("无效 / 杂音"), sub: t.t("不进纪要正文、不用确认") }), p;
    }), y = e.computed(() => m.value.speakers.filter((p) => !p.kind).map((p) => p.personId).filter(Boolean)), b = e.computed({
      get: () => c.value.startsWith("person:") ? c.value.slice(7) : c.value,
      set: (p) => {
        c.value = p ? /^(label|external|ignored):/.test(p) ? p : `person:${p}` : "";
      }
    }), B = e.computed(() => !c.value || c.value === `label:${a.value}` ? !1 : c.value === "external:" ? !!o.value.trim() : !0);
    async function u() {
      if (!B.value || d.value) return;
      const p = c.value.indexOf(":"), [g, j] = [c.value.slice(0, p), c.value.slice(p + 1)], z = g === "label" ? { label: j } : g === "external" ? { external: o.value.trim() } : g === "ignored" ? { ignored: !0 } : { personId: j }, w = g === "person" ? j : g === "label" ? m.value.speakers.find((R) => R.label === j && !R.kind)?.personId : void 0;
      let C;
      const M = Ht(m.value, w, ke.value?.me?.person?.id);
      if (M && w) {
        const R = n.detail.names[w]?.name || N.value.people.find(($) => $.id === w)?.name || w, h = await Kt(R, M, "speaker", m.value.status === "pending_review");
        if (h === null) return;
        C = h;
      }
      d.value = !0, r.value = "";
      try {
        await ne("meeting.segment.speaker", { id: m.value.id, segmentId: n.segmentId, ...z, ...C === void 0 ? {} : { reconfirm: C } }), i("done", !0);
      } catch (R) {
        r.value = se.errorMessage(R);
      } finally {
        d.value = !1;
      }
    }
    return e.onMounted(async () => {
      try {
        N.value = await Qe();
      } catch (p) {
        r.value = se.errorMessage(p);
      }
    }), (p, g) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-ssp",
      "data-test": `mm-seg-speaker-${l.segmentId}`
    }, [
      e.createVNode(vt, {
        modelValue: b.value,
        "onUpdate:modelValue": g[0] || (g[0] = (j) => b.value = j),
        class: "mm-ssp__select",
        people: N.value,
        extras: f.value,
        "extras-label": p.$t("本场发言人 / 非员工"),
        exclude: y.value,
        "aria-label": p.$t("这段的发言人"),
        "data-test": `mm-seg-speaker-pick-${l.segmentId}`
      }, null, 8, ["modelValue", "people", "extras", "extras-label", "exclude", "aria-label", "data-test"]),
      c.value === "external:" ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
        key: 0,
        "onUpdate:modelValue": g[1] || (g[1] = (j) => o.value = j),
        type: "text",
        class: "mm-ssp__ext",
        maxlength: "40",
        placeholder: p.$t("称呼，例如「客户 王总」"),
        "aria-label": p.$t("外部人员的称呼"),
        "data-test": `mm-seg-speaker-ext-${l.segmentId}`,
        onKeydown: e.withKeys(u, ["enter"])
      }, null, 40, jr)), [
        [e.vModelText, o.value]
      ]) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("button", {
        type: "button",
        class: "ss-btn sm primary",
        disabled: d.value || !B.value,
        "data-test": `mm-seg-speaker-save-${l.segmentId}`,
        onClick: u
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
          e.toDisplayString(p.$t("改给这个人")),
          1
          /* TEXT */
        )
      ], 8, Lr),
      e.createElementVNode(
        "button",
        {
          type: "button",
          class: "ss-link",
          onClick: g[2] || (g[2] = (j) => i("done", !1))
        },
        e.toDisplayString(p.$t("取消")),
        1
        /* TEXT */
      ),
      r.value ? (e.openBlock(), e.createElementBlock("p", Fr, [
        g[3] || (g[3] = e.createElementVNode(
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
      ])) : e.createCommentVNode("v-if", !0)
    ], 8, zr));
  }
}), sl = /* @__PURE__ */ pe(Pr, [["__scopeId", "data-v-5d7b2c4b"]]);
function Ze(l) {
  return !!l.objection && l.objection.stage !== "resolved";
}
function wt(l) {
  if (Ze(l)) {
    const s = l.objection.stage;
    if (s === "review") return t.t("待复核");
    if (s === "dept_reply") return t.t("待部门回应");
    if (s === "arbitration") return t.t("待裁决");
  }
  return st[l.status] ?? l.status;
}
function Or(l) {
  return Ze(l) ? yl(l.objection) : st[l.status] ?? l.status;
}
function El(l) {
  if (Ze(l)) return "bad";
  switch (l.status) {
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
function Ur(l) {
  const s = (n) => /^\d{4}-\d{2}-\d{2}$/.test(String(n.due || "")) ? String(n.due) : "";
  return [...l].sort((n, i) => {
    const m = s(n), a = s(i);
    return !m || !a ? +!m - +!a || (i.createdAt || 0) - (n.createdAt || 0) : a.localeCompare(m) || (i.createdAt || 0) - (n.createdAt || 0) || String(n.title).localeCompare(String(i.title));
  });
}
const rl = (l) => String(l || "").toLowerCase().replace(/\s+/g, "");
function bl(l, s) {
  const n = rl(l), i = rl(s);
  if (!i || n.includes(i)) return !0;
  const m = String(s).toLowerCase().split(/\s+/).filter(Boolean);
  if (m.length > 1 && m.every((c) => n.includes(c))) return !0;
  let a = 0;
  for (const c of n) if (c === i[a] && ++a === i.length) return !0;
  return !1;
}
function hl(l) {
  return l.ownerIds?.length ? l.ownerIds : l.ownerId ? [l.ownerId] : [];
}
function Rr(l, s = Date.now()) {
  const n = new Date(s), i = (m) => wl(new Date(n.getFullYear(), n.getMonth(), n.getDate() + m).getTime());
  return l >= 0 ? { dueFrom: i(-(l - 1)), dueTo: i(0) } : { dueFrom: i(0), dueTo: i(-l - 1) };
}
function _l(l) {
  return Ze(l) ? `objection_${l.objection.stage}` : l.status;
}
const il = ["to_accept", "objection_review", "objection_dept_reply", "objection_arbitration", "not_started", "in_progress", "done", "cancelled"];
function St(l, s, n = []) {
  const i = (m) => !n.includes(m);
  return l.filter((m) => {
    if (i("project") && s.projectId && m.projectId !== s.projectId || i("meeting") && s.meetingId && m.meetingId !== s.meetingId || i("name") && s.name.trim() && !bl(m.title, s.name) || i("assignee") && s.assigneeId && m.assigneeId !== s.assigneeId || i("owner") && s.ownerId && !hl(m).includes(s.ownerId) || i("status") && s.status && _l(m) !== s.status) return !1;
    if (i("due") && (s.dueFrom || s.dueTo)) {
      if (!m.due) return !1;
      const a = String(m.due).slice(0, 10);
      if (s.dueFrom && a < s.dueFrom || s.dueTo && a > s.dueTo) return !1;
    }
    return !0;
  });
}
function gt(l, s) {
  const n = /* @__PURE__ */ new Map();
  for (const i of l)
    for (const m of s(i)) {
      if (!m.id) continue;
      const a = n.get(m.id) ?? { id: m.id, label: m.label || m.id, count: 0 };
      a.count += 1, n.set(m.id, a);
    }
  return [...n.values()];
}
function qr(l, s) {
  const n = St(l, { ...s, meetingId: "" }, ["name", "assignee", "owner", "due", "status"]), i = St(l, s, ["name", "assignee", "owner", "due", "status"]), m = (a) => {
    const c = il.indexOf(a);
    return c < 0 ? il.length : c;
  };
  return {
    statuses: gt(i, (a) => [{ id: _l(a), label: wt(a) }]).sort((a, c) => m(a.id) - m(c.id)),
    meetings: gt(n, (a) => [{ id: a.meetingId, label: a.meetingTitle }]),
    assignees: gt(i, (a) => [{ id: a.assigneeId, label: a.deptName ? `${a.assigneeName} · ${a.deptName}` : a.assigneeName }]),
    owners: gt(i, (a) => {
      if (a.owners?.length) return a.owners.map((o) => ({ id: o.id, label: o.name }));
      const c = hl(a);
      return c.map((o) => ({ id: o, label: c.length === 1 ? a.ownerName : o }));
    })
  };
}
function Ke(l) {
  const s = Number(l);
  return Number.isFinite(s) ? Math.max(0, Math.min(100, Math.round(s))) : 0;
}
function Bl(l, s) {
  return s > 0 ? Ke(l / s * 100) : 0;
}
const ze = (l) => String(l).padStart(2, "0");
function We(l, s = !1) {
  if (!l) return "—";
  const n = new Date(l), i = `${n.getFullYear()}-${ze(n.getMonth() + 1)}-${ze(n.getDate())} ${ze(n.getHours())}:${ze(n.getMinutes())}`;
  return s ? `${i}:${ze(n.getSeconds())}` : i;
}
function nt(l) {
  if (!l) return "";
  const s = new Date(l);
  return `${ze(s.getMonth() + 1)}-${ze(s.getDate())} ${ze(s.getHours())}:${ze(s.getMinutes())}`;
}
function Ye(l) {
  if (!l) return "";
  const s = new Date(l);
  return `${ze(s.getMonth() + 1)}-${ze(s.getDate())}`;
}
function wl(l = Date.now()) {
  const s = new Date(l);
  return `${s.getFullYear()}-${ze(s.getMonth() + 1)}-${ze(s.getDate())}`;
}
function Ot(l, s, n = "") {
  if (!s) return n;
  const i = l?.[s];
  return i ? typeof i == "string" ? i : i.name || n || s : n || s;
}
const Hr = /* @__PURE__ */ new Set([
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
function Kr(l) {
  switch (l.action) {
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
      return l.action;
  }
}
function Wr(l) {
  return (l ?? []).filter((s) => Hr.has(s.action)).sort((s, n) => n.at - s.at);
}
function Gr(l) {
  switch (l) {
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
function Yr(l, s) {
  const n = {}, i = l.title.trim(), m = l.standard.trim(), a = l.due.trim();
  return i && i !== s.title && (n.title = i), m && m !== s.standard && (n.standard = m), a && a !== s.due && (n.due = a), Object.keys(n).length ? n : void 0;
}
function Jr(l) {
  return { title: l.title, standard: l.standard, due: l.objection?.suggestedDue || l.due };
}
function Qr(l, s) {
  return s?.review || s?.reply || s?.escalate || s?.arbitrate || Ze(l) ? "objection" : "detail";
}
function Xr(l, s, n, i = {}) {
  return s ? i.arbitrate ? t.t("项目负责人") : i.review ? t.t("任务负责人") : i.accept || i.object || i.progress || i.complete || i.change || i.reply || i.escalate || l.assigneeId === s ? t.t("部门负责人") : (l.ownerIds?.length ? l.ownerIds : [l.ownerId]).includes(s) ? t.t("任务负责人") : n && n === s ? t.t("项目负责人") : t.t("项目成员") : "";
}
function Zr(l, s) {
  return !l || !s ? "" : l.ownerId === s ? t.t("项目负责人") : l.memberIds.includes(s) ? t.t("项目成员") : "";
}
const Sl = ["active", "closing", "archived"];
function xr(l) {
  const s = Sl.indexOf(l);
  return s < 0 ? 0 : s;
}
function ei(l) {
  return l === "active" ? "brand" : l === "closing" ? "warn" : "muted";
}
function yt(l, s = [], n = {}) {
  if (l.kind === "objection") {
    const a = s.find((c) => c.id === l.id)?.objection?.stage === "arbitration" && n.canArbitrate ? t.t("去裁决") : t.t("去处理");
    return { chip: t.t("异议"), tone: "warn", action: a, link: { kind: "task", id: l.id } };
  }
  if (l.kind === "meeting") return { chip: t.t("会议"), tone: "brand", action: t.t("查看"), link: { kind: "meeting", id: l.id } };
  const i = s.find((m) => m.id === l.id)?.overdue;
  return { chip: i ? t.t("逾期") : t.t("未完成"), tone: i ? "bad" : "", action: t.t("查看"), link: { kind: "task", id: l.id } };
}
function ti(l) {
  const s = l ?? [], n = new Set(s.filter((i) => i.kind === "objection").map((i) => i.id));
  return s.filter((i) => !(i.kind === "task" && n.has(i.id)));
}
function li(l) {
  return l ? l.kind === "project" ? { projectId: l.id, tab: "gantt" } : l.kind === "project_summary" ? { projectId: l.id, tab: "summary" } : l.kind === "report" ? l.anchor ? { projectId: l.id, reportId: l.anchor, tab: "reports" } : { projectId: l.id, reportId: l.id, tab: "reports" } : null : null;
}
function Dl(l, s, n) {
  const i = Math.max(1, Math.ceil(l.length / n)), m = Math.min(Math.max(1, s), i);
  return { rows: l.slice((m - 1) * n, m * n), page: m, pages: i };
}
function Dt(l) {
  if (typeof l == "string") return l;
  if (l && typeof l == "object") {
    const s = l;
    for (const n of ["url", "link", "href"]) if (typeof s[n] == "string") return s[n];
  }
  return "";
}
function Wt(l, s, n) {
  const i = n.trim().toLowerCase();
  return i ? [l.name, l.title, s].some((m) => String(m || "").toLowerCase().includes(i)) : !0;
}
function Cl(l, s) {
  if (!s.length) return "none";
  const n = s.filter((i) => l.has(i)).length;
  return n === 0 ? "none" : n === s.length ? "all" : "some";
}
function ni(l, s) {
  const n = new Set(l);
  if (Cl(l, s) === "all") for (const i of s) n.delete(i);
  else for (const i of s) n.add(i);
  return n;
}
function cl(l, s, n = {}) {
  const i = l.filter((a) => !a.left);
  if (s.size) {
    const a = i.filter((c) => s.has(c.person.id));
    return { mode: "picked", rows: a, collected: a.filter((c) => c.status === "collected").length };
  }
  const m = i.filter((a) => a.status === "missing");
  return !m.length && n.fallbackAll ? { mode: "all", rows: i, collected: i.length } : { mode: "missing", rows: m, collected: 0 };
}
function ai(l, s) {
  const n = [];
  for (const i of l) {
    const m = s(i.speakerLabel), a = n.find((c) => c.name === m);
    a ? a.count += 1 : n.push({ name: m, count: 1 });
  }
  return n;
}
function oi(l, s, n) {
  return n ? l.filter((i) => s(i.speakerLabel) === n) : l;
}
function si(l) {
  return l.reduce((s, n) => s + Math.max(0, n.end - n.start), 0);
}
async function Ct(l) {
  const s = window.electronAPI;
  try {
    if (s?.writeClipboardText) {
      const n = await s.writeClipboardText(l);
      if (!n || n.ok !== !1) return !0;
    }
  } catch {
  }
  try {
    return await navigator.clipboard.writeText(l), !0;
  } catch {
    return !1;
  }
}
function ri(l) {
  if (!l) return "";
  const s = window.electronAPI?.getPathForFile;
  try {
    return (s ? s(l) : l.path) || "";
  } catch {
    return "";
  }
}
function ii(l, s) {
  const n = $e.useNotificationStore(), i = t.t("这场会议是文字记录导入的，没有录音可以导出"), m = e.ref(!1), a = e.ref(/* @__PURE__ */ new Set()), c = e.ref(""), o = e.ref(!1), d = e.ref(""), r = e.ref(""), N = e.ref(null), f = e.computed(() => [...l().meeting.segments].sort((R, h) => R.start - h.start)), y = (R) => ut(l(), R), b = e.computed(() => ai(f.value, y)), B = e.computed(() => f.value.filter((R) => a.value.has(R.id))), u = e.computed(() => si(B.value));
  e.watch(() => l().meeting.segments.map((R) => R.id).join(","), () => {
    const R = new Set(l().meeting.segments.map(($) => $.id)), h = new Set([...a.value].filter(($) => R.has($)));
    h.size !== a.value.size && (a.value = h);
  }), e.watch(() => l().meeting.id, () => {
    a.value = /* @__PURE__ */ new Set(), c.value = "", m.value = !1, N.value = null, r.value = "";
  });
  function p() {
    m.value = !m.value, m.value || (c.value = "");
  }
  function g(R) {
    const h = new Set(a.value);
    h.has(R) ? h.delete(R) : h.add(R), a.value = h;
  }
  function j(R) {
    const h = new Set(a.value);
    for (const $ of R) h.add($);
    a.value = h;
  }
  function z() {
    a.value = /* @__PURE__ */ new Set();
  }
  async function w(R, h) {
    if (!(!s() || d.value || !R.length)) {
      d.value = h, r.value = "";
      try {
        const $ = await ne("meeting.exportClips", { id: l().meeting.id, segmentIds: R, withText: o.value });
        if (!$) return;
        N.value = $, n.success(t.t("已导出：{name}", { name: $.name }));
      } catch ($) {
        r.value = se.errorMessage($), n.error(r.value);
      } finally {
        d.value = "";
      }
    }
  }
  return {
    noAudioText: i,
    picking: m,
    picked: a,
    speakerFilter: c,
    withText: o,
    busy: d,
    error: r,
    result: N,
    transcript: f,
    nameOf: y,
    speakers: b,
    selectedList: B,
    selectedSec: u,
    togglePicking: p,
    togglePick: g,
    selectAll: j,
    clearSelection: z,
    exportOne: (R) => w([R], R),
    exportSelected: () => w(B.value.map((R) => R.id), "many")
  };
}
const ci = ["data-view"], di = { class: "mm-min__bar" }, mi = {
  key: 0,
  class: "mm-seg-switch",
  role: "tablist"
}, ui = ["aria-selected"], pi = ["aria-selected"], vi = { class: "ss-muted" }, ki = ["title"], gi = ["disabled"], yi = ["disabled", "title"], fi = ["disabled"], $i = {
  key: 0,
  class: "mm-min__note",
  "data-test": "mm-clip-no-audio"
}, Ni = {
  key: 1,
  class: "mm-min__clipbar",
  "data-test": "mm-clip-bar"
}, Vi = ["aria-label"], Ei = { value: "" }, bi = ["value"], hi = ["disabled"], _i = {
  class: "mm-min__count",
  "data-test": "mm-clip-count"
}, Bi = ["disabled"], wi = {
  key: 0,
  class: "mm-min__why",
  "data-test": "mm-clip-note"
}, Si = {
  key: 3,
  class: "ss-note danger",
  "data-test": "mm-clip-error"
}, Di = {
  key: 1,
  class: "mm-min__empty"
}, Ci = ["data-test"], Ti = ["aria-expanded", "onClick"], Ii = {
  key: 0,
  class: "mm-topic__body"
}, Mi = { class: "mm-seg__body" }, Ai = { class: "mm-seg__who" }, zi = { class: "mm-seg__name" }, ji = {
  key: 0,
  class: "mm-mini"
}, Li = ["title", "data-test", "onClick"], Fi = { key: 2 }, Pi = {
  key: 3,
  class: "mm-mini brand"
}, Oi = ["title"], Ui = ["title"], Ri = ["title", "data-test"], qi = ["data-test"], Hi = { class: "ss-actions" }, Ki = ["disabled", "data-test", "onClick"], Wi = {
  key: 2,
  class: "mm-seg__text"
}, Gi = {
  key: 3,
  class: "mm-seg__return"
}, Yi = ["placeholder", "data-test"], Ji = ["disabled", "data-test", "onClick"], Qi = {
  key: 0,
  class: "mm-seg__ops"
}, Xi = ["data-test", "onClick"], Zi = ["data-test", "onClick"], xi = ["data-test", "onClick"], ec = ["data-test", "onClick"], tc = ["data-test", "onClick"], lc = {
  class: "mm-min__empty",
  "data-test": "mm-speeches-empty"
}, nc = {
  key: 4,
  class: "mm-timeline"
}, ac = ["data-test"], oc = ["aria-expanded", "data-test", "onClick"], sc = ["data-test"], rc = ["data-test"], ic = { class: "mm-ctx__body" }, cc = { class: "mm-seg__who" }, dc = { class: "mm-seg__name" }, mc = ["title", "data-test", "onClick"], uc = { key: 1 }, pc = { class: "mm-ctx__text" }, vc = ["checked", "aria-label", "data-test", "onChange"], kc = { class: "mm-seg__body" }, gc = { class: "mm-seg__who" }, yc = { class: "mm-seg__name" }, fc = {
  key: 0,
  class: "mm-mini"
}, $c = ["title", "data-test", "onClick"], Nc = { key: 2 }, Vc = {
  key: 3,
  class: "mm-mini brand"
}, Ec = ["title"], bc = ["title"], hc = ["title", "data-test"], _c = ["disabled", "title", "data-test", "onClick"], Bc = ["data-test"], wc = { class: "ss-actions" }, Sc = ["disabled", "data-test", "onClick"], Dc = {
  key: 2,
  class: "mm-seg__text"
}, Cc = ["data-test"], Tc = {
  key: 4,
  class: "mm-seg__return"
}, Ic = ["placeholder", "data-test"], Mc = ["disabled", "data-test", "onClick"], Ac = {
  key: 1,
  class: "mm-seg__ops"
}, zc = ["data-test", "onClick"], jc = ["data-test", "onClick"], Lc = ["data-test", "onClick"], Fc = ["data-test", "onClick"], Pc = ["data-test", "onClick"], Oc = {
  key: 5,
  class: "ss-note danger"
}, Uc = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesPanel",
  props: {
    detail: {},
    anchor: { default: "" },
    anchorSeq: { default: 0 },
    view: { default: "topics" }
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, i = s, m = $e.useNotificationStore(), a = Me.useDialog(), c = e.ref("all"), o = e.ref(/* @__PURE__ */ new Set()), d = e.ref(/* @__PURE__ */ new Set()), r = e.ref(""), N = e.ref(""), f = e.ref(""), y = e.ref(""), b = e.ref(""), B = e.ref(!1), u = e.ref(!1), p = e.ref(""), g = e.computed(() => n.detail.meeting), j = e.computed(() => ke.value?.me?.person?.id), z = e.computed(() => new Map(g.value.segments.map((O) => [O.id, O]))), w = e.computed(() => un(n.detail)), C = e.computed(() => [...g.value.segments].sort((O, te) => O.start - te.start)), M = e.computed(() => g.value.confirmations.find((O) => O.personId === j.value)), R = e.computed(() => g.value.segments.filter((O) => pt(n.detail, O.speakerLabel, j.value)).length), h = e.computed(() => mn(n.detail, j.value, 2)), $ = e.computed(() => {
      const O = w.value.map((te, Z) => ({ ...te, origIndex: Z }));
      return c.value !== "mine" ? O : O.map((te) => {
        const Z = te.segmentIds.filter((le) => L(le));
        return { ...te, segmentIds: Z, speakers: Z.length ? [D(Z[0])] : [] };
      }).filter((te) => te.segmentIds.length > 0);
    }), V = e.computed(() => c.value === "mine" ? C.value.filter((O) => L(O.id)) : C.value), E = e.computed(() => ce.picking && ce.speakerFilter && c.value === "all" ? oi(V.value, (O) => ut(n.detail, O), ce.speakerFilter) : V.value), A = e.computed(() => g.value.segments.filter((O) => O.originalText !== void 0 && O.originalText !== O.text).length), K = e.ref(!1), J = e.computed(() => g.value.status === "pending_review" && n.detail.my.isHost && n.detail.projectStatus === "active"), W = e.computed(() => n.detail.my.isHost && n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(g.value.status)), I = ["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"], _ = e.computed(() => I.includes(g.value.status)), Q = e.computed(() => _.value && n.detail.my.isHost && n.detail.projectStatus === "active"), oe = e.computed(() => g.value.files.some((O) => (O.kind === "audio" || O.kind === "video") && !!O.path)), ce = e.reactive(ii(() => n.detail, () => oe.value)), U = e.computed(() => {
      if (c.value === "mine")
        return g.value.status === "pending_confirm" ? t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情，点「修改」编辑", { n: R.value }) : t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情", { n: R.value });
      const O = (g.value.topics || []).length, te = n.view === "speeches" ? t.t("按时间顺序 · 共 {n} 段", { n: g.value.segments.length }) : O ? t.t("AI 整理 · {n} 个议题", { n: O }) : t.t("AI 整理");
      return J.value ? `${te} · ${t.t("悬停段落可修改、退回或改发言人")}` : g.value.status === "pending_confirm" && n.detail.my.isHost ? `${te} · ${t.t("悬停段落可补全文字或改发言人")}` : g.value.status === "pending_confirm" && M.value ? `${te} · ${t.t("悬停本人发言可补全、修改，或标「这段不是我」")}` : W.value ? `${te} · ${t.t("发言人认错了：悬停段落可改发言人")}` : Q.value ? `${te} · ${t.t("纪要已定稿；发现错字可悬停段落修改")}` : _.value ? `${te} · ${t.t("纪要已定稿")}` : te;
    });
    function F(O) {
      return z.value.get(O)?.speakerLabel || "";
    }
    function D(O) {
      return ut(n.detail, F(O));
    }
    function ae(O) {
      return cn(n.detail, F(O));
    }
    const k = e.computed(() => n.detail.projectStatus === "active");
    function x(O) {
      return k.value && g.value.status === "pending_confirm" && !!M.value && L(O);
    }
    function H(O) {
      const te = z.value.get(O)?.disputed;
      return !!te && te.by === j.value;
    }
    function de(O) {
      return W.value && !!z.value.get(O)?.disputed;
    }
    function X(O) {
      return me(O) || ye(O) || W.value || x(O) || de(O);
    }
    function L(O) {
      return pt(n.detail, F(O), j.value);
    }
    function T(O) {
      return h.value.get(O) || [];
    }
    function Y(O) {
      return d.value.has(O);
    }
    function re(O) {
      const te = new Set(d.value);
      te.has(O) ? te.delete(O) : te.add(O), d.value = te;
    }
    function me(O) {
      return J.value || Q.value ? !0 : n.detail.projectStatus !== "active" ? !1 : g.value.status === "pending_assign" ? n.detail.my.isHost : g.value.status !== "pending_confirm" ? !1 : n.detail.my.isHost || L(O);
    }
    function ye(O) {
      if (!J.value) return !1;
      const te = Je(g.value, F(O));
      return !!te && g.value.confirmations.some((Z) => Z.personId === te);
    }
    function he(O) {
      return {
        class: ["mm-seg", {
          own: L(O),
          hoverable: X(O),
          hl: n.anchor === O,
          picking: n.view === "speeches" && ce.picking,
          picked: n.view === "speeches" && ce.picked.has(O),
          editing: r.value === O || f.value === O || b.value === O,
          ignored: rn(g.value, F(O)),
          disputed: !!z.value.get(O)?.disputed
        }],
        "data-seg": O,
        "data-test": `mm-seg-${O}`
      };
    }
    function Ve(O) {
      return o.value.has(O);
    }
    function Se(O) {
      const te = new Set(o.value);
      te.has(O) ? te.delete(O) : te.add(O), o.value = te;
    }
    const ge = e.ref(""), Te = e.ref(""), Ie = /* @__PURE__ */ new Map();
    let Be = null, we = 0, q = !1;
    function v() {
      we++, Be?.pause(), ge.value = "", Te.value = "";
    }
    function S(O) {
      return Te.value === O ? "ri-loader-4-line spin" : ge.value === O ? "ri-pause-fill" : "ri-play-fill";
    }
    async function G(O) {
      if (ge.value === O && Be) {
        v();
        return;
      }
      v();
      const te = we;
      Te.value = O, p.value = "";
      try {
        const Z = z.value.get(O), le = `${g.value.id}:${O}:${Z ? `${Z.start}:${Z.end}` : ""}`;
        let Ne = Ie.get(le);
        if (!Ne) {
          const xe = await ne("meeting.segment.audio", { id: g.value.id, segmentId: O });
          if (q || te !== we) return;
          if (Ne = xe?.dataUrl || "", !Ne) throw new Error(t.t("这段没有可播放的原声"));
          Ie.size >= 30 && Ie.delete(Ie.keys().next().value), Ie.set(le, Ne);
        }
        if (q || te !== we) return;
        if (Be || (Be = new Audio(), Be.onended = () => {
          ge.value = "";
        }), Be.src = Ne, await Be.play(), q || te !== we) {
          Be.pause();
          return;
        }
        ge.value = O;
      } catch (Z) {
        !q && te === we && (p.value = se.errorMessage(Z));
      } finally {
        !q && te === we && (Te.value = "");
      }
    }
    e.onBeforeUnmount(() => {
      q = !0, v(), Be = null;
    }), e.watch(
      [() => g.value.id, () => g.value.status, () => j.value || "", () => n.detail.my.isHost, () => M.value?.status || "", () => R.value > 0],
      ([O, te, Z], le) => {
        c.value = n.view === "speeches" && dn(n.detail, j.value) ? "mine" : "all", !le || le[0] !== O || le[2] !== Z ? (d.value = /* @__PURE__ */ new Set(), r.value = "", f.value = "", b.value = "", le && le[0] !== O && v()) : le[1] !== te && (r.value = "", f.value = "", b.value = "");
      },
      { immediate: !0 }
    ), e.watch([() => $.value.map((O) => O.id).join("|"), c], () => {
      if (c.value === "mine") {
        o.value = new Set($.value.map((Z) => Z.id));
        return;
      }
      const O = $.value[0]?.id, te = new Set([...o.value].filter((Z) => $.value.some((le) => le.id === Z)));
      !te.size && O && te.add(O), o.value = te;
    }, { immediate: !0 }), e.watch([() => n.anchor, () => n.anchorSeq], async () => {
      const O = n.anchor;
      if (!O || !z.value.has(O)) return;
      c.value === "mine" && !L(O) && (c.value = "all");
      const te = $.value.find((Ne) => Ne.segmentIds.includes(O));
      te && !o.value.has(te.id) && (o.value = /* @__PURE__ */ new Set([...o.value, te.id])), await e.nextTick();
      const Z = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(O) : O.replace(/["\\]/g, "\\$&");
      document.querySelector(`[data-seg="${Z}"]`)?.scrollIntoView?.({ block: "center", behavior: "smooth" });
    }, { immediate: !0 });
    async function ue() {
      if (!u.value) {
        u.value = !0, p.value = "";
        try {
          const O = await ne("meeting.exportAudio", { id: g.value.id });
          O && m.success(t.t("已导出：{name}", { name: O.name }));
        } catch (O) {
          p.value = se.errorMessage(O), m.error(se.errorMessage(O));
        } finally {
          u.value = !1;
        }
      }
    }
    function De(O) {
      r.value = "", f.value = "", b.value = O;
    }
    function P(O) {
      b.value = "", O && i("changed");
    }
    function ee(O) {
      b.value = "", f.value = "", r.value = O, N.value = z.value.get(O)?.text || "";
    }
    function ie(O) {
      r.value = "", b.value = "", f.value = O, y.value = "";
    }
    async function ve(O) {
      const te = N.value.trim();
      if (!te || B.value) return;
      let Z;
      const le = Je(g.value, F(O)), Ne = te !== (z.value.get(O)?.text || "") && n.detail.my.isHost ? Ht(g.value, le, j.value) : null;
      if (Ne && le) {
        const xe = await Kt(n.detail.names[le]?.name || le, Ne, "text", g.value.status === "pending_review");
        if (xe === null) return;
        Z = xe;
      }
      B.value = !0, p.value = "";
      try {
        await ne("meeting.segment.edit", { id: g.value.id, segmentId: O, text: te, ...Z === void 0 ? {} : { reconfirm: Z } }), r.value = "", i("changed");
      } catch (xe) {
        p.value = se.errorMessage(xe);
      } finally {
        B.value = !1;
      }
    }
    async function Ee(O) {
      if (B.value) return;
      const te = H(O);
      let Z = "";
      if (!te) {
        const le = await a.prompt({
          title: t.t("这段不是我说的"),
          message: t.t("这段不是你说的？会退回给主持人改发言人，处理前不算进你的确认。可以写一句说明（可不填）："),
          confirmLabel: t.t("退回主持人")
        });
        if (le === null) return;
        Z = le.trim();
      }
      B.value = !0, p.value = "";
      try {
        await ne("meeting.segment.dispute", { id: g.value.id, segmentId: O, ...te ? { withdraw: !0 } : { note: Z } }), m.success(te ? t.t("已撤回") : t.t("已退回主持人处理")), i("changed");
      } catch (le) {
        p.value = se.errorMessage(le);
      } finally {
        B.value = !1;
      }
    }
    async function qe(O) {
      if (B.value) return;
      const te = Je(g.value, F(O)), Z = te && n.detail.names[te]?.name || "";
      if (await He(t.t("核实过了，这段就是 {name} 说的？{name} 需要重新确认本人发言。", { name: Z }))) {
        B.value = !0, p.value = "";
        try {
          await ne("meeting.segment.dispute.keep", { id: g.value.id, segmentId: O }), i("changed");
        } catch (le) {
          p.value = se.errorMessage(le);
        } finally {
          B.value = !1;
        }
      }
    }
    async function kt(O) {
      const te = Je(g.value, F(O));
      if (!te || B.value) return;
      const Z = n.detail.names[te]?.name || "";
      if (await He(t.t("把这段退回给 {name} 重新确认？只有 {name} 需要重新确认。", { name: Z }))) {
        B.value = !0, p.value = "";
        try {
          await ne("meeting.review.return", { id: g.value.id, personId: te, note: y.value.trim() }), f.value = "", i("changed");
        } catch (le) {
          p.value = se.errorMessage(le);
        } finally {
          B.value = !1;
        }
      }
    }
    return (O, te) => (e.openBlock(), e.createElementBlock("section", {
      class: e.normalizeClass(["mm-min", `is-${l.view}`]),
      "data-test": "mm-minutes",
      "data-view": l.view
    }, [
      e.createElementVNode("div", di, [
        l.view === "speeches" && R.value > 0 ? (e.openBlock(), e.createElementBlock("div", mi, [
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: c.value === "mine" }),
            "aria-selected": c.value === "mine",
            "data-test": "mm-minutes-mine",
            onClick: te[0] || (te[0] = (Z) => c.value = "mine")
          }, e.toDisplayString(O.$t("我的发言 {n}", { n: R.value })), 11, ui),
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: c.value === "all" }),
            "aria-selected": c.value === "all",
            "data-test": "mm-minutes-all",
            onClick: te[1] || (te[1] = (Z) => c.value = "all")
          }, e.toDisplayString(O.$t("全部发言")), 11, pi)
        ])) : e.createCommentVNode("v-if", !0),
        e.createElementVNode(
          "span",
          vi,
          e.toDisplayString(U.value),
          1
          /* TEXT */
        ),
        te[18] || (te[18] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createCommentVNode(" 发言确认：对照转写原文 + 按发言导出录音（原「转写原文」页签的功能） "),
        l.view === "speeches" && g.value.segments.length ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            A.value ? (e.openBlock(), e.createElementBlock("label", {
              key: 0,
              class: "mm-min__check",
              title: O.$t("改过的段下面显示转写时的原文")
            }, [
              e.withDirectives(e.createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": te[2] || (te[2] = (Z) => K.value = Z),
                  type: "checkbox",
                  "data-test": "mm-show-original"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [e.vModelCheckbox, K.value]
              ]),
              e.createTextVNode(
                e.toDisplayString(O.$t("对照转写原文（{n} 段改过）", { n: A.value })),
                1
                /* TEXT */
              )
            ], 8, ki)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "label",
              {
                class: e.normalizeClass(["mm-min__check", { off: !oe.value }])
              },
              [
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": te[3] || (te[3] = (Z) => ce.withText = Z),
                  type: "checkbox",
                  disabled: !oe.value,
                  "data-test": "mm-clip-with-text"
                }, null, 8, gi), [
                  [e.vModelCheckbox, ce.withText]
                ]),
                e.createTextVNode(
                  e.toDisplayString(O.$t("同时导出文字")),
                  1
                  /* TEXT */
                )
              ],
              2
              /* CLASS */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: e.normalizeClass(["ss-btn sm", { on: ce.picking }]),
              disabled: !oe.value,
              title: oe.value ? "" : ce.noAudioText,
              "data-test": "mm-clip-select-toggle",
              onClick: te[4] || (te[4] = (Z) => ce.togglePicking())
            }, [
              te[17] || (te[17] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-multiple-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(ce.picking ? O.$t("退出选择") : O.$t("选择发言导出")),
                1
                /* TEXT */
              )
            ], 10, yi),
            oe.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn sm",
              disabled: u.value,
              "data-test": "mm-minutes-export-audio",
              onClick: ue
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(u.value ? "ri-loader-4-line spin" : "ri-download-2-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(O.$t("导出录音")),
                1
                /* TEXT */
              )
            ], 8, fi)) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0)
      ]),
      l.view === "speeches" && g.value.segments.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          oe.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", $i, [
            te[19] || (te[19] = e.createElementVNode(
              "i",
              { class: "ri-information-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(ce.noAudioText),
              1
              /* TEXT */
            )
          ])),
          ce.picking ? (e.openBlock(), e.createElementBlock("div", Ni, [
            c.value === "all" ? e.withDirectives((e.openBlock(), e.createElementBlock("select", {
              key: 0,
              "onUpdate:modelValue": te[5] || (te[5] = (Z) => ce.speakerFilter = Z),
              class: "mm-min__sel",
              "aria-label": O.$t("按发言人筛选"),
              "data-test": "mm-clip-speaker"
            }, [
              e.createElementVNode(
                "option",
                Ei,
                e.toDisplayString(O.$t("全部发言人（{n} 段）", { n: ce.transcript.length })),
                1
                /* TEXT */
              ),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(ce.speakers, (Z) => (e.openBlock(), e.createElementBlock("option", {
                  key: Z.name,
                  value: Z.name
                }, e.toDisplayString(O.$t("{name}（{n} 段）", { name: Z.name, n: Z.count })), 9, bi))),
                128
                /* KEYED_FRAGMENT */
              ))
            ], 8, Vi)), [
              [e.vModelSelect, ce.speakerFilter]
            ]) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm",
              disabled: !E.value.length,
              "data-test": "mm-clip-all",
              onClick: te[6] || (te[6] = (Z) => ce.selectAll(E.value.map((le) => le.id)))
            }, e.toDisplayString(ce.speakerFilter && c.value === "all" ? O.$t("全选 {name} 的 {n} 段", { name: ce.speakerFilter, n: E.value.length }) : O.$t("全选 {n} 段", { n: E.value.length })), 9, hi),
            e.createElementVNode(
              "span",
              _i,
              e.toDisplayString(O.$t("已选 {n} 段 · 共 {t}", { n: ce.selectedList.length, t: e.unref(je)(ce.selectedSec) })),
              1
              /* TEXT */
            ),
            ce.selectedList.length ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 1,
                type: "button",
                class: "ss-link",
                "data-test": "mm-clip-clear",
                onClick: te[7] || (te[7] = (Z) => ce.clearSelection())
              },
              e.toDisplayString(O.$t("清空选择")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0),
            te[20] || (te[20] = e.createElementVNode(
              "span",
              { class: "mm-grow" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !ce.selectedList.length || !!ce.busy || !oe.value,
              "data-test": "mm-clip-export",
              onClick: te[8] || (te[8] = (Z) => ce.exportSelected())
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(ce.busy === "many" ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(O.$t("导出所选 {n} 段", { n: ce.selectedList.length })),
                1
                /* TEXT */
              )
            ], 8, Bi)
          ])) : e.createCommentVNode("v-if", !0),
          ce.result ? (e.openBlock(), e.createElementBlock(
            "p",
            {
              key: 2,
              class: e.normalizeClass(["ss-note", ce.result.note ? "warn" : "ok"]),
              "data-test": "mm-clip-result"
            },
            [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(ce.result.note ? "ri-alert-line" : "ri-checkbox-circle-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(O.$t("已导出 {name}（{n} 段，时长 {t}）", { name: ce.result.name, n: ce.result.segments, t: e.unref(je)(ce.result.durationSec) })),
                  1
                  /* TEXT */
                ),
                ce.result.textName ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(O.$t("，文字：{name}", { name: ce.result.textName })),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              ce.result.note ? (e.openBlock(), e.createElementBlock(
                "small",
                wi,
                e.toDisplayString(ce.result.note),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ],
            2
            /* CLASS */
          )) : e.createCommentVNode("v-if", !0),
          ce.error ? (e.openBlock(), e.createElementBlock("p", Si, [
            te[21] || (te[21] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(e.unref(be)(ce.error)),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      g.value.segments.length ? l.view === "topics" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 纪要内容：按议题（全部发言） "),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList($.value, (Z) => (e.openBlock(), e.createElementBlock("div", {
              key: Z.id,
              class: e.normalizeClass(["mm-topic", { open: Ve(Z.id) }]),
              "data-test": `mm-topic-${Z.id}`
            }, [
              e.createElementVNode("button", {
                type: "button",
                class: "mm-topic__head",
                "aria-expanded": Ve(Z.id),
                onClick: (le) => Se(Z.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(Ve(Z.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(Z.id === "__rest" ? Z.title : O.$t("议题{n} · {title}", { n: e.unref(tn)(Z.origIndex), title: Z.title })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("small", null, [
                  e.createTextVNode(
                    e.toDisplayString(O.$t("{n} 段", { n: Z.segmentIds.length })),
                    1
                    /* TEXT */
                  ),
                  !Ve(Z.id) && Z.speakers.length ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        " · " + e.toDisplayString(Z.speakers.join(e.unref(t.listSeparator)())),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ], 8, Ti),
              Ve(Z.id) ? (e.openBlock(), e.createElementBlock("div", Ii, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(Z.segmentIds, (le) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: le },
                    [
                      z.value.get(le) ? (e.openBlock(), e.createElementBlock(
                        "div",
                        e.mergeProps({
                          key: 0,
                          ref_for: !0
                        }, he(le)),
                        [
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(fe)(D(le)).color })
                            },
                            e.toDisplayString(e.unref(fe)(D(le)).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode("div", Mi, [
                            e.createElementVNode("div", Ai, [
                              e.createElementVNode(
                                "span",
                                zi,
                                e.toDisplayString(D(le)),
                                1
                                /* TEXT */
                              ),
                              ae(le) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                ji,
                                e.toDisplayString(ae(le)),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              oe.value ? (e.openBlock(), e.createElementBlock("button", {
                                key: 1,
                                type: "button",
                                class: e.normalizeClass(["mm-play", { on: ge.value === le }]),
                                title: ge.value === le ? O.$t("暂停") : O.$t("播放这段原声"),
                                "data-test": `mm-seg-play-${le}`,
                                onClick: (Ne) => G(le)
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(S(le))
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createElementVNode(
                                  "time",
                                  null,
                                  e.toDisplayString(e.unref(je)(z.value.get(le).start)),
                                  1
                                  /* TEXT */
                                )
                              ], 10, Li)) : (e.openBlock(), e.createElementBlock(
                                "time",
                                Fi,
                                e.toDisplayString(e.unref(je)(z.value.get(le).start)),
                                1
                                /* TEXT */
                              )),
                              L(le) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Pi,
                                e.toDisplayString(O.$t("本人")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              z.value.get(le).originalText !== void 0 && z.value.get(le).originalText !== z.value.get(le).text ? (e.openBlock(), e.createElementBlock("span", {
                                key: 4,
                                class: "mm-mini",
                                title: O.$t("原文：{t}", { t: z.value.get(le).originalText || "" })
                              }, e.toDisplayString(O.$t("已修改")), 9, Oi)) : e.createCommentVNode("v-if", !0),
                              z.value.get(le).originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                                key: 5,
                                class: "mm-mini",
                                title: O.$t("识别时是 {l}", { l: z.value.get(le).originalSpeakerLabel })
                              }, e.toDisplayString(O.$t("已改发言人")), 9, Ui)) : e.createCommentVNode("v-if", !0),
                              z.value.get(le).disputed ? (e.openBlock(), e.createElementBlock("span", {
                                key: 6,
                                class: "mm-mini warn",
                                title: z.value.get(le).disputed.note || "",
                                "data-test": `mm-seg-disputed-${le}`
                              }, e.toDisplayString(O.$t("发言人说不是本人")), 9, Ri)) : e.createCommentVNode("v-if", !0)
                            ]),
                            b.value === le && W.value ? (e.openBlock(), e.createBlock(sl, {
                              key: 0,
                              detail: l.detail,
                              "segment-id": le,
                              onDone: P
                            }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                            r.value === le && me(le) ? (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              { key: 1 },
                              [
                                e.withDirectives(e.createElementVNode("textarea", {
                                  "onUpdate:modelValue": te[9] || (te[9] = (Ne) => N.value = Ne),
                                  class: "mm-seg__edit",
                                  rows: "3",
                                  "data-test": `mm-seg-edit-${le}`
                                }, null, 8, qi), [
                                  [e.vModelText, N.value]
                                ]),
                                e.createElementVNode("div", Hi, [
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "ss-btn sm primary",
                                    disabled: B.value || !N.value.trim(),
                                    "data-test": `mm-seg-save-${le}`,
                                    onClick: (Ne) => ve(le)
                                  }, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass(B.value ? "ri-loader-4-line spin" : "ri-check-line")
                                      },
                                      null,
                                      2
                                      /* CLASS */
                                    ),
                                    e.createTextVNode(
                                      e.toDisplayString(O.$t("保存")),
                                      1
                                      /* TEXT */
                                    )
                                  ], 8, Ki),
                                  e.createElementVNode(
                                    "button",
                                    {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: te[10] || (te[10] = (Ne) => r.value = "")
                                    },
                                    e.toDisplayString(O.$t("取消")),
                                    1
                                    /* TEXT */
                                  )
                                ])
                              ],
                              64
                              /* STABLE_FRAGMENT */
                            )) : (e.openBlock(), e.createElementBlock(
                              "p",
                              Wi,
                              e.toDisplayString(z.value.get(le).text),
                              1
                              /* TEXT */
                            )),
                            f.value === le && ye(le) ? (e.openBlock(), e.createElementBlock("div", Gi, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": te[11] || (te[11] = (Ne) => y.value = Ne),
                                type: "text",
                                placeholder: O.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                                "data-test": `mm-seg-return-note-${le}`
                              }, null, 8, Yi), [
                                [e.vModelText, y.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm danger",
                                disabled: B.value,
                                "data-test": `mm-seg-return-ok-${le}`,
                                onClick: (Ne) => kt(le)
                              }, e.toDisplayString(O.$t("确认退回")), 9, Ji),
                              e.createElementVNode(
                                "button",
                                {
                                  type: "button",
                                  class: "ss-link",
                                  onClick: te[12] || (te[12] = (Ne) => f.value = "")
                                },
                                e.toDisplayString(O.$t("取消")),
                                1
                                /* TEXT */
                              )
                            ])) : e.createCommentVNode("v-if", !0)
                          ]),
                          r.value !== le && f.value !== le && b.value !== le && X(le) ? (e.openBlock(), e.createElementBlock("div", Qi, [
                            de(le) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-keep-${le}`,
                              onClick: (Ne) => qe(le)
                            }, [
                              te[22] || (te[22] = e.createElementVNode(
                                "i",
                                { class: "ri-user-follow-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(O.$t("确认就是本人")),
                                1
                                /* TEXT */
                              )
                            ], 8, Xi)) : e.createCommentVNode("v-if", !0),
                            W.value ? (e.openBlock(), e.createElementBlock("button", {
                              key: 1,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-move-${le}`,
                              onClick: (Ne) => De(le)
                            }, [
                              te[23] || (te[23] = e.createElementVNode(
                                "i",
                                { class: "ri-user-shared-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(O.$t("改发言人")),
                                1
                                /* TEXT */
                              )
                            ], 8, Zi)) : e.createCommentVNode("v-if", !0),
                            me(le) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 2,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-modify-${le}`,
                              onClick: (Ne) => ee(le)
                            }, [
                              te[24] || (te[24] = e.createElementVNode(
                                "i",
                                { class: "ri-pencil-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(O.$t("修改")),
                                1
                                /* TEXT */
                              )
                            ], 8, xi)) : e.createCommentVNode("v-if", !0),
                            x(le) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 3,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-dispute-${le}`,
                              onClick: (Ne) => Ee(le)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(H(le) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(H(le) ? O.$t("撤回「不是我」") : O.$t("这段不是我")),
                                1
                                /* TEXT */
                              )
                            ], 8, ec)) : e.createCommentVNode("v-if", !0),
                            ye(le) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 4,
                              type: "button",
                              class: "mm-op danger",
                              "data-test": `mm-seg-return-${le}`,
                              onClick: (Ne) => ie(le)
                            }, e.toDisplayString(O.$t("退回给发言人")), 9, tc)) : e.createCommentVNode("v-if", !0)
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
            ], 10, Ci))),
            128
            /* KEYED_FRAGMENT */
          ))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : E.value.length ? (e.openBlock(), e.createElementBlock("div", nc, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(E.value, (Z) => (e.openBlock(), e.createElementBlock(
            e.Fragment,
            {
              key: Z.id
            },
            [
              c.value === "mine" && T(Z.id).length ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-ctx",
                "data-test": `mm-ctx-${Z.id}`
              }, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "mm-ctx__btn",
                  "aria-expanded": Y(Z.id),
                  "data-test": `mm-ctx-toggle-${Z.id}`,
                  onClick: (le) => re(Z.id)
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(Y(Z.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(Y(Z.id) ? O.$t("收起前情（{n} 条上文）", { n: T(Z.id).length }) : O.$t("展开前情（{n} 条上文）", { n: T(Z.id).length })),
                    1
                    /* TEXT */
                  )
                ], 8, oc),
                Y(Z.id) ? (e.openBlock(), e.createElementBlock("div", {
                  key: 0,
                  class: "mm-ctx__list",
                  "data-test": `mm-ctx-list-${Z.id}`
                }, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(T(Z.id), (le) => (e.openBlock(), e.createElementBlock("div", {
                      key: le.id,
                      class: "mm-ctx__item",
                      "data-test": `mm-ctx-seg-${le.id}`
                    }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: "mm-av xs",
                          style: e.normalizeStyle({ background: e.unref(fe)(D(le.id)).color })
                        },
                        e.toDisplayString(e.unref(fe)(D(le.id)).text),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode("div", ic, [
                        e.createElementVNode("div", cc, [
                          e.createElementVNode(
                            "span",
                            dc,
                            e.toDisplayString(D(le.id)),
                            1
                            /* TEXT */
                          ),
                          oe.value ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: e.normalizeClass(["mm-play", { on: ge.value === le.id }]),
                            title: ge.value === le.id ? O.$t("暂停") : O.$t("播放这段原声"),
                            "data-test": `mm-ctx-play-${le.id}`,
                            onClick: (Ne) => G(le.id)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(S(le.id))
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createElementVNode(
                              "time",
                              null,
                              e.toDisplayString(e.unref(je)(le.start)),
                              1
                              /* TEXT */
                            )
                          ], 10, mc)) : (e.openBlock(), e.createElementBlock(
                            "time",
                            uc,
                            e.toDisplayString(e.unref(je)(le.start)),
                            1
                            /* TEXT */
                          ))
                        ]),
                        e.createElementVNode(
                          "p",
                          pc,
                          e.toDisplayString(le.text),
                          1
                          /* TEXT */
                        )
                      ])
                    ], 8, rc))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 8, sc)) : e.createCommentVNode("v-if", !0)
              ], 8, ac)) : e.createCommentVNode("v-if", !0),
              e.createElementVNode(
                "div",
                e.mergeProps({ ref_for: !0 }, he(Z.id)),
                [
                  ce.picking ? (e.openBlock(), e.createElementBlock("input", {
                    key: 0,
                    type: "checkbox",
                    class: "mm-seg__pick",
                    checked: ce.picked.has(Z.id),
                    "aria-label": O.$t("选择这段发言"),
                    "data-test": `mm-clip-pick-${Z.id}`,
                    onChange: (le) => ce.togglePick(Z.id)
                  }, null, 40, vc)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode(
                    "span",
                    {
                      class: "mm-av",
                      style: e.normalizeStyle({ background: e.unref(fe)(D(Z.id)).color })
                    },
                    e.toDisplayString(e.unref(fe)(D(Z.id)).text),
                    5
                    /* TEXT, STYLE */
                  ),
                  e.createElementVNode("div", kc, [
                    e.createElementVNode("div", gc, [
                      e.createElementVNode(
                        "span",
                        yc,
                        e.toDisplayString(D(Z.id)),
                        1
                        /* TEXT */
                      ),
                      ae(Z.id) ? (e.openBlock(), e.createElementBlock(
                        "span",
                        fc,
                        e.toDisplayString(ae(Z.id)),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      oe.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: e.normalizeClass(["mm-play", { on: ge.value === Z.id }]),
                        title: ge.value === Z.id ? O.$t("暂停") : O.$t("播放这段原声"),
                        "data-test": `mm-seg-play-${Z.id}`,
                        onClick: (le) => G(Z.id)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(S(Z.id))
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createElementVNode(
                          "time",
                          null,
                          e.toDisplayString(e.unref(je)(Z.start)),
                          1
                          /* TEXT */
                        )
                      ], 10, $c)) : (e.openBlock(), e.createElementBlock(
                        "time",
                        Nc,
                        e.toDisplayString(e.unref(je)(Z.start)),
                        1
                        /* TEXT */
                      )),
                      L(Z.id) ? (e.openBlock(), e.createElementBlock(
                        "span",
                        Vc,
                        e.toDisplayString(O.$t("本人")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      Z.originalText !== void 0 && Z.originalText !== Z.text ? (e.openBlock(), e.createElementBlock("span", {
                        key: 4,
                        class: "mm-mini",
                        title: O.$t("原文：{t}", { t: Z.originalText || "" })
                      }, e.toDisplayString(O.$t("已修改")), 9, Ec)) : e.createCommentVNode("v-if", !0),
                      Z.originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                        key: 5,
                        class: "mm-mini",
                        title: O.$t("识别时是 {l}", { l: Z.originalSpeakerLabel })
                      }, e.toDisplayString(O.$t("已改发言人")), 9, bc)) : e.createCommentVNode("v-if", !0),
                      Z.disputed ? (e.openBlock(), e.createElementBlock("span", {
                        key: 6,
                        class: "mm-mini warn",
                        title: Z.disputed.note || "",
                        "data-test": `mm-seg-disputed-${Z.id}`
                      }, e.toDisplayString(O.$t("发言人说不是本人")), 9, hc)) : e.createCommentVNode("v-if", !0),
                      oe.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 7,
                        type: "button",
                        class: "mm-clipone",
                        disabled: !!ce.busy,
                        title: O.$t("导出这段时间的录音（{a} - {b}）", { a: e.unref(je)(Z.start), b: e.unref(je)(Z.end) }),
                        "data-test": `mm-clip-one-${Z.id}`,
                        onClick: (le) => ce.exportOne(Z.id)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(ce.busy === Z.id ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createTextVNode(
                          e.toDisplayString(O.$t("导出这段")),
                          1
                          /* TEXT */
                        )
                      ], 8, _c)) : e.createCommentVNode("v-if", !0)
                    ]),
                    b.value === Z.id && W.value ? (e.openBlock(), e.createBlock(sl, {
                      key: 0,
                      detail: l.detail,
                      "segment-id": Z.id,
                      onDone: P
                    }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                    r.value === Z.id && me(Z.id) ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.withDirectives(e.createElementVNode("textarea", {
                          "onUpdate:modelValue": te[13] || (te[13] = (le) => N.value = le),
                          class: "mm-seg__edit",
                          rows: "3",
                          "data-test": `mm-seg-edit-${Z.id}`
                        }, null, 8, Bc), [
                          [e.vModelText, N.value]
                        ]),
                        e.createElementVNode("div", wc, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: B.value || !N.value.trim(),
                            "data-test": `mm-seg-save-${Z.id}`,
                            onClick: (le) => ve(Z.id)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(B.value ? "ri-loader-4-line spin" : "ri-check-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(O.$t("保存")),
                              1
                              /* TEXT */
                            )
                          ], 8, Sc),
                          e.createElementVNode(
                            "button",
                            {
                              type: "button",
                              class: "ss-link",
                              onClick: te[14] || (te[14] = (le) => r.value = "")
                            },
                            e.toDisplayString(O.$t("取消")),
                            1
                            /* TEXT */
                          )
                        ])
                      ],
                      64
                      /* STABLE_FRAGMENT */
                    )) : (e.openBlock(), e.createElementBlock(
                      "p",
                      Dc,
                      e.toDisplayString(Z.text),
                      1
                      /* TEXT */
                    )),
                    K.value && Z.originalText !== void 0 && Z.originalText !== Z.text ? (e.openBlock(), e.createElementBlock("p", {
                      key: 3,
                      class: "mm-seg__orig",
                      "data-test": `mm-seg-orig-${Z.id}`
                    }, [
                      e.createElementVNode(
                        "b",
                        null,
                        e.toDisplayString(O.$t("转写原文")),
                        1
                        /* TEXT */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(Z.originalText || O.$t("（空）")),
                        1
                        /* TEXT */
                      )
                    ], 8, Cc)) : e.createCommentVNode("v-if", !0),
                    f.value === Z.id && ye(Z.id) ? (e.openBlock(), e.createElementBlock("div", Tc, [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": te[15] || (te[15] = (le) => y.value = le),
                        type: "text",
                        placeholder: O.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                        "data-test": `mm-seg-return-note-${Z.id}`
                      }, null, 8, Ic), [
                        [e.vModelText, y.value]
                      ]),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-btn sm danger",
                        disabled: B.value,
                        "data-test": `mm-seg-return-ok-${Z.id}`,
                        onClick: (le) => kt(Z.id)
                      }, e.toDisplayString(O.$t("确认退回")), 9, Mc),
                      e.createElementVNode(
                        "button",
                        {
                          type: "button",
                          class: "ss-link",
                          onClick: te[16] || (te[16] = (le) => f.value = "")
                        },
                        e.toDisplayString(O.$t("取消")),
                        1
                        /* TEXT */
                      )
                    ])) : e.createCommentVNode("v-if", !0)
                  ]),
                  r.value !== Z.id && f.value !== Z.id && b.value !== Z.id && X(Z.id) ? (e.openBlock(), e.createElementBlock("div", Ac, [
                    de(Z.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-keep-${Z.id}`,
                      onClick: (le) => qe(Z.id)
                    }, [
                      te[25] || (te[25] = e.createElementVNode(
                        "i",
                        { class: "ri-user-follow-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(O.$t("确认就是本人")),
                        1
                        /* TEXT */
                      )
                    ], 8, zc)) : e.createCommentVNode("v-if", !0),
                    W.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-move-${Z.id}`,
                      onClick: (le) => De(Z.id)
                    }, [
                      te[26] || (te[26] = e.createElementVNode(
                        "i",
                        { class: "ri-user-shared-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(O.$t("改发言人")),
                        1
                        /* TEXT */
                      )
                    ], 8, jc)) : e.createCommentVNode("v-if", !0),
                    me(Z.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 2,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-modify-${Z.id}`,
                      onClick: (le) => ee(Z.id)
                    }, [
                      te[27] || (te[27] = e.createElementVNode(
                        "i",
                        { class: "ri-pencil-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(O.$t("修改")),
                        1
                        /* TEXT */
                      )
                    ], 8, Lc)) : e.createCommentVNode("v-if", !0),
                    x(Z.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 3,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-dispute-${Z.id}`,
                      onClick: (le) => Ee(Z.id)
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(H(Z.id) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(H(Z.id) ? O.$t("撤回「不是我」") : O.$t("这段不是我")),
                        1
                        /* TEXT */
                      )
                    ], 8, Fc)) : e.createCommentVNode("v-if", !0),
                    ye(Z.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 4,
                      type: "button",
                      class: "mm-op danger",
                      "data-test": `mm-seg-return-${Z.id}`,
                      onClick: (le) => ie(Z.id)
                    }, e.toDisplayString(O.$t("退回给发言人")), 9, Pc)) : e.createCommentVNode("v-if", !0)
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
      ])) : (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          e.createCommentVNode(" 发言确认：按时间顺序（我的发言 / 全部发言；选择导出时可按发言人筛） "),
          e.createElementVNode(
            "p",
            lc,
            e.toDisplayString(O.$t("{name} 没有发言", { name: ce.speakerFilter })),
            1
            /* TEXT */
          )
        ],
        2112
        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        Di,
        e.toDisplayString(O.$t("还没有纪要内容：上传会议文件、处理完成后在这里按议题整理")),
        1
        /* TEXT */
      )),
      p.value ? (e.openBlock(), e.createElementBlock("p", Oc, [
        te[28] || (te[28] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(p.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0)
    ], 10, ci));
  }
}), dl = /* @__PURE__ */ pe(Uc, [["__scopeId", "data-v-4c6420bf"]]), At = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/markdown.ts"];
if (!At) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/markdown.ts");
At.default;
const Rc = {
  class: "mm-plan",
  "data-test": "mm-plan"
}, qc = {
  key: 0,
  class: "mm-plan__empty"
}, Hc = { class: "mm-plan__head" }, Kc = { class: "ss-muted" }, Wc = {
  key: 0,
  class: "ss-chip ok"
}, Gc = {
  key: 0,
  class: "mm-plan__owner",
  "data-test": "mm-plan-owner"
}, Yc = ["disabled"], Jc = {
  key: 1,
  class: "ss-note"
}, Qc = {
  key: 2,
  class: "ss-note"
}, Xc = { class: "mm-plan__summary" }, Zc = { class: "mm-plan__sumhead" }, xc = ["innerHTML"], ed = {
  key: 2,
  class: "ss-muted"
}, td = { class: "mm-plan__sumhead" }, ld = { class: "ss-muted" }, nd = { class: "ss-table-wrap" }, ad = {
  key: 0,
  class: "c-del"
}, od = { key: 0 }, sd = ["data-test"], rd = { class: "num" }, id = ["onUpdate:modelValue"], cd = { value: "" }, dd = ["value"], md = { key: 1 }, ud = { class: "wrap" }, pd = ["onUpdate:modelValue", "placeholder"], vd = { key: 1 }, kd = {
  key: 2,
  class: "mm-plan__from"
}, gd = { class: "wrap" }, yd = ["onUpdate:modelValue", "placeholder"], fd = { key: 1 }, $d = ["onUpdate:modelValue", "data-test"], Nd = { key: 1 }, Vd = {
  key: 2,
  class: "mm-plan__warn"
}, Ed = { class: "mm-plan__to" }, bd = {
  key: 0,
  class: "mm-plan__warn"
}, hd = { key: 0 }, _d = ["title"], Bd = { key: 2 }, wd = { key: 0 }, Sd = ["title", "onClick"], Dd = { key: 0 }, Cd = ["colspan"], Td = {
  key: 3,
  class: "mm-plan__problems"
}, Id = {
  key: 4,
  class: "ss-actions"
}, Md = ["disabled"], Ad = ["disabled"], zd = ["disabled"], jd = {
  key: 2,
  class: "ss-note danger"
}, Ld = /* @__PURE__ */ e.defineComponent({
  __name: "PlanPanel",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, i = s, m = $e.useNotificationStore(), a = e.ref({ depts: [], people: [] }), c = e.ref([]), o = e.ref(""), d = e.ref(!1), r = e.ref(!1), N = e.ref(!1), f = e.ref([]), y = e.ref(""), b = e.ref(""), B = ht(Date.now()), u = e.computed(() => n.detail.meeting), p = e.computed(() => u.value.plan), g = e.computed(() => u.value.status === "plan_confirm" && n.detail.my.isPlanOwner), j = e.computed(() => n.detail.my.isHost && (u.value.status === "pending_owner" || u.value.status === "plan_confirm"));
    function z(U) {
      return n.detail.names[U]?.name || a.value.people.find((F) => F.id === U)?.name || U;
    }
    function w(U) {
      return a.value.depts.find((F) => F.id === U)?.name || U || "-";
    }
    function C(U) {
      const F = n.detail.deptLeaders;
      if (F && U in F) {
        const k = F[U];
        return k ? { name: k.name, remembered: !!k.remembered } : null;
      }
      const D = a.value.depts.find((k) => k.id === U)?.leaderIds?.[0], ae = D ? a.value.people.find((k) => k.id === D) : void 0;
      return ae && !ae.left ? { name: ae.name, remembered: !1 } : null;
    }
    function M(U) {
      return C(U)?.name || "";
    }
    function R(U) {
      return U ? a.value.people.filter((F) => F.deptId === U && !F.left).map((F) => F.id) : [];
    }
    function h(U) {
      return U.assigneeId ? z(U.assigneeId) : M(U.deptId);
    }
    function $(U, F) {
      F ? U.assigneeId = F : delete U.assigneeId, d.value = !0;
    }
    function V(U) {
      return U ? u.value.decisions.findIndex((F) => F.id === U) + 1 : 0;
    }
    function E() {
      c.value = (p.value?.items || []).map((U) => ({ ...U })), o.value = p.value?.summary || "", d.value = !1, r.value = !1, N.value = !1;
    }
    e.watch(p, () => {
      d.value || E();
    }, { immediate: !0, deep: !0 });
    const A = e.computed(() => {
      const U = p.value;
      return U ? U.ownerIds?.length ? U.ownerIds : U.ownerId ? [U.ownerId] : [] : [];
    }), K = e.computed(() => A.value.map((U) => z(U)).filter(Boolean).join(t.t("、"))), J = e.computed(() => f.value.length === A.value.length && f.value.every((U) => A.value.includes(U)));
    e.watch(() => A.value.join(","), () => {
      f.value = [...A.value];
    }, { immediate: !0 });
    const W = e.computed(() => {
      const U = [];
      return c.value.length || U.push(t.t("至少保留一项任务")), c.value.forEach((F, D) => {
        const ae = D + 1;
        F.deptId || U.push(t.t("第 {n} 项没有选责任部门", { n: ae })), F.title.trim() || U.push(t.t("第 {n} 项没有填执行事项", { n: ae })), /^\d{4}-\d{2}-\d{2}$/.test(F.due || "") || U.push(t.t("第 {n} 项没有设完成时间", { n: ae })), F.deptId && !F.assigneeId && a.value.depts.length && !M(F.deptId) && U.push(t.t("第 {n} 项的部门没有负责人，请在「下发给」里选人", { n: ae }));
      }), U;
    });
    function I() {
      c.value.push({ id: `new-${Date.now().toString(36)}-${c.value.length}`, deptId: "", title: "", standard: "", due: "" }), d.value = !0;
    }
    function _(U) {
      c.value.splice(U, 1), d.value = !0;
    }
    async function Q() {
      if (!(!f.value.length || y.value)) {
        y.value = "owner", b.value = "";
        try {
          const U = [...f.value];
          await ne("meeting.plan.owner", { id: u.value.id, ownerIds: U }), m.success(t.t("已指定 {name} 为任务负责人，已通知确认方案", { name: U.map((F) => z(F)).join(t.t("、")) })), i("changed");
        } catch (U) {
          b.value = se.errorMessage(U);
        } finally {
          y.value = "";
        }
      }
    }
    async function oe(U = !1) {
      if (N.value = !0, W.value.length)
        return b.value = t.t("还有没填完的任务，先补齐再保存"), !1;
      y.value = "save", b.value = "";
      try {
        return await ne("meeting.plan.save", { id: u.value.id, items: c.value.map((F) => ({ ...F, title: F.title.trim(), standard: F.standard.trim() })), summary: o.value }), d.value = !1, r.value = !1, U || m.success(t.t("方案已保存")), i("changed"), !0;
      } catch (F) {
        return b.value = se.errorMessage(F), !1;
      } finally {
        y.value = "";
      }
    }
    async function ce() {
      if (N.value = !0, W.value.length) {
        b.value = t.t("还有没填完的任务，先补齐再确认");
        return;
      }
      if (await He(t.t("确认后将生成 {n} 项任务，按「下发给」一栏下发，方案不能再改。确定？", { n: c.value.length })) && !(d.value && !await oe(!0))) {
        y.value = "confirm", b.value = "";
        try {
          await ne("meeting.plan.confirm", { id: u.value.id }), m.success(t.t("方案已确认，任务已下发")), i("changed");
        } catch (U) {
          b.value = se.errorMessage(U);
        } finally {
          y.value = "";
        }
      }
    }
    return e.onMounted(async () => {
      try {
        a.value = await Qe();
      } catch (U) {
        b.value = se.errorMessage(U);
      }
    }), (U, F) => (e.openBlock(), e.createElementBlock("section", Rc, [
      p.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("header", Hc, [
            e.createElementVNode(
              "h4",
              null,
              e.toDisplayString(U.$t("AI 执行方案")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Kc,
              e.toDisplayString(U.$t("生成于 {t}", { t: e.unref(Oe)(p.value.generatedAt) })),
              1
              /* TEXT */
            ),
            F[9] || (F[9] = e.createElementVNode(
              "span",
              { class: "mm-grow" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["ss-chip", A.value.length ? "brand" : "warn"]),
                "data-test": "mm-plan-owner-chip"
              },
              e.toDisplayString(A.value.length ? U.$t("任务负责人：{name}", { name: K.value }) : U.$t("还没有指定任务负责人")),
              3
              /* TEXT, CLASS */
            ),
            p.value.confirmedAt ? (e.openBlock(), e.createElementBlock(
              "span",
              Wc,
              e.toDisplayString(U.$t("{t} 已确认", { t: e.unref(Oe)(p.value.confirmedAt) })),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createCommentVNode(" 主持人指定任务负责人 "),
          j.value ? (e.openBlock(), e.createElementBlock("div", Gc, [
            F[10] || (F[10] = e.createElementVNode(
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
              e.toDisplayString(u.value.status === "pending_owner" ? U.$t("指定任务负责人（可多选）：其中任何一位都能确认方案，确认后按部门下发给各部门负责人") : U.$t("更换任务负责人（可多选）")),
              1
              /* TEXT */
            ),
            e.createVNode(vt, {
              values: f.value,
              "onUpdate:values": F[0] || (F[0] = (D) => f.value = D),
              multiple: "",
              max: 10,
              class: "mm-plan__owner-pick",
              people: a.value,
              "aria-label": U.$t("任务负责人"),
              "data-test": "mm-plan-owner-select"
            }, null, 8, ["values", "people", "aria-label"]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !f.value.length || J.value || !!y.value,
              "data-test": "mm-plan-owner-save",
              onClick: Q
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(y.value === "owner" ? "ri-loader-4-line spin" : "ri-check-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(U.$t("指定")),
                1
                /* TEXT */
              )
            ], 8, Yc)
          ])) : u.value.status === "pending_owner" ? (e.openBlock(), e.createElementBlock("p", Jc, [
            F[11] || (F[11] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(U.$t("等待主持人 {name} 指定任务负责人", { name: z(u.value.hostId) })),
              1
              /* TEXT */
            )
          ])) : u.value.status === "plan_confirm" && !l.detail.my.isPlanOwner ? (e.openBlock(), e.createElementBlock("p", Qc, [
            F[12] || (F[12] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(U.$t("等待任务负责人 {name} 确认方案", { name: K.value })),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 方案概述 "),
          e.createElementVNode("div", Xc, [
            e.createElementVNode("div", Zc, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(U.$t("方案概述")),
                1
                /* TEXT */
              ),
              g.value && !r.value ? (e.openBlock(), e.createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: "ss-link",
                  onClick: F[1] || (F[1] = (D) => r.value = !0)
                },
                e.toDisplayString(U.$t("编辑")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            r.value ? e.withDirectives((e.openBlock(), e.createElementBlock(
              "textarea",
              {
                key: 0,
                "onUpdate:modelValue": F[2] || (F[2] = (D) => o.value = D),
                rows: "6",
                class: "mm-plan__textarea",
                onInput: F[3] || (F[3] = (D) => d.value = !0)
              },
              null,
              544
              /* NEED_HYDRATION, NEED_PATCH */
            )), [
              [e.vModelText, o.value]
            ]) : o.value.trim() ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createCommentVNode(" eslint-disable-next-line vue/no-v-html -- renderMarkdown 已过 sanitizeHtml "),
                e.createElementVNode("div", {
                  class: "mm-plan__md",
                  innerHTML: e.unref(At.renderMarkdown)(o.value)
                }, null, 8, xc)
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              "p",
              ed,
              e.toDisplayString(U.$t("（没有概述）")),
              1
              /* TEXT */
            ))
          ]),
          e.createCommentVNode(" 任务清单 "),
          e.createElementVNode("div", td, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(U.$t("任务清单 · {n} 项", { n: c.value.length })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              ld,
              e.toDisplayString(U.$t("每项一个责任部门；「下发给」默认是该部门在通讯录里的第一位负责人，部门没有负责人时默认是上次给这个部门选的人，可以改成任何人")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", nd, [
            e.createElementVNode(
              "table",
              {
                class: e.normalizeClass(["ss-table mm-plan__table", { edit: g.value }])
              },
              [
                e.createElementVNode("colgroup", null, [
                  F[13] || (F[13] = e.createElementVNode(
                    "col",
                    { class: "c-no" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  F[14] || (F[14] = e.createElementVNode(
                    "col",
                    { class: "c-dept" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  F[15] || (F[15] = e.createElementVNode(
                    "col",
                    null,
                    null,
                    -1
                    /* CACHED */
                  )),
                  F[16] || (F[16] = e.createElementVNode(
                    "col",
                    null,
                    null,
                    -1
                    /* CACHED */
                  )),
                  F[17] || (F[17] = e.createElementVNode(
                    "col",
                    { class: "c-due" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  F[18] || (F[18] = e.createElementVNode(
                    "col",
                    { class: "c-to" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  g.value ? (e.openBlock(), e.createElementBlock("col", ad)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("thead", null, [
                  e.createElementVNode("tr", null, [
                    F[19] || (F[19] = e.createElementVNode(
                      "th",
                      null,
                      "#",
                      -1
                      /* CACHED */
                    )),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(U.$t("责任部门")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(U.$t("执行事项")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(U.$t("交付标准")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(U.$t("完成时间")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(U.$t("下发给")),
                      1
                      /* TEXT */
                    ),
                    g.value ? (e.openBlock(), e.createElementBlock("th", od)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("tbody", null, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(c.value, (D, ae) => (e.openBlock(), e.createElementBlock("tr", {
                      key: D.id,
                      "data-test": `mm-plan-item-${ae}`
                    }, [
                      e.createElementVNode(
                        "td",
                        rd,
                        e.toDisplayString(ae + 1),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", null, [
                        g.value ? e.withDirectives((e.openBlock(), e.createElementBlock("select", {
                          key: 0,
                          "onUpdate:modelValue": (k) => D.deptId = k,
                          onChange: F[4] || (F[4] = (k) => d.value = !0)
                        }, [
                          e.createElementVNode(
                            "option",
                            cd,
                            e.toDisplayString(U.$t("选择部门")),
                            1
                            /* TEXT */
                          ),
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(a.value.depts, (k) => (e.openBlock(), e.createElementBlock("option", {
                              key: k.id,
                              value: k.id
                            }, e.toDisplayString(k.name), 9, dd))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ], 40, id)), [
                          [e.vModelSelect, D.deptId]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          md,
                          e.toDisplayString(w(D.deptId)),
                          1
                          /* TEXT */
                        ))
                      ]),
                      e.createElementVNode("td", ud, [
                        g.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (k) => D.title = k,
                          type: "text",
                          class: "wide",
                          placeholder: U.$t("执行事项"),
                          onInput: F[5] || (F[5] = (k) => d.value = !0)
                        }, null, 40, pd)), [
                          [e.vModelText, D.title]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          vd,
                          e.toDisplayString(D.title),
                          1
                          /* TEXT */
                        )),
                        V(D.decisionId) ? (e.openBlock(), e.createElementBlock(
                          "small",
                          kd,
                          e.toDisplayString(U.$t("来自决议 {n}", { n: V(D.decisionId) })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("td", gd, [
                        g.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (k) => D.standard = k,
                          type: "text",
                          class: "wide",
                          placeholder: U.$t("交付标准"),
                          onInput: F[6] || (F[6] = (k) => d.value = !0)
                        }, null, 40, yd)), [
                          [e.vModelText, D.standard]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          fd,
                          e.toDisplayString(D.standard || "-"),
                          1
                          /* TEXT */
                        ))
                      ]),
                      e.createElementVNode("td", null, [
                        g.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (k) => D.due = k,
                          type: "date",
                          "data-test": `mm-plan-due-${ae}`,
                          onChange: F[7] || (F[7] = (k) => d.value = !0)
                        }, null, 40, $d)), [
                          [e.vModelText, D.due]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          Nd,
                          e.toDisplayString(D.due || "-"),
                          1
                          /* TEXT */
                        )),
                        D.due && D.due < e.unref(B) ? (e.openBlock(), e.createElementBlock(
                          "small",
                          Vd,
                          e.toDisplayString(U.$t("早于今天")),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("td", Ed, [
                        g.value ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createCommentVNode(" 不选 = 部门第一负责人（显示在占位里）；部门没设负责人或要交给别人时直接选人 "),
                            e.createVNode(vt, {
                              "model-value": D.assigneeId || "",
                              people: a.value,
                              pinned: R(D.deptId),
                              "pinned-label": U.$t("本部门"),
                              placeholder: C(D.deptId) ? C(D.deptId).remembered ? U.$t("默认：{name}（上次选的）", { name: C(D.deptId).name }) : U.$t("默认：{name}", { name: C(D.deptId).name }) : U.$t("选择下发给谁"),
                              "aria-label": U.$t("下发给"),
                              clearable: "",
                              "data-test": `mm-plan-to-${ae}`,
                              "onUpdate:modelValue": (k) => $(D, k)
                            }, null, 8, ["model-value", "people", "pinned", "pinned-label", "placeholder", "aria-label", "data-test", "onUpdate:modelValue"]),
                            D.deptId && !D.assigneeId && !M(D.deptId) && a.value.depts.length ? (e.openBlock(), e.createElementBlock(
                              "small",
                              bd,
                              e.toDisplayString(U.$t("部门没有负责人，请选人")),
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
                            h(D) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              hd,
                              e.toDisplayString(h(D)),
                              1
                              /* TEXT */
                            )) : D.deptId ? (e.openBlock(), e.createElementBlock("span", {
                              key: 1,
                              class: "mm-plan__warn",
                              title: U.$t("企微通讯录里这个部门没有设置负责人，确认后无法下发")
                            }, e.toDisplayString(U.$t("部门没有负责人")), 9, _d)) : (e.openBlock(), e.createElementBlock("span", Bd, "-"))
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ]),
                      g.value ? (e.openBlock(), e.createElementBlock("td", wd, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link mm-plan__del",
                          title: U.$t("删除这项任务"),
                          onClick: (k) => _(ae)
                        }, [...F[20] || (F[20] = [
                          e.createElementVNode(
                            "i",
                            { class: "ri-delete-bin-line" },
                            null,
                            -1
                            /* CACHED */
                          )
                        ])], 8, Sd)
                      ])) : e.createCommentVNode("v-if", !0)
                    ], 8, sd))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  c.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", Dd, [
                    e.createElementVNode("td", {
                      colspan: g.value ? 7 : 6,
                      class: "mm-plan__none"
                    }, e.toDisplayString(U.$t("AI 没有从决议里拆出任务")), 9, Cd)
                  ]))
                ])
              ],
              2
              /* CLASS */
            )
          ]),
          g.value && W.value.length && N.value ? (e.openBlock(), e.createElementBlock("ul", Td, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(W.value, (D) => (e.openBlock(), e.createElementBlock(
                "li",
                { key: D },
                e.toDisplayString(D),
                1
                /* TEXT */
              ))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])) : e.createCommentVNode("v-if", !0),
          g.value ? (e.openBlock(), e.createElementBlock("div", Id, [
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm",
              "data-test": "mm-plan-add",
              onClick: I
            }, [
              F[21] || (F[21] = e.createElementVNode(
                "i",
                { class: "ri-add-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(U.$t("添加任务")),
                1
                /* TEXT */
              )
            ]),
            F[22] || (F[22] = e.createElementVNode(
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
              disabled: !!y.value,
              "data-test": "mm-plan-save",
              onClick: F[8] || (F[8] = (D) => oe())
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(y.value === "save" ? "ri-loader-4-line spin" : "ri-save-3-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(U.$t("保存修改")),
                1
                /* TEXT */
              )
            ], 8, Md)) : e.createCommentVNode("v-if", !0),
            d.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-link",
              disabled: !!y.value,
              onClick: E
            }, e.toDisplayString(U.$t("放弃修改")), 9, Ad)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: !!y.value,
              "data-test": "mm-plan-confirm",
              onClick: ce
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(y.value === "confirm" ? "ri-loader-4-line spin" : "ri-send-plane-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(U.$t("确认方案并下发")),
                1
                /* TEXT */
              )
            ], 8, zd)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        qc,
        e.toDisplayString(U.$t("纪要定稿后，主持人选择「生成任务」，AI 会在这里按决议事项生成执行方案和任务清单。")),
        1
        /* TEXT */
      )),
      b.value ? (e.openBlock(), e.createElementBlock("p", jd, [
        F[23] || (F[23] = e.createElementVNode(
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
}), Fd = /* @__PURE__ */ pe(Ld, [["__scopeId", "data-v-c4fb681f"]]), Pd = {
  class: "mm-dt",
  "data-test": "mm-meeting-detail"
}, Od = {
  key: 0,
  class: "ss-note danger"
}, Ud = {
  key: 1,
  class: "ss-note"
}, Rd = {
  class: "mm-dt__sticky",
  "data-test": "mm-meeting-steps"
}, qd = { class: "mm-dt__titlerow" }, Hd = { class: "mm-steps" }, Kd = ["data-test"], Wd = {
  key: 0,
  class: "mm-dt__procline"
}, Gd = { class: "mm-dt__procbar" }, Yd = { class: "mm-dt__inforow" }, Jd = { class: "mm-dt__info" }, Qd = { key: 0 }, Xd = {
  class: "mm-dt__people",
  "data-test": "mm-meeting-attendees"
}, Zd = { class: "mm-dt__plabel" }, xd = { key: 0 }, em = ["aria-label"], tm = ["title"], lm = ["title"], nm = {
  key: 0,
  class: "ss-note warn"
}, am = { class: "mm-banner__icon" }, om = { class: "mm-banner__text" }, sm = { key: 0 }, rm = {
  key: 0,
  class: "mm-banner__ops"
}, im = ["disabled", "data-test", "onClick"], cm = {
  key: 0,
  class: "ri-loader-4-line spin"
}, dm = {
  key: 3,
  class: "ss-note warn",
  "data-test": "mm-reprocess-restored"
}, mm = {
  key: 4,
  class: "ss-note warn",
  "data-test": "mm-dispute-note"
}, um = {
  key: 5,
  class: "ss-note warn",
  "data-test": "mm-proxy-note"
}, pm = {
  key: 6,
  class: "ss-note",
  role: "status",
  "aria-live": "polite",
  "data-test": "mm-busy-note"
}, vm = {
  key: 7,
  class: "ss-note danger"
}, km = {
  class: "mm-dt__tabs",
  role: "tablist"
}, gm = ["aria-selected", "data-test", "onClick"], ym = {
  key: 0,
  class: "mm-dt__extra"
}, fm = { class: "mm-dt__grid" }, $m = { class: "mm-dt__main" }, Nm = { class: "mm-dt__sub" }, Vm = {
  key: 0,
  class: "ss-muted"
}, Em = {
  key: 0,
  class: "mm-dt__empty"
}, bm = {
  key: 1,
  class: "ss-table-wrap"
}, hm = {
  class: "ss-table",
  "data-test": "mm-confirm-table"
}, _m = { class: "num" }, Bm = ["data-test"], wm = { class: "mm-person" }, Sm = {
  key: 0,
  class: "ss-chip warn mm-dt__left"
}, Dm = { class: "num" }, Cm = ["title"], Tm = {
  key: 1,
  class: "ss-chip ok"
}, Im = ["title"], Mm = {
  key: 3,
  class: "ss-chip warn"
}, Am = {
  key: 4,
  class: "mm-dt__note"
}, zm = {
  key: 5,
  class: "mm-dt__note"
}, jm = {
  key: 6,
  class: "mm-dt__proxy"
}, Lm = ["disabled", "data-test", "onClick"], Fm = ["disabled", "data-test", "onClick"], Pm = {
  key: 2,
  class: "ss-muted"
}, Om = { class: "mm-dt__sub mm-dt__sub--gap" }, Um = {
  key: 3,
  class: "mm-dt__empty"
}, Rm = { class: "mm-dt__sub" }, qm = ["disabled"], Hm = ["disabled"], Km = ["disabled", "title"], Wm = {
  key: 0,
  class: "mm-dt__empty"
}, Gm = {
  key: 1,
  class: "ss-table-wrap"
}, Ym = { class: "ss-table" }, Jm = { class: "num" }, Qm = { class: "num" }, Xm = ["disabled", "data-test", "onClick"], Zm = {
  key: 1,
  class: "ss-muted"
}, xm = { class: "mm-dt__sub" }, eu = {
  key: 0,
  class: "ss-muted"
}, tu = ["disabled"], lu = {
  key: 2,
  class: "ss-note danger"
}, nu = {
  key: 3,
  class: "mm-dt__empty"
}, au = {
  key: 4,
  class: "mm-log"
}, ou = {
  key: 0,
  class: "mm-dt__empty"
}, su = {
  key: 1,
  class: "mm-tasks",
  "data-test": "mm-meeting-tasks"
}, ru = ["onClick"], iu = { class: "mm-tasks__main" }, cu = { class: "mm-tasks__bar" }, du = { class: "mm-tasks__pct" }, mu = {
  key: 0,
  class: "ss-chip bad"
}, ml = 12, uu = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingDetail",
  props: {
    meetingId: {},
    focus: {}
  },
  emits: ["changed", "role"],
  setup(l, { expose: s, emit: n }) {
    const i = l, m = n, a = $e.useNotificationStore(), c = Me.useDialog(), o = e.ref(null), d = e.ref(""), r = e.ref(""), N = {
      generate: t.t("AI 正在按纪要拆解执行方案，通常要半分钟左右"),
      approve: t.t("正在定稿并通知参会人"),
      pick: t.t("正在上传文件"),
      reprocess: t.t("正在准备重新转写"),
      retry: t.t("正在重新开始处理"),
      exportAudio: t.t("正在导出录音")
    }, f = e.ref(0);
    let y = null;
    e.watch(r, (v) => {
      if (y && clearInterval(y), y = null, f.value = 0, !v) return;
      const S = Date.now();
      y = setInterval(() => {
        f.value = Math.floor((Date.now() - S) / 1e3);
      }, 1e3);
    });
    const b = e.computed(() => {
      const v = r.value ? N[r.value] : "";
      return v && f.value >= 2 ? t.t("{text}…已等 {n} 秒", { text: v, n: f.value }) : "";
    }), B = e.ref("minutes"), u = e.ref(""), p = e.ref(0), g = e.ref(null), j = e.ref(Date.now()), z = e.ref(0), w = e.computed(() => o.value?.meeting), C = e.computed(() => ke.value?.me?.person?.id), M = e.computed(() => ke.value?.settings?.confirmTimeoutHours ?? 24), R = e.computed(() => ql(w.value.status)), h = e.computed(() => _t[w.value.status] || "muted"), $ = e.computed(() => {
      const v = w.value.status;
      return v === "pending_confirm" && o.value?.confirm.total ? t.t("待确认 {a}/{b}", { a: o.value.confirm.done, b: o.value.confirm.total }) : It[v];
    }), V = e.computed(() => g.value?.stage || w.value.process?.stage || "extract"), E = e.computed(() => Math.max(0, Math.min(100, Math.round(g.value?.progress ?? w.value.process?.progress ?? 0)))), A = e.computed(() => w.value.confirmations.find((v) => v.personId === C.value)), K = e.computed(() => w.value.files.some((v) => (v.kind === "audio" || v.kind === "video") && !!v.path)), J = e.computed(() => !!o.value?.my.isHost && o.value.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review", "failed"].includes(w.value.status) && K.value), W = (v) => v && o.value?.names[v]?.name || "", I = e.computed(() => {
      const v = [...new Set(w.value.files.map((S) => S.kind))].map((S) => xt[S]).join(" / ");
      return v ? `${Lt[w.value.source]} ${v}` : Lt[w.value.source];
    }), _ = e.computed(() => {
      const v = w.value.attendeeIds;
      return [...v.filter((S) => S === w.value.hostId), ...v.filter((S) => S !== w.value.hostId)];
    }), Q = e.computed(() => _.value.length > ml ? _.value.slice(0, ml - 1) : _.value), oe = e.computed(() => _.value.slice(Q.value.length)), ce = e.computed(() => {
      const v = o.value?.confirm;
      return v?.total ? v.done >= v.total ? t.t("均已确认") : t.t("已确认 {a}/{b}", { a: v.done, b: v.total }) : "";
    });
    function U(v) {
      return !!o.value?.my.isHost && o.value.projectStatus === "active" && w.value.status === "pending_confirm" && v.status === "pending" && !!o.value.names[v.personId]?.left;
    }
    const F = e.computed(() => {
      const v = o.value;
      if (!v?.my.isHost || v.projectStatus !== "active" || v.meeting.status !== "pending_confirm") return "";
      const S = v.meeting.confirmations.filter((G) => G.status === "pending" && v.names[G.personId]?.left).map((G) => W(G.personId));
      return S.length ? t.t("{names} 已离职，确认不了本人发言：请在「发言确认」里代为确认或跳过", { names: S.join(t.t("、")) }) : "";
    }), D = e.computed(() => {
      const v = o.value, S = v?.disputes || 0;
      return !S || !v ? "" : v.my.isHost ? t.t("有 {n} 段被发言人标为「不是我」（标黄的段）：改发言人，或核实后点「确认就是本人」；处理完才能终审", { n: S }) : t.t("有 {n} 段被发言人标为「不是我」，等主持人处理", { n: S });
    }), ae = e.computed(() => {
      const v = o.value?.meeting.process;
      return !v?.restoredAt || o.value?.meeting.status === "processing" ? "" : t.t("上次重新转写没有完成（{why}），已保留原来的结果", { why: be(v.error, t.t("未知原因")) });
    });
    function k(v) {
      return w.value.segments.filter((S) => Je(w.value, S.speakerLabel) === v).length;
    }
    function x(v) {
      return v.objection ? "warn" : v.status === "done" ? "ok" : v.status === "cancelled" ? "muted" : v.status === "to_accept" ? "brand" : "muted";
    }
    const H = e.computed(() => {
      if (!o.value) return [];
      const v = o.value.confirm, S = [
        { key: "minutes", title: t.t("纪要内容") },
        { key: "confirm", title: t.t("发言确认"), extra: v?.total ? `${v.done}/${v.total}` : "" },
        { key: "files", title: t.t("文件与处理记录") }
      ];
      return (w.value.plan || ["pending_owner", "plan_confirm", "dispatched"].includes(w.value.status)) && S.push({ key: "plan", title: t.t("执行方案") }), (w.value.status === "dispatched" || o.value?.tasks.length) && S.push({ key: "tasks", title: t.t("关联任务"), extra: o.value?.tasks.length ? String(o.value.tasks.length) : "" }), S;
    });
    e.watch(H, (v) => {
      v.length && !v.some((S) => S.key === B.value) && (B.value = "minutes");
    });
    const de = e.ref(!1), X = e.computed(() => !!o.value && o.value.my.isHost && o.value.projectStatus === "active" && (o.value.meeting.status === "pending_confirm" || o.value.meeting.status === "pending_review"));
    e.watch(() => o.value?.meeting.status, (v, S) => {
      !de.value || !S || v === S || (S === "pending_assign" || !(v === "pending_confirm" || v === "pending_review")) && (de.value = !1);
    }), e.watch(() => i.meetingId, () => {
      de.value = !1;
    });
    const L = e.computed(() => {
      const v = T.value;
      return !v || !X.value ? v : { ...v, actions: [...v.actions, { key: "openSpeakers", label: t.t("更正发言人"), kind: "plain" }] };
    }), T = e.computed(() => {
      const v = o.value;
      if (!v) return null;
      const S = v.meeting, G = v.my, ue = W(S.hostId), De = v.projectStatus !== "active", P = (ie, ve, Ee = "primary") => De ? [] : [{ key: ie, label: ve, kind: Ee }], ee = (ie, ve) => ({ tone: "muted", icon: "ri-time-line", title: ie, desc: ve, actions: [] });
      switch (S.status) {
        case "pending_upload":
          return G.isHost ? { tone: "warn", icon: "ri-upload-cloud-2-line", title: t.t("上传会议文件，开始转写和整理"), desc: t.t("录音、录屏、文字记录都支持；优先上传录音或录屏，能按声纹自动认出发言人"), actions: P("pick", t.t("选择文件")) } : ee(t.t("等待主持人 {name} 上传会议文件", { name: ue }));
        case "processing": {
          const ie = v.queue?.ahead || 0, ve = G.isHost && v.can?.cancel ? P("cancel", t.t("取消处理"), "plain") : [];
          return S.process?.queued || ie > 0 ? { tone: "muted", icon: "ri-time-line", title: t.t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, ie) }), desc: t.t("同一时间只处理一场会议，轮到了自动开始"), actions: ve } : { tone: "brand", icon: "ri-loader-4-line spin", title: t.t("正在处理：{stage}", { stage: ot[V.value] }), desc: t.t("完成后自动通知每位发言人确认本人发言"), actions: ve };
        }
        case "failed":
          return G.isHost ? { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败"), desc: be(S.process?.error), actions: P("retry", t.t("重试")) } : { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败，等待主持人 {name} 重试", { name: ue }), desc: be(S.process?.error), actions: [] };
        case "pending_assign": {
          const ie = S.speakers.filter((ve) => !ve.personId && !ve.kind).length;
          return G.isHost ? { tone: "warn", icon: "ri-user-search-line", title: t.t("有 {n} 位发言人没认出来，请先指认", { n: ie }), desc: t.t("试听片段后从参会人里选人；客户、嘉宾标「外部人员」，杂音标「无效」；全部指认完自动进入发言确认"), actions: P("openSpeakers", t.t("指认发言人")) } : ee(t.t("等待主持人 {name} 指认发言人", { name: ue }));
        }
        case "pending_confirm": {
          const ie = v.confirm;
          if (A.value?.status === "pending") {
            const ve = S.segments.filter((qe) => G.myLabels.includes(qe.speakerLabel) || Je(S, qe.speakerLabel) === C.value).length, Ee = A.value.returnedAt ? t.t("主持人退回了你的发言：{note}。改完后重新确认。", { note: A.value.returnNote || t.t("（没有写原因）") }) : "";
            return { tone: Ee ? "warn" : "brand", icon: "ri-chat-check-line", title: t.t("请核对你的 {n} 段发言", { n: ve }), desc: Ee || t.t("在「发言确认」里核对，有误直接修改；没问题就点「确认我的发言」"), actions: P("confirm", t.t("确认我的发言")) };
          }
          return A.value?.status === "confirmed" ? { tone: "ok", icon: "ri-check-double-line", title: t.t("你已确认本人发言"), desc: t.t("其他发言人确认中（{a}/{b}），全部确认后进入主持人终审", { a: ie.done, b: ie.total }), actions: [] } : { tone: "brand", icon: "ri-chat-check-line", title: t.t("发言人确认中 {a}/{b}", { a: ie.done, b: ie.total }), desc: G.isHost ? t.t("全部确认后自动进入你的终审；超时未确认的系统自动催办") : t.t("全部确认后进入主持人终审"), actions: B.value === "confirm" ? [] : [{ key: "goConfirm", label: t.t("查看确认进度"), kind: "soft" }] };
        }
        case "pending_review":
          return G.isHost ? { tone: "brand", icon: "ri-check-line", title: t.t("{n} 位发言人已全部确认，等你终审", { n: v.confirm.total }), desc: t.t("可直接修改任意段落，或把某段退回给指定发言人（只有被退回的人需要重新确认）"), actions: P("approve", t.t("审核通过")) } : ee(t.t("发言人已全部确认，等待主持人 {name} 终审", { name: ue }));
        case "finalized":
          return G.isHost ? {
            tone: "ok",
            icon: "ri-file-shield-2-line",
            title: t.t("纪要已定稿，下一步：是否生成任务？"),
            desc: S.decisions.length ? t.t("AI 识别出 {n} 项决议事项；选「生成任务」由 AI 拆成执行方案，再由你指定任务负责人", { n: S.decisions.length }) : t.t("没有识别到决议事项，一般选「无需生成任务」结束会议"),
            actions: De ? [] : [{ key: "generate", label: t.t("生成任务"), kind: "primary" }, { key: "none", label: t.t("无需生成任务"), kind: "plain" }]
          } : ee(t.t("纪要已定稿，等待主持人 {name} 选择是否生成任务", { name: ue }));
        case "ended":
          return { tone: "muted", icon: "ri-flag-line", title: t.t("会议已结束（无需生成任务）"), desc: S.finalizedAt ? t.t("纪要于 {t} 定稿", { t: Oe(S.finalizedAt) }) : "", actions: [] };
        case "pending_owner":
          return G.isHost ? { tone: "brand", icon: "ri-user-star-line", title: t.t("执行方案已生成，请指定任务负责人"), desc: t.t("任务负责人负责确认方案；确认后自动下发给各部门负责人"), actions: B.value === "plan" ? [] : P("goPlan", t.t("去指定")) } : ee(t.t("执行方案已生成，等待主持人 {name} 指定任务负责人", { name: ue }));
        case "plan_confirm":
          return G.isPlanOwner ? { tone: "brand", icon: "ri-file-list-3-line", title: t.t("请确认执行方案"), desc: t.t("可以编辑任务、增删、设完成时间；确认后按部门下发给第一负责人"), actions: B.value === "plan" ? [] : P("goPlan", t.t("去确认方案")) } : ee(t.t("等待任务负责人 {name} 确认方案", { name: (S.plan?.ownerIds?.length ? S.plan.ownerIds : S.plan?.ownerId ? [S.plan.ownerId] : []).map((ie) => W(ie)).filter(Boolean).join(t.t("、")) }));
        case "dispatched":
          return { tone: "ok", icon: "ri-send-plane-line", title: t.t("已派发 {n} 项任务", { n: v.tasks.length || S.taskIds.length }), desc: t.t("各部门负责人接收后开始执行，进度在「任务」里跟进"), actions: B.value === "tasks" ? [] : [{ key: "goTasks", label: t.t("查看关联任务"), kind: "soft" }] };
        default:
          return null;
      }
    });
    async function Y() {
      const v = i.meetingId;
      try {
        const S = await ne("meeting.get", { id: v });
        if (v !== i.meetingId) return;
        o.value = S, d.value = "", S?.meeting?.status !== "processing" && (g.value = null);
      } catch (S) {
        d.value = se.errorMessage(S);
      }
    }
    function re() {
      Y(), m("changed");
    }
    let me = null;
    function ye() {
      me && clearTimeout(me), me = setTimeout(() => {
        me = null, Y();
      }, 300);
    }
    async function he(v) {
      if (!(!o.value || r.value)) {
        r.value = "exportAudio", d.value = "";
        try {
          const S = await ne("meeting.exportAudio", { id: o.value.meeting.id, ...v ? { fileId: v } : {} });
          S && a.success(t.t("已导出：{name}", { name: S.name }));
        } catch (S) {
          d.value = se.errorMessage(S), a.error(se.errorMessage(S));
        } finally {
          r.value = "";
        }
      }
    }
    async function Ve(v) {
      r.value = "approve", d.value = "", B.value = "minutes";
      try {
        const S = await ne("meeting.minutes.reorganize", { id: v });
        a.success(S?.note || t.t("纪要已重新整理，请核对后再审核通过")), await Y(), m("changed");
      } catch (S) {
        d.value = se.errorMessage(S), a.error(se.errorMessage(S));
      } finally {
        r.value = "";
      }
    }
    async function Se(v) {
      if (v === "goPlan") {
        B.value = "plan";
        return;
      }
      if (v === "goTasks") {
        B.value = "tasks";
        return;
      }
      if (v === "openSpeakers") {
        de.value = !0;
        return;
      }
      if (v === "goConfirm") {
        Be("confirm");
        return;
      }
      if (!o.value || r.value) return;
      const S = o.value.meeting.id, G = o.value.my.confirmRev;
      if (v === "approve") {
        if (o.value.meeting.minutesStale) {
          const ue = await So();
          if (ue === null) return;
          if (ue === "reorganize") {
            await Ve(S);
            return;
          }
        } else if (!await He(t.t("审核通过后纪要锁定，不能再改，并通知全部参会人。确定通过？"))) return;
      }
      if (!(v === "none" && !await He(t.t("确定无需生成任务？会议将直接结束。"))) && !(v === "reprocess" && !await He(t.t("用当前的转写模型把这场会议重新转写一遍？成功后发言人识别、确认状态和对纪要的修改都会换成新结果、重新走确认；重转失败或取消会保留现在的结果。"))) && !(v === "cancel" && !await He(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。")))) {
        r.value = v, d.value = "";
        try {
          v === "pick" ? await ne("meeting.pickFiles", { id: S }) && a.success(t.t("文件已上传，开始处理")) : v === "retry" ? await ne("meeting.retry", { id: S }) : v === "reprocess" ? (await ne("meeting.reprocess", { id: S }), a.success(t.t("已开始重新转写"))) : v === "cancel" ? (await ne("meeting.process.cancel", { id: S }), a.success(t.t("已取消处理"))) : v === "confirm" ? (await ne("meeting.confirm", { id: S, ...typeof G == "number" ? { rev: G } : {} }), a.success(t.t("已确认你的发言"))) : v === "approve" ? (await ne("meeting.review.approve", { id: S }), a.success(t.t("纪要已定稿，已通知参会人"))) : v === "generate" ? (await ne("meeting.decide", { id: S, decision: "generate" }), a.success(t.t("执行方案已生成，下一步指定任务负责人")), B.value = "plan") : v === "none" && await ne("meeting.decide", { id: S, decision: "none" }), await Y(), m("changed");
        } catch (ue) {
          if (d.value = se.errorMessage(ue), a.error(se.errorMessage(ue)), v === "confirm") {
            const De = se.errorMessage(ue);
            Y().then(() => {
              d.value = De;
            });
          }
        } finally {
          r.value = "";
        }
      }
    }
    async function ge(v, S) {
      if (!o.value || r.value) return;
      const G = W(v), ue = await c.prompt({
        title: S === "skip" ? t.t("跳过确认") : t.t("代为确认"),
        message: S === "skip" ? t.t("跳过 {name} 的确认（已离职）？可以写一句原因（可不填）：", { name: G }) : t.t("代 {name}（已离职）确认发言？请先核对过他的发言。可以写一句说明（可不填）：", { name: G }),
        confirmLabel: S === "skip" ? t.t("跳过") : t.t("代为确认")
      });
      if (ue !== null) {
        r.value = "proxy", d.value = "";
        try {
          await ne("meeting.confirm.proxy", { id: o.value.meeting.id, personId: v, mode: S, note: ue.trim() }), a.success(S === "skip" ? t.t("已跳过 {name}", { name: G }) : t.t("已代 {name} 确认", { name: G })), await Y(), m("changed");
        } catch (De) {
          d.value = se.errorMessage(De);
        } finally {
          r.value = "";
        }
      }
    }
    let Te = !1, Ie = !1;
    e.watch(() => i.focus?.seq, () => {
      const v = i.focus;
      if (!v) return;
      const S = ["minutes", "confirm", "files", "plan", "tasks"], G = (De) => De === "transcript" ? "confirm" : De && S.includes(De) ? De : null, ue = G(v.tab) ?? G(v.anchor);
      ue && (B.value = ue, Te = !0), v.anchor && !G(v.anchor) && (B.value = "confirm", Te = !0, u.value = v.anchor, p.value = v.seq);
    }, { immediate: !0 }), e.watch(o, (v) => {
      !v || Ie || (Ie = !0, !Te && (B.value = v.meeting.status === "pending_confirm" && A.value?.status === "pending" ? "confirm" : "minutes"));
    }), e.watch(() => i.meetingId, () => {
      Ie = !1, Te = !1;
    });
    function Be(v) {
      B.value = v, Te = !0;
    }
    e.watch(() => sn(o.value, C.value), (v) => {
      v && m("role", v);
    }, { immediate: !0 });
    let we = null;
    e.watch(() => o.value?.meeting.status === "processing", (v) => {
      v && !we && (we = setInterval(() => {
        j.value = Date.now();
      }, 1e3)), !v && we && (clearInterval(we), we = null);
    }, { immediate: !0 });
    let q = null;
    return e.onMounted(() => {
      Y(), q = Re((v) => {
        if (v?.type === "changed") {
          (v.scope === "all" || v.scope === "meeting" && (!v.id || v.id === i.meetingId)) && ye();
          return;
        }
        v?.type !== "process" || v.meetingId !== i.meetingId || (g.value = { stage: v.stage, progress: v.progress, text: v.text, at: Date.now() }, j.value = Date.now(), (v.stage === "done" || o.value && o.value.meeting.status !== "processing") && Y());
      });
    }), e.onBeforeUnmount(() => {
      q?.(), me && clearTimeout(me), we && clearInterval(we), y && clearInterval(y);
    }), s({ refresh: Y }), (v, S) => (e.openBlock(), e.createElementBlock("section", Pd, [
      d.value && !o.value ? (e.openBlock(), e.createElementBlock("p", Od, [
        S[8] || (S[8] = e.createElementVNode(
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
            onClick: Y
          },
          e.toDisplayString(v.$t("重试")),
          1
          /* TEXT */
        )
      ])) : o.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Ud, [
        S[9] || (S[9] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(v.$t("正在加载会议…")),
          1
          /* TEXT */
        )
      ])),
      o.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 顶部：标题 + 状态 + 环节进度（sticky：滚动时一直看得见） "),
          e.createElementVNode("div", Rd, [
            e.createElementVNode("div", qd, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(w.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["ss-chip", h.value]),
                  "data-test": "mm-meeting-status"
                },
                e.toDisplayString($.value),
                3
                /* TEXT, CLASS */
              ),
              S[11] || (S[11] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ol", Hd, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(gl), (G, ue) => (e.openBlock(), e.createElementBlock("li", {
                    key: G.key,
                    class: e.normalizeClass({ done: ue < R.value || w.value.status === "dispatched" && ue === R.value, cur: ue === R.value && w.value.status !== "dispatched", bad: ue === R.value && w.value.status === "failed" }),
                    "data-test": `mm-step-${G.key}`
                  }, [
                    S[10] || (S[10] = e.createElementVNode(
                      "i",
                      { class: "mm-steps__dot" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(G.label),
                      1
                      /* TEXT */
                    )
                  ], 10, Kd))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ]),
            w.value.status === "processing" ? (e.openBlock(), e.createElementBlock("div", Wd, [
              e.createElementVNode("span", Gd, [
                e.createElementVNode(
                  "i",
                  {
                    style: e.normalizeStyle({ width: `${E.value}%` })
                  },
                  null,
                  4
                  /* STYLE */
                )
              ]),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(v.$t("处理中 · {stage} {p}%", { stage: e.unref(ot)[V.value], p: E.value })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("div", Yd, [
            e.createElementVNode("p", Jd, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(o.value.projectName),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(e.unref(Oe)(w.value.time)),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(v.$t("主持人 {name}", { name: W(w.value.hostId) })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(I.value),
                1
                /* TEXT */
              ),
              w.value.durationSec ? (e.openBlock(), e.createElementBlock(
                "span",
                Qd,
                e.toDisplayString(e.unref(Xl)(w.value.durationSec)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createCommentVNode(" 参会人（2026-12-02 从右栏挪到基本信息这一行）：主持人排第一、带圈；多了收成「+N」 "),
            e.createElementVNode("div", Xd, [
              e.createElementVNode("span", Zd, [
                e.createTextVNode(
                  e.toDisplayString(v.$t("参会人 {n}", { n: w.value.attendeeIds.length })),
                  1
                  /* TEXT */
                ),
                ce.value ? (e.openBlock(), e.createElementBlock(
                  "small",
                  xd,
                  " · " + e.toDisplayString(ce.value),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("span", {
                class: "mm-avatars",
                role: "list",
                "aria-label": v.$t("参会人")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(Q.value, (G) => (e.openBlock(), e.createElementBlock("span", {
                    key: G,
                    role: "listitem",
                    class: e.normalizeClass(["mm-av sm", { host: G === w.value.hostId }]),
                    style: e.normalizeStyle({ background: e.unref(fe)(W(G)).color }),
                    title: G === w.value.hostId ? v.$t("{name}（主持人）", { name: W(G) }) : W(G)
                  }, e.toDisplayString(e.unref(fe)(W(G)).text), 15, tm))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                oe.value.length ? (e.openBlock(), e.createElementBlock("span", {
                  key: 0,
                  role: "listitem",
                  class: "mm-av sm more",
                  title: oe.value.map((G) => W(G)).join(e.unref(t.t)("、")),
                  "data-test": "mm-meeting-attendees-more"
                }, "+" + e.toDisplayString(oe.value.length), 9, lm)) : e.createCommentVNode("v-if", !0)
              ], 8, em)
            ])
          ]),
          o.value.projectStatus !== "active" ? (e.openBlock(), e.createElementBlock("p", nm, [
            S[12] || (S[12] = e.createElementVNode(
              "i",
              { class: "ri-lock-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(o.value.projectStatus === "archived" ? v.$t("项目已归档，会议只读") : v.$t("项目结项中，会议只读")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 当前环节的操作横幅 "),
          L.value ? (e.openBlock(), e.createElementBlock(
            "div",
            {
              key: 1,
              class: e.normalizeClass(["mm-banner", L.value.tone]),
              "data-test": "mm-meeting-banner"
            },
            [
              e.createElementVNode("span", am, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(L.value.icon)
                  },
                  null,
                  2
                  /* CLASS */
                )
              ]),
              e.createElementVNode("div", om, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(L.value.title),
                  1
                  /* TEXT */
                ),
                L.value.desc ? (e.openBlock(), e.createElementBlock(
                  "small",
                  sm,
                  e.toDisplayString(L.value.desc),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              L.value.actions.length ? (e.openBlock(), e.createElementBlock("div", rm, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(L.value.actions, (G) => (e.openBlock(), e.createElementBlock("button", {
                    key: G.key,
                    type: "button",
                    class: e.normalizeClass(["mm-btn", G.kind]),
                    disabled: !!r.value,
                    "data-test": `mm-action-${G.key}`,
                    onClick: (ue) => Se(G.key)
                  }, [
                    r.value === G.key ? (e.openBlock(), e.createElementBlock("i", cm)) : e.createCommentVNode("v-if", !0),
                    e.createTextVNode(
                      e.toDisplayString(G.label),
                      1
                      /* TEXT */
                    )
                  ], 10, im))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0)
            ],
            2
            /* CLASS */
          )) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 指认 / 更正发言人：从提示条右侧按钮打开的弹窗（不再内嵌在纪要内容里） "),
          de.value ? (e.openBlock(), e.createBlock(cr, {
            key: 2,
            detail: o.value,
            onChanged: re,
            onClose: S[0] || (S[0] = (G) => de.value = !1)
          }, null, 8, ["detail"])) : e.createCommentVNode("v-if", !0),
          ae.value ? (e.openBlock(), e.createElementBlock("p", dm, [
            S[13] || (S[13] = e.createElementVNode(
              "i",
              { class: "ri-history-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(ae.value),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          D.value ? (e.openBlock(), e.createElementBlock("p", mm, [
            S[14] || (S[14] = e.createElementVNode(
              "i",
              { class: "ri-user-unfollow-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(D.value),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          F.value ? (e.openBlock(), e.createElementBlock("p", um, [
            S[15] || (S[15] = e.createElementVNode(
              "i",
              { class: "ri-user-shared-2-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(F.value),
              1
              /* TEXT */
            ),
            B.value !== "confirm" ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-link",
                onClick: S[1] || (S[1] = (G) => Be("confirm"))
              },
              e.toDisplayString(v.$t("去处理")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0),
          b.value ? (e.openBlock(), e.createElementBlock("p", pm, [
            S[16] || (S[16] = e.createElementVNode(
              "i",
              { class: "ri-loader-4-line spin" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(b.value),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          d.value ? (e.openBlock(), e.createElementBlock("p", vm, [
            S[17] || (S[17] = e.createElementVNode(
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
          e.createElementVNode("nav", km, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(H.value, (G) => (e.openBlock(), e.createElementBlock("button", {
                key: G.key,
                type: "button",
                role: "tab",
                class: e.normalizeClass({ on: B.value === G.key }),
                "aria-selected": B.value === G.key,
                "data-test": `mm-dtab-${G.key}`,
                onClick: (ue) => Be(G.key)
              }, [
                e.createTextVNode(
                  e.toDisplayString(G.title),
                  1
                  /* TEXT */
                ),
                G.extra ? (e.openBlock(), e.createElementBlock(
                  "span",
                  ym,
                  e.toDisplayString(G.extra),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, gm))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", fm, [
            e.createElementVNode("div", $m, [
              e.createCommentVNode(" 纪要内容 "),
              B.value === "minutes" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  w.value.status === "pending_upload" || w.value.status === "processing" || w.value.status === "failed" ? (e.openBlock(), e.createBlock(ns, {
                    key: 0,
                    detail: o.value,
                    live: g.value,
                    now: j.value,
                    "wait-from": z.value,
                    onChanged: re,
                    onLog: S[2] || (S[2] = (G) => B.value = "files"),
                    onWait: S[3] || (S[3] = (G) => z.value = Date.now())
                  }, null, 8, ["detail", "live", "now", "wait-from"])) : e.createCommentVNode("v-if", !0),
                  e.createCommentVNode(" 纪要内容 = 决议 + 摘要 + 议题（2026-12-02 决议、摘要从右栏挪进来） "),
                  w.value.segments.length || !["pending_upload", "processing", "failed"].includes(w.value.status) ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createVNode(Ar, {
                        detail: o.value,
                        wide: "",
                        onChanged: re
                      }, null, 8, ["detail"]),
                      e.createVNode(dl, {
                        view: "topics",
                        detail: o.value,
                        onChanged: re
                      }, null, 8, ["detail"])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0)
                ],
                64
                /* STABLE_FRAGMENT */
              )) : B.value === "confirm" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 1 },
                [
                  e.createCommentVNode(" 发言确认 "),
                  e.createCommentVNode(" 发言确认 = 确认进度 + 发言（我的 / 全部、对照转写原文、按发言导出录音）——2026-12-02 合并了原「转写原文」页签 "),
                  e.createElementVNode("div", Nm, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(v.$t("确认进度")),
                      1
                      /* TEXT */
                    ),
                    ce.value ? (e.openBlock(), e.createElementBlock(
                      "span",
                      Vm,
                      e.toDisplayString(ce.value),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0)
                  ]),
                  w.value.confirmations.length ? (e.openBlock(), e.createElementBlock("div", bm, [
                    e.createElementVNode("table", hm, [
                      e.createElementVNode("thead", null, [
                        e.createElementVNode("tr", null, [
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(v.$t("发言人")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(v.$t("部门")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            _m,
                            e.toDisplayString(v.$t("发言段数")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(v.$t("状态")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(v.$t("确认时间")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(v.$t("催办")),
                            1
                            /* TEXT */
                          )
                        ])
                      ]),
                      e.createElementVNode("tbody", null, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(w.value.confirmations, (G) => (e.openBlock(), e.createElementBlock("tr", {
                            key: G.personId,
                            "data-test": `mm-confirm-${G.personId}`
                          }, [
                            e.createElementVNode("td", null, [
                              e.createElementVNode("span", wm, [
                                e.createElementVNode(
                                  "span",
                                  {
                                    class: "mm-av sm",
                                    style: e.normalizeStyle({ background: e.unref(fe)(W(G.personId)).color })
                                  },
                                  e.toDisplayString(e.unref(fe)(W(G.personId)).text),
                                  5
                                  /* TEXT, STYLE */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(W(G.personId)),
                                  1
                                  /* TEXT */
                                )
                              ]),
                              o.value.names[G.personId]?.left ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Sm,
                                e.toDisplayString(v.$t("已离职")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0)
                            ]),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(o.value.names[G.personId]?.deptName || "-"),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              Dm,
                              e.toDisplayString(k(G.personId)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", null, [
                              G.status === "confirmed" && G.proxy ? (e.openBlock(), e.createElementBlock("span", {
                                key: 0,
                                class: "ss-chip ok",
                                title: v.$t("{name} 于 {t} 操作", { name: W(G.proxy.by), t: e.unref(Oe)(G.proxy.at) })
                              }, e.toDisplayString(G.proxy.mode === "skip" ? v.$t("已跳过（离职）") : v.$t("主持人代确认")), 9, Cm)) : G.status === "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Tm,
                                e.toDisplayString(v.$t("已确认")),
                                1
                                /* TEXT */
                              )) : G.returnedAt ? (e.openBlock(), e.createElementBlock("span", {
                                key: 2,
                                class: "ss-chip bad",
                                title: G.returnNote || ""
                              }, e.toDisplayString(v.$t("被退回")), 9, Im)) : (e.openBlock(), e.createElementBlock(
                                "span",
                                Mm,
                                e.toDisplayString(v.$t("未确认")),
                                1
                                /* TEXT */
                              )),
                              G.returnedAt && G.returnNote && G.status !== "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "small",
                                Am,
                                e.toDisplayString(G.returnNote),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              G.proxy?.note ? (e.openBlock(), e.createElementBlock(
                                "small",
                                zm,
                                e.toDisplayString(G.proxy.note),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              U(G) ? (e.openBlock(), e.createElementBlock("span", jm, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!r.value,
                                  "data-test": `mm-proxy-confirm-${G.personId}`,
                                  onClick: (ue) => ge(G.personId, "confirm")
                                }, e.toDisplayString(v.$t("代为确认")), 9, Lm),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!r.value,
                                  "data-test": `mm-proxy-skip-${G.personId}`,
                                  onClick: (ue) => ge(G.personId, "skip")
                                }, e.toDisplayString(v.$t("跳过")), 9, Fm)
                              ])) : e.createCommentVNode("v-if", !0)
                            ]),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(G.confirmedAt ? e.unref(Oe)(G.confirmedAt) : "-"),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(G.remindedAt ? v.$t("已催办 {t}", { t: e.unref(Oe)(G.remindedAt) }) : "-"),
                              1
                              /* TEXT */
                            )
                          ], 8, Bm))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Em,
                    e.toDisplayString(v.$t("转写和发言人识别完成后，这里显示每位发言人的确认状态")),
                    1
                    /* TEXT */
                  )),
                  w.value.confirmations.length ? (e.openBlock(), e.createElementBlock(
                    "small",
                    Pm,
                    e.toDisplayString(v.$t("超过 {h} 小时未确认，系统自动催办（只提醒，不改状态）；全员确认后自动进入主持人终审。", { h: M.value })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode("div", Om, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(v.$t("发言")),
                      1
                      /* TEXT */
                    )
                  ]),
                  w.value.segments.length ? (e.openBlock(), e.createBlock(dl, {
                    key: 4,
                    view: "speeches",
                    detail: o.value,
                    anchor: u.value,
                    "anchor-seq": p.value,
                    onChanged: re
                  }, null, 8, ["detail", "anchor", "anchor-seq"])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Um,
                    e.toDisplayString(v.$t("还没有转写内容")),
                    1
                    /* TEXT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : B.value === "files" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 2 },
                [
                  e.createCommentVNode(" 文件与处理记录 "),
                  e.createElementVNode("div", Rm, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(v.$t("上传的文件")),
                      1
                      /* TEXT */
                    ),
                    S[18] || (S[18] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    o.value.my.isHost && o.value.projectStatus === "active" && (w.value.status === "pending_upload" || w.value.status === "failed") ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!r.value,
                      onClick: S[4] || (S[4] = (G) => Se("pick"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(r.value === "pick" ? "ri-loader-4-line spin" : "ri-upload-2-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(v.$t("上传文件")),
                        1
                        /* TEXT */
                      )
                    ], 8, qm)) : e.createCommentVNode("v-if", !0),
                    K.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!r.value,
                      "data-test": "mm-files-export-audio",
                      onClick: S[5] || (S[5] = (G) => he())
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(r.value === "exportAudio" ? "ri-loader-4-line spin" : "ri-download-2-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(v.$t("导出录音")),
                        1
                        /* TEXT */
                      )
                    ], 8, Hm)) : e.createCommentVNode("v-if", !0),
                    J.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 2,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!r.value,
                      "data-test": "mm-reprocess",
                      title: v.$t("换了更准的转写模型后，用现在的模型把这场会议重新转写一遍"),
                      onClick: S[6] || (S[6] = (G) => Se("reprocess"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(r.value === "reprocess" ? "ri-loader-4-line spin" : "ri-refresh-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(v.$t("用当前模型重新转写")),
                        1
                        /* TEXT */
                      )
                    ], 8, Km)) : e.createCommentVNode("v-if", !0)
                  ]),
                  w.value.files.length ? (e.openBlock(), e.createElementBlock("div", Gm, [
                    e.createElementVNode("table", Ym, [
                      e.createElementVNode("thead", null, [
                        e.createElementVNode("tr", null, [
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(v.$t("文件")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(v.$t("类型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            Jm,
                            e.toDisplayString(v.$t("大小")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(v.$t("上传时间")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(v.$t("操作")),
                            1
                            /* TEXT */
                          )
                        ])
                      ]),
                      e.createElementVNode("tbody", null, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(w.value.files, (G) => (e.openBlock(), e.createElementBlock("tr", {
                            key: G.id
                          }, [
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(G.name),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(e.unref(xt)[G.kind] || G.kind),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              Qm,
                              e.toDisplayString(e.unref(Ql)(G.size)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(e.unref(Oe)(G.uploadedAt)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", null, [
                              G.path ? (e.openBlock(), e.createElementBlock("button", {
                                key: 0,
                                type: "button",
                                class: "ss-link",
                                disabled: !!r.value,
                                "data-test": `mm-file-export-${G.id}`,
                                onClick: (ue) => he(G.id)
                              }, e.toDisplayString(v.$t("导出")), 9, Xm)) : (e.openBlock(), e.createElementBlock("span", Zm, "-"))
                            ])
                          ]))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Wm,
                    e.toDisplayString(v.$t("还没有上传文件")),
                    1
                    /* TEXT */
                  )),
                  e.createElementVNode("div", xm, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(v.$t("处理记录")),
                      1
                      /* TEXT */
                    ),
                    w.value.process ? (e.openBlock(), e.createElementBlock("span", eu, [
                      e.createTextVNode(
                        e.toDisplayString(v.$t("{stage} · {p}%", { stage: e.unref(ot)[w.value.process.stage], p: Math.round(w.value.process.progress || 0) })),
                        1
                        /* TEXT */
                      ),
                      w.value.process.finishedAt ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createTextVNode(
                            " · " + e.toDisplayString(v.$t("完成于 {t}", { t: e.unref(Oe)(w.value.process.finishedAt) })),
                            1
                            /* TEXT */
                          )
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : e.createCommentVNode("v-if", !0)
                    ])) : e.createCommentVNode("v-if", !0),
                    S[19] || (S[19] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    o.value.my.isHost && o.value.projectStatus === "active" && w.value.status === "failed" ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm primary",
                      disabled: !!r.value,
                      "data-test": "mm-files-retry",
                      onClick: S[7] || (S[7] = (G) => Se("retry"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(r.value === "retry" ? "ri-loader-4-line spin" : "ri-restart-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(v.$t("重试")),
                        1
                        /* TEXT */
                      )
                    ], 8, tu)) : e.createCommentVNode("v-if", !0)
                  ]),
                  w.value.process?.error ? (e.openBlock(), e.createElementBlock("p", lu, [
                    S[20] || (S[20] = e.createElementVNode(
                      "i",
                      { class: "ri-error-warning-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(e.unref(be)(w.value.process.error, v.$t("处理失败"))),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0),
                  w.value.process?.log?.length ? (e.openBlock(), e.createElementBlock("ol", au, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(w.value.process.log, (G, ue) => (e.openBlock(), e.createElementBlock("li", { key: ue }, [
                        e.createElementVNode(
                          "time",
                          null,
                          e.toDisplayString(e.unref(Oe)(G.at)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(G.text),
                          1
                          /* TEXT */
                        )
                      ]))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    nu,
                    e.toDisplayString(v.$t("还没有处理记录")),
                    1
                    /* TEXT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : B.value === "plan" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 3 },
                [
                  e.createCommentVNode(" 执行方案 "),
                  e.createVNode(Fd, {
                    detail: o.value,
                    onChanged: re
                  }, null, 8, ["detail"])
                ],
                2112
                /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
              )) : B.value === "tasks" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 4 },
                [
                  e.createCommentVNode(" 关联任务 "),
                  o.value.tasks.length ? (e.openBlock(), e.createElementBlock("ul", su, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(o.value.tasks, (G) => (e.openBlock(), e.createElementBlock("li", {
                        key: G.id,
                        onClick: (ue) => e.unref(Ce)({ kind: "task", id: G.id })
                      }, [
                        e.createElementVNode("div", iu, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(G.title),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(G.deptName) + " · " + e.toDisplayString(G.assigneeName) + " · " + e.toDisplayString(v.$t("截止 {d}", { d: G.due })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("span", cu, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass({ bad: G.overdue }),
                              style: e.normalizeStyle({ width: `${Math.max(0, Math.min(100, G.percent || 0))}%` })
                            },
                            null,
                            6
                            /* CLASS, STYLE */
                          )
                        ]),
                        e.createElementVNode(
                          "small",
                          du,
                          e.toDisplayString(Math.round(G.percent || 0)) + "%",
                          1
                          /* TEXT */
                        ),
                        G.overdue ? (e.openBlock(), e.createElementBlock(
                          "span",
                          mu,
                          e.toDisplayString(v.$t("逾期 {n} 天", { n: G.overdueDays })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode(
                          "span",
                          {
                            class: e.normalizeClass(["ss-chip", x(G)])
                          },
                          e.toDisplayString(e.unref(yl)(G.objection) || e.unref(st)[G.status]),
                          3
                          /* TEXT, CLASS */
                        ),
                        S[21] || (S[21] = e.createElementVNode(
                          "i",
                          {
                            class: "ri-arrow-right-s-line",
                            "aria-hidden": "true"
                          },
                          null,
                          -1
                          /* CACHED */
                        ))
                      ], 8, ru))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    ou,
                    e.toDisplayString(v.$t("这场会议还没有派发任务")),
                    1
                    /* TEXT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ])
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), pu = /* @__PURE__ */ pe(uu, [["__scopeId", "data-v-6d1a258d"]]), vu = ["aria-label"], ku = { class: "mm-cd" }, gu = { class: "mm-cd__head" }, yu = ["title"], fu = { class: "mm-cd__body" }, $u = {
  key: 0,
  class: "ss-note danger"
}, Nu = {
  key: 1,
  class: "ss-note warn"
}, Vu = { class: "ss-field" }, Eu = { value: "" }, bu = ["value"], hu = { class: "ss-field" }, _u = ["placeholder"], Bu = { class: "mm-cd__row" }, wu = { class: "ss-field" }, Su = { class: "ss-field" }, Du = {
  class: "mm-cd__seg",
  role: "radiogroup"
}, Cu = ["aria-checked", "data-test", "onClick"], Tu = { class: "ss-field" }, Iu = { class: "ss-muted" }, Mu = { class: "ss-field" }, Au = { class: "ss-muted" }, zu = {
  key: 0,
  class: "mm-cd__chips"
}, ju = ["title", "onClick"], Lu = { class: "mm-cd__picker" }, Fu = { class: "mm-cd__search" }, Pu = ["placeholder"], Ou = { class: "mm-cd__groups" }, Uu = { class: "mm-cd__ghead" }, Ru = ["onClick"], qu = ["data-test"], Hu = ["checked", "disabled", "onChange"], Ku = {
  key: 0,
  class: "mm-cd__none"
}, Wu = { class: "ss-muted" }, Gu = {
  key: 2,
  class: "ss-note danger"
}, Yu = { class: "mm-cd__foot" }, Ju = { class: "ss-muted" }, Qu = ["disabled"], Xu = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingCreateDialog",
  props: {
    projectId: {}
  },
  emits: ["close", "created"],
  setup(l, { emit: s }) {
    const n = l, i = s, m = ["offline", "tencent", "zoom"], a = $e.useNotificationStore(), c = e.ref([]), o = e.ref({ depts: [], people: [] }), d = e.ref(!1), r = e.ref(""), N = e.ref(""), f = e.ref(!1), y = e.ref(""), b = e.ref(/* @__PURE__ */ new Set());
    function B() {
      const h = /* @__PURE__ */ new Date();
      return h.setMinutes(0, 0, 0), h.setHours(h.getHours() + 1), h.getTime();
    }
    const u = e.reactive({
      projectId: n.projectId || "",
      title: "",
      time: Yl(B()),
      source: "offline",
      hostId: ke.value?.me?.person?.id || ""
    }), p = e.computed(() => Nl(o.value, y.value)), g = e.computed(() => {
      const h = new Set(b.value);
      return u.hostId && h.add(u.hostId), o.value.people.filter(($) => h.has($.id));
    }), j = e.computed(() => g.value.length);
    function z(h) {
      if (h === u.hostId) return;
      const $ = new Set(b.value);
      $.has(h) ? $.delete(h) : $.add(h), b.value = $;
    }
    function w(h) {
      const $ = new Set(b.value), V = h.every((E) => $.has(E.id));
      for (const E of h)
        E.id !== u.hostId && (V ? $.delete(E.id) : $.add(E.id));
      b.value = $;
    }
    function C() {
      f.value || i("close");
    }
    function M(h) {
      h.key === "Escape" && C();
    }
    async function R() {
      if (f.value) return;
      N.value = "";
      const h = Jl(u.time);
      if (!u.projectId) {
        N.value = t.t("请选择所属项目");
        return;
      }
      if (!u.title.trim()) {
        N.value = t.t("请填写会议主题");
        return;
      }
      if (!Number.isFinite(h)) {
        N.value = t.t("请填写会议时间");
        return;
      }
      if (!u.hostId) {
        N.value = t.t("请选择主持人");
        return;
      }
      const $ = [.../* @__PURE__ */ new Set([u.hostId, ...b.value])];
      if ($.length < 2) {
        N.value = t.t("请至少再选一位参会人");
        return;
      }
      f.value = !0;
      try {
        const V = await ne("meeting.create", {
          projectId: u.projectId,
          title: u.title.trim(),
          time: h,
          source: u.source,
          hostId: u.hostId,
          attendeeIds: $
        });
        a.success(t.t("会议已创建，下一步上传会议文件")), i("created", V.id);
      } catch (V) {
        N.value = se.errorMessage(V);
      } finally {
        f.value = !1;
      }
    }
    return e.onMounted(async () => {
      document.addEventListener("keydown", M);
      try {
        const [h, $] = await Promise.all([
          ne("project.list", { status: "active" }),
          Qe()
        ]);
        c.value = (Array.isArray(h) ? h : []).filter((V) => !V.status || V.status === "active"), o.value = $, !u.projectId && c.value.length === 1 && (u.projectId = c.value[0].id);
      } catch (h) {
        r.value = se.errorMessage(h);
      } finally {
        d.value = !0;
      }
    }), e.onBeforeUnmount(() => document.removeEventListener("keydown", M)), (h, $) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode("div", {
        class: "mm-dialog-overlay",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": h.$t("创建会议"),
        "data-test": "mm-create-dialog",
        onClick: e.withModifiers(C, ["self"])
      }, [
        e.createElementVNode("section", ku, [
          e.createElementVNode("header", gu, [
            e.createElementVNode(
              "h3",
              null,
              e.toDisplayString(h.$t("创建会议")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-cd__x",
              title: h.$t("关闭"),
              onClick: C
            }, [...$[5] || ($[5] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, yu)
          ]),
          e.createElementVNode("div", fu, [
            r.value ? (e.openBlock(), e.createElementBlock("p", $u, [
              $[6] || ($[6] = e.createElementVNode(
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
            ])) : d.value && !c.value.length ? (e.openBlock(), e.createElementBlock("p", Nu, [
              $[7] || ($[7] = e.createElementVNode(
                "i",
                { class: "ri-information-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(h.$t("没有进行中的项目：先在「项目」里新建项目（结项中、已归档的项目不能新建会议）。")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", Vu, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(h.$t("所属项目")) + " ",
                  1
                  /* TEXT */
                ),
                $[8] || ($[8] = e.createElementVNode(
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
                  "onUpdate:modelValue": $[0] || ($[0] = (V) => u.projectId = V),
                  "data-test": "mm-create-project"
                },
                [
                  e.createElementVNode(
                    "option",
                    Eu,
                    e.toDisplayString(h.$t("选择项目")),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(c.value, (V) => (e.openBlock(), e.createElementBlock("option", {
                      key: V.id,
                      value: V.id
                    }, e.toDisplayString(V.name), 9, bu))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ],
                512
                /* NEED_PATCH */
              ), [
                [e.vModelSelect, u.projectId]
              ])
            ]),
            e.createElementVNode("label", hu, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(h.$t("会议主题")) + " ",
                  1
                  /* TEXT */
                ),
                $[9] || ($[9] = e.createElementVNode(
                  "b",
                  { class: "req" },
                  "*",
                  -1
                  /* CACHED */
                ))
              ]),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": $[1] || ($[1] = (V) => u.title = V),
                type: "text",
                maxlength: "80",
                placeholder: h.$t("例如：A2 量产导入第 5 次周例会"),
                "data-test": "mm-create-title"
              }, null, 8, _u), [
                [e.vModelText, u.title]
              ])
            ]),
            e.createElementVNode("div", Bu, [
              e.createElementVNode("label", wu, [
                e.createElementVNode("span", null, [
                  e.createTextVNode(
                    e.toDisplayString(h.$t("会议时间")) + " ",
                    1
                    /* TEXT */
                  ),
                  $[10] || ($[10] = e.createElementVNode(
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
                    "onUpdate:modelValue": $[2] || ($[2] = (V) => u.time = V),
                    type: "datetime-local",
                    "data-test": "mm-create-time"
                  },
                  null,
                  512
                  /* NEED_PATCH */
                ), [
                  [e.vModelText, u.time]
                ])
              ]),
              e.createElementVNode("div", Su, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(h.$t("来源")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", Du, [
                  (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(m, (V) => e.createElementVNode("button", {
                      key: V,
                      type: "button",
                      role: "radio",
                      "aria-checked": u.source === V,
                      class: e.normalizeClass({ on: u.source === V }),
                      "data-test": `mm-create-source-${V}`,
                      onClick: (E) => u.source = V
                    }, e.toDisplayString(e.unref(Lt)[V]), 11, Cu)),
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode("div", Tu, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(h.$t("主持人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  Iu,
                  e.toDisplayString(h.$t("（默认是你，可以改；主持人负责上传、指认、终审）")),
                  1
                  /* TEXT */
                )
              ]),
              e.createVNode(vt, {
                modelValue: u.hostId,
                "onUpdate:modelValue": $[3] || ($[3] = (V) => u.hostId = V),
                people: o.value,
                "aria-label": h.$t("主持人"),
                "data-test": "mm-create-host"
              }, null, 8, ["modelValue", "people", "aria-label"])
            ]),
            e.createElementVNode("div", Mu, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(h.$t("参会人")) + " ",
                  1
                  /* TEXT */
                ),
                $[11] || ($[11] = e.createElementVNode(
                  "b",
                  { class: "req" },
                  "*",
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "small",
                  Au,
                  e.toDisplayString(h.$t("已选 {n} 人（主持人自动参会）", { n: j.value })),
                  1
                  /* TEXT */
                )
              ]),
              g.value.length ? (e.openBlock(), e.createElementBlock("div", zu, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(g.value, (V) => (e.openBlock(), e.createElementBlock("span", {
                    key: V.id,
                    class: "mm-cd__chip"
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(V.name) + " ",
                      1
                      /* TEXT */
                    ),
                    V.id !== u.hostId ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      title: h.$t("移除"),
                      onClick: (E) => z(V.id)
                    }, [...$[12] || ($[12] = [
                      e.createElementVNode(
                        "i",
                        { class: "ri-close-line" },
                        null,
                        -1
                        /* CACHED */
                      )
                    ])], 8, ju)) : e.createCommentVNode("v-if", !0)
                  ]))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", Lu, [
                e.createElementVNode("label", Fu, [
                  $[13] || ($[13] = e.createElementVNode(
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
                    "onUpdate:modelValue": $[4] || ($[4] = (V) => y.value = V),
                    type: "search",
                    placeholder: h.$t("搜索姓名、职务"),
                    "data-test": "mm-create-search"
                  }, null, 8, Pu), [
                    [e.vModelText, y.value]
                  ])
                ]),
                e.createElementVNode("div", Ou, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(p.value, (V) => (e.openBlock(), e.createElementBlock("div", {
                      key: V.id,
                      class: "mm-cd__group"
                    }, [
                      e.createElementVNode("div", Uu, [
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
                        $[14] || ($[14] = e.createElementVNode(
                          "span",
                          { class: "mm-grow" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          onClick: (E) => w(V.people)
                        }, e.toDisplayString(V.people.every((E) => b.value.has(E.id)) ? h.$t("取消全选") : h.$t("全选")), 9, Ru)
                      ]),
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(V.people, (E) => (e.openBlock(), e.createElementBlock("label", {
                          key: E.id,
                          class: "mm-cd__person",
                          "data-test": `mm-create-person-${E.id}`
                        }, [
                          e.createElementVNode("input", {
                            type: "checkbox",
                            checked: b.value.has(E.id) || E.id === u.hostId,
                            disabled: E.id === u.hostId,
                            onChange: (A) => z(E.id)
                          }, null, 40, Hu),
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(fe)(E.name).color })
                            },
                            e.toDisplayString(e.unref(fe)(E.name).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(E.name),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(E.title || ""),
                            1
                            /* TEXT */
                          )
                        ], 8, qu))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  d.value && !p.value.length ? (e.openBlock(), e.createElementBlock(
                    "p",
                    Ku,
                    e.toDisplayString(y.value.trim() ? h.$t("没有找到这个人") : h.$t("组织里还没有人员")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ]),
              e.createElementVNode("small", Wu, [
                $[15] || ($[15] = e.createElementVNode(
                  "i",
                  { class: "ri-information-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  " " + e.toDisplayString(h.$t("找不到人员请联系管理员同步通讯录")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            N.value ? (e.openBlock(), e.createElementBlock("p", Gu, [
              $[16] || ($[16] = e.createElementVNode(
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
          e.createElementVNode("footer", Yu, [
            e.createElementVNode(
              "span",
              Ju,
              e.toDisplayString(h.$t("创建后在会议详情里上传录音、录屏或文字记录")),
              1
              /* TEXT */
            ),
            $[17] || ($[17] = e.createElementVNode(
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
                onClick: C
              },
              e.toDisplayString(h.$t("取消")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: f.value,
              "data-test": "mm-create-submit",
              onClick: R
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
                e.toDisplayString(h.$t("创建会议")),
                1
                /* TEXT */
              )
            ], 8, Qu)
          ])
        ])
      ], 8, vu)
    ]));
  }
}), Zu = /* @__PURE__ */ pe(Xu, [["__scopeId", "data-v-020d76f8"]]), xu = {
  class: "mm-meetings",
  "data-test": "mm-meetings"
}, ep = { class: "mm-meetings__head" }, tp = { class: "mm-search" }, lp = ["placeholder"], np = {
  key: 0,
  class: "ss-note danger"
}, ap = {
  class: "mm-mlist",
  "data-test": "mm-meeting-list-pane"
}, op = { class: "mm-chips" }, sp = ["data-test", "onClick"], rp = {
  key: 0,
  class: "mm-mlist__state"
}, ip = {
  key: 1,
  class: "mm-mlist__empty"
}, cp = {
  key: 0,
  class: "mm-mlist__group"
}, dp = ["data-test", "onClick", "onKeydown"], mp = { class: "mm-mcard__title" }, up = { class: "mm-mcard__name" }, pp = ["title"], vp = ["disabled", "title", "aria-label", "data-test", "onClick"], kp = { class: "mm-mcard__meta" }, gp = {
  key: 1,
  class: "mm-placeholder"
}, yp = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingsTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const i = [
      { key: "all", title: t.t("全部") },
      { key: "todo", title: t.t("待我处理") },
      { key: "processing", title: t.t("处理中") },
      { key: "final", title: t.t("已定稿") }
    ], m = n, a = $e.useNotificationStore(), c = e.ref("all"), o = e.ref(""), d = e.ref(!1), r = e.ref(""), N = e.ref(""), f = e.ref(!1), y = e.ref(zt.value), b = e.ref(null), B = e.ref(null), u = e.reactive({ all: [], todo: [], processing: [], final: [] }), p = e.ref(null), { paneStyle: g } = Vl(p), j = e.computed(() => ({ all: u.all.length, todo: u.todo.length, processing: u.processing.length, final: u.final.length })), z = e.computed(() => u[c.value]), w = e.computed(() => [
      { key: "mine", title: t.t("需要我处理"), items: z.value.filter((J) => J.needsMe) },
      { key: "other", title: t.t("其他"), items: z.value.filter((J) => !J.needsMe) }
    ]);
    let C = 0, M = "";
    async function R() {
      const J = ++C;
      d.value = !0;
      try {
        const W = o.value.trim(), I = await Promise.all(i.map((Q) => ne("meeting.list", { filter: Q.key, ...W ? { q: W } : {} })));
        if (J !== C) return;
        i.forEach((Q, oe) => {
          u[Q.key] = Array.isArray(I[oe]) ? I[oe] : [];
        }), N.value = "";
        const _ = !u.all.some((Q) => Q.id === y.value) && !W && y.value !== M;
        if (!y.value || _) {
          const Q = u.all.find((oe) => oe.needsMe) || u.all[0];
          Q ? $(Q.id) : y.value = "";
        }
      } catch (W) {
        J === C && (N.value = se.errorMessage(W));
      } finally {
        J === C && (d.value = !1);
      }
    }
    async function h() {
      await Promise.all([R(), B.value?.refresh?.()]);
    }
    function $(J) {
      J !== y.value && (b.value = null), y.value = J, zt.value = J;
    }
    e.watch(y, (J) => {
      J || m("role", "");
    });
    function V(J) {
      f.value = !1, c.value = "all", o.value = "", $(J), R();
    }
    async function E(J) {
      if (r.value) return;
      const W = J.taskCount ? t.t("确定删除会议「{title}」？该会议的文件、纪要以及关联的 {n} 项任务和通知都会一并删除，无法恢复。", { title: J.title, n: J.taskCount }) : t.t("确定删除会议「{title}」？该会议的文件、纪要和相关通知都会一并删除，无法恢复。", { title: J.title });
      if (await He(W, { danger: !0, okText: t.t("删除") })) {
        r.value = J.id;
        try {
          await ne("meeting.delete", { id: J.id }), y.value === J.id && (y.value = "", zt.value = ""), M === J.id && (M = ""), a.success(t.t("已删除会议")), await Promise.all([R(), _e().catch(() => {
          })]);
        } catch (I) {
          const _ = se.errorMessage(I);
          N.value = _, a.error(_);
        } finally {
          r.value = "";
        }
      }
    }
    function A() {
      const J = Pe.value;
      J.tab !== "meetings" || !J.link || J.link.kind !== "meeting" && J.link.kind !== "meeting_plan" || (u.all.some((W) => W.id === J.link.id) || (c.value = "all", o.value = ""), M = J.link.id, $(J.link.id), b.value = { tab: J.link.kind === "meeting_plan" ? "plan" : void 0, anchor: J.link.anchor, seq: J.seq });
    }
    e.watch(() => Pe.value.seq, A);
    let K = null;
    return e.watch(o, () => {
      K && clearTimeout(K), K = setTimeout(() => {
        K = null, R();
      }, 250);
    }), e.onMounted(() => {
      A(), Zt.value && (Zt.value = !1, f.value = !0), R();
    }), e.onBeforeUnmount(() => {
      K && clearTimeout(K);
    }), s({ refresh: h }), (J, W) => (e.openBlock(), e.createElementBlock("div", xu, [
      e.createElementVNode("header", ep, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(J.$t("会议")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(J.$t("上传会议文件后自动转写、识别发言人、整理纪要")),
          1
          /* TEXT */
        ),
        W[7] || (W[7] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", tp, [
          W[5] || (W[5] = e.createElementVNode(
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
            "onUpdate:modelValue": W[0] || (W[0] = (I) => o.value = I),
            type: "search",
            placeholder: J.$t("搜索会议、项目"),
            "data-test": "mm-meeting-search"
          }, null, 8, lp), [
            [e.vModelText, o.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "mm-btn primary",
          "data-test": "mm-meeting-create",
          onClick: W[1] || (W[1] = (I) => f.value = !0)
        }, [
          W[6] || (W[6] = e.createElementVNode(
            "i",
            { class: "ri-add-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(J.$t("创建会议")),
            1
            /* TEXT */
          )
        ])
      ]),
      N.value ? (e.openBlock(), e.createElementBlock("p", np, [
        W[8] || (W[8] = e.createElementVNode(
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
            onClick: h
          },
          e.toDisplayString(J.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode(
        "div",
        {
          ref_key: "gridEl",
          ref: p,
          class: "mm-meetings__grid",
          style: e.normalizeStyle(e.unref(g))
        },
        [
          e.createElementVNode("aside", ap, [
            e.createElementVNode("div", op, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(i, (I) => e.createElementVNode("button", {
                  key: I.key,
                  type: "button",
                  class: e.normalizeClass(["mm-chip", { on: c.value === I.key }]),
                  "data-test": `mm-meeting-filter-${I.key}`,
                  onClick: (_) => c.value = I.key
                }, [
                  e.createTextVNode(
                    e.toDisplayString(I.title) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(j.value[I.key]),
                    1
                    /* TEXT */
                  )
                ], 10, sp)),
                64
                /* STABLE_FRAGMENT */
              ))
            ]),
            d.value && !u.all.length ? (e.openBlock(), e.createElementBlock("p", rp, [
              W[9] || (W[9] = e.createElementVNode(
                "i",
                { class: "ri-loader-4-line spin" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(J.$t("正在加载会议…")),
                1
                /* TEXT */
              )
            ])) : z.value.length ? (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              { key: 2 },
              e.renderList(w.value, (I) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: I.key
                },
                [
                  I.items.length ? (e.openBlock(), e.createElementBlock("div", cp, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(I.title),
                      1
                      /* TEXT */
                    ),
                    W[10] || (W[10] = e.createElementVNode(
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
                    e.renderList(I.items, (_) => (e.openBlock(), e.createElementBlock("div", {
                      key: _.id,
                      role: "button",
                      tabindex: "0",
                      class: e.normalizeClass(["mm-mcard", { on: _.id === y.value }]),
                      "data-test": `mm-meeting-${_.id}`,
                      onClick: (Q) => $(_.id),
                      onKeydown: [
                        e.withKeys(e.withModifiers((Q) => $(_.id), ["self"]), ["enter"]),
                        e.withKeys(e.withModifiers((Q) => $(_.id), ["self", "prevent"]), ["space"])
                      ]
                    }, [
                      e.createElementVNode("span", mp, [
                        e.createElementVNode(
                          "span",
                          up,
                          e.toDisplayString(_.title),
                          1
                          /* TEXT */
                        ),
                        _.needsMe ? (e.openBlock(), e.createElementBlock("i", {
                          key: 0,
                          class: "mm-mcard__dot",
                          title: J.$t("需要我处理")
                        }, null, 8, pp)) : e.createCommentVNode("v-if", !0),
                        _.canDelete !== !1 ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "mm-mcard__del",
                          disabled: r.value === _.id,
                          title: J.$t("删除会议"),
                          "aria-label": J.$t("删除会议"),
                          "data-test": `mm-meeting-delete-${_.id}`,
                          onClick: e.withModifiers((Q) => E(_), ["stop"])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(r.value === _.id ? "ri-loader-4-line spin" : "ri-delete-bin-line"),
                              "aria-hidden": "true"
                            },
                            null,
                            2
                            /* CLASS */
                          )
                        ], 8, vp)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("span", kp, [
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(_.projectName) + " · " + e.toDisplayString(e.unref(Vt)(_.time)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          {
                            class: e.normalizeClass(["mm-tag", e.unref(_t)[_.status]])
                          },
                          e.toDisplayString(_.confirmText || e.unref(It)[_.status]),
                          3
                          /* TEXT, CLASS */
                        )
                      ])
                    ], 42, dp))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              ))),
              128
              /* KEYED_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock("div", ip, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(o.value.trim() ? J.$t("没有找到匹配的会议") : c.value === "all" ? J.$t("还没有参加过会议") : J.$t("这个筛选下没有会议")),
                1
                /* TEXT */
              ),
              c.value === "all" && !o.value.trim() ? (e.openBlock(), e.createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: "ss-link",
                  onClick: W[2] || (W[2] = (I) => f.value = !0)
                },
                e.toDisplayString(J.$t("新建会议")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]))
          ]),
          y.value ? (e.openBlock(), e.createBlock(pu, {
            key: y.value,
            ref_key: "detailRef",
            ref: B,
            class: "mm-meetings__detail",
            "meeting-id": y.value,
            focus: b.value,
            onChanged: R,
            onRole: W[3] || (W[3] = (I) => m("role", I))
          }, null, 8, ["meeting-id", "focus"])) : (e.openBlock(), e.createElementBlock("section", gp, [
            W[11] || (W[11] = e.createElementVNode(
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
              e.toDisplayString(u.all.length ? J.$t("选择左侧的会议查看详情") : J.$t("新建一场会议，上传录音或文字记录后自动整理纪要")),
              1
              /* TEXT */
            )
          ]))
        ],
        4
        /* STYLE */
      ),
      f.value ? (e.openBlock(), e.createBlock(Zu, {
        key: 1,
        onClose: W[4] || (W[4] = (I) => f.value = !1),
        onCreated: V
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), fp = /* @__PURE__ */ pe(yp, [["__scopeId", "data-v-b1d5d294"]]), $p = ["title"], Np = { class: "mm-pc__name" }, Vp = { class: "mm-pc__dept" }, Ep = /* @__PURE__ */ e.defineComponent({
  __name: "PersonChip",
  props: {
    name: {},
    dept: {},
    plain: { type: Boolean }
  },
  setup(l) {
    const s = l, n = e.computed(() => fe(s.name));
    return (i, m) => (e.openBlock(), e.createElementBlock("span", {
      class: e.normalizeClass(["mm-pc", { plain: l.plain }]),
      title: l.dept ? `${l.name} · ${l.dept}` : l.name
    }, [
      e.createElementVNode(
        "i",
        {
          class: "mm-pc__av",
          style: e.normalizeStyle({ background: n.value.color }),
          "aria-hidden": "true"
        },
        e.toDisplayString(n.value.text),
        5
        /* TEXT, STYLE */
      ),
      e.createElementVNode(
        "span",
        Np,
        e.toDisplayString(l.name || "—"),
        1
        /* TEXT */
      ),
      l.dept ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          m[0] || (m[0] = e.createElementVNode(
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
            Vp,
            e.toDisplayString(l.dept),
            1
            /* TEXT */
          )
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, $p));
  }
}), rt = /* @__PURE__ */ pe(Ep, [["__scopeId", "data-v-4f4c03f2"]]), bp = {
  class: "mm-tt__head",
  "data-test": "mm-tt-head"
}, hp = { key: 0 }, _p = {
  key: 0,
  class: "mm-tt__empty"
}, Bp = { class: "mm-tt__title" }, wp = { key: 0 }, Sp = { class: "mm-tt__prog" }, Dp = {
  key: 0,
  class: "mm-tt__ops"
}, Cp = ["data-test", "onClick"], Tp = /* @__PURE__ */ e.defineComponent({
  __name: "TaskTable",
  props: {
    tasks: {},
    selectedId: { default: "" },
    showProject: { type: Boolean, default: !1 },
    emptyText: { default: "" },
    actions: { type: Boolean, default: !1 }
  },
  emits: ["select", "view"],
  setup(l, { emit: s }) {
    const n = l, i = s, m = e.computed(() => Ur(n.tasks));
    return (a, c) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        class: e.normalizeClass(["mm-tt", { ops: l.actions }])
      },
      [
        e.createCommentVNode(" 表头：各列可由调用方放筛选（任务页：任务名称 / 部门负责人 / 截止 / 状态） "),
        e.createElementVNode("div", bp, [
          e.createElementVNode("span", null, [
            e.renderSlot(a.$slots, "head-title", {}, () => [
              e.createTextVNode(
                e.toDisplayString(a.$t("任务")),
                1
                /* TEXT */
              )
            ], !0)
          ]),
          e.createElementVNode("span", null, [
            e.renderSlot(a.$slots, "head-assignee", {}, () => [
              e.createTextVNode(
                e.toDisplayString(a.$t("部门负责人")),
                1
                /* TEXT */
              )
            ], !0)
          ]),
          e.createElementVNode("span", null, [
            e.renderSlot(a.$slots, "head-due", {}, () => [
              e.createTextVNode(
                e.toDisplayString(a.$t("截止")),
                1
                /* TEXT */
              )
            ], !0)
          ]),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(a.$t("进度")),
            1
            /* TEXT */
          ),
          e.createElementVNode("span", null, [
            e.renderSlot(a.$slots, "head-status", {}, () => [
              e.createTextVNode(
                e.toDisplayString(a.$t("状态")),
                1
                /* TEXT */
              )
            ], !0)
          ]),
          l.actions ? (e.openBlock(), e.createElementBlock(
            "span",
            hp,
            e.toDisplayString(a.$t("操作")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        m.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "p",
          _p,
          e.toDisplayString(l.emptyText || a.$t("没有任务")),
          1
          /* TEXT */
        )),
        e.createCommentVNode(" 有操作列时整行不能再是 <button>（按钮里不能套按钮）：点行照样打开，键盘走「查看详情」 "),
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(m.value, (o) => (e.openBlock(), e.createBlock(e.resolveDynamicComponent(l.actions ? "div" : "button"), {
            key: o.id,
            type: l.actions ? void 0 : "button",
            class: e.normalizeClass(["mm-tt__row", { on: o.id === l.selectedId, ended: o.status === "done" || o.status === "cancelled" }]),
            "data-test": `mm-task-row-${o.id}`,
            onClick: (d) => i("select", o)
          }, {
            default: e.withCtx(() => [
              e.createElementVNode("span", Bp, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(o.title),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(l.showProject ? `${o.projectName} · ${o.meetingTitle}` : o.meetingTitle),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("span", null, [
                e.createVNode(rt, {
                  name: o.assigneeName,
                  dept: o.deptName
                }, null, 8, ["name", "dept"])
              ]),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tt__due", { bad: o.overdue }])
                },
                [
                  e.createTextVNode(
                    e.toDisplayString(e.unref(qt)(o.due)) + " ",
                    1
                    /* TEXT */
                  ),
                  o.overdue && o.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                    "small",
                    wp,
                    e.toDisplayString(a.$t("逾期 {n} 天", { n: o.overdueDays })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ],
                2
                /* CLASS */
              ),
              e.createElementVNode("span", Sp, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(["mm-bar", { bad: o.overdue }])
                  },
                  [
                    e.createElementVNode(
                      "b",
                      {
                        style: e.normalizeStyle({ width: `${e.unref(Ke)(o.percent)}%` })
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
                  e.toDisplayString(e.unref(Ke)(o.percent)) + "%",
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("span", null, [
                e.createElementVNode(
                  "span",
                  {
                    class: e.normalizeClass(["mm-tag", e.unref(El)(o)])
                  },
                  e.toDisplayString(e.unref(wt)(o)),
                  3
                  /* TEXT, CLASS */
                )
              ]),
              l.actions ? (e.openBlock(), e.createElementBlock("span", Dp, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-link",
                  "data-test": `mm-task-view-${o.id}`,
                  onClick: e.withModifiers((d) => i("view", o), ["stop"])
                }, [
                  c[0] || (c[0] = e.createElementVNode(
                    "i",
                    {
                      class: "ri-file-list-3-line",
                      "aria-hidden": "true"
                    },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(a.$t("查看详情")),
                    1
                    /* TEXT */
                  )
                ], 8, Cp)
              ])) : e.createCommentVNode("v-if", !0)
            ]),
            _: 2
            /* DYNAMIC */
          }, 1032, ["type", "class", "data-test", "onClick"]))),
          128
          /* KEYED_FRAGMENT */
        ))
      ],
      2
      /* CLASS */
    ));
  }
}), Ip = /* @__PURE__ */ pe(Tp, [["__scopeId", "data-v-6cb6c005"]]), Mp = ["disabled", "aria-expanded", "aria-label", "title", "data-test"], Ap = { class: "mm-fm__k" }, zp = { class: "mm-fm__v" }, jp = { class: "mm-fm__k" }, Lp = ["data-test"], Fp = ["aria-label", "dir", "data-test"], Pp = {
  key: 0,
  class: "mm-fm-pop__search"
}, Op = ["placeholder", "aria-label", "data-test"], Up = ["aria-label"], Rp = { key: 0 }, qp = ["aria-selected", "data-test"], Hp = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Kp = ["aria-selected", "title", "data-test", "onClick"], Wp = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Gp = {
  key: 1,
  class: "mm-fm-pop__none"
}, Yp = 8, ft = 6, et = 8, Jp = /* @__PURE__ */ e.defineComponent({
  __name: "FilterMenu",
  props: {
    label: {},
    variant: { default: "chip" },
    options: { default: null },
    modelValue: { default: "" },
    allText: { default: "" },
    active: { type: Boolean, default: void 0 },
    value: { default: "" },
    hint: { default: "" },
    disabled: { type: Boolean, default: !1 },
    dataTest: { default: void 0 }
  },
  emits: ["update:modelValue", "open", "close"],
  setup(l, { expose: s, emit: n }) {
    const i = l, m = n, a = e.ref(!1), c = e.ref(""), o = e.ref(null), d = e.ref(null), r = e.ref(null), N = e.ref("ltr"), f = e.computed(() => i.options ? i.options.find((E) => E.id === i.modelValue) : void 0), y = e.computed(() => i.active !== void 0 ? i.active : !!i.modelValue), b = e.computed(() => i.options ? i.modelValue ? f.value?.label ?? i.modelValue : i.allText || t.t("全部") : i.value || i.allText || t.t("全部")), B = e.computed(() => y.value ? t.t("{label}：{value}", { label: i.label, value: b.value }) : i.label), u = e.computed(() => {
      const E = i.options ?? [], A = c.value.trim();
      return A ? E.filter((K) => bl(K.label, A)) : E;
    }), p = e.computed(() => r.value ? { top: `${r.value.top}px`, left: `${r.value.left}px`, maxHeight: `${r.value.maxH}px` } : { visibility: "hidden", top: "0px", left: "0px" });
    function g() {
      const E = o.value, A = d.value;
      if (!E || !A) return;
      const K = E.getBoundingClientRect(), J = window.innerWidth, W = window.innerHeight, I = A.offsetWidth, _ = A.scrollHeight;
      let oe = N.value === "rtl" ? K.right - I : K.left;
      oe = Math.min(Math.max(et, oe), Math.max(et, J - I - et));
      const ce = W - K.bottom - ft - et, U = K.top - ft - et, F = _ > ce && U > ce, D = Math.max(120, F ? U : ce), ae = F ? Math.max(et, K.top - ft - Math.min(_, D)) : K.bottom + ft;
      r.value = { top: Math.round(ae), left: Math.round(oe), maxH: Math.floor(D) };
    }
    function j() {
      const E = d.value;
      if (!E) return;
      E.querySelector('input, [aria-selected="true"], button, select, [tabindex]:not([tabindex="-1"])')?.focus({ preventScroll: !0 });
    }
    async function z() {
      a.value || i.disabled || (N.value = o.value?.closest("[dir]")?.getAttribute("dir") === "rtl" || getComputedStyle(o.value ?? document.body).direction === "rtl" ? "rtl" : "ltr", c.value = "", r.value = null, a.value = !0, m("open"), await e.nextTick(), g(), await e.nextTick(), j(), document.addEventListener("mousedown", M, !0), document.addEventListener("keydown", R, !0), window.addEventListener("resize", g), window.addEventListener("scroll", h, !0));
    }
    function w(E = !0) {
      a.value && (a.value = !1, r.value = null, document.removeEventListener("mousedown", M, !0), document.removeEventListener("keydown", R, !0), window.removeEventListener("resize", g), window.removeEventListener("scroll", h, !0), m("close"), E && o.value?.focus({ preventScroll: !0 }));
    }
    function C() {
      a.value ? w() : z();
    }
    function M(E) {
      const A = E.target;
      A && (d.value?.contains(A) || o.value?.contains(A)) || w(!1);
    }
    function R(E) {
      E.key !== "Escape" || !a.value || (E.preventDefault(), E.stopPropagation(), w());
    }
    function h(E) {
      const A = E.target;
      A && d.value?.contains(A) || g();
    }
    function $(E) {
      m("update:modelValue", E), w();
    }
    function V(E) {
      if (E.key === "Escape") {
        E.preventDefault(), E.stopPropagation(), w();
        return;
      }
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(E.key)) return;
      const A = [...d.value?.querySelectorAll('[role="option"]') ?? []];
      if (!A.length || E.target?.tagName === "INPUT" && (E.key === "Home" || E.key === "End")) return;
      E.preventDefault();
      const J = A.indexOf(document.activeElement), W = E.key === "Home" ? 0 : E.key === "End" ? A.length - 1 : E.key === "ArrowDown" ? J < 0 ? 0 : Math.min(A.length - 1, J + 1) : J <= 0 ? 0 : J - 1;
      A[W]?.focus();
    }
    return e.watch([u, () => i.value], () => {
      a.value && e.nextTick(g);
    }), e.watch(() => i.disabled, (E) => {
      E && w(!1);
    }), e.onBeforeUnmount(() => w(!1)), s({ close: w, show: z }), (E, A) => (e.openBlock(), e.createElementBlock(
      "span",
      {
        class: e.normalizeClass(["mm-fm", [l.variant, { on: y.value, open: a.value }]])
      },
      [
        e.createElementVNode("button", {
          ref_key: "btnEl",
          ref: o,
          type: "button",
          class: "mm-fm__trigger",
          disabled: l.disabled,
          "aria-haspopup": "dialog",
          "aria-expanded": a.value,
          "aria-label": B.value,
          title: l.hint ? y.value ? `${l.hint}
${B.value}` : l.hint : B.value,
          "data-test": l.dataTest,
          onClick: C
        }, [
          l.variant === "chip" ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createElementVNode(
                "span",
                Ap,
                e.toDisplayString(l.label),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                zp,
                e.toDisplayString(b.value),
                1
                /* TEXT */
              ),
              A[2] || (A[2] = e.createElementVNode(
                "i",
                {
                  class: "ri-arrow-down-s-line",
                  "aria-hidden": "true"
                },
                null,
                -1
                /* CACHED */
              ))
            ],
            64
            /* STABLE_FRAGMENT */
          )) : (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 1 },
            [
              e.createElementVNode(
                "span",
                jp,
                e.toDisplayString(l.label),
                1
                /* TEXT */
              ),
              y.value ? (e.openBlock(), e.createElementBlock("span", {
                key: 0,
                class: "mm-fm__badge",
                "data-test": `${l.dataTest}-value`
              }, e.toDisplayString(b.value), 9, Lp)) : e.createCommentVNode("v-if", !0),
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(y.value ? "ri-filter-3-fill" : "ri-filter-3-line"),
                  "aria-hidden": "true"
                },
                null,
                2
                /* CLASS */
              )
            ],
            64
            /* STABLE_FRAGMENT */
          ))
        ], 8, Mp),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          a.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            ref_key: "popEl",
            ref: d,
            class: "mm-fm-pop",
            role: "dialog",
            "aria-label": l.label,
            style: e.normalizeStyle(p.value),
            dir: N.value,
            "data-test": `${l.dataTest}-pop`,
            onKeydown: V
          }, [
            l.options ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                l.options.length > Yp ? (e.openBlock(), e.createElementBlock("label", Pp, [
                  A[3] || (A[3] = e.createElementVNode(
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
                    "onUpdate:modelValue": A[0] || (A[0] = (K) => c.value = K),
                    type: "search",
                    placeholder: E.$t("搜索"),
                    "aria-label": E.$t("搜索"),
                    "data-test": `${l.dataTest}-search`
                  }, null, 8, Op), [
                    [e.vModelText, c.value]
                  ])
                ])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("ul", {
                  class: "mm-fm-pop__list",
                  role: "listbox",
                  "aria-label": l.label
                }, [
                  c.value.trim() ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("li", Rp, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "option",
                      class: e.normalizeClass(["mm-fm-pop__opt", { on: !l.modelValue }]),
                      "aria-selected": !l.modelValue,
                      "data-test": `${l.dataTest}-opt-all`,
                      onClick: A[1] || (A[1] = (K) => $(""))
                    }, [
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(l.allText || E.$t("全部")),
                        1
                        /* TEXT */
                      ),
                      l.modelValue ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("i", Hp))
                    ], 10, qp)
                  ])),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(u.value, (K) => (e.openBlock(), e.createElementBlock("li", {
                      key: K.id
                    }, [
                      e.createElementVNode("button", {
                        type: "button",
                        role: "option",
                        class: e.normalizeClass(["mm-fm-pop__opt", { on: l.modelValue === K.id }]),
                        "aria-selected": l.modelValue === K.id,
                        title: K.label,
                        "data-test": `${l.dataTest}-opt-${K.id}`,
                        onClick: (J) => $(K.id)
                      }, [
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(K.label),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(K.count),
                          1
                          /* TEXT */
                        ),
                        l.modelValue === K.id ? (e.openBlock(), e.createElementBlock("i", Wp)) : e.createCommentVNode("v-if", !0)
                      ], 10, Kp)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 8, Up),
                c.value.trim() && !u.value.length ? (e.openBlock(), e.createElementBlock(
                  "p",
                  Gp,
                  e.toDisplayString(E.$t("没有匹配的选项")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.renderSlot(E.$slots, "default", {
              key: 1,
              close: w
            }, void 0, !0)
          ], 44, Fp)) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      2
      /* CLASS */
    ));
  }
}), Ge = /* @__PURE__ */ pe(Jp, [["__scopeId", "data-v-76f85d7e"]]), Qp = {
  class: "mm-ob",
  "data-test": "mm-objection-panel"
}, Xp = {
  key: 0,
  class: "ss-note danger"
}, Zp = { class: "mm-ob__title" }, xp = { class: "ss-chip" }, ev = { class: "mm-ob__sides" }, tv = {
  class: "mm-ob__side raiser",
  "data-test": "mm-ob-raiser"
}, lv = {
  key: 0,
  class: "strong"
}, nv = {
  class: "mm-ob__side owner",
  "data-test": "mm-ob-owner"
}, av = {
  key: 0,
  class: "strong"
}, ov = {
  key: 1,
  class: "muted"
}, sv = { key: 2 }, rv = {
  key: 0,
  class: "mm-ob__box",
  "data-test": "mm-ob-review"
}, iv = { class: "sub" }, cv = { class: "mm-ob__btns" }, dv = ["disabled"], mv = ["disabled"], uv = ["disabled"], pv = {
  key: 1,
  class: "mm-ob__box",
  "data-test": "mm-ob-reply"
}, vv = { class: "sub" }, kv = { class: "mm-ob__btns" }, gv = ["disabled"], yv = ["disabled"], fv = {
  key: 2,
  class: "mm-ob__box",
  "data-test": "mm-ob-arbitrate"
}, $v = { class: "sub" }, Nv = { class: "mm-ob__btns" }, Vv = ["disabled"], Ev = ["disabled"], bv = ["disabled"], hv = {
  key: 3,
  class: "ss-note info"
}, _v = {
  key: 4,
  class: "mm-ob__form",
  "data-test": "mm-ob-form"
}, Bv = { class: "ss-muted" }, wv = { class: "ss-field" }, Sv = { class: "ss-field" }, Dv = { class: "ss-field" }, Cv = { class: "ss-field" }, Tv = ["placeholder"], Iv = { class: "ss-actions" }, Mv = ["disabled"], Av = {
  key: 2,
  class: "ss-empty"
}, zv = {
  key: 3,
  class: "mm-ob__hist"
}, jv = { class: "ss-chip" }, Lv = { class: "mm-ob__log" }, Fv = {
  key: 0,
  class: "ss-muted"
}, Pv = {
  key: 1,
  class: "mm-tl",
  "data-test": "mm-ob-log"
}, Ov = /* @__PURE__ */ e.defineComponent({
  __name: "ObjectionPanel",
  props: {
    task: {},
    can: {},
    names: {}
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, i = s, m = {
      review_adopt: t.t("采纳并调整"),
      review_reject: t.t("驳回并说明"),
      arb_keep: t.t("维持原方案"),
      arb_adjust: t.t("按异议调整")
    }, a = Me.useDialog(), c = $e.useNotificationStore(), o = e.ref(!1), d = e.ref(""), r = e.ref(""), N = e.ref(""), f = e.reactive({ title: "", standard: "", due: "" }), y = e.computed(() => Ze(n.task) ? n.task.objection : null), b = e.computed(() => Ot(n.names, y.value?.raisedBy, n.task.assigneeName)), B = e.computed(() => {
      const h = y.value?.review;
      return h ? h.decision === "adopt" ? t.t("已采纳") : t.t("已驳回") : t.t("待复核");
    }), u = e.computed(() => !!(n.can.review || n.can.reply || n.can.escalate || n.can.arbitrate)), p = e.computed(() => {
      const h = y.value?.stage;
      return h === "review" ? t.t("等待任务负责人 {name} 复核", { name: n.task.ownerName }) : h === "dept_reply" ? t.t("任务负责人已驳回，等待部门负责人 {name} 接受驳回或提交裁决", { name: b.value }) : h === "arbitration" ? t.t("已提交裁决，等待项目负责人裁决") : "";
    }), g = e.computed(() => [...n.task.objectionHistory ?? []].sort((h, $) => ($.resolvedAt || $.raisedAt) - (h.resolvedAt || h.raisedAt))), j = e.computed(() => Wr(n.task.events));
    e.watch(() => [n.task.id, y.value?.stage], () => {
      r.value = "", d.value = "";
    });
    function z(h) {
      Object.assign(f, Jr(n.task)), N.value = "", r.value = h;
    }
    async function w(h, $, V) {
      o.value = !0, d.value = "";
      try {
        return await ne(h, $), c.success(V), r.value = "", i("changed"), !0;
      } catch (E) {
        return d.value = se.errorMessage(E), !1;
      } finally {
        o.value = !1;
      }
    }
    async function C() {
      const h = n.task.id, $ = N.value.trim(), V = Yr(f, n.task);
      switch (r.value) {
        case "review_adopt":
          await w("task.objection.review", { id: h, decision: "adopt", note: $, changes: V }, t.t("已采纳，任务回到待接收，等待部门负责人重新确认"));
          break;
        case "review_reject":
          await w("task.objection.review", { id: h, decision: "reject", note: $ }, t.t("已驳回，等待部门负责人回应"));
          break;
        case "arb_keep":
          await w("task.objection.arbitrate", { id: h, decision: "keep", note: $ }, t.t("已裁决：维持原方案"));
          break;
        case "arb_adjust":
          await w("task.objection.arbitrate", { id: h, decision: "adjust", note: $, changes: V }, t.t("已裁决：按异议调整"));
          break;
      }
    }
    async function M(h) {
      await a.confirm(h === "accept" ? { title: t.t("接受驳回"), message: t.t("接受后异议结束，任务回到发起前的状态，按原方案执行。") } : { title: t.t("提交裁决"), message: t.t("提交后由项目负责人裁决，裁决结果为最终结果。") }) && await w("task.objection.reply", { id: n.task.id, decision: h }, h === "accept" ? t.t("已接受驳回") : t.t("已提交项目负责人裁决"));
    }
    async function R(h) {
      const $ = await a.prompt({
        title: t.t("删除该任务"),
        message: t.t("删除后任务变为「已取消」（终态，结项时视同完成），并通知相关负责人。请写明原因："),
        placeholder: t.t("例如：该事项已并入其它任务"),
        confirmLabel: t.t("删除任务")
      });
      if ($ === null) return;
      const V = $.trim() || t.t("删除该任务");
      h === "review" ? await w("task.objection.review", { id: n.task.id, decision: "adopt", note: V, changes: { cancel: !0 } }, t.t("任务已删除")) : await w("task.objection.arbitrate", { id: n.task.id, decision: "adjust", note: V, changes: { cancel: !0 } }, t.t("任务已删除"));
    }
    return (h, $) => (e.openBlock(), e.createElementBlock("div", Qp, [
      d.value ? (e.openBlock(), e.createElementBlock("p", Xp, [
        $[13] || ($[13] = e.createElementVNode(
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
      y.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("h4", Zp, [
            e.createTextVNode(
              e.toDisplayString(h.$t("当前分歧：{t}", { t: e.unref(Ft)[y.value.target] })) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              xp,
              e.toDisplayString(y.value.kind === "change" ? h.$t("执行中申请变更") : h.$t("接收时提出异议")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", ev, [
            e.createElementVNode("article", tv, [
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
                  e.toDisplayString(h.$t("部门负责人")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "p",
                null,
                e.toDisplayString(y.value.reason),
                1
                /* TEXT */
              ),
              y.value.suggestion || y.value.suggestedDue ? (e.openBlock(), e.createElementBlock("p", lv, [
                e.createTextVNode(
                  e.toDisplayString(y.value.suggestion),
                  1
                  /* TEXT */
                ),
                y.value.suggestedDue ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(y.value.suggestion ? h.$t("，") : "") + e.toDisplayString(h.$t("建议截止调整为 {d}", { d: e.unref(qt)(y.value.suggestedDue) })),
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
                e.toDisplayString(e.unref(nt)(y.value.raisedAt)),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("article", nv, [
              e.createElementVNode("header", null, [
                e.createElementVNode(
                  "i",
                  {
                    class: "av",
                    style: e.normalizeStyle({ background: e.unref(fe)(l.task.ownerName).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(fe)(l.task.ownerName).text),
                  5
                  /* TEXT, STYLE */
                ),
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(l.task.ownerName),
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
              y.value.review ? (e.openBlock(), e.createElementBlock(
                "p",
                av,
                e.toDisplayString(y.value.review.note || "—"),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "p",
                ov,
                e.toDisplayString(h.$t("还没有复核意见")),
                1
                /* TEXT */
              )),
              y.value.review ? (e.openBlock(), e.createElementBlock(
                "time",
                sv,
                e.toDisplayString(e.unref(nt)(y.value.review.at)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 任务负责人复核 "),
          l.can.review ? (e.openBlock(), e.createElementBlock("section", rv, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(h.$t("你的复核")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              iv,
              e.toDisplayString(h.$t("采纳后任务回到待接收，由部门负责人重新确认；驳回后由部门负责人决定接受驳回还是提交裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", cv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: o.value,
                "data-test": "mm-ob-reject",
                onClick: $[0] || ($[0] = (V) => z("review_reject"))
              }, e.toDisplayString(h.$t("驳回并说明")), 9, dv),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: o.value,
                "data-test": "mm-ob-adopt",
                onClick: $[1] || ($[1] = (V) => z("review_adopt"))
              }, e.toDisplayString(h.$t("采纳并调整")), 9, mv)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: o.value,
              "data-test": "mm-ob-delete-review",
              onClick: $[2] || ($[2] = (V) => R("review"))
            }, [
              e.createTextVNode(
                e.toDisplayString(h.$t("更多：删除该任务")) + " ",
                1
                /* TEXT */
              ),
              $[14] || ($[14] = e.createElementVNode(
                "i",
                { class: "ri-arrow-right-s-line" },
                null,
                -1
                /* CACHED */
              ))
            ], 8, uv)
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 部门负责人回应驳回 "),
          l.can.reply || l.can.escalate ? (e.openBlock(), e.createElementBlock("section", pv, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(h.$t("任务负责人驳回了你的异议")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              vv,
              e.toDisplayString(h.$t("接受驳回则回到发起前的状态按原方案执行；不接受可以提交项目负责人裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", kv, [
              l.can.reply ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn",
                disabled: o.value,
                "data-test": "mm-ob-accept-reject",
                onClick: $[3] || ($[3] = (V) => M("accept"))
              }, e.toDisplayString(h.$t("接受驳回")), 9, gv)) : e.createCommentVNode("v-if", !0),
              l.can.escalate ? (e.openBlock(), e.createElementBlock("button", {
                key: 1,
                type: "button",
                class: "ss-btn primary",
                disabled: o.value,
                "data-test": "mm-ob-escalate",
                onClick: $[4] || ($[4] = (V) => M("escalate"))
              }, e.toDisplayString(h.$t("提交裁决")), 9, yv)) : e.createCommentVNode("v-if", !0)
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 项目负责人裁决 "),
          l.can.arbitrate ? (e.openBlock(), e.createElementBlock("section", fv, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(h.$t("你的裁决（最终结果）")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              $v,
              e.toDisplayString(h.$t("裁决后通知任务负责人和部门负责人，记入总结报告")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", Nv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: o.value,
                "data-test": "mm-ob-keep",
                onClick: $[5] || ($[5] = (V) => z("arb_keep"))
              }, e.toDisplayString(h.$t("维持原方案")), 9, Vv),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: o.value,
                "data-test": "mm-ob-adjust",
                onClick: $[6] || ($[6] = (V) => z("arb_adjust"))
              }, e.toDisplayString(h.$t("按异议调整")), 9, Ev)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: o.value,
              "data-test": "mm-ob-delete-arbitrate",
              onClick: $[7] || ($[7] = (V) => R("arbitrate"))
            }, [
              e.createTextVNode(
                e.toDisplayString(h.$t("更多：删除该任务")) + " ",
                1
                /* TEXT */
              ),
              $[15] || ($[15] = e.createElementVNode(
                "i",
                { class: "ri-arrow-right-s-line" },
                null,
                -1
                /* CACHED */
              ))
            ], 8, bv)
          ])) : e.createCommentVNode("v-if", !0),
          u.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", hv, [
            $[16] || ($[16] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(p.value),
              1
              /* TEXT */
            )
          ])),
          e.createCommentVNode(" 复核 / 裁决的说明与调整内容 "),
          r.value ? (e.openBlock(), e.createElementBlock("section", _v, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(m[r.value]),
              1
              /* TEXT */
            ),
            r.value === "review_adopt" || r.value === "arb_adjust" ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  Bv,
                  e.toDisplayString(h.$t("按异议改好任务内容；没改的项保持原样。")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("label", wv, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(h.$t("任务标题")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": $[8] || ($[8] = (V) => f.title = V),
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
                e.createElementVNode("label", Sv, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(h.$t("交付标准")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "textarea",
                    {
                      "onUpdate:modelValue": $[9] || ($[9] = (V) => f.standard = V),
                      rows: "2"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, f.standard]
                  ])
                ]),
                e.createElementVNode("label", Dv, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(h.$t("截止日期")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": $[10] || ($[10] = (V) => f.due = V),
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
            e.createElementVNode("label", Cv, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(r.value === "review_reject" ? h.$t("驳回理由") : h.$t("说明（可选）")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": $[11] || ($[11] = (V) => N.value = V),
                rows: "3",
                placeholder: r.value === "review_reject" ? h.$t("写明为什么维持原方案，部门负责人会看到") : "",
                "data-test": "mm-ob-note"
              }, null, 8, Tv), [
                [e.vModelText, N.value]
              ])
            ]),
            e.createElementVNode("div", Iv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary sm",
                disabled: o.value || r.value === "review_reject" && !N.value.trim(),
                "data-test": "mm-ob-submit",
                onClick: C
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(o.value ? "ri-loader-4-line spin" : "ri-check-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(h.$t("确认")),
                  1
                  /* TEXT */
                )
              ], 8, Mv),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: $[12] || ($[12] = (V) => r.value = "")
                },
                e.toDisplayString(h.$t("取消")),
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
        Av,
        e.toDisplayString(h.$t("当前没有处理中的异议")),
        1
        /* TEXT */
      )),
      g.value.length ? (e.openBlock(), e.createElementBlock("section", zv, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(h.$t("以往的异议")),
          1
          /* TEXT */
        ),
        e.createElementVNode("ul", null, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(g.value, (V) => (e.openBlock(), e.createElementBlock("li", {
              key: V.id
            }, [
              e.createElementVNode(
                "span",
                jv,
                e.toDisplayString(V.kind === "change" ? h.$t("变更申请") : h.$t("异议")) + " · " + e.toDisplayString(e.unref(Ft)[V.target]),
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
                e.toDisplayString(e.unref(Gr)(V.outcome)),
                3
                /* TEXT, CLASS */
              ),
              e.createElementVNode(
                "time",
                null,
                e.toDisplayString(e.unref(nt)(V.resolvedAt || V.raisedAt)),
                1
                /* TEXT */
              )
            ]))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", Lv, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(h.$t("变更记录")),
          1
          /* TEXT */
        ),
        j.value.length ? (e.openBlock(), e.createElementBlock("ol", Pv, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(j.value, (V, E) => (e.openBlock(), e.createElementBlock("li", { key: E }, [
              $[17] || ($[17] = e.createElementVNode(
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
                    e.toDisplayString(e.unref(Ot)(l.names, V.by, V.by)),
                    1
                    /* TEXT */
                  ),
                  e.createTextVNode(
                    " " + e.toDisplayString(e.unref(Kr)(V)),
                    1
                    /* TEXT */
                  ),
                  V.note ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(h.$t("：")) + e.toDisplayString(V.note),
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
                  e.toDisplayString(e.unref(nt)(V.at)),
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
          Fv,
          e.toDisplayString(h.$t("没有变更记录")),
          1
          /* TEXT */
        ))
      ])
    ]));
  }
}), Uv = /* @__PURE__ */ pe(Ov, [["__scopeId", "data-v-16692f6c"]]), Rv = ["aria-label"], qv = ["aria-label"], Hv = {
  key: 0,
  class: "mm-td__loading"
}, Kv = {
  key: 1,
  class: "ss-note danger"
}, Wv = { class: "mm-td__head" }, Gv = { class: "mm-td__meta" }, Yv = {
  class: "mm-td__tabs",
  role: "tablist"
}, Jv = ["aria-selected", "data-test", "onClick"], Qv = ["aria-label"], Xv = { class: "mm-td__body" }, Zv = {
  key: 0,
  class: "mm-td__dl"
}, xv = { class: "pre" }, ek = { class: "pre" }, tk = { class: "mm-td__prog" }, lk = { class: "mm-td__log" }, nk = {
  key: 0,
  class: "ss-empty"
}, ak = {
  key: 1,
  class: "mm-tl"
}, ok = {
  key: 0,
  class: "mm-tl__note"
}, sk = {
  key: 3,
  class: "mm-td__form",
  "data-test": "mm-form-progress"
}, rk = { class: "mm-td__range" }, ik = { class: "mm-td__status" }, ck = { class: "mm-tag brand" }, dk = { class: "ss-field" }, mk = ["placeholder"], uk = { class: "ss-actions" }, pk = ["disabled"], vk = {
  key: 4,
  class: "mm-td__form",
  "data-test": "mm-form-complete"
}, kk = { class: "ss-muted" }, gk = { class: "ss-field" }, yk = ["placeholder"], fk = { class: "ss-actions" }, $k = ["disabled"], Nk = {
  key: 5,
  class: "mm-td__form",
  "data-test": "mm-form-raise"
}, Vk = { class: "ss-muted" }, Ek = ["aria-label"], bk = ["value"], hk = { class: "ss-field" }, _k = ["placeholder"], Bk = { class: "ss-field" }, wk = ["placeholder"], Sk = {
  key: 0,
  class: "ss-field"
}, Dk = ["min"], Ck = { class: "ss-actions" }, Tk = ["disabled"], Ik = {
  key: 0,
  class: "mm-td__foot"
}, Mk = ["disabled"], Ak = ["disabled"], zk = ["disabled"], jk = ["disabled"], Lk = ["disabled"], Fk = /* @__PURE__ */ e.defineComponent({
  __name: "TaskDetailPanel",
  props: {
    taskId: {},
    refreshSeq: { default: 0 },
    inDialog: { type: Boolean, default: !1 }
  },
  emits: ["close", "changed", "role"],
  setup(l, { emit: s }) {
    const n = l, i = s, m = [
      { key: "detail", title: t.t("详情") },
      { key: "progress", title: t.t("进度记录") },
      { key: "objection", title: t.t("异议与变更") }
    ], a = $e.useNotificationStore(), c = e.ref(null), o = e.ref(!1), d = e.ref(!1), r = e.ref(""), N = e.ref("detail"), f = e.ref(""), y = e.reactive({ percent: 0, note: "" }), b = e.ref(""), B = e.reactive({ target: "time", reason: "", suggestion: "", suggestedDue: "" }), u = e.computed(() => c.value?.task ?? null), p = e.computed(() => c.value?.can ?? {}), g = e.computed(() => !!u.value && Ze(u.value)), j = e.computed(() => !!(p.value.accept || p.value.object || p.value.progress || p.value.complete || p.value.change)), z = e.computed(() => [...u.value?.progressLog ?? []].sort((I, _) => _.at - I.at)), w = e.computed(() => p.value.object ? t.t("提出异议") : t.t("申请变更")), C = (I) => I === "done" ? "ok" : I === "in_progress" ? "brand" : I === "to_accept" ? "warn" : "";
    let M = 0, R = !1;
    e.onBeforeUnmount(() => {
      R = !0;
    });
    async function h(I) {
      const _ = n.taskId;
      if (!_) return;
      const Q = ++M;
      o.value = !0, r.value = "";
      try {
        const oe = await ne("task.get", { id: _ });
        if (R || Q !== M || _ !== n.taskId) return;
        c.value = oe, i("role", Xr(oe.task, ke.value?.me.person?.id, oe.project?.ownerId, oe.can)), I && (N.value = Qr(oe.task, oe.can), f.value = "");
      } catch (oe) {
        if (R || Q !== M) return;
        r.value = se.errorMessage(oe), I && (c.value = null);
      } finally {
        !R && Q === M && (o.value = !1);
      }
    }
    e.watch(() => n.taskId, () => {
      c.value = null, f.value = "", r.value = "", h(!0);
    }, { immediate: !0 }), e.watch(() => n.refreshSeq, () => {
      h(!1);
    });
    function $(I) {
      const _ = u.value;
      _ && (I === "progress" && Object.assign(y, { percent: Ke(_.percent), note: "" }), I === "complete" && (b.value = ""), I === "raise" && Object.assign(B, { target: "time", reason: "", suggestion: "", suggestedDue: "" }), f.value = I);
    }
    async function V(I, _, Q) {
      if (d.value) return;
      const oe = n.taskId;
      d.value = !0, r.value = "";
      try {
        if (await ne(I, _), R) return;
        a.success(Q), f.value = "", n.taskId === oe ? await E() : i("changed");
      } catch (ce) {
        !R && n.taskId === oe && (r.value = se.errorMessage(ce));
      } finally {
        R || (d.value = !1);
      }
    }
    async function E() {
      await h(!1), i("changed");
    }
    function A() {
      return V("task.accept", { id: n.taskId }, t.t("已接收任务"));
    }
    function K() {
      const I = Math.max(0, Math.min(100, Math.round(Number(y.percent) || 0)));
      return V("task.progress", { id: n.taskId, percent: I, note: y.note.trim(), status: "in_progress" }, t.t("进度已更新"));
    }
    function J() {
      return V("task.complete", { id: n.taskId, note: b.value.trim() || void 0 }, t.t("已标记完成，已通知任务负责人"));
    }
    function W() {
      const I = {
        id: n.taskId,
        target: B.target,
        reason: B.reason.trim(),
        suggestion: B.suggestion.trim()
      };
      return B.target === "time" && B.suggestedDue && (I.suggestedDue = B.suggestedDue), V("task.objection.raise", I, t.t("已提交，等待任务负责人复核")).then(() => {
        r.value || (N.value = "objection");
      });
    }
    return (I, _) => (e.openBlock(), e.createElementBlock("aside", {
      class: e.normalizeClass(["mm-td", { flat: l.inDialog }]),
      "aria-label": I.$t("任务详情"),
      "data-test": "mm-task-detail"
    }, [
      e.createElementVNode("button", {
        type: "button",
        class: "mm-td__close",
        "aria-label": I.$t("关闭"),
        "data-test": "mm-task-detail-close",
        onClick: _[0] || (_[0] = (Q) => i("close"))
      }, [..._[18] || (_[18] = [
        e.createElementVNode(
          "i",
          { class: "ri-close-line" },
          null,
          -1
          /* CACHED */
        )
      ])], 8, qv),
      o.value && !c.value ? (e.openBlock(), e.createElementBlock("p", Hv, [
        _[19] || (_[19] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(I.$t("加载中…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      r.value ? (e.openBlock(), e.createElementBlock("p", Kv, [
        _[20] || (_[20] = e.createElementVNode(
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
      c.value && u.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createElementVNode("header", Wv, [
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["mm-tag", e.unref(El)(u.value)]),
                "data-test": "mm-task-status"
              },
              e.toDisplayString(e.unref(Or)(u.value)),
              3
              /* TEXT, CLASS */
            ),
            e.createElementVNode(
              "h3",
              null,
              e.toDisplayString(u.value.title),
              1
              /* TEXT */
            ),
            e.createElementVNode("p", Gv, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(u.value.deptName) + " · " + e.toDisplayString(u.value.assigneeName),
                1
                /* TEXT */
              ),
              _[21] || (_[21] = e.createElementVNode(
                "i",
                { "aria-hidden": "true" },
                "|",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(I.$t("任务负责人 {name}", { name: u.value.ownerName })),
                1
                /* TEXT */
              ),
              _[22] || (_[22] = e.createElementVNode(
                "i",
                { "aria-hidden": "true" },
                "|",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass({ bad: u.value.overdue })
                },
                [
                  e.createTextVNode(
                    e.toDisplayString(I.$t("截止 {d}", { d: e.unref(qt)(u.value.due) })),
                    1
                    /* TEXT */
                  ),
                  g.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(I.$t("（处理期间照常计时）")),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0),
                  u.value.overdue && u.value.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createTextVNode(
                        " · " + e.toDisplayString(I.$t("逾期 {n} 天", { n: u.value.overdueDays })),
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
          e.createElementVNode("nav", Yv, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(m, (Q) => e.createElementVNode("button", {
                key: Q.key,
                type: "button",
                role: "tab",
                "aria-selected": N.value === Q.key,
                class: e.normalizeClass({ on: N.value === Q.key }),
                "data-test": `mm-td-tab-${Q.key}`,
                onClick: (oe) => N.value = Q.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(Q.title),
                  1
                  /* TEXT */
                ),
                Q.key === "objection" && g.value ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  class: "mm-dot",
                  "aria-label": I.$t("有处理中的异议")
                }, null, 8, Qv)) : e.createCommentVNode("v-if", !0)
              ], 10, Jv)),
              64
              /* STABLE_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", Xv, [
            e.createCommentVNode(" 详情 "),
            N.value === "detail" ? (e.openBlock(), e.createElementBlock("dl", Zv, [
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(I.$t("来源会议")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: _[1] || (_[1] = (Q) => e.unref(Ce)({ kind: "meeting", id: u.value.meetingId }))
                  },
                  e.toDisplayString(u.value.meetingTitle || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(I.$t("所属项目")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: _[2] || (_[2] = (Q) => e.unref(Ce)({ kind: "project", id: u.value.projectId }))
                  },
                  e.toDisplayString(u.value.projectName || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(I.$t("责任部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(rt, {
                  name: u.value.assigneeName,
                  dept: u.value.deptName
                }, null, 8, ["name", "dept"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(I.$t("任务负责人")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(rt, {
                  name: u.value.ownerName
                }, null, 8, ["name"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(I.$t("执行事项")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                xv,
                e.toDisplayString(u.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(I.$t("交付标准")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                ek,
                e.toDisplayString(u.value.standard || "—"),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(I.$t("完成时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                {
                  class: e.normalizeClass({ bad: u.value.overdue })
                },
                [
                  e.createTextVNode(
                    e.toDisplayString(u.value.due || "—"),
                    1
                    /* TEXT */
                  ),
                  u.value.overdue && u.value.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(I.$t("（逾期 {n} 天）", { n: u.value.overdueDays })),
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
                e.toDisplayString(I.$t("当前进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", tk, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(["mm-bar", { bad: u.value.overdue }])
                  },
                  [
                    e.createElementVNode(
                      "b",
                      {
                        style: e.normalizeStyle({ width: `${e.unref(Ke)(u.value.percent)}%` })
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
                  e.toDisplayString(e.unref(Ke)(u.value.percent)) + "%",
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(I.$t("下发时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                null,
                e.toDisplayString(e.unref(We)(u.value.createdAt)),
                1
                /* TEXT */
              ),
              u.value.acceptedAt ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  e.createElementVNode(
                    "dt",
                    null,
                    e.toDisplayString(I.$t("接收时间")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(We)(u.value.acceptedAt)),
                    1
                    /* TEXT */
                  )
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0),
              u.value.doneAt ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 1 },
                [
                  e.createElementVNode(
                    "dt",
                    null,
                    e.toDisplayString(I.$t("完成于")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(We)(u.value.doneAt)),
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
                e.createElementVNode("div", lk, [
                  z.value.length ? (e.openBlock(), e.createElementBlock("ol", ak, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(z.value, (Q, oe) => (e.openBlock(), e.createElementBlock("li", { key: oe }, [
                        _[23] || (_[23] = e.createElementVNode(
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
                              e.toDisplayString(e.unref(Ot)(c.value.names, Q.by, Q.by)),
                              1
                              /* TEXT */
                            ),
                            e.createTextVNode(
                              " " + e.toDisplayString(I.$t("更新进度到 {n}%", { n: e.unref(Ke)(Q.percent) })) + " · ",
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-tag sm", C(Q.status)])
                              },
                              e.toDisplayString(e.unref(st)[Q.status]),
                              3
                              /* TEXT, CLASS */
                            )
                          ]),
                          Q.note ? (e.openBlock(), e.createElementBlock(
                            "p",
                            ok,
                            e.toDisplayString(Q.note),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          e.createElementVNode(
                            "time",
                            null,
                            e.toDisplayString(e.unref(nt)(Q.at)),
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
                    nk,
                    e.toDisplayString(I.$t("还没有进度记录")),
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
                e.createVNode(Uv, {
                  task: u.value,
                  can: c.value.can,
                  names: c.value.names,
                  onChanged: E
                }, null, 8, ["task", "can", "names"])
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )),
            e.createCommentVNode(" 动作表单 "),
            f.value === "progress" ? (e.openBlock(), e.createElementBlock("section", sk, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(I.$t("更新进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", rk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("完成百分比")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": _[3] || (_[3] = (Q) => y.percent = Q),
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
                    y.percent,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": _[4] || (_[4] = (Q) => y.percent = Q),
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
                    y.percent,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                _[24] || (_[24] = e.createElementVNode(
                  "em",
                  null,
                  "%",
                  -1
                  /* CACHED */
                ))
              ]),
              e.createElementVNode("p", ik, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("状态")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  ck,
                  e.toDisplayString(e.unref(st).in_progress),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(u.value.status === "not_started" ? I.$t("第一次更新进度后，任务从「未开始」变为「进行中」；做完了用「标记完成」") : I.$t("做完了用「标记完成」")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("label", dk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("说明")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": _[5] || (_[5] = (Q) => y.note = Q),
                  rows: "3",
                  placeholder: I.$t("这周做了什么、遇到什么问题"),
                  "data-test": "mm-progress-note"
                }, null, 8, mk), [
                  [e.vModelText, y.note]
                ])
              ]),
              e.createElementVNode("div", uk, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: d.value,
                  "data-test": "mm-progress-submit",
                  onClick: K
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
                    e.toDisplayString(I.$t("提交进度")),
                    1
                    /* TEXT */
                  )
                ], 8, pk),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: _[6] || (_[6] = (Q) => f.value = "")
                  },
                  e.toDisplayString(I.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            f.value === "complete" ? (e.openBlock(), e.createElementBlock("section", vk, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(I.$t("标记完成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                kk,
                e.toDisplayString(I.$t("标记后通知任务负责人 {name}；完成后不能再改进度。", { name: u.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", gk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("完成说明（可选）")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": _[7] || (_[7] = (Q) => b.value = Q),
                  rows: "3",
                  placeholder: I.$t("交付物放在哪里、和交付标准的对照")
                }, null, 8, yk), [
                  [e.vModelText, b.value]
                ])
              ]),
              e.createElementVNode("div", fk, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: d.value,
                  "data-test": "mm-complete-submit",
                  onClick: J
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
                    e.toDisplayString(I.$t("确认完成")),
                    1
                    /* TEXT */
                  )
                ], 8, $k),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: _[8] || (_[8] = (Q) => f.value = "")
                  },
                  e.toDisplayString(I.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            f.value === "raise" ? (e.openBlock(), e.createElementBlock("section", Nk, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(w.value),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                Vk,
                e.toDisplayString(I.$t("提交后由任务负责人 {name} 复核；处理期间任务照常计时，原截止日有效。", { name: u.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("div", {
                class: "mm-td__radios",
                role: "radiogroup",
                "aria-label": I.$t("分歧点")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(Ft), (Q, oe) => (e.openBlock(), e.createElementBlock(
                    "label",
                    {
                      key: oe,
                      class: e.normalizeClass({ on: B.target === oe })
                    },
                    [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": _[9] || (_[9] = (ce) => B.target = ce),
                        type: "radio",
                        value: oe
                      }, null, 8, bk), [
                        [e.vModelRadio, B.target]
                      ]),
                      e.createTextVNode(
                        e.toDisplayString(Q),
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
              ], 8, Ek),
              e.createElementVNode("label", hk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("原因")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": _[10] || (_[10] = (Q) => B.reason = Q),
                  rows: "3",
                  placeholder: I.$t("为什么按原方案做不了"),
                  "data-test": "mm-raise-reason"
                }, null, 8, _k), [
                  [e.vModelText, B.reason]
                ])
              ]),
              e.createElementVNode("label", Bk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("建议")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": _[11] || (_[11] = (Q) => B.suggestion = Q),
                  rows: "2",
                  placeholder: I.$t("你建议怎么调整"),
                  "data-test": "mm-raise-suggestion"
                }, null, 8, wk), [
                  [e.vModelText, B.suggestion]
                ])
              ]),
              B.target === "time" ? (e.openBlock(), e.createElementBlock("label", Sk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("建议的新截止日")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": _[12] || (_[12] = (Q) => B.suggestedDue = Q),
                  type: "date",
                  min: e.unref(wl)(),
                  "data-test": "mm-raise-due"
                }, null, 8, Dk), [
                  [e.vModelText, B.suggestedDue]
                ])
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", Ck, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: d.value || !B.reason.trim() || !B.suggestion.trim(),
                  "data-test": "mm-raise-submit",
                  onClick: W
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
                    e.toDisplayString(I.$t("提交")),
                    1
                    /* TEXT */
                  )
                ], 8, Tk),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: _[13] || (_[13] = (Q) => f.value = "")
                  },
                  e.toDisplayString(I.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          j.value && !f.value ? (e.openBlock(), e.createElementBlock("footer", Ik, [
            p.value.accept ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              disabled: d.value,
              "data-test": "mm-task-accept",
              onClick: A
            }, [
              _[25] || (_[25] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-circle-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(I.$t("接收任务")),
                1
                /* TEXT */
              )
            ], 8, Mk)) : e.createCommentVNode("v-if", !0),
            p.value.object ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: d.value,
              "data-test": "mm-task-object",
              onClick: _[14] || (_[14] = (Q) => $("raise"))
            }, [
              _[26] || (_[26] = e.createElementVNode(
                "i",
                { class: "ri-question-answer-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(I.$t("提出异议")),
                1
                /* TEXT */
              )
            ], 8, Ak)) : e.createCommentVNode("v-if", !0),
            p.value.progress ? (e.openBlock(), e.createElementBlock("button", {
              key: 2,
              type: "button",
              class: "ss-btn primary",
              disabled: d.value,
              "data-test": "mm-task-progress",
              onClick: _[15] || (_[15] = (Q) => $("progress"))
            }, [
              _[27] || (_[27] = e.createElementVNode(
                "i",
                { class: "ri-line-chart-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(I.$t("更新进度")),
                1
                /* TEXT */
              )
            ], 8, zk)) : e.createCommentVNode("v-if", !0),
            p.value.complete ? (e.openBlock(), e.createElementBlock("button", {
              key: 3,
              type: "button",
              class: "ss-btn",
              disabled: d.value,
              "data-test": "mm-task-complete",
              onClick: _[16] || (_[16] = (Q) => $("complete"))
            }, [
              _[28] || (_[28] = e.createElementVNode(
                "i",
                { class: "ri-check-double-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(I.$t("标记完成")),
                1
                /* TEXT */
              )
            ], 8, jk)) : e.createCommentVNode("v-if", !0),
            p.value.change ? (e.openBlock(), e.createElementBlock("button", {
              key: 4,
              type: "button",
              class: "ss-btn ghost",
              disabled: d.value,
              "data-test": "mm-task-change",
              onClick: _[17] || (_[17] = (Q) => $("raise"))
            }, [
              _[29] || (_[29] = e.createElementVNode(
                "i",
                { class: "ri-edit-2-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(I.$t("申请变更")),
                1
                /* TEXT */
              )
            ], 8, Lk)) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, Rv));
  }
}), Pk = /* @__PURE__ */ pe(Fk, [["__scopeId", "data-v-65cdd2a9"]]), Ok = ["aria-label"], Uk = /* @__PURE__ */ e.defineComponent({
  __name: "TaskDetailDialog",
  props: {
    taskId: {},
    refreshSeq: { default: 0 }
  },
  emits: ["close", "changed", "role"],
  setup(l, { emit: s }) {
    const n = s, i = e.ref(null), m = e.ref(!1);
    let a = null;
    function c() {
      m.value && n("close"), m.value = !1;
    }
    function o(d) {
      d.key === "Escape" && !d.defaultPrevented && n("close");
    }
    return e.onMounted(() => {
      a = document.activeElement instanceof HTMLElement ? document.activeElement : null, document.addEventListener("keydown", o), e.nextTick(() => i.value?.focus({ preventScroll: !0 }));
    }), e.onBeforeUnmount(() => {
      document.removeEventListener("keydown", o), a?.isConnected && a.focus({ preventScroll: !0 });
    }), (d, r) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode(
        "div",
        {
          class: "mm-tdd-overlay",
          "data-test": "mm-task-dialog",
          onMousedown: r[3] || (r[3] = e.withModifiers((N) => m.value = !0, ["self"])),
          onMouseup: e.withModifiers(c, ["self"])
        },
        [
          e.createElementVNode("section", {
            ref_key: "box",
            ref: i,
            class: "mm-tdd",
            role: "dialog",
            "aria-modal": "true",
            "aria-label": d.$t("任务详情"),
            tabindex: "-1"
          }, [
            e.createVNode(Pk, {
              "task-id": l.taskId,
              "refresh-seq": l.refreshSeq,
              "in-dialog": "",
              onClose: r[0] || (r[0] = (N) => n("close")),
              onChanged: r[1] || (r[1] = (N) => n("changed")),
              onRole: r[2] || (r[2] = (N) => n("role", N))
            }, null, 8, ["task-id", "refresh-seq"])
          ], 8, Ok)
        ],
        32
        /* NEED_HYDRATION */
      )
    ]));
  }
}), Rk = /* @__PURE__ */ pe(Uk, [["__scopeId", "data-v-669c4a70"]]), qk = {
  class: "mm-tasks",
  "data-test": "mm-tasks-tab"
}, Hk = { class: "mm-pagehead" }, Kk = {
  key: 0,
  class: "ss-note danger"
}, Wk = { class: "mm-tasks__card" }, Gk = { class: "mm-tasks__main" }, Yk = {
  class: "mm-tasks__bar",
  "data-test": "mm-tasks-filters"
}, Jk = ["aria-label"], Qk = ["aria-selected", "title", "data-test", "onClick"], Xk = ["disabled", "aria-label", "title"], Zk = {
  key: 0,
  class: "mm-tasks__hint",
  "data-test": "mm-tasks-due-hidden"
}, xk = { class: "mm-fm-pop__field" }, eg = ["placeholder", "aria-label"], tg = { class: "mm-fm-pop__foot" }, lg = ["aria-label"], ng = ["aria-selected", "data-test", "onClick"], ag = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, og = { class: "mm-fm-pop__cap" }, sg = ["aria-label"], rg = ["max", "aria-label"], ig = ["min", "aria-label"], cg = /* @__PURE__ */ e.defineComponent({
  __name: "TasksTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const i = [
      { key: "received", title: t.t("我接收的"), hint: t.t("下发给我的部门、由我接收和执行的任务") },
      { key: "assigned", title: t.t("我分派的"), hint: t.t("我作为任务负责人确认下发的任务") },
      { key: "all", title: t.t("全部任务"), hint: t.t("我参与的项目里的全部任务") }
    ], m = {
      received: t.t("没有下发给你的任务"),
      all: t.t("你参与的项目里还没有任务"),
      assigned: t.t("你还没有下发过任务")
    }, a = [
      { key: "any", label: t.t("不限"), days: 0 },
      { key: "last7", label: t.t("近 7 天"), days: 7 },
      { key: "last30", label: t.t("近 30 天"), days: 30 },
      { key: "next7", label: t.t("未来 7 天"), days: -7 },
      { key: "next30", label: t.t("未来 30 天"), days: -30 }
    ];
    function c(U) {
      const F = a.find((D) => D.key === U);
      return F ? F.key === "any" ? { dueFrom: "", dueTo: "" } : Rr(F.days) : null;
    }
    function o() {
      return { projectId: "", meetingId: "", name: "", assigneeId: "", ownerId: "", status: "", ...c("any") };
    }
    const d = e.ref("all"), r = e.reactive(o()), N = e.ref([]), f = e.ref(""), y = e.ref(0), b = e.ref(!1), B = e.ref(!1), u = e.ref(""), p = n, g = e.computed(() => ({ projects: j.value, ...qr(N.value, r) })), j = e.computed(() => {
      const U = /* @__PURE__ */ new Map();
      for (const F of N.value) {
        const D = U.get(F.projectId) ?? { id: F.projectId, label: F.projectName || F.projectId, count: 0 };
        D.count += 1, U.set(F.projectId, D);
      }
      return [...U.values()];
    }), z = e.computed(() => St(N.value, r)), w = e.computed(() => !r.dueFrom && !r.dueTo ? 0 : St(N.value, r, ["due"]).length - z.value.length), C = e.computed({
      get() {
        const U = a.find((F) => {
          const D = c(F.key);
          return D.dueFrom === r.dueFrom && D.dueTo === r.dueTo;
        });
        return U ? U.key : "custom";
      },
      set(U) {
        const F = c(U);
        F && Object.assign(r, F);
      }
    }), M = e.computed(() => {
      const U = a.find((ae) => ae.key === C.value);
      if (U) return U.label;
      const F = `${(/* @__PURE__ */ new Date()).getFullYear()}-`, D = (ae) => ae.startsWith(F) ? ae.slice(F.length) : ae;
      return `${r.dueFrom ? D(r.dueFrom) : "…"} ~ ${r.dueTo ? D(r.dueTo) : "…"}`;
    }), R = e.computed(() => JSON.stringify(r) !== JSON.stringify(o())), h = e.computed(() => b.value && !B.value ? t.t("加载中…") : N.value.length ? t.t("没有符合筛选条件的任务") : m[d.value]);
    function $() {
      Object.assign(r, o());
    }
    e.watch(g, (U) => {
      r.projectId && !U.projects.some((F) => F.id === r.projectId) && (r.projectId = ""), r.meetingId && !U.meetings.some((F) => F.id === r.meetingId) && (r.meetingId = ""), r.assigneeId && !U.assignees.some((F) => F.id === r.assigneeId) && (r.assigneeId = ""), r.ownerId && !U.owners.some((F) => F.id === r.ownerId) && (r.ownerId = ""), r.status && !U.statuses.some((F) => F.id === r.status) && (r.status = "");
    });
    let V = 0;
    async function E() {
      const U = ++V;
      b.value = !0;
      try {
        const F = await ne("task.list", { view: d.value });
        if (U !== V) return;
        N.value = Array.isArray(F) ? F : [], B.value = !0, u.value = "";
      } catch (F) {
        U === V && (u.value = se.errorMessage(F));
      } finally {
        U === V && (b.value = !1);
      }
    }
    async function A() {
      y.value += 1, await E();
    }
    e.watch(d, () => {
      E();
    });
    function K(U) {
      bt.value = U, p("role", U);
    }
    e.watch(f, (U) => {
      U || K("");
    });
    function J() {
      const U = Pe.value;
      U.tab !== "tasks" || U.link?.kind !== "task" || (f.value = U.link.id);
    }
    e.watch(() => Pe.value.seq, J);
    let W = null, I = null, _ = 0;
    function Q() {
      W && clearTimeout(W), W = setTimeout(() => {
        W = null, _ = Date.now(), A();
      }, 250);
    }
    function oe() {
      W || Date.now() - _ < 800 || Q();
    }
    s({ refresh: oe });
    let ce = !1;
    return e.onMounted(async () => {
      J(), _ = Date.now(), await A(), !ce && (I = Re((U) => {
        U.type !== "changed" || !["all", "task", "meeting", "project", "org"].includes(U.scope) || Q();
      }));
    }), e.onBeforeUnmount(() => {
      ce = !0, I?.(), I = null, W && clearTimeout(W), bt.value = "";
    }), (U, F) => (e.openBlock(), e.createElementBlock("div", qk, [
      e.createElementVNode("header", Hk, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(U.$t("任务")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(U.$t("会议决议拆出的任务，在这里接收、跟进、处理异议")),
          1
          /* TEXT */
        )
      ]),
      u.value ? (e.openBlock(), e.createElementBlock("p", Kk, [
        F[13] || (F[13] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(u.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", Wk, [
        e.createElementVNode("div", Gk, [
          e.createCommentVNode(`
          筛选（2026-12-02 统一样式）：同一个筛选控件 FilterMenu。表格里有对应列的在表头筛（任务名称 / 部门负责人 / 截止 / 状态），
          没有对应列的放在顶部这一行（项目 / 会议 / 派发人）。
        `),
          e.createElementVNode("div", Yk, [
            e.createElementVNode("div", {
              class: "mm-seg",
              role: "tablist",
              "aria-label": U.$t("任务视图")
            }, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(i, (D) => e.createElementVNode("button", {
                  key: D.key,
                  type: "button",
                  role: "tab",
                  "aria-selected": d.value === D.key,
                  class: e.normalizeClass({ on: d.value === D.key }),
                  title: D.hint,
                  "data-test": `mm-tasks-view-${D.key}`,
                  onClick: (ae) => d.value = D.key
                }, e.toDisplayString(D.title), 11, Qk)),
                64
                /* STABLE_FRAGMENT */
              ))
            ], 8, Jk),
            e.createVNode(Ge, {
              modelValue: r.projectId,
              "onUpdate:modelValue": F[0] || (F[0] = (D) => r.projectId = D),
              label: U.$t("项目"),
              options: g.value.projects,
              "data-test": "mm-tasks-project"
            }, null, 8, ["modelValue", "label", "options"]),
            e.createVNode(Ge, {
              modelValue: r.meetingId,
              "onUpdate:modelValue": F[1] || (F[1] = (D) => r.meetingId = D),
              label: U.$t("会议"),
              options: g.value.meetings,
              disabled: !g.value.meetings.length,
              "data-test": "mm-tasks-meeting"
            }, null, 8, ["modelValue", "label", "options", "disabled"]),
            e.createVNode(Ge, {
              modelValue: r.ownerId,
              "onUpdate:modelValue": F[2] || (F[2] = (D) => r.ownerId = D),
              label: U.$t("派发人"),
              options: g.value.owners,
              disabled: !g.value.owners.length,
              hint: U.$t("任务负责人（确认方案、把任务派发出去的人）"),
              "data-test": "mm-tasks-owner"
            }, null, 8, ["modelValue", "label", "options", "disabled", "hint"]),
            R.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-link mm-tasks__reset",
              "data-test": "mm-tasks-reset",
              onClick: $
            }, [
              F[14] || (F[14] = e.createElementVNode(
                "i",
                {
                  class: "ri-refresh-line",
                  "aria-hidden": "true"
                },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(U.$t("重置")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            F[15] || (F[15] = e.createElementVNode(
              "span",
              { class: "grow" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-icon-btn",
              disabled: b.value,
              "aria-label": U.$t("刷新"),
              title: U.$t("刷新"),
              onClick: A
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(b.value ? "ri-loader-4-line spin" : "ri-refresh-line")
                },
                null,
                2
                /* CLASS */
              )
            ], 8, Xk)
          ]),
          w.value ? (e.openBlock(), e.createElementBlock("p", Zk, [
            F[16] || (F[16] = e.createElementVNode(
              "i",
              {
                class: "ri-information-line",
                "aria-hidden": "true"
              },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(U.$t("另有 {n} 项任务的截止日期不在所选范围", { n: w.value })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "button",
              {
                type: "button",
                class: "ss-link",
                "data-test": "mm-tasks-due-clear",
                onClick: F[3] || (F[3] = (D) => C.value = "any")
              },
              e.toDisplayString(U.$t("不限日期")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createVNode(Ip, {
            tasks: z.value,
            "selected-id": f.value,
            actions: "",
            "empty-text": h.value,
            onSelect: F[10] || (F[10] = (D) => f.value = D.id),
            onView: F[11] || (F[11] = (D) => f.value = D.id)
          }, {
            "head-title": e.withCtx(() => [
              e.createVNode(Ge, {
                variant: "head",
                label: U.$t("任务"),
                active: !!r.name.trim(),
                value: r.name.trim(),
                "data-test": "mm-tasks-name-filter"
              }, {
                default: e.withCtx(() => [
                  e.createElementVNode("label", xk, [
                    F[17] || (F[17] = e.createElementVNode(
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
                      "onUpdate:modelValue": F[4] || (F[4] = (D) => r.name = D),
                      type: "search",
                      placeholder: U.$t("任务名称（支持模糊匹配）"),
                      "aria-label": U.$t("任务名称"),
                      "data-test": "mm-tasks-name"
                    }, null, 8, eg), [
                      [e.vModelText, r.name]
                    ])
                  ]),
                  e.createElementVNode("p", tg, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(U.$t("连续片段、空格分开的几个词、按顺序出现的字都能找到")),
                      1
                      /* TEXT */
                    ),
                    r.name ? (e.openBlock(), e.createElementBlock(
                      "button",
                      {
                        key: 0,
                        type: "button",
                        class: "ss-link",
                        "data-test": "mm-tasks-name-clear",
                        onClick: F[5] || (F[5] = (D) => r.name = "")
                      },
                      e.toDisplayString(U.$t("清除")),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                _: 1
                /* STABLE */
              }, 8, ["label", "active", "value"])
            ]),
            "head-assignee": e.withCtx(() => [
              e.createVNode(Ge, {
                modelValue: r.assigneeId,
                "onUpdate:modelValue": F[6] || (F[6] = (D) => r.assigneeId = D),
                variant: "head",
                label: U.$t("部门负责人"),
                options: g.value.assignees,
                hint: U.$t("部门负责人（接收并执行任务的人）"),
                "data-test": "mm-tasks-assignee"
              }, null, 8, ["modelValue", "label", "options", "hint"])
            ]),
            "head-due": e.withCtx(() => [
              e.createVNode(Ge, {
                variant: "head",
                label: U.$t("截止"),
                active: !!(r.dueFrom || r.dueTo),
                value: M.value,
                "data-test": "mm-tasks-due"
              }, {
                default: e.withCtx(({ close: D }) => [
                  e.createElementVNode("ul", {
                    class: "mm-fm-pop__list",
                    role: "listbox",
                    "aria-label": U.$t("截止日期范围")
                  }, [
                    (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(a, (ae) => e.createElementVNode("li", {
                        key: ae.key
                      }, [
                        e.createElementVNode("button", {
                          type: "button",
                          role: "option",
                          class: e.normalizeClass(["mm-fm-pop__opt", { on: C.value === ae.key }]),
                          "aria-selected": C.value === ae.key,
                          "data-test": `mm-tasks-due-preset-${ae.key}`,
                          onClick: (k) => {
                            C.value = ae.key, D();
                          }
                        }, [
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(ae.label),
                            1
                            /* TEXT */
                          ),
                          C.value === ae.key ? (e.openBlock(), e.createElementBlock("i", ag)) : e.createCommentVNode("v-if", !0)
                        ], 10, ng)
                      ])),
                      64
                      /* STABLE_FRAGMENT */
                    ))
                  ], 8, lg),
                  F[18] || (F[18] = e.createElementVNode(
                    "div",
                    {
                      class: "mm-fm-pop__sep",
                      "aria-hidden": "true"
                    },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createElementVNode(
                    "span",
                    og,
                    e.toDisplayString(C.value === "custom" ? U.$t("自定义（已选）") : U.$t("自定义")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("div", {
                    class: "mm-fm-pop__range",
                    role: "group",
                    "aria-label": U.$t("截止日期范围")
                  }, [
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": F[7] || (F[7] = (ae) => r.dueFrom = ae),
                      type: "date",
                      max: r.dueTo || void 0,
                      "aria-label": U.$t("开始日期"),
                      "data-test": "mm-tasks-due-from"
                    }, null, 8, rg), [
                      [e.vModelText, r.dueFrom]
                    ]),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(U.$t("至")),
                      1
                      /* TEXT */
                    ),
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": F[8] || (F[8] = (ae) => r.dueTo = ae),
                      type: "date",
                      min: r.dueFrom || void 0,
                      "aria-label": U.$t("结束日期"),
                      "data-test": "mm-tasks-due-to"
                    }, null, 8, ig), [
                      [e.vModelText, r.dueTo]
                    ])
                  ], 8, sg)
                ]),
                _: 1
                /* STABLE */
              }, 8, ["label", "active", "value"])
            ]),
            "head-status": e.withCtx(() => [
              e.createVNode(Ge, {
                modelValue: r.status,
                "onUpdate:modelValue": F[9] || (F[9] = (D) => r.status = D),
                variant: "head",
                label: U.$t("状态"),
                options: g.value.statuses,
                "data-test": "mm-tasks-status"
              }, null, 8, ["modelValue", "label", "options"])
            ]),
            _: 1
            /* STABLE */
          }, 8, ["tasks", "selected-id", "empty-text"])
        ])
      ]),
      f.value ? (e.openBlock(), e.createBlock(Rk, {
        key: f.value,
        "task-id": f.value,
        "refresh-seq": y.value,
        onClose: F[12] || (F[12] = (D) => f.value = ""),
        onChanged: A,
        onRole: K
      }, null, 8, ["task-id", "refresh-seq"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), dg = /* @__PURE__ */ pe(cg, [["__scopeId", "data-v-f95668b4"]]), mg = { day: 30, week: 12, month: 4 }, ug = 864e5;
function at(l) {
  const s = new Date(l);
  return new Date(s.getFullYear(), s.getMonth(), s.getDate()).getTime();
}
function pg(l) {
  const s = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(l || ""));
  if (!s) return null;
  const n = new Date(Number(s[1]), Number(s[2]) - 1, Number(s[3])).getTime();
  return Number.isFinite(n) ? n : null;
}
function Le(l, s) {
  const n = new Date(l);
  return new Date(n.getFullYear(), n.getMonth(), n.getDate() + s).getTime();
}
function Tl(l, s) {
  return Math.round((s - l) / ug);
}
function vg(l) {
  return l.status === "done" ? "ok" : l.objection && l.objection.stage !== "resolved" ? "warn" : l.overdue ? "bad" : l.status === "to_accept" ? "muted" : "brand";
}
function kg(l, s) {
  const n = new Date(l);
  if (s === "month") return new Date(n.getFullYear(), n.getMonth(), 1).getTime();
  const i = (n.getDay() + 6) % 7;
  return Le(at(l), -i);
}
function gg(l, s) {
  const n = new Date(l);
  if (s === "month") return new Date(n.getFullYear(), n.getMonth() + 1, 1).getTime();
  const i = (7 - (n.getDay() + 6) % 7) % 7;
  return Le(at(l), i);
}
function Il(l, s, n, i) {
  const m = at(n), a = s.filter((u) => u.status !== "cancelled"), c = (u) => {
    const p = at(u.createdAt || n), g = pg(u.due);
    let j = g !== null ? Le(g, 1) : Math.max(Le(m, 1), Le(p, 1));
    j <= p && (j = Le(p, 1));
    const z = u.status === "done" && u.doneAt ? at(u.doneAt) : void 0, w = u.overdue && g !== null && u.status !== "done" && m >= j ? Le(m, 1) : void 0;
    return { id: u.id, title: u.title, start: p, end: j, noDue: g === null, doneDay: z, lateUntil: w, percent: Math.max(0, Math.min(100, Math.round(u.percent || 0))), tone: vg(u), task: u };
  }, o = (u, p) => u.start - p.start || u.end - p.end || u.title.localeCompare(p.title), d = (u, p) => {
    const g = p.map(c).sort(o), j = [
      ...g.flatMap((z) => [z.start, z.end, ...z.lateUntil ? [z.lateUntil] : []]),
      ...u ? [u.day, Le(u.day, 1)] : []
    ];
    return {
      meeting: u,
      tasks: g,
      span: g.length ? { start: Math.min(...j), end: Math.max(...j) } : null,
      done: p.filter((z) => z.status === "done").length,
      overdue: p.filter((z) => z.overdue && z.status !== "done").length
    };
  }, r = new Set(l.map((u) => u.id)), N = [...l].sort((u, p) => u.time - p.time || u.title.localeCompare(p.title)).map((u) => d({ ...u, day: at(u.time) }, a.filter((p) => p.meetingId === u.id))), f = a.filter((u) => !r.has(u.meetingId));
  f.length && N.push(d(null, f));
  const y = [m, Le(m, 1), ...N.flatMap((u) => [...u.span ? [u.span.start, u.span.end] : [], ...u.meeting ? [u.meeting.day] : []])], b = kg(Le(Math.min(...y), -2), i), B = gg(Le(Math.max(...y), 3), i);
  return { from: b, to: B, days: Tl(b, B), today: m, groups: N };
}
function yg(l, s, n) {
  const i = Il(l, s, n, "day");
  return i.days <= 50 ? "day" : i.days <= 220 ? "week" : "month";
}
function fg(l, s) {
  const n = [];
  let i = l;
  for (; i < s; ) {
    const m = new Date(i), a = Math.min(new Date(m.getFullYear(), m.getMonth() + 1, 1).getTime(), s);
    n.push({ start: i, end: a, label: `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, "0")}` }), i = a;
  }
  return n;
}
function $g(l, s, n) {
  if (n === "month") return [];
  const i = [];
  for (let m = l; m < s; m = Le(m, n === "day" ? 1 : 7)) {
    const a = new Date(m);
    i.push(n === "day" ? { at: m, label: String(a.getDate()), weekend: a.getDay() === 0 || a.getDay() === 6 } : { at: m, label: `${a.getMonth() + 1}/${a.getDate()}` });
  }
  return i;
}
const Ng = {
  class: "mm-gantt",
  "data-test": "mm-gantt"
}, Vg = { class: "mm-gantt__bar" }, Eg = {
  class: "ss-muted",
  "data-test": "mm-gantt-summary"
}, bg = ["aria-label"], hg = ["aria-label"], _g = ["aria-selected", "data-test", "onClick"], Bg = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-gantt-empty"
}, wg = { class: "mm-gantt__row head" }, Sg = { class: "mm-gantt__label head" }, Dg = { class: "mm-gantt__track head" }, Cg = { class: "mm-gantt__months" }, Tg = {
  key: 0,
  class: "mm-gantt__ticks"
}, Ig = { class: "mm-gantt__body" }, Mg = ["title"], Ag = ["data-test"], zg = { class: "mm-gantt__label" }, jg = ["aria-expanded", "aria-label", "disabled", "onClick"], Lg = ["title", "onClick"], Fg = {
  key: 1,
  class: "mm-gantt__name static"
}, Pg = { class: "mm-gantt__track" }, Og = ["title", "aria-label"], Ug = ["data-test"], Rg = { class: "mm-gantt__label" }, qg = ["title", "onClick"], Hg = { class: "mm-gantt__track" }, Kg = ["title", "aria-label", "data-test", "onClick"], Wg = ["title", "data-test"], Gg = ["title"], $t = 260, Yg = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectGantt",
  props: {
    meetings: {},
    tasks: {},
    now: {}
  },
  setup(l) {
    const s = l, n = [
      { key: "day", label: t.t("日") },
      { key: "week", label: t.t("周") },
      { key: "month", label: t.t("月") }
    ], i = () => s.now ?? Date.now(), m = e.ref(yg(s.meetings, s.tasks, i())), a = e.computed(() => Il(s.meetings, s.tasks, i(), m.value)), c = e.computed(() => mg[m.value]), o = e.computed(() => a.value.days * c.value), d = e.computed(() => fg(a.value.from, a.value.to)), r = e.computed(() => $g(a.value.from, a.value.to, m.value)), N = ($) => Tl(a.value.from, $) * c.value, f = e.computed(() => s.tasks.filter(($) => $.status !== "cancelled")), y = e.computed(() => f.value.length), b = e.computed(() => f.value.filter(($) => $.status === "done").length), B = e.computed(() => f.value.filter(($) => $.overdue && $.status !== "done").length), u = e.reactive(/* @__PURE__ */ new Set()), p = ($) => $.meeting?.id || "__other", g = ($) => $.tasks.length > 0 && !u.has(p($));
    function j($) {
      const V = p($);
      u.has(V) ? u.delete(V) : u.add(V);
    }
    function z($) {
      return $ === "failed" ? "bad" : $ === "dispatched" || $ === "ended" ? "ok" : "brand";
    }
    function w($) {
      return $.task.status === "done" ? wt($.task) : `${$.percent}% · ${wt($.task)}`;
    }
    function C($) {
      const V = [
        $.title,
        t.t("负责人 {name}", { name: [$.task.assigneeName, $.task.deptName].filter(Boolean).join(" · ") }),
        t.t("下发 {d}", { d: Ye($.task.createdAt) }) + " · " + ($.noDue ? t.t("没有截止日") : t.t("截止 {d}", { d: $.task.due })),
        `${w($)}${$.task.overdue && $.task.status !== "done" ? ` · ${t.t("逾期 {n} 天", { n: $.task.overdueDays })}` : ""}`
      ];
      return $.doneDay !== void 0 && V.push(t.t("完成于 {d}", { d: Ye($.task.doneAt) })), V.join(`
`);
    }
    const M = e.ref(null);
    function R($ = !1) {
      const V = M.value;
      if (!V) return;
      const E = typeof getComputedStyle == "function" && getComputedStyle(V).direction === "rtl", A = Math.max(0, N(a.value.today) - (V.clientWidth - $t) / 3) * (E ? -1 : 1);
      $ && typeof V.scrollTo == "function" ? V.scrollTo({ left: A, behavior: "smooth" }) : V.scrollLeft = A;
    }
    function h($) {
      m.value = $, e.nextTick(() => R());
    }
    return e.onMounted(() => {
      e.nextTick(() => R());
    }), e.watch(M, ($) => {
      $ && e.nextTick(() => R());
    }), ($, V) => (e.openBlock(), e.createElementBlock("div", Ng, [
      e.createElementVNode("div", Vg, [
        e.createElementVNode(
          "span",
          Eg,
          e.toDisplayString($.$t("{m} 场会议 · {t} 项任务（已完成 {d}，逾期 {o}）", { m: l.meetings.length, t: y.value, d: b.value, o: B.value })),
          1
          /* TEXT */
        ),
        V[9] || (V[9] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("ul", {
          class: "mm-gantt__legend",
          "aria-label": $.$t("图例")
        }, [
          e.createElementVNode("li", null, [
            V[1] || (V[1] = e.createElementVNode(
              "i",
              {
                class: "dia",
                "aria-hidden": "true"
              },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString($.$t("会议")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            V[2] || (V[2] = e.createElementVNode(
              "i",
              {
                class: "sw brand",
                "aria-hidden": "true"
              },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString($.$t("进行中")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            V[3] || (V[3] = e.createElementVNode(
              "i",
              {
                class: "sw muted",
                "aria-hidden": "true"
              },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString($.$t("待接收")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            V[4] || (V[4] = e.createElementVNode(
              "i",
              {
                class: "sw ok",
                "aria-hidden": "true"
              },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString($.$t("已完成")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            V[5] || (V[5] = e.createElementVNode(
              "i",
              {
                class: "sw warn",
                "aria-hidden": "true"
              },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString($.$t("异议处理中")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            V[6] || (V[6] = e.createElementVNode(
              "i",
              {
                class: "sw bad",
                "aria-hidden": "true"
              },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString($.$t("逾期")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            V[7] || (V[7] = e.createElementVNode(
              "i",
              {
                class: "now",
                "aria-hidden": "true"
              },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString($.$t("今天")),
              1
              /* TEXT */
            )
          ])
        ], 8, bg),
        e.createElementVNode("div", {
          class: "mm-gantt__scale",
          role: "tablist",
          "aria-label": $.$t("时间刻度")
        }, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(n, (E) => e.createElementVNode("button", {
              key: E.key,
              type: "button",
              role: "tab",
              "aria-selected": m.value === E.key,
              class: e.normalizeClass({ on: m.value === E.key }),
              "data-test": `mm-gantt-scale-${E.key}`,
              onClick: (A) => h(E.key)
            }, e.toDisplayString(E.label), 11, _g)),
            64
            /* STABLE_FRAGMENT */
          ))
        ], 8, hg),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-gantt-today",
          onClick: V[0] || (V[0] = (E) => R(!0))
        }, [
          V[8] || (V[8] = e.createElementVNode(
            "i",
            { class: "ri-focus-3-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString($.$t("回到今天")),
            1
            /* TEXT */
          )
        ])
      ]),
      a.value.groups.length ? (e.openBlock(), e.createElementBlock(
        "div",
        {
          key: 1,
          ref_key: "frame",
          ref: M,
          class: e.normalizeClass(["mm-gantt__frame", `scale-${m.value}`]),
          style: e.normalizeStyle({ "--lw": `${$t}px`, "--cw": `${o.value}px`, "--px": `${c.value}px` })
        },
        [
          e.createElementVNode(
            "div",
            {
              class: "mm-gantt__inner",
              style: e.normalizeStyle({ width: `${$t + o.value}px` })
            },
            [
              e.createCommentVNode(" 表头：月份 + 刻度（滚动时贴顶） "),
              e.createElementVNode("div", wg, [
                e.createElementVNode(
                  "div",
                  Sg,
                  e.toDisplayString($.$t("会议 / 任务")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", Dg, [
                  e.createElementVNode("div", Cg, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(d.value, (E) => (e.openBlock(), e.createElementBlock(
                        "span",
                        {
                          key: E.start,
                          style: e.normalizeStyle({ insetInlineStart: `${N(E.start)}px`, width: `${N(E.end) - N(E.start)}px` })
                        },
                        e.toDisplayString(E.label),
                        5
                        /* TEXT, STYLE */
                      ))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ]),
                  r.value.length ? (e.openBlock(), e.createElementBlock("div", Tg, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(r.value, (E) => (e.openBlock(), e.createElementBlock(
                        "span",
                        {
                          key: E.at,
                          class: e.normalizeClass({ we: E.weekend, today: E.at === a.value.today }),
                          style: e.normalizeStyle({ insetInlineStart: `${N(E.at)}px`, width: `${m.value === "day" ? c.value : c.value * 7}px` })
                        },
                        e.toDisplayString(E.label),
                        7
                        /* TEXT, CLASS, STYLE */
                      ))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : e.createCommentVNode("v-if", !0)
                ])
              ]),
              e.createElementVNode("div", Ig, [
                e.createElementVNode("div", {
                  class: "mm-gantt__today",
                  style: e.normalizeStyle({ insetInlineStart: `${$t + N(a.value.today) + c.value / 2}px` }),
                  title: $.$t("今天"),
                  "aria-hidden": "true"
                }, null, 12, Mg),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(a.value.groups, (E) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    {
                      key: E.meeting?.id || "__other"
                    },
                    [
                      e.createCommentVNode(" 会议行：菱形 = 开会那天；浅色条 = 这场会派出去的任务从头到尾的时间段 "),
                      e.createElementVNode("div", {
                        class: "mm-gantt__row meeting",
                        "data-test": `mm-gantt-m-${E.meeting?.id || "other"}`
                      }, [
                        e.createElementVNode("div", zg, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "mm-gantt__fold",
                            "aria-expanded": g(E),
                            "aria-label": g(E) ? $.$t("收起") : $.$t("展开"),
                            disabled: !E.tasks.length,
                            onClick: (A) => j(E)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(g(E) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                              },
                              null,
                              2
                              /* CLASS */
                            )
                          ], 8, jg),
                          E.meeting ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: "mm-gantt__name",
                            title: $.$t("打开会议：{t}", { t: E.meeting.title }),
                            onClick: (A) => e.unref(Ce)({ kind: "meeting", id: E.meeting.id })
                          }, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(E.meeting.title),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("small", null, [
                              e.createTextVNode(
                                e.toDisplayString(e.unref(Ye)(E.meeting.time)) + " · " + e.toDisplayString(e.unref(It)[E.meeting.status] || E.meeting.status),
                                1
                                /* TEXT */
                              ),
                              E.tasks.length ? (e.openBlock(), e.createElementBlock(
                                e.Fragment,
                                { key: 0 },
                                [
                                  e.createTextVNode(
                                    " · " + e.toDisplayString($.$t("{d}/{n} 项完成", { d: E.done, n: E.tasks.length })),
                                    1
                                    /* TEXT */
                                  )
                                ],
                                64
                                /* STABLE_FRAGMENT */
                              )) : e.createCommentVNode("v-if", !0)
                            ])
                          ], 8, Lg)) : (e.openBlock(), e.createElementBlock("span", Fg, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString($.$t("其他任务")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString($.$t("不属于上面任何一场会议")) + " · " + e.toDisplayString($.$t("{d}/{n} 项完成", { d: E.done, n: E.tasks.length })),
                              1
                              /* TEXT */
                            )
                          ]))
                        ]),
                        e.createElementVNode("div", Pg, [
                          E.span ? (e.openBlock(), e.createElementBlock(
                            "i",
                            {
                              key: 0,
                              class: "mm-gantt__span",
                              style: e.normalizeStyle({ insetInlineStart: `${N(E.span.start)}px`, width: `${N(E.span.end) - N(E.span.start)}px` }),
                              "aria-hidden": "true"
                            },
                            null,
                            4
                            /* STYLE */
                          )) : e.createCommentVNode("v-if", !0),
                          E.meeting ? (e.openBlock(), e.createElementBlock("i", {
                            key: 1,
                            class: e.normalizeClass(["mm-gantt__dia", z(E.meeting.status)]),
                            style: e.normalizeStyle({ insetInlineStart: `${N(E.meeting.day) + c.value / 2}px` }),
                            title: `${E.meeting.title} · ${e.unref(nt)(E.meeting.time)}`,
                            role: "img",
                            "aria-label": $.$t("{t}，{d} 开会", { t: E.meeting.title, d: e.unref(Ye)(E.meeting.time) })
                          }, null, 14, Og)) : e.createCommentVNode("v-if", !0)
                        ])
                      ], 8, Ag),
                      e.createCommentVNode(" 任务行 "),
                      g(E) ? (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        e.renderList(E.tasks, (A) => (e.openBlock(), e.createElementBlock("div", {
                          key: A.id,
                          class: "mm-gantt__row task",
                          "data-test": `mm-gantt-t-${A.id}`
                        }, [
                          e.createElementVNode("div", Rg, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "mm-gantt__name task",
                              title: $.$t("打开任务：{t}", { t: A.title }),
                              onClick: (K) => e.unref(Ce)({ kind: "task", id: A.id })
                            }, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(A.title),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("small", null, [
                                e.createTextVNode(
                                  e.toDisplayString(A.task.assigneeName),
                                  1
                                  /* TEXT */
                                ),
                                A.task.deptName ? (e.openBlock(), e.createElementBlock(
                                  e.Fragment,
                                  { key: 0 },
                                  [
                                    e.createTextVNode(
                                      " · " + e.toDisplayString(A.task.deptName),
                                      1
                                      /* TEXT */
                                    )
                                  ],
                                  64
                                  /* STABLE_FRAGMENT */
                                )) : e.createCommentVNode("v-if", !0)
                              ])
                            ], 8, qg)
                          ]),
                          e.createElementVNode("div", Hg, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: e.normalizeClass(["mm-gantt__task", [A.tone, { nodue: A.noDue }]]),
                              style: e.normalizeStyle({ insetInlineStart: `${N(A.start)}px`, width: `${Math.max(c.value, N(A.end) - N(A.start))}px` }),
                              title: C(A),
                              "aria-label": C(A),
                              "data-test": `mm-gantt-bar-${A.id}`,
                              onClick: (K) => e.unref(Ce)({ kind: "task", id: A.id })
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: "fill",
                                  style: e.normalizeStyle({ width: `${A.percent}%` }),
                                  "aria-hidden": "true"
                                },
                                null,
                                4
                                /* STYLE */
                              )
                            ], 14, Kg),
                            A.lateUntil ? (e.openBlock(), e.createElementBlock("i", {
                              key: 0,
                              class: "mm-gantt__late",
                              style: e.normalizeStyle({ insetInlineStart: `${N(A.end)}px`, width: `${N(A.lateUntil) - N(A.end)}px` }),
                              title: $.$t("逾期 {n} 天", { n: A.task.overdueDays }),
                              "data-test": `mm-gantt-late-${A.id}`
                            }, null, 12, Wg)) : e.createCommentVNode("v-if", !0),
                            A.doneDay !== void 0 ? (e.openBlock(), e.createElementBlock("i", {
                              key: 1,
                              class: "mm-gantt__done",
                              style: e.normalizeStyle({ insetInlineStart: `${N(A.doneDay) + c.value / 2}px` }),
                              title: $.$t("完成于 {d}", { d: e.unref(Ye)(A.task.doneAt) }),
                              "aria-hidden": "true"
                            }, null, 12, Gg)) : e.createCommentVNode("v-if", !0),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-gantt__pct", A.tone]),
                                style: e.normalizeStyle({ insetInlineStart: `${Math.max(N(A.end), A.lateUntil ? N(A.lateUntil) : 0) + 6}px` })
                              },
                              e.toDisplayString(w(A)),
                              7
                              /* TEXT, CLASS, STYLE */
                            )
                          ])
                        ], 8, Ug))),
                        128
                        /* KEYED_FRAGMENT */
                      )) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ],
            4
            /* STYLE */
          )
        ],
        6
        /* CLASS, STYLE */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        Bg,
        e.toDisplayString($.$t("这个项目还没有会议和任务")),
        1
        /* TEXT */
      ))
    ]));
  }
}), Jg = /* @__PURE__ */ pe(Yg, [["__scopeId", "data-v-1efd3c33"]]), Qg = {
  class: "mm-rv",
  "data-test": "mm-report-view"
}, Xg = { class: "mm-rv__head" }, Zg = { class: "mm-rv__meta" }, xg = { key: 0 }, ey = { key: 1 }, ty = {
  key: 2,
  class: "ok"
}, ly = ["aria-label"], ny = { key: 0 }, ay = { class: "mm-rv__hint" }, oy = ["innerHTML"], sy = /* @__PURE__ */ e.defineComponent({
  __name: "ReportView",
  props: {
    report: {},
    approverName: {}
  },
  setup(l) {
    const s = l, n = e.computed(() => s.report.stats ?? { total: 0, done: 0, cancelled: 0, overdue: 0, onTime: 0, late: 0, completionRate: 0 }), i = e.computed(() => At.renderMarkdown(s.report.markdown || ""));
    return (m, a) => (e.openBlock(), e.createElementBlock("article", Qg, [
      e.createElementVNode("header", Xg, [
        e.createElementVNode("div", Zg, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(l.report.kind === "summary" ? m.$t("项目总结报告") : m.$t("进度汇总报告")),
            1
            /* TEXT */
          ),
          l.report.periodFrom && l.report.periodTo ? (e.openBlock(), e.createElementBlock(
            "span",
            xg,
            e.toDisplayString(m.$t("统计区间 {a} ~ {b}", { a: e.unref(Pt)(l.report.periodFrom), b: e.unref(Pt)(l.report.periodTo) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(m.$t("生成于 {t}", { t: e.unref(We)(l.report.generatedAt) })),
            1
            /* TEXT */
          ),
          l.report.editedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            ey,
            e.toDisplayString(m.$t("修改于 {t}", { t: e.unref(We)(l.report.editedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          l.report.approvedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            ty,
            e.toDisplayString(m.$t("{who} 于 {t} 审核通过", { who: l.approverName || "—", t: e.unref(We)(l.report.approvedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode("ul", {
          class: "mm-rv__stats",
          "aria-label": m.$t("统计（由系统计算）")
        }, [
          e.createElementVNode("li", null, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(n.value.done) + "/" + e.toDisplayString(n.value.total),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(m.$t("已完成")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(e.unref(Ke)(n.value.completionRate)) + "%",
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(m.$t("完成率")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(n.value.onTime),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(m.$t("按期")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode(
            "li",
            {
              class: e.normalizeClass({ warn: n.value.late > 0 })
            },
            [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(n.value.late),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(m.$t("延期")),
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
              class: e.normalizeClass({ bad: n.value.overdue > 0 })
            },
            [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(n.value.overdue),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(m.$t("逾期")),
                1
                /* TEXT */
              )
            ],
            2
            /* CLASS */
          ),
          n.value.cancelled ? (e.openBlock(), e.createElementBlock("li", ny, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(n.value.cancelled),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(m.$t("已取消")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ], 8, ly),
        e.createElementVNode("p", ay, [
          a[0] || (a[0] = e.createElementVNode(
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
            e.toDisplayString(m.$t("报告里的数字由系统按任务数据计算，模型只写叙述")),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createCommentVNode(" eslint-disable-next-line vue/no-v-html -- renderMarkdown 出口已净化 "),
      e.createElementVNode("div", {
        class: "mm-rv__md",
        innerHTML: i.value
      }, null, 8, oy)
    ]));
  }
}), Ml = /* @__PURE__ */ pe(sy, [["__scopeId", "data-v-776da457"]]), ry = {
  class: "mm-prp",
  "data-test": "mm-project-reports"
}, iy = { class: "mm-prp__bar" }, cy = { class: "ss-muted" }, dy = ["disabled"], my = {
  key: 0,
  class: "ss-note warn"
}, uy = {
  key: 1,
  class: "ss-note danger"
}, py = {
  key: 2,
  class: "ss-empty"
}, vy = { class: "mm-prp__stack" }, ky = ["disabled", "aria-label"], gy = ["aria-label"], yy = ["tabindex", "aria-selected", "data-id", "data-test", "onClick"], fy = ["disabled", "aria-label"], $y = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectReports",
  props: {
    project: {},
    focusReportId: { default: "" },
    canGenerate: { type: Boolean, default: !1 }
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, i = s, m = $e.useNotificationStore(), a = e.ref(!1), c = e.ref(""), o = e.ref(0), d = e.ref(""), r = e.ref(null);
    let N = null;
    const f = e.computed(() => {
      const h = [...n.project.weeklyReports ?? []];
      return r.value && !h.some(($) => $.id === r.value.id) && h.push(r.value), h.sort(($, V) => V.generatedAt - $.generatedAt);
    }), y = e.computed(() => f.value.find((h) => h.id === d.value) ?? f.value[0] ?? null), b = e.computed(() => ke.value?.settings.reportCycleDays ?? 7);
    e.watch(() => [n.project.id, n.focusReportId], () => {
      d.value = n.focusReportId && f.value.some((h) => h.id === n.focusReportId) ? n.focusReportId : "";
    }, { immediate: !0 }), e.watch(() => n.project.id, () => {
      r.value = null, c.value = "";
    });
    const B = e.ref(null), u = e.reactive({ left: !1, right: !1 });
    function p() {
      const h = B.value;
      if (!h) {
        u.left = !1, u.right = !1;
        return;
      }
      const $ = h.scrollWidth - h.clientWidth, V = Math.abs(h.scrollLeft), E = getComputedStyle(h).direction === "rtl", A = V <= 1, K = V >= $ - 1;
      u.left = $ > 1 && (E ? !K : !A), u.right = $ > 1 && (E ? !A : !K);
    }
    function g(h) {
      const $ = B.value;
      $ && $.scrollBy({ left: h * Math.max(160, $.clientWidth * 0.8), behavior: "smooth" });
    }
    function j(h) {
      const $ = B.value;
      !$ || $.scrollWidth <= $.clientWidth || Math.abs(h.deltaY) <= Math.abs(h.deltaX) || ($.scrollLeft += h.deltaY, h.preventDefault());
    }
    function z(h) {
      e.nextTick(() => {
        B.value?.querySelector(`[data-id="${CSS.escape(h)}"]`)?.scrollIntoView?.({ block: "nearest", inline: "nearest", behavior: "smooth" });
      });
    }
    function w(h) {
      d.value = h, z(h);
    }
    function C(h) {
      const $ = f.value;
      if (!$.length) return;
      const V = B.value ? getComputedStyle(B.value).direction === "rtl" : !1, E = Math.max(0, $.findIndex((K) => K.id === y.value?.id));
      let A = E;
      if (h.key === "ArrowRight") A = V ? E - 1 : E + 1;
      else if (h.key === "ArrowLeft") A = V ? E + 1 : E - 1;
      else if (h.key === "Home") A = 0;
      else if (h.key === "End") A = $.length - 1;
      else return;
      h.preventDefault(), A = Math.max(0, Math.min($.length - 1, A)), w($[A].id), e.nextTick(() => B.value?.querySelector(`[data-id="${CSS.escape($[A].id)}"]`)?.focus());
    }
    const M = typeof ResizeObserver < "u" ? new ResizeObserver(() => p()) : null;
    e.watch(B, (h, $) => {
      $ && M?.unobserve($), h && M?.observe(h), p();
    }), e.onMounted(p), e.watch(() => f.value.length, () => {
      e.nextTick(p);
    }), e.watch(() => y.value?.id, (h) => {
      h && z(h);
    });
    async function R() {
      a.value = !0, c.value = "", o.value = 0;
      const h = Date.now();
      N = setInterval(() => {
        o.value = Math.floor((Date.now() - h) / 1e3);
      }, 1e3);
      try {
        const $ = await ne("project.report.generate", { id: n.project.id });
        $?.id && (r.value = $, d.value = $.id), m.success(t.t("进度报告已生成")), i("changed");
      } catch ($) {
        c.value = se.errorMessage($);
      } finally {
        a.value = !1, N && clearInterval(N), N = null;
      }
    }
    return e.onBeforeUnmount(() => {
      N && clearInterval(N), M?.disconnect();
    }), (h, $) => (e.openBlock(), e.createElementBlock("div", ry, [
      e.createElementVNode("div", iy, [
        e.createElementVNode(
          "p",
          cy,
          e.toDisplayString(l.canGenerate ? h.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人；项目负责人也可以现在手动生成一份。", { n: b.value }) : h.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人。", { n: b.value })),
          1
          /* TEXT */
        ),
        $[2] || ($[2] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        n.canGenerate ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: "ss-btn primary sm",
          disabled: a.value,
          "data-test": "mm-report-generate",
          onClick: R
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(a.value ? "ri-loader-4-line spin" : "ri-file-chart-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(a.value ? h.$t("生成中… {s} 秒", { s: o.value }) : h.$t("生成一份进度报告")),
            1
            /* TEXT */
          )
        ], 8, dy)) : e.createCommentVNode("v-if", !0)
      ]),
      a.value && o.value > 60 ? (e.openBlock(), e.createElementBlock("p", my, [
        $[3] || ($[3] = e.createElementVNode(
          "i",
          { class: "ri-time-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(h.$t("比平时慢，模型还在写叙述；数字已由系统算好，模型不可用时会用模板兜底。")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", uy, [
        $[4] || ($[4] = e.createElementVNode(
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
      f.value.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          e.createCommentVNode(" 上下结构（2026-12-02）：上面一行日期卡片，超出一行左右滚动选择；下面是选中的报告 "),
          e.createElementVNode("div", vy, [
            e.createElementVNode(
              "div",
              {
                class: e.normalizeClass(["mm-prp__strip", { overflow: u.left || u.right }])
              },
              [
                u.left || u.right ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "mm-prp__nav",
                  disabled: !u.left,
                  "aria-label": h.$t("向左滚动"),
                  "data-test": "mm-report-prev",
                  onClick: $[0] || ($[0] = (V) => g(-1))
                }, [...$[5] || ($[5] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-arrow-left-s-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])], 8, ky)) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("ul", {
                  ref_key: "listEl",
                  ref: B,
                  class: "mm-prp__list",
                  role: "listbox",
                  "aria-orientation": "horizontal",
                  "aria-label": h.$t("进度报告列表"),
                  onScrollPassive: p,
                  onWheel: j,
                  onKeydown: C
                }, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(f.value, (V) => (e.openBlock(), e.createElementBlock("li", {
                      key: V.id
                    }, [
                      e.createElementVNode("button", {
                        type: "button",
                        role: "option",
                        tabindex: V.id === y.value?.id ? 0 : -1,
                        "aria-selected": V.id === y.value?.id,
                        class: e.normalizeClass({ on: V.id === y.value?.id }),
                        "data-id": V.id,
                        "data-test": `mm-report-${V.id}`,
                        onClick: (E) => w(V.id)
                      }, [
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(V.periodFrom && V.periodTo ? `${e.unref(Ye)(V.periodFrom)} ~ ${e.unref(Ye)(V.periodTo)}` : e.unref(We)(V.generatedAt)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(h.$t("完成率 {p}% · 逾期 {n}", { p: e.unref(Ke)(V.stats?.completionRate), n: V.stats?.overdue ?? 0 })),
                          1
                          /* TEXT */
                        )
                      ], 10, yy)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 40, gy),
                u.left || u.right ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "mm-prp__nav",
                  disabled: !u.right,
                  "aria-label": h.$t("向右滚动"),
                  "data-test": "mm-report-next",
                  onClick: $[1] || ($[1] = (V) => g(1))
                }, [...$[6] || ($[6] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-arrow-right-s-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])], 8, fy)) : e.createCommentVNode("v-if", !0)
              ],
              2
              /* CLASS */
            ),
            y.value ? (e.openBlock(), e.createBlock(Ml, {
              key: 0,
              report: y.value
            }, null, 8, ["report"])) : e.createCommentVNode("v-if", !0)
          ])
        ],
        2112
        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        py,
        e.toDisplayString(h.$t("还没有进度报告")),
        1
        /* TEXT */
      ))
    ]));
  }
}), Ny = /* @__PURE__ */ pe($y, [["__scopeId", "data-v-04251c77"]]), Vy = {
  class: "mm-psm",
  "data-test": "mm-project-summary"
}, Ey = {
  key: 0,
  class: "ss-note danger"
}, by = {
  key: 1,
  class: "ss-empty"
}, hy = {
  key: 0,
  class: "mm-psm__wait",
  "data-test": "mm-summary-waiting"
}, _y = {
  key: 1,
  class: "mm-psm__wait failed",
  "data-test": "mm-summary-missing"
}, By = ["disabled"], wy = {
  key: 0,
  class: "ss-note info"
}, Sy = {
  key: 1,
  class: "mm-psm__bar"
}, Dy = { class: "ss-muted" }, Cy = ["disabled"], Ty = ["disabled"], Iy = ["disabled"], My = { class: "ss-muted" }, Ay = ["disabled"], zy = ["disabled"], jy = {
  key: 2,
  class: "ss-note info"
}, Ly = {
  key: 3,
  class: "ss-note ok"
}, Fy = ["aria-label"], Py = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectSummary",
  props: {
    project: {},
    can: {},
    members: { default: () => [] },
    generating: { type: Boolean, default: !1 },
    isOwner: { type: Boolean, default: !1 }
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, i = s, m = Me.useDialog(), a = $e.useNotificationStore(), c = e.ref(!1), o = e.ref(""), d = e.ref(""), r = e.ref(!1), N = e.ref(""), f = e.ref(Date.now());
    let y = null;
    const b = e.computed(() => n.project.summary ?? null), B = e.computed(() => n.members?.find((C) => C.id === b.value?.approvedBy)?.name || ""), u = e.computed(() => {
      const C = n.project.closeCheck?.at, M = C ? Math.max(0, Math.floor((f.value - C) / 1e3)) : 0;
      return C ? M > 300 ? t.t("已经 {m} 分钟了，比平时慢；可以点「重新生成」再试一次", { m: Math.floor(M / 60) }) : t.t("已用时 {s} 秒；生成完会自动显示在这里", { s: M }) : t.t("生成完会自动显示在这里");
    });
    e.watch(() => n.project.id, () => {
      r.value = !1, d.value = "";
    }), e.onMounted(() => {
      y = setInterval(() => {
        f.value = Date.now();
      }, 1e3);
    }), e.onBeforeUnmount(() => {
      y && clearInterval(y);
    });
    async function p(C, M, R, h) {
      c.value = !0, o.value = C, d.value = "";
      try {
        return await ne(M, R), a.success(h), i("changed"), !0;
      } catch ($) {
        return d.value = se.errorMessage($), !1;
      } finally {
        c.value = !1, o.value = "";
      }
    }
    function g() {
      N.value = b.value?.markdown ?? "", r.value = !0;
    }
    async function j() {
      await p("save", "project.summary.save", { id: n.project.id, markdown: N.value }, t.t("总结报告已保存")) && (r.value = !1);
    }
    async function z(C) {
      C && !await m.confirm({
        title: t.t("重新生成总结报告"),
        message: b.value?.editedAt ? t.t("重新生成会覆盖你在线修改过的内容，确定吗？") : t.t("按当前项目数据重新生成一份总结报告？"),
        danger: !!b.value?.editedAt
      }) || await p("regen", "project.summary.regenerate", { id: n.project.id }, t.t("总结报告已重新生成"));
    }
    async function w() {
      await m.confirm({
        title: t.t("审核通过并归档"),
        message: t.t("归档后项目全部只读、不能重新激活，并通知全部项目成员。确定审核通过吗？"),
        confirmLabel: t.t("通过并归档")
      }) && await p("approve", "project.summary.approve", { id: n.project.id }, t.t("项目已归档"));
    }
    return (C, M) => (e.openBlock(), e.createElementBlock("div", Vy, [
      d.value ? (e.openBlock(), e.createElementBlock("p", Ey, [
        M[4] || (M[4] = e.createElementVNode(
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
      l.project.status === "active" ? (e.openBlock(), e.createElementBlock(
        "p",
        by,
        e.toDisplayString(C.$t("项目还在进行中。项目负责人「发起结项」且检查通过后，AI 会在这里生成项目总结报告（概况、关键决策、任务按期 / 延期完成情况、变更与裁决记录），审核通过后归档。")),
        1
        /* TEXT */
      )) : b.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          l.generating ? (e.openBlock(), e.createElementBlock("p", wy, [
            M[8] || (M[8] = e.createElementVNode(
              "i",
              { class: "ri-loader-4-line spin" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(C.$t("AI 正在重新生成总结报告，生成完会自动刷新")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          l.project.status === "closing" && l.can.reviewSummary ? (e.openBlock(), e.createElementBlock("div", Sy, [
            r.value ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createElementVNode(
                  "p",
                  My,
                  e.toDisplayString(C.$t("直接改 Markdown 正文；统计数字以系统计算为准，不随正文修改。")),
                  1
                  /* TEXT */
                ),
                M[11] || (M[11] = e.createElementVNode(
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
                  onClick: M[2] || (M[2] = (R) => r.value = !1)
                }, e.toDisplayString(C.$t("取消")), 9, Ay),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: c.value || !N.value.trim(),
                  "data-test": "mm-summary-save",
                  onClick: j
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
                    e.toDisplayString(C.$t("保存修改")),
                    1
                    /* TEXT */
                  )
                ], 8, zy)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  Dy,
                  e.toDisplayString(C.$t("看一遍总结，需要的话在线修改；审核通过后项目归档，全部只读，并通知项目成员。")),
                  1
                  /* TEXT */
                ),
                M[10] || (M[10] = e.createElementVNode(
                  "span",
                  { class: "grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm",
                  disabled: c.value || l.generating,
                  "data-test": "mm-summary-edit",
                  onClick: g
                }, [
                  M[9] || (M[9] = e.createElementVNode(
                    "i",
                    { class: "ri-edit-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(C.$t("在线修改")),
                    1
                    /* TEXT */
                  )
                ], 8, Cy),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm",
                  disabled: c.value || l.generating,
                  "data-test": "mm-summary-regen",
                  onClick: M[1] || (M[1] = (R) => z(!0))
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(c.value && o.value === "regen" ? "ri-loader-4-line spin" : "ri-refresh-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(C.$t("重新生成")),
                    1
                    /* TEXT */
                  )
                ], 8, Ty),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: c.value || l.generating,
                  "data-test": "mm-summary-approve",
                  onClick: w
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(c.value && o.value === "approve" ? "ri-loader-4-line spin" : "ri-checkbox-circle-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(C.$t("审核通过并归档")),
                    1
                    /* TEXT */
                  )
                ], 8, Iy)
              ],
              64
              /* STABLE_FRAGMENT */
            ))
          ])) : l.project.status === "closing" ? (e.openBlock(), e.createElementBlock("p", jy, [
            M[12] || (M[12] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(C.$t("总结报告待项目负责人审核，审核通过后项目归档。")),
              1
              /* TEXT */
            )
          ])) : l.project.status === "archived" ? (e.openBlock(), e.createElementBlock("p", Ly, [
            M[13] || (M[13] = e.createElementVNode(
              "i",
              { class: "ri-archive-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(C.$t("项目已归档，全部内容只读。")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          r.value ? e.withDirectives((e.openBlock(), e.createElementBlock("textarea", {
            key: 4,
            "onUpdate:modelValue": M[3] || (M[3] = (R) => N.value = R),
            class: "mm-psm__editor",
            rows: "24",
            "aria-label": C.$t("总结报告正文"),
            "data-test": "mm-summary-editor"
          }, null, 8, Fy)), [
            [e.vModelText, N.value]
          ]) : (e.openBlock(), e.createBlock(Ml, {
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
          l.generating || c.value && o.value === "regen" ? (e.openBlock(), e.createElementBlock("div", hy, [
            M[5] || (M[5] = e.createElementVNode(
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
                e.toDisplayString(C.$t("AI 正在生成项目总结报告…")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(u.value),
                1
                /* TEXT */
              )
            ])
          ])) : (e.openBlock(), e.createElementBlock("div", _y, [
            M[7] || (M[7] = e.createElementVNode(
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
                e.toDisplayString(C.$t("总结报告还没有生成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(l.isOwner ? C.$t("上次生成可能没成功，点「重新生成」再试一次") : C.$t("等项目负责人重新生成")),
                1
                /* TEXT */
              )
            ]),
            l.isOwner ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn sm primary",
              disabled: c.value,
              "data-test": "mm-summary-regen-empty",
              onClick: M[0] || (M[0] = (R) => z(!1))
            }, [
              M[6] || (M[6] = e.createElementVNode(
                "i",
                { class: "ri-refresh-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(C.$t("重新生成")),
                1
                /* TEXT */
              )
            ], 8, By)) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      ))
    ]));
  }
}), Oy = /* @__PURE__ */ pe(Py, [["__scopeId", "data-v-a7ff6e93"]]), Al = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/TModal.vue"];
if (!Al) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/TModal.vue");
const Tt = Al.default, Uy = { class: "mm-pp" }, Ry = {
  key: 0,
  class: "mm-pp__chosen"
}, qy = ["aria-label", "onClick"], Hy = { key: 1 }, Ky = { class: "mm-pp__search" }, Wy = ["placeholder"], Gy = ["aria-multiselectable"], Yy = { class: "mm-pp__dept" }, Jy = ["aria-selected", "disabled", "data-test", "onClick"], Qy = { key: 0 }, Xy = {
  key: 1,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Zy = {
  key: 0,
  class: "mm-pp__empty"
}, xy = /* @__PURE__ */ e.defineComponent({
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
  setup(l, { emit: s }) {
    const n = l, i = s, m = e.ref(""), a = e.computed(() => {
      const y = n.modelValue;
      return Array.isArray(y) ? y : y ? [y] : [];
    }), c = (y) => a.value.includes(y), o = (y) => n.depts.find((b) => b.id === y)?.name || "", d = e.computed(() => n.people.filter((y) => !y.left)), r = e.computed(() => a.value.map((y) => n.people.find((b) => b.id === y)).filter((y) => !!y)), N = e.computed(() => {
      const y = [], b = /* @__PURE__ */ new Map();
      for (const B of d.value) {
        if (!Wt(B, o(B.deptId), m.value)) continue;
        const u = b.get(B.deptId) ?? [];
        u.push(B), b.set(B.deptId, u);
      }
      for (const B of n.depts) {
        const u = b.get(B.id);
        u?.length && y.push({ id: B.id, name: B.name, people: u }), b.delete(B.id);
      }
      for (const [B, u] of b) y.push({ id: B, name: o(B) || "—", people: u });
      return y;
    });
    function f(y) {
      if (!n.multiple) {
        i("update:modelValue", y);
        return;
      }
      if (c(y)) {
        if (n.locked?.includes(y)) return;
        i("update:modelValue", a.value.filter((b) => b !== y));
      } else
        i("update:modelValue", [...a.value, y]);
    }
    return (y, b) => (e.openBlock(), e.createElementBlock("div", Uy, [
      l.multiple && r.value.length ? (e.openBlock(), e.createElementBlock("div", Ry, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(r.value, (B) => (e.openBlock(), e.createElementBlock("span", {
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
            l.locked?.includes(B.id) ? (e.openBlock(), e.createElementBlock(
              "em",
              Hy,
              e.toDisplayString(l.lockedHint || ""),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              "aria-label": y.$t("移除 {name}", { name: B.name }),
              onClick: (u) => f(B.id)
            }, [...b[1] || (b[1] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, qy))
          ]))),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", Ky, [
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
          "onUpdate:modelValue": b[0] || (b[0] = (B) => m.value = B),
          type: "search",
          placeholder: y.$t("搜索姓名、部门")
        }, null, 8, Wy), [
          [e.vModelText, m.value]
        ])
      ]),
      e.createElementVNode("ul", {
        class: "mm-pp__list",
        style: e.normalizeStyle({ maxHeight: `${l.maxHeight}px` }),
        role: "listbox",
        "aria-multiselectable": l.multiple
      }, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(N.value, (B) => (e.openBlock(), e.createElementBlock("li", {
            key: B.id
          }, [
            e.createElementVNode(
              "p",
              Yy,
              e.toDisplayString(B.name),
              1
              /* TEXT */
            ),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(B.people, (u) => (e.openBlock(), e.createElementBlock("button", {
                key: u.id,
                type: "button",
                role: "option",
                class: e.normalizeClass(["mm-pp__opt", { on: c(u.id) }]),
                "aria-selected": c(u.id),
                disabled: l.locked?.includes(u.id) && c(u.id),
                "data-test": `mm-pp-${u.id}`,
                onClick: (p) => f(u.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    style: e.normalizeStyle({ background: e.unref(fe)(u.name).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(fe)(u.name).text),
                  5
                  /* TEXT, STYLE */
                ),
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(u.name),
                  1
                  /* TEXT */
                ),
                u.title ? (e.openBlock(), e.createElementBlock(
                  "small",
                  Qy,
                  e.toDisplayString(u.title),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                c(u.id) ? (e.openBlock(), e.createElementBlock("b", Xy)) : e.createCommentVNode("v-if", !0)
              ], 10, Jy))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]))),
          128
          /* KEYED_FRAGMENT */
        )),
        N.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "li",
          Zy,
          e.toDisplayString(y.$t("没有匹配的人员")),
          1
          /* TEXT */
        ))
      ], 12, Gy)
    ]));
  }
}), Xe = /* @__PURE__ */ pe(xy, [["__scopeId", "data-v-60f28bb6"]]), ef = {
  class: "mm-pmd",
  "data-test": "mm-project-members"
}, tf = { class: "ss-muted" }, lf = {
  key: 0,
  class: "ss-muted"
}, nf = {
  key: 1,
  class: "ss-note danger",
  "data-test": "mm-pm-error"
}, af = ["disabled"], of = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectMembersDialog",
  props: {
    open: { type: Boolean },
    projectId: {},
    ownerId: {},
    memberIds: {},
    members: {}
  },
  emits: ["close", "saved"],
  setup(l, { emit: s }) {
    const n = l, i = s, m = e.ref([]), a = e.ref([]), c = e.ref([]), o = e.ref(!1), d = e.ref(""), r = e.computed(() => c.value.length !== n.memberIds.length || c.value.some((y) => !n.memberIds.includes(y))), N = e.computed(() => n.memberIds.filter((y) => !c.value.includes(y)).map((y) => m.value.find((b) => b.id === y)?.name || n.members?.find((b) => b.id === y)?.name || y));
    e.watch(() => n.open, async (y) => {
      if (y) {
        c.value = [...n.memberIds], d.value = "";
        try {
          const b = await ne("people.list"), B = (n.members ?? []).filter((u) => !(b?.people ?? []).some((p) => p.id === u.id)).map((u) => ({ ...u, left: !1 }));
          m.value = [...b?.people ?? [], ...B], a.value = b?.depts ?? [];
        } catch (b) {
          d.value = se.errorMessage(b);
        }
      }
    }, { immediate: !0 });
    async function f() {
      o.value = !0, d.value = "";
      try {
        const y = [.../* @__PURE__ */ new Set([n.ownerId, ...c.value])], b = await ne("project.members", { id: n.projectId, memberIds: y });
        i("saved", b);
      } catch (y) {
        d.value = se.errorMessage(y);
      } finally {
        o.value = !1;
      }
    }
    return (y, b) => (e.openBlock(), e.createBlock(Tt, {
      open: l.open,
      title: y.$t("编辑成员"),
      icon: "ri-team-line",
      size: "md",
      onClose: b[2] || (b[2] = (B) => i("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: b[1] || (b[1] = (B) => i("close"))
          },
          e.toDisplayString(y.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: o.value || !r.value,
          "data-test": "mm-pm-save",
          onClick: f
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(o.value ? "ri-loader-4-line spin" : "ri-check-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(y.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, af)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", ef, [
          e.createElementVNode(
            "p",
            tf,
            e.toDisplayString(y.$t("项目负责人不能移除；成员还有未完成的待办或任务时也不能移除。")),
            1
            /* TEXT */
          ),
          e.createVNode(Xe, {
            modelValue: c.value,
            "onUpdate:modelValue": b[0] || (b[0] = (B) => c.value = B),
            people: m.value,
            depts: a.value,
            locked: [l.ownerId],
            "locked-hint": y.$t("负责人"),
            "max-height": 300
          }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"]),
          N.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            lf,
            e.toDisplayString(y.$t("将移除：{names}", { names: N.value.join(y.$t("、")) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          d.value ? (e.openBlock(), e.createElementBlock("p", nf, [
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
}), sf = /* @__PURE__ */ pe(of, [["__scopeId", "data-v-a1802897"]]), rf = {
  class: "mm-pd",
  "data-test": "mm-project-detail"
}, cf = {
  key: 0,
  class: "mm-pd__loading"
}, df = {
  key: 1,
  class: "ss-note danger"
}, mf = { class: "mm-pd__head" }, uf = { class: "mm-pd__titlerow" }, pf = ["title"], vf = ["aria-label"], kf = ["aria-current"], gf = ["aria-label", "aria-expanded"], yf = {
  key: 0,
  class: "mm-more__menu",
  role: "menu"
}, ff = ["disabled"], $f = ["disabled"], Nf = { class: "mm-pd__metarow" }, Vf = { class: "mm-pd__meta" }, Ef = ["aria-label"], bf = ["title", "aria-label"], hf = ["title"], _f = {
  key: 0,
  class: "mm-pd__fail",
  "data-test": "mm-close-fail"
}, Bf = ["aria-label"], wf = { class: "ss-muted" }, Sf = { class: "mm-block-list" }, Df = { class: "t" }, Cf = ["onClick"], Tf = {
  class: "mm-pd__tabs",
  role: "tablist"
}, If = ["aria-selected", "data-test", "onClick"], Mf = { key: 0 }, ul = 10, Af = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectDetail",
  props: {
    projectId: {},
    refreshSeq: { default: 0 },
    focus: { default: null }
  },
  emits: ["changed", "role"],
  setup(l, { emit: s }) {
    const n = l, i = s, m = Me.useDialog(), a = $e.useNotificationStore(), c = e.ref(null), o = e.ref(!1), d = e.ref(!1), r = e.ref(""), N = e.ref("gantt"), f = e.ref(""), y = e.ref(null), b = e.ref(!1), B = e.ref(!1), u = e.ref(null), p = e.computed(() => c.value?.project ?? null), g = e.computed(() => p.value ? xr(p.value.status) : 0), j = e.computed(() => !!p.value && p.value.ownerId === ke.value?.me.person?.id), z = e.computed(() => [
      { key: "gantt", title: t.t("甘特图"), count: void 0 },
      { key: "reports", title: t.t("进度报告"), count: p.value?.weeklyReports?.length ?? 0 },
      { key: "summary", title: t.t("总结报告"), count: void 0 }
    ]), w = t.listSeparator(), C = e.computed(() => {
      const W = c.value?.members ?? [], I = p.value?.ownerId;
      return [...W.filter((_) => _.id === I), ...W.filter((_) => _.id !== I)];
    }), M = e.computed(() => C.value.length > ul ? C.value.slice(0, ul - 1) : C.value), R = e.computed(() => C.value.slice(M.value.length));
    let h = 0, $ = !1;
    async function V() {
      const W = n.projectId;
      if (!W) return;
      const I = ++h;
      o.value = !0;
      try {
        const _ = await ne("project.get", { id: W });
        if ($ || I !== h || W !== n.projectId) return;
        c.value = _, i("role", Zr(_.project, ke.value?.me.person?.id)), r.value = "";
      } catch (_) {
        !$ && I === h && (r.value = se.errorMessage(_));
      } finally {
        !$ && I === h && (o.value = !1);
      }
    }
    e.watch(() => n.projectId, () => {
      c.value = null, y.value = null, b.value = !1, B.value = !1, f.value = "", N.value = "gantt", V();
    }, { immediate: !0 }), e.watch(() => n.refreshSeq, () => {
      V();
    }), e.watch(() => n.focus?.seq, () => {
      n.focus && (N.value = n.focus.tab, f.value = n.focus.reportId || "");
    }, { immediate: !0 });
    async function E() {
      if (!p.value || d.value) return;
      const W = p.value.id;
      if (!(!await m.confirm({
        title: t.t("发起结项"),
        message: t.t("先检查：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。通过后项目进入「结项中」，不能再新建会议和任务，也不能撤回；AI 随后生成总结报告交你审核。"),
        confirmLabel: t.t("检查并结项")
      }) || $ || n.projectId !== W)) {
        d.value = !0, r.value = "";
        try {
          const _ = await ne("project.close", { id: W });
          if ($) return;
          if (n.projectId !== W) {
            i("changed");
            return;
          }
          _?.ok ? (y.value = null, a.success(t.t("结项检查通过，项目进入结项中，AI 正在生成总结报告")), N.value = "summary") : y.value = ti(_?.items), await V(), i("changed");
        } catch (_) {
          !$ && n.projectId === W && (r.value = se.errorMessage(_));
        } finally {
          $ || (d.value = !1);
        }
      }
    }
    async function A() {
      await V(), i("changed");
    }
    async function K() {
      B.value = !1, a.success(t.t("成员已更新")), await V(), i("changed");
    }
    function J(W) {
      b.value && u.value && !u.value.contains(W.target) && (b.value = !1);
    }
    return e.onMounted(() => document.addEventListener("click", J)), e.onBeforeUnmount(() => {
      $ = !0, document.removeEventListener("click", J);
    }), (W, I) => (e.openBlock(), e.createElementBlock("section", rf, [
      o.value && !c.value ? (e.openBlock(), e.createElementBlock("p", cf, [
        I[5] || (I[5] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(W.$t("加载中…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      r.value ? (e.openBlock(), e.createElementBlock("p", df, [
        I[6] || (I[6] = e.createElementVNode(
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
      c.value && p.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 顶部：名称 + 状态 + 进度条（sticky，滚动时始终可见） "),
          e.createElementVNode("header", mf, [
            e.createElementVNode("div", uf, [
              e.createElementVNode("h3", {
                title: p.value.desc || void 0
              }, e.toDisplayString(p.value.name), 9, pf),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", e.unref(ei)(p.value.status)]),
                  "data-test": "mm-project-status"
                },
                e.toDisplayString(e.unref(mt)[p.value.status]),
                3
                /* TEXT, CLASS */
              ),
              I[11] || (I[11] = e.createElementVNode(
                "span",
                { class: "grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ol", {
                class: "mm-steps",
                "aria-label": W.$t("项目状态")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(Sl), (_, Q) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: _ },
                    [
                      Q > 0 ? (e.openBlock(), e.createElementBlock(
                        "li",
                        {
                          key: 0,
                          class: e.normalizeClass(["mm-steps__line", { done: Q <= g.value }]),
                          "aria-hidden": "true"
                        },
                        null,
                        2
                        /* CLASS */
                      )) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("li", {
                        class: e.normalizeClass(["mm-steps__step", { done: Q < g.value, on: Q === g.value }]),
                        "aria-current": Q === g.value ? "step" : void 0
                      }, [
                        I[7] || (I[7] = e.createElementVNode(
                          "i",
                          { "aria-hidden": "true" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(e.unref(mt)[_]),
                          1
                          /* TEXT */
                        )
                      ], 10, kf)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 8, vf),
              e.createElementVNode(
                "div",
                {
                  ref_key: "moreEl",
                  ref: u,
                  class: "mm-more"
                },
                [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "mm-more__btn",
                    "aria-label": W.$t("更多"),
                    "aria-expanded": b.value,
                    "data-test": "mm-project-more",
                    onClick: I[0] || (I[0] = e.withModifiers((_) => b.value = !b.value, ["stop"]))
                  }, [...I[8] || (I[8] = [
                    e.createElementVNode(
                      "i",
                      { class: "ri-more-fill" },
                      null,
                      -1
                      /* CACHED */
                    )
                  ])], 8, gf),
                  b.value ? (e.openBlock(), e.createElementBlock("div", yf, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      disabled: !c.value.can.editMembers,
                      "data-test": "mm-project-edit-members",
                      onClick: I[1] || (I[1] = (_) => {
                        b.value = !1, B.value = !0;
                      })
                    }, [
                      I[9] || (I[9] = e.createElementVNode(
                        "i",
                        { class: "ri-team-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(W.$t("编辑成员")),
                        1
                        /* TEXT */
                      )
                    ], 8, ff),
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      onClick: I[2] || (I[2] = (_) => {
                        b.value = !1, V();
                      })
                    }, [
                      I[10] || (I[10] = e.createElementVNode(
                        "i",
                        { class: "ri-refresh-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(W.$t("刷新")),
                        1
                        /* TEXT */
                      )
                    ])
                  ])) : e.createCommentVNode("v-if", !0)
                ],
                512
                /* NEED_PATCH */
              ),
              c.value.can.close && p.value.status === "active" ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn primary",
                disabled: d.value,
                "data-test": "mm-project-close",
                onClick: E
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
                  e.toDisplayString(W.$t("发起结项")),
                  1
                  /* TEXT */
                )
              ], 8, $f)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createCommentVNode(" 负责人 / 成员数 / 创建时间 + 成员头像（2026-12-02 从概览挪上来） "),
            e.createElementVNode("div", Nf, [
              e.createElementVNode(
                "p",
                Vf,
                e.toDisplayString(W.$t("负责人 {owner} · {n} 位成员 · {date} 创建", { owner: c.value.ownerName, n: c.value.members.length, date: e.unref(Pt)(p.value.createdAt) })),
                1
                /* TEXT */
              ),
              c.value.members.length ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-avs",
                role: "list",
                "aria-label": W.$t("成员"),
                "data-test": "mm-project-members"
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(M.value, (_) => (e.openBlock(), e.createElementBlock("i", {
                    key: _.id,
                    role: "listitem",
                    class: e.normalizeClass({ owner: _.id === p.value.ownerId }),
                    style: e.normalizeStyle({ background: e.unref(fe)(_.name).color }),
                    title: _.id === p.value.ownerId ? W.$t("{name}（负责人）", { name: _.name }) : _.name,
                    "aria-label": _.name
                  }, e.toDisplayString(e.unref(fe)(_.name).text), 15, bf))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                R.value.length ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  role: "listitem",
                  class: "more",
                  title: R.value.map((_) => _.name).join(e.unref(w)),
                  "data-test": "mm-project-members-more"
                }, "+" + e.toDisplayString(R.value.length), 9, hf)) : e.createCommentVNode("v-if", !0)
              ], 8, Ef)) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 结项检查不通过：列出未完成事项 "),
          y.value ? (e.openBlock(), e.createElementBlock("section", _f, [
            e.createElementVNode("header", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(W.$t("结项检查未通过，还有 {n} 项未完成", { n: y.value.length })),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-x",
                "aria-label": W.$t("关闭"),
                onClick: I[3] || (I[3] = (_) => y.value = null)
              }, [...I[12] || (I[12] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-close-line" },
                  null,
                  -1
                  /* CACHED */
                )
              ])], 8, Bf)
            ]),
            e.createElementVNode(
              "p",
              wf,
              e.toDisplayString(W.$t("结项要求：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("ul", Sf, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(y.value, (_) => (e.openBlock(), e.createElementBlock("li", {
                  key: `${_.kind}-${_.id}`
                }, [
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["mm-tag", e.unref(yt)(_, c.value.tasks, { canArbitrate: !!c.value.can.close }).tone])
                    },
                    e.toDisplayString(e.unref(yt)(_, c.value.tasks, { canArbitrate: !!c.value.can.close }).chip),
                    3
                    /* TEXT, CLASS */
                  ),
                  e.createElementVNode("span", Df, [
                    e.createTextVNode(
                      e.toDisplayString(_.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "small",
                      null,
                      " · " + e.toDisplayString(_.reason),
                      1
                      /* TEXT */
                    )
                  ]),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    onClick: (Q) => e.unref(Ce)(e.unref(yt)(_, c.value.tasks, { canArbitrate: !!c.value.can.close }).link)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(e.unref(yt)(_, c.value.tasks, { canArbitrate: !!c.value.can.close }).action) + " ",
                      1
                      /* TEXT */
                    ),
                    I[13] || (I[13] = e.createElementVNode(
                      "i",
                      { class: "ri-arrow-right-s-line" },
                      null,
                      -1
                      /* CACHED */
                    ))
                  ], 8, Cf)
                ]))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createElementVNode("nav", Tf, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(z.value, (_) => (e.openBlock(), e.createElementBlock("button", {
                key: _.key,
                type: "button",
                role: "tab",
                "aria-selected": N.value === _.key,
                class: e.normalizeClass({ on: N.value === _.key }),
                "data-test": `mm-pd-tab-${_.key}`,
                onClick: (Q) => N.value = _.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(_.title),
                  1
                  /* TEXT */
                ),
                _.count !== void 0 ? (e.openBlock(), e.createElementBlock(
                  "em",
                  Mf,
                  e.toDisplayString(_.count),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, If))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          N.value === "gantt" ? (e.openBlock(), e.createBlock(Jg, {
            key: 1,
            meetings: c.value.meetings,
            tasks: c.value.tasks
          }, null, 8, ["meetings", "tasks"])) : N.value === "reports" ? (e.openBlock(), e.createBlock(Ny, {
            key: 2,
            project: p.value,
            "focus-report-id": f.value,
            "can-generate": c.value.can.generateReport ?? p.value.status !== "archived",
            onChanged: A
          }, null, 8, ["project", "focus-report-id", "can-generate"])) : (e.openBlock(), e.createBlock(Oy, {
            key: 3,
            project: p.value,
            can: c.value.can,
            members: c.value.members,
            generating: !!c.value.summaryGenerating,
            "is-owner": j.value,
            onChanged: A
          }, null, 8, ["project", "can", "members", "generating", "is-owner"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      c.value && p.value ? (e.openBlock(), e.createBlock(sf, {
        key: 3,
        open: B.value,
        "project-id": p.value.id,
        "owner-id": p.value.ownerId,
        "member-ids": p.value.memberIds,
        members: c.value.members,
        onClose: I[4] || (I[4] = (_) => B.value = !1),
        onSaved: K
      }, null, 8, ["open", "project-id", "owner-id", "member-ids", "members"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), zf = /* @__PURE__ */ pe(Af, [["__scopeId", "data-v-eaf6aae5"]]), jf = {
  class: "mm-pcd",
  "data-test": "mm-project-create"
}, Lf = { class: "ss-field" }, Ff = ["placeholder"], Pf = { class: "ss-field" }, Of = ["placeholder"], Uf = { class: "mm-pcd__cols" }, Rf = { class: "mm-pcd__f" }, qf = { class: "mm-pcd__f" }, Hf = { class: "ss-muted" }, Kf = {
  key: 0,
  class: "ss-note danger"
}, Wf = ["disabled"], Gf = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectCreateDialog",
  props: {
    open: { type: Boolean }
  },
  emits: ["close", "created"],
  setup(l, { emit: s }) {
    const n = l, i = s, m = e.ref([]), a = e.ref([]), c = e.ref(!1), o = e.ref(""), d = e.reactive({ name: "", desc: "", ownerId: "", memberIds: [] }), r = e.computed(() => [.../* @__PURE__ */ new Set([...d.ownerId ? [d.ownerId] : [], ...d.memberIds])]);
    e.watch(() => n.open, async (f) => {
      if (!f) return;
      const y = ke.value?.me.person?.id || "";
      Object.assign(d, { name: "", desc: "", ownerId: y, memberIds: y ? [y] : [] }), o.value = "";
      try {
        const b = await ne("people.list");
        m.value = b?.people ?? [], a.value = b?.depts ?? [];
      } catch (b) {
        o.value = se.errorMessage(b);
      }
    }, { immediate: !0 }), e.watch(() => d.ownerId, (f) => {
      f && !d.memberIds.includes(f) && (d.memberIds = [f, ...d.memberIds]);
    });
    async function N() {
      c.value = !0, o.value = "";
      try {
        const f = await ne("project.create", { name: d.name.trim(), desc: d.desc.trim(), ownerId: d.ownerId, memberIds: r.value });
        i("created", f);
      } catch (f) {
        o.value = se.errorMessage(f);
      } finally {
        c.value = !1;
      }
    }
    return (f, y) => (e.openBlock(), e.createBlock(Tt, {
      open: l.open,
      title: f.$t("新建项目"),
      icon: "ri-folder-add-line",
      size: "lg",
      onClose: y[5] || (y[5] = (b) => i("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: y[4] || (y[4] = (b) => i("close"))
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
        ], 8, Wf)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", jf, [
          e.createElementVNode("label", Lf, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(f.$t("项目名称")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": y[0] || (y[0] = (b) => d.name = b),
              type: "text",
              maxlength: "60",
              placeholder: f.$t("如：A2 量产导入项目"),
              "data-test": "mm-pc-name"
            }, null, 8, Ff), [
              [e.vModelText, d.name]
            ])
          ]),
          e.createElementVNode("label", Pf, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(f.$t("项目说明")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("textarea", {
              "onUpdate:modelValue": y[1] || (y[1] = (b) => d.desc = b),
              rows: "3",
              placeholder: f.$t("项目目标、范围、关键节点"),
              "data-test": "mm-pc-desc"
            }, null, 8, Of), [
              [e.vModelText, d.desc]
            ])
          ]),
          e.createElementVNode("div", Uf, [
            e.createElementVNode("div", Rf, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(f.$t("项目负责人")),
                1
                /* TEXT */
              ),
              e.createVNode(Xe, {
                modelValue: d.ownerId,
                "onUpdate:modelValue": y[2] || (y[2] = (b) => d.ownerId = b),
                people: m.value,
                depts: a.value,
                multiple: !1,
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("div", qf, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(f.$t("项目成员（{n} 人）", { n: r.value.length })),
                1
                /* TEXT */
              ),
              e.createVNode(Xe, {
                modelValue: d.memberIds,
                "onUpdate:modelValue": y[3] || (y[3] = (b) => d.memberIds = b),
                people: m.value,
                depts: a.value,
                locked: d.ownerId ? [d.ownerId] : [],
                "locked-hint": f.$t("负责人"),
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"])
            ])
          ]),
          e.createElementVNode(
            "p",
            Hf,
            e.toDisplayString(f.$t("项目负责人自动成为成员；之后会议的主持人、参会人、任务负责人和接收任务的部门负责人也会自动加入。")),
            1
            /* TEXT */
          ),
          o.value ? (e.openBlock(), e.createElementBlock("p", Kf, [
            y[6] || (y[6] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(o.value),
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
}), Yf = /* @__PURE__ */ pe(Gf, [["__scopeId", "data-v-ed67c1d7"]]), Jf = {
  class: "mm-projects",
  "data-test": "mm-projects-tab"
}, Qf = { class: "mm-pagehead" }, Xf = { class: "mm-search" }, Zf = ["placeholder", "aria-label"], xf = { class: "mm-pagehead__right" }, e1 = ["aria-label"], t1 = ["aria-selected", "data-test", "onClick"], l1 = {
  key: 0,
  class: "ss-note danger"
}, n1 = { class: "mm-projects__grid" }, a1 = { class: "mm-plist" }, o1 = {
  key: 0,
  class: "mm-plist__empty"
}, s1 = {
  key: 1,
  class: "mm-plist__empty"
}, r1 = ["data-test", "onClick"], i1 = { class: "mm-pcard__top" }, c1 = {
  key: 0,
  class: "mm-pcard__over"
}, d1 = { class: "mm-pcard__bot" }, m1 = { class: "mm-bar" }, u1 = { class: "owner" }, p1 = { class: "mm-plist__foot" }, v1 = { class: "mm-projects__detail" }, k1 = {
  key: 1,
  class: "mm-projects__none"
}, g1 = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectsTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const i = ["active", "closing", "archived"], m = {
      active: t.t("没有进行中的项目"),
      closing: t.t("没有结项中的项目"),
      archived: t.t("没有已归档的项目")
    }, a = $e.useNotificationStore(), c = e.ref([]), o = e.ref("active"), d = e.ref(""), r = e.ref(""), N = e.ref(0), f = e.ref(null), y = e.ref(!1), b = e.ref(!1), B = e.ref(""), u = n;
    function p(_) {
      bt.value = _, u("role", _);
    }
    e.watch(r, (_) => {
      _ || p("");
    });
    const g = e.computed(() => Object.fromEntries(i.map((_) => [_, c.value.filter((Q) => Q.status === _).length]))), j = e.computed(() => {
      const _ = d.value.trim().toLowerCase();
      return c.value.filter((Q) => Q.status === o.value && (!_ || `${Q.name} ${Q.ownerName}`.toLowerCase().includes(_)));
    }), z = (_) => typeof _.rate == "number" && Number.isFinite(_.rate) ? Ke(_.rate) : Bl(_.done, _.total);
    async function w() {
      b.value = !0;
      try {
        const _ = await ne("project.list", {});
        c.value = Array.isArray(_) ? _ : [], B.value = "", M();
      } catch (_) {
        B.value = se.errorMessage(_);
      } finally {
        b.value = !1;
      }
    }
    let C = !0;
    function M() {
      const _ = c.value.find((Q) => Q.id === r.value);
      if (_) {
        _.status !== o.value && (o.value = _.status);
        return;
      }
      if (!(r.value && f.value)) {
        if (C && !g.value[o.value]) {
          const Q = i.find((oe) => g.value[oe] > 0);
          Q && (o.value = Q);
        }
        C = !1, r.value = j.value[0]?.id ?? "";
      }
    }
    e.watch(o, () => {
      j.value.some((_) => _.id === r.value) || (r.value = j.value[0]?.id ?? "");
    });
    function R(_) {
      r.value = _, f.value = null;
    }
    async function h(_) {
      if (c.value.some((Q) => Q.id === _)) return _;
      for (const Q of c.value)
        try {
          const oe = await ne("project.get", { id: Q.id });
          if (oe?.project?.weeklyReports?.some((ce) => ce.id === _) || oe?.project?.summary?.id === _) return Q.id;
        } catch {
        }
      return "";
    }
    async function $() {
      const _ = Pe.value;
      if (_.tab !== "projects") return;
      const Q = li(_.link);
      if (!Q) return;
      let oe = Q.projectId || "", ce = Q.reportId;
      if (_.link?.kind === "report" && !_.link.anchor && (oe = await h(_.link.id), oe === _.link.id && (ce = void 0)), !oe) {
        a.warn(t.t("没找到要打开的项目或报告"));
        return;
      }
      const U = c.value.find((F) => F.id === oe);
      U && (o.value = U.status), d.value = "", r.value = oe, f.value = { tab: Q.tab, reportId: ce, seq: _.seq };
    }
    e.watch(() => Pe.value.seq, () => {
      $();
    });
    async function V(_) {
      y.value = !1, a.success(t.t("项目已创建")), o.value = "active", d.value = "", await w(), _?.id && R(_.id);
    }
    let E = null, A = null, K = 0;
    function J() {
      E && clearTimeout(E), E = setTimeout(() => {
        E = null, K = Date.now(), w(), N.value += 1;
      }, 250);
    }
    function W() {
      E || Date.now() - K < 800 || J();
    }
    s({ refresh: W });
    let I = !1;
    return e.onMounted(async () => {
      K = Date.now(), await w(), !I && (await $(), !I && (A = Re((_) => {
        _.type !== "changed" || !["all", "project", "task", "meeting", "org"].includes(_.scope) || J();
      })));
    }), e.onBeforeUnmount(() => {
      I = !0, A?.(), A = null, E && clearTimeout(E), bt.value = "";
    }), (_, Q) => (e.openBlock(), e.createElementBlock("div", Jf, [
      e.createCommentVNode(" 顶栏（2026-12-02）：去掉「项目」标题；搜索对齐左侧项目列表，状态筛选对齐右侧详情 "),
      e.createElementVNode("header", Qf, [
        e.createElementVNode("label", Xf, [
          Q[4] || (Q[4] = e.createElementVNode(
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
            "onUpdate:modelValue": Q[0] || (Q[0] = (oe) => d.value = oe),
            type: "search",
            placeholder: _.$t("搜索项目"),
            "aria-label": _.$t("搜索项目"),
            "data-test": "mm-projects-search"
          }, null, 8, Zf), [
            [e.vModelText, d.value]
          ])
        ]),
        e.createElementVNode("div", xf, [
          e.createElementVNode("div", {
            class: "mm-plist__filters",
            role: "tablist",
            "aria-label": _.$t("项目状态")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(i, (oe) => e.createElementVNode("button", {
                key: oe,
                type: "button",
                role: "tab",
                "aria-selected": o.value === oe,
                class: e.normalizeClass({ on: o.value === oe }),
                "data-test": `mm-projects-filter-${oe}`,
                onClick: (ce) => o.value = oe
              }, [
                e.createTextVNode(
                  e.toDisplayString(e.unref(mt)[oe]) + " ",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(g.value[oe]),
                  1
                  /* TEXT */
                )
              ], 10, t1)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, e1),
          Q[6] || (Q[6] = e.createElementVNode(
            "span",
            { class: "grow" },
            null,
            -1
            /* CACHED */
          )),
          e.unref(ke)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-btn",
            "data-test": "mm-project-new",
            onClick: Q[1] || (Q[1] = (oe) => y.value = !0)
          }, [
            Q[5] || (Q[5] = e.createElementVNode(
              "i",
              { class: "ri-add-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(_.$t("新建项目")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      B.value ? (e.openBlock(), e.createElementBlock("p", l1, [
        Q[7] || (Q[7] = e.createElementVNode(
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
      e.createElementVNode("div", n1, [
        e.createElementVNode("aside", a1, [
          b.value && !c.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            o1,
            e.toDisplayString(_.$t("加载中…")),
            1
            /* TEXT */
          )) : j.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            s1,
            e.toDisplayString(d.value ? _.$t("没有匹配的项目") : m[o.value]),
            1
            /* TEXT */
          )),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(j.value, (oe) => (e.openBlock(), e.createElementBlock("button", {
              key: oe.id,
              type: "button",
              class: e.normalizeClass(["mm-pcard", { on: oe.id === r.value }]),
              "data-test": `mm-project-card-${oe.id}`,
              onClick: (ce) => R(oe.id)
            }, [
              e.createElementVNode("span", i1, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(oe.name),
                  1
                  /* TEXT */
                ),
                oe.overdue > 0 ? (e.openBlock(), e.createElementBlock(
                  "span",
                  c1,
                  e.toDisplayString(_.$t("逾期 {n}", { n: oe.overdue })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("span", d1, [
                e.createElementVNode("i", m1, [
                  e.createElementVNode(
                    "b",
                    {
                      style: e.normalizeStyle({ width: `${z(oe)}%` })
                    },
                    null,
                    4
                    /* STYLE */
                  )
                ]),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(z(oe)) + "%",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  u1,
                  e.toDisplayString(oe.ownerName),
                  1
                  /* TEXT */
                )
              ])
            ], 10, r1))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode(
            "p",
            p1,
            e.toDisplayString(_.$t("只显示你参与的项目")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", v1, [
          r.value ? (e.openBlock(), e.createBlock(zf, {
            key: 0,
            "project-id": r.value,
            "refresh-seq": N.value,
            focus: f.value,
            onChanged: w,
            onRole: p
          }, null, 8, ["project-id", "refresh-seq", "focus"])) : (e.openBlock(), e.createElementBlock("div", k1, [
            Q[9] || (Q[9] = e.createElementVNode(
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
              e.toDisplayString(c.value.length ? _.$t("选择左侧的一个项目查看详情") : _.$t("还没有你参与的项目")),
              1
              /* TEXT */
            ),
            !c.value.length && e.unref(ke)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              onClick: Q[2] || (Q[2] = (oe) => y.value = !0)
            }, [
              Q[8] || (Q[8] = e.createElementVNode(
                "i",
                { class: "ri-add-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(_.$t("新建项目")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]))
        ])
      ]),
      e.createVNode(Yf, {
        open: y.value,
        onClose: Q[3] || (Q[3] = (oe) => y.value = !1),
        onCreated: V
      }, null, 8, ["open"])
    ]));
  }
}), y1 = /* @__PURE__ */ pe(g1, [["__scopeId", "data-v-952ccf24"]]), f1 = {
  class: "mm-rec",
  "data-test": "mm-rec"
}, $1 = { class: "mm-rec__tip" }, N1 = {
  class: "mm-rec__script",
  "data-test": "mm-rec-script"
}, V1 = { class: "mm-rec__bar" }, E1 = ["disabled"], b1 = {
  key: 0,
  class: "mm-rec__dot"
}, h1 = { class: "mm-rec__meter" }, _1 = {
  key: 0,
  class: "ss-note warn"
}, B1 = ["src"], w1 = {
  key: 2,
  class: "ss-note danger",
  "data-test": "mm-rec-error"
}, pl = 10, S1 = 15, D1 = /* @__PURE__ */ e.defineComponent({
  __name: "VoiceRecorder",
  props: {
    script: {},
    disabled: { type: Boolean }
  },
  emits: ["recorded", "reset"],
  setup(l, { emit: s }) {
    const n = s, i = e.ref("idle"), m = e.ref(0), a = e.ref(0), c = e.ref(""), o = e.ref("");
    let d = null, r = null, N = [], f = null, y = 0, b = null, B = 0;
    function u() {
      f && (clearInterval(f), f = null), y && (cancelAnimationFrame(y), y = 0);
      try {
        d?.getTracks().forEach((w) => w.stop());
      } catch {
      }
      d = null;
      try {
        b?.close();
      } catch {
      }
      b = null, a.value = 0;
    }
    function p() {
      for (const w of ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"])
        try {
          if (typeof MediaRecorder < "u" && MediaRecorder.isTypeSupported(w)) return w;
        } catch {
        }
      return "";
    }
    async function g() {
      c.value = "", o.value && (URL.revokeObjectURL(o.value), o.value = ""), n("reset");
      try {
        d = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !0, noiseSuppression: !1, autoGainControl: !0 } });
      } catch (C) {
        c.value = C?.name === "NotAllowedError" ? t.t("没有麦克风权限：请在系统设置 → 隐私与安全性 → 麦克风里允许本应用，或改用「导入录音文件」") : t.t("打不开麦克风：{p0}", { p0: C?.message || "-" }), u();
        return;
      }
      const w = p();
      try {
        r = w ? new MediaRecorder(d, { mimeType: w }) : new MediaRecorder(d);
      } catch (C) {
        c.value = t.t("这台电脑不支持录音：{p0}", { p0: C?.message || "-" }), u();
        return;
      }
      N = [], r.ondataavailable = (C) => {
        C.data && C.data.size && N.push(C.data);
      }, r.onstop = () => void z(r?.mimeType || w);
      try {
        b = new AudioContext();
        const C = b.createAnalyser();
        C.fftSize = 1024, b.createMediaStreamSource(d).connect(C);
        const M = new Uint8Array(C.fftSize), R = () => {
          C.getByteTimeDomainData(M);
          let h = 0;
          for (const $ of M) h = Math.max(h, Math.abs($ - 128));
          a.value = Math.min(100, Math.round(h / 128 * 140)), y = requestAnimationFrame(R);
        };
        R();
      } catch {
      }
      B = Date.now(), m.value = 0, i.value = "recording", r.start(250), f = setInterval(() => {
        m.value = Math.floor((Date.now() - B) / 1e3), m.value >= S1 && j();
      }, 200);
    }
    function j() {
      r && r.state !== "inactive" && r.stop(), f && (clearInterval(f), f = null);
    }
    async function z(w) {
      const C = Math.round((Date.now() - B) / 100) / 10;
      u(), i.value = "done", m.value = Math.round(C);
      const M = new Blob(N, { type: w || "audio/webm" });
      if (!M.size) {
        c.value = t.t("没有录到声音，请重录");
        return;
      }
      o.value = URL.createObjectURL(M);
      const R = new Uint8Array(await M.arrayBuffer());
      let h = "";
      for (let V = 0; V < R.length; V += 32768) h += String.fromCharCode(...R.subarray(V, V + 32768));
      const $ = /ogg/.test(w) ? "ogg" : /mp4/.test(w) ? "m4a" : "webm";
      n("recorded", { data: btoa(h), ext: $, seconds: C });
    }
    return e.onBeforeUnmount(() => {
      try {
        r && r.state !== "inactive" && r.stop();
      } catch {
      }
      u(), o.value && URL.revokeObjectURL(o.value);
    }), (w, C) => (e.openBlock(), e.createElementBlock("div", f1, [
      e.createElementVNode(
        "p",
        $1,
        e.toDisplayString(w.$t("请在安静的地方，用平时开会说话的音量和语速，朗读下面这段话：")),
        1
        /* TEXT */
      ),
      e.createElementVNode(
        "blockquote",
        N1,
        e.toDisplayString(l.script),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", V1, [
        i.value !== "recording" ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: e.normalizeClass(["ss-btn", i.value === "idle" ? "primary" : ""]),
          disabled: l.disabled,
          "data-test": "mm-rec-start",
          onClick: g
        }, [
          C[0] || (C[0] = e.createElementVNode(
            "i",
            { class: "ri-mic-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(i.value === "idle" ? w.$t("开始录音") : w.$t("重录")),
            1
            /* TEXT */
          )
        ], 10, E1)) : (e.openBlock(), e.createElementBlock("button", {
          key: 1,
          type: "button",
          class: "ss-btn danger",
          "data-test": "mm-rec-stop",
          onClick: j
        }, [
          C[1] || (C[1] = e.createElementVNode(
            "i",
            { class: "ri-stop-circle-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(w.$t("停止录音")),
            1
            /* TEXT */
          )
        ])),
        e.createElementVNode(
          "span",
          {
            class: e.normalizeClass(["mm-rec__time", { live: i.value === "recording", short: m.value > 0 && m.value < pl && i.value !== "recording" }])
          },
          [
            i.value === "recording" ? (e.openBlock(), e.createElementBlock("i", b1)) : e.createCommentVNode("v-if", !0),
            e.createTextVNode(
              e.toDisplayString(w.$t("{s} 秒", { s: m.value })),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        ),
        e.createElementVNode("i", h1, [
          e.createElementVNode(
            "b",
            {
              style: e.normalizeStyle({ width: `${a.value}%` })
            },
            null,
            4
            /* STYLE */
          )
        ])
      ]),
      i.value === "done" && m.value < pl ? (e.openBlock(), e.createElementBlock("p", _1, [
        C[2] || (C[2] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(w.$t("录音不足 10 秒，建议重录")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      o.value ? (e.openBlock(), e.createElementBlock("audio", {
        key: 1,
        src: o.value,
        controls: "",
        class: "mm-rec__audio",
        "data-test": "mm-rec-preview"
      }, null, 8, B1)) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", w1, [
        C[3] || (C[3] = e.createElementVNode(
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
}), zl = /* @__PURE__ */ pe(D1, [["__scopeId", "data-v-f9d93abd"]]), C1 = {
  class: "mm-sv",
  "data-test": "mm-voiceprint"
}, T1 = { class: "mm-sp__head" }, I1 = { class: "ss-actions" }, M1 = ["disabled"], A1 = ["disabled", "title"], z1 = {
  key: 0,
  class: "ss-note warn"
}, j1 = { class: "ss-muted mm-sv__tip" }, L1 = {
  key: 2,
  class: "ss-note danger"
}, F1 = {
  key: 3,
  class: "mm-sv__picked",
  "data-test": "mm-vp-picked"
}, P1 = {
  class: "mm-sv__cov",
  "data-test": "mm-vp-coverage"
}, O1 = { class: "mm-sv__num" }, U1 = { class: "mm-sv__bar" }, R1 = { class: "mm-bar" }, q1 = { class: "mm-sv__tools" }, H1 = {
  class: "mm-subtabs",
  role: "tablist"
}, K1 = ["aria-selected", "data-test", "onClick"], W1 = { class: "mm-search" }, G1 = ["placeholder", "aria-label"], Y1 = { class: "ss-table-wrap" }, J1 = { class: "ss-table mm-sv__table" }, Q1 = { class: "mm-sv__ck" }, X1 = ["checked", "disabled", "aria-label", "title"], Z1 = { class: "num" }, x1 = { key: 0 }, e$ = {
  colspan: "7",
  class: "mm-sv__empty"
}, t$ = ["data-test"], l$ = { class: "mm-sv__ck" }, n$ = ["checked", "disabled", "aria-label", "title", "data-test", "onChange"], a$ = ["data-test"], o$ = { class: "mm-sv__st" }, s$ = ["title"], r$ = ["title", "data-test"], i$ = ["title", "data-test"], c$ = { class: "mono" }, d$ = ["data-test"], m$ = { class: "mono" }, u$ = { class: "num" }, p$ = ["disabled", "data-test", "onClick"], v$ = ["disabled", "onClick"], k$ = ["disabled", "data-test", "onClick"], g$ = ["disabled", "data-test", "title", "onClick"], y$ = ["disabled", "data-test", "onClick"], f$ = ["disabled", "data-test", "onClick"], $$ = ["disabled", "data-test", "onClick"], N$ = ["disabled", "data-test", "onClick"], V$ = ["disabled", "data-test", "onClick"], E$ = ["onClick"], b$ = { class: "mm-sv__foot" }, h$ = ["aria-label"], _$ = ["disabled", "aria-label"], B$ = ["aria-current", "onClick"], w$ = ["disabled", "aria-label"], S$ = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-import-dialog"
}, D$ = { class: "mm-sv__f" }, C$ = { class: "mm-sv__f" }, T$ = {
  key: 0,
  class: "ss-muted"
}, I$ = { class: "mm-sv__consent" }, M$ = {
  key: 0,
  class: "ss-note danger"
}, A$ = ["disabled"], z$ = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-record-dialog"
}, j$ = { class: "mm-sv__f" }, L$ = {
  key: 0,
  class: "mm-sv__pick",
  "data-test": "mm-vp-rec-pick-hint"
}, F$ = { class: "mm-sv__consent" }, P$ = ["disabled"], O$ = { key: 0 }, U$ = { key: 1 }, R$ = {
  key: 1,
  class: "ss-note danger"
}, q$ = ["disabled"], H$ = 8, K$ = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsVoiceprint",
  props: {
    people: {},
    depts: {},
    refreshSeq: { default: 0 }
  },
  setup(l) {
    const s = [
      { key: "all", title: t.t("全部人员") },
      { key: "missing", title: t.t("未采集") },
      { key: "collected", title: t.t("已采集") }
    ], n = l, i = Me.useDialog(), m = $e.useNotificationStore(), a = e.ref([]), c = e.ref(!1), o = e.ref(!1), d = e.ref(""), r = e.ref({}), N = e.ref(null), f = e.ref("all"), y = e.ref(""), b = e.ref(1), B = e.ref(!1), u = e.reactive({ personId: "", path: "", consent: !1 }), p = e.ref(""), g = e.ref(null), j = e.ref(!1), z = e.reactive({ personId: "", consent: !1, recorded: null }), w = e.ref(""), C = e.computed(() => !!ke.value?.pushChannel || !!ke.value?.wecomConnected), M = e.computed(() => ke.value?.me.person?.id || ""), R = e.computed(() => !!ke.value?.me.isAdmin);
    function h(q) {
      const v = q.collectedBy && q.collectedBy !== q.person.id ? t.t("{name} 代为采集", { name: q.collectedByName || q.collectedBy }) : t.t("本人采集");
      return t.t("{who}授权 · {by}", { who: q.consentBy && q.consentBy !== q.person.id ? q.consentByName || q.consentBy : t.t("本人"), by: v });
    }
    function $(q) {
      const v = q.quality;
      return v ? t.t("有效语音 {s} 秒 · 信噪比 {snr} dB · 音量 {lv} dB", { s: v.speechSec, snr: v.snrDb, lv: v.levelDb }) : "";
    }
    function V(q) {
      return (q.samples || []).map((v) => t.t("{title}（{s} 秒）", { title: v.meetingTitle || v.meetingId, s: v.seconds })).join(`
`);
    }
    const E = e.computed(() => ke.value?.pushChannel === "webhook"), A = e.computed(() => a.value.filter((q) => q.status === "collected").length), K = e.computed(() => Bl(A.value, a.value.length)), J = (q) => q === "all" ? a.value.length : a.value.filter((v) => v.status === q).length, W = e.computed(() => a.value.filter((q) => f.value === "all" || q.status === f.value).filter((q) => Wt(q.person, q.deptName, y.value)).sort((q, v) => q.status === v.status ? (v.enrolledAt || 0) - (q.enrolledAt || 0) : q.status === "missing" ? -1 : 1)), I = e.computed(() => Dl(W.value, b.value, H$)), _ = e.ref(/* @__PURE__ */ new Set()), Q = e.ref(null), oe = e.computed(() => _.value.size > 0), ce = e.computed(() => W.value.filter((q) => !q.left).map((q) => q.person.id)), U = e.computed(() => Cl(_.value, ce.value));
    e.watch([U, Q], ([q, v]) => {
      v && (v.indeterminate = q === "some");
    }, { immediate: !0 });
    const F = e.computed(() => cl(a.value, _.value)), D = e.computed(() => a.value.filter((q) => !q.left && q.status === "missing").length), ae = e.computed(() => oe.value ? t.t("复制所选 {n} 人的链接", { n: F.value.rows.length }) : D.value ? t.t("复制采集链接（未采集 {n} 人）", { n: D.value }) : t.t("复制采集链接")), k = e.computed(() => oe.value ? E.value ? t.t("发到企微群（所选 {n} 人）", { n: F.value.rows.length }) : t.t("推送给所选 {n} 人", { n: F.value.rows.length }) : E.value ? t.t("发送到企微群（未采集 {n} 人）", { n: D.value }) : t.t("推送到企微（未采集 {n} 人）", { n: D.value }));
    function x(q) {
      if (q.left) return;
      const v = new Set(_.value);
      v.has(q.person.id) ? v.delete(q.person.id) : v.add(q.person.id), _.value = v;
    }
    function H() {
      _.value = ni(_.value, ce.value);
    }
    function de() {
      _.value = /* @__PURE__ */ new Set();
    }
    async function X() {
      c.value = !0;
      try {
        const q = await ne("voiceprint.list");
        if (a.value = Array.isArray(q) ? q : [], _.value.size) {
          const v = new Set(a.value.filter((G) => !G.left).map((G) => G.person.id)), S = new Set([..._.value].filter((G) => v.has(G)));
          S.size !== _.value.size && (_.value = S);
        }
        d.value = "";
      } catch (q) {
        d.value = se.errorMessage(q);
      } finally {
        c.value = !1;
      }
    }
    e.watch(() => n.refreshSeq, () => {
      X();
    }, { immediate: !0 }), e.watch(() => z.personId, () => {
      z.consent = !1;
    });
    const L = (q) => a.value.find((v) => v.person.id === q)?.person.name || n.people.find((v) => v.id === q)?.name || q, T = e.computed(() => {
      const q = a.value.find((G) => G.person.id === z.personId), v = q?.person || n.people.find((G) => G.id === z.personId), S = q?.deptName || n.depts.find((G) => G.id === v?.deptId)?.name || "";
      return t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
        dept: S,
        name: v?.name || ""
      });
    });
    async function Y() {
      const q = await ne("voiceprint.link"), v = {};
      if (q && typeof q == "object" && Array.isArray(q.links))
        for (const ue of q.links) ue?.personId && ue.url && (v[ue.personId] = ue.url);
      const S = ke.value?.me.person?.id, G = Dt(q);
      if (S && G && !v[S] && (v[S] = G), !Object.keys(v).length) throw new Error(t.t("没拿到采集链接，请先在「手机端」开启手机页服务"));
      return r.value = v, v;
    }
    async function re() {
      o.value = !0, d.value = "";
      try {
        const q = await Y(), v = cl(a.value, _.value, { fallbackAll: !0 }), S = v.rows.filter((ue) => q[ue.person.id]);
        if (!S.length) throw new Error(t.t("没拿到所选员工的采集链接"));
        const G = S.map((ue) => `${ue.person.name}${ue.deptName ? ` · ${ue.deptName}` : ""}${t.t("：")}${q[ue.person.id]}`).join(`
`);
        await Ct(G) ? m.success(v.mode === "picked" ? t.t("已复制所选 {n} 人的采集链接（每人一条，请分别发给本人）", { n: S.length }) : v.mode === "missing" ? t.t("已复制 {n} 位未采集员工的采集链接（每人一条，请分别发给本人）", { n: S.length }) : t.t("已复制 {n} 人的采集链接", { n: S.length })) : d.value = t.t("复制失败，请重试");
      } catch (q) {
        d.value = se.errorMessage(q);
      } finally {
        o.value = !1;
      }
    }
    async function me(q) {
      o.value = !0, d.value = "";
      try {
        const S = (r.value[q.person.id] ? r.value : await Y())[q.person.id];
        if (!S) throw new Error(t.t("没拿到 {name} 的采集链接", { name: q.person.name }));
        await Ct(S) && m.success(t.t("已复制 {name} 的采集链接", { name: q.person.name }));
      } catch (v) {
        d.value = se.errorMessage(v);
      } finally {
        o.value = !1;
      }
    }
    async function ye() {
      const q = F.value, v = q.mode === "picked", S = v && q.collected ? t.t("其中 {k} 人已采集过声纹，会收到重新采集邀请。", { k: q.collected }) : "";
      if (await i.confirm({
        title: E.value ? t.t("发送到企微群") : t.t("推送到企微"),
        message: v ? (E.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒所选的 {n} 人？", { n: q.rows.length }) : t.t("给所选的 {n} 人逐个推送声纹采集卡片？", { n: q.rows.length })) + S : E.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒还没采集的人（已采集的不打扰）？") : t.t("给还没采集的人逐个推送声纹采集卡片（已采集的不打扰）？")
      })) {
        o.value = !0, d.value = "", N.value = null;
        try {
          const ue = await ne(
            "voiceprint.send",
            v ? { personIds: q.rows.map((De) => De.person.id) } : void 0
          );
          N.value = { sent: Number(ue?.sent) || 0, failed: Array.isArray(ue?.failed) ? ue.failed : [] }, ue?.skipped ? m.success(t.t("所有人都已采集过声纹，不用再发")) : N.value.failed.length || m.success(ue?.group ? t.t("采集邀请已发到企微群") : t.t("采集卡片已推送到企微"));
        } catch (ue) {
          d.value = se.errorMessage(ue);
        } finally {
          o.value = !1;
        }
      }
    }
    async function he(q) {
      if (await i.confirm({
        title: t.t("删除声纹（撤回授权）"),
        message: t.t("删除 {name} 的声纹样本和授权记录？之后的会议里不再能自动识别 TA，需要重新授权采集。", { name: q.person.name }),
        danger: !0,
        confirmLabel: t.t("删除")
      })) {
        o.value = !0, d.value = "";
        try {
          await ne("voiceprint.delete", { personId: q.person.id }), m.success(t.t("已删除并撤回授权")), await X();
        } catch (S) {
          d.value = se.errorMessage(S);
        } finally {
          o.value = !1;
        }
      }
    }
    async function Ve(q) {
      if (await i.confirm({
        title: t.t("删除补充样本"),
        message: t.t("删除 {name} 从会议里补充的 {n} 条声纹样本？注册时录的声纹不受影响。", { name: q.person.name, n: q.extraCount || 0 }),
        confirmLabel: t.t("删除"),
        danger: !0
      })) {
        o.value = !0, d.value = "";
        try {
          await ne("voiceprint.samples.clear", { personId: q.person.id }), m.success(t.t("已删除补充样本")), await X();
        } catch (S) {
          d.value = se.errorMessage(S);
        } finally {
          o.value = !1;
        }
      }
    }
    async function Se(q) {
      const v = !q.autoLearn;
      if (!(!v && !await i.confirm({
        title: t.t("关闭会议补充"),
        message: t.t("关闭后不再从会议里补充样本，已补充的 {n} 条样本会一并删除；注册时录的声纹不受影响。", { n: q.extraCount || 0 }),
        confirmLabel: t.t("关闭并删除样本"),
        danger: !0
      }))) {
        o.value = !0, d.value = "";
        try {
          await ne("voiceprint.autoLearn.set", { enabled: v, ...q.person.id !== M.value ? { personId: q.person.id } : {} }), m.success(v ? t.t("已开启：之后确认会议发言时会自动补充声纹") : t.t("已关闭并删除会议补充样本")), await X();
        } catch (S) {
          d.value = se.errorMessage(S);
        } finally {
          o.value = !1;
        }
      }
    }
    function ge(q) {
      Object.assign(u, { personId: q, path: "", consent: !1 }), p.value = "", g.value && (g.value.value = ""), B.value = !0;
    }
    function Te(q) {
      const v = q.target.files?.[0];
      u.path = ri(v), p.value = v && !u.path ? t.t("读不到这个文件的本机路径，请选择电脑上的录音文件") : "";
    }
    async function Ie() {
      o.value = !0, p.value = "";
      try {
        await ne("voiceprint.enroll", { personId: u.personId, path: u.path, consent: !0 }), B.value = !1, m.success(t.t("声纹已采集")), await X();
      } catch (q) {
        p.value = se.errorMessage(q);
      } finally {
        o.value = !1;
      }
    }
    function Be(q) {
      Object.assign(z, { personId: q, consent: !1, recorded: null }), w.value = "", j.value = !0;
    }
    async function we() {
      if (!(!z.recorded || !z.personId)) {
        o.value = !0, w.value = "";
        try {
          const q = await ne("voiceprint.enrollData", {
            personId: z.personId,
            consent: !0,
            data: z.recorded.data,
            ext: z.recorded.ext
          });
          j.value = !1, m.success(q?.seconds ? t.t("声纹已采集（{s} 秒）", { s: q.seconds }) : t.t("声纹已采集")), await X();
        } catch (q) {
          w.value = se.errorMessage(q);
        } finally {
          o.value = !1;
        }
      }
    }
    return (q, v) => (e.openBlock(), e.createElementBlock("div", C1, [
      e.createElementVNode("header", T1, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(q.$t("声纹库")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(q.$t("员工在企微里打开采集链接，授权同意后录 10～15 秒，用于会议发言人识别（只在本场参会人中比对）")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", I1, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: o.value || oe.value && !F.value.rows.length,
            "data-test": "mm-vp-copy",
            onClick: re
          }, [
            v[16] || (v[16] = e.createElementVNode(
              "i",
              { class: "ri-link" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(ae.value),
              1
              /* TEXT */
            )
          ], 8, M1),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !C.value || oe.value && !F.value.rows.length,
            title: C.value ? "" : q.$t("未连接企微"),
            "data-test": "mm-vp-send",
            onClick: ye
          }, [
            v[17] || (v[17] = e.createElementVNode(
              "i",
              { class: "ri-send-plane-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(k.value),
              1
              /* TEXT */
            )
          ], 8, A1)
        ])
      ]),
      C.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", z1, [
        v[18] || (v[18] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(q.$t("未连接企微：先在「消息推送」里配置企微自建应用或群机器人才能推送；也可以复制采集链接自己发。采集链接要先在「手机端」开启手机页服务。")),
          1
          /* TEXT */
        )
      ])),
      e.createElementVNode(
        "p",
        j1,
        e.toDisplayString(q.$t("每人的采集链接都带本人令牌（等同免登），只能本人打开录自己的声纹；复制时按人一条一行。")),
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
            " " + e.toDisplayString(q.$t("已推送 {a} 人", { a: N.value.sent })),
            1
            /* TEXT */
          ),
          N.value.failed.length ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(q.$t("，{b} 人失败：{names}", { b: N.value.failed.length, names: N.value.failed.slice(0, 6).map((S) => q.$t("{p0}（{p1}）", { p0: L(S.personId), p1: e.unref(be)(S.error, q.$t("发送失败")) })).join(q.$t("；")) })),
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
      d.value ? (e.openBlock(), e.createElementBlock("p", L1, [
        v[19] || (v[19] = e.createElementVNode(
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
      oe.value ? (e.openBlock(), e.createElementBlock("div", F1, [
        v[20] || (v[20] = e.createElementVNode(
          "i",
          { class: "ri-checkbox-multiple-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("span", null, [
          e.createTextVNode(
            e.toDisplayString(q.$t("已选 {n} 人", { n: F.value.rows.length })),
            1
            /* TEXT */
          ),
          F.value.collected ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(q.$t("（其中 {k} 人已采集，会收到重新采集邀请）", { k: F.value.collected })),
                1
                /* TEXT */
              )
            ],
            64
            /* STABLE_FRAGMENT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        v[21] || (v[21] = e.createElementVNode(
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
            onClick: de
          },
          e.toDisplayString(q.$t("清空选择")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", P1, [
        e.createElementVNode("div", O1, [
          e.createElementVNode(
            "b",
            null,
            e.toDisplayString(A.value),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            "/ " + e.toDisplayString(q.$t("{n} 人", { n: a.value.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(q.$t("已采集")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", U1, [
          e.createElementVNode("i", R1, [
            e.createElementVNode(
              "b",
              {
                style: e.normalizeStyle({ width: `${K.value}%` })
              },
              null,
              4
              /* STYLE */
            )
          ]),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(q.$t("覆盖率 {p}% · 还有 {n} 人未采集", { p: K.value, n: a.value.length - A.value })),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", q1, [
        e.createElementVNode("nav", H1, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(s, (S) => e.createElementVNode("button", {
              key: S.key,
              type: "button",
              role: "tab",
              "aria-selected": f.value === S.key,
              class: e.normalizeClass({ on: f.value === S.key }),
              "data-test": `mm-vp-filter-${S.key}`,
              onClick: (G) => {
                f.value = S.key, b.value = 1;
              }
            }, [
              e.createTextVNode(
                e.toDisplayString(S.title) + " ",
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "em",
                null,
                e.toDisplayString(J(S.key)),
                1
                /* TEXT */
              )
            ], 10, K1)),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        v[25] || (v[25] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", W1, [
          v[22] || (v[22] = e.createElementVNode(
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
            "onUpdate:modelValue": v[0] || (v[0] = (S) => y.value = S),
            type: "search",
            placeholder: q.$t("搜索员工"),
            "aria-label": q.$t("搜索员工"),
            onInput: v[1] || (v[1] = (S) => b.value = 1)
          }, null, 40, G1), [
            [e.vModelText, y.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-record",
          onClick: v[2] || (v[2] = (S) => Be(""))
        }, [
          v[23] || (v[23] = e.createElementVNode(
            "i",
            { class: "ri-mic-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(q.$t("现场录音")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-import",
          onClick: v[3] || (v[3] = (S) => ge(""))
        }, [
          v[24] || (v[24] = e.createElementVNode(
            "i",
            { class: "ri-upload-2-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(q.$t("导入录音代为采集")),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", Y1, [
        e.createElementVNode("table", J1, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode("th", Q1, [
                e.createElementVNode("input", {
                  ref_key: "allEl",
                  ref: Q,
                  type: "checkbox",
                  checked: U.value === "all",
                  disabled: !ce.value.length,
                  "aria-label": q.$t("全选当前筛选结果"),
                  title: q.$t("全选当前筛选结果（共 {n} 人，跨分页）", { n: ce.value.length }),
                  "data-test": "mm-vp-pick-all",
                  onChange: H
                }, null, 40, X1)
              ]),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(q.$t("员工")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(q.$t("部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(q.$t("状态")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(q.$t("授权时间（个保法单独同意）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(q.$t("采集时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                Z1,
                e.toDisplayString(q.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            I.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", x1, [
              e.createElementVNode(
                "td",
                e$,
                e.toDisplayString(c.value ? q.$t("加载中…") : q.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(I.value.rows, (S) => (e.openBlock(), e.createElementBlock("tr", {
                key: S.person.id,
                class: e.normalizeClass({ picked: _.value.has(S.person.id) }),
                "data-test": `mm-vp-row-${S.person.id}`
              }, [
                e.createElementVNode("td", l$, [
                  e.createElementVNode("input", {
                    type: "checkbox",
                    checked: _.value.has(S.person.id),
                    disabled: !!S.left,
                    "aria-label": q.$t("选择 {name}", { name: S.person.name }),
                    title: S.left ? q.$t("已离职，不能发送") : "",
                    "data-test": `mm-vp-pick-${S.person.id}`,
                    onChange: (G) => x(S)
                  }, null, 40, n$)
                ]),
                e.createElementVNode("td", null, [
                  e.createVNode(rt, {
                    name: S.person.name
                  }, null, 8, ["name"]),
                  S.left ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sv__left",
                    "data-test": `mm-vp-left-${S.person.id}`
                  }, e.toDisplayString(q.$t("已离职")), 9, a$)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(S.deptName || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", null, [
                  e.createElementVNode("span", o$, [
                    e.createElementVNode("span", {
                      class: e.normalizeClass(["ss-chip", S.status === "collected" ? "ok" : "warn"]),
                      title: $(S)
                    }, e.toDisplayString(S.status === "collected" ? q.$t("已采集") : q.$t("未采集")), 11, s$),
                    S.needsUpdate ? (e.openBlock(), e.createElementBlock("span", {
                      key: 0,
                      class: "ss-chip warn",
                      title: q.$t("这份声纹是旧模型采的。本机已装更准的声纹模型，请本人用采集链接重录一次（只要有一位参会人还是旧声纹，整场就只能用旧模型认人）"),
                      "data-test": `mm-vp-old-${S.person.id}`
                    }, e.toDisplayString(q.$t("建议重录")), 9, r$)) : e.createCommentVNode("v-if", !0),
                    S.autoLearn ? (e.openBlock(), e.createElementBlock("span", {
                      key: 1,
                      class: "mm-sv__learn",
                      title: q.$t("确认会议发言后，用本人的发言自动补充声纹"),
                      "data-test": `mm-vp-learn-${S.person.id}`
                    }, [
                      v[26] || (v[26] = e.createElementVNode(
                        "i",
                        { class: "ri-loop-right-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(S.extraCount ? q.$t("会议补充 {n} 条", { n: S.extraCount }) : q.$t("会议补充已开")),
                        1
                        /* TEXT */
                      )
                    ], 8, i$)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("td", c$, [
                  e.createTextVNode(
                    e.toDisplayString(S.consentAt ? e.unref(We)(S.consentAt, !0) : "—") + " ",
                    1
                    /* TEXT */
                  ),
                  S.consentAt ? (e.openBlock(), e.createElementBlock("small", {
                    key: 0,
                    class: "mm-sv__who",
                    "data-test": `mm-vp-who-${S.person.id}`
                  }, e.toDisplayString(h(S)), 9, d$)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  m$,
                  e.toDisplayString(S.enrolledAt ? e.unref(We)(S.enrolledAt) : "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", u$, [
                  S.status === "collected" && S.left ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link danger",
                    disabled: o.value,
                    "data-test": `mm-vp-del-${S.person.id}`,
                    onClick: (G) => he(S)
                  }, e.toDisplayString(q.$t("删除（已离职）")), 9, p$)) : S.status === "collected" ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      S.person.id === M.value ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": "mm-vp-learn-toggle",
                            onClick: (G) => Se(S)
                          }, e.toDisplayString(S.autoLearn ? q.$t("关闭会议补充") : q.$t("开启会议补充")), 9, v$),
                          v[27] || (v[27] = e.createElementVNode(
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
                      )) : R.value && S.autoLearn ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": `mm-vp-learn-off-${S.person.id}`,
                            onClick: (G) => Se(S)
                          }, e.toDisplayString(q.$t("关闭会议补充")), 9, k$),
                          v[28] || (v[28] = e.createElementVNode(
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
                      S.extraCount && (S.person.id === M.value || R.value) ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": `mm-vp-samples-clear-${S.person.id}`,
                            title: V(S),
                            onClick: (G) => Ve(S)
                          }, e.toDisplayString(q.$t("删除补充样本")), 9, g$),
                          v[29] || (v[29] = e.createElementVNode(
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
                      S.needsUpdate ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 3 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": `mm-vp-copy-${S.person.id}`,
                            onClick: (G) => me(S)
                          }, e.toDisplayString(q.$t("复制重录链接")), 9, y$),
                          v[30] || (v[30] = e.createElementVNode(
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
                        disabled: o.value,
                        "data-test": `mm-vp-rec-${S.person.id}`,
                        onClick: (G) => Be(S.person.id)
                      }, e.toDisplayString(q.$t("现场重录")), 9, f$),
                      v[31] || (v[31] = e.createElementVNode(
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
                        disabled: o.value,
                        "data-test": `mm-vp-del-${S.person.id}`,
                        onClick: (G) => he(S)
                      }, e.toDisplayString(q.$t("删除（撤回授权）")), 9, $$)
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
                        disabled: o.value,
                        "data-test": `mm-vp-rec-${S.person.id}`,
                        onClick: (G) => Be(S.person.id)
                      }, e.toDisplayString(q.$t("现场录音")), 9, N$),
                      v[32] || (v[32] = e.createElementVNode(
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
                        disabled: o.value,
                        "data-test": `mm-vp-copy-${S.person.id}`,
                        onClick: (G) => me(S)
                      }, e.toDisplayString(q.$t("复制链接")), 9, V$),
                      v[33] || (v[33] = e.createElementVNode(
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
                        onClick: (G) => ge(S.person.id)
                      }, e.toDisplayString(q.$t("代为采集")), 9, E$)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ], 10, t$))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ]),
      e.createElementVNode("footer", b$, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(q.$t("共 {n} 人", { n: W.value.length })),
          1
          /* TEXT */
        ),
        v[36] || (v[36] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        I.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": q.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: I.value.page <= 1,
            "aria-label": q.$t("上一页"),
            onClick: v[4] || (v[4] = (S) => b.value = I.value.page - 1)
          }, [...v[34] || (v[34] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, _$),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(I.value.pages, (S) => (e.openBlock(), e.createElementBlock("button", {
              key: S,
              type: "button",
              class: e.normalizeClass({ on: S === I.value.page }),
              "aria-current": S === I.value.page ? "page" : void 0,
              onClick: (G) => b.value = S
            }, e.toDisplayString(S), 11, B$))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: I.value.page >= I.value.pages,
            "aria-label": q.$t("下一页"),
            onClick: v[5] || (v[5] = (S) => b.value = I.value.page + 1)
          }, [...v[35] || (v[35] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, w$)
        ], 8, h$)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createVNode(Tt, {
        open: B.value,
        title: q.$t("导入录音代为采集"),
        icon: "ri-mic-line",
        size: "md",
        description: q.$t("管理员代员工导入一段 10～15 秒、只有本人说话的清晰录音。必须先取得本人对采集声纹的单独同意。"),
        onClose: v[9] || (v[9] = (S) => B.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: v[8] || (v[8] = (S) => B.value = !1)
            },
            e.toDisplayString(q.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !u.personId || !u.path || !u.consent,
            "data-test": "mm-vp-import-submit",
            onClick: Ie
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(o.value ? "ri-loader-4-line spin" : "ri-check-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(q.$t("校验并采集")),
              1
              /* TEXT */
            )
          ], 8, A$)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", S$, [
            e.createElementVNode("div", D$, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(q.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(Xe, {
                modelValue: u.personId,
                "onUpdate:modelValue": v[6] || (v[6] = (S) => u.personId = S),
                people: l.people,
                depts: l.depts,
                multiple: !1,
                "max-height": 200
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("label", C$, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(q.$t("录音文件")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "input",
                {
                  ref_key: "fileEl",
                  ref: g,
                  type: "file",
                  accept: ".mp3,.m4a,.wav,.aac,.amr,.flac,.ogg,.opus,.wma,.webm,.caf,.aiff,audio/*",
                  "data-test": "mm-vp-file",
                  onChange: Te
                },
                null,
                544
                /* NEED_HYDRATION, NEED_PATCH */
              ),
              u.path ? (e.openBlock(), e.createElementBlock(
                "small",
                T$,
                e.toDisplayString(u.path),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("label", I$, [
              e.withDirectives(e.createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": v[7] || (v[7] = (S) => u.consent = S),
                  type: "checkbox",
                  "data-test": "mm-vp-consent"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [e.vModelCheckbox, u.consent]
              ]),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(q.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )
            ]),
            p.value ? (e.openBlock(), e.createElementBlock("p", M$, [
              v[37] || (v[37] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(p.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ])
        ]),
        _: 1
        /* STABLE */
      }, 8, ["open", "title", "description"]),
      e.createVNode(Tt, {
        open: j.value,
        title: q.$t("现场录音采集声纹"),
        icon: "ri-mic-line",
        size: "md",
        description: q.$t("直接用本机麦克风录 10～15 秒声音；请由被采集人本人朗读并授权同意。"),
        onClose: v[15] || (v[15] = (S) => j.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: v[14] || (v[14] = (S) => j.value = !1)
            },
            e.toDisplayString(q.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !z.personId || !z.recorded || !z.consent,
            "data-test": "mm-vp-rec-submit",
            onClick: we
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(o.value ? "ri-loader-4-line spin" : "ri-check-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(q.$t("提交声纹")),
              1
              /* TEXT */
            )
          ], 8, q$)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", z$, [
            e.createElementVNode("div", j$, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(q.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(Xe, {
                modelValue: z.personId,
                "onUpdate:modelValue": v[10] || (v[10] = (S) => z.personId = S),
                people: l.people,
                depts: l.depts,
                multiple: !1,
                "max-height": 180
              }, null, 8, ["modelValue", "people", "depts"]),
              z.personId ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                "small",
                L$,
                e.toDisplayString(q.$t("先选被采集的是谁：不会默认成你自己，免得把别人的声音记到你名下")),
                1
                /* TEXT */
              ))
            ]),
            j.value ? (e.openBlock(), e.createBlock(zl, {
              key: 0,
              script: T.value,
              disabled: o.value,
              onRecorded: v[11] || (v[11] = (S) => z.recorded = S),
              onReset: v[12] || (v[12] = (S) => z.recorded = null)
            }, null, 8, ["script", "disabled"])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", F$, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": v[13] || (v[13] = (S) => z.consent = S),
                type: "checkbox",
                disabled: !z.personId,
                "data-test": "mm-vp-rec-consent"
              }, null, 8, P$), [
                [e.vModelCheckbox, z.consent]
              ]),
              z.personId ? (e.openBlock(), e.createElementBlock(
                "span",
                U$,
                e.toDisplayString(z.personId === M.value ? q.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。") : q.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "span",
                O$,
                e.toDisplayString(q.$t("选好员工后在这里确认授权")),
                1
                /* TEXT */
              ))
            ]),
            w.value ? (e.openBlock(), e.createElementBlock("p", R$, [
              v[38] || (v[38] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(w.value),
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
}), W$ = /* @__PURE__ */ pe(K$, [["__scopeId", "data-v-69ad4877"]]), G$ = {
  class: "mm-so",
  "data-test": "mm-org"
}, Y$ = { class: "mm-sp__head" }, J$ = { class: "ss-actions" }, Q$ = ["disabled"], X$ = ["disabled"], Z$ = {
  key: 0,
  class: "ss-note warn"
}, x$ = {
  key: 1,
  class: "ss-note warn",
  "data-test": "mm-org-warnings"
}, eN = {
  key: 2,
  class: "ss-note danger"
}, tN = {
  key: 3,
  class: "mm-so__last",
  "data-test": "mm-org-last"
}, lN = { class: "mm-so__lasthead" }, nN = {
  key: 0,
  class: "ss-chip bad"
}, aN = {
  key: 0,
  class: "ss-note danger"
}, oN = { class: "mm-so__diff" }, sN = ["disabled", "aria-expanded", "onClick"], rN = {
  key: 1,
  class: "mm-so__names"
}, iN = {
  key: 4,
  class: "ss-muted"
}, cN = { class: "mm-so__cols" }, dN = ["aria-label"], mN = { class: "mm-so__cap" }, uN = ["data-test", "onClick"], pN = {
  key: 0,
  class: "ss-muted"
}, vN = { class: "ss-table-wrap" }, kN = { class: "ss-table" }, gN = { key: 0 }, yN = {
  colspan: "7",
  class: "mm-so__empty"
}, fN = ["data-test"], $N = ["placeholder"], NN = ["placeholder"], VN = { class: "mm-so__ops" }, EN = ["disabled", "onClick"], bN = ["title"], hN = { class: "mono" }, _N = { class: "mm-so__ops" }, BN = ["data-test", "onClick"], wN = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsOrg",
  props: {
    people: {},
    depts: {}
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = [
      { key: "added", title: t.t("新增") },
      { key: "changed", title: t.t("变更") },
      { key: "left", title: t.t("离职") }
    ], i = l, m = s, a = $e.useNotificationStore(), c = e.ref(!1), o = e.ref(""), d = e.ref(null), r = e.ref(""), N = e.ref(""), f = e.computed(() => !!ke.value?.wecomConnected), y = (V) => ke.value?.org.source !== "demo" || !!V.wecomIdManual, b = (V) => V.mobile || V.wecomUserId && y(V) ? t.t("群消息能提醒到本人") : t.t("没有手机号和企微账号：群消息里只写姓名"), B = e.ref(""), u = e.reactive({ mobile: "", wecomUserId: "" });
    function p(V) {
      B.value = V.id, u.mobile = V.mobile || "", u.wecomUserId = V.wecomUserId && y(V) ? V.wecomUserId : "";
    }
    async function g(V) {
      c.value = !0, o.value = "";
      try {
        const E = { personId: V.id, mobile: u.mobile.trim() };
        (u.wecomUserId.trim() || y(V)) && (E.wecomUserId = u.wecomUserId.trim()), await ne("org.person.contact", E), B.value = "", a.success(t.t("已保存")), m("changed");
      } catch (E) {
        o.value = se.errorMessage(E);
      } finally {
        c.value = !1;
      }
    }
    async function j() {
      c.value = !0, o.value = "";
      try {
        const V = await ne("org.importFile");
        if (!V) return;
        d.value = V, a.success(t.t("导入完成：新增 {a}、变更 {b}、离职 {c}", { a: V.added.length, b: V.changed.length, c: V.left.length })), m("changed");
      } catch (V) {
        o.value = se.errorMessage(V);
      } finally {
        c.value = !1;
      }
    }
    const z = e.computed(() => d.value ?? ke.value?.org.lastSync ?? null), w = e.computed(() => i.people.filter((V) => V.deptId === N.value && !V.left)), C = (V) => i.people.find((E) => E.id === V)?.name || V, M = (V) => i.people.filter((E) => E.deptId === V && !E.left).length, R = (V) => V.leaderIds.map(C).join(t.t("、")), h = (V) => {
      const E = i.depts.find((A) => A.id === N.value);
      return E ? E.leaderIds.indexOf(V) + 1 : 0;
    };
    e.watch(() => i.depts, (V) => {
      V.some((E) => E.id === N.value) || (N.value = V[0]?.id ?? "");
    }, { immediate: !0 });
    async function $() {
      c.value = !0, o.value = "";
      try {
        const V = await ne("org.sync");
        d.value = V, V?.error ? o.value = be(V.error, t.t("同步出错")) : a.success(t.t("同步完成：新增 {a}、变更 {b}、离职 {c}", { a: V?.added?.length ?? 0, b: V?.changed?.length ?? 0, c: V?.left?.length ?? 0 })), m("changed");
      } catch (V) {
        o.value = se.errorMessage(V);
      } finally {
        c.value = !1;
      }
    }
    return (V, E) => (e.openBlock(), e.createElementBlock("div", G$, [
      e.createElementVNode("header", Y$, [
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
              onClick: E[0] || (E[0] = (A) => e.unref(Ae)(e.unref(Ue).contacts))
            }, [
              e.createTextVNode(
                e.toDisplayString(V.$t("去企微后台导出")) + " ",
                1
                /* TEXT */
              ),
              E[4] || (E[4] = e.createElementVNode(
                "i",
                { class: "ri-external-link-line" },
                null,
                -1
                /* CACHED */
              ))
            ])
          ])
        ]),
        e.createElementVNode("div", J$, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: c.value,
            "data-test": "mm-org-import",
            onClick: j
          }, [
            E[5] || (E[5] = e.createElementVNode(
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
          ], 8, Q$),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: c.value,
            "data-test": "mm-org-sync",
            onClick: $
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
          ], 8, X$)
        ])
      ]),
      f.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Z$, [
        E[6] || (E[6] = e.createElementVNode(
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
      z.value?.warnings?.length ? (e.openBlock(), e.createElementBlock("div", x$, [
        E[7] || (E[7] = e.createElementVNode(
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
            e.renderList(z.value.warnings, (A, K) => (e.openBlock(), e.createElementBlock(
              "p",
              { key: K },
              e.toDisplayString(A),
              1
              /* TEXT */
            ))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      o.value ? (e.openBlock(), e.createElementBlock("p", eN, [
        E[8] || (E[8] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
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
      z.value ? (e.openBlock(), e.createElementBlock("section", tN, [
        e.createElementVNode("div", lN, [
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
            e.toDisplayString(e.unref(We)(z.value.at)),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(V.$t("操作人 {name}", { name: C(z.value.by) })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            {
              class: e.normalizeClass(["ss-chip", z.value.source === "demo" ? "brand" : "ok"])
            },
            e.toDisplayString(z.value.source === "wecom" ? V.$t("企微通讯录") : z.value.source === "import" ? V.$t("导入的通讯录") : V.$t("演示组织")),
            3
            /* TEXT, CLASS */
          ),
          z.value.error ? (e.openBlock(), e.createElementBlock(
            "span",
            nN,
            e.toDisplayString(V.$t("同步出错")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        z.value.error ? (e.openBlock(), e.createElementBlock(
          "p",
          aN,
          e.toDisplayString(e.unref(be)(z.value.error, V.$t("同步出错"))),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("ul", oN, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(n, (A) => e.createElementVNode(
              "li",
              {
                key: A.key,
                class: e.normalizeClass(A.key)
              },
              [
                e.createElementVNode("button", {
                  type: "button",
                  disabled: !z.value[A.key].length,
                  "aria-expanded": r.value === A.key,
                  onClick: (K) => r.value = r.value === A.key ? "" : A.key
                }, [
                  e.createElementVNode(
                    "b",
                    null,
                    e.toDisplayString(z.value[A.key].length),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(A.title),
                    1
                    /* TEXT */
                  )
                ], 8, sN)
              ],
              2
              /* CLASS */
            )),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        r.value && z.value[r.value].length ? (e.openBlock(), e.createElementBlock(
          "p",
          rN,
          e.toDisplayString(z.value[r.value].map(C).join(V.$t("、"))),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        iN,
        e.toDisplayString(V.$t("还没有同步过")),
        1
        /* TEXT */
      )),
      e.createElementVNode("div", cN, [
        e.createElementVNode("nav", {
          class: "mm-so__depts",
          "aria-label": V.$t("部门")
        }, [
          e.createElementVNode(
            "p",
            mN,
            e.toDisplayString(V.$t("部门（{n}）", { n: l.depts.length })),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(l.depts, (A) => (e.openBlock(), e.createElementBlock("button", {
              key: A.id,
              type: "button",
              class: e.normalizeClass({ on: N.value === A.id }),
              "data-test": `mm-org-dept-${A.id}`,
              onClick: (K) => N.value = A.id
            }, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(A.name),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(V.$t("{n} 人", { n: M(A.id) })) + " · " + e.toDisplayString(V.$t("负责人 {names}", { names: R(A) || "—" })),
                1
                /* TEXT */
              )
            ], 10, uN))),
            128
            /* KEYED_FRAGMENT */
          )),
          l.depts.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            pN,
            e.toDisplayString(V.$t("还没有部门")),
            1
            /* TEXT */
          ))
        ], 8, dN),
        e.createElementVNode("div", vN, [
          e.createElementVNode("table", kN, [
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
                E[9] || (E[9] = e.createElementVNode(
                  "th",
                  null,
                  null,
                  -1
                  /* CACHED */
                ))
              ])
            ]),
            e.createElementVNode("tbody", null, [
              w.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", gN, [
                e.createElementVNode(
                  "td",
                  yN,
                  e.toDisplayString(V.$t("这个部门没有成员")),
                  1
                  /* TEXT */
                )
              ])),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(w.value, (A) => (e.openBlock(), e.createElementBlock("tr", {
                  key: A.id,
                  "data-test": `mm-org-row-${A.id}`
                }, [
                  e.createElementVNode("td", null, [
                    e.createVNode(rt, {
                      name: A.name
                    }, null, 8, ["name"])
                  ]),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(A.title || "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(A.leaderId ? C(A.leaderId) : "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("td", null, [
                    h(A.id) > 0 ? (e.openBlock(), e.createElementBlock(
                      "span",
                      {
                        key: 0,
                        class: e.normalizeClass(["ss-chip", h(A.id) === 1 ? "brand" : ""])
                      },
                      e.toDisplayString(h(A.id) === 1 ? V.$t("第一负责人") : V.$t("负责人 {n}", { n: h(A.id) })),
                      3
                      /* TEXT, CLASS */
                    )) : e.createCommentVNode("v-if", !0)
                  ]),
                  B.value === A.id ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": E[1] || (E[1] = (K) => u.wecomUserId = K),
                          class: "mm-so__in mono",
                          placeholder: V.$t("企微账号"),
                          spellcheck: "false",
                          "data-test": "mm-org-edit-uid"
                        }, null, 8, $N), [
                          [e.vModelText, u.wecomUserId]
                        ])
                      ]),
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": E[2] || (E[2] = (K) => u.mobile = K),
                          class: "mm-so__in mono",
                          type: "tel",
                          placeholder: V.$t("手机号"),
                          "data-test": "mm-org-edit-mobile"
                        }, null, 8, NN), [
                          [e.vModelText, u.mobile]
                        ])
                      ]),
                      e.createElementVNode("td", VN, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          disabled: c.value,
                          "data-test": "mm-org-edit-save",
                          onClick: (K) => g(A)
                        }, e.toDisplayString(V.$t("保存")), 9, EN),
                        e.createElementVNode(
                          "button",
                          {
                            type: "button",
                            class: "ss-link",
                            onClick: E[3] || (E[3] = (K) => B.value = "")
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
                        title: b(A)
                      }, e.toDisplayString(A.wecomUserId && y(A) ? A.wecomUserId : "—"), 9, bN),
                      e.createElementVNode(
                        "td",
                        hN,
                        e.toDisplayString(A.mobile || "—"),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", _N, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          "data-test": `mm-org-edit-${A.id}`,
                          onClick: (K) => p(A)
                        }, e.toDisplayString(V.$t("编辑")), 9, BN)
                      ])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ], 8, fN))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])
        ])
      ])
    ]));
  }
}), SN = /* @__PURE__ */ pe(wN, [["__scopeId", "data-v-2128e70b"]]), DN = {
  class: "mm-sr",
  "data-test": "mm-roles"
}, CN = { class: "mm-sp__head" }, TN = {
  key: 0,
  class: "ss-note danger"
}, IN = { class: "mm-sr__cols" }, MN = { class: "mm-sr__card" }, AN = { class: "ss-muted" }, zN = { class: "mm-sr__card" }, jN = { class: "ss-muted" }, LN = {
  key: 1,
  class: "ss-note warn"
}, FN = { class: "ss-actions" }, PN = ["disabled"], ON = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsRoles",
  props: {
    settings: {},
    people: {},
    depts: {}
  },
  emits: ["saved"],
  setup(l, { emit: s }) {
    const n = l, i = s, m = Me.useDialog(), a = $e.useNotificationStore(), c = e.ref(!1), o = e.ref(""), d = e.reactive({ adminIds: [], projectCreatorIds: [] }), r = (u, p) => u.length === p.length && u.every((g) => p.includes(g)), N = e.computed(() => !r(d.adminIds, n.settings.adminIds) || !r(d.projectCreatorIds, n.settings.projectCreatorIds)), f = e.computed(() => ke.value?.me.person?.id || ""), y = e.computed(() => !!f.value && n.settings.adminIds.includes(f.value) && !d.adminIds.includes(f.value));
    function b() {
      d.adminIds = [...n.settings.adminIds], d.projectCreatorIds = [...n.settings.projectCreatorIds];
    }
    e.watch(() => n.settings, b, { immediate: !0 });
    async function B() {
      if (!(y.value && !await m.confirm({ title: t.t("去掉自己的管理员"), message: t.t("保存后你将无法再进入系统设置，确定吗？"), danger: !0 }))) {
        c.value = !0, o.value = "";
        try {
          const u = await ne("settings.save", { patch: { adminIds: d.adminIds, projectCreatorIds: d.projectCreatorIds } });
          a.success(t.t("角色权限已保存")), i("saved", u);
        } catch (u) {
          o.value = se.errorMessage(u);
        } finally {
          c.value = !1;
        }
      }
    }
    return (u, p) => (e.openBlock(), e.createElementBlock("div", DN, [
      e.createElementVNode("header", CN, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(u.$t("角色权限")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(u.$t("菜单对所有人相同，按钮按角色显示。系统级角色只有两类：管理员（系统设置、切换当前身份）和可新建项目的人；项目负责人、主持人、发言人、任务负责人、部门负责人都按项目 / 会议自动产生。")),
            1
            /* TEXT */
          )
        ])
      ]),
      o.value ? (e.openBlock(), e.createElementBlock("p", TN, [
        p[2] || (p[2] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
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
      e.createElementVNode("div", IN, [
        e.createElementVNode("section", MN, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(u.$t("管理员（{n}）", { n: d.adminIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            AN,
            e.toDisplayString(u.$t("管理员可以进入系统设置、代办与演示时切换当前身份，也可以新建项目。至少保留一位。")),
            1
            /* TEXT */
          ),
          e.createVNode(Xe, {
            modelValue: d.adminIds,
            "onUpdate:modelValue": p[0] || (p[0] = (g) => d.adminIds = g),
            people: l.people,
            depts: l.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ]),
        e.createElementVNode("section", zN, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(u.$t("可新建项目的人（{n}）", { n: d.projectCreatorIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            jN,
            e.toDisplayString(u.$t("除管理员外，还有谁可以新建项目；建项目时指定的项目负责人不需要在这里。")),
            1
            /* TEXT */
          ),
          e.createVNode(Xe, {
            modelValue: d.projectCreatorIds,
            "onUpdate:modelValue": p[1] || (p[1] = (g) => d.projectCreatorIds = g),
            people: l.people,
            depts: l.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ])
      ]),
      y.value ? (e.openBlock(), e.createElementBlock("p", LN, [
        p[3] || (p[3] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(u.$t("你把自己从管理员里去掉了：保存后将无法再进入系统设置。")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", FN, [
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
            e.toDisplayString(u.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, PN),
        N.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: b
          },
          e.toDisplayString(u.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), UN = /* @__PURE__ */ pe(ON, [["__scopeId", "data-v-cae13c9f"]]), RN = {
  class: "mm-asr",
  "data-test": "mm-asr"
}, qN = ["aria-label"], HN = ["aria-checked"], KN = ["aria-checked"], WN = {
  key: 0,
  class: "ss-muted"
}, GN = { class: "mm-asr__tag" }, YN = {
  key: 0,
  class: "ss-chip ok",
  "data-test": "mm-asr-best-ready"
}, JN = { class: "mm-asr__facts" }, QN = {
  key: 0,
  class: "ss-note warn mm-asr__why"
}, XN = { class: "mm-asr__act" }, ZN = ["disabled"], xN = { key: 0 }, eV = ["disabled"], tV = {
  class: "mm-asr__more",
  "data-test": "mm-asr-more"
}, lV = { class: "ss-table-wrap" }, nV = { class: "ss-table mm-asr__table" }, aV = { class: "num" }, oV = { class: "num" }, sV = { class: "num" }, rV = { class: "num" }, iV = { class: "num" }, cV = ["data-test"], dV = { class: "num" }, mV = { class: "num" }, uV = { class: "num" }, pV = { class: "num" }, vV = { class: "num" }, kV = { class: "mm-asr__cell-act" }, gV = { class: "ss-chip ok" }, yV = ["disabled", "data-test", "onClick"], fV = ["disabled", "data-test", "onClick"], $V = {
  key: 2,
  class: "ss-muted"
}, NV = { class: "ss-muted mm-asr__src" }, VV = { class: "ss-field mm-asr__pref" }, EV = { value: "auto" }, bV = {
  key: 2,
  class: "mm-asr__cloud",
  "data-test": "mm-asr-cloud"
}, hV = { class: "ss-field" }, _V = { value: "dashscope" }, BV = { value: "siliconflow" }, wV = { value: "custom" }, SV = { class: "ss-field" }, DV = { class: "ss-field" }, CV = { id: "mm-asr-models" }, TV = ["value"], IV = { class: "ss-field" }, MV = {
  key: 0,
  class: "mm-asr__set"
}, AV = { class: "mm-asr__secret" }, zV = ["type", "placeholder"], jV = ["title"], LV = { class: "ss-note info" }, FV = { class: "mm-asr__act" }, PV = ["disabled"], OV = ["disabled"], UV = ["disabled"], RV = {
  key: 3,
  class: "mm-asr__bar",
  "data-test": "mm-asr-bar"
}, qV = {
  key: 4,
  class: "ss-muted mono mm-asr__log",
  "data-test": "mm-asr-log"
}, HV = {
  key: 5,
  class: "ss-note danger",
  "data-test": "mm-asr-error"
}, KV = /* @__PURE__ */ e.defineComponent({
  __name: "AsrModelPicker",
  emits: ["changed"],
  setup(l, { expose: s, emit: n }) {
    const i = n, m = $e.useNotificationStore(), a = e.ref(null), c = e.ref(!1), o = e.ref(!1), d = e.ref(""), r = e.ref(""), N = e.ref(""), f = e.ref(""), y = e.ref(null), b = /* @__PURE__ */ new Set(["asr-meeting-sensevoice", "asr-meeting-firered2"]), B = e.ref("local"), u = e.ref("auto"), p = e.reactive({ provider: "dashscope", baseUrl: "", model: "", apiKey: "" }), g = e.ref(!1), j = e.ref(""), z = e.ref(!1), w = e.computed(() => a.value?.asr.presets ?? []), C = e.computed(() => w.value.find((X) => X.id === p.provider)), M = e.computed(() => C.value?.models ?? []), R = e.computed(() => C.value?.keyUrl || ""), h = e.computed(() => !!a.value?.models.asrReady), $ = e.computed(() => a.value?.recommend.engine === "firered" ? { title: t.t("FireRedASR2（最准）+ SenseVoice 兜底"), desc: t.t("实测最准的本机模型：普通话、各地口音、吴语 / 上海话 / 闽南语 / 粤语和专业名词都明显好于以前的 Whisper。嘈杂片段自动换 SenseVoice 的结果，不会出乱码。") } : { title: t.t("SenseVoice（快速）"), desc: t.t("又快又小：普通话、口音和粤语都认，带标点，比以前的 Whisper 准一倍，1 小时录音一两分钟转完。") }), V = e.computed(() => {
      const X = a.value?.recommend, L = a.value?.hardware;
      if (!X?.downgradeReason || !L) return "";
      const T = X.downgradeReason === "memory" ? t.t("内存 {n} GB", { n: L.memGb }) : X.downgradeReason === "cores" ? t.t("处理器 {n} 核", { n: L.cores }) : t.t("磁盘只剩 {n} GB", { n: L.freeDiskGb ?? 0 });
      return t.t("最准的 FireRedASR2 需要 16 GB 以上内存、8 核以上处理器和约 1.5 GB 磁盘，这台电脑{why}，所以推荐 SenseVoice。", { why: T });
    }), E = e.computed(() => {
      const X = a.value;
      if (!X) return [];
      const L = X.estimates;
      return [
        { key: "firered", name: "FireRedASR2", note: t.t("最准，含方言"), room: "12.5%", phone: "10.6%", wu: "18.5%", time: L ? t.t("约 {n} 分钟", { n: L.firered }) : "—", size: "1.2 GB", ready: !!X.models.fireRed, installId: "asr-meeting-firered2" },
        { key: "sensevoice", name: "SenseVoice", note: t.t("快、小，也做兜底"), room: "14.3%", phone: "20.3%", wu: "34.5%", time: L ? t.t("约 {n} 分钟", { n: L.sensevoice }) : "—", size: "228 MB", ready: !!X.models.senseVoice, installId: "asr-meeting-sensevoice" },
        { key: "whisper", name: "Whisper large-v3", note: t.t("只在阿拉伯语等其他语种时用"), room: "31.7%", phone: "34.5%", wu: "77.7%", time: t.t("约 16 分钟"), size: "2.9 GB", ready: X.models.asrModel === "large-v3", installId: "" }
      ];
    });
    function A(X) {
      B.value = X.asr.mode, u.value = X.asr.localModel;
      const L = X.asr.cloud, T = L?.provider ?? "dashscope", Y = X.asr.presets.find((re) => re.id === T);
      Object.assign(p, { provider: T, baseUrl: L?.baseUrl ?? Y?.baseUrl ?? "", model: L?.model ?? Y?.models[0] ?? "", apiKey: "" });
    }
    function K(X) {
      if (!X) return;
      const L = X.activeId && b.has(X.activeId) ? X.activeId : (X.queue || []).find((Y) => b.has(Y)) || "", T = !!N.value;
      N.value = L, L ? (f.value = X.line || t.t("正在下载…"), y.value = typeof X.percent == "number" ? X.percent : null, r.value = "") : (y.value = null, X.error ? (r.value = be(X.error, t.t("下载失败")), f.value = "") : T && (f.value = X.line || t.t("下载完成")));
    }
    async function J() {
      c.value = !0;
      try {
        const X = await ne("setup.status");
        a.value = X, X && (A(X), K(X.modelDownload)), X?.modelDownload?.error || (r.value = "");
      } catch (X) {
        r.value = se.errorMessage(X);
      } finally {
        c.value = !1;
      }
    }
    async function W(X, L) {
      o.value = !0, d.value = X, r.value = "";
      try {
        await L();
      } catch (T) {
        r.value = se.errorMessage(T);
      } finally {
        o.value = !1, d.value = "";
      }
    }
    function I(X) {
      if (j.value = "", X === "cloud") {
        B.value = "cloud";
        return;
      }
      B.value = "local", a.value?.asr.mode !== "local" && _();
    }
    function _() {
      return W("mode", async () => {
        const X = await ne("asr.mode.save", { mode: B.value === "cloud" ? "cloud" : "local", localModel: u.value });
        a.value && X && (a.value.asr = X), i("changed");
      });
    }
    function Q() {
      const X = C.value;
      p.baseUrl = X?.baseUrl ?? "", p.model = X?.models[0] ?? "", j.value = "";
    }
    function oe() {
      return { provider: p.provider, baseUrl: p.baseUrl.trim(), model: p.model.trim(), apiKey: p.apiKey.trim() };
    }
    function ce() {
      return j.value = "", W("test", async () => {
        const X = await ne("asr.cloud.test", oe());
        z.value = !!X?.ok, j.value = X?.ok ? t.t("连接正常（{n} 毫秒），地址、模型和 API Key 都对", { n: X.ms ?? 0 }) : be(X?.error, t.t("连接失败"));
      });
    }
    function U() {
      return W("save", async () => {
        await ne("asr.cloud.save", oe());
        const X = await ne("asr.mode.save", { mode: "cloud", localModel: u.value });
        a.value && X && (a.value.asr = X), p.apiKey = "", g.value = !1, m.success(t.t("已改为在线接口转写")), i("changed");
      });
    }
    async function F() {
      if (await He(t.t("清除在线接口和保存的 API Key？会议转写会改回本机模型。"), { danger: !0 }))
        return W("clear", async () => {
          const X = await ne("asr.cloud.save", { clear: !0 });
          a.value && X && (a.value.asr = X, A(a.value)), i("changed");
        });
    }
    async function D() {
      if (g.value) {
        g.value = !1;
        return;
      }
      if (!p.apiKey && a.value?.asr.cloud?.hasKey)
        try {
          p.apiKey = (await ne("asr.cloud.reveal"))?.apiKey || "";
        } catch (X) {
          r.value = se.errorMessage(X);
          return;
        }
      g.value = !0;
    }
    function ae() {
      Ae(R.value);
    }
    const k = () => window.electronAPI?.pyExt;
    async function x(X, L = !1) {
      const T = L ? [...X] : X.filter((re) => !(re === "asr-meeting-firered2" && a.value?.models.fireRed) && !(re === "asr-meeting-sensevoice" && a.value?.models.senseVoice));
      if (!T.length) {
        f.value = t.t("下载完成"), i("changed");
        return;
      }
      r.value = "", N.value = T[0], y.value = 0, f.value = t.t("开始下载…");
      try {
        const re = await ne("model.download.start", { ids: T, ...L ? { force: !0 } : {} });
        K(re);
        return;
      } catch (re) {
        if (!/未知操作|unexpected action/i.test(jt(re))) {
          N.value = "", y.value = null, r.value = se.errorMessage(re);
          return;
        }
      }
      const Y = k();
      if (!Y?.install) {
        N.value = "", y.value = null, r.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        for (const re of T) {
          N.value = re, f.value = t.t("开始下载…"), L && Y.remove && await Y.remove(re);
          const me = await Y.install(re);
          if (!me?.ok) {
            r.value = be(me?.error, t.t("下载失败"));
            break;
          }
          await J();
        }
        r.value || (f.value = t.t("下载完成")), i("changed");
      } catch (re) {
        r.value = se.errorMessage(re);
      } finally {
        N.value = "", y.value = null;
      }
    }
    let H = null, de = null;
    return e.onMounted(() => {
      J(), de = Re((L) => {
        if (L.type !== "model_download") return;
        const T = N.value;
        K(L.status), T && !N.value && J().then(() => i("changed"));
      });
      const X = k();
      X?.onInstallProgress && (H = X.onInstallProgress((L) => {
        L?.id && L.id === N.value && L.line && (f.value = String(L.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        H?.();
      } catch {
      }
      try {
        de?.();
      } catch {
      }
    }), s({ reload: J }), (X, L) => (e.openBlock(), e.createElementBlock("section", RN, [
      e.createElementVNode("div", {
        class: "mm-asr__modes",
        role: "radiogroup",
        "aria-label": X.$t("转写方式")
      }, [
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": B.value !== "cloud",
          class: e.normalizeClass({ on: B.value !== "cloud" }),
          "data-test": "mm-asr-mode-local",
          onClick: L[0] || (L[0] = (T) => I("local"))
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
              e.toDisplayString(X.$t("本机模型")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(X.$t("推荐 · 录音不出这台电脑")),
              1
              /* TEXT */
            )
          ])
        ], 10, HN),
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": B.value === "cloud",
          class: e.normalizeClass({ on: B.value === "cloud" }),
          "data-test": "mm-asr-mode-cloud",
          onClick: L[1] || (L[1] = (T) => I("cloud"))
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
              e.toDisplayString(X.$t("在线接口")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(X.$t("填自己的语音识别 API")),
              1
              /* TEXT */
            )
          ])
        ], 10, KN)
      ], 8, qN),
      c.value && !a.value ? (e.openBlock(), e.createElementBlock("p", WN, [
        L[12] || (L[12] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          " " + e.toDisplayString(X.$t("正在检测这台电脑…")),
          1
          /* TEXT */
        )
      ])) : a.value && B.value !== "cloud" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode(
            "article",
            {
              class: e.normalizeClass(["mm-asr__best", { ready: h.value }]),
              "data-test": "mm-asr-best"
            },
            [
              e.createElementVNode("header", null, [
                e.createElementVNode("span", GN, [
                  L[13] || (L[13] = e.createElementVNode(
                    "i",
                    { class: "ri-medal-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(X.$t("为这台电脑推荐")),
                    1
                    /* TEXT */
                  )
                ]),
                h.value ? (e.openBlock(), e.createElementBlock(
                  "span",
                  YN,
                  e.toDisplayString(X.$t("已就绪")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString($.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                null,
                e.toDisplayString($.value.desc),
                1
                /* TEXT */
              ),
              e.createElementVNode("ul", JN, [
                e.createElementVNode("li", null, [
                  L[14] || (L[14] = e.createElementVNode(
                    "i",
                    { class: "ri-hard-drive-2-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(X.$t("约 {n} MB", { n: a.value.recommend.sizeMb })),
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
                    e.toDisplayString(X.$t("1 小时录音约 {n} 分钟", { n: a.value.recommend.estMinPerHour })),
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
                    e.toDisplayString(X.$t("全程在本机")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              a.value.recommend.downgradeReason ? (e.openBlock(), e.createElementBlock("p", QN, [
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
              e.createElementVNode("div", XN, [
                h.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "ss-btn sm",
                  disabled: !!N.value,
                  "data-test": "mm-asr-best-reinstall",
                  onClick: L[3] || (L[3] = (T) => x(a.value.recommend.installIds, !0))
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
                    e.toDisplayString(X.$t("重新下载")),
                    1
                    /* TEXT */
                  )
                ], 8, eV)) : (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn primary",
                      disabled: !!N.value,
                      "data-test": "mm-asr-best-install",
                      onClick: L[2] || (L[2] = (T) => x(a.value.recommend.installIds))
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
                        e.toDisplayString(X.$t("一键下载")),
                        1
                        /* TEXT */
                      )
                    ], 8, ZN),
                    a.value.recommend.installIds.length > 1 ? (e.openBlock(), e.createElementBlock(
                      "small",
                      xN,
                      e.toDisplayString(X.$t("会依次下载 SenseVoice（嘈杂片段的兜底）和 FireRedASR2")),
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
          e.createElementVNode("details", tV, [
            e.createElementVNode(
              "summary",
              null,
              e.toDisplayString(X.$t("全部本机模型与实测对比")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", lV, [
              e.createElementVNode("table", nV, [
                e.createElementVNode("thead", null, [
                  e.createElementVNode("tr", null, [
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(X.$t("模型")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      aV,
                      e.toDisplayString(X.$t("会议室录音")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      oV,
                      e.toDisplayString(X.$t("电话音质")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      sV,
                      e.toDisplayString(X.$t("吴语方言")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      rV,
                      e.toDisplayString(X.$t("1 小时耗时")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      iV,
                      e.toDisplayString(X.$t("体积")),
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
                    e.renderList(E.value, (T) => (e.openBlock(), e.createElementBlock("tr", {
                      key: T.key,
                      "data-test": `mm-asr-row-${T.key}`
                    }, [
                      e.createElementVNode("td", null, [
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(T.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(T.note),
                          1
                          /* TEXT */
                        )
                      ]),
                      e.createElementVNode(
                        "td",
                        dV,
                        e.toDisplayString(T.room),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        mV,
                        e.toDisplayString(T.phone),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        uV,
                        e.toDisplayString(T.wu),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        pV,
                        e.toDisplayString(T.time),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        vV,
                        e.toDisplayString(T.size),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", kV, [
                        T.ready ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createElementVNode(
                              "span",
                              gV,
                              e.toDisplayString(X.$t("已下载")),
                              1
                              /* TEXT */
                            ),
                            T.installId ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "ss-btn sm",
                              disabled: !!N.value,
                              "data-test": `mm-asr-reinstall-${T.key}`,
                              onClick: (Y) => x([T.installId], !0)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(N.value === T.installId ? "ri-loader-4-line spin" : "ri-refresh-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(X.$t("重新下载")),
                                1
                                /* TEXT */
                              )
                            ], 8, yV)) : e.createCommentVNode("v-if", !0)
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : T.installId ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "ss-btn sm",
                          disabled: !!N.value,
                          "data-test": `mm-asr-install-${T.key}`,
                          onClick: (Y) => x([T.installId])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(N.value === T.installId ? "ri-loader-4-line spin" : "ri-download-2-line")
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createTextVNode(
                            e.toDisplayString(X.$t("下载")),
                            1
                            /* TEXT */
                          )
                        ], 8, fV)) : (e.openBlock(), e.createElementBlock(
                          "small",
                          $V,
                          e.toDisplayString(X.$t("在 设置 → 语音 下载")),
                          1
                          /* TEXT */
                        ))
                      ])
                    ], 8, cV))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode(
              "p",
              NV,
              e.toDisplayString(X.$t("表中是字错率（越低越准），用同一批带标准答案的录音在本机实测；耗时按这台电脑的配置估算。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("label", VV, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(X.$t("转写时用")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode(
                "select",
                {
                  "onUpdate:modelValue": L[4] || (L[4] = (T) => u.value = T),
                  "data-test": "mm-asr-pref",
                  onChange: L[5] || (L[5] = (T) => _())
                },
                [
                  e.createElementVNode(
                    "option",
                    EV,
                    e.toDisplayString(X.$t("自动（推荐）：装了 FireRedASR2 用它，否则 SenseVoice")),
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
                [e.vModelSelect, u.value]
              ])
            ])
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : a.value && B.value === "cloud" ? (e.openBlock(), e.createElementBlock("div", bV, [
        e.createElementVNode("label", hV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(X.$t("服务商")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "select",
            {
              "onUpdate:modelValue": L[6] || (L[6] = (T) => p.provider = T),
              "data-test": "mm-asr-cloud-provider",
              onChange: Q
            },
            [
              e.createElementVNode(
                "option",
                _V,
                e.toDisplayString(X.$t("阿里云百炼 · Qwen3-ASR-Flash（方言好）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "option",
                BV,
                e.toDisplayString(X.$t("硅基流动 · SenseVoice / TeleSpeech 方言")),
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
                wV,
                e.toDisplayString(X.$t("其他（OpenAI 兼容接口）")),
                1
                /* TEXT */
              )
            ],
            544
            /* NEED_HYDRATION, NEED_PATCH */
          ), [
            [e.vModelSelect, p.provider]
          ])
        ]),
        e.createElementVNode("label", SV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(X.$t("接口地址")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": L[7] || (L[7] = (T) => p.baseUrl = T),
              type: "url",
              spellcheck: "false",
              placeholder: "https://…/v1",
              "data-test": "mm-asr-cloud-url"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelText, p.baseUrl]
          ])
        ]),
        e.createElementVNode("label", DV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(X.$t("模型")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": L[8] || (L[8] = (T) => p.model = T),
              type: "text",
              spellcheck: "false",
              list: "mm-asr-models",
              "data-test": "mm-asr-cloud-model"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelText, p.model]
          ]),
          e.createElementVNode("datalist", CV, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(M.value, (T) => (e.openBlock(), e.createElementBlock("option", {
                key: T,
                value: T
              }, null, 8, TV))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ]),
        e.createElementVNode("label", IV, [
          e.createElementVNode("span", null, [
            L[23] || (L[23] = e.createTextVNode(
              "API Key ",
              -1
              /* CACHED */
            )),
            a.value.asr.cloud?.hasKey ? (e.openBlock(), e.createElementBlock(
              "em",
              MV,
              e.toDisplayString(X.$t("已保存")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("span", AV, [
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": L[9] || (L[9] = (T) => p.apiKey = T),
              type: g.value ? "text" : "password",
              autocomplete: "new-password",
              spellcheck: "false",
              placeholder: a.value.asr.cloud?.hasKey ? X.$t("已保存，点右边的眼睛查看") : X.$t("粘贴 API Key"),
              "data-test": "mm-asr-cloud-key"
            }, null, 8, zV), [
              [e.vModelDynamic, p.apiKey]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-asr__eye",
              title: g.value ? X.$t("隐藏") : X.$t("查看"),
              "data-test": "mm-asr-cloud-eye",
              onClick: D
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(g.value ? "ri-eye-off-line" : "ri-eye-line")
                },
                null,
                2
                /* CLASS */
              )
            ], 8, jV)
          ]),
          R.value ? (e.openBlock(), e.createElementBlock(
            "a",
            {
              key: 0,
              class: "ss-link mm-asr__keylink",
              href: "#",
              onClick: e.withModifiers(ae, ["prevent"])
            },
            e.toDisplayString(X.$t("去哪拿 API Key")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode("p", LV, [
          L[24] || (L[24] = e.createElementVNode(
            "i",
            { class: "ri-information-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(X.$t("选在线接口后，会议录音会按片段（每段不超过 20 秒）上传到这个服务转写，按服务商的价格计费；认人（声纹）仍在本机。API Key 只加密保存在这台电脑。")),
            1
            /* TEXT */
          )
        ]),
        j.value ? (e.openBlock(), e.createElementBlock(
          "p",
          {
            key: 0,
            class: e.normalizeClass(["ss-note", z.value ? "ok" : "danger"]),
            "data-test": "mm-asr-cloud-test-msg"
          },
          [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(z.value ? "ri-checkbox-circle-line" : "ri-error-warning-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(j.value),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", FV, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: o.value,
            "data-test": "mm-asr-cloud-test",
            onClick: ce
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
              e.toDisplayString(X.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, PV),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !p.model.trim() || !(p.apiKey.trim() || a.value.asr.cloud?.hasKey),
            "data-test": "mm-asr-cloud-save",
            onClick: U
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
              e.toDisplayString(X.$t("保存并使用")),
              1
              /* TEXT */
            )
          ], 8, OV),
          a.value.asr.cloud ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-link",
            disabled: o.value,
            "data-test": "mm-asr-cloud-clear",
            onClick: F
          }, e.toDisplayString(X.$t("清除在线接口")), 9, UV)) : e.createCommentVNode("v-if", !0)
        ])
      ])) : e.createCommentVNode("v-if", !0),
      N.value && y.value !== null ? (e.openBlock(), e.createElementBlock("div", RV, [
        e.createElementVNode(
          "i",
          {
            style: e.normalizeStyle({ width: `${y.value}%` })
          },
          null,
          4
          /* STYLE */
        )
      ])) : e.createCommentVNode("v-if", !0),
      f.value ? (e.openBlock(), e.createElementBlock(
        "p",
        qV,
        e.toDisplayString(f.value),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0),
      r.value ? (e.openBlock(), e.createElementBlock("p", HV, [
        L[25] || (L[25] = e.createElementVNode(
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
      ])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), jl = /* @__PURE__ */ pe(KV, [["__scopeId", "data-v-5f4daf08"]]), WV = {
  class: "mm-sa",
  "data-test": "mm-ai"
}, GV = { class: "mm-sp__head" }, YV = {
  key: 0,
  class: "ss-note danger"
}, JV = { class: "mm-sa__block" }, QV = { class: "ss-muted" }, XV = { class: "ss-field" }, ZV = ["placeholder"], xV = { class: "ss-muted" }, eE = {
  key: 0,
  class: "mm-sa__hw",
  "data-test": "mm-ai-hotword"
}, tE = {
  class: "ss-chip ok",
  "data-test": "mm-ai-hotword-ready"
}, lE = { class: "ss-muted" }, nE = { class: "ss-chip warn" }, aE = { class: "ss-muted" }, oE = ["disabled"], sE = {
  key: 2,
  class: "mm-sa__hwbar"
}, rE = {
  key: 3,
  class: "ss-muted mono",
  "data-test": "mm-ai-hotword-log"
}, iE = {
  key: 4,
  class: "ss-note danger"
}, cE = { class: "mm-sa__block" }, dE = { class: "mm-sa__range" }, mE = { class: "ss-muted" }, uE = { class: "mm-sa__block" }, pE = { class: "ss-field" }, vE = ["placeholder"], kE = { class: "ss-field" }, gE = ["placeholder"], yE = { class: "ss-field" }, fE = ["placeholder"], $E = { class: "ss-actions" }, NE = ["disabled"], VE = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsAi",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(l, { emit: s }) {
    const n = l, i = s, m = $e.useNotificationStore(), a = e.ref(!1), c = e.ref(""), o = e.reactive({ voiceprintThreshold: 0.55, glossary: "", planPrompt: "", summaryPrompt: "", organizePrompt: "" });
    function d(g) {
      const j = g.ai ?? { voiceprintThreshold: 0.55 };
      return {
        voiceprintThreshold: Number.isFinite(j.voiceprintThreshold) ? j.voiceprintThreshold : 0.55,
        glossary: j.glossary ?? "",
        planPrompt: j.planPrompt ?? "",
        summaryPrompt: j.summaryPrompt ?? "",
        organizePrompt: j.organizePrompt ?? ""
      };
    }
    const r = e.reactive({ loaded: !1, ready: !1, id: "asr-meeting-seaco-hotword", sizeMb: 337, installing: !1, pct: null, line: "", error: "" });
    function N(g) {
      if (!g) return !1;
      const j = g.activeId === r.id || (g.queue || []).includes(r.id), z = r.installing;
      return r.installing = j, j ? (r.line = g.line || t.t("正在下载…"), r.pct = typeof g.percent == "number" ? g.percent : null, r.error = "") : z && (r.pct = null, g.error ? (r.error = be(g.error, t.t("下载失败")), r.line = "") : r.line = g.line || t.t("下载完成")), z && !j;
    }
    async function f() {
      try {
        const g = await ne("setup.status");
        r.ready = !!g?.models?.hotword, g?.recommend?.hotwordInstallId && (r.id = g.recommend.hotwordInstallId), g?.recommend?.hotwordSizeMb && (r.sizeMb = g.recommend.hotwordSizeMb), N(g?.modelDownload), r.loaded = !0;
      } catch {
        r.loaded = !1;
      }
    }
    async function y() {
      r.error = "", r.installing = !0, r.pct = 0, r.line = t.t("开始下载…");
      try {
        N(await ne("model.download.start", { ids: [r.id] }));
      } catch (g) {
        r.installing = !1, r.error = se.errorMessage(g);
      }
    }
    let b = null;
    e.onMounted(() => {
      f(), b = Re((g) => {
        g.type === "model_download" && N(g.status) && f();
      });
    }), e.onBeforeUnmount(() => {
      try {
        b?.();
      } catch {
      }
    });
    const B = e.computed(() => JSON.stringify(d(n.settings)) !== JSON.stringify({ ...o, voiceprintThreshold: Number(o.voiceprintThreshold) }));
    function u() {
      Object.assign(o, d(n.settings));
    }
    e.watch(() => n.settings, u, { immediate: !0 });
    async function p() {
      a.value = !0, c.value = "";
      try {
        const g = Math.max(0, Math.min(1, Number(o.voiceprintThreshold) || 0.55)), j = {
          voiceprintThreshold: Math.round(g * 100) / 100,
          glossary: o.glossary.trim(),
          // 空串 = 用内置（不用 undefined：JSON 往返会丢字段，主进程深合并时清不掉旧提示词）
          planPrompt: o.planPrompt.trim(),
          summaryPrompt: o.summaryPrompt.trim(),
          organizePrompt: o.organizePrompt.trim()
        }, z = await ne("settings.save", { patch: { ai: j } });
        m.success(t.t("AI 能力配置已保存")), i("saved", z);
      } catch (g) {
        c.value = se.errorMessage(g);
      } finally {
        a.value = !1;
      }
    }
    return (g, j) => (e.openBlock(), e.createElementBlock("div", WV, [
      e.createElementVNode("header", GV, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(g.$t("AI 能力配置")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(g.$t("转写、声纹识别、执行方案和总结报告用到的 AI。文字类 AI 用你在应用里选的模型；模型不可用时都有确定性兜底，流程不会断。报告里的数字由系统计算，模型只写叙述。")),
            1
            /* TEXT */
          )
        ])
      ]),
      c.value ? (e.openBlock(), e.createElementBlock("p", YV, [
        j[5] || (j[5] = e.createElementVNode(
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
      e.createElementVNode("section", JV, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(g.$t("转写")),
          1
          /* TEXT */
        ),
        e.createVNode(jl),
        e.createElementVNode(
          "p",
          QV,
          e.toDisplayString(g.$t("录音和录屏都按停顿切片后逐段转写；文字记录（txt / docx / srt / vtt 等）跳过转写。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", XV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(g.$t("转写术语表（热词）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": j[0] || (j[0] = (z) => o.glossary = z),
            rows: "4",
            "data-test": "mm-ai-glossary",
            placeholder: g.$t("一行一个，例如：漏扫率、错分率、签收率、D仓、中班")
          }, null, 8, ZV), [
            [e.vModelText, o.glossary]
          ])
        ]),
        e.createElementVNode(
          "p",
          xV,
          e.toDisplayString(g.$t("公司自己的指标名、仓号、班次、产品名、客户名等。语音识别常把这类词听成读音相近的别的词（「漏扫率」听成「漏水率」）：下好热词增强模型后，转写时就按这张表识别；连上大模型时，校对还会再按它改一遍。")),
          1
          /* TEXT */
        ),
        r.loaded ? (e.openBlock(), e.createElementBlock("div", eE, [
          r.ready ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createElementVNode("span", tE, [
                j[6] || (j[6] = e.createElementVNode(
                  "i",
                  { class: "ri-check-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(g.$t("热词增强模型已就绪")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "small",
                lE,
                e.toDisplayString(g.$t("转写时按术语表识别行业词，不用等大模型校对；术语表为空时不起作用。")),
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
              e.createElementVNode(
                "span",
                nE,
                e.toDisplayString(g.$t("热词增强模型未下载")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                aE,
                e.toDisplayString(g.$t("下载后（约 {n} MB），本机转写时就按术语表识别行业词，比只靠大模型校对准；录音不出这台电脑。", { n: r.sizeMb })),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn sm",
                disabled: r.installing,
                "data-test": "mm-ai-hotword-install",
                onClick: y
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(r.installing ? "ri-loader-4-line spin" : "ri-download-2-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(r.installing ? g.$t("正在下载…") : g.$t("下载")),
                  1
                  /* TEXT */
                )
              ], 8, oE)
            ],
            64
            /* STABLE_FRAGMENT */
          )),
          r.installing && r.pct !== null ? (e.openBlock(), e.createElementBlock("div", sE, [
            e.createElementVNode(
              "i",
              {
                style: e.normalizeStyle({ width: `${r.pct}%` })
              },
              null,
              4
              /* STYLE */
            )
          ])) : e.createCommentVNode("v-if", !0),
          r.line ? (e.openBlock(), e.createElementBlock(
            "small",
            rE,
            e.toDisplayString(r.line),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          r.error ? (e.openBlock(), e.createElementBlock("p", iE, [
            j[7] || (j[7] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(e.unref(be)(r.error, g.$t("下载失败"))),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ])) : e.createCommentVNode("v-if", !0)
      ]),
      e.createElementVNode("section", cE, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(g.$t("声纹识别")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", dE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(g.$t("相似度下限")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": j[1] || (j[1] = (z) => o.voiceprintThreshold = z),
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
              o.voiceprintThreshold,
              void 0,
              { number: !0 }
            ]
          ]),
          e.createElementVNode(
            "b",
            null,
            e.toDisplayString(Number(o.voiceprintThreshold).toFixed(2)),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode(
          "p",
          mE,
          e.toDisplayString(g.$t("只和本场参会人的声纹比对；低于下限的发言人留给主持人试听后指认。调高更严（指认更多），调低更松（可能认错）。默认 0.55。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", uE, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(g.$t("提示词")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(g.$t("留空 = 用内置提示词")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", pE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(g.$t("纪要整理（按议题 / 时间线整理、识别决议、3 行摘要）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": j[2] || (j[2] = (z) => o.organizePrompt = z),
            rows: "4",
            placeholder: g.$t("留空使用内置")
          }, null, 8, vE), [
            [e.vModelText, o.organizePrompt]
          ])
        ]),
        e.createElementVNode("label", kE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(g.$t("执行方案（从决议拆任务：每项一个责任部门、执行事项、交付标准、建议完成时间）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": j[3] || (j[3] = (z) => o.planPrompt = z),
            rows: "4",
            placeholder: g.$t("留空使用内置")
          }, null, 8, gE), [
            [e.vModelText, o.planPrompt]
          ])
        ]),
        e.createElementVNode("label", yE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(g.$t("项目总结（概况、关键决策、任务完成情况、变更与裁决记录）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": j[4] || (j[4] = (z) => o.summaryPrompt = z),
            rows: "4",
            placeholder: g.$t("留空使用内置")
          }, null, 8, fE), [
            [e.vModelText, o.summaryPrompt]
          ])
        ])
      ]),
      e.createElementVNode("div", $E, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: a.value || !B.value,
          "data-test": "mm-ai-save",
          onClick: p
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(a.value ? "ri-loader-4-line spin" : "ri-save-line")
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
        ], 8, NE),
        B.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: u
          },
          e.toDisplayString(g.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), EE = /* @__PURE__ */ pe(VE, [["__scopeId", "data-v-49f1bad8"]]), bE = {
  class: "mm-pf",
  "data-test": "mm-push-failed"
}, hE = { class: "mm-pf__head" }, _E = ["disabled", "title"], BE = { class: "ss-muted" }, wE = {
  key: 1,
  class: "ss-note danger"
}, SE = {
  key: 2,
  class: "mm-pf__empty"
}, DE = {
  key: 3,
  class: "ss-table-wrap"
}, CE = { class: "ss-table" }, TE = { class: "num" }, IE = ["data-test"], ME = { class: "nowrap" }, AE = { class: "nowrap" }, zE = { class: "mm-pf__err" }, jE = { class: "num" }, LE = ["disabled", "data-test", "onClick"], FE = {
  key: 4,
  class: "ss-muted"
}, PE = /* @__PURE__ */ e.defineComponent({
  __name: "PushFailedList",
  setup(l) {
    const s = e.ref([]), n = e.ref(0), i = e.ref(!1), m = e.ref(""), a = e.ref(""), c = e.ref(null), o = e.computed(() => !!ke.value?.pushChannel || !!ke.value?.wecomConnected);
    async function d() {
      try {
        const f = await ne("notice.push.failed");
        s.value = f?.items ?? [], n.value = f?.total ?? 0, a.value = "";
      } catch (f) {
        a.value = se.errorMessage(f);
      } finally {
        i.value = !0;
      }
    }
    async function r(f) {
      m.value = f || "all", a.value = "", c.value = null;
      try {
        c.value = await ne("notice.push.retry", f ? { ids: [f] } : { all: !0 }), await Promise.all([d(), _e().catch(() => null)]);
      } catch (y) {
        a.value = se.errorMessage(y);
      } finally {
        m.value = "";
      }
    }
    let N = null;
    return e.onMounted(() => {
      d(), N = Re((f) => {
        f.type === "changed" && f.scope === "notice" && !m.value && d();
      });
    }), e.onBeforeUnmount(() => N?.()), (f, y) => (e.openBlock(), e.createElementBlock("section", bE, [
      e.createElementVNode("div", hE, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(f.$t("推送失败记录")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(f.$t("{n} 条", { n: n.value })),
            1
            /* TEXT */
          )
        ]),
        y[1] || (y[1] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        n.value ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: "ss-btn sm primary",
          disabled: !!m.value || !o.value,
          title: o.value ? "" : f.$t("先配置并连接企业微信"),
          "data-test": "mm-push-retry-all",
          onClick: y[0] || (y[0] = (b) => r())
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(m.value === "all" ? "ri-loader-4-line spin" : "ri-send-plane-line")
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
        ], 8, _E)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createElementVNode(
        "p",
        BE,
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
      a.value ? (e.openBlock(), e.createElementBlock("p", wE, [
        y[2] || (y[2] = e.createElementVNode(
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
      !s.value.length && i.value ? (e.openBlock(), e.createElementBlock(
        "p",
        SE,
        e.toDisplayString(f.$t("没有发送失败的通知")),
        1
        /* TEXT */
      )) : s.value.length ? (e.openBlock(), e.createElementBlock("div", DE, [
        e.createElementVNode("table", CE, [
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
                TE,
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
              e.renderList(s.value, (b) => (e.openBlock(), e.createElementBlock("tr", {
                key: b.id,
                "data-test": `mm-push-row-${b.id}`
              }, [
                e.createElementVNode(
                  "td",
                  ME,
                  e.toDisplayString(e.unref(Oe)(b.at)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  AE,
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
                  zE,
                  e.toDisplayString(e.unref(be)(b.error, f.$t("发送失败"))),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", jE, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !!m.value || !o.value,
                    "data-test": `mm-push-retry-${b.id}`,
                    onClick: (B) => r(b.id)
                  }, e.toDisplayString(m.value === b.id ? f.$t("发送中…") : f.$t("重发")), 9, LE)
                ])
              ], 8, IE))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ])) : e.createCommentVNode("v-if", !0),
      n.value > s.value.length ? (e.openBlock(), e.createElementBlock(
        "small",
        FE,
        e.toDisplayString(f.$t("只列出最近 {n} 条", { n: s.value.length })),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), OE = /* @__PURE__ */ pe(PE, [["__scopeId", "data-v-39a58994"]]), UE = {
  class: "mm-sw",
  "data-test": "mm-wecom"
}, RE = { class: "mm-sp__head" }, qE = {
  key: 0,
  class: "ss-note danger"
}, HE = { class: "mm-sw__form" }, KE = { class: "ss-grid" }, WE = { class: "ss-field" }, GE = { class: "ss-field" }, YE = { class: "ss-field" }, JE = {
  key: 0,
  class: "mm-sw__set"
}, QE = { class: "mm-sw__secret" }, XE = ["type", "placeholder"], ZE = ["title", "disabled"], xE = { class: "ss-field" }, eb = ["placeholder"], tb = { class: "ss-muted" }, lb = { class: "ss-actions" }, nb = ["disabled"], ab = ["disabled"], ob = {
  class: "mm-sw__form",
  "data-test": "mm-webhook"
}, sb = { class: "mm-sw__h" }, rb = { class: "mm-sw__steps" }, ib = { class: "ss-field" }, cb = {
  key: 0,
  class: "mm-sw__set",
  "data-test": "mm-webhook-set"
}, db = ["placeholder"], mb = { class: "ss-muted" }, ub = { class: "ss-actions" }, pb = ["disabled"], vb = ["disabled"], kb = ["disabled"], gb = { class: "mm-sw__events" }, yb = { class: "ss-table-wrap" }, fb = { class: "ss-table" }, $b = { class: "num" }, Nb = { class: "wrap" }, Vb = { class: "wrap" }, Eb = { class: "ss-muted" }, bb = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsWecom",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(l, { emit: s }) {
    const n = l, i = s, m = t.t("标题 + 摘要 + 按钮"), a = [
      { event: t.t("发言待确认 / 未确认催办"), to: t.t("发言人"), card: m },
      { event: t.t("纪要待终审"), to: t.t("主持人"), card: m },
      { event: t.t("正式纪要已生成"), to: t.t("参会人"), card: t.t("会议主题 + 3 行摘要") },
      { event: t.t("执行方案待确认"), to: t.t("任务负责人"), card: t.t("任务名 + 截止") },
      { event: t.t("新任务待接收"), to: t.t("部门负责人"), card: t.t("任务名 + 截止") },
      { event: t.t("进度更新 / 到期 / 逾期提醒"), to: t.t("部门负责人（逾期同时通知任务负责人）"), card: m },
      { event: t.t("任务进度有更新 / 任务已完成"), to: t.t("任务负责人（可多位，每位都发）"), card: t.t("任务名 + 进度 / 说明") },
      { event: t.t("异议待复核"), to: t.t("任务负责人"), card: m },
      { event: t.t("调整后方案待确认"), to: t.t("部门负责人"), card: t.t("任务名 + 截止") },
      { event: t.t("待裁决"), to: t.t("项目负责人"), card: m },
      { event: t.t("裁决结果"), to: t.t("任务负责人、部门负责人"), card: m },
      { event: t.t("进度汇总报告"), to: t.t("任务负责人、项目负责人"), card: t.t("完成率 + 逾期数") },
      { event: t.t("总结报告待审核"), to: t.t("项目负责人"), card: m },
      { event: t.t("项目已归档"), to: t.t("项目成员"), card: t.t("项目已归档") }
    ], c = Me.useDialog(), o = $e.useNotificationStore(), d = e.ref(!1), r = e.ref(""), N = e.ref(""), f = e.ref(null), y = e.reactive({ corpId: "", agentId: "", secret: "", cardBaseUrl: "" }), b = e.computed(() => !!ke.value?.wecomConnected), B = e.computed(() => ke.value?.pushChannel ?? (b.value ? "app" : null)), u = e.ref(""), p = e.ref(!1);
    async function g() {
      if (!p.value && !y.secret && n.settings.wecom.hasSecret)
        try {
          const E = await ne("wecom.secret.reveal");
          y.secret = E?.secret || "";
        } catch (E) {
          N.value = se.errorMessage(E);
          return;
        }
      p.value = !p.value;
    }
    const j = e.ref(null), z = e.computed(() => !y.corpId.trim() && !y.agentId.trim()), w = e.computed(() => z.value ? !!(n.settings.wecom.corpId || n.settings.wecom.agentId || n.settings.wecom.hasSecret) : !!y.corpId.trim() && !!y.agentId.trim() && (n.settings.wecom.hasSecret || !!y.secret));
    e.watch(() => n.settings.wecom, (E) => {
      Object.assign(y, { corpId: E?.corpId ?? "", agentId: E?.agentId ?? "", secret: y.secret, cardBaseUrl: E?.cardBaseUrl ?? "" });
    }, { immediate: !0 });
    async function C() {
      if (!(z.value && !await c.confirm({
        title: t.t("断开企微"),
        message: t.t("清空企微配置后，通讯录不再从企微同步，通知只进系统内消息中心。确定吗？"),
        danger: !0
      }))) {
        d.value = !0, r.value = "save", N.value = "", f.value = null;
        try {
          const E = { corpId: y.corpId.trim(), agentId: y.agentId.trim(), cardBaseUrl: y.cardBaseUrl.trim() };
          y.secret && (E.secret = y.secret), await ne("wecom.save", E), z.value && (y.secret = "", p.value = !1), o.success(z.value ? t.t("已断开企微") : t.t("企微配置已保存")), i("saved"), await _e().catch(() => null);
        } catch (E) {
          N.value = se.errorMessage(E);
        } finally {
          d.value = !1, r.value = "";
        }
      }
    }
    async function M(E, A) {
      d.value = !0, r.value = E, N.value = "", j.value = null;
      try {
        await A();
      } catch (K) {
        j.value = { ok: !1, error: se.errorMessage(K) };
      } finally {
        d.value = !1, r.value = "";
      }
    }
    function R() {
      return M("hook", async () => {
        await ne("wecom.webhook.save", { url: u.value.trim() }), u.value = "", o.success(t.t("群机器人已保存")), i("saved"), await _e().catch(() => null);
      });
    }
    function h() {
      return M("hookTest", async () => {
        const E = await ne("wecom.webhook.test");
        j.value = { ok: !!E?.ok, error: E?.error };
      });
    }
    async function $() {
      await c.confirm({ title: t.t("移除群机器人"), message: t.t("移除后通知不再发到企微群（自建应用照常）。确定吗？"), danger: !0 }) && await M("hook", async () => {
        await ne("wecom.webhook.save", { url: "" }), o.success(t.t("已移除群机器人")), i("saved"), await _e().catch(() => null);
      });
    }
    async function V() {
      d.value = !0, r.value = "test", N.value = "", f.value = null;
      try {
        const E = await ne("wecom.test");
        f.value = { ok: !!E?.ok, error: E?.error }, await _e().catch(() => null);
      } catch (E) {
        f.value = { ok: !1, error: se.errorMessage(E) };
      } finally {
        d.value = !1, r.value = "";
      }
    }
    return (E, A) => (e.openBlock(), e.createElementBlock("div", UE, [
      e.createElementVNode("header", RE, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(E.$t("消息推送")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(E.$t("配置企业微信自建应用后，通讯录真实同步、14 类通知以卡片推到企微；没配置时用演示组织，通知只进系统内消息中心。卡片只放标题、摘要和按钮，长文在系统内看。")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(E.$t("配不了自建应用（要 CorpID、Secret 和企业可信 IP）时，可以只配一个「企微群机器人」：通知发到一个企微群里并点名提醒相关的人，见下方。")),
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
          e.toDisplayString(B.value === "app" ? E.$t("企微已连接") : B.value === "webhook" ? E.$t("群机器人已连接") : E.$t("未连接企微")),
          3
          /* TEXT, CLASS */
        )
      ]),
      N.value ? (e.openBlock(), e.createElementBlock("p", qE, [
        A[8] || (A[8] = e.createElementVNode(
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
            e.toDisplayString(f.value.ok ? E.$t("连接正常") : e.unref(be)(f.value.error, E.$t("连接失败"))),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", HE, [
        e.createElementVNode("div", KE, [
          e.createElementVNode("label", WE, [
            A[9] || (A[9] = e.createElementVNode(
              "span",
              null,
              "CorpID",
              -1
              /* CACHED */
            )),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": A[0] || (A[0] = (K) => y.corpId = K),
                type: "text",
                autocomplete: "off",
                spellcheck: "false",
                "data-test": "mm-wecom-corp"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, y.corpId]
            ])
          ]),
          e.createElementVNode("label", GE, [
            A[10] || (A[10] = e.createElementVNode(
              "span",
              null,
              "AgentID",
              -1
              /* CACHED */
            )),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": A[1] || (A[1] = (K) => y.agentId = K),
                type: "text",
                autocomplete: "off",
                spellcheck: "false",
                "data-test": "mm-wecom-agent"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, y.agentId]
            ])
          ]),
          e.createElementVNode("label", YE, [
            e.createElementVNode("span", null, [
              A[11] || (A[11] = e.createTextVNode(
                "Secret ",
                -1
                /* CACHED */
              )),
              l.settings.wecom.hasSecret ? (e.openBlock(), e.createElementBlock(
                "em",
                JE,
                e.toDisplayString(E.$t("已配置")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("span", QE, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": A[2] || (A[2] = (K) => y.secret = K),
                type: p.value ? "text" : "password",
                autocomplete: "new-password",
                spellcheck: "false",
                placeholder: l.settings.wecom.hasSecret ? E.$t("已保存，点右边的眼睛查看") : E.$t("应用的 Secret"),
                "data-test": "mm-wecom-secret"
              }, null, 8, XE), [
                [e.vModelDynamic, y.secret]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-sw__eye",
                title: p.value ? E.$t("隐藏") : E.$t("查看"),
                disabled: d.value,
                "data-test": "mm-wecom-secret-eye",
                onClick: g
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(p.value ? "ri-eye-off-line" : "ri-eye-line")
                  },
                  null,
                  2
                  /* CLASS */
                )
              ], 8, ZE)
            ])
          ])
        ]),
        e.createElementVNode("label", xE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(E.$t("卡片跳转地址前缀")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": A[3] || (A[3] = (K) => y.cardBaseUrl = K),
            type: "url",
            placeholder: E.$t("留空 = 用手机页服务的局域网地址，如 http://192.168.1.10:8260"),
            spellcheck: "false",
            "data-test": "mm-wecom-base"
          }, null, 8, eb), [
            [e.vModelText, y.cardBaseUrl]
          ])
        ]),
        e.createElementVNode(
          "p",
          tb,
          e.toDisplayString(E.$t("Secret 只保存在本机（系统加密存储），不会显示出来。卡片按钮会跳到「前缀 + 每人专属链接」，员工手机要能访问这个地址（同一局域网或可信域名）。CorpID 和 AgentID 都清空后保存 = 断开企微。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("div", lb, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: d.value || !w.value,
            "data-test": "mm-wecom-save",
            onClick: C
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(d.value && r.value === "save" ? "ri-loader-4-line spin" : "ri-save-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(E.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, nb),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: d.value || !l.settings.wecom.hasSecret && !b.value,
            "data-test": "mm-wecom-test",
            onClick: V
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(d.value && r.value === "test" ? "ri-loader-4-line spin" : "ri-plug-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(E.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, ab),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-profile",
            onClick: A[4] || (A[4] = (K) => e.unref(Ae)(e.unref(Ue).profile))
          }, [
            e.createTextVNode(
              e.toDisplayString(E.$t("打开企微·我的企业")) + " ",
              1
              /* TEXT */
            ),
            A[12] || (A[12] = e.createElementVNode(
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
            onClick: A[5] || (A[5] = (K) => e.unref(Ae)(e.unref(Ue).apps))
          }, [
            e.createTextVNode(
              e.toDisplayString(E.$t("打开企微·应用管理")) + " ",
              1
              /* TEXT */
            ),
            A[13] || (A[13] = e.createElementVNode(
              "i",
              { class: "ri-external-link-line" },
              null,
              -1
              /* CACHED */
            ))
          ])
        ])
      ]),
      e.createElementVNode("section", ob, [
        e.createElementVNode("h4", sb, [
          e.createTextVNode(
            e.toDisplayString(E.$t("企微群机器人")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(E.$t("没有自建应用时用：通知发到一个企微群里，并点名提醒要处理的人")),
            1
            /* TEXT */
          ),
          A[15] || (A[15] = e.createTextVNode()),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-webhook-doc",
            onClick: A[6] || (A[6] = (K) => e.unref(Ae)(e.unref(Ue).webhookDoc))
          }, [
            e.createTextVNode(
              e.toDisplayString(E.$t("查看企微官方说明")) + " ",
              1
              /* TEXT */
            ),
            A[14] || (A[14] = e.createElementVNode(
              "i",
              { class: "ri-external-link-line" },
              null,
              -1
              /* CACHED */
            ))
          ])
        ]),
        e.createElementVNode("ol", rb, [
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(E.$t("在企业微信里打开要接收通知的内部群，点右上角「…」")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(E.$t("选「消息推送」（旧版叫「群机器人」）→「添加」→ 新建一个，名字可以叫「会议助手」")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(E.$t("复制生成的 Webhook 地址，粘贴到下面保存，再点「测试发送」看群里有没有收到")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", ib, [
          e.createElementVNode("span", null, [
            e.createTextVNode(
              e.toDisplayString(E.$t("Webhook 地址")) + " ",
              1
              /* TEXT */
            ),
            l.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock(
              "em",
              cb,
              e.toDisplayString(E.$t("已配置")) + " " + e.toDisplayString(l.settings.wecom.webhookMasked),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": A[7] || (A[7] = (K) => u.value = K),
            type: "password",
            autocomplete: "off",
            spellcheck: "false",
            placeholder: l.settings.wecom.hasWebhook ? E.$t("已配置，要换地址再粘贴") : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
            "data-test": "mm-webhook-url"
          }, null, 8, db), [
            [e.vModelText, u.value]
          ])
        ]),
        e.createElementVNode(
          "p",
          mb,
          e.toDisplayString(E.$t("地址里的 key 等于发消息的凭据，只保存在本机（系统加密存储），不会显示出来。配了自建应用时通知发给个人，群机器人不再发。群消息里的按钮不带个人令牌：手机上打开过自己专属链接的人点了能直接进入。每个机器人每分钟最多发 20 条，同一事件的几个人合成一条。")),
          1
          /* TEXT */
        ),
        j.value ? (e.openBlock(), e.createElementBlock(
          "p",
          {
            key: 0,
            class: e.normalizeClass(["ss-note", j.value.ok ? "ok" : "danger"]),
            "data-test": "mm-webhook-result"
          },
          [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(j.value.ok ? "ri-checkbox-circle-line" : "ri-error-warning-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(j.value.ok ? E.$t("已发到群里，请到企微群里看一眼") : e.unref(be)(j.value.error, E.$t("发送失败"))),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", ub, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: d.value || !u.value.trim(),
            "data-test": "mm-webhook-save",
            onClick: R
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(d.value && r.value === "hook" ? "ri-loader-4-line spin" : "ri-save-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(E.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, pb),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: d.value || !l.settings.wecom.hasWebhook,
            "data-test": "mm-webhook-test",
            onClick: h
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(d.value && r.value === "hookTest" ? "ri-loader-4-line spin" : "ri-send-plane-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(E.$t("测试发送")),
              1
              /* TEXT */
            )
          ], 8, vb),
          l.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-btn",
            disabled: d.value,
            "data-test": "mm-webhook-remove",
            onClick: $
          }, [
            A[16] || (A[16] = e.createElementVNode(
              "i",
              { class: "ri-delete-bin-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(E.$t("移除")),
              1
              /* TEXT */
            )
          ], 8, kb)) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      e.createVNode(OE),
      e.createElementVNode("section", gb, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(E.$t("14 类通知")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(E.$t("只发提醒，不改任何状态")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", yb, [
          e.createElementVNode("table", fb, [
            e.createElementVNode("thead", null, [
              e.createElementVNode("tr", null, [
                A[17] || (A[17] = e.createElementVNode(
                  "th",
                  null,
                  "#",
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(E.$t("事件")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(E.$t("接收人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(E.$t("卡片内容")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode("tbody", null, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(a, (K, J) => e.createElementVNode("tr", { key: J }, [
                  e.createElementVNode(
                    "td",
                    $b,
                    e.toDisplayString(J + 1),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(K.event),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    Nb,
                    e.toDisplayString(K.to),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    Vb,
                    e.toDisplayString(K.card),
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
          Eb,
          e.toDisplayString(E.$t("提醒周期（发言确认超时、到期提前、进度跟踪、周报）在「参数设置」里改。")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), hb = /* @__PURE__ */ pe(bb, [["__scopeId", "data-v-b3023ea9"]]), _b = {
  adminIds: [],
  projectCreatorIds: [],
  confirmTimeoutHours: 24,
  dueRemindDays: 1,
  trackCycleDays: 7,
  reportCycleDays: 7,
  wecom: { corpId: "", agentId: "", hasSecret: !1 },
  // 声纹认人门槛：2026-11-16 用真实 67 分钟会议录音实测，同一会议室不同人之间余弦最高 0.53、本人 0.67~0.77，取 0.55
  ai: { asr: "local", voiceprintThreshold: 0.55 }
}, Bb = {
  class: "mm-spa",
  "data-test": "mm-params"
}, wb = { class: "mm-sp__head" }, Sb = {
  key: 0,
  class: "ss-note danger"
}, Db = { class: "mm-spa__list" }, Cb = { class: "mm-spa__num" }, Tb = ["onUpdate:modelValue", "min", "max", "aria-label", "data-test"], Ib = {
  key: 1,
  class: "ss-note warn"
}, Mb = { class: "ss-actions" }, Ab = ["disabled"], zb = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsParams",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(l, { emit: s }) {
    const n = [
      { key: "confirmTimeoutHours", title: t.t("发言确认超时"), hint: t.t("发言人超过这么久没确认，就催办一次（不改状态）"), unit: t.t("小时"), min: 1, max: 720 },
      { key: "dueRemindDays", title: t.t("到期提前提醒"), hint: t.t("任务截止前几天提醒部门负责人"), unit: t.t("天"), min: 0, max: 30 },
      { key: "trackCycleDays", title: t.t("进度跟踪周期"), hint: t.t("多久提醒部门负责人更新一次进度"), unit: t.t("天"), min: 1, max: 90 },
      { key: "reportCycleDays", title: t.t("周报周期"), hint: t.t("多久给任务负责人和项目负责人发一份进度汇总报告"), unit: t.t("天"), min: 1, max: 90 }
    ], i = l, m = s, a = $e.useNotificationStore(), c = e.ref(!1), o = e.ref(""), d = e.reactive({ confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7 }), r = e.computed(() => n.some((B) => Number(d[B.key]) !== i.settings[B.key])), N = e.computed(() => {
      for (const B of n) {
        const u = Number(d[B.key]);
        if (!Number.isInteger(u) || u < B.min || u > B.max) return t.t("「{t}」要填 {a}～{b} 之间的整数", { t: B.title, a: B.min, b: B.max });
      }
      return "";
    });
    function f() {
      for (const B of n) d[B.key] = i.settings[B.key];
    }
    function y() {
      for (const B of n) d[B.key] = _b[B.key];
    }
    e.watch(() => i.settings, f, { immediate: !0 });
    async function b() {
      c.value = !0, o.value = "";
      try {
        const B = Object.fromEntries(n.map((p) => [p.key, Number(d[p.key])])), u = await ne("settings.save", { patch: B });
        a.success(t.t("参数已保存")), m("saved", u);
      } catch (B) {
        o.value = se.errorMessage(B);
      } finally {
        c.value = !1;
      }
    }
    return (B, u) => (e.openBlock(), e.createElementBlock("div", Bb, [
      e.createElementVNode("header", wb, [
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
      o.value ? (e.openBlock(), e.createElementBlock("p", Sb, [
        u[0] || (u[0] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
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
      e.createElementVNode("ul", Db, [
        (e.openBlock(), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(n, (p) => e.createElementVNode("li", {
            key: p.key
          }, [
            e.createElementVNode("div", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(p.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(p.hint),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("label", Cb, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": (g) => d[p.key] = g,
                type: "number",
                min: p.min,
                max: p.max,
                step: "1",
                "aria-label": p.title,
                "data-test": `mm-param-${p.key}`
              }, null, 8, Tb), [
                [
                  e.vModelText,
                  d[p.key],
                  void 0,
                  { number: !0 }
                ]
              ]),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(p.unit),
                1
                /* TEXT */
              )
            ])
          ])),
          64
          /* STABLE_FRAGMENT */
        ))
      ]),
      N.value ? (e.openBlock(), e.createElementBlock("p", Ib, [
        u[1] || (u[1] = e.createElementVNode(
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
      e.createElementVNode("div", Mb, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: c.value || !r.value || !!N.value,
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
        ], 8, Ab),
        r.value ? (e.openBlock(), e.createElementBlock(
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
            onClick: y
          },
          e.toDisplayString(B.$t("恢复默认")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), jb = /* @__PURE__ */ pe(zb, [["__scopeId", "data-v-ae3507ae"]]), Ll = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:qrcode"];
if (!Ll) throw new Error("宿主模块未就绪：npm:qrcode");
const Fl = Ll.default, Lb = {
  class: "mm-sm",
  "data-test": "mm-mobile-settings"
}, Fb = { class: "mm-sp__head" }, Pb = {
  key: 0,
  class: "ss-note danger"
}, Ob = { class: "mm-sm__svc" }, Ub = { class: "mm-sm__addr" }, Rb = {
  key: 0,
  class: "mono"
}, qb = {
  key: 1,
  class: "muted"
}, Hb = { class: "ss-muted" }, Kb = { class: "mm-sm__tools" }, Wb = { class: "mm-sm__qr" }, Gb = { class: "mm-search" }, Yb = ["placeholder", "aria-label"], Jb = { class: "ss-table-wrap" }, Qb = { class: "ss-table" }, Xb = { class: "num" }, Zb = { key: 0 }, xb = {
  colspan: "4",
  class: "mm-sm__empty"
}, eh = { class: "mm-sm__link" }, th = { class: "mono" }, lh = ["src", "alt"], nh = {
  key: 1,
  class: "ss-muted"
}, ah = { class: "num" }, oh = ["disabled", "title", "data-test", "onClick"], sh = ["disabled", "data-test", "onClick"], rh = { class: "mm-sm__foot" }, ih = ["aria-label"], ch = ["disabled", "aria-label"], dh = ["onClick"], mh = ["disabled", "aria-label"], uh = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsMobile",
  props: {
    people: {},
    depts: {}
  },
  setup(l) {
    const s = l, n = Me.useDialog(), i = $e.useNotificationStore(), m = e.ref({ running: !!ke.value?.mobile.running, url: ke.value?.mobile.url }), a = e.ref(""), c = e.ref(""), o = e.ref(""), d = e.ref(1), r = e.ref(!1), N = e.reactive({}), f = e.reactive({}), y = (w) => s.depts.find((C) => C.id === w)?.name || "", b = e.computed(() => s.people.filter((w) => !w.left && Wt(w, y(w.deptId), o.value))), B = e.computed(() => Dl(b.value, d.value, 10));
    e.watch(o, () => {
      d.value = 1;
    });
    async function u() {
      try {
        const w = await ne("mobile.status");
        w && (m.value = { running: !!w.running, url: w.url });
      } catch (w) {
        c.value = se.errorMessage(w);
      }
    }
    async function p(w) {
      !N[w] || f[w] || (f[w] = await Fl.toDataURL(N[w], { margin: 1, width: 240 }).catch(() => ""));
    }
    async function g(w) {
      a.value = w.id, c.value = "";
      try {
        if (!N[w.id]) {
          const C = Dt(await ne("mobile.link", { personId: w.id }));
          if (!C) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          N[w.id] = C;
        }
        r.value && await p(w.id), await Ct(N[w.id]) && i.success(t.t("已复制 {name} 的专属链接", { name: w.name }));
      } catch (C) {
        c.value = se.errorMessage(C);
      } finally {
        a.value = "";
      }
    }
    async function j(w) {
      if (await n.confirm({
        title: t.t("重置专属链接"),
        message: t.t("重置后 {name} 的旧链接立即失效（包括已发出的企微卡片按钮），需要把新链接重新发给本人。确定吗？", { name: w.name }),
        danger: !0,
        confirmLabel: t.t("重置")
      })) {
        a.value = w.id, c.value = "";
        try {
          const M = Dt(await ne("mobile.link", { personId: w.id, reset: !0 }));
          if (!M) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          N[w.id] = M, delete f[w.id], r.value && await p(w.id), i.success(t.t("已重置 {name} 的专属链接", { name: w.name }));
        } catch (M) {
          c.value = se.errorMessage(M);
        } finally {
          a.value = "";
        }
      }
    }
    e.watch(r, (w) => {
      w && Object.keys(N).forEach((C) => {
        p(C);
      });
    });
    let z = null;
    return e.onMounted(() => {
      u(), z = Re((w) => {
        w.type === "mobile" && (m.value = { running: w.running, url: w.url }, w.running || (Object.keys(N).forEach((C) => delete N[C]), Object.keys(f).forEach((C) => delete f[C])));
      });
    }), e.onBeforeUnmount(() => z?.()), (w, C) => (e.openBlock(), e.createElementBlock("div", Lb, [
      e.createElementVNode("header", Fb, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(w.$t("手机端")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(w.$t("在本机开一个手机页服务，同一局域网里的手机用浏览器打开。每个人一个带令牌的专属链接（等同企微免登），功能与电脑端一致，另有声纹采集页；企微卡片的按钮也跳到这里。")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode(
          "span",
          {
            class: e.normalizeClass(["ss-chip", m.value.running ? "ok" : ""]),
            "data-test": "mm-mobile-settings-state"
          },
          e.toDisplayString(m.value.running ? w.$t("运行中") : w.$t("未开启")),
          3
          /* TEXT, CLASS */
        )
      ]),
      c.value ? (e.openBlock(), e.createElementBlock("p", Pb, [
        C[5] || (C[5] = e.createElementVNode(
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
      e.createElementVNode("section", Ob, [
        e.createElementVNode("div", Ub, [
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(w.$t("局域网地址")),
            1
            /* TEXT */
          ),
          m.value.running && m.value.url ? (e.openBlock(), e.createElementBlock(
            "b",
            Rb,
            e.toDisplayString(m.value.url),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock(
            "b",
            qb,
            e.toDisplayString(w.$t("服务未开启")),
            1
            /* TEXT */
          ))
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn",
          "data-test": "mm-mobile-goto-home",
          onClick: C[0] || (C[0] = (M) => e.unref(dt)("home"))
        }, [
          C[6] || (C[6] = e.createElementVNode(
            "i",
            { class: "ri-home-4-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(w.$t("到首页开关服务、扫码")),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode(
        "p",
        Hb,
        e.toDisplayString(w.$t("专属链接只发给本人，泄露了可以让管理员重置。")),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", Kb, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(w.$t("每人专属链接")),
          1
          /* TEXT */
        ),
        C[8] || (C[8] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", Wb, [
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": C[1] || (C[1] = (M) => r.value = M),
              type: "checkbox",
              "data-test": "mm-mobile-qr"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelCheckbox, r.value]
          ]),
          e.createTextVNode(
            e.toDisplayString(w.$t("同时显示二维码")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", Gb, [
          C[7] || (C[7] = e.createElementVNode(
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
            "onUpdate:modelValue": C[2] || (C[2] = (M) => o.value = M),
            type: "search",
            placeholder: w.$t("搜索员工"),
            "aria-label": w.$t("搜索员工")
          }, null, 8, Yb), [
            [e.vModelText, o.value]
          ])
        ])
      ]),
      e.createElementVNode("div", Jb, [
        e.createElementVNode("table", Qb, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(w.$t("员工")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(w.$t("部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(w.$t("专属链接")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                Xb,
                e.toDisplayString(w.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            B.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", Zb, [
              e.createElementVNode(
                "td",
                xb,
                e.toDisplayString(w.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(B.value.rows, (M) => (e.openBlock(), e.createElementBlock("tr", {
                key: M.id
              }, [
                e.createElementVNode("td", null, [
                  e.createVNode(rt, {
                    name: M.name
                  }, null, 8, ["name"])
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(y(M.deptId) || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", eh, [
                  N[M.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode(
                        "span",
                        th,
                        e.toDisplayString(N[M.id]),
                        1
                        /* TEXT */
                      ),
                      r.value && f[M.id] ? (e.openBlock(), e.createElementBlock("img", {
                        key: 0,
                        src: f[M.id],
                        alt: w.$t("{name} 的专属链接二维码", { name: M.name }),
                        width: "120",
                        height: "120"
                      }, null, 8, lh)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock("span", nh, "—"))
                ]),
                e.createElementVNode("td", ah, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !m.value.running || a.value === M.id,
                    title: m.value.running ? "" : w.$t("先开启手机页服务"),
                    "data-test": `mm-mobile-link-${M.id}`,
                    onClick: (R) => g(M)
                  }, e.toDisplayString(N[M.id] ? w.$t("复制链接") : w.$t("生成并复制")), 9, oh),
                  N[M.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      C[9] || (C[9] = e.createElementVNode(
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
                        disabled: a.value === M.id,
                        "data-test": `mm-mobile-reset-${M.id}`,
                        onClick: (R) => j(M)
                      }, e.toDisplayString(w.$t("重置")), 9, sh)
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
      e.createElementVNode("footer", rh, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(w.$t("共 {n} 人", { n: b.value.length })),
          1
          /* TEXT */
        ),
        C[12] || (C[12] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        B.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": w.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: B.value.page <= 1,
            "aria-label": w.$t("上一页"),
            onClick: C[3] || (C[3] = (M) => d.value = B.value.page - 1)
          }, [...C[10] || (C[10] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, ch),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(B.value.pages, (M) => (e.openBlock(), e.createElementBlock("button", {
              key: M,
              type: "button",
              class: e.normalizeClass({ on: M === B.value.page }),
              onClick: (R) => d.value = M
            }, e.toDisplayString(M), 11, dh))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: B.value.page >= B.value.pages,
            "aria-label": w.$t("下一页"),
            onClick: C[4] || (C[4] = (M) => d.value = B.value.page + 1)
          }, [...C[11] || (C[11] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, mh)
        ], 8, ih)) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), ph = /* @__PURE__ */ pe(uh, [["__scopeId", "data-v-cee4d1a1"]]), vh = {
  class: "mm-sd",
  "data-test": "mm-demo"
}, kh = { class: "mm-sp__head" }, gh = {
  key: 0,
  class: "ss-note danger"
}, yh = { class: "ss-note warn" }, fh = { class: "mm-sd__cards" }, $h = { class: "mm-sd__card" }, Nh = ["disabled"], Vh = { class: "mm-sd__card" }, Eh = ["disabled"], bh = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsDemo",
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = s, i = Me.useDialog(), m = $e.useNotificationStore(), a = e.ref(!1), c = e.ref(""), o = e.ref("");
    async function d(f, y) {
      a.value = !0, c.value = f, o.value = "";
      try {
        await ne(f === "load" ? "demo.load" : "demo.clear"), await _e().catch(() => null), m.success(y), n("changed");
      } catch (b) {
        o.value = se.errorMessage(b);
      } finally {
        a.value = !1, c.value = "";
      }
    }
    async function r() {
      await i.confirm({
        title: t.t("载入演示数据"),
        message: t.t("载入演示组织和示例项目？工作台里已有正式数据时，请先确认不会和演示数据混在一起。"),
        confirmLabel: t.t("载入")
      }) && await d("load", t.t("演示数据已载入"));
    }
    async function N() {
      await i.confirm({
        title: t.t("清空数据"),
        message: t.t("删除全部项目、会议（含上传的文件）、任务和通知，不能撤销；组织、声纹与系统设置保留。确定清空吗？"),
        confirmLabel: t.t("清空"),
        danger: !0
      }) && await d("clear", t.t("数据已清空"));
    }
    return (f, y) => (e.openBlock(), e.createElementBlock("div", vh, [
      e.createElementVNode("header", kh, [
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
      o.value ? (e.openBlock(), e.createElementBlock("p", gh, [
        y[0] || (y[0] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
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
      e.createElementVNode("p", yh, [
        y[1] || (y[1] = e.createElementVNode(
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
      e.createElementVNode("div", fh, [
        e.createElementVNode("section", $h, [
          y[2] || (y[2] = e.createElementVNode(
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
            disabled: a.value,
            "data-test": "mm-demo-load",
            onClick: r
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(a.value && c.value === "load" ? "ri-loader-4-line spin" : "ri-download-2-line")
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
          ], 8, Nh)
        ]),
        e.createElementVNode("section", Vh, [
          y[3] || (y[3] = e.createElementVNode(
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
            disabled: a.value,
            "data-test": "mm-demo-clear",
            onClick: N
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(a.value && c.value === "clear" ? "ri-loader-4-line spin" : "ri-delete-bin-line")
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
          ], 8, Eh)
        ])
      ])
    ]));
  }
}), hh = /* @__PURE__ */ pe(bh, [["__scopeId", "data-v-2c906f2d"]]), _h = {
  class: "mm-settings",
  "data-test": "mm-settings-tab"
}, Bh = { class: "mm-pagehead" }, wh = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-settings-denied"
}, Sh = ["aria-label"], Dh = ["aria-current", "data-test", "onClick"], Ch = {
  key: 0,
  class: "ss-note danger"
}, Th = {
  key: 1,
  class: "ss-muted"
}, Ih = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsTab",
  setup(l, { expose: s }) {
    const n = [
      { key: "voiceprint", title: t.t("声纹库"), sub: t.t("采集链接与采集情况") },
      { key: "org", title: t.t("通讯录同步"), sub: t.t("企微部门与成员") },
      { key: "roles", title: t.t("角色权限"), sub: t.t("管理员与可创建项目人员") },
      { key: "ai", title: t.t("AI 能力配置"), sub: t.t("转写、声纹、方案、总结") },
      { key: "wecom", title: t.t("消息推送"), sub: t.t("14 类企微通知") },
      { key: "params", title: t.t("参数设置"), sub: t.t("催办与提醒周期") },
      { key: "mobile", title: t.t("手机端"), sub: t.t("手机页服务与专属链接") },
      { key: "demo", title: t.t("演示数据"), sub: t.t("载入或清空演示组织与项目") }
    ], i = e.ref("voiceprint"), m = e.ref(null), a = e.ref(null), { paneStyle: c } = Vl(m);
    e.watch(i, () => {
      a.value && (a.value.scrollTop = 0);
    }), e.watch(Qt, (C) => {
      C && n.some((M) => M.key === C) && (i.value = C), C && (Qt.value = "");
    }, { immediate: !0 });
    const o = e.ref(null), d = e.ref([]), r = e.ref([]), N = e.ref(0), f = e.ref(""), y = e.computed(() => !!ke.value?.me.isAdmin);
    async function b() {
      try {
        o.value = await ne("settings.get"), f.value = "";
      } catch (C) {
        f.value = se.errorMessage(C);
      }
    }
    async function B() {
      try {
        const C = await ne("people.list");
        d.value = C?.people ?? [], r.value = C?.depts ?? [];
      } catch (C) {
        f.value = se.errorMessage(C);
      }
    }
    let u = 0;
    async function p() {
      u = Date.now(), N.value += 1, await Promise.all([b(), B(), _e().catch(() => null)]);
    }
    async function g(C) {
      C && typeof C == "object" && "adminIds" in C ? o.value = C : await b(), await _e().catch(() => null);
    }
    let j = null, z = null;
    e.onMounted(() => {
      y.value && p(), z = Re((C) => {
        C.type !== "changed" || !["all", "org", "settings"].includes(C.scope) || (j && clearTimeout(j), j = setTimeout(() => {
          j = null, y.value && p();
        }, 300));
      });
    }), e.watch(y, (C) => {
      C && !o.value && p();
    });
    function w() {
      j || !y.value || Date.now() - u < 800 || (j = setTimeout(() => {
        j = null, p();
      }, 300));
    }
    return s({ refresh: w }), e.onBeforeUnmount(() => {
      z?.(), j && clearTimeout(j);
    }), (C, M) => (e.openBlock(), e.createElementBlock("div", _h, [
      e.createElementVNode("header", Bh, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(C.$t("系统设置")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(C.$t("仅管理员可见")),
          1
          /* TEXT */
        )
      ]),
      y.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createCommentVNode(" 左侧标题和菜单一直留在原处：两栏各自滚动、外层不滚（usePaneFit；窄窗口单列时照旧整体滚） "),
          e.createElementVNode(
            "div",
            {
              ref_key: "gridEl",
              ref: m,
              class: "mm-settings__grid",
              style: e.normalizeStyle(e.unref(c)),
              "data-test": "mm-settings-grid"
            },
            [
              e.createElementVNode("nav", {
                class: "mm-smenu",
                "aria-label": C.$t("设置项")
              }, [
                (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(n, (R) => e.createElementVNode("button", {
                    key: R.key,
                    type: "button",
                    class: e.normalizeClass({ on: i.value === R.key }),
                    "aria-current": i.value === R.key ? "page" : void 0,
                    "data-test": `mm-settings-menu-${R.key}`,
                    onClick: (h) => i.value = R.key
                  }, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(R.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(R.sub),
                      1
                      /* TEXT */
                    )
                  ], 10, Dh)),
                  64
                  /* STABLE_FRAGMENT */
                ))
              ], 8, Sh),
              e.createElementVNode(
                "section",
                {
                  ref_key: "panelEl",
                  ref: a,
                  class: "mm-settings__panel",
                  "data-test": "mm-settings-panel"
                },
                [
                  f.value ? (e.openBlock(), e.createElementBlock("p", Ch, [
                    M[0] || (M[0] = e.createElementVNode(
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
                  !o.value && !f.value ? (e.openBlock(), e.createElementBlock(
                    "p",
                    Th,
                    e.toDisplayString(C.$t("加载中…")),
                    1
                    /* TEXT */
                  )) : o.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 2 },
                    [
                      i.value === "voiceprint" ? (e.openBlock(), e.createBlock(W$, {
                        key: 0,
                        people: d.value,
                        depts: r.value,
                        "refresh-seq": N.value
                      }, null, 8, ["people", "depts", "refresh-seq"])) : i.value === "org" ? (e.openBlock(), e.createBlock(SN, {
                        key: 1,
                        people: d.value,
                        depts: r.value,
                        onChanged: p
                      }, null, 8, ["people", "depts"])) : i.value === "roles" ? (e.openBlock(), e.createBlock(UN, {
                        key: 2,
                        settings: o.value,
                        people: d.value,
                        depts: r.value,
                        onSaved: g
                      }, null, 8, ["settings", "people", "depts"])) : i.value === "ai" ? (e.openBlock(), e.createBlock(EE, {
                        key: 3,
                        settings: o.value,
                        onSaved: g
                      }, null, 8, ["settings"])) : i.value === "wecom" ? (e.openBlock(), e.createBlock(hb, {
                        key: 4,
                        settings: o.value,
                        onSaved: g
                      }, null, 8, ["settings"])) : i.value === "params" ? (e.openBlock(), e.createBlock(jb, {
                        key: 5,
                        settings: o.value,
                        onSaved: g
                      }, null, 8, ["settings"])) : i.value === "mobile" ? (e.openBlock(), e.createBlock(ph, {
                        key: 6,
                        people: d.value,
                        depts: r.value
                      }, null, 8, ["people", "depts"])) : (e.openBlock(), e.createBlock(hh, {
                        key: 7,
                        onChanged: p
                      }))
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0)
                ],
                512
                /* NEED_PATCH */
              )
            ],
            4
            /* STYLE */
          )
        ],
        2112
        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        wh,
        e.toDisplayString(C.$t("只有管理员可以查看和修改系统设置。如需调整，请联系管理员。")),
        1
        /* TEXT */
      ))
    ]));
  }
}), Mh = /* @__PURE__ */ pe(Ih, [["__scopeId", "data-v-bdf827d5"]]), Ah = { class: "mm-mob__bar" }, zh = { class: "mm-mob__visual" }, jh = ["title"], Lh = ["src", "alt"], Fh = {
  key: 1,
  class: "mm-mob__qr-ph"
}, Ph = {
  key: 1,
  class: "mm-mob__idle-ico",
  "aria-hidden": "true"
}, Oh = { class: "mm-mob__info" }, Uh = { class: "mm-mob__top" }, Rh = { class: "mm-mob__title" }, qh = { class: "mm-mob__pill" }, Hh = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, Kh = {
  key: 1,
  class: "muted"
}, Wh = {
  key: 0,
  class: "mm-mob__pill info",
  "data-test": "mm-mobile-public"
}, Gh = {
  key: 0,
  class: "mm-mob__desc"
}, Yh = { class: "mm-mob__note" }, Jh = { class: "mm-mob__ops" }, Qh = ["disabled"], Xh = ["disabled"], Zh = {
  key: 0,
  class: "ss-note danger mm-mob__strip"
}, xh = {
  key: 1,
  class: "ss-note warn mm-mob__lan mm-mob__strip",
  "data-test": "mm-mobile-lan"
}, e_ = { class: "mm-card__head" }, t_ = ["disabled"], l_ = ["disabled"], n_ = {
  key: 0,
  class: "ss-note danger"
}, a_ = { class: "mm-mob__addr" }, o_ = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, s_ = {
  key: 1,
  class: "muted"
}, r_ = {
  key: 1,
  class: "mm-mob__qr"
}, i_ = ["src", "alt"], c_ = {
  key: 1,
  class: "mm-mob__qr-ph"
}, d_ = { class: "mm-mob__qr-text" }, m_ = { class: "mm-mob__qr-acts" }, u_ = {
  key: 2,
  class: "ss-note warn mm-mob__lan",
  "data-test": "mm-mobile-lan"
}, p_ = {
  key: 3,
  class: "ss-note info",
  "data-test": "mm-mobile-public"
}, v_ = { class: "mm-mob__note" }, k_ = { class: "mm-mob-modal__box" }, g_ = { class: "mm-mob-modal__head" }, y_ = ["src", "alt"], f_ = {
  key: 0,
  class: "mono"
}, $_ = /* @__PURE__ */ e.defineComponent({
  __name: "MobileAccessCard",
  props: {
    compact: { type: Boolean }
  },
  setup(l) {
    const s = $e.useNotificationStore(), n = e.ref({ ...ke.value?.mobile ?? {}, running: !!ke.value?.mobile.running }), i = e.ref(!1), m = e.ref(""), a = e.ref(""), c = e.ref(""), o = e.ref(!1), d = e.computed(() => ke.value?.me?.person ?? null), r = e.computed(() => !!ke.value?.me?.isAdmin);
    async function N() {
      if (a.value = "", c.value = "", o.value = !1, !(!n.value.running || !d.value))
        try {
          const p = Dt(await ne("mobile.link", {}));
          if (!p) return;
          a.value = p, c.value = await Fl.toDataURL(p, { margin: 1, width: 264 }).catch(() => "");
        } catch (p) {
          m.value = se.errorMessage(p);
        }
    }
    async function f() {
      try {
        const p = await ne("mobile.status");
        p && (n.value = { ...p, running: !!p.running });
      } catch (p) {
        m.value = se.errorMessage(p);
      }
    }
    async function y(p) {
      i.value = !0, m.value = "";
      try {
        const g = await ne(p ? "mobile.start" : "mobile.stop");
        g && typeof g == "object" && "running" in g ? n.value = { ...g, running: !!g.running } : await f(), s.success(p ? t.t("手机页服务已开启") : t.t("手机页服务已停止"));
      } catch (g) {
        m.value = se.errorMessage(g);
      } finally {
        i.value = !1;
      }
    }
    async function b() {
      a.value && await Ct(a.value) && s.success(t.t("已复制专属链接"));
    }
    function B(p) {
      p.key === "Escape" && o.value && (o.value = !1);
    }
    e.watch(() => [n.value.running, n.value.url, d.value?.id], () => {
      N();
    });
    let u = null;
    return e.onMounted(() => {
      f().then(N), u = Re((p) => {
        p.type === "mobile" && (n.value = { ...n.value, running: p.running, url: p.url }, ke.value && (ke.value.mobile = { ...ke.value.mobile, running: p.running, url: p.url }), f());
      }), document.addEventListener("keydown", B);
    }), e.onBeforeUnmount(() => {
      u?.(), document.removeEventListener("keydown", B);
    }), (p, g) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        class: e.normalizeClass(["mm-card mm-mob", { "mm-mob--compact": l.compact }]),
        "data-test": "mm-mobile"
      },
      [
        l.compact ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 0 },
          [
            e.createElementVNode("div", Ah, [
              e.createElementVNode("div", zh, [
                n.value.running ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    c.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-mob__qr-btn",
                      title: p.$t("用手机扫码打开"),
                      onClick: g[0] || (g[0] = (j) => o.value = !0)
                    }, [
                      e.createElementVNode("img", {
                        src: c.value,
                        alt: p.$t("我的手机端专属链接二维码"),
                        width: "84",
                        height: "84",
                        "data-test": "mm-mobile-qr"
                      }, null, 8, Lh),
                      g[9] || (g[9] = e.createElementVNode(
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
                    ], 8, jh)) : (e.openBlock(), e.createElementBlock("span", Fh, [...g[10] || (g[10] = [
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
                )) : (e.openBlock(), e.createElementBlock("span", Ph, [...g[11] || (g[11] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-smartphone-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])]))
              ]),
              e.createElementVNode("div", Oh, [
                e.createElementVNode("div", Uh, [
                  e.createElementVNode("span", Rh, [
                    g[12] || (g[12] = e.createElementVNode(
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
                      e.toDisplayString(p.$t("手机端")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", n.value.running ? "ok" : ""]),
                        "data-test": "mm-mobile-state"
                      },
                      e.toDisplayString(n.value.running ? p.$t("运行中") : p.$t("未开启")),
                      3
                      /* TEXT, CLASS */
                    )
                  ]),
                  e.createElementVNode("span", qh, [
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(p.$t("局域网地址")),
                      1
                      /* TEXT */
                    ),
                    n.value.running && n.value.url ? (e.openBlock(), e.createElementBlock(
                      "b",
                      Hh,
                      e.toDisplayString(n.value.url),
                      1
                      /* TEXT */
                    )) : (e.openBlock(), e.createElementBlock(
                      "b",
                      Kh,
                      e.toDisplayString(r.value ? p.$t("服务未开启") : p.$t("服务未开启，请管理员点右上角「手机端」开启")),
                      1
                      /* TEXT */
                    ))
                  ]),
                  n.value.publicBase && !(n.value.running && n.value.lanOnly) ? (e.openBlock(), e.createElementBlock("span", Wh, [
                    g[13] || (g[13] = e.createElementVNode(
                      "i",
                      { class: "ri-global-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(p.$t("消息里的链接用外网地址：{url}", { url: n.value.publicBase })),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0)
                ]),
                n.value.running ? (e.openBlock(), e.createElementBlock("p", Gh, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(p.$t("用手机扫码打开")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(d.value ? p.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: d.value.name }) : p.$t("当前身份无效，无法生成专属链接")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode(
                  "p",
                  Yh,
                  e.toDisplayString(p.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("div", Jh, [
                n.value.running && a.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      "data-test": "mm-mobile-copy",
                      onClick: b
                    }, [
                      g[14] || (g[14] = e.createElementVNode(
                        "i",
                        { class: "ri-file-copy-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(p.$t("复制链接")),
                        1
                        /* TEXT */
                      )
                    ]),
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      "data-test": "mm-mobile-open",
                      onClick: g[1] || (g[1] = (j) => e.unref(Ae)(a.value))
                    }, [
                      g[15] || (g[15] = e.createElementVNode(
                        "i",
                        { class: "ri-external-link-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(p.$t("在浏览器打开")),
                        1
                        /* TEXT */
                      )
                    ])
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0),
                r.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 1 },
                  [
                    n.value.running ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: i.value,
                      "data-test": "mm-mobile-stop",
                      onClick: g[3] || (g[3] = (j) => y(!1))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(i.value ? "ri-loader-4-line spin" : "ri-stop-circle-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(p.$t("停止服务")),
                        1
                        /* TEXT */
                      )
                    ], 8, Xh)) : (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn primary sm",
                      disabled: i.value,
                      "data-test": "mm-mobile-start",
                      onClick: g[2] || (g[2] = (j) => y(!0))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(i.value ? "ri-loader-4-line spin" : "ri-play-circle-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(p.$t("开启手机页服务")),
                        1
                        /* TEXT */
                      )
                    ], 8, Qh))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ]),
            m.value ? (e.openBlock(), e.createElementBlock("p", Zh, [
              g[16] || (g[16] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(m.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            n.value.running && n.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", xh, [
              g[17] || (g[17] = e.createElementVNode(
                "i",
                { class: "ri-wifi-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(p.$t("这是公司内网地址：手机要连公司 Wi-Fi（和这台电脑同一个网络）才能打开，用 4G 或在公司外面打不开。发到企业微信的消息里也会注明这一点。")) + " ",
                  1
                  /* TEXT */
                ),
                r.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(p.$t("要在外面也能打开，需要一个外网能访问到这台电脑的地址，填到 系统设置 → 企业微信 →「卡片跳转地址前缀」。")),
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
            e.createElementVNode("header", e_, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(p.$t("手机端")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", n.value.running ? "ok" : ""]),
                  "data-test": "mm-mobile-state"
                },
                e.toDisplayString(n.value.running ? p.$t("运行中") : p.$t("未开启")),
                3
                /* TEXT, CLASS */
              ),
              g[18] || (g[18] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              r.value ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  n.value.running ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-btn sm",
                    disabled: i.value,
                    "data-test": "mm-mobile-stop",
                    onClick: g[5] || (g[5] = (j) => y(!1))
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(i.value ? "ri-loader-4-line spin" : "ri-stop-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(p.$t("停止服务")),
                      1
                      /* TEXT */
                    )
                  ], 8, l_)) : (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn primary sm",
                    disabled: i.value,
                    "data-test": "mm-mobile-start",
                    onClick: g[4] || (g[4] = (j) => y(!0))
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(i.value ? "ri-loader-4-line spin" : "ri-play-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(p.$t("开启手机页服务")),
                      1
                      /* TEXT */
                    )
                  ], 8, t_))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            m.value ? (e.openBlock(), e.createElementBlock("p", n_, [
              g[19] || (g[19] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(m.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("div", a_, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(p.$t("局域网地址")),
                1
                /* TEXT */
              ),
              n.value.running && n.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                o_,
                e.toDisplayString(n.value.url),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "b",
                s_,
                e.toDisplayString(r.value ? p.$t("服务未开启") : p.$t("服务未开启，请管理员点右上角「手机端」开启")),
                1
                /* TEXT */
              ))
            ]),
            n.value.running ? (e.openBlock(), e.createElementBlock("div", r_, [
              c.value ? (e.openBlock(), e.createElementBlock("img", {
                key: 0,
                src: c.value,
                alt: p.$t("我的手机端专属链接二维码"),
                width: "132",
                height: "132",
                "data-test": "mm-mobile-qr"
              }, null, 8, i_)) : (e.openBlock(), e.createElementBlock("span", c_, [...g[20] || (g[20] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-loader-4-line spin" },
                  null,
                  -1
                  /* CACHED */
                )
              ])])),
              e.createElementVNode("div", d_, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(p.$t("用手机扫码打开")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(d.value ? p.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: d.value.name }) : p.$t("当前身份无效，无法生成专属链接")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", m_, [
                  a.value ? (e.openBlock(), e.createElementBlock(
                    "button",
                    {
                      key: 0,
                      type: "button",
                      class: "ss-link",
                      "data-test": "mm-mobile-copy",
                      onClick: b
                    },
                    e.toDisplayString(p.$t("复制链接")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  a.value ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-link",
                    "data-test": "mm-mobile-open",
                    onClick: g[6] || (g[6] = (j) => e.unref(Ae)(a.value))
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(p.$t("在浏览器打开")) + " ",
                      1
                      /* TEXT */
                    ),
                    g[21] || (g[21] = e.createElementVNode(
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
            n.value.running && n.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", u_, [
              g[22] || (g[22] = e.createElementVNode(
                "i",
                { class: "ri-wifi-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(p.$t("这是公司内网地址：手机要连公司 Wi-Fi（和这台电脑同一个网络）才能打开，用 4G 或在公司外面打不开。发到企业微信的消息里也会注明这一点。")) + " ",
                  1
                  /* TEXT */
                ),
                r.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(p.$t("要在外面也能打开，需要一个外网能访问到这台电脑的地址，填到 系统设置 → 企业微信 →「卡片跳转地址前缀」。")),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ])) : n.value.publicBase ? (e.openBlock(), e.createElementBlock("p", p_, [
              g[23] || (g[23] = e.createElementVNode(
                "i",
                { class: "ri-global-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(p.$t("消息里的链接用外网地址：{url}", { url: n.value.publicBase })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "p",
              v_,
              e.toDisplayString(p.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
              1
              /* TEXT */
            )
          ],
          64
          /* STABLE_FRAGMENT */
        )),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          o.value && c.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            class: "mm-mob-modal",
            role: "dialog",
            "aria-modal": "true",
            onClick: g[8] || (g[8] = e.withModifiers((j) => o.value = !1, ["self"]))
          }, [
            e.createElementVNode("div", k_, [
              e.createElementVNode("div", g_, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(p.$t("用手机扫码打开")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("button", {
                  type: "button",
                  class: "mm-mob-modal__close",
                  onClick: g[7] || (g[7] = (j) => o.value = !1)
                }, [...g[24] || (g[24] = [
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
                alt: p.$t("我的手机端专属链接二维码"),
                width: "220",
                height: "220"
              }, null, 8, y_),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(d.value ? p.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: d.value.name }) : ""),
                1
                /* TEXT */
              ),
              n.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                f_,
                e.toDisplayString(n.value.url),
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
}), Pl = /* @__PURE__ */ pe($_, [["__scopeId", "data-v-4b081dd9"]]), N_ = ["aria-label"], V_ = { class: "mm-sw2" }, E_ = { class: "mm-sw2__head" }, b_ = { class: "mm-sw2__title" }, h_ = {
  class: "mm-sw2__progress",
  "data-test": "mm-setup-progress"
}, __ = { class: "mm-bar" }, B_ = { class: "mm-sw2__body" }, w_ = ["aria-label"], S_ = ["data-test", "onClick"], D_ = { class: "mm-sw2__num" }, C_ = {
  key: 0,
  class: "ri-check-line"
}, T_ = { class: "mm-sw2__stxt" }, I_ = { class: "mm-sw2__panel" }, M_ = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-identity"
}, A_ = { class: "ss-muted" }, z_ = ["placeholder"], j_ = { class: "mm-sw2__people" }, L_ = ["disabled", "data-test", "onClick"], F_ = {
  key: 0,
  class: "ss-muted"
}, P_ = {
  key: 0,
  class: "ss-note danger"
}, O_ = {
  key: 0,
  class: "ss-note danger"
}, U_ = {
  key: 1,
  class: "ss-note"
}, R_ = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-models"
}, q_ = { class: "ss-muted" }, H_ = {
  class: "mm-sw2__hw",
  "data-test": "mm-setup-hw"
}, K_ = { class: "mm-sw2__items" }, W_ = {
  class: "ss-chip ok",
  "data-test": "mm-setup-spk-ok"
}, G_ = ["disabled"], Y_ = ["disabled"], J_ = {
  class: "ss-chip ok",
  "data-test": "mm-setup-ovl-ok"
}, Q_ = ["disabled"], X_ = ["disabled"], Z_ = {
  key: 0,
  class: "ss-muted mono mm-sw2__log",
  "data-test": "mm-setup-install-log"
}, x_ = {
  key: 1,
  class: "ss-note danger"
}, eB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-org"
}, tB = { class: "ss-muted" }, lB = {
  class: "ss-note info",
  "data-test": "mm-setup-org-now"
}, nB = { class: "mm-sw2__opts" }, aB = ["disabled"], oB = { class: "mm-sw2__row" }, sB = ["disabled"], rB = { class: "mm-sw2__links" }, iB = { class: "mm-sw2__form" }, cB = { class: "mm-sw2__secret" }, dB = ["type", "placeholder"], mB = ["title", "disabled"], uB = ["disabled"], pB = {
  class: "mm-sw2__guide",
  "data-test": "mm-setup-app-guide"
}, vB = { class: "mm-sw2__ol" }, kB = {
  key: 0,
  class: "ss-note warn mm-sw2__ip",
  "data-test": "mm-setup-egress-ip"
}, gB = { class: "mono" }, yB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-push"
}, fB = { class: "ss-muted" }, $B = { class: "mm-sw2__box" }, NB = { class: "mm-sw2__boxhead" }, VB = { class: "mm-sw2__ol" }, EB = { class: "mm-sw2__row" }, bB = ["placeholder"], hB = ["disabled"], _B = ["disabled"], BB = { class: "mm-sw2__box" }, wB = {
  class: "ss-muted",
  "data-test": "mm-setup-mentionable"
}, SB = { class: "mm-sw2__row" }, DB = { class: "mm-sw2__who" }, CB = ["placeholder"], TB = ["disabled"], IB = { class: "ss-muted" }, MB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-mobile-step"
}, AB = { class: "ss-muted" }, zB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-voice"
}, jB = { class: "ss-muted" }, LB = {
  key: 0,
  class: "ss-note warn"
}, FB = { class: "mm-sw2__consent" }, PB = { class: "mm-sw2__row" }, OB = ["disabled"], UB = ["disabled"], RB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-ai"
}, qB = { class: "ss-muted" }, HB = ["disabled"], KB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-finish"
}, WB = { class: "mm-sw2__sum" }, GB = ["onClick"], YB = { class: "ss-muted" }, JB = {
  key: 7,
  class: "ss-note danger",
  "data-test": "mm-setup-error"
}, QB = { class: "mm-sw2__foot" }, XB = ["disabled"], ZB = ["disabled"], xB = /* @__PURE__ */ e.defineComponent({
  __name: "SetupWizard",
  emits: ["close", "done"],
  setup(l, { emit: s }) {
    const n = [
      { key: "models", title: t.t("电脑配置与语音模型") },
      { key: "org", title: t.t("组织架构") },
      { key: "push", title: t.t("通知推送") },
      { key: "mobile", title: t.t("手机端") },
      { key: "voice", title: t.t("采集你的声纹") },
      { key: "ai", title: t.t("大模型") }
    ], i = [...n.map((P) => P.key), "finish"], m = s, a = e.ref(null), c = e.ref("models"), o = e.computed(() => i.indexOf(c.value)), d = e.reactive(/* @__PURE__ */ new Set()), r = e.ref(""), N = e.ref(""), f = e.ref(!1), y = e.ref(""), b = e.ref(""), B = e.ref(""), u = e.ref(null), p = e.reactive({ corpId: "", agentId: "", secret: "" }), g = e.ref(""), j = e.ref(null), z = e.ref(""), w = e.ref(!1), C = e.ref(null), M = e.ref(null), R = e.ref(null), h = e.ref(!1), $ = e.ref(!1), V = e.ref(!1), E = e.ref([]), A = e.ref([]), K = e.ref(""), J = e.computed(() => {
      const P = K.value.trim(), ee = P ? E.value.filter((Ee) => Ee.name.includes(P)) : E.value, ie = [];
      for (const Ee of A.value) {
        const qe = ee.filter((kt) => kt.deptId === Ee.id);
        qe.length && ie.push({ id: Ee.id, name: Ee.name, people: qe });
      }
      const ve = ee.filter((Ee) => !A.value.some((qe) => qe.id === Ee.deptId));
      return ve.length && ie.push({ id: "_", name: t.t("其他"), people: ve }), ie;
    }), W = e.computed(() => /60020|可信 IP|trusted IP/i.test(N.value) ? /(\d{1,3}(?:\.\d{1,3}){3})/.exec(N.value)?.[1] ?? "" : "");
    async function I() {
      try {
        await navigator.clipboard.writeText(W.value);
      } catch {
      }
    }
    const _ = /当前身份无效|请先选择身份|identity is invalid|select an identity/i;
    async function Q() {
      try {
        a.value = await ne("setup.status"), r.value = "", V.value = !1, z.value = a.value.me.mobile || "", !p.corpId && a.value.wecom?.corpId && (p.corpId = a.value.wecom.corpId), !p.agentId && a.value.wecom?.agentId && (p.agentId = a.value.wecom.agentId), Se(a.value.modelDownload);
      } catch (P) {
        const ee = jt(P);
        _.test(ee) || ee.includes(t.t("当前身份无效，请先选择身份")) ? await oe() : r.value = se.errorMessage(P);
      }
    }
    async function oe() {
      try {
        const P = await ne("people.list");
        A.value = P?.depts ?? [], E.value = P?.people ?? [];
      } catch {
      }
      K.value = "", V.value = !0;
    }
    function ce(P) {
      return T("identity", async () => {
        await ne("identity.set", { personId: P }), Nt(), await _e().catch(() => null), V.value = !1, await Q();
      });
    }
    async function U() {
      if (!$.value && !p.secret && a.value?.wecom?.hasSecret)
        try {
          const P = await ne("wecom.secret.reveal");
          p.secret = P?.secret || "";
        } catch (P) {
          N.value = se.errorMessage(P);
          return;
        }
      $.value = !$.value;
    }
    function F(P) {
      const ee = a.value;
      if (!ee) return !1;
      switch (P) {
        case "models":
          return (ee.models.asrReady || ee.asr?.mode === "cloud" && !!ee.asr.cloud?.hasKey) && ee.models.speaker && ee.models.python && ee.models.ffmpeg;
        case "org":
          return ee.org.people > 0 && (ee.org.source !== "demo" || h.value);
        case "push":
          return !!ee.push.channel;
        case "mobile":
          return ee.mobile.running;
        case "voice":
          return ee.me.voiceprint;
        case "ai":
          return !!R.value?.ok;
      }
    }
    function D(P) {
      return P === "finish" ? "todo" : F(P) ? "done" : d.has(P) ? "skipped" : "todo";
    }
    const ae = e.computed(() => n.filter((P) => F(P.key)).length);
    function k(P) {
      const ee = a.value;
      if (!ee) return "";
      switch (P) {
        case "models": {
          const ie = ee.asr?.mode === "cloud" ? t.t("在线接口") : ee.recommend.engine === "firered" ? "FireRedASR2" : "SenseVoice";
          return F(P) ? t.t("{m} 和声纹模型已就绪", { m: ie }) : t.t("推荐 {m}", { m: ie });
        }
        case "org":
          return t.t("{src} · {n} 人", { src: x.value, n: ee.org.people });
        case "push":
          return ee.push.channel === "app" ? t.t("企微自建应用") : ee.push.channel === "webhook" ? t.t("企微群机器人") : t.t("只进消息中心");
        case "mobile":
          return ee.mobile.running ? t.t("运行中") : t.t("未开启");
        case "voice":
          return ee.me.voiceprint ? t.t("已采集") : t.t("未采集");
        case "ai":
          return R.value ? R.value.ok ? t.t("可用") : t.t("没连上") : t.t("未测试");
      }
    }
    const x = e.computed(() => {
      const P = a.value?.org.source;
      return P === "wecom" ? t.t("企微通讯录") : P === "import" ? t.t("导入的通讯录") : P === "demo" ? t.t("演示组织") : t.t("还没有组织");
    }), H = e.computed(() => ({ good: t.t("配置很好"), ok: t.t("够用"), weak: t.t("偏弱") })[a.value?.recommend.tier || "ok"]), de = e.computed(() => ({ good: "ok", ok: "brand", weak: "warn" })[a.value?.recommend.tier || "ok"]), X = e.computed(() => t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
      dept: a.value?.me.deptName || "",
      name: a.value?.me.name || ""
    }));
    let L = 0;
    async function T(P, ee) {
      L++, f.value = !0, y.value = P, N.value = "";
      try {
        await ee();
      } catch (ie) {
        N.value = se.errorMessage(ie);
      } finally {
        L = Math.max(0, L - 1), f.value = L > 0, L || (y.value = "");
      }
    }
    function Y(P) {
      P && (c.value = P, N.value = "");
    }
    function re() {
      c.value !== "finish" && d.add(c.value), Y(i[o.value + 1]);
    }
    e.watch(c, (P) => {
      P === "mobile" && a.value && !a.value.mobile.running && T("mobile", async () => {
        await ne("mobile.start"), await Q(), await _e().catch(() => null);
      });
    });
    const me = () => window.electronAPI?.pyExt;
    let ye = null, he = null;
    const Ve = e.computed(() => a.value?.recommend.overlapInstallId || "speaker-overlap-seg3");
    function Se(P) {
      if (!P) return;
      const ee = [a.value?.recommend.speakerInstallId || "speaker-campplus", Ve.value], ie = ee.find((Ee) => P.activeId === Ee) || ee.find((Ee) => (P.queue || []).includes(Ee)) || "", ve = !!b.value;
      b.value = ie, ie ? (B.value = P.activeId === ie ? P.line || t.t("正在下载…") : t.t("已排队，等待前一个模型完成…"), N.value = "") : ve && (P.error ? (N.value = be(P.error, t.t("下载失败")), B.value = "") : B.value = P.line || t.t("下载完成"));
    }
    async function ge(P, ee = !1) {
      b.value = P, B.value = t.t("开始下载…"), N.value = "";
      try {
        const ve = await ne("model.download.start", { ids: [P], ...ee ? { force: !0 } : {} });
        Se(ve);
        return;
      } catch (ve) {
        if (!/未知操作|unexpected action/i.test(jt(ve))) {
          b.value = "", N.value = se.errorMessage(ve);
          return;
        }
      }
      const ie = me();
      if (!ie?.install) {
        b.value = "", N.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        ee && ie.remove && await ie.remove(P);
        const ve = await ie.install(P);
        ve?.ok ? B.value = t.t("下载完成") : N.value = be(ve?.error, t.t("下载失败")), await Q();
      } catch (ve) {
        N.value = se.errorMessage(ve);
      } finally {
        b.value = "";
      }
    }
    function Te() {
      return T("demo", async () => {
        const P = a.value?.org.source !== "demo" ? await ne("org.sync", { source: "demo" }) : null;
        if (P?.error) throw new Error(P.error);
        h.value = !0, await _e().catch(() => null), P?.needIdentity ? await oe() : await Q();
      });
    }
    function Ie() {
      return T("import", async () => {
        const P = await ne("org.importFile");
        P && (u.value = P, await _e().catch(() => null), P.needIdentity ? await oe() : await Q());
      });
    }
    function Be() {
      return T("app", async () => {
        const P = { corpId: p.corpId.trim(), agentId: p.agentId.trim() };
        p.secret && (P.secret = p.secret), await ne("wecom.save", P);
        const ee = await ne("org.sync");
        if (ee?.error) throw new Error(ee.error);
        await _e().catch(() => null), ee?.needIdentity ? await oe() : await Q();
      });
    }
    function we() {
      return T("hook", async () => {
        j.value = null, await ne("wecom.webhook.save", { url: g.value.trim() }), g.value = "", await Q(), await _e().catch(() => null);
      });
    }
    function q() {
      return T("hookTest", async () => {
        const P = await ne("wecom.webhook.test");
        j.value = { ok: !!P?.ok, error: P?.error };
      });
    }
    function v() {
      return T("mobileNo", async () => {
        a.value && (await ne("org.person.contact", { personId: a.value.me.id, mobile: z.value.trim() }), await Q());
      });
    }
    function S() {
      return T("voice", async () => {
        if (!(!C.value || !a.value)) {
          M.value = null;
          try {
            const P = await ne("voiceprint.enrollData", { personId: a.value.me.id, consent: !0, data: C.value.data, ext: C.value.ext });
            M.value = { ok: !0, seconds: P?.seconds };
          } catch (P) {
            M.value = { ok: !1, error: se.errorMessage(P) };
          }
          await Q();
        }
      });
    }
    function G() {
      return T("voice", async () => {
        if (a.value) {
          M.value = null;
          try {
            const P = await ne("voiceprint.import", { personId: a.value.me.id, consent: !0 });
            P && (M.value = { ok: !0, seconds: P.seconds });
          } catch (P) {
            M.value = { ok: !1, error: se.errorMessage(P) };
          }
          await Q();
        }
      });
    }
    function ue() {
      return T("llm", async () => {
        R.value = await ne("setup.llmTest");
      });
    }
    function De() {
      return T("finish", async () => {
        await ne("setup.finish"), await _e().catch(() => null), m("done");
      });
    }
    return e.onMounted(() => {
      Q(), he = Re((ee) => {
        if (ee.type !== "model_download") return;
        const ie = b.value;
        Se(ee.status), ie && !b.value && Q();
      });
      const P = me();
      P?.onInstallProgress && (ye = P.onInstallProgress((ee) => {
        ee?.id && ee.id === b.value && ee.line && (B.value = String(ee.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        ye?.();
      } catch {
      }
      try {
        he?.();
      } catch {
      }
    }), (P, ee) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-setup-overlay",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": P.$t("配置引导"),
      "data-test": "mm-setup"
    }, [
      e.createElementVNode("div", V_, [
        e.createElementVNode("header", E_, [
          e.createElementVNode("div", b_, [
            e.createElementVNode(
              "h2",
              null,
              e.toDisplayString(P.$t("配置引导")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(P.$t("把泰途会议智能管理要用到的配置一步步配好。每一步都可以先跳过，之后点右上角「配置引导」继续。")),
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
              onClick: ee[0] || (ee[0] = (ie) => m("close"))
            },
            e.toDisplayString(P.$t("稍后再说")),
            1
            /* TEXT */
          )
        ]),
        e.createCommentVNode(" 进度条固定在顶部，内容区自己滚 "),
        e.createElementVNode("div", h_, [
          e.createElementVNode("i", __, [
            e.createElementVNode(
              "b",
              {
                style: e.normalizeStyle({ width: `${Math.round(ae.value / n.length * 100)}%` })
              },
              null,
              4
              /* STYLE */
            )
          ]),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(P.$t("已完成 {a} / {b}", { a: ae.value, b: n.length })),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", B_, [
          e.createElementVNode("nav", {
            class: "mm-sw2__steps",
            "aria-label": P.$t("步骤")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(n, (ie, ve) => e.createElementVNode("button", {
                key: ie.key,
                type: "button",
                class: e.normalizeClass({ on: c.value === ie.key, ok: D(ie.key) === "done", skip: D(ie.key) === "skipped" }),
                "data-test": `mm-setup-step-${ie.key}`,
                onClick: (Ee) => Y(ie.key)
              }, [
                e.createElementVNode("span", D_, [
                  D(ie.key) === "done" ? (e.openBlock(), e.createElementBlock("i", C_)) : (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(ve + 1),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ]),
                e.createElementVNode("span", T_, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(ie.title),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(k(ie.key)),
                    1
                    /* TEXT */
                  )
                ])
              ], 10, S_)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, w_),
          e.createElementVNode("section", I_, [
            e.createCommentVNode(" 通讯录换成新的（企微同步 / 导入）后，原来的身份不在里面了：直接在这里选「你是谁」，选中的人成为管理员 "),
            V.value ? (e.openBlock(), e.createElementBlock("div", M_, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(P.$t("通讯录已更新，你是哪一位？")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                A_,
                e.toDisplayString(P.$t("组织已经换成新的通讯录（{n} 人），原来的演示身份不在里面了。选你自己，之后按你的身份继续配置；你会成为泰途会议智能管理的管理员。", { n: E.value.length })),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": ee[1] || (ee[1] = (ie) => K.value = ie),
                class: "mm-sw2__search",
                type: "search",
                placeholder: P.$t("搜索姓名"),
                "data-test": "mm-setup-identity-search"
              }, null, 8, z_), [
                [e.vModelText, K.value]
              ]),
              e.createElementVNode("div", j_, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(J.value, (ie) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    {
                      key: ie.id
                    },
                    [
                      e.createElementVNode(
                        "h5",
                        null,
                        e.toDisplayString(ie.name),
                        1
                        /* TEXT */
                      ),
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(ie.people, (ve) => (e.openBlock(), e.createElementBlock("button", {
                          key: ve.id,
                          type: "button",
                          class: "mm-sw2__person",
                          disabled: f.value,
                          "data-test": `mm-setup-me-${ve.id}`,
                          onClick: (Ee) => ce(ve.id)
                        }, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(ve.name),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(ve.title || ""),
                            1
                            /* TEXT */
                          )
                        ], 8, L_))),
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
                J.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                  "p",
                  F_,
                  e.toDisplayString(P.$t("没有找到这个人")),
                  1
                  /* TEXT */
                ))
              ]),
              N.value ? (e.openBlock(), e.createElementBlock("p", P_, [
                ee[23] || (ee[23] = e.createElementVNode(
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
                r.value ? (e.openBlock(), e.createElementBlock("p", O_, [
                  ee[24] || (ee[24] = e.createElementVNode(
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
                !a.value && !r.value ? (e.openBlock(), e.createElementBlock("p", U_, [
                  ee[25] || (ee[25] = e.createElementVNode(
                    "i",
                    { class: "ri-loader-4-line spin" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(P.$t("正在检测…")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                a.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 2 },
                  [
                    e.createCommentVNode(" 1 电脑配置与语音模型 "),
                    c.value === "models" ? (e.openBlock(), e.createElementBlock("div", R_, [
                      e.createElementVNode(
                        "h3",
                        null,
                        e.toDisplayString(P.$t("电脑配置与语音模型")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "p",
                        q_,
                        e.toDisplayString(P.$t("按这台电脑的配置推荐跑得动的最准的转写模型（录音不出电脑）；也可以改填自己的在线语音识别接口。认人（声纹）始终在本机。")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("div", H_, [
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(P.$t("处理器")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "b",
                            null,
                            e.toDisplayString(a.value.hardware.cpu || a.value.hardware.arch),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "em",
                            null,
                            e.toDisplayString(P.$t("{n} 核", { n: a.value.hardware.cores })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(P.$t("内存")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "b",
                            null,
                            e.toDisplayString(P.$t("{n} GB", { n: a.value.hardware.memGb })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(P.$t("模型所在磁盘剩余")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "b",
                            null,
                            e.toDisplayString(a.value.hardware.freeDiskGb === null ? "—" : P.$t("{n} GB", { n: a.value.hardware.freeDiskGb })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(P.$t("评级")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("b", null, [
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["ss-chip", de.value])
                              },
                              e.toDisplayString(H.value),
                              3
                              /* TEXT, CLASS */
                            )
                          ])
                        ])
                      ]),
                      e.createVNode(jl, {
                        "data-test": "mm-setup-asr",
                        onChanged: Q
                      }),
                      e.createElementVNode("ul", K_, [
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(P.$t("声纹模型 CAM++")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(P.$t("用来按声音认出是谁在发言")),
                              1
                              /* TEXT */
                            )
                          ]),
                          a.value.models.speaker ? (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            { key: 0 },
                            [
                              e.createElementVNode(
                                "span",
                                W_,
                                e.toDisplayString(P.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!b.value,
                                "data-test": "mm-setup-spk-reinstall",
                                onClick: ee[2] || (ee[2] = (ie) => ge(a.value.recommend.speakerInstallId, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(b.value === a.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-refresh-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(P.$t("重新下载")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, G_)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn primary sm",
                            disabled: !!b.value,
                            "data-test": "mm-setup-spk-install",
                            onClick: ee[3] || (ee[3] = (ie) => ge(a.value.recommend.speakerInstallId))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(b.value === a.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-download-2-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(P.$t("下载")),
                              1
                              /* TEXT */
                            )
                          ], 8, Y_))
                        ]),
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(P.$t("重叠说话检测模型")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(P.$t("可选，1.5 MB：两人同时说话时分开认人；不装也能正常处理")),
                              1
                              /* TEXT */
                            )
                          ]),
                          a.value.models.overlap ? (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            { key: 0 },
                            [
                              e.createElementVNode(
                                "span",
                                J_,
                                e.toDisplayString(P.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!b.value,
                                "data-test": "mm-setup-ovl-reinstall",
                                onClick: ee[4] || (ee[4] = (ie) => ge(Ve.value, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(b.value === Ve.value ? "ri-loader-4-line spin" : "ri-refresh-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(P.$t("重新下载")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, Q_)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn sm",
                            disabled: !!b.value,
                            "data-test": "mm-setup-ovl-install",
                            onClick: ee[5] || (ee[5] = (ie) => ge(Ve.value))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(b.value === Ve.value ? "ri-loader-4-line spin" : "ri-download-2-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(P.$t("下载")),
                              1
                              /* TEXT */
                            )
                          ], 8, X_))
                        ]),
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(P.$t("本机语音运行组件")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(P.$t("随应用自带的 Python 和 ffmpeg")),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode(
                            "span",
                            {
                              class: e.normalizeClass(["ss-chip", a.value.models.python && a.value.models.ffmpeg ? "ok" : "bad"])
                            },
                            e.toDisplayString(a.value.models.python && a.value.models.ffmpeg ? P.$t("正常") : P.$t("缺失")),
                            3
                            /* TEXT, CLASS */
                          )
                        ])
                      ]),
                      B.value ? (e.openBlock(), e.createElementBlock(
                        "p",
                        Z_,
                        e.toDisplayString(B.value),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      a.value.models.python && a.value.models.ffmpeg ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", x_, [
                        ee[26] || (ee[26] = e.createElementVNode(
                          "i",
                          { class: "ri-error-warning-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(P.$t("本机语音运行组件不完整，录音没法处理。请重新安装应用，或到应用的 设置 → 语音 里修复。")),
                          1
                          /* TEXT */
                        )
                      ]))
                    ])) : c.value === "org" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.createCommentVNode(" 2 组织架构 "),
                        e.createElementVNode("div", eB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(P.$t("组织架构")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            tB,
                            e.toDisplayString(P.$t("任务按部门派给部门负责人，发言人只在本场参会人里认，都要先有组织架构。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("p", lB, [
                            ee[27] || (ee[27] = e.createElementVNode(
                              "i",
                              { class: "ri-team-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(P.$t("现在：{src} · {n} 人 · {d} 个部门", { src: x.value, n: a.value.org.people, d: a.value.org.depts })),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode("div", nB, [
                            e.createElementVNode("article", null, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(P.$t("先用演示组织")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(P.$t("20 人、6 个部门，和原型同名，适合演示和培训。右上角「当前身份」能切到任意人推进流程。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: f.value,
                                "data-test": "mm-setup-org-demo",
                                onClick: Te
                              }, e.toDisplayString(a.value.org.source === "demo" ? P.$t("就用演示组织") : P.$t("换回演示组织")), 9, aB)
                            ]),
                            e.createElementVNode("article", null, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(P.$t("导入通讯录表格（推荐）")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(P.$t("企业微信管理后台 → 通讯录 → 批量导入/导出 → 导出成员，把导出的表格直接导进来。自己整理的表格也行：至少要有「姓名」「部门」，「手机」「账号」「是否部门负责人」「直属上级」有就更好。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("div", oB, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-btn primary sm",
                                  disabled: f.value,
                                  "data-test": "mm-setup-org-import",
                                  onClick: Ie
                                }, [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(y.value === "import" ? "ri-loader-4-line spin" : "ri-file-excel-2-line")
                                    },
                                    null,
                                    2
                                    /* CLASS */
                                  ),
                                  e.createTextVNode(
                                    e.toDisplayString(P.$t("选择表格导入")),
                                    1
                                    /* TEXT */
                                  )
                                ], 8, sB),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-contacts",
                                  onClick: ee[6] || (ee[6] = (ie) => e.unref(Ae)(e.unref(Ue).contacts))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(P.$t("去企微后台导出")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  ee[28] || (ee[28] = e.createElementVNode(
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
                                e.toDisplayString(P.$t("企业微信自建应用")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(P.$t("有自建应用（CorpID、AgentID、Secret，且本机出口 IP 在企业可信 IP 里）时，直接从企微同步通讯录，通知按人发卡片。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("div", rB, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-profile",
                                  onClick: ee[7] || (ee[7] = (ie) => e.unref(Ae)(e.unref(Ue).profile))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(P.$t("打开企微·我的企业（查 CorpID）")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  ee[29] || (ee[29] = e.createElementVNode(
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
                                  onClick: ee[8] || (ee[8] = (ie) => e.unref(Ae)(e.unref(Ue).apps))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(P.$t("打开企微·应用管理")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  ee[30] || (ee[30] = e.createElementVNode(
                                    "i",
                                    { class: "ri-external-link-line" },
                                    null,
                                    -1
                                    /* CACHED */
                                  ))
                                ])
                              ]),
                              e.createElementVNode("div", iB, [
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": ee[9] || (ee[9] = (ie) => p.corpId = ie),
                                    type: "text",
                                    placeholder: "CorpID",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-corp"
                                  },
                                  null,
                                  512
                                  /* NEED_PATCH */
                                ), [
                                  [e.vModelText, p.corpId]
                                ]),
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": ee[10] || (ee[10] = (ie) => p.agentId = ie),
                                    type: "text",
                                    placeholder: "AgentID",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-agent"
                                  },
                                  null,
                                  512
                                  /* NEED_PATCH */
                                ), [
                                  [e.vModelText, p.agentId]
                                ]),
                                e.createElementVNode("span", cB, [
                                  e.withDirectives(e.createElementVNode("input", {
                                    "onUpdate:modelValue": ee[11] || (ee[11] = (ie) => p.secret = ie),
                                    type: $.value ? "text" : "password",
                                    placeholder: a.value.wecom?.hasSecret ? P.$t("已保存，点右边的眼睛查看") : "Secret",
                                    autocomplete: "new-password",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-secret"
                                  }, null, 8, dB), [
                                    [e.vModelDynamic, p.secret]
                                  ]),
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "mm-sw2__eye",
                                    title: $.value ? P.$t("隐藏") : P.$t("查看"),
                                    disabled: f.value,
                                    "data-test": "mm-setup-secret-eye",
                                    onClick: U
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
                                  ], 8, mB)
                                ])
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: f.value || !p.corpId.trim() || !p.agentId.trim() || !p.secret && !a.value.push.appConfigured,
                                "data-test": "mm-setup-app-sync",
                                onClick: Be
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(y.value === "app" ? "ri-loader-4-line spin" : "ri-refresh-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(P.$t("保存并同步通讯录")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, uB),
                              e.createElementVNode("details", pB, [
                                e.createElementVNode(
                                  "summary",
                                  null,
                                  e.toDisplayString(P.$t("第一次接入：在企业微信管理后台做这几步")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode("ol", vB, [
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(P.$t("应用管理 → 自建 → 创建应用；可见范围选全公司（应用只能读到可见范围里的部门和成员）")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: ee[12] || (ee[12] = (ie) => e.unref(Ae)(e.unref(Ue).apps))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(P.$t("去打开")) + " ",
                                        1
                                        /* TEXT */
                                      ),
                                      ee[31] || (ee[31] = e.createElementVNode(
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
                                    e.toDisplayString(P.$t("应用详情 → 开发者接口 → 网页授权及 JS-SDK → 设置可信域名：填公司备案的域名，下载 WW_verify 开头的验证文件，放到网站根目录后点验证")),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "li",
                                    null,
                                    e.toDisplayString(P.$t("同一页「企业可信 IP」：填这台电脑所在网络的公网出口 IP。不知道就先点上面的「保存并同步通讯录」，失败时这里会显示要填的 IP")),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(P.$t("「我的企业」页面底部复制企业 ID（CorpID），应用详情里复制 AgentId 和 Secret，填到上面，再点「保存并同步通讯录」")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: ee[13] || (ee[13] = (ie) => e.unref(Ae)(e.unref(Ue).profile))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(P.$t("去打开")) + " ",
                                        1
                                        /* TEXT */
                                      ),
                                      ee[32] || (ee[32] = e.createElementVNode(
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
                          W.value ? (e.openBlock(), e.createElementBlock("p", kB, [
                            ee[34] || (ee[34] = e.createElementVNode(
                              "i",
                              { class: "ri-global-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createElementVNode("span", null, [
                              e.createTextVNode(
                                e.toDisplayString(P.$t("企业微信要求把这个 IP 加进应用的「企业可信 IP」：")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "b",
                                gB,
                                e.toDisplayString(W.value),
                                1
                                /* TEXT */
                              )
                            ]),
                            e.createElementVNode(
                              "button",
                              {
                                type: "button",
                                class: "ss-btn sm",
                                onClick: I
                              },
                              e.toDisplayString(P.$t("复制")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              "data-test": "mm-setup-ip-open",
                              onClick: ee[14] || (ee[14] = (ie) => e.unref(Ae)(e.unref(Ue).apps))
                            }, [
                              e.createTextVNode(
                                e.toDisplayString(P.$t("去应用管理填写")) + " ",
                                1
                                /* TEXT */
                              ),
                              ee[33] || (ee[33] = e.createElementVNode(
                                "i",
                                { class: "ri-external-link-line" },
                                null,
                                -1
                                /* CACHED */
                              ))
                            ])
                          ])) : e.createCommentVNode("v-if", !0),
                          u.value ? (e.openBlock(), e.createElementBlock(
                            "div",
                            {
                              key: 1,
                              class: e.normalizeClass(["ss-note", u.value.warnings?.length ? "warn" : "ok"]),
                              "data-test": "mm-setup-import-result"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(u.value.warnings?.length ? "ri-alert-line" : "ri-checkbox-circle-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createElementVNode("div", null, [
                                e.createElementVNode(
                                  "p",
                                  null,
                                  e.toDisplayString(P.$t("已导入 {n} 人、{d} 个部门（新增 {a}，变更 {c}，不在表里的 {l} 人标为离职）", { n: u.value.people, d: u.value.depts, a: u.value.added.length, c: u.value.changed.length, l: u.value.left.length })),
                                  1
                                  /* TEXT */
                                ),
                                (e.openBlock(!0), e.createElementBlock(
                                  e.Fragment,
                                  null,
                                  e.renderList(u.value.warnings || [], (ie, ve) => (e.openBlock(), e.createElementBlock(
                                    "p",
                                    { key: ve },
                                    e.toDisplayString(ie),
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
                        e.createElementVNode("div", yB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(P.$t("通知推送")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            fB,
                            e.toDisplayString(P.$t("发言待确认、新任务、到期提醒这些通知发到哪里。不配也能用，通知只进系统内的消息中心。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            {
                              class: e.normalizeClass(["ss-note", a.value.push.channel ? "ok" : "warn"]),
                              "data-test": "mm-setup-push-now"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(a.value.push.channel ? "ri-checkbox-circle-line" : "ri-information-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                " " + e.toDisplayString(a.value.push.channel === "app" ? P.$t("已连接企业微信自建应用：通知按人发卡片") : a.value.push.channel === "webhook" ? P.$t("已连接企微群机器人：通知发到群里") : P.$t("还没配置：通知只进消息中心")),
                                1
                                /* TEXT */
                              )
                            ],
                            2
                            /* CLASS */
                          ),
                          e.createElementVNode("article", $B, [
                            e.createElementVNode("div", NB, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(P.$t("企微群机器人（推荐，最省事）")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-link",
                                "data-test": "mm-setup-link-webhook-doc",
                                onClick: ee[15] || (ee[15] = (ie) => e.unref(Ae)(e.unref(Ue).webhookDoc))
                              }, [
                                e.createTextVNode(
                                  e.toDisplayString(P.$t("查看企微官方说明")) + " ",
                                  1
                                  /* TEXT */
                                ),
                                ee[35] || (ee[35] = e.createElementVNode(
                                  "i",
                                  { class: "ri-external-link-line" },
                                  null,
                                  -1
                                  /* CACHED */
                                ))
                              ])
                            ]),
                            e.createElementVNode("ol", VB, [
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(P.$t("在企业微信里打开要接收通知的内部群，点右上角「…」")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(P.$t("选「消息推送」（旧版叫「群机器人」）→「添加」→ 新建一个，名字可以叫「会议助手」")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(P.$t("复制生成的 Webhook 地址，粘贴到下面保存，再点「测试发送」看群里有没有收到")),
                                1
                                /* TEXT */
                              )
                            ]),
                            e.createElementVNode("div", EB, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": ee[16] || (ee[16] = (ie) => g.value = ie),
                                type: "password",
                                spellcheck: "false",
                                autocomplete: "off",
                                placeholder: a.value.push.hasWebhook ? P.$t("已配置 {m}，要换地址再粘贴", { m: a.value.push.webhookMasked }) : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
                                "data-test": "mm-setup-hook"
                              }, null, 8, bB), [
                                [e.vModelText, g.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn primary sm",
                                disabled: f.value || !g.value.trim(),
                                "data-test": "mm-setup-hook-save",
                                onClick: we
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(y.value === "hook" ? "ri-loader-4-line spin" : "ri-save-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(P.$t("保存")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, hB),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: f.value || !a.value.push.hasWebhook,
                                "data-test": "mm-setup-hook-test",
                                onClick: q
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(y.value === "hookTest" ? "ri-loader-4-line spin" : "ri-send-plane-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(P.$t("测试发送")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, _B)
                            ]),
                            j.value ? (e.openBlock(), e.createElementBlock(
                              "p",
                              {
                                key: 0,
                                class: e.normalizeClass(["ss-note", j.value.ok ? "ok" : "danger"]),
                                "data-test": "mm-setup-hook-result"
                              },
                              e.toDisplayString(j.value.ok ? P.$t("已发到群里，请到企微群里看一眼") : e.unref(be)(j.value.error, P.$t("发送失败"))),
                              3
                              /* TEXT, CLASS */
                            )) : e.createCommentVNode("v-if", !0)
                          ]),
                          e.createElementVNode("article", BB, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(P.$t("让群消息真正提醒到人")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(P.$t("群机器人按手机号或企微账号提醒本人（对方企微里会有提醒）。导入的通讯录里带了就不用管；演示时可以把你自己的手机号填上，群里就会提醒到你。")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "p",
                              wB,
                              e.toDisplayString(P.$t("现在能提醒到本人的：{a} / {b} 人", { a: a.value.org.mentionable, b: a.value.org.people })),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("div", SB, [
                              e.createElementVNode(
                                "span",
                                DB,
                                e.toDisplayString(a.value.me.name),
                                1
                                /* TEXT */
                              ),
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": ee[17] || (ee[17] = (ie) => z.value = ie),
                                type: "tel",
                                placeholder: P.$t("你的手机号"),
                                "data-test": "mm-setup-mobile"
                              }, null, 8, CB), [
                                [e.vModelText, z.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: f.value || z.value.trim() === (a.value.me.mobile || ""),
                                "data-test": "mm-setup-mobile-save",
                                onClick: v
                              }, e.toDisplayString(P.$t("保存")), 9, TB)
                            ]),
                            e.createElementVNode(
                              "p",
                              IB,
                              e.toDisplayString(P.$t("其他人的手机号、企微账号在「系统设置 → 通讯录」里逐个填。")),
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
                        e.createElementVNode("div", MB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(P.$t("手机端")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            AB,
                            e.toDisplayString(P.$t("同事用手机确认发言、接任务、录声纹，企微消息里的按钮也跳到这里。手机要和这台电脑在同一个网络。")),
                            1
                            /* TEXT */
                          ),
                          e.createVNode(Pl)
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : c.value === "voice" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 4 },
                      [
                        e.createCommentVNode(" 5 声纹 "),
                        e.createElementVNode("div", zB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(P.$t("采集你的声纹")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            jB,
                            e.toDisplayString(P.$t("采集过声纹的人，上传会议录音后会被自动认出来。先录你自己的；其他同事可以扫码在手机上自己录，或管理员在「系统设置 → 声纹库」代为导入。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            {
                              class: e.normalizeClass(["ss-note", a.value.me.voiceprint ? "ok" : "info"]),
                              "data-test": "mm-setup-voice-now"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(a.value.me.voiceprint ? "ri-checkbox-circle-line" : "ri-mic-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                " " + e.toDisplayString(a.value.me.voiceprint ? P.$t("{name} 的声纹已采集（重新录会覆盖）", { name: a.value.me.name }) : P.$t("{name} 还没有采集声纹", { name: a.value.me.name })) + " · " + e.toDisplayString(P.$t("全公司已采集 {a} / {b} 人", { a: a.value.voiceprints.collected, b: a.value.voiceprints.total })),
                                1
                                /* TEXT */
                              )
                            ],
                            2
                            /* CLASS */
                          ),
                          a.value.models.speaker ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", LB, [
                            ee[36] || (ee[36] = e.createElementVNode(
                              "i",
                              { class: "ri-alert-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(P.$t("还没有下载声纹模型：请先在第 1 步下载。")),
                              1
                              /* TEXT */
                            )
                          ])),
                          e.createElementVNode("label", FB, [
                            e.withDirectives(e.createElementVNode(
                              "input",
                              {
                                "onUpdate:modelValue": ee[18] || (ee[18] = (ie) => w.value = ie),
                                type: "checkbox",
                                "data-test": "mm-setup-consent"
                              },
                              null,
                              512
                              /* NEED_PATCH */
                            ), [
                              [e.vModelCheckbox, w.value]
                            ]),
                            e.createElementVNode(
                              "span",
                              null,
                              e.toDisplayString(P.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。")),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createVNode(zl, {
                            script: X.value,
                            disabled: f.value || !a.value.models.speaker,
                            onRecorded: ee[19] || (ee[19] = (ie) => C.value = ie),
                            onReset: ee[20] || (ee[20] = (ie) => C.value = null)
                          }, null, 8, ["script", "disabled"]),
                          e.createElementVNode("div", PB, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-btn primary",
                              disabled: f.value || !w.value || !C.value || !a.value.models.speaker,
                              "data-test": "mm-setup-voice-submit",
                              onClick: S
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(y.value === "voice" ? "ri-loader-4-line spin" : "ri-upload-2-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(P.$t("提交声纹")),
                                1
                                /* TEXT */
                              )
                            ], 8, OB),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              disabled: f.value || !w.value || !a.value.models.speaker,
                              "data-test": "mm-setup-voice-import",
                              onClick: G
                            }, e.toDisplayString(P.$t("改用已有的录音文件")), 9, UB)
                          ]),
                          M.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 1,
                              class: e.normalizeClass(["ss-note", M.value.ok ? "ok" : "danger"]),
                              "data-test": "mm-setup-voice-result"
                            },
                            e.toDisplayString(M.value.ok ? P.$t("声纹已采集（{s} 秒）", { s: M.value.seconds }) : e.unref(be)(M.value.error, P.$t("声纹采集失败"))),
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
                        e.createElementVNode("div", RB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(P.$t("大模型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            qB,
                            e.toDisplayString(P.$t("整理议题和决议、生成执行方案、写周报和项目总结，用的是应用里当前选的大模型（会议转写和声纹不用它，只在本机）。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn primary",
                            disabled: f.value,
                            "data-test": "mm-setup-llm-test",
                            onClick: ue
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(y.value === "llm" ? "ri-loader-4-line spin" : "ri-flashlight-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(P.$t("测试连接")),
                              1
                              /* TEXT */
                            )
                          ], 8, HB),
                          R.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 0,
                              class: e.normalizeClass(["ss-note", R.value.ok ? "ok" : "warn"]),
                              "data-test": "mm-setup-llm-result"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(R.value.ok ? "ri-checkbox-circle-line" : "ri-alert-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                " " + e.toDisplayString(R.value.ok ? P.$t("大模型可用：回复「{r}」，用时 {s} 秒", { r: R.value.reply, s: ((R.value.ms || 0) / 1e3).toFixed(1) }) : P.$t("没连上大模型：纪要整理和拆任务会按规则兜底，效果差很多。请到应用的「设置 → 模型」里选一个能用的模型，再回来测试。")),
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
                        e.createElementVNode("div", KB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(P.$t("配置完成情况")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("ul", WB, [
                            (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(n, (ie) => e.createElementVNode(
                                "li",
                                {
                                  key: ie.key,
                                  class: e.normalizeClass(D(ie.key))
                                },
                                [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(D(ie.key) === "done" ? "ri-checkbox-circle-fill" : "ri-error-warning-line")
                                    },
                                    null,
                                    2
                                    /* CLASS */
                                  ),
                                  e.createElementVNode(
                                    "strong",
                                    null,
                                    e.toDisplayString(ie.title),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "span",
                                    null,
                                    e.toDisplayString(k(ie.key)),
                                    1
                                    /* TEXT */
                                  ),
                                  D(ie.key) !== "done" ? (e.openBlock(), e.createElementBlock("button", {
                                    key: 0,
                                    type: "button",
                                    class: "ss-link",
                                    onClick: (ve) => Y(ie.key)
                                  }, e.toDisplayString(P.$t("去配置")), 9, GB)) : e.createCommentVNode("v-if", !0)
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
                            YB,
                            e.toDisplayString(P.$t("没配好的也可以先用，之后点右上角「配置引导」继续。")),
                            1
                            /* TEXT */
                          )
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : e.createCommentVNode("v-if", !0),
                    N.value ? (e.openBlock(), e.createElementBlock("p", JB, [
                      ee[37] || (ee[37] = e.createElementVNode(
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
        e.createElementVNode("footer", QB, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: o.value <= 0,
            "data-test": "mm-setup-prev",
            onClick: ee[21] || (ee[21] = (ie) => Y(i[o.value - 1]))
          }, e.toDisplayString(P.$t("上一步")), 9, XB),
          ee[38] || (ee[38] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          c.value !== "finish" && D(c.value) !== "done" ? (e.openBlock(), e.createElementBlock(
            "button",
            {
              key: 0,
              type: "button",
              class: "ss-link",
              "data-test": "mm-setup-skip",
              onClick: re
            },
            e.toDisplayString(P.$t("先跳过")),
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
              onClick: ee[22] || (ee[22] = (ie) => Y(i[o.value + 1]))
            },
            e.toDisplayString(P.$t("下一步")),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn primary",
            disabled: f.value,
            "data-test": "mm-setup-done",
            onClick: De
          }, e.toDisplayString(P.$t("完成")), 9, ZB))
        ])
      ])
    ], 8, N_));
  }
}), ew = /* @__PURE__ */ pe(xB, [["__scopeId", "data-v-9478ed7b"]]), tw = {
  class: "mm-wb",
  "data-test": "mm-workbench"
}, lw = { class: "mm-head" }, nw = { class: "mm-head__top" }, aw = { class: "mm-head__sub" }, ow = ["title"], sw = ["aria-expanded", "title"], rw = ["aria-label"], iw = ["disabled", "title"], cw = {
  key: 2,
  class: "ri-arrow-down-s-line"
}, dw = {
  key: 0,
  class: "mm-id__panel",
  "data-test": "mm-identity-panel"
}, mw = { class: "mm-id__tip" }, uw = ["placeholder"], pw = {
  key: 1,
  class: "mm-id__state"
}, vw = {
  key: 2,
  class: "mm-id__state danger"
}, kw = {
  key: 3,
  class: "mm-id__list"
}, gw = ["disabled", "data-test", "onClick"], yw = { class: "mm-id__name" }, fw = {
  key: 0,
  class: "mm-id__tag"
}, $w = {
  key: 0,
  class: "mm-id__state"
}, Nw = {
  class: "mm-tabs",
  role: "tablist"
}, Vw = ["aria-selected", "data-test", "onClick"], Ew = {
  key: 0,
  class: "mm-badge"
}, bw = {
  key: 0,
  class: "ss-note danger"
}, hw = {
  key: 1,
  class: "ss-note"
}, _w = {
  key: 0,
  class: "ss-note info mm-setup",
  "data-test": "mm-no-org"
}, Bw = ["disabled"], ww = {
  key: 1,
  class: "ss-note warn"
}, vl = "totalclaw:meeting-mgmt-tab:v1", Sw = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingMgmtWorkbenchView",
  setup(l) {
    const s = [
      { key: "home", title: t.t("首页") },
      { key: "meetings", title: t.t("会议") },
      { key: "tasks", title: t.t("任务") },
      { key: "projects", title: t.t("项目") },
      { key: "settings", title: t.t("系统设置") }
    ], n = $e.useNotificationStore(), i = ke, m = e.computed(() => i.value?.me ?? null), a = e.computed(() => Pe.value.tab), c = e.ref(""), o = e.ref(!1), d = e.ref(0), r = e.ref(null), N = e.reactive({}), f = e.ref(!1), y = e.computed(() => !!m.value?.isAdmin || (i.value?.settings.adminIds.length ?? 0) === 0), b = e.computed(() => !!i.value && (i.value.canSwitchIdentity ?? (y.value || !!tt.value))), B = e.computed(() => s.filter((L) => L.key !== "settings" || !!m.value?.isAdmin)), u = e.computed(() => `${m.value?.person?.id || "none"}:${d.value}`);
    function p(L) {
      const T = i.value?.badges;
      return T ? L === "home" ? T.home : L === "meetings" ? T.meetings : L === "tasks" ? T.tasks : 0 : 0;
    }
    function g(L, T) {
      N[L] = typeof T == "string" ? T : "";
    }
    const j = e.computed(() => {
      if (a.value === "settings") return t.t("管理员");
      const L = N[a.value];
      return L || (m.value?.isAdmin ? t.t("管理员") : t.t("项目成员"));
    }), z = e.ref(null), w = e.ref(!1), C = e.ref(""), M = e.ref(!1), R = e.ref(""), h = e.ref(!1), $ = e.ref({ depts: [], people: [] }), V = e.computed(() => Nl($.value, C.value)), E = e.computed(() => $.value.people.find((L) => L.id === tt.value)?.name || ""), A = (L) => (i.value?.settings.adminIds || []).includes(L);
    async function K() {
      if (b.value) {
        w.value = !0, C.value = "", M.value = !0, R.value = "";
        try {
          $.value = await Qe();
        } catch (L) {
          R.value = se.errorMessage(L);
        } finally {
          M.value = !1;
        }
      }
    }
    function J() {
      if (w.value) {
        w.value = !1;
        return;
      }
      K();
    }
    async function W(L) {
      if (!h.value) {
        if (L === m.value?.person?.id) {
          w.value = !1;
          return;
        }
        h.value = !0;
        try {
          await ne("identity.set", { personId: L }), await _e(), w.value = !1;
          const T = m.value?.person?.name || "";
          n.success(t.t("当前身份已切换为 {name}", { name: T }));
        } catch (T) {
          R.value = se.errorMessage(T), n.error(se.errorMessage(T));
        } finally {
          h.value = !1;
        }
      }
    }
    const I = e.ref(null), _ = e.ref(!1);
    function Q(L) {
      L.key === "Escape" && _.value && (_.value = !1);
    }
    function oe(L) {
      if (_.value && L.target instanceof Element && !I.value?.contains(L.target) && !L.target.closest(".mm-mob-modal") && (_.value = !1), !w.value) return;
      const T = z.value;
      T && L.target instanceof Node && T.contains(L.target) || (w.value = !1);
    }
    async function ce() {
      c.value = "";
      try {
        await _e();
      } catch (L) {
        c.value = se.errorMessage(L);
      }
    }
    async function U() {
      if (!o.value) {
        o.value = !0;
        try {
          await ne("demo.load"), Nt(), await _e(), d.value += 1, n.success(t.t("演示数据已载入"));
        } catch (L) {
          n.error(se.errorMessage(L));
        } finally {
          o.value = !1;
        }
      }
    }
    let F = null;
    function D() {
      F || (F = setTimeout(() => {
        F = null, _e().catch(() => {
        });
        try {
          r.value?.refresh?.();
        } catch {
        }
      }, 300));
    }
    const ae = e.computed(() => !!i.value && !m.value?.person && i.value.org.peopleCount > 0 && !!i.value.canSwitchIdentity);
    e.watch(() => i.value?.setupPending, (L) => {
      L && !Jt.value && (Jt.value = !0, f.value = !0);
    }, { immediate: !0 }), e.watch(ae, (L) => {
      L && (f.value = !0);
    }, { immediate: !0 });
    function k() {
      f.value = !1, Nt(), d.value += 1, n.success(t.t("配置已保存，可以开始使用了"));
    }
    e.watch(() => m.value, (L) => {
      L?.isAdmin && L.person?.id && Gl(L.person.id);
    }, { immediate: !0 }), e.watch(() => m.value?.person?.id, () => {
      for (const L of Object.keys(N)) delete N[L];
    }), e.watch([a, () => m.value?.isAdmin, i], () => {
      i.value && a.value === "settings" && !m.value?.isAdmin && dt("home");
    }), e.watch(a, (L) => {
      try {
        localStorage.setItem(vl, L);
      } catch {
      }
    });
    const x = Et.useRoute(), H = Et.useRouter();
    function de() {
      const L = x?.query || {}, T = Rl(L.mmOpen);
      if (!T) return;
      Ce(T);
      const Y = {};
      for (const [re, me] of Object.entries(L)) re !== "mmOpen" && re !== "mmN" && (Y[re] = me);
      try {
        Promise.resolve(H?.replace?.({ path: x.path, query: Y })).catch(() => {
        });
      } catch {
      }
    }
    e.watch(() => [x?.query?.mmOpen, x?.query?.mmN], de, { immediate: !0 });
    let X = null;
    return e.onMounted(() => {
      if (Pe.value.seq === 0)
        try {
          const L = localStorage.getItem(vl);
          L && s.some((T) => T.key === L) && L !== "home" && dt(L);
        } catch {
        }
      ce(), X = Re((L) => {
        L && (L.type === "changed" ? ((L.scope === "org" || L.scope === "all") && Nt(), D()) : L.type === "mobile" && i.value && (i.value = { ...i.value, mobile: { running: L.running, url: L.url } }));
      }), document.addEventListener("mousedown", oe), document.addEventListener("keydown", Q);
    }), e.onBeforeUnmount(() => {
      X?.(), F && clearTimeout(F), document.removeEventListener("mousedown", oe), document.removeEventListener("keydown", Q);
    }), (L, T) => (e.openBlock(), e.createElementBlock("div", tw, [
      e.createElementVNode("section", lw, [
        e.createElementVNode("div", nw, [
          e.createVNode(Ul),
          T[13] || (T[13] = e.createElementVNode(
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
            aw,
            e.toDisplayString(L.$t("会议 → 纪要 → 任务 → 跟进 → 归档，全流程闭环")),
            1
            /* TEXT */
          ),
          T[14] || (T[14] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          e.unref(i) ? (e.openBlock(), e.createElementBlock("span", {
            key: 0,
            class: e.normalizeClass(["mm-wecom", { on: e.unref(i).wecomConnected || e.unref(i).pushChannel === "webhook" }]),
            title: e.unref(i).wecomConnected ? L.$t("通讯录与消息卡片走企业微信") : e.unref(i).pushChannel === "webhook" ? L.$t("通知发到企微群（群机器人）") : L.$t("没有配置企业微信：通知只进系统内消息中心"),
            "data-test": "mm-wecom"
          }, e.toDisplayString(e.unref(i).wecomConnected ? L.$t("企微已连接") : e.unref(i).pushChannel === "webhook" ? L.$t("群机器人已连接") : L.$t("未连接企微")), 11, ow)) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 手机端：原来在首页底部的横条，收进这个按钮（点开是同一张卡：服务开关、地址、本人专属二维码） "),
          e.unref(i) ? (e.openBlock(), e.createElementBlock(
            "div",
            {
              key: 1,
              ref_key: "mobRoot",
              ref: I,
              class: "mm-mobbtn"
            },
            [
              e.createElementVNode("button", {
                type: "button",
                class: e.normalizeClass(["ss-btn sm", { on: _.value }]),
                "aria-expanded": _.value,
                title: e.unref(i).mobile?.running ? L.$t("手机页服务运行中，点开扫码") : L.$t("手机页服务未开启"),
                "data-test": "mm-mobile-toggle",
                onClick: T[0] || (T[0] = (Y) => _.value = !_.value)
              }, [
                T[9] || (T[9] = e.createElementVNode(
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
                    class: e.normalizeClass(["mm-mobbtn__dot", { on: e.unref(i).mobile?.running }]),
                    "aria-hidden": "true"
                  },
                  null,
                  2
                  /* CLASS */
                )
              ], 10, sw),
              _.value ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-mobbtn__panel",
                role: "dialog",
                "aria-label": L.$t("手机端"),
                "data-test": "mm-mobile-panel"
              }, [
                e.createVNode(Pl)
              ], 8, rw)) : e.createCommentVNode("v-if", !0)
            ],
            512
            /* NEED_PATCH */
          )) : e.createCommentVNode("v-if", !0),
          e.unref(i) && (m.value?.isAdmin || ae.value) ? (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn sm",
            "data-test": "mm-setup-open",
            onClick: T[1] || (T[1] = (Y) => f.value = !0)
          }, [
            T[10] || (T[10] = e.createElementVNode(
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
              ref: z,
              class: "mm-id"
            },
            [
              e.createElementVNode("button", {
                type: "button",
                class: e.normalizeClass(["mm-id__pill", { switchable: b.value }]),
                disabled: !e.unref(i),
                title: b.value ? L.$t("切换当前身份") : L.$t("只有管理员可以切换身份"),
                "data-test": "mm-identity",
                onClick: J
              }, [
                m.value?.person ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(j.value) + " · " + e.toDisplayString(m.value.person.name),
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
                b.value ? (e.openBlock(), e.createElementBlock("i", cw)) : e.createCommentVNode("v-if", !0)
              ], 10, iw),
              w.value ? (e.openBlock(), e.createElementBlock("div", dw, [
                e.createElementVNode(
                  "p",
                  mw,
                  e.toDisplayString(L.$t("切换后按这个人的角色显示按钮（管理员代办、演示用）")),
                  1
                  /* TEXT */
                ),
                e.unref(tt) && e.unref(tt) !== m.value?.person?.id && E.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "mm-id__back",
                  onClick: T[2] || (T[2] = (Y) => W(e.unref(tt)))
                }, [
                  T[11] || (T[11] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-go-back-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(L.$t("回到 {name}（管理员）", { name: E.value })),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": T[3] || (T[3] = (Y) => C.value = Y),
                  class: "mm-id__search",
                  type: "search",
                  placeholder: L.$t("搜索姓名")
                }, null, 8, uw), [
                  [e.vModelText, C.value]
                ]),
                M.value ? (e.openBlock(), e.createElementBlock("p", pw, [
                  T[12] || (T[12] = e.createElementVNode(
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
                ])) : R.value ? (e.openBlock(), e.createElementBlock(
                  "p",
                  vw,
                  e.toDisplayString(R.value),
                  1
                  /* TEXT */
                )) : (e.openBlock(), e.createElementBlock("div", kw, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(V.value, (Y) => (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      {
                        key: Y.id
                      },
                      [
                        e.createElementVNode(
                          "h5",
                          null,
                          e.toDisplayString(Y.name),
                          1
                          /* TEXT */
                        ),
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(Y.people, (re) => (e.openBlock(), e.createElementBlock("button", {
                            key: re.id,
                            type: "button",
                            class: e.normalizeClass(["mm-id__row", { on: re.id === m.value?.person?.id }]),
                            disabled: h.value,
                            "data-test": `mm-identity-${re.id}`,
                            onClick: (me) => W(re.id)
                          }, [
                            e.createElementVNode(
                              "span",
                              {
                                class: "mm-av",
                                style: e.normalizeStyle({ background: e.unref(fe)(re.name).color })
                              },
                              e.toDisplayString(e.unref(fe)(re.name).text),
                              5
                              /* TEXT, STYLE */
                            ),
                            e.createElementVNode(
                              "span",
                              yw,
                              e.toDisplayString(re.name),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(re.title || ""),
                              1
                              /* TEXT */
                            ),
                            A(re.id) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              fw,
                              e.toDisplayString(L.$t("管理员")),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0)
                          ], 10, gw))),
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
                    $w,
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
        e.createElementVNode("nav", Nw, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(B.value, (Y) => (e.openBlock(), e.createElementBlock("button", {
              key: Y.key,
              type: "button",
              role: "tab",
              class: e.normalizeClass(["mm-tab", { active: a.value === Y.key }]),
              "aria-selected": a.value === Y.key,
              "data-test": `mm-tab-${Y.key}`,
              onClick: (re) => e.unref(dt)(Y.key)
            }, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(Y.title),
                1
                /* TEXT */
              ),
              p(Y.key) ? (e.openBlock(), e.createElementBlock(
                "em",
                Ew,
                e.toDisplayString(p(Y.key)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ], 10, Vw))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      c.value && !e.unref(i) ? (e.openBlock(), e.createElementBlock("p", bw, [
        T[15] || (T[15] = e.createElementVNode(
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
            onClick: ce
          },
          e.toDisplayString(L.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.unref(i) ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.unref(i).org.peopleCount === 0 ? (e.openBlock(), e.createElementBlock("p", _w, [
            T[17] || (T[17] = e.createElementVNode(
              "i",
              { class: "ri-team-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(y.value ? L.$t("还没有组织人员：可在「系统设置 → 通讯录同步」同步企业微信通讯录，也可以先载入演示数据走一遍全流程。") : L.$t("还没有组织人员，请联系管理员同步通讯录。")),
              1
              /* TEXT */
            ),
            y.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn sm primary",
              disabled: o.value,
              "data-test": "mm-demo-load",
              onClick: U
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(o.value ? "ri-loader-4-line spin" : "ri-magic-line")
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
            ], 8, Bw)) : e.createCommentVNode("v-if", !0)
          ])) : m.value?.person ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", ww, [
            T[18] || (T[18] = e.createElementVNode(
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
                onClick: K
              },
              e.toDisplayString(L.$t("选择身份")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])),
          (e.openBlock(), e.createElementBlock("div", {
            key: u.value,
            class: "mm-body"
          }, [
            m.value?.person ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                a.value === "home" ? (e.openBlock(), e.createBlock(
                  wo,
                  {
                    key: 0,
                    ref_key: "tabRef",
                    ref: r,
                    onRole: T[4] || (T[4] = (Y) => g("home", Y))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : a.value === "meetings" ? (e.openBlock(), e.createBlock(
                  fp,
                  {
                    key: 1,
                    ref_key: "tabRef",
                    ref: r,
                    onRole: T[5] || (T[5] = (Y) => g("meetings", Y))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : a.value === "tasks" ? (e.openBlock(), e.createBlock(
                  dg,
                  {
                    key: 2,
                    ref_key: "tabRef",
                    ref: r,
                    onRole: T[6] || (T[6] = (Y) => g("tasks", Y))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : a.value === "projects" ? (e.openBlock(), e.createBlock(
                  y1,
                  {
                    key: 3,
                    ref_key: "tabRef",
                    ref: r,
                    onRole: T[7] || (T[7] = (Y) => g("projects", Y))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : e.createCommentVNode("v-if", !0)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.createCommentVNode("v-if", !0),
            a.value === "settings" ? (e.openBlock(), e.createBlock(
              Mh,
              {
                key: 1,
                ref_key: "tabRef",
                ref: r
              },
              null,
              512
              /* NEED_PATCH */
            )) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock("p", hw, [
        T[16] || (T[16] = e.createElementVNode(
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
      f.value ? (e.openBlock(), e.createBlock(ew, {
        key: 3,
        onClose: T[8] || (T[8] = (Y) => f.value = !1),
        onDone: k
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Cw = /* @__PURE__ */ pe(Sw, [["__scopeId", "data-v-af0caf2f"]]), Gt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:pinyin-pro"];
if (!Gt) throw new Error("宿主模块未就绪：npm:pinyin-pro");
Gt.default;
const Dw = /* @__PURE__ */ Ol({
  __proto__: null
}, [Gt]);
export {
  Cw as default
};
