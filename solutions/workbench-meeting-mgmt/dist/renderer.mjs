function xt(n, v) {
  for (var l = 0; l < v.length; l++) {
    const m = v[l];
    if (typeof m != "string" && !Array.isArray(m)) {
      for (const f in m)
        if (f !== "default" && !(f in n)) {
          const s = Object.getOwnPropertyDescriptor(m, f);
          s && Object.defineProperty(n, f, s.get ? s : {
            enumerable: !0,
            get: () => m[f]
          });
        }
    }
  }
  return Object.freeze(Object.defineProperty(n, Symbol.toStringTag, { value: "Module" }));
}
const e = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue"];
if (!e) throw new Error("宿主模块未就绪：npm:vue");
e.default;
const t = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/i18n.ts"];
if (!t) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/i18n.ts");
t.default;
const ue = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/stores/notification.ts"];
if (!ue) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/stores/notification.ts");
ue.default;
const jt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/PageBackButton.vue"];
if (!jt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/PageBackButton.vue");
const el = jt.default, ft = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/ipcPlain.ts"];
if (!ft) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/ipcPlain.ts");
ft.default;
const le = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts"];
if (!le) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts");
le.default;
async function J(n, v) {
  const l = window.electronAPI?.workbenches?.meetingMgmt;
  if (!l?.invoke) throw new Error(t.t("泰途会议智能管理接口不可用，请重启应用"));
  return l.invoke(n, ft.toPlain(v ?? {}));
}
function Ce(n) {
  const v = window.electronAPI?.workbenches?.meetingMgmt;
  return v?.onEvent ? v.onEvent(n) : () => {
  };
}
const _e = {
  contacts: "https://work.weixin.qq.com/wework_admin/frame#contacts",
  apps: "https://work.weixin.qq.com/wework_admin/frame#apps",
  profile: "https://work.weixin.qq.com/wework_admin/frame#profile",
  webhookDoc: "https://developer.work.weixin.qq.com/document/path/91770"
};
function Ee(n) {
  if (!n) return;
  const v = window.electronAPI;
  typeof v?.openExternal == "function" ? v.openExternal(n) : typeof v?.shell?.openExternal == "function" ? v.shell.openExternal(n) : window.open(n, "_blank", "noopener");
}
const ie = e.ref(null), _t = e.ref(!1);
async function ve() {
  const n = await J("boot");
  return ie.value = n, n;
}
const tt = e.ref(""), he = e.ref({ tab: "home", seq: 0 });
function Ne(n) {
  he.value = { tab: n, seq: he.value.seq + 1 };
}
const mt = e.ref("");
function tl(n) {
  mt.value = n, Ne("settings");
}
function fe(n) {
  const v = n.kind === "task" ? "tasks" : n.kind === "meeting" || n.kind === "meeting_plan" ? "meetings" : "projects";
  he.value = { tab: v, link: n, seq: he.value.seq + 1 };
}
const rt = {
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
}, zt = [
  { key: "upload", label: t.t("上传"), statuses: ["pending_upload"] },
  { key: "process", label: t.t("处理"), statuses: ["processing", "failed", "pending_assign"] },
  { key: "confirm", label: t.t("发言确认"), statuses: ["pending_confirm"] },
  { key: "review", label: t.t("终审"), statuses: ["pending_review"] },
  { key: "final", label: t.t("定稿"), statuses: ["finalized", "ended"] },
  { key: "plan", label: t.t("方案"), statuses: ["pending_owner", "plan_confirm"] },
  { key: "dispatched", label: t.t("已派发"), statuses: ["dispatched"] }
];
function ll(n) {
  const v = zt.findIndex((l) => l.statuses.includes(n));
  return v < 0 ? 0 : v;
}
const ut = {
  offline: t.t("线下"),
  tencent: t.t("腾讯会议"),
  zoom: t.t("Zoom")
}, We = {
  to_accept: t.t("待接收"),
  not_started: t.t("未开始"),
  in_progress: t.t("进行中"),
  done: t.t("已完成"),
  cancelled: t.t("已取消")
};
function Et(n) {
  return n ? n.stage === "review" ? t.t("异议处理中 · 待复核") : n.stage === "dept_reply" ? t.t("异议处理中 · 待部门回应") : n.stage === "arbitration" ? t.t("异议处理中 · 待裁决") : "" : "";
}
const pt = {
  content: t.t("任务内容"),
  time: t.t("时间节点"),
  requirement: t.t("执行要求")
}, lt = {
  active: t.t("进行中"),
  closing: t.t("结项中"),
  archived: t.t("已归档")
}, nl = {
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
  retry_process: t.t("处理失败")
}, al = {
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
  retry_process: t.t("去重试")
}, ol = {
  speech_confirm: t.t("发言待确认"),
  speech_remind: t.t("发言确认催办"),
  minutes_review: t.t("纪要待终审"),
  minutes_final: t.t("正式纪要已生成"),
  plan_confirm: t.t("方案待确认"),
  task_new: t.t("新任务待接收"),
  task_progress_remind: t.t("进度更新提醒"),
  task_due_remind: t.t("到期提醒"),
  task_overdue: t.t("逾期提醒"),
  objection_review: t.t("异议待复核"),
  plan_adjusted: t.t("调整后方案待确认"),
  arbitration: t.t("待裁决"),
  arbitration_result: t.t("裁决结果"),
  progress_report: t.t("进度汇总报告"),
  summary_review: t.t("总结报告待审核"),
  project_archived: t.t("项目已归档"),
  task_done: t.t("任务已完成"),
  task_progress: t.t("进度更新")
}, Bt = ["#e05a8a", "#3b82f6", "#f59e0b", "#8b5cf6", "#ef4444", "#0ea5a4", "#16a34a", "#6366f1", "#d97706", "#0284c7"];
function de(n) {
  const v = String(n || "?");
  let l = 0;
  for (const m of v) l = l * 31 + m.charCodeAt(0) >>> 0;
  return { text: v.slice(0, 1), color: Bt[l % Bt.length] };
}
const Nt = (n) => n && /^\d{4}-\d{2}-\d{2}$/.test(n) ? n.slice(5) : n || "-";
function vt(n) {
  if (!n) return "-";
  const v = new Date(n), l = (m) => String(m).padStart(2, "0");
  return `${v.getFullYear()}-${l(v.getMonth() + 1)}-${l(v.getDate())}`;
}
function De(n) {
  const v = Math.max(0, Math.floor(n || 0)), l = Math.floor(v / 3600), m = Math.floor(v % 3600 / 60), f = v % 60, s = (a) => String(a).padStart(2, "0");
  return l ? `${l}:${s(m)}:${s(f)}` : `${s(m)}:${s(f)}`;
}
function sl(n, v = Date.now()) {
  if (!n) return "";
  const l = v - n;
  if (l < 6e4) return t.t("刚刚");
  if (l < 36e5) return t.t("{n} 分钟前", { n: Math.floor(l / 6e4) });
  const m = new Date(n), f = (i) => String(i).padStart(2, "0"), s = new Date(v), a = new Date(v - 864e5), c = `${f(m.getHours())}:${f(m.getMinutes())}`;
  return m.toDateString() === s.toDateString() ? t.t("今天 {t}", { t: c }) : m.toDateString() === a.toDateString() ? t.t("昨天 {t}", { t: c }) : `${f(m.getMonth() + 1)}-${f(m.getDate())} ${c}`;
}
const kt = e.ref(!1), dt = e.ref(""), Lt = "totalclaw:meeting-mgmt-operator:v1";
function rl() {
  try {
    return localStorage.getItem(Lt) || "";
  } catch {
    return "";
  }
}
const Pe = e.ref(rl());
function il(n) {
  Pe.value = n;
  try {
    localStorage.setItem(Lt, n);
  } catch {
  }
}
let Ue = null;
function je(n = !1) {
  if (!n && Ue && Date.now() - Ue.at < 3e4) return Ue.data;
  const v = J("people.list").then((l) => ({ depts: l?.depts ?? [], people: l?.people ?? [] }));
  return Ue = { at: Date.now(), data: v }, v.catch(() => {
    Ue = null;
  }), v;
}
function et() {
  Ue = null;
}
function Ft(n, v = "", l) {
  const m = v.trim().toLowerCase(), f = n.people.filter((i) => !i.left && !0 && (!m || i.name.toLowerCase().includes(m) || (i.title || "").toLowerCase().includes(m))), s = [], a = /* @__PURE__ */ new Set();
  for (const i of n.depts) {
    const k = f.filter((N) => N.deptId === i.id);
    a.add(i.id), k.length && s.push({ id: i.id, name: i.name, people: k });
  }
  const c = f.filter((i) => !a.has(i.deptId));
  return c.length && s.push({ id: "", name: t.t("其他"), people: c }), s;
}
const be = (n) => String(n).padStart(2, "0");
function we(n) {
  if (!n) return "-";
  const v = new Date(n);
  return `${v.getFullYear()}-${be(v.getMonth() + 1)}-${be(v.getDate())} ${be(v.getHours())}:${be(v.getMinutes())}`;
}
function Pt(n) {
  if (!n) return "-";
  const v = new Date(n);
  return `${be(v.getMonth() + 1)}-${be(v.getDate())}`;
}
function nt(n) {
  const v = new Date(n);
  return `${v.getFullYear()}-${be(v.getMonth() + 1)}-${be(v.getDate())}`;
}
function cl(n) {
  const v = new Date(n);
  return `${nt(n)}T${be(v.getHours())}:${be(v.getMinutes())}`;
}
function dl(n) {
  const v = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(n || "");
  return v ? new Date(+v[1], +v[2] - 1, +v[3], +v[4], +v[5]).getTime() : NaN;
}
function ml(n) {
  const v = Number(n) || 0;
  return v >= 1024 ** 3 ? `${(v / 1024 ** 3).toFixed(2)} GB` : v >= 1024 ** 2 ? `${(v / 1024 ** 2).toFixed(1)} MB` : v >= 1024 ? `${Math.round(v / 1024)} KB` : `${v} B`;
}
function ul(n) {
  const v = Math.round(Number(n) || 0);
  if (!v) return "";
  const l = Math.max(1, Math.round(v / 60));
  return l < 60 ? t.t("{n} 分钟", { n: l }) : t.t("{h} 小时 {m} 分", { h: Math.floor(l / 60), m: be(l % 60) });
}
function pl(n) {
  const v = Math.max(0, Math.floor(n / 1e3));
  if (v < 60) return t.t("{n} 秒", { n: v });
  const l = Math.floor(v / 60);
  return l < 60 ? t.t("{m} 分 {s} 秒", { m: l, s: v % 60 }) : t.t("{h} 小时 {m} 分", { h: Math.floor(l / 60), m: be(l % 60) });
}
function vl(n) {
  return n >= 5 && n < 11 ? t.t("早上好") : n >= 11 && n < 13 ? t.t("中午好") : n >= 13 && n < 18 ? t.t("下午好") : t.t("晚上好");
}
const kl = () => [t.t("周日"), t.t("周一"), t.t("周二"), t.t("周三"), t.t("周四"), t.t("周五"), t.t("周六")];
function St(n, v = Date.now()) {
  const l = /^(\d{4})-(\d{2})-(\d{2})$/.exec(n || "");
  if (!l) return { day: "", md: n || "-" };
  const m = `${l[2]}-${l[3]}`;
  if (n === nt(v)) return { day: t.t("今天"), md: m };
  if (n === nt(v + 864e5)) return { day: t.t("明天"), md: m };
  const f = new Date(+l[1], +l[2] - 1, +l[3]).getDay();
  return { day: kl()[f], md: m };
}
const Ke = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
function yl(n) {
  const v = n + 1;
  let l = !1;
  try {
    l = String(t.i18n.global.locale.value || "zh-CN") === "zh-CN";
  } catch {
    l = !0;
  }
  if (!l) return String(v);
  const m = Ke[10];
  return v <= 10 ? Ke[v] : v < 20 ? m + Ke[v - 10] : v < 100 ? Ke[Math.floor(v / 10)] + m + (v % 10 ? Ke[v % 10] : "") : String(v);
}
const Vt = {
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
}, Oe = {
  extract: t.t("提取音轨"),
  transcribe: t.t("转写"),
  diarize: t.t("识别发言人"),
  parse: t.t("解析文字记录"),
  organize: t.t("AI 整理纪要"),
  done: t.t("处理完成")
}, Dt = {
  audio: t.t("录音"),
  video: t.t("录屏"),
  transcript: t.t("文字记录")
};
function wt(n, v) {
  const l = Array.isArray(n) ? n : [], m = {
    all: l.length,
    meeting: l.filter((a) => a.group === "meeting").length,
    task: l.filter((a) => a.group === "task").length,
    project: l.filter((a) => a.group === "project").length
  }, f = v === "all" ? l : l.filter((a) => a.group === v), s = (a) => f.filter((c) => c.urgency === a).sort((c, i) => (c.at || 0) - (i.at || 0));
  return { counts: m, urgent: s("urgent"), today: s("today"), week: s("week") };
}
function gl(n) {
  if (!n) return "";
  const v = n.me?.person?.name;
  if (v && (n.projects || []).some((m) => m.ownerName === v)) return t.t("项目负责人");
  const l = new Set((n.todos || []).map((m) => m.type));
  return l.has("arbitrate") || l.has("review_report") ? t.t("项目负责人") : l.has("review_minutes") || l.has("assign_speaker") || l.has("decide_tasks") || l.has("assign_owner") || l.has("retry_process") ? t.t("主持人") : l.has("confirm_plan") || l.has("review_objection") ? t.t("任务负责人") : l.has("accept_task") || l.has("update_progress") || l.has("dept_reply") ? t.t("部门负责人") : l.has("confirm_speech") ? t.t("发言人") : n.me?.isAdmin ? t.t("管理员") : t.t("项目成员");
}
function fl(n, v) {
  if (!n) return "";
  const l = n.meeting.status;
  return n.my.isPlanOwner && (l === "plan_confirm" || l === "dispatched") ? t.t("任务负责人") : n.my.isHost ? t.t("主持人") : n.my.isPlanOwner ? t.t("任务负责人") : n.my.isSpeaker ? t.t("发言人") : v && n.meeting.attendeeIds.includes(v) ? t.t("参会人") : t.t("项目成员");
}
function Re(n, v) {
  return n.speakers.find((l) => l.label === v)?.personId;
}
function it(n, v) {
  const l = Re(n.meeting, v);
  return l && n.names[l] ? n.names[l].name : t.t("未识别 {label}", { label: v });
}
function Ge(n, v, l) {
  if (n.my.myLabels.includes(v)) return !0;
  const m = Re(n.meeting, v);
  return !!l && m === l;
}
function El(n, v) {
  const l = n.meeting;
  return l.status !== "pending_confirm" || !l.segments.some((f) => Ge(n, f.speakerLabel, v)) ? !1 : n.my.isHost ? (v ? l.confirmations.find((f) => f.personId === v) : void 0)?.status === "pending" : !0;
}
function Nl(n, v, l = 2) {
  const m = n.meeting.segments.map((s, a) => ({ s, idx: a })).sort((s, a) => s.s.start - a.s.start || s.idx - a.idx).map((s) => s.s), f = /* @__PURE__ */ new Map();
  for (let s = 0; s < m.length; s++) {
    const a = m[s];
    if (!Ge(n, a.speakerLabel, v)) continue;
    const c = [];
    for (let i = s - 1; i >= 0 && c.length < l; i--) {
      const k = m[i];
      if (Ge(n, k.speakerLabel, v)) break;
      c.unshift(k);
    }
    c.length && f.set(a.id, c);
  }
  return f;
}
function Vl(n) {
  const v = n.meeting, l = new Map(v.segments.map((c) => [c.id, c])), m = /* @__PURE__ */ new Set(), f = [], s = (c) => {
    const i = [];
    for (const k of c) {
      const N = l.get(k);
      if (!N) continue;
      const u = it(n, N.speakerLabel);
      i.includes(u) || i.push(u);
    }
    return i;
  };
  for (const c of v.topics || []) {
    const i = (c.segmentIds || []).filter((k) => l.has(k) && !m.has(k));
    i.forEach((k) => m.add(k)), f.push({ id: c.id, title: c.title, segmentIds: i, speakers: s(i) });
  }
  const a = v.segments.filter((c) => !m.has(c.id)).sort((c, i) => c.start - i.start).map((c) => c.id);
  return a.length && f.push({ id: "__rest", title: f.length ? t.t("其他发言") : t.t("全部发言"), segmentIds: a, speakers: s(a) }), f;
}
function $l(n, v) {
  const l = n?.log?.length ? n.log[n.log.length - 1].at : void 0;
  return Math.max(v || 0, l || 0, n?.startedAt || 0) || void 0;
}
const bl = 10 * 6e4, Ut = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:qrcode"];
if (!Ut) throw new Error("宿主模块未就绪：npm:qrcode");
const Ot = Ut.default;
function Le(n) {
  return !!n.objection && n.objection.stage !== "resolved";
}
function hl(n) {
  if (Le(n)) {
    const v = n.objection.stage;
    if (v === "review") return t.t("待复核");
    if (v === "dept_reply") return t.t("待部门回应");
    if (v === "arbitration") return t.t("待裁决");
  }
  return We[n.status] ?? n.status;
}
function _l(n) {
  return Le(n) ? Et(n.objection) : We[n.status] ?? n.status;
}
function Rt(n) {
  if (Le(n)) return "bad";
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
function Bl(n) {
  return n.status === "done" || n.status === "cancelled" ? "done" : n.status === "to_accept" || Le(n) ? "action" : "doing";
}
function Ct(n) {
  const v = (l) => l.status === "done" || l.status === "cancelled" ? 1 : 0;
  return [...n].sort((l, m) => v(l) - v(m) || +!!m.overdue - +!!l.overdue || String(l.due || "9999").localeCompare(String(m.due || "9999")) || String(l.title).localeCompare(String(m.title)));
}
function Sl(n, v) {
  if (v === "status")
    return [
      { key: "action", title: t.t("需要处理") },
      { key: "doing", title: t.t("进行中") },
      { key: "done", title: t.t("已完成") }
    ].map((f) => ({ key: f.key, title: f.title, tasks: Ct(n.filter((s) => Bl(s) === f.key)), collapsedByDefault: f.key === "done" })).filter((f) => f.tasks.length > 0);
  const l = /* @__PURE__ */ new Map();
  for (const m of n) {
    const f = v === "project" ? m.projectId : m.deptId, s = (v === "project" ? m.projectName : m.deptName) || t.t("未分类"), a = l.get(f) ?? { title: s, tasks: [] };
    a.tasks.push(m), l.set(f, a);
  }
  return [...l.entries()].map(([m, f]) => ({ key: m, title: f.title, tasks: Ct(f.tasks), collapsedByDefault: !1 })).sort((m, f) => m.title.localeCompare(f.title, "zh-CN"));
}
function Dl(n, v) {
  const l = v.trim().toLowerCase();
  return l ? n.filter((m) => [m.title, m.meetingTitle, m.deptName, m.assigneeName, m.ownerName, m.projectName, m.standard].some((f) => String(f || "").toLowerCase().includes(l))) : n;
}
function Be(n) {
  const v = Number(n);
  return Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : 0;
}
function $t(n, v) {
  return v > 0 ? Be(n / v * 100) : 0;
}
const Ve = (n) => String(n).padStart(2, "0");
function Se(n, v = !1) {
  if (!n) return "—";
  const l = new Date(n), m = `${l.getFullYear()}-${Ve(l.getMonth() + 1)}-${Ve(l.getDate())} ${Ve(l.getHours())}:${Ve(l.getMinutes())}`;
  return v ? `${m}:${Ve(l.getSeconds())}` : m;
}
function He(n) {
  if (!n) return "";
  const v = new Date(n);
  return `${Ve(v.getMonth() + 1)}-${Ve(v.getDate())} ${Ve(v.getHours())}:${Ve(v.getMinutes())}`;
}
function yt(n) {
  if (!n) return "";
  const v = new Date(n);
  return `${Ve(v.getMonth() + 1)}-${Ve(v.getDate())}`;
}
function wl(n = Date.now()) {
  const v = new Date(n);
  return `${v.getFullYear()}-${Ve(v.getMonth() + 1)}-${Ve(v.getDate())}`;
}
function gt(n, v, l = "") {
  if (!v) return l;
  const m = n?.[v];
  return m ? typeof m == "string" ? m : m.name || l || v : l || v;
}
const Cl = /* @__PURE__ */ new Set([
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
function Tl(n) {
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
    default:
      return n.action;
  }
}
function Il(n) {
  return (n ?? []).filter((v) => Cl.has(v.action)).sort((v, l) => l.at - v.at);
}
function Ml(n) {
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
function Al(n, v) {
  const l = {}, m = n.title.trim(), f = n.standard.trim(), s = n.due.trim();
  return m && m !== v.title && (l.title = m), f && f !== v.standard && (l.standard = f), s && s !== v.due && (l.due = s), Object.keys(l).length ? l : void 0;
}
function jl(n) {
  return { title: n.title, standard: n.standard, due: n.objection?.suggestedDue || n.due };
}
function zl(n, v) {
  return v?.review || v?.reply || v?.escalate || v?.arbitrate || Le(n) ? "objection" : "detail";
}
function Ll(n, v, l, m = {}) {
  return v ? m.arbitrate ? t.t("项目负责人") : m.review ? t.t("任务负责人") : m.accept || m.object || m.progress || m.complete || m.change || m.reply || m.escalate || n.assigneeId === v ? t.t("部门负责人") : (n.ownerIds?.length ? n.ownerIds : [n.ownerId]).includes(v) ? t.t("任务负责人") : l && l === v ? t.t("项目负责人") : t.t("项目成员") : "";
}
function Fl(n, v) {
  return !n || !v ? "" : n.ownerId === v ? t.t("项目负责人") : n.memberIds.includes(v) ? t.t("项目成员") : "";
}
const qt = ["active", "closing", "archived"];
function Pl(n) {
  const v = qt.indexOf(n);
  return v < 0 ? 0 : v;
}
function Ul(n) {
  return n === "active" ? "brand" : n === "closing" ? "warn" : "muted";
}
function Me(n, v = [], l = {}) {
  if (n.kind === "objection") {
    const s = v.find((a) => a.id === n.id)?.objection?.stage === "arbitration" && l.canArbitrate ? t.t("去裁决") : t.t("去处理");
    return { chip: t.t("异议"), tone: "warn", action: s, link: { kind: "task", id: n.id } };
  }
  if (n.kind === "meeting") return { chip: t.t("会议"), tone: "brand", action: t.t("查看"), link: { kind: "meeting", id: n.id } };
  const m = v.find((f) => f.id === n.id)?.overdue;
  return { chip: m ? t.t("逾期") : t.t("未完成"), tone: m ? "bad" : "", action: t.t("查看"), link: { kind: "task", id: n.id } };
}
function Tt(n) {
  const v = n ?? [], l = new Set(v.filter((m) => m.kind === "objection").map((m) => m.id));
  return v.filter((m) => !(m.kind === "task" && l.has(m.id)));
}
function Ol(n) {
  return n ? n.kind === "project" ? { projectId: n.id, tab: "overview" } : n.kind === "project_summary" ? { projectId: n.id, tab: "summary" } : n.kind === "report" ? n.anchor ? { projectId: n.id, reportId: n.anchor, tab: "reports" } : { projectId: n.id, reportId: n.id, tab: "reports" } : null : null;
}
function Kt(n, v, l) {
  const m = Math.max(1, Math.ceil(n.length / l)), f = Math.min(Math.max(1, v), m);
  return { rows: n.slice((f - 1) * l, f * l), page: f, pages: m };
}
function at(n) {
  if (typeof n == "string") return n;
  if (n && typeof n == "object") {
    const v = n;
    for (const l of ["url", "link", "href"]) if (typeof v[l] == "string") return v[l];
  }
  return "";
}
function bt(n, v, l) {
  const m = l.trim().toLowerCase();
  return m ? [n.name, n.title, v].some((f) => String(f || "").toLowerCase().includes(m)) : !0;
}
async function ot(n) {
  const v = window.electronAPI;
  try {
    if (v?.writeClipboardText) {
      const l = await v.writeClipboardText(n);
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
function Rl(n) {
  if (!n) return "";
  const v = window.electronAPI?.getPathForFile;
  try {
    return (v ? v(n) : n.path) || "";
  } catch {
    return "";
  }
}
const ql = { class: "mm-mob__bar" }, Kl = { class: "mm-mob__visual" }, Hl = ["title"], Wl = ["src", "alt"], Gl = {
  key: 1,
  class: "mm-mob__qr-ph"
}, Yl = {
  key: 1,
  class: "mm-mob__idle-ico",
  "aria-hidden": "true"
}, Jl = { class: "mm-mob__info" }, Ql = { class: "mm-mob__top" }, Zl = { class: "mm-mob__title" }, Xl = { class: "mm-mob__pill" }, xl = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, en = {
  key: 1,
  class: "muted"
}, tn = {
  key: 0,
  class: "mm-mob__pill info",
  "data-test": "mm-mobile-public"
}, ln = {
  key: 0,
  class: "mm-mob__desc"
}, nn = { class: "mm-mob__note" }, an = { class: "mm-mob__ops" }, on = ["disabled"], sn = ["disabled"], rn = {
  key: 0,
  class: "ss-note danger mm-mob__strip"
}, cn = {
  key: 1,
  class: "ss-note warn mm-mob__lan mm-mob__strip",
  "data-test": "mm-mobile-lan"
}, dn = { class: "mm-card__head" }, mn = ["disabled"], un = ["disabled"], pn = {
  key: 0,
  class: "ss-note danger"
}, vn = { class: "mm-mob__addr" }, kn = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, yn = {
  key: 1,
  class: "muted"
}, gn = {
  key: 1,
  class: "mm-mob__qr"
}, fn = ["src", "alt"], En = {
  key: 1,
  class: "mm-mob__qr-ph"
}, Nn = { class: "mm-mob__qr-text" }, Vn = { class: "mm-mob__qr-acts" }, $n = {
  key: 2,
  class: "ss-note warn mm-mob__lan",
  "data-test": "mm-mobile-lan"
}, bn = {
  key: 3,
  class: "ss-note info",
  "data-test": "mm-mobile-public"
}, hn = { class: "mm-mob__note" }, _n = { class: "mm-mob-modal__box" }, Bn = { class: "mm-mob-modal__head" }, Sn = ["src", "alt"], Dn = {
  key: 0,
  class: "mono"
}, wn = /* @__PURE__ */ e.defineComponent({
  __name: "MobileAccessCard",
  props: {
    compact: { type: Boolean }
  },
  setup(n) {
    const v = ue.useNotificationStore(), l = e.ref({ ...ie.value?.mobile ?? {}, running: !!ie.value?.mobile.running }), m = e.ref(!1), f = e.ref(""), s = e.ref(""), a = e.ref(""), c = e.ref(!1), i = e.computed(() => ie.value?.me?.person ?? null), k = e.computed(() => !!ie.value?.me?.isAdmin);
    async function N() {
      if (s.value = "", a.value = "", c.value = !1, !(!l.value.running || !i.value))
        try {
          const g = at(await J("mobile.link", {}));
          if (!g) return;
          s.value = g, a.value = await Ot.toDataURL(g, { margin: 1, width: 264 }).catch(() => "");
        } catch (g) {
          f.value = le.errorMessage(g);
        }
    }
    async function u() {
      try {
        const g = await J("mobile.status");
        g && (l.value = { ...g, running: !!g.running });
      } catch (g) {
        f.value = le.errorMessage(g);
      }
    }
    async function r(g) {
      m.value = !0, f.value = "";
      try {
        const B = await J(g ? "mobile.start" : "mobile.stop");
        B && typeof B == "object" && "running" in B ? l.value = { ...B, running: !!B.running } : await u(), v.success(g ? t.t("手机页服务已开启") : t.t("手机页服务已停止"));
      } catch (B) {
        f.value = le.errorMessage(B);
      } finally {
        m.value = !1;
      }
    }
    async function E() {
      s.value && await ot(s.value) && v.success(t.t("已复制专属链接"));
    }
    function D(g) {
      g.key === "Escape" && c.value && (c.value = !1);
    }
    e.watch(() => [l.value.running, l.value.url, i.value?.id], () => {
      N();
    });
    let o = null;
    return e.onMounted(() => {
      u().then(N), o = Ce((g) => {
        g.type === "mobile" && (l.value = { ...l.value, running: g.running, url: g.url }, ie.value && (ie.value.mobile = { ...ie.value.mobile, running: g.running, url: g.url }), u());
      }), document.addEventListener("keydown", D);
    }), e.onBeforeUnmount(() => {
      o?.(), document.removeEventListener("keydown", D);
    }), (g, B) => (e.openBlock(), e.createElementBlock(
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
            e.createElementVNode("div", ql, [
              e.createElementVNode("div", Kl, [
                l.value.running ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    a.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-mob__qr-btn",
                      title: g.$t("用手机扫码打开"),
                      onClick: B[0] || (B[0] = (L) => c.value = !0)
                    }, [
                      e.createElementVNode("img", {
                        src: a.value,
                        alt: g.$t("我的手机端专属链接二维码"),
                        width: "84",
                        height: "84",
                        "data-test": "mm-mobile-qr"
                      }, null, 8, Wl),
                      B[9] || (B[9] = e.createElementVNode(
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
                    ], 8, Hl)) : (e.openBlock(), e.createElementBlock("span", Gl, [...B[10] || (B[10] = [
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
                )) : (e.openBlock(), e.createElementBlock("span", Yl, [...B[11] || (B[11] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-smartphone-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])]))
              ]),
              e.createElementVNode("div", Jl, [
                e.createElementVNode("div", Ql, [
                  e.createElementVNode("span", Zl, [
                    B[12] || (B[12] = e.createElementVNode(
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
                      e.toDisplayString(g.$t("手机端")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", l.value.running ? "ok" : ""]),
                        "data-test": "mm-mobile-state"
                      },
                      e.toDisplayString(l.value.running ? g.$t("运行中") : g.$t("未开启")),
                      3
                      /* TEXT, CLASS */
                    )
                  ]),
                  e.createElementVNode("span", Xl, [
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(g.$t("局域网地址")),
                      1
                      /* TEXT */
                    ),
                    l.value.running && l.value.url ? (e.openBlock(), e.createElementBlock(
                      "b",
                      xl,
                      e.toDisplayString(l.value.url),
                      1
                      /* TEXT */
                    )) : (e.openBlock(), e.createElementBlock(
                      "b",
                      en,
                      e.toDisplayString(k.value ? g.$t("服务未开启") : g.$t("服务未开启，请管理员在首页开启")),
                      1
                      /* TEXT */
                    ))
                  ]),
                  l.value.publicBase && !(l.value.running && l.value.lanOnly) ? (e.openBlock(), e.createElementBlock("span", tn, [
                    B[13] || (B[13] = e.createElementVNode(
                      "i",
                      { class: "ri-global-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(g.$t("消息里的链接用外网地址：{url}", { url: l.value.publicBase })),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0)
                ]),
                l.value.running ? (e.openBlock(), e.createElementBlock("p", ln, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(g.$t("用手机扫码打开")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(i.value ? g.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: i.value.name }) : g.$t("当前身份无效，无法生成专属链接")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode(
                  "p",
                  nn,
                  e.toDisplayString(g.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("div", an, [
                l.value.running && s.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      "data-test": "mm-mobile-copy",
                      onClick: E
                    }, [
                      B[14] || (B[14] = e.createElementVNode(
                        "i",
                        { class: "ri-file-copy-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(g.$t("复制链接")),
                        1
                        /* TEXT */
                      )
                    ]),
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      "data-test": "mm-mobile-open",
                      onClick: B[1] || (B[1] = (L) => e.unref(Ee)(s.value))
                    }, [
                      B[15] || (B[15] = e.createElementVNode(
                        "i",
                        { class: "ri-external-link-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(g.$t("在浏览器打开")),
                        1
                        /* TEXT */
                      )
                    ])
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0),
                k.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 1 },
                  [
                    l.value.running ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: m.value,
                      "data-test": "mm-mobile-stop",
                      onClick: B[3] || (B[3] = (L) => r(!1))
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
                        e.toDisplayString(g.$t("停止服务")),
                        1
                        /* TEXT */
                      )
                    ], 8, sn)) : (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn primary sm",
                      disabled: m.value,
                      "data-test": "mm-mobile-start",
                      onClick: B[2] || (B[2] = (L) => r(!0))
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
                        e.toDisplayString(g.$t("开启手机页服务")),
                        1
                        /* TEXT */
                      )
                    ], 8, on))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ]),
            f.value ? (e.openBlock(), e.createElementBlock("p", rn, [
              B[16] || (B[16] = e.createElementVNode(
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
            l.value.running && l.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", cn, [
              B[17] || (B[17] = e.createElementVNode(
                "i",
                { class: "ri-wifi-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(g.$t("这是公司内网地址：手机要连公司 Wi-Fi（和这台电脑同一个网络）才能打开，用 4G 或在公司外面打不开。发到企业微信的消息里也会注明这一点。")) + " ",
                  1
                  /* TEXT */
                ),
                k.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(g.$t("要在外面也能打开，需要一个外网能访问到这台电脑的地址，填到 系统设置 → 企业微信 →「卡片跳转地址前缀」。")),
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
            e.createElementVNode("header", dn, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(g.$t("手机端")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", l.value.running ? "ok" : ""]),
                  "data-test": "mm-mobile-state"
                },
                e.toDisplayString(l.value.running ? g.$t("运行中") : g.$t("未开启")),
                3
                /* TEXT, CLASS */
              ),
              B[18] || (B[18] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              k.value ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  l.value.running ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-btn sm",
                    disabled: m.value,
                    "data-test": "mm-mobile-stop",
                    onClick: B[5] || (B[5] = (L) => r(!1))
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
                      e.toDisplayString(g.$t("停止服务")),
                      1
                      /* TEXT */
                    )
                  ], 8, un)) : (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn primary sm",
                    disabled: m.value,
                    "data-test": "mm-mobile-start",
                    onClick: B[4] || (B[4] = (L) => r(!0))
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
                      e.toDisplayString(g.$t("开启手机页服务")),
                      1
                      /* TEXT */
                    )
                  ], 8, mn))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            f.value ? (e.openBlock(), e.createElementBlock("p", pn, [
              B[19] || (B[19] = e.createElementVNode(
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
            e.createElementVNode("div", vn, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(g.$t("局域网地址")),
                1
                /* TEXT */
              ),
              l.value.running && l.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                kn,
                e.toDisplayString(l.value.url),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "b",
                yn,
                e.toDisplayString(k.value ? g.$t("服务未开启") : g.$t("服务未开启，请管理员在首页开启")),
                1
                /* TEXT */
              ))
            ]),
            l.value.running ? (e.openBlock(), e.createElementBlock("div", gn, [
              a.value ? (e.openBlock(), e.createElementBlock("img", {
                key: 0,
                src: a.value,
                alt: g.$t("我的手机端专属链接二维码"),
                width: "132",
                height: "132",
                "data-test": "mm-mobile-qr"
              }, null, 8, fn)) : (e.openBlock(), e.createElementBlock("span", En, [...B[20] || (B[20] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-loader-4-line spin" },
                  null,
                  -1
                  /* CACHED */
                )
              ])])),
              e.createElementVNode("div", Nn, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(g.$t("用手机扫码打开")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(i.value ? g.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: i.value.name }) : g.$t("当前身份无效，无法生成专属链接")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", Vn, [
                  s.value ? (e.openBlock(), e.createElementBlock(
                    "button",
                    {
                      key: 0,
                      type: "button",
                      class: "ss-link",
                      "data-test": "mm-mobile-copy",
                      onClick: E
                    },
                    e.toDisplayString(g.$t("复制链接")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  s.value ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-link",
                    "data-test": "mm-mobile-open",
                    onClick: B[6] || (B[6] = (L) => e.unref(Ee)(s.value))
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(g.$t("在浏览器打开")) + " ",
                      1
                      /* TEXT */
                    ),
                    B[21] || (B[21] = e.createElementVNode(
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
            l.value.running && l.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", $n, [
              B[22] || (B[22] = e.createElementVNode(
                "i",
                { class: "ri-wifi-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(g.$t("这是公司内网地址：手机要连公司 Wi-Fi（和这台电脑同一个网络）才能打开，用 4G 或在公司外面打不开。发到企业微信的消息里也会注明这一点。")) + " ",
                  1
                  /* TEXT */
                ),
                k.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(g.$t("要在外面也能打开，需要一个外网能访问到这台电脑的地址，填到 系统设置 → 企业微信 →「卡片跳转地址前缀」。")),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ])) : l.value.publicBase ? (e.openBlock(), e.createElementBlock("p", bn, [
              B[23] || (B[23] = e.createElementVNode(
                "i",
                { class: "ri-global-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(g.$t("消息里的链接用外网地址：{url}", { url: l.value.publicBase })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "p",
              hn,
              e.toDisplayString(g.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
              1
              /* TEXT */
            )
          ],
          64
          /* STABLE_FRAGMENT */
        )),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          c.value && a.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            class: "mm-mob-modal",
            role: "dialog",
            "aria-modal": "true",
            onClick: B[8] || (B[8] = e.withModifiers((L) => c.value = !1, ["self"]))
          }, [
            e.createElementVNode("div", _n, [
              e.createElementVNode("div", Bn, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(g.$t("用手机扫码打开")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("button", {
                  type: "button",
                  class: "mm-mob-modal__close",
                  onClick: B[7] || (B[7] = (L) => c.value = !1)
                }, [...B[24] || (B[24] = [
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
                src: a.value,
                alt: g.$t("我的手机端专属链接二维码"),
                width: "220",
                height: "220"
              }, null, 8, Sn),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(i.value ? g.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: i.value.name }) : ""),
                1
                /* TEXT */
              ),
              l.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                Dn,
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
}), ce = (n, v) => {
  const l = n.__vccOpts || n;
  for (const [m, f] of v)
    l[m] = f;
  return l;
}, Ht = /* @__PURE__ */ ce(wn, [["__scopeId", "data-v-7e7127bb"]]), Cn = {
  class: "mm-home",
  "data-test": "mm-home"
}, Tn = {
  key: 0,
  class: "ss-note danger"
}, In = {
  key: 1,
  class: "ss-note"
}, Mn = {
  key: 0,
  class: "ss-note danger mm-home__push",
  "data-test": "mm-home-push-failed"
}, An = { class: "mm-card mm-hello" }, jn = { class: "mm-hello__text" }, zn = { "data-test": "mm-home-brief" }, Ln = {
  key: 0,
  class: "bad"
}, Fn = { class: "mm-hello__counts" }, Pn = { class: "mm-home__primary" }, Un = {
  class: "mm-card mm-todos",
  "data-test": "mm-home-todos"
}, On = { class: "mm-card__head" }, Rn = { class: "mm-chips" }, qn = ["data-test", "onClick"], Kn = {
  key: 0,
  class: "mm-empty"
}, Hn = {
  key: 1,
  class: "mm-todos__list"
}, Wn = { class: "mm-group__lbl" }, Gn = { class: "mm-group__n" }, Yn = ["data-test", "onClick"], Jn = { class: "mm-todo__tag" }, Qn = { class: "mm-todo__main" }, Zn = { key: 0 }, Xn = ["onClick"], xn = {
  class: "mm-card mm-card--notices",
  "data-test": "mm-home-notices"
}, ea = { class: "mm-card__head" }, ta = {
  key: 0,
  class: "mm-tag bad"
}, la = ["disabled"], na = {
  key: 0,
  class: "mm-empty"
}, aa = ["data-test", "onClick"], oa = { class: "mm-notices__body" }, sa = { class: "mm-notices__top" }, ra = { key: 0 }, ia = { class: "mm-home__bento" }, ca = {
  class: "mm-card",
  "data-test": "mm-home-mytasks"
}, da = { class: "mm-card__head" }, ma = {
  key: 0,
  class: "mm-empty"
}, ua = {
  key: 1,
  class: "mm-mytasks"
}, pa = ["data-test", "onClick"], va = { class: "mm-mytasks__day" }, ka = { class: "mm-mytasks__body" }, ya = { class: "mm-mytasks__bar" }, ga = { class: "mm-bar" }, fa = { class: "mm-mytasks__pct" }, Ea = {
  key: 0,
  class: "mm-tag bad"
}, Na = {
  key: 1,
  class: "mm-tag warn"
}, Va = {
  class: "mm-card",
  "data-test": "mm-home-projects"
}, $a = { class: "mm-card__head" }, ba = {
  key: 0,
  class: "mm-empty"
}, ha = {
  key: 1,
  class: "mm-rows"
}, _a = ["onClick"], Ba = {
  key: 0,
  class: "bad"
}, Sa = {
  class: "mm-card",
  "data-test": "mm-home-meetings"
}, Da = { class: "mm-card__head" }, wa = {
  key: 0,
  class: "mm-empty mm-empty--row"
}, Ca = { class: "mm-empty__msg" }, Ta = {
  key: 1,
  class: "mm-rows"
}, Ia = ["onClick"], Ma = { class: "mm-row__main" }, xe = "", Aa = /* @__PURE__ */ e.defineComponent({
  __name: "HomeTab",
  emits: ["role"],
  setup(n, { expose: v, emit: l }) {
    const m = l, f = [
      { key: "all", title: t.t("全部") },
      { key: "meeting", title: t.t("会议") },
      { key: "task", title: t.t("任务") },
      { key: "project", title: t.t("项目") }
    ], s = [
      { key: "urgent", title: t.t("紧急") },
      { key: "today", title: t.t("今天") },
      { key: "week", title: t.t("本周") }
    ], a = e.ref(null), c = e.ref(""), i = e.ref(!1), k = e.ref("all"), N = e.ref(!1), u = e.ref(!1), r = e.ref([]), E = e.computed(() => ie.value?.me ?? a.value?.me ?? null), D = e.computed(() => ie.value?.me?.isAdmin && ie.value?.pushFailed || 0), o = e.computed(() => vl((/* @__PURE__ */ new Date()).getHours())), g = e.computed(() => wt(a.value?.todos ?? [], "all")), B = e.computed(() => wt(a.value?.todos ?? [], k.value)), L = e.computed(() => g.value.today.length), A = e.computed(() => {
      const O = g.value.urgent.length, h = L.value;
      let p;
      O && h ? p = t.t("今天有 {urgent}、{n} 件需在今天完成的事项", { urgent: xe, n: h }) : O ? p = t.t("今天有 {urgent}的事项", { urgent: xe }) : h ? p = t.t("今天有 {n} 件需在今天完成的事项", { n: h }) : p = t.t("今天没有紧急或需要今天完成的事项");
      const d = p.indexOf(xe);
      return d < 0 ? { before: p, red: "", after: "" } : { before: p.slice(0, d), red: t.t("{n} 件紧急", { n: O }), after: p.slice(d + xe.length) };
    }), C = e.computed(() => B.value.urgent.length + B.value.today.length + B.value.week.length), T = e.computed(() => u.value ? r.value : (a.value?.notices ?? []).slice(0, 5)), F = e.computed(() => (a.value?.projects ?? []).some((O) => O.status === "active"));
    function X(O) {
      return O.type === "update_progress" && O.urgency === "urgent" ? t.t("任务逾期") : nl[O.type] || O.type;
    }
    const M = (O) => Math.max(0, Math.min(100, Math.round(Number(O) || 0)));
    async function z() {
      try {
        a.value = await J("home.get"), c.value = "", u.value && (r.value = await J("notice.list", {}));
      } catch (O) {
        c.value = le.errorMessage(O);
      }
    }
    async function y() {
      if (u.value) {
        u.value = !1;
        return;
      }
      try {
        r.value = await J("notice.list", {}), u.value = !0;
      } catch (O) {
        c.value = le.errorMessage(O);
      }
    }
    async function _() {
      i.value = !0;
      try {
        await J("notice.read", { all: !0 }), await z();
      } catch (O) {
        c.value = le.errorMessage(O);
      } finally {
        i.value = !1;
      }
    }
    async function b(O) {
      if (!O.read)
        try {
          await J("notice.read", { ids: [O.id] });
        } catch {
        }
      fe(O.link);
    }
    function q() {
      kt.value = !0, Ne("meetings");
    }
    return e.watch(() => gl(a.value), (O) => {
      O && m("role", O);
    }, { immediate: !0 }), e.onMounted(() => {
      z();
    }), v({ refresh: z }), (O, h) => (e.openBlock(), e.createElementBlock("div", Cn, [
      c.value ? (e.openBlock(), e.createElementBlock("p", Tn, [
        h[9] || (h[9] = e.createElementVNode(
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
            onClick: z
          },
          e.toDisplayString(O.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      !a.value && !c.value ? (e.openBlock(), e.createElementBlock("p", In, [
        h[10] || (h[10] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(O.$t("正在加载首页…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      a.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          D.value ? (e.openBlock(), e.createElementBlock("p", Mn, [
            h[11] || (h[11] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(O.$t("有 {n} 条企微通知没发出去，相关的人可能没收到卡片（系统内消息照常有）", { n: D.value })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "button",
              {
                type: "button",
                class: "ss-link",
                onClick: h[0] || (h[0] = (p) => e.unref(tl)("wecom"))
              },
              e.toDisplayString(O.$t("查看并重发")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 问候与核心指标 "),
          e.createElementVNode("section", An, [
            e.createElementVNode("div", jn, [
              e.createElementVNode(
                "h2",
                null,
                e.toDisplayString(O.$t("{greet}，{name}", { greet: o.value, name: a.value.greetingName || E.value?.person?.name || "" })),
                1
                /* TEXT */
              ),
              e.createElementVNode("p", zn, [
                e.createTextVNode(
                  e.toDisplayString(A.value.before),
                  1
                  /* TEXT */
                ),
                A.value.red ? (e.openBlock(), e.createElementBlock(
                  "b",
                  Ln,
                  e.toDisplayString(A.value.red),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                e.createTextVNode(
                  e.toDisplayString(A.value.after),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode("div", Fn, [
              e.createElementVNode(
                "div",
                {
                  class: e.normalizeClass(["mm-count", { brand: a.value.counts.todos > 0, zero: !a.value.counts.todos }])
                },
                [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(a.value.counts.todos),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(O.$t("待处理")),
                    1
                    /* TEXT */
                  )
                ],
                2
                /* CLASS */
              ),
              e.createElementVNode(
                "div",
                {
                  class: e.normalizeClass(["mm-count", { warn: a.value.counts.dueToday > 0, zero: !a.value.counts.dueToday }]),
                  role: "button",
                  tabindex: "0",
                  onClick: h[1] || (h[1] = (p) => e.unref(Ne)("tasks")),
                  onKeydown: h[2] || (h[2] = e.withKeys((p) => e.unref(Ne)("tasks"), ["enter"]))
                },
                [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(a.value.counts.dueToday),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(O.$t("今日到期")),
                    1
                    /* TEXT */
                  )
                ],
                34
                /* CLASS, NEED_HYDRATION */
              ),
              e.createElementVNode(
                "div",
                {
                  class: e.normalizeClass(["mm-count", { bad: a.value.counts.overdue > 0, zero: !a.value.counts.overdue }]),
                  role: "button",
                  tabindex: "0",
                  onClick: h[3] || (h[3] = (p) => e.unref(Ne)("tasks")),
                  onKeydown: h[4] || (h[4] = e.withKeys((p) => e.unref(Ne)("tasks"), ["enter"]))
                },
                [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(a.value.counts.overdue),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(O.$t("逾期")),
                    1
                    /* TEXT */
                  )
                ],
                34
                /* CLASS, NEED_HYDRATION */
              ),
              e.createElementVNode(
                "div",
                {
                  class: e.normalizeClass(["mm-count", { unread: a.value.counts.unread > 0, zero: !a.value.counts.unread }])
                },
                [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(a.value.counts.unread),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(O.$t("未读通知")),
                    1
                    /* TEXT */
                  )
                ],
                2
                /* CLASS */
              )
            ])
          ]),
          e.createCommentVNode(" 第一工作区：待我处理（主） + 通知（辅），等高并排 "),
          e.createElementVNode("div", Pn, [
            e.createCommentVNode(" 待我处理 "),
            e.createElementVNode("section", Un, [
              e.createElementVNode("header", On, [
                h[12] || (h[12] = e.createElementVNode(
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
                  e.toDisplayString(O.$t("待我处理")),
                  1
                  /* TEXT */
                ),
                h[13] || (h[13] = e.createElementVNode(
                  "span",
                  { class: "mm-grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode("div", Rn, [
                  (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(f, (p) => e.createElementVNode("button", {
                      key: p.key,
                      type: "button",
                      class: e.normalizeClass(["mm-chip", { on: k.value === p.key }]),
                      "data-test": `mm-todo-filter-${p.key}`,
                      onClick: (d) => k.value = p.key
                    }, [
                      e.createTextVNode(
                        e.toDisplayString(p.title) + " ",
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(B.value.counts[p.key]),
                        1
                        /* TEXT */
                      )
                    ], 10, qn)),
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ]),
              C.value ? (e.openBlock(), e.createElementBlock("div", Hn, [
                (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(s, (p) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    {
                      key: p.key
                    },
                    [
                      B.value[p.key].length ? (e.openBlock(), e.createElementBlock(
                        "div",
                        {
                          key: 0,
                          class: e.normalizeClass(["mm-group", p.key])
                        },
                        [
                          e.createElementVNode(
                            "span",
                            Wn,
                            e.toDisplayString(p.title),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "span",
                            Gn,
                            e.toDisplayString(B.value[p.key].length),
                            1
                            /* TEXT */
                          ),
                          h[15] || (h[15] = e.createElementVNode(
                            "i",
                            { class: "mm-group__line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          p.key === "week" ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: "ss-link",
                            "data-test": "mm-week-toggle",
                            onClick: h[5] || (h[5] = (d) => N.value = !N.value)
                          }, [
                            e.createTextVNode(
                              e.toDisplayString(N.value ? O.$t("收起") : O.$t("展开")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(N.value ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
                              },
                              null,
                              2
                              /* CLASS */
                            )
                          ])) : e.createCommentVNode("v-if", !0)
                        ],
                        2
                        /* CLASS */
                      )) : e.createCommentVNode("v-if", !0),
                      p.key !== "week" || N.value ? (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        e.renderList(B.value[p.key], (d) => (e.openBlock(), e.createElementBlock("article", {
                          key: d.id,
                          class: e.normalizeClass(["mm-todo", { urgent: d.urgency === "urgent" }]),
                          "data-test": `mm-todo-${d.id}`,
                          onClick: (U) => e.unref(fe)(d.link)
                        }, [
                          e.createElementVNode(
                            "span",
                            Jn,
                            e.toDisplayString(X(d)),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("div", Qn, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(d.title),
                              1
                              /* TEXT */
                            ),
                            d.subtitle ? (e.openBlock(), e.createElementBlock(
                              "small",
                              Zn,
                              e.toDisplayString(d.subtitle),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0)
                          ]),
                          d.hint ? (e.openBlock(), e.createElementBlock(
                            "span",
                            {
                              key: 0,
                              class: e.normalizeClass(["mm-todo__hint", d.urgency])
                            },
                            e.toDisplayString(d.hint),
                            3
                            /* TEXT, CLASS */
                          )) : e.createCommentVNode("v-if", !0),
                          e.createElementVNode("button", {
                            type: "button",
                            class: e.normalizeClass(["mm-btn", d.urgency === "urgent" ? "primary" : "soft"]),
                            onClick: e.withModifiers((U) => e.unref(fe)(d.link), ["stop"])
                          }, e.toDisplayString(e.unref(al)[d.type]), 11, Xn)
                        ], 10, Yn))),
                        128
                        /* KEYED_FRAGMENT */
                      )) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))),
                  64
                  /* STABLE_FRAGMENT */
                ))
              ])) : (e.openBlock(), e.createElementBlock("p", Kn, [
                h[14] || (h[14] = e.createElementVNode(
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
                  e.toDisplayString(O.$t("暂无待办")),
                  1
                  /* TEXT */
                )
              ]))
            ]),
            e.createCommentVNode(" 通知 "),
            e.createElementVNode("section", xn, [
              e.createElementVNode("header", ea, [
                h[16] || (h[16] = e.createElementVNode(
                  "span",
                  {
                    class: "mm-card__ico bad",
                    "aria-hidden": "true"
                  },
                  [
                    e.createElementVNode("i", { class: "ri-notification-3-line" })
                  ],
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "h3",
                  null,
                  e.toDisplayString(O.$t("通知")),
                  1
                  /* TEXT */
                ),
                a.value.counts.unread ? (e.openBlock(), e.createElementBlock(
                  "span",
                  ta,
                  e.toDisplayString(O.$t("{n} 未读", { n: a.value.counts.unread })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                h[17] || (h[17] = e.createElementVNode(
                  "span",
                  { class: "mm-grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                u.value && a.value.counts.unread ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "ss-link",
                  disabled: i.value,
                  "data-test": "mm-notice-readall",
                  onClick: _
                }, e.toDisplayString(O.$t("全部标为已读")), 9, la)) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-link",
                  "data-test": "mm-notice-all",
                  onClick: y
                }, [
                  e.createTextVNode(
                    e.toDisplayString(u.value ? O.$t("收起") : O.$t("全部")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(u.value ? "ri-arrow-up-s-line" : "ri-arrow-right-s-line")
                    },
                    null,
                    2
                    /* CLASS */
                  )
                ])
              ]),
              T.value.length ? (e.openBlock(), e.createElementBlock(
                "ul",
                {
                  key: 1,
                  class: e.normalizeClass(["mm-notices", { all: u.value }])
                },
                [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(T.value, (p) => (e.openBlock(), e.createElementBlock("li", {
                      key: p.id,
                      class: e.normalizeClass({ unread: !p.read }),
                      "data-test": `mm-notice-${p.id}`,
                      onClick: (d) => b(p)
                    }, [
                      h[19] || (h[19] = e.createElementVNode(
                        "i",
                        {
                          class: "mm-dot",
                          "aria-hidden": "true"
                        },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createElementVNode("div", oa, [
                        e.createElementVNode("div", sa, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(p.title || e.unref(ol)[p.type]),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "time",
                            null,
                            e.toDisplayString(e.unref(sl)(p.at)),
                            1
                            /* TEXT */
                          )
                        ]),
                        p.summary ? (e.openBlock(), e.createElementBlock(
                          "small",
                          ra,
                          e.toDisplayString(p.summary),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])
                    ], 10, aa))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ],
                2
                /* CLASS */
              )) : (e.openBlock(), e.createElementBlock("p", na, [
                h[18] || (h[18] = e.createElementVNode(
                  "i",
                  {
                    class: "ri-mail-check-line",
                    "aria-hidden": "true"
                  },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(O.$t("暂无通知")),
                  1
                  /* TEXT */
                )
              ]))
            ])
          ]),
          e.createCommentVNode(" 第二工作区：三栏平铺（我的任务 / 我参与的项目 / 最近会议），拒绝向下堆叠 "),
          e.createElementVNode("div", ia, [
            e.createCommentVNode(" 我的任务 · 本周截止 "),
            e.createElementVNode("section", ca, [
              e.createElementVNode("header", da, [
                h[21] || (h[21] = e.createElementVNode(
                  "span",
                  {
                    class: "mm-card__ico warn",
                    "aria-hidden": "true"
                  },
                  [
                    e.createElementVNode("i", { class: "ri-calendar-todo-line" })
                  ],
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "h3",
                  null,
                  e.toDisplayString(O.$t("我的任务 · 本周截止")),
                  1
                  /* TEXT */
                ),
                h[22] || (h[22] = e.createElementVNode(
                  "span",
                  { class: "mm-grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-link",
                  onClick: h[6] || (h[6] = (p) => e.unref(Ne)("tasks"))
                }, [
                  e.createTextVNode(
                    e.toDisplayString(O.$t("全部任务")),
                    1
                    /* TEXT */
                  ),
                  h[20] || (h[20] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-right-s-line" },
                    null,
                    -1
                    /* CACHED */
                  ))
                ])
              ]),
              a.value.myTasksThisWeek.length ? (e.openBlock(), e.createElementBlock("ul", ua, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(a.value.myTasksThisWeek, (p) => (e.openBlock(), e.createElementBlock("li", {
                    key: p.id,
                    "data-test": `mm-mytask-${p.id}`,
                    onClick: (d) => e.unref(fe)({ kind: "task", id: p.id })
                  }, [
                    e.createElementVNode("div", va, [
                      e.createElementVNode(
                        "small",
                        null,
                        e.toDisplayString(e.unref(St)(p.due).day),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "b",
                        null,
                        e.toDisplayString(e.unref(St)(p.due).md),
                        1
                        /* TEXT */
                      )
                    ]),
                    e.createElementVNode("div", ka, [
                      e.createElementVNode(
                        "strong",
                        null,
                        e.toDisplayString(p.title),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("div", ya, [
                        e.createElementVNode("span", ga, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass({ bad: p.overdue }),
                              style: e.normalizeStyle({ width: `${M(p.percent)}%` })
                            },
                            null,
                            6
                            /* CLASS, STYLE */
                          )
                        ]),
                        e.createElementVNode(
                          "span",
                          fa,
                          e.toDisplayString(M(p.percent)) + "%",
                          1
                          /* TEXT */
                        ),
                        p.overdue ? (e.openBlock(), e.createElementBlock(
                          "span",
                          Ea,
                          e.toDisplayString(O.$t("逾期 {n} 天", { n: p.overdueDays })),
                          1
                          /* TEXT */
                        )) : p.objection ? (e.openBlock(), e.createElementBlock(
                          "span",
                          Na,
                          e.toDisplayString(e.unref(Et)(p.objection)),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])
                    ])
                  ], 8, pa))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : (e.openBlock(), e.createElementBlock("p", ma, [
                h[23] || (h[23] = e.createElementVNode(
                  "i",
                  {
                    class: "ri-calendar-check-line",
                    "aria-hidden": "true"
                  },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(O.$t("没有即将到期或逾期的任务")),
                  1
                  /* TEXT */
                )
              ]))
            ]),
            e.createCommentVNode(" 我参与的项目 "),
            e.createElementVNode("section", Va, [
              e.createElementVNode("header", $a, [
                h[25] || (h[25] = e.createElementVNode(
                  "span",
                  {
                    class: "mm-card__ico brand",
                    "aria-hidden": "true"
                  },
                  [
                    e.createElementVNode("i", { class: "ri-folder-3-line" })
                  ],
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "h3",
                  null,
                  e.toDisplayString(O.$t("我参与的项目")),
                  1
                  /* TEXT */
                ),
                h[26] || (h[26] = e.createElementVNode(
                  "span",
                  { class: "mm-grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-link",
                  onClick: h[7] || (h[7] = (p) => e.unref(Ne)("projects"))
                }, [
                  e.createTextVNode(
                    e.toDisplayString(O.$t("全部项目")),
                    1
                    /* TEXT */
                  ),
                  h[24] || (h[24] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-right-s-line" },
                    null,
                    -1
                    /* CACHED */
                  ))
                ])
              ]),
              a.value.projects.length ? (e.openBlock(), e.createElementBlock("ul", ha, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(a.value.projects, (p) => (e.openBlock(), e.createElementBlock("li", {
                    key: p.id,
                    onClick: (d) => e.unref(fe)({ kind: "project", id: p.id })
                  }, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(p.name),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", p.status === "active" ? "brand" : p.status === "closing" ? "warn" : ""])
                      },
                      e.toDisplayString(e.unref(lt)[p.status]),
                      3
                      /* TEXT, CLASS */
                    ),
                    h[28] || (h[28] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(O.$t("任务 {a}/{b}", { a: p.done, b: p.total })),
                      1
                      /* TEXT */
                    ),
                    p.overdue ? (e.openBlock(), e.createElementBlock(
                      "small",
                      Ba,
                      e.toDisplayString(O.$t("逾期 {n}", { n: p.overdue })),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0)
                  ], 8, _a))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : (e.openBlock(), e.createElementBlock("p", ba, [
                h[27] || (h[27] = e.createElementVNode(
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
                  e.toDisplayString(O.$t("还没有参与的项目")),
                  1
                  /* TEXT */
                )
              ]))
            ]),
            e.createCommentVNode(" 最近会议 "),
            e.createElementVNode("section", Sa, [
              e.createElementVNode("header", Da, [
                h[30] || (h[30] = e.createElementVNode(
                  "span",
                  {
                    class: "mm-card__ico ok",
                    "aria-hidden": "true"
                  },
                  [
                    e.createElementVNode("i", { class: "ri-vidicon-line" })
                  ],
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "h3",
                  null,
                  e.toDisplayString(O.$t("最近会议")),
                  1
                  /* TEXT */
                ),
                h[31] || (h[31] = e.createElementVNode(
                  "span",
                  { class: "mm-grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-link",
                  onClick: h[8] || (h[8] = (p) => e.unref(Ne)("meetings"))
                }, [
                  e.createTextVNode(
                    e.toDisplayString(O.$t("全部会议")),
                    1
                    /* TEXT */
                  ),
                  h[29] || (h[29] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-right-s-line" },
                    null,
                    -1
                    /* CACHED */
                  ))
                ])
              ]),
              a.value.recentMeetings.length ? (e.openBlock(), e.createElementBlock("ul", Ta, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(a.value.recentMeetings, (p) => (e.openBlock(), e.createElementBlock("li", {
                    key: p.id,
                    onClick: (d) => e.unref(fe)({ kind: "meeting", id: p.id })
                  }, [
                    e.createElementVNode("div", Ma, [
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
                        e.toDisplayString(p.projectName) + " · " + e.toDisplayString(e.unref(Pt)(p.time)),
                        1
                        /* TEXT */
                      )
                    ]),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", e.unref(Vt)[p.status]])
                      },
                      e.toDisplayString(e.unref(rt)[p.status]),
                      3
                      /* TEXT, CLASS */
                    )
                  ], 8, Ia))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : (e.openBlock(), e.createElementBlock("div", wa, [
                e.createElementVNode("span", Ca, [
                  h[32] || (h[32] = e.createElementVNode(
                    "i",
                    {
                      class: "ri-mic-line",
                      "aria-hidden": "true"
                    },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(O.$t("还没有参加过会议")),
                    1
                    /* TEXT */
                  )
                ]),
                F.value ? (e.openBlock(), e.createElementBlock(
                  "button",
                  {
                    key: 0,
                    type: "button",
                    class: "mm-btn soft sm",
                    "data-test": "mm-home-new-meeting",
                    onClick: q
                  },
                  e.toDisplayString(O.$t("新建会议")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]))
            ])
          ]),
          e.createCommentVNode(" 手机端紧凑横条：扫码 + 链接 + 启停，收成单行不占侧栏 "),
          e.createVNode(Ht, { compact: "" })
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), ja = /* @__PURE__ */ ce(Aa, [["__scopeId", "data-v-ea93ab2f"]]), za = {
  class: "mm-up",
  "data-test": "mm-upload-panel"
}, La = {
  key: 0,
  class: "mm-up__zone"
}, Fa = ["disabled"], Pa = { class: "mm-up__formats" }, Ua = { class: "ss-muted" }, Oa = {
  key: 1,
  class: "ss-note"
}, Ra = { class: "mm-up__proc" }, qa = { class: "mm-up__stages" }, Ka = { class: "mm-up__bar" }, Ha = { class: "mm-up__line" }, Wa = {
  key: 0,
  class: "ss-muted"
}, Ga = {
  key: 1,
  class: "ss-muted"
}, Ya = {
  key: 0,
  class: "ss-note warn",
  "data-test": "mm-process-stalled"
}, Ja = {
  key: 1,
  class: "ss-muted"
}, Qa = {
  class: "ss-note danger",
  "data-test": "mm-process-failed"
}, Za = { class: "ss-actions" }, Xa = ["disabled"], xa = ["disabled"], eo = {
  key: 2,
  class: "ss-muted"
}, to = {
  key: 3,
  class: "ss-note danger"
}, lo = /* @__PURE__ */ e.defineComponent({
  __name: "UploadPanel",
  props: {
    detail: {},
    live: {},
    now: {},
    waitFrom: {}
  },
  emits: ["changed", "log", "wait"],
  setup(n, { emit: v }) {
    const l = n, m = v, f = ue.useNotificationStore(), s = e.ref(!1), a = e.ref(""), c = e.computed(() => l.detail.meeting), i = e.computed(() => l.detail.names[c.value.hostId]?.name || ""), k = e.computed(() => {
      const A = c.value.process;
      return l.live ? { stage: l.live.stage, progress: l.live.progress, text: l.live.text } : { stage: A?.stage || "extract", progress: A?.progress || 0, text: A?.log?.length ? A.log[A.log.length - 1].text : "" };
    }), N = e.computed(() => Math.max(0, Math.min(100, Math.round(k.value.progress || 0)))), u = e.computed(() => {
      const A = c.value.files || [];
      if (A.length && A.every((T) => T.kind === "transcript")) return ["parse", "organize"];
      const C = A.some((T) => T.kind === "video") ? ["extract", "transcribe", "diarize", "organize"] : ["transcribe", "diarize", "organize"];
      return C.includes(k.value.stage) ? C : ["extract", "transcribe", "diarize", "parse", "organize"];
    }), r = e.computed(() => Math.max(0, u.value.indexOf(k.value.stage))), E = e.computed(() => c.value.process?.startedAt || 0), D = e.computed(() => Math.max($l(c.value.process, l.live?.at) || 0, l.waitFrom || 0)), o = e.computed(() => !!D.value && l.now - D.value > bl), g = e.computed(() => Math.floor((l.now - D.value) / 6e4));
    async function B() {
      if (!s.value) {
        s.value = !0, a.value = "";
        try {
          await J("meeting.pickFiles", { id: c.value.id }) && f.success(t.t("文件已上传，开始处理")), m("changed");
        } catch (A) {
          a.value = le.errorMessage(A);
        } finally {
          s.value = !1;
        }
      }
    }
    async function L() {
      if (!s.value) {
        s.value = !0, a.value = "";
        try {
          await J("meeting.retry", { id: c.value.id }), m("changed");
        } catch (A) {
          a.value = le.errorMessage(A);
        } finally {
          s.value = !1;
        }
      }
    }
    return (A, C) => (e.openBlock(), e.createElementBlock("section", za, [
      e.createCommentVNode(" 待上传 "),
      c.value.status === "pending_upload" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          n.detail.my.isHost ? (e.openBlock(), e.createElementBlock("div", La, [
            C[3] || (C[3] = e.createElementVNode(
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
              e.toDisplayString(A.$t("上传会议录音、录屏或文字记录")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(A.$t("优先上传录音或录屏：系统按停顿切段转写，再和本场参会人的声纹比对，自动认出谁在说话。只有文字记录时，没有发言人标注的段落要你手动分配。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: s.value,
              "data-test": "mm-pick-files",
              onClick: B
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(s.value ? "ri-loader-4-line spin" : "ri-folder-open-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(s.value ? A.$t("正在拷入文件…") : A.$t("选择文件")),
                1
                /* TEXT */
              )
            ], 8, Fa),
            e.createElementVNode("ul", Pa, [
              e.createElementVNode("li", null, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(A.$t("录音")),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(A.$t("mp3、m4a、wav、aac、amr、flac、ogg、opus、wma 等")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("li", null, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(A.$t("录屏")),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(A.$t("mp4、mov、mkv、avi、flv、wmv、webm 等，自动提取音轨")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("li", null, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(A.$t("文字记录")),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(A.$t("txt、md、docx、srt、vtt、json，跳过转写，按参会昵称匹配员工")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode(
              "small",
              Ua,
              e.toDisplayString(A.$t("扩展名不认识的文件会先探测，有音轨就当录音处理；可以一次选多个文件。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("p", Oa, [
            C[4] || (C[4] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(A.$t("等待主持人 {name} 上传会议文件", { name: i.value })),
              1
              /* TEXT */
            )
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : c.value.status === "processing" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createCommentVNode(" 处理中 "),
          e.createElementVNode("div", Ra, [
            e.createElementVNode("ol", qa, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(u.value, (T, F) => (e.openBlock(), e.createElementBlock(
                  "li",
                  {
                    key: T,
                    class: e.normalizeClass({ done: F < r.value, cur: F === r.value })
                  },
                  [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(F < r.value ? "ri-checkbox-circle-fill" : F === r.value ? "ri-loader-4-line spin" : "ri-checkbox-blank-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(e.unref(Oe)[T]),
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
            e.createElementVNode("div", Ka, [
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
            e.createElementVNode("p", Ha, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(e.unref(Oe)[k.value.stage]) + " · " + e.toDisplayString(N.value) + "%",
                1
                /* TEXT */
              ),
              k.value.text ? (e.openBlock(), e.createElementBlock(
                "span",
                Wa,
                e.toDisplayString(k.value.text),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0),
              C[5] || (C[5] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              E.value ? (e.openBlock(), e.createElementBlock(
                "span",
                Ga,
                e.toDisplayString(A.$t("已用时 {t}", { t: e.unref(pl)(n.now - E.value) })),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            o.value ? (e.openBlock(), e.createElementBlock("p", Ya, [
              C[6] || (C[6] = e.createElementVNode(
                "i",
                { class: "ri-hourglass-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(A.$t("已经 {m} 分钟没有新进度。长录音转写较慢，可以继续等待；也可以看看处理日志。", { m: g.value })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: C[0] || (C[0] = (T) => m("wait"))
                },
                e.toDisplayString(A.$t("继续等待")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: C[1] || (C[1] = (T) => m("log"))
                },
                e.toDisplayString(A.$t("查看日志")),
                1
                /* TEXT */
              )
            ])) : (e.openBlock(), e.createElementBlock(
              "small",
              Ja,
              e.toDisplayString(A.$t("处理在后台进行，可以先去做别的事；完成后发言人会收到确认通知。")),
              1
              /* TEXT */
            ))
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : c.value.status === "failed" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 失败 "),
          e.createElementVNode("p", Qa, [
            C[7] || (C[7] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(A.$t("处理失败（{stage}）：{error}", { stage: e.unref(Oe)[c.value.process?.stage || "extract"], error: c.value.process?.error || A.$t("未知原因") })),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", Za, [
            n.detail.my.isHost ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              disabled: s.value,
              "data-test": "mm-retry",
              onClick: L
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(s.value ? "ri-loader-4-line spin" : "ri-restart-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(A.$t("重试")),
                1
                /* TEXT */
              )
            ], 8, Xa)) : e.createCommentVNode("v-if", !0),
            n.detail.my.isHost ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: s.value,
              onClick: B
            }, [
              C[8] || (C[8] = e.createElementVNode(
                "i",
                { class: "ri-folder-open-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(A.$t("换文件重新上传")),
                1
                /* TEXT */
              )
            ], 8, xa)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn ghost",
              onClick: C[2] || (C[2] = (T) => m("log"))
            }, [
              C[9] || (C[9] = e.createElementVNode(
                "i",
                { class: "ri-file-list-3-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(A.$t("查看处理日志")),
                1
                /* TEXT */
              )
            ]),
            n.detail.my.isHost ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "span",
              eo,
              e.toDisplayString(A.$t("等待主持人 {name} 重试", { name: i.value })),
              1
              /* TEXT */
            ))
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      a.value ? (e.openBlock(), e.createElementBlock("p", to, [
        C[10] || (C[10] = e.createElementVNode(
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
    ]));
  }
}), no = /* @__PURE__ */ ce(lo, [["__scopeId", "data-v-a1e2ccd7"]]), ao = ["data-test"], oo = ["aria-label", "data-test", "onClick"], so = ["data-test"], ro = { class: "mm-pss__name" }, io = { key: 0 }, co = ["aria-label", "aria-expanded", "aria-activedescendant", "placeholder", "disabled", "data-test"], mo = ["aria-label", "data-test"], uo = {
  key: 3,
  class: "ri-arrow-down-s-line mm-pss__caret",
  "aria-hidden": "true"
}, po = ["aria-multiselectable", "data-test"], vo = { class: "mm-pss-pop__group" }, ko = ["id", "aria-selected", "data-test", "onMouseenter", "onClick"], yo = { class: "mm-pss-pop__name" }, go = { key: 0 }, fo = { key: 1 }, Eo = {
  key: 2,
  class: "ri-check-line mm-pss-pop__check",
  "aria-hidden": "true"
}, No = {
  key: 0,
  class: "mm-pss-pop__empty"
}, Vo = /* @__PURE__ */ e.defineComponent({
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
  setup(n, { emit: v }) {
    const l = n, m = v, f = e.ref(null), s = e.ref(null), a = e.ref(null), c = e.ref(!1), i = e.ref(""), k = e.ref(0), N = e.ref(null), u = e.ref(!1), r = e.ref({}), E = `mm-pss-${Math.random().toString(36).slice(2, 9)}`, D = `${E}-list`, o = e.computed(() => l.placeholder || t.t("搜索姓名、拼音或部门")), g = e.computed(() => l.people ?? N.value ?? { depts: [], people: [] }), B = (I) => g.value.depts.find((G) => G.id === I)?.name || "";
    let L = null;
    const A = e.ref(!1);
    function C() {
      L || A.value || Promise.resolve().then(() => pb).then((I) => {
        L = I.pinyin, A.value = !0;
      }).catch(() => {
      });
    }
    const T = /* @__PURE__ */ new Map();
    function F(I) {
      if (A.value, !L || !/[㐀-鿿]/.test(I)) return "";
      const G = T.get(I);
      if (G !== void 0) return G;
      let ee = "";
      try {
        const se = L(I, { toneType: "none", type: "array" }).map((me) => String(me).toLowerCase());
        ee = `${se.join("")} ${se.map((me) => me[0] || "").join("")}`;
      } catch {
        ee = "";
      }
      return T.set(I, ee), ee;
    }
    function X(I, G, ee, se, me = "") {
      const ke = B(ee) || me, ge = de(G), Ie = l.hint?.(I) || "";
      return A.value, {
        value: I,
        label: G,
        sub: [ke, se].filter(Boolean).join(" · "),
        hint: Ie,
        initial: ge.text,
        color: ge.color,
        deptId: ee,
        search: `${G} ${ke} ${se || ""} ${F(G)}`.toLowerCase()
      };
    }
    const M = e.computed(() => {
      const I = l.only ? new Set(l.only) : null, G = new Set(l.exclude ?? []);
      return g.value.people.filter((ee) => !ee.left && (!I || I.has(ee.id)) && !G.has(ee.id)).map((ee) => X(ee.id, ee.name, ee.deptId, ee.title));
    }), z = e.computed(() => (l.extras ?? []).map((I) => {
      const G = de(I.label);
      return { value: I.value, label: I.label, sub: I.sub || "", hint: "", initial: G.text, color: G.color, deptId: "", search: `${I.label} ${I.sub || ""} ${F(I.label)}`.toLowerCase() };
    })), y = e.computed(() => {
      const I = new Set(l.exclude ?? []);
      return (l.pinned ?? []).filter((G) => !I.has(G)).map((G) => {
        const ee = g.value.people.find((me) => me.id === G);
        if (ee) return X(ee.id, ee.name, ee.deptId, ee.title);
        const se = l.names?.[G];
        return X(G, se?.name || G, "", void 0, se?.deptName || "");
      });
    });
    function _(I, G) {
      return G ? G.split(/\s+/).filter(Boolean).every((ee) => I.search.includes(ee)) : !0;
    }
    const b = e.computed(() => {
      const I = i.value.trim().toLowerCase(), G = [], ee = z.value.filter((ye) => _(ye, I));
      ee.length && G.push({ key: "__extras", label: l.extrasLabel || t.t("本场发言人"), options: ee });
      const se = y.value.filter((ye) => _(ye, I));
      se.length && G.push({ key: "__pinned", label: l.pinnedLabel || t.t("本场参会人"), options: se });
      const me = new Set(l.pinned ?? []), ke = M.value.filter((ye) => !me.has(ye.value) && _(ye, I)), ge = /* @__PURE__ */ new Set();
      for (const ye of g.value.depts) {
        ge.add(ye.id);
        const Ae = ke.filter((Fe) => Fe.deptId === ye.id);
        Ae.length && G.push({ key: ye.id, label: ye.name, options: Ae });
      }
      const Ie = ke.filter((ye) => !ge.has(ye.deptId));
      return Ie.length && G.push({ key: "__other", label: t.t("其他"), options: Ie }), G;
    }), q = e.computed(() => b.value.flatMap((I) => I.options)), O = e.computed(() => l.multiple ? l.values.filter(Boolean) : l.modelValue ? [l.modelValue] : []), h = (I) => O.value.includes(I), p = e.computed(() => l.multiple ? null : U(l.modelValue)), d = e.computed(() => O.value.map(U).filter((I) => !!I));
    function U(I) {
      return I ? z.value.find((G) => G.value === I) ?? y.value.find((G) => G.value === I) ?? M.value.find((G) => G.value === I) ?? (() => {
        const G = g.value.people.find((se) => se.id === I), ee = l.names?.[I];
        return G || ee ? X(I, G?.name || ee.name, G?.deptId || "", G?.title, ee?.deptName || "") : null;
      })() : null;
    }
    const x = (I) => `${E}-${I.value.replace(/[^A-Za-z0-9_-]/g, "_")}`;
    function R() {
      const I = f.value;
      if (!I) return;
      const G = I.getBoundingClientRect(), ee = window.innerHeight || 800, se = ee - G.bottom - 12, me = G.top - 12, ke = se < 220 && me > se, ge = Math.max(160, Math.min(340, ke ? me : se));
      r.value = {
        position: "fixed",
        left: `${Math.round(G.left)}px`,
        width: `${Math.round(Math.max(G.width, 260))}px`,
        maxHeight: `${Math.round(ge)}px`,
        ...ke ? { bottom: `${Math.round(ee - G.top + 4)}px` } : { top: `${Math.round(G.bottom + 4)}px` }
      };
    }
    function Y() {
      c.value && R();
    }
    function ae() {
      if (l.disabled || c.value) return;
      C(), !l.people && !N.value && !u.value && (u.value = !0, je().then((G) => {
        N.value = G;
      }).catch(() => {
      }).finally(() => {
        u.value = !1;
      })), i.value = "", c.value = !0;
      const I = q.value.findIndex((G) => h(G.value));
      k.value = I >= 0 ? I : 0, R(), window.addEventListener("scroll", Y, !0), window.addEventListener("resize", Y), e.nextTick(V);
    }
    function re() {
      c.value && (c.value = !1, i.value = "", window.removeEventListener("scroll", Y, !0), window.removeEventListener("resize", Y));
    }
    function H(I) {
      if (!l.disabled) {
        if (I.target !== s.value && I.preventDefault(), c.value && I.target !== s.value) {
          re();
          return;
        }
        s.value?.focus(), ae();
      }
    }
    function ne() {
      re();
    }
    function j(I) {
      if (!I) return;
      const G = O.value;
      G.includes(I) ? m("update:values", G.filter((ee) => ee !== I)) : (!l.max || G.length < l.max) && m("update:values", [...G, I]), i.value = "";
    }
    function $() {
      if (l.multiple) {
        m("update:values", []);
        return;
      }
      S("");
    }
    function S(I) {
      if (l.multiple) {
        j(I);
        return;
      }
      I !== l.modelValue && (m("update:modelValue", I), m("change", I)), re(), s.value?.blur();
    }
    function V() {
      const I = q.value[k.value];
      if (!I || !a.value) return;
      a.value.querySelector(`#${CSS.escape(x(I))}`)?.scrollIntoView?.({ block: "nearest" });
    }
    function W(I) {
      if (l.multiple && I.key === "Backspace" && !i.value && O.value.length) {
        j(O.value[O.value.length - 1]);
        return;
      }
      if (!c.value && (I.key === "ArrowDown" || I.key === "Enter")) {
        I.preventDefault(), ae();
        return;
      }
      if (!c.value) return;
      const G = q.value.length;
      if (I.key === "ArrowDown")
        I.preventDefault(), G && (k.value = (k.value + 1) % G), e.nextTick(V);
      else if (I.key === "ArrowUp")
        I.preventDefault(), G && (k.value = (k.value - 1 + G) % G), e.nextTick(V);
      else if (I.key === "Enter") {
        I.preventDefault();
        const ee = q.value[k.value];
        ee && S(ee.value);
      } else I.key === "Escape" ? (I.preventDefault(), I.stopPropagation(), re()) : I.key === "Tab" && re();
    }
    return e.watch(() => q.value.length, (I) => {
      k.value >= I && (k.value = Math.max(0, I - 1));
    }), e.watch(() => l.disabled, (I) => {
      I && re();
    }), e.onMounted(() => {
      !l.people && O.value.length && (u.value = !0, je().then((I) => {
        N.value = I;
      }).catch(() => {
      }).finally(() => {
        u.value = !1;
      }));
    }), e.onBeforeUnmount(re), (I, G) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        ref_key: "root",
        ref: f,
        class: e.normalizeClass(["mm-pss", { open: c.value, disabled: n.disabled, multi: n.multiple }]),
        onMousedown: H
      },
      [
        G[7] || (G[7] = e.createElementVNode(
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
          e.renderList(d.value, (ee) => (e.openBlock(), e.createElementBlock("span", {
            key: ee.value,
            class: "mm-pss__chip",
            "data-test": n.dataTest ? `${n.dataTest}-chip-${ee.value}` : void 0
          }, [
            e.createElementVNode(
              "span",
              {
                class: "mm-pss__av",
                style: e.normalizeStyle({ background: ee.color })
              },
              e.toDisplayString(ee.initial),
              5
              /* TEXT, STYLE */
            ),
            e.createTextVNode(
              e.toDisplayString(ee.label) + " ",
              1
              /* TEXT */
            ),
            n.disabled ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "mm-pss__chip-x",
              "aria-label": I.$t("移除 {name}", { name: ee.label }),
              "data-test": n.dataTest ? `${n.dataTest}-chip-x-${ee.value}` : void 0,
              onMousedown: G[0] || (G[0] = e.withModifiers(() => {
              }, ["prevent", "stop"])),
              onClick: (se) => j(ee.value)
            }, [...G[5] || (G[5] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 40, oo))
          ], 8, ao))),
          128
          /* KEYED_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0),
        !n.multiple && !c.value && p.value ? (e.openBlock(), e.createElementBlock("span", {
          key: 1,
          class: "mm-pss__value",
          "data-test": n.dataTest ? `${n.dataTest}-value` : void 0
        }, [
          e.createElementVNode(
            "span",
            {
              class: "mm-pss__av",
              style: e.normalizeStyle({ background: p.value.color })
            },
            e.toDisplayString(p.value.initial),
            5
            /* TEXT, STYLE */
          ),
          e.createElementVNode(
            "span",
            ro,
            e.toDisplayString(p.value.label),
            1
            /* TEXT */
          ),
          p.value.sub ? (e.openBlock(), e.createElementBlock(
            "small",
            io,
            e.toDisplayString(p.value.sub),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ], 8, so)) : e.createCommentVNode("v-if", !0),
        e.withDirectives(e.createElementVNode("input", {
          ref_key: "inputEl",
          ref: s,
          "onUpdate:modelValue": G[1] || (G[1] = (ee) => i.value = ee),
          class: e.normalizeClass(["mm-pss__input", { ghost: !n.multiple && !c.value && !!p.value }]),
          type: "text",
          role: "combobox",
          autocomplete: "off",
          spellcheck: "false",
          "aria-label": n.ariaLabel || o.value,
          "aria-expanded": c.value,
          "aria-autocomplete": "list",
          "aria-controls": D,
          "aria-activedescendant": c.value && q.value[k.value] ? x(q.value[k.value]) : void 0,
          placeholder: n.multiple ? O.value.length ? "" : o.value : !c.value && p.value ? "" : o.value,
          disabled: n.disabled,
          "data-test": n.dataTest,
          onFocus: ae,
          onInput: G[2] || (G[2] = (ee) => k.value = 0),
          onKeydown: W,
          onBlur: ne
        }, null, 42, co), [
          [e.vModelText, i.value]
        ]),
        n.clearable && O.value.length && !n.disabled ? (e.openBlock(), e.createElementBlock("button", {
          key: 2,
          type: "button",
          class: "mm-pss__clear",
          "aria-label": I.$t("清除"),
          "data-test": n.dataTest ? `${n.dataTest}-clear` : void 0,
          onMousedown: G[3] || (G[3] = e.withModifiers(() => {
          }, ["prevent", "stop"])),
          onClick: $
        }, [...G[6] || (G[6] = [
          e.createElementVNode(
            "i",
            { class: "ri-close-circle-fill" },
            null,
            -1
            /* CACHED */
          )
        ])], 40, mo)) : (e.openBlock(), e.createElementBlock("i", uo)),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          c.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            id: D,
            ref_key: "popEl",
            ref: a,
            class: "mm-pss-pop",
            role: "listbox",
            "aria-multiselectable": n.multiple || void 0,
            style: e.normalizeStyle(r.value),
            "data-test": n.dataTest ? `${n.dataTest}-list` : void 0,
            onMousedown: G[4] || (G[4] = e.withModifiers(() => {
            }, ["prevent"]))
          }, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(b.value, (ee) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: ee.key
                },
                [
                  e.createElementVNode(
                    "div",
                    vo,
                    e.toDisplayString(ee.label),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(ee.options, (se) => (e.openBlock(), e.createElementBlock("div", {
                      id: x(se),
                      key: se.value,
                      role: "option",
                      "aria-selected": h(se.value),
                      class: e.normalizeClass(["mm-pss-pop__opt", { active: q.value[k.value]?.value === se.value, sel: h(se.value) }]),
                      "data-test": n.dataTest ? `${n.dataTest}-opt-${se.value}` : void 0,
                      onMouseenter: (me) => k.value = q.value.indexOf(se),
                      onClick: (me) => S(se.value)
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
                        yo,
                        e.toDisplayString(se.label),
                        1
                        /* TEXT */
                      ),
                      se.sub ? (e.openBlock(), e.createElementBlock(
                        "small",
                        go,
                        e.toDisplayString(se.sub),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      se.hint ? (e.openBlock(), e.createElementBlock(
                        "em",
                        fo,
                        e.toDisplayString(se.hint),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      h(se.value) ? (e.openBlock(), e.createElementBlock("i", Eo)) : e.createCommentVNode("v-if", !0)
                    ], 42, ko))),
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
            q.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "div",
              No,
              e.toDisplayString(u.value ? I.$t("正在加载人员…") : i.value.trim() ? I.$t("没有找到「{q}」", { q: i.value.trim() }) : I.$t("没有可选的人员")),
              1
              /* TEXT */
            ))
          ], 44, po)) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      34
      /* CLASS, NEED_HYDRATION */
    ));
  }
}), Ye = /* @__PURE__ */ ce(Vo, [["__scopeId", "data-v-93b193b5"]]), $o = { class: "mm-sa__head" }, bo = { class: "ss-muted" }, ho = ["aria-expanded"], _o = {
  key: 0,
  class: "ss-note"
}, Bo = ["data-test"], So = { class: "mm-sa__who" }, Do = { class: "mm-sa__label" }, wo = { class: "mm-sa__sample" }, Co = ["src"], To = { class: "mm-sa__ops" }, Io = ["disabled", "data-test", "onClick"], Mo = { class: "ss-chip ok" }, Ao = ["onClick"], jo = ["disabled", "data-test", "onClick"], zo = {
  key: 2,
  class: "ss-chip warn"
}, Lo = {
  key: 0,
  class: "ss-note danger"
}, Fo = { class: "ss-muted" }, Po = /* @__PURE__ */ e.defineComponent({
  __name: "SpeakerAssignPanel",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(n, { emit: v }) {
    const l = n, m = v, f = e.ref(null), s = e.reactive({}), a = e.reactive({}), c = e.reactive({}), i = e.ref(""), k = e.ref(""), N = e.ref("");
    let u = !1;
    const r = e.computed(() => l.detail.meeting), E = e.computed(() => r.value.status !== "pending_assign"), D = e.ref(!E.value), o = e.computed(() => l.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(r.value.status)), g = e.ref({ depts: [], people: [] });
    e.onMounted(async () => {
      try {
        g.value = await je();
      } catch {
      }
    }), e.onBeforeUnmount(() => {
      u = !0, X();
    }), e.watch(() => r.value.id, () => {
      X(), Object.keys(s).forEach((y) => {
        delete s[y];
      }), Object.keys(a).forEach((y) => {
        delete a[y];
      }), Object.keys(c).forEach((y) => {
        delete c[y];
      }), k.value = "", N.value = "";
    });
    const B = e.computed(() => l.detail.names[r.value.hostId]?.name || ""), L = (y) => l.detail.names[y]?.name || y, A = e.computed(() => {
      const y = r.value.speakers.map((_) => {
        const b = r.value.segments.filter((h) => h.speakerLabel === _.label).sort((h, p) => h.start - p.start), q = b.filter((h) => h.text.trim()).slice(0, 2).map((h) => h.text.length > 60 ? `${h.text.slice(0, 60)}…` : h.text), O = b.reduce((h, p) => h + Math.max(0, p.end - p.start), 0);
        return { ..._, count: b.length, seconds: O, samples: q };
      });
      return [...y.filter((_) => !_.personId), ...y.filter((_) => _.personId)];
    }), C = e.computed(() => A.value.filter((y) => !y.personId));
    function T(y, _) {
      return r.value.speakers.find((b) => b.personId === y && b.label !== _)?.label || "";
    }
    function F(y, _) {
      k.value = y, a[y] = _ || "";
    }
    function X(y) {
      f.value?.querySelectorAll("audio").forEach((_) => {
        _ !== y && _.pause();
      });
    }
    async function M(y) {
      if (c[y]) return;
      X();
      const _ = r.value.id;
      if (s[y]) {
        const b = s[y];
        s[y] = "", setTimeout(() => {
          !u && r.value.id === _ && (s[y] = b);
        }, 0);
        return;
      }
      c[y] = !0, N.value = "";
      try {
        const b = await J("meeting.speaker.clip", { id: _, label: y });
        if (u || r.value.id !== _) return;
        if (!b?.dataUrl) throw new Error(t.t("这位发言人没有可试听的片段"));
        X(), s[y] = b.dataUrl;
      } catch (b) {
        !u && r.value.id === _ && (N.value = le.errorMessage(b));
      } finally {
        delete c[y];
      }
    }
    async function z(y) {
      const _ = a[y];
      if (_) {
        i.value = y, N.value = "";
        try {
          await J("meeting.speaker.assign", { id: r.value.id, label: y, personId: _ }), k.value = "", m("changed");
        } catch (b) {
          N.value = le.errorMessage(b);
        } finally {
          i.value = "";
        }
      }
    }
    return (y, _) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        ref_key: "rootEl",
        ref: f,
        class: e.normalizeClass(["mm-sa", { quiet: E.value }]),
        "data-test": "mm-speaker-assign"
      },
      [
        e.createElementVNode("header", $o, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(E.value ? y.$t("更正发言人") : y.$t("指认发言人")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            bo,
            e.toDisplayString(E.value ? y.$t("声纹认错了：试听后整组改给正确的人；只是个别段认错，在下面的纪要里逐段改") : C.value.length ? y.$t("{n} 位没认出来 · 试听片段后选人", { n: C.value.length }) : y.$t("发言人都已认出")),
            1
            /* TEXT */
          ),
          _[3] || (_[3] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          E.value ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-link",
            "aria-expanded": D.value,
            "data-test": "mm-speaker-toggle",
            onClick: _[0] || (_[0] = (b) => D.value = !D.value)
          }, [
            e.createTextVNode(
              e.toDisplayString(D.value ? y.$t("收起") : y.$t("展开")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(D.value ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
              },
              null,
              2
              /* CLASS */
            )
          ], 8, ho)) : e.createCommentVNode("v-if", !0)
        ]),
        !n.detail.my.isHost && !E.value ? (e.openBlock(), e.createElementBlock("p", _o, [
          _[4] || (_[4] = e.createElementVNode(
            "i",
            { class: "ri-time-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(y.$t("等待主持人 {name} 指认发言人", { name: B.value })),
            1
            /* TEXT */
          )
        ])) : e.createCommentVNode("v-if", !0),
        D.value ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(A.value, (b) => (e.openBlock(), e.createElementBlock("article", {
                key: b.label,
                class: e.normalizeClass(["mm-sa__row", { unknown: !b.personId }]),
                "data-test": `mm-speaker-${b.label}`
              }, [
                e.createElementVNode("div", So, [
                  e.createElementVNode(
                    "span",
                    Do,
                    e.toDisplayString(b.label),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(y.$t("{n} 段 · 约 {t}", { n: b.count, t: e.unref(De)(b.seconds) })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("div", wo, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(b.samples, (q, O) => (e.openBlock(), e.createElementBlock(
                      "p",
                      { key: O },
                      e.toDisplayString(q),
                      1
                      /* TEXT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  s[b.label] ? (e.openBlock(), e.createElementBlock("audio", {
                    key: 0,
                    src: s[b.label],
                    controls: "",
                    autoplay: "",
                    preload: "auto",
                    class: "mm-sa__audio",
                    onPlay: _[1] || (_[1] = (q) => X(q.target))
                  }, null, 40, Co)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", To, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !!c[b.label],
                    "data-test": `mm-speaker-clip-${b.label}`,
                    onClick: (q) => M(b.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(c[b.label] ? "ri-loader-4-line spin" : "ri-play-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(y.$t("试听")),
                      1
                      /* TEXT */
                    )
                  ], 8, Io),
                  b.personId && k.value !== b.label ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("span", Mo, [
                        e.createTextVNode(
                          e.toDisplayString(L(b.personId)),
                          1
                          /* TEXT */
                        ),
                        b.matchedBy === "voiceprint" && b.score != null ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(y.$t("声纹 {p}", { p: b.score.toFixed(2) })),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : b.matchedBy === "nickname" ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 1 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(y.$t("昵称匹配")),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      n.detail.my.isHost && o.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 0,
                        type: "button",
                        class: "ss-link",
                        onClick: (q) => F(b.label, b.personId)
                      }, e.toDisplayString(y.$t("更正")), 9, Ao)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : n.detail.my.isHost && o.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createVNode(Ye, {
                        "model-value": a[b.label] || "",
                        "onUpdate:modelValue": (q) => a[b.label] = q,
                        class: "mm-sa__select",
                        people: g.value,
                        pinned: r.value.attendeeIds,
                        "pinned-label": y.$t("本场参会人"),
                        names: n.detail.names,
                        hint: (q) => T(q, b.label) ? y.$t("（已指认给 {l}）", { l: T(q, b.label) }) : "",
                        "aria-label": y.$t("选择发言人…"),
                        "data-test": `mm-speaker-pick-${b.label}`
                      }, null, 8, ["model-value", "onUpdate:modelValue", "people", "pinned", "pinned-label", "names", "hint", "aria-label", "data-test"]),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-btn sm primary",
                        disabled: !a[b.label] || i.value === b.label,
                        "data-test": `mm-speaker-save-${b.label}`,
                        onClick: (q) => z(b.label)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(i.value === b.label ? "ri-loader-4-line spin" : "ri-check-line")
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createTextVNode(
                          e.toDisplayString(y.$t("确认")),
                          1
                          /* TEXT */
                        )
                      ], 8, jo),
                      k.value === b.label ? (e.openBlock(), e.createElementBlock(
                        "button",
                        {
                          key: 0,
                          type: "button",
                          class: "ss-link",
                          onClick: _[2] || (_[2] = (q) => k.value = "")
                        },
                        e.toDisplayString(y.$t("取消")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock(
                    "span",
                    zo,
                    e.toDisplayString(y.$t("未识别")),
                    1
                    /* TEXT */
                  ))
                ])
              ], 10, Bo))),
              128
              /* KEYED_FRAGMENT */
            )),
            N.value ? (e.openBlock(), e.createElementBlock("p", Lo, [
              _[5] || (_[5] = e.createElementVNode(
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
            e.createElementVNode(
              "small",
              Fo,
              e.toDisplayString(E.value ? y.$t("改给别人后，新的发言人要重新确认，其他人的确认保留。") : y.$t("只和本场参会人比对声纹；没来得及加进参会人的人也能直接选。全部指认完自动进入发言确认，系统通知每位发言人核对本人发言。")),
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
}), Uo = /* @__PURE__ */ ce(Po, [["__scopeId", "data-v-3a60975b"]]), Oo = {
  class: "mm-side",
  "data-test": "mm-decisions"
}, Ro = ["disabled"], qo = ["disabled"], Ko = {
  key: 0,
  class: "ss-muted"
}, Ho = {
  key: 1,
  class: "mm-decisions"
}, Wo = { class: "mm-summary" }, Go = {
  key: 3,
  class: "ss-muted"
}, Yo = {
  key: 4,
  class: "ss-muted"
}, Jo = {
  key: 5,
  class: "ss-muted"
}, Qo = {
  key: 1,
  class: "mm-mde",
  "data-test": "mm-minutes-editor"
}, Zo = { class: "mm-mde__no" }, Xo = ["onUpdate:modelValue", "aria-label", "data-test"], xo = ["aria-label", "onClick"], es = ["onUpdate:modelValue", "aria-label", "data-test"], ts = { class: "ss-actions" }, ls = ["disabled"], ns = ["disabled"], as = {
  key: 2,
  class: "ss-note"
}, os = {
  key: 3,
  class: "ss-note danger"
}, ss = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesDraftSide",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(n, { emit: v }) {
    const l = n, m = v, f = e.computed(() => l.detail.meeting), s = e.computed(() => !["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"].includes(f.value.status)), a = e.computed(() => l.detail.my.isHost && l.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(f.value.status)), c = e.computed(() => l.detail.my.isHost && !s.value && l.detail.projectStatus === "active"), i = e.ref(!1), k = e.ref(""), N = e.ref(""), u = e.ref("");
    let r = 0;
    const E = e.reactive({ decisions: [], summary: ["", "", ""] });
    function D() {
      E.decisions = f.value.decisions.map((L) => ({ key: ++r, id: L.id, text: L.text })), E.summary = [0, 1, 2].map((L) => f.value.summaryLines[L] || ""), N.value = "", u.value = "", i.value = !0;
    }
    function o() {
      E.decisions.push({ key: ++r, text: "" });
    }
    async function g() {
      k.value = "save", N.value = "";
      try {
        await J("meeting.minutes.save", {
          id: f.value.id,
          decisions: E.decisions.map((L) => ({ ...L.id ? { id: L.id } : {}, text: L.text })),
          summaryLines: E.summary.map((L) => L.trim()).filter(Boolean)
        }), i.value = !1, m("changed");
      } catch (L) {
        N.value = le.errorMessage(L);
      } finally {
        k.value = "";
      }
    }
    async function B() {
      if (window.confirm(t.t("按现在的发言人和文字重新整理议题、决议和摘要？会覆盖现在的内容（包括你手改过的）。"))) {
        k.value = "ai", N.value = "", u.value = "";
        try {
          const L = await J("meeting.minutes.reorganize", { id: f.value.id });
          u.value = L?.note || t.t("已重新整理"), m("changed");
        } catch (L) {
          N.value = le.errorMessage(L);
        } finally {
          k.value = "";
        }
      }
    }
    return (L, A) => (e.openBlock(), e.createElementBlock("section", Oo, [
      e.createElementVNode("h5", null, [
        e.createTextVNode(
          e.toDisplayString(L.$t("AI 识别的决议事项")) + " ",
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(f.value.decisions.length),
          1
          /* TEXT */
        ),
        A[2] || (A[2] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        (a.value || c.value) && !i.value ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 0 },
          [
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link",
              disabled: !!k.value,
              "data-test": "mm-minutes-edit",
              onClick: D
            }, [
              A[1] || (A[1] = e.createElementVNode(
                "i",
                { class: "ri-pencil-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(L.$t("编辑")),
                1
                /* TEXT */
              )
            ], 8, Ro),
            a.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-link",
              disabled: !!k.value || !f.value.segments.length,
              "data-test": "mm-minutes-reorganize",
              onClick: B
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(k.value === "ai" ? "ri-loader-4-line spin" : "ri-sparkling-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(L.$t("AI 重新整理")),
                1
                /* TEXT */
              )
            ], 8, qo)) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0)
      ]),
      i.value ? (e.openBlock(), e.createElementBlock("div", Qo, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(E.decisions, (C, T) => (e.openBlock(), e.createElementBlock("div", {
            key: C.key,
            class: "mm-mde__row"
          }, [
            e.createElementVNode(
              "span",
              Zo,
              e.toDisplayString(T + 1),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("textarea", {
              "onUpdate:modelValue": (F) => C.text = F,
              rows: "2",
              "aria-label": L.$t("决议 {n}", { n: T + 1 }),
              "data-test": `mm-decision-input-${T}`
            }, null, 8, Xo), [
              [e.vModelText, C.text]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-mde__del",
              "aria-label": L.$t("删除这条决议"),
              onClick: (F) => E.decisions.splice(T, 1)
            }, [...A[3] || (A[3] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, xo)
          ]))),
          128
          /* KEYED_FRAGMENT */
        )),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-link",
          "data-test": "mm-decision-add",
          onClick: o
        }, [
          A[4] || (A[4] = e.createElementVNode(
            "i",
            { class: "ri-add-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(L.$t("加一条决议")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode(
          "h6",
          null,
          e.toDisplayString(L.$t("纪要摘要（最多 3 行）")),
          1
          /* TEXT */
        ),
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(E.summary, (C, T) => e.withDirectives((e.openBlock(), e.createElementBlock("input", {
            key: T,
            "onUpdate:modelValue": (F) => E.summary[T] = F,
            type: "text",
            maxlength: "200",
            "aria-label": L.$t("摘要第 {n} 行", { n: T + 1 }),
            "data-test": `mm-summary-input-${T}`
          }, null, 8, es)), [
            [e.vModelText, E.summary[T]]
          ])),
          128
          /* KEYED_FRAGMENT */
        )),
        e.createElementVNode("div", ts, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn sm primary",
            disabled: !!k.value,
            "data-test": "mm-minutes-save",
            onClick: g
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(k.value === "save" ? "ri-loader-4-line spin" : "ri-check-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(L.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, ls),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            disabled: !!k.value,
            onClick: A[0] || (A[0] = (C) => i.value = !1)
          }, e.toDisplayString(L.$t("取消")), 9, ns)
        ])
      ])) : (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          f.value.decisions.length ? (e.openBlock(), e.createElementBlock("ol", Ho, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(f.value.decisions, (C, T) => (e.openBlock(), e.createElementBlock("li", {
                key: C.id
              }, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(T + 1),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(C.text),
                  1
                  /* TEXT */
                )
              ]))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])) : (e.openBlock(), e.createElementBlock(
            "p",
            Ko,
            e.toDisplayString(s.value ? L.$t("处理完成后在这里列出会上形成的决议") : L.$t("没有识别到决议事项")),
            1
            /* TEXT */
          )),
          f.value.summaryLines.length && (!s.value || a.value) ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 2 },
            [
              e.createElementVNode(
                "h6",
                null,
                e.toDisplayString(s.value ? L.$t("纪要摘要（草稿）") : L.$t("纪要摘要")),
                1
                /* TEXT */
              ),
              e.createElementVNode("ul", Wo, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(f.value.summaryLines, (C, T) => (e.openBlock(), e.createElementBlock(
                    "li",
                    { key: T },
                    e.toDisplayString(C),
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
          a.value ? (e.openBlock(), e.createElementBlock(
            "small",
            Go,
            e.toDisplayString(L.$t("AI 初稿，定稿前请核对：决议会拆成任务，摘要会进纪要通知。发言人改过后可「AI 重新整理」。")),
            1
            /* TEXT */
          )) : s.value ? (e.openBlock(), e.createElementBlock(
            "small",
            Yo,
            e.toDisplayString(L.$t("终审通过后可选择「生成任务」或「无需生成任务」")),
            1
            /* TEXT */
          )) : c.value ? (e.openBlock(), e.createElementBlock(
            "small",
            Jo,
            e.toDisplayString(L.$t("纪要已定稿：发现错字可以编辑修正，已拆出的任务不跟着变。")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )),
      u.value ? (e.openBlock(), e.createElementBlock("p", as, [
        A[5] || (A[5] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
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
      N.value ? (e.openBlock(), e.createElementBlock("p", os, [
        A[6] || (A[6] = e.createElementVNode(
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
}), rs = /* @__PURE__ */ ce(ss, [["__scopeId", "data-v-4776df18"]]), is = ["data-test"], cs = ["disabled", "data-test"], ds = {
  key: 0,
  class: "ss-note danger"
}, ms = /* @__PURE__ */ e.defineComponent({
  __name: "SegmentSpeakerPicker",
  props: {
    detail: {},
    segmentId: {}
  },
  emits: ["done"],
  setup(n, { emit: v }) {
    const l = n, m = v, f = e.computed(() => l.detail.meeting), s = e.computed(() => f.value.segments.find((o) => o.id === l.segmentId)?.speakerLabel || ""), a = e.ref(`label:${s.value}`), c = e.ref(!1), i = e.ref(""), k = e.ref({ depts: [], people: [] }), N = e.computed(() => f.value.speakers.map((o) => ({
      value: `label:${o.label}`,
      label: o.personId ? `${it(l.detail, o.label)}（${o.label}）` : o.label,
      sub: o.personId && l.detail.names[o.personId]?.deptName || ""
    }))), u = e.computed(() => f.value.speakers.map((o) => o.personId).filter(Boolean)), r = e.computed({
      get: () => a.value.startsWith("person:") ? a.value.slice(7) : a.value,
      set: (o) => {
        a.value = o ? o.startsWith("label:") ? o : `person:${o}` : "";
      }
    }), E = e.computed(() => a.value && a.value !== `label:${s.value}`);
    async function D() {
      if (!E.value || c.value) return;
      const [o, g] = [a.value.slice(0, a.value.indexOf(":")), a.value.slice(a.value.indexOf(":") + 1)];
      c.value = !0, i.value = "";
      try {
        await J("meeting.segment.speaker", { id: f.value.id, segmentId: l.segmentId, ...o === "label" ? { label: g } : { personId: g } }), m("done", !0);
      } catch (B) {
        i.value = le.errorMessage(B);
      } finally {
        c.value = !1;
      }
    }
    return e.onMounted(async () => {
      try {
        k.value = await je();
      } catch (o) {
        i.value = le.errorMessage(o);
      }
    }), (o, g) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-ssp",
      "data-test": `mm-seg-speaker-${n.segmentId}`
    }, [
      e.createVNode(Ye, {
        modelValue: r.value,
        "onUpdate:modelValue": g[0] || (g[0] = (B) => r.value = B),
        class: "mm-ssp__select",
        people: k.value,
        extras: N.value,
        "extras-label": o.$t("本场发言人"),
        exclude: u.value,
        "aria-label": o.$t("这段的发言人"),
        "data-test": `mm-seg-speaker-pick-${n.segmentId}`
      }, null, 8, ["modelValue", "people", "extras", "extras-label", "exclude", "aria-label", "data-test"]),
      e.createElementVNode("button", {
        type: "button",
        class: "ss-btn sm primary",
        disabled: c.value || !E.value,
        "data-test": `mm-seg-speaker-save-${n.segmentId}`,
        onClick: D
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
          e.toDisplayString(o.$t("改给这个人")),
          1
          /* TEXT */
        )
      ], 8, cs),
      e.createElementVNode(
        "button",
        {
          type: "button",
          class: "ss-link",
          onClick: g[1] || (g[1] = (B) => m("done", !1))
        },
        e.toDisplayString(o.$t("取消")),
        1
        /* TEXT */
      ),
      i.value ? (e.openBlock(), e.createElementBlock("p", ds, [
        g[2] || (g[2] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(i.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0)
    ], 8, is));
  }
}), It = /* @__PURE__ */ ce(ms, [["__scopeId", "data-v-da87433b"]]), us = {
  class: "mm-min",
  "data-test": "mm-minutes"
}, ps = { class: "mm-min__bar" }, vs = {
  class: "mm-seg-switch",
  role: "tablist"
}, ks = ["aria-selected"], ys = ["aria-selected"], gs = {
  key: 0,
  class: "mm-seg-switch",
  role: "tablist"
}, fs = ["aria-selected"], Es = ["aria-selected"], Ns = { class: "ss-muted" }, Vs = ["disabled"], $s = {
  key: 0,
  class: "mm-min__empty"
}, bs = ["data-test"], hs = ["aria-expanded", "onClick"], _s = {
  key: 0,
  class: "mm-topic__body"
}, Bs = ["data-test"], Ss = ["aria-expanded", "data-test", "onClick"], Ds = ["data-test"], ws = ["data-test"], Cs = { class: "mm-ctx__body" }, Ts = { class: "mm-seg__who" }, Is = { class: "mm-seg__name" }, Ms = ["title", "data-test", "onClick"], As = { key: 1 }, js = { class: "mm-ctx__text" }, zs = { class: "mm-seg__body" }, Ls = { class: "mm-seg__who" }, Fs = { class: "mm-seg__name" }, Ps = ["title", "data-test", "onClick"], Us = { key: 1 }, Os = {
  key: 2,
  class: "mm-mini brand"
}, Rs = ["title"], qs = ["title"], Ks = ["data-test"], Hs = { class: "ss-actions" }, Ws = ["disabled", "data-test", "onClick"], Gs = {
  key: 2,
  class: "mm-seg__text"
}, Ys = {
  key: 3,
  class: "mm-seg__return"
}, Js = ["placeholder", "data-test"], Qs = ["disabled", "data-test", "onClick"], Zs = {
  key: 0,
  class: "mm-seg__ops"
}, Xs = ["data-test", "onClick"], xs = ["data-test", "onClick"], er = ["data-test", "onClick"], tr = { class: "mm-timeline" }, lr = ["data-test"], nr = ["aria-expanded", "data-test", "onClick"], ar = ["data-test"], or = ["data-test"], sr = { class: "mm-ctx__body" }, rr = { class: "mm-seg__who" }, ir = { class: "mm-seg__name" }, cr = ["title", "data-test", "onClick"], dr = { key: 1 }, mr = { class: "mm-ctx__text" }, ur = { class: "mm-seg__body" }, pr = { class: "mm-seg__who" }, vr = { class: "mm-seg__name" }, kr = ["title", "data-test", "onClick"], yr = { key: 1 }, gr = {
  key: 2,
  class: "mm-mini brand"
}, fr = ["title"], Er = ["title"], Nr = ["data-test"], Vr = { class: "ss-actions" }, $r = ["disabled", "data-test", "onClick"], br = {
  key: 2,
  class: "mm-seg__text"
}, hr = {
  key: 3,
  class: "mm-seg__return"
}, _r = ["placeholder", "data-test"], Br = ["disabled", "data-test", "onClick"], Sr = {
  key: 0,
  class: "mm-seg__ops"
}, Dr = ["data-test", "onClick"], wr = ["data-test", "onClick"], Cr = ["data-test", "onClick"], Tr = {
  key: 3,
  class: "ss-note danger"
}, Ir = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesPanel",
  props: {
    detail: {},
    anchor: {},
    anchorSeq: {}
  },
  emits: ["changed"],
  setup(n, { emit: v }) {
    const l = n, m = v, f = ue.useNotificationStore(), s = e.ref("topic"), a = e.ref("all"), c = e.ref(/* @__PURE__ */ new Set()), i = e.ref(/* @__PURE__ */ new Set()), k = e.ref(""), N = e.ref(""), u = e.ref(""), r = e.ref(""), E = e.ref(""), D = e.ref(!1), o = e.ref(!1), g = e.ref(""), B = e.computed(() => l.detail.meeting), L = e.computed(() => ie.value?.me?.person?.id), A = e.computed(() => new Map(B.value.segments.map((P) => [P.id, P]))), C = e.computed(() => Vl(l.detail)), T = e.computed(() => [...B.value.segments].sort((P, te) => P.start - te.start)), F = e.computed(() => B.value.confirmations.find((P) => P.personId === L.value)), X = e.computed(() => B.value.segments.filter((P) => Ge(l.detail, P.speakerLabel, L.value)).length), M = e.computed(() => Nl(l.detail, L.value, 2)), z = e.computed(() => {
      const P = C.value.map((te, Q) => ({ ...te, origIndex: Q }));
      return a.value !== "mine" ? P : P.map((te) => {
        const Q = te.segmentIds.filter((Z) => R(Z));
        return { ...te, segmentIds: Q, speakers: Q.length ? [x(Q[0])] : [] };
      }).filter((te) => te.segmentIds.length > 0);
    }), y = e.computed(() => a.value === "mine" ? T.value.filter((P) => R(P.id)) : T.value), _ = e.computed(() => B.value.status === "pending_review" && l.detail.my.isHost && l.detail.projectStatus === "active"), b = e.computed(() => l.detail.my.isHost && l.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(B.value.status)), q = ["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"], O = e.computed(() => q.includes(B.value.status)), h = e.computed(() => O.value && l.detail.my.isHost && l.detail.projectStatus === "active"), p = e.computed(() => B.value.files.some((P) => (P.kind === "audio" || P.kind === "video") && !!P.path)), d = e.computed(() => {
      if (a.value === "mine")
        return B.value.status === "pending_confirm" ? t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情，点「修改」编辑", { n: X.value }) : t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情", { n: X.value });
      const P = (B.value.topics || []).length, te = P ? t.t("AI 整理 · {n} 个议题", { n: P }) : t.t("AI 整理");
      return _.value ? `${te} · ${t.t("悬停段落可修改、退回或改发言人")}` : B.value.status === "pending_confirm" && l.detail.my.isHost ? `${te} · ${t.t("悬停段落可补全文字或改发言人")}` : B.value.status === "pending_confirm" && F.value ? `${te} · ${t.t("悬停本人发言可补全或修改")}` : b.value ? `${te} · ${t.t("发言人认错了：悬停段落可改发言人")}` : h.value ? `${te} · ${t.t("纪要已定稿；发现错字可悬停段落修改")}` : O.value ? `${te} · ${t.t("纪要已定稿")}` : te;
    });
    function U(P) {
      return A.value.get(P)?.speakerLabel || "";
    }
    function x(P) {
      return it(l.detail, U(P));
    }
    function R(P) {
      return Ge(l.detail, U(P), L.value);
    }
    function Y(P) {
      return M.value.get(P) || [];
    }
    function ae(P) {
      return i.value.has(P);
    }
    function re(P) {
      const te = new Set(i.value);
      te.has(P) ? te.delete(P) : te.add(P), i.value = te;
    }
    function H(P) {
      return _.value || h.value ? !0 : B.value.status !== "pending_confirm" || l.detail.projectStatus !== "active" ? !1 : l.detail.my.isHost || R(P);
    }
    function ne(P) {
      if (!_.value) return !1;
      const te = Re(B.value, U(P));
      return !!te && B.value.confirmations.some((Q) => Q.personId === te);
    }
    function j(P) {
      return {
        class: ["mm-seg", { own: R(P), hoverable: H(P) || ne(P) || b.value, hl: l.anchor === P, editing: k.value === P || u.value === P || E.value === P }],
        "data-seg": P,
        "data-test": `mm-seg-${P}`
      };
    }
    function $(P) {
      return c.value.has(P);
    }
    function S(P) {
      const te = new Set(c.value);
      te.has(P) ? te.delete(P) : te.add(P), c.value = te;
    }
    const V = e.ref(""), W = e.ref(""), I = /* @__PURE__ */ new Map();
    let G = null, ee = 0, se = !1;
    function me() {
      ee++, G?.pause(), V.value = "", W.value = "";
    }
    function ke(P) {
      return W.value === P ? "ri-loader-4-line spin" : V.value === P ? "ri-pause-fill" : "ri-play-fill";
    }
    async function ge(P) {
      if (V.value === P && G) {
        me();
        return;
      }
      me();
      const te = ee;
      W.value = P, g.value = "";
      try {
        const Q = A.value.get(P), Z = `${B.value.id}:${P}:${Q ? `${Q.start}:${Q.end}` : ""}`;
        let w = I.get(Z);
        if (!w) {
          const K = await J("meeting.segment.audio", { id: B.value.id, segmentId: P });
          if (se || te !== ee) return;
          if (w = K?.dataUrl || "", !w) throw new Error(t.t("这段没有可播放的原声"));
          I.size >= 30 && I.delete(I.keys().next().value), I.set(Z, w);
        }
        if (se || te !== ee) return;
        if (G || (G = new Audio(), G.onended = () => {
          V.value = "";
        }), G.src = w, await G.play(), se || te !== ee) {
          G.pause();
          return;
        }
        V.value = P;
      } catch (Q) {
        !se && te === ee && (g.value = le.errorMessage(Q));
      } finally {
        !se && te === ee && (W.value = "");
      }
    }
    e.onBeforeUnmount(() => {
      se = !0, me(), G = null;
    }), e.watch(
      [() => B.value.id, () => B.value.status, () => L.value || "", () => l.detail.my.isHost, () => F.value?.status || "", () => X.value > 0],
      ([P, te, Q], Z) => {
        a.value = El(l.detail, L.value) ? "mine" : "all", !Z || Z[0] !== P || Z[2] !== Q ? (i.value = /* @__PURE__ */ new Set(), k.value = "", u.value = "", E.value = "", Z && Z[0] !== P && me()) : Z[1] !== te && (k.value = "", u.value = "", E.value = "");
      },
      { immediate: !0 }
    ), e.watch([() => z.value.map((P) => P.id).join("|"), a], () => {
      if (a.value === "mine") {
        c.value = new Set(z.value.map((Q) => Q.id));
        return;
      }
      const P = z.value[0]?.id, te = new Set([...c.value].filter((Q) => z.value.some((Z) => Z.id === Q)));
      !te.size && P && te.add(P), c.value = te;
    }, { immediate: !0 }), e.watch([() => l.anchor, () => l.anchorSeq], async () => {
      const P = l.anchor;
      if (!P || !A.value.has(P)) return;
      a.value === "mine" && !R(P) && (a.value = "all");
      const te = z.value.find((w) => w.segmentIds.includes(P));
      te && !c.value.has(te.id) && (c.value = /* @__PURE__ */ new Set([...c.value, te.id])), await e.nextTick();
      const Q = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(P) : P.replace(/["\\]/g, "\\$&");
      document.querySelector(`[data-seg="${Q}"]`)?.scrollIntoView?.({ block: "center", behavior: "smooth" });
    }, { immediate: !0 });
    async function Ie() {
      if (!o.value) {
        o.value = !0, g.value = "";
        try {
          const P = await J("meeting.exportAudio", { id: B.value.id });
          P && f.success(t.t("已导出：{name}", { name: P.name }));
        } catch (P) {
          g.value = le.errorMessage(P), f.error(le.errorMessage(P));
        } finally {
          o.value = !1;
        }
      }
    }
    function ye(P) {
      k.value = "", u.value = "", E.value = P;
    }
    function Ae(P) {
      E.value = "", P && m("changed");
    }
    function Fe(P) {
      E.value = "", u.value = "", k.value = P, N.value = A.value.get(P)?.text || "";
    }
    function Je(P) {
      k.value = "", E.value = "", u.value = P, r.value = "";
    }
    async function Qe(P) {
      const te = N.value.trim();
      if (!(!te || D.value)) {
        D.value = !0, g.value = "";
        try {
          await J("meeting.segment.edit", { id: B.value.id, segmentId: P, text: te }), k.value = "", m("changed");
        } catch (Q) {
          g.value = le.errorMessage(Q);
        } finally {
          D.value = !1;
        }
      }
    }
    async function Ze(P) {
      const te = Re(B.value, U(P));
      if (!te || D.value) return;
      const Q = l.detail.names[te]?.name || "";
      if (window.confirm(t.t("把这段退回给 {name} 重新确认？只有 {name} 需要重新确认。", { name: Q }))) {
        D.value = !0, g.value = "";
        try {
          await J("meeting.review.return", { id: B.value.id, personId: te, note: r.value.trim() }), u.value = "", m("changed");
        } catch (Z) {
          g.value = le.errorMessage(Z);
        } finally {
          D.value = !1;
        }
      }
    }
    return (P, te) => (e.openBlock(), e.createElementBlock("section", us, [
      e.createElementVNode("div", ps, [
        e.createElementVNode("div", vs, [
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: s.value === "topic" }),
            "aria-selected": s.value === "topic",
            "data-test": "mm-minutes-topic",
            onClick: te[0] || (te[0] = (Q) => s.value = "topic")
          }, e.toDisplayString(P.$t("按议题")), 11, ks),
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: s.value === "timeline" }),
            "aria-selected": s.value === "timeline",
            "data-test": "mm-minutes-timeline",
            onClick: te[1] || (te[1] = (Q) => s.value = "timeline")
          }, e.toDisplayString(P.$t("按时间线")), 11, ys)
        ]),
        X.value > 0 ? (e.openBlock(), e.createElementBlock("div", gs, [
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: a.value === "mine" }),
            "aria-selected": a.value === "mine",
            "data-test": "mm-minutes-mine",
            onClick: te[2] || (te[2] = (Q) => a.value = "mine")
          }, e.toDisplayString(P.$t("我的发言 {n}", { n: X.value })), 11, fs),
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: a.value === "all" }),
            "aria-selected": a.value === "all",
            "data-test": "mm-minutes-all",
            onClick: te[3] || (te[3] = (Q) => a.value = "all")
          }, e.toDisplayString(P.$t("全部发言")), 11, Es)
        ])) : e.createCommentVNode("v-if", !0),
        e.createElementVNode(
          "span",
          Ns,
          e.toDisplayString(d.value),
          1
          /* TEXT */
        ),
        te[12] || (te[12] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        p.value ? (e.openBlock(), e.createElementBlock("button", {
          key: 1,
          type: "button",
          class: "ss-btn sm",
          disabled: o.value,
          "data-test": "mm-minutes-export-audio",
          onClick: Ie
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(o.value ? "ri-loader-4-line spin" : "ri-download-2-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(P.$t("导出录音")),
            1
            /* TEXT */
          )
        ], 8, Vs)) : e.createCommentVNode("v-if", !0)
      ]),
      B.value.segments.length ? s.value === "topic" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createCommentVNode(" 按议题 "),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(z.value, (Q) => (e.openBlock(), e.createElementBlock("div", {
              key: Q.id,
              class: e.normalizeClass(["mm-topic", { open: $(Q.id) }]),
              "data-test": `mm-topic-${Q.id}`
            }, [
              e.createElementVNode("button", {
                type: "button",
                class: "mm-topic__head",
                "aria-expanded": $(Q.id),
                onClick: (Z) => S(Q.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass($(Q.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(Q.id === "__rest" ? Q.title : P.$t("议题{n} · {title}", { n: e.unref(yl)(Q.origIndex), title: Q.title })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("small", null, [
                  e.createTextVNode(
                    e.toDisplayString(P.$t("{n} 段", { n: Q.segmentIds.length })),
                    1
                    /* TEXT */
                  ),
                  !$(Q.id) && Q.speakers.length ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        " · " + e.toDisplayString(Q.speakers.join(e.unref(t.listSeparator)())),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ], 8, hs),
              $(Q.id) ? (e.openBlock(), e.createElementBlock("div", _s, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(Q.segmentIds, (Z) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: Z },
                    [
                      a.value === "mine" && Y(Z).length ? (e.openBlock(), e.createElementBlock("div", {
                        key: 0,
                        class: "mm-ctx",
                        "data-test": `mm-ctx-${Z}`
                      }, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "mm-ctx__btn",
                          "aria-expanded": ae(Z),
                          "data-test": `mm-ctx-toggle-${Z}`,
                          onClick: (w) => re(Z)
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(ae(Z) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(ae(Z) ? P.$t("收起前情（{n} 条上文）", { n: Y(Z).length }) : P.$t("展开前情（{n} 条上文）", { n: Y(Z).length })),
                            1
                            /* TEXT */
                          )
                        ], 8, Ss),
                        ae(Z) ? (e.openBlock(), e.createElementBlock("div", {
                          key: 0,
                          class: "mm-ctx__list",
                          "data-test": `mm-ctx-list-${Z}`
                        }, [
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(Y(Z), (w) => (e.openBlock(), e.createElementBlock("div", {
                              key: w.id,
                              class: "mm-ctx__item",
                              "data-test": `mm-ctx-seg-${w.id}`
                            }, [
                              e.createElementVNode(
                                "span",
                                {
                                  class: "mm-av xs",
                                  style: e.normalizeStyle({ background: e.unref(de)(x(w.id)).color })
                                },
                                e.toDisplayString(e.unref(de)(x(w.id)).text),
                                5
                                /* TEXT, STYLE */
                              ),
                              e.createElementVNode("div", Cs, [
                                e.createElementVNode("div", Ts, [
                                  e.createElementVNode(
                                    "span",
                                    Is,
                                    e.toDisplayString(x(w.id)),
                                    1
                                    /* TEXT */
                                  ),
                                  p.value ? (e.openBlock(), e.createElementBlock("button", {
                                    key: 0,
                                    type: "button",
                                    class: e.normalizeClass(["mm-play", { on: V.value === w.id }]),
                                    title: V.value === w.id ? P.$t("暂停") : P.$t("播放这段原声"),
                                    "data-test": `mm-ctx-play-${w.id}`,
                                    onClick: (K) => ge(w.id)
                                  }, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass(ke(w.id))
                                      },
                                      null,
                                      2
                                      /* CLASS */
                                    ),
                                    e.createElementVNode(
                                      "time",
                                      null,
                                      e.toDisplayString(e.unref(De)(w.start)),
                                      1
                                      /* TEXT */
                                    )
                                  ], 10, Ms)) : (e.openBlock(), e.createElementBlock(
                                    "time",
                                    As,
                                    e.toDisplayString(e.unref(De)(w.start)),
                                    1
                                    /* TEXT */
                                  ))
                                ]),
                                e.createElementVNode(
                                  "p",
                                  js,
                                  e.toDisplayString(w.text),
                                  1
                                  /* TEXT */
                                )
                              ])
                            ], 8, ws))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ], 8, Ds)) : e.createCommentVNode("v-if", !0)
                      ], 8, Bs)) : e.createCommentVNode("v-if", !0),
                      A.value.get(Z) ? (e.openBlock(), e.createElementBlock(
                        "div",
                        e.mergeProps({
                          key: 1,
                          ref_for: !0
                        }, j(Z)),
                        [
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(de)(x(Z)).color })
                            },
                            e.toDisplayString(e.unref(de)(x(Z)).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode("div", zs, [
                            e.createElementVNode("div", Ls, [
                              e.createElementVNode(
                                "span",
                                Fs,
                                e.toDisplayString(x(Z)),
                                1
                                /* TEXT */
                              ),
                              p.value ? (e.openBlock(), e.createElementBlock("button", {
                                key: 0,
                                type: "button",
                                class: e.normalizeClass(["mm-play", { on: V.value === Z }]),
                                title: V.value === Z ? P.$t("暂停") : P.$t("播放这段原声"),
                                "data-test": `mm-seg-play-${Z}`,
                                onClick: (w) => ge(Z)
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(ke(Z))
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createElementVNode(
                                  "time",
                                  null,
                                  e.toDisplayString(e.unref(De)(A.value.get(Z).start)),
                                  1
                                  /* TEXT */
                                )
                              ], 10, Ps)) : (e.openBlock(), e.createElementBlock(
                                "time",
                                Us,
                                e.toDisplayString(e.unref(De)(A.value.get(Z).start)),
                                1
                                /* TEXT */
                              )),
                              R(Z) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Os,
                                e.toDisplayString(P.$t("本人")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              A.value.get(Z).originalText !== void 0 && A.value.get(Z).originalText !== A.value.get(Z).text ? (e.openBlock(), e.createElementBlock("span", {
                                key: 3,
                                class: "mm-mini",
                                title: P.$t("原文：{t}", { t: A.value.get(Z).originalText || "" })
                              }, e.toDisplayString(P.$t("已修改")), 9, Rs)) : e.createCommentVNode("v-if", !0),
                              A.value.get(Z).originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                                key: 4,
                                class: "mm-mini",
                                title: P.$t("识别时是 {l}", { l: A.value.get(Z).originalSpeakerLabel })
                              }, e.toDisplayString(P.$t("已改发言人")), 9, qs)) : e.createCommentVNode("v-if", !0)
                            ]),
                            E.value === Z && b.value ? (e.openBlock(), e.createBlock(It, {
                              key: 0,
                              detail: n.detail,
                              "segment-id": Z,
                              onDone: Ae
                            }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                            k.value === Z && H(Z) ? (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              { key: 1 },
                              [
                                e.withDirectives(e.createElementVNode("textarea", {
                                  "onUpdate:modelValue": te[4] || (te[4] = (w) => N.value = w),
                                  class: "mm-seg__edit",
                                  rows: "3",
                                  "data-test": `mm-seg-edit-${Z}`
                                }, null, 8, Ks), [
                                  [e.vModelText, N.value]
                                ]),
                                e.createElementVNode("div", Hs, [
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "ss-btn sm primary",
                                    disabled: D.value || !N.value.trim(),
                                    "data-test": `mm-seg-save-${Z}`,
                                    onClick: (w) => Qe(Z)
                                  }, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass(D.value ? "ri-loader-4-line spin" : "ri-check-line")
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
                                  ], 8, Ws),
                                  e.createElementVNode(
                                    "button",
                                    {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: te[5] || (te[5] = (w) => k.value = "")
                                    },
                                    e.toDisplayString(P.$t("取消")),
                                    1
                                    /* TEXT */
                                  )
                                ])
                              ],
                              64
                              /* STABLE_FRAGMENT */
                            )) : (e.openBlock(), e.createElementBlock(
                              "p",
                              Gs,
                              e.toDisplayString(A.value.get(Z).text),
                              1
                              /* TEXT */
                            )),
                            u.value === Z && ne(Z) ? (e.openBlock(), e.createElementBlock("div", Ys, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": te[6] || (te[6] = (w) => r.value = w),
                                type: "text",
                                placeholder: P.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                                "data-test": `mm-seg-return-note-${Z}`
                              }, null, 8, Js), [
                                [e.vModelText, r.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm danger",
                                disabled: D.value,
                                "data-test": `mm-seg-return-ok-${Z}`,
                                onClick: (w) => Ze(Z)
                              }, e.toDisplayString(P.$t("确认退回")), 9, Qs),
                              e.createElementVNode(
                                "button",
                                {
                                  type: "button",
                                  class: "ss-link",
                                  onClick: te[7] || (te[7] = (w) => u.value = "")
                                },
                                e.toDisplayString(P.$t("取消")),
                                1
                                /* TEXT */
                              )
                            ])) : e.createCommentVNode("v-if", !0)
                          ]),
                          k.value !== Z && u.value !== Z && E.value !== Z && (H(Z) || ne(Z) || b.value) ? (e.openBlock(), e.createElementBlock("div", Zs, [
                            b.value ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-move-${Z}`,
                              onClick: (w) => ye(Z)
                            }, [
                              te[13] || (te[13] = e.createElementVNode(
                                "i",
                                { class: "ri-user-shared-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(P.$t("改发言人")),
                                1
                                /* TEXT */
                              )
                            ], 8, Xs)) : e.createCommentVNode("v-if", !0),
                            H(Z) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 1,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-modify-${Z}`,
                              onClick: (w) => Fe(Z)
                            }, [
                              te[14] || (te[14] = e.createElementVNode(
                                "i",
                                { class: "ri-pencil-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(P.$t("修改")),
                                1
                                /* TEXT */
                              )
                            ], 8, xs)) : e.createCommentVNode("v-if", !0),
                            ne(Z) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 2,
                              type: "button",
                              class: "mm-op danger",
                              "data-test": `mm-seg-return-${Z}`,
                              onClick: (w) => Je(Z)
                            }, e.toDisplayString(P.$t("退回给发言人")), 9, er)) : e.createCommentVNode("v-if", !0)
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
            ], 10, bs))),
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
          e.createElementVNode("div", tr, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(y.value, (Q) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: Q.id
                },
                [
                  a.value === "mine" && Y(Q.id).length ? (e.openBlock(), e.createElementBlock("div", {
                    key: 0,
                    class: "mm-ctx",
                    "data-test": `mm-ctx-${Q.id}`
                  }, [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "mm-ctx__btn",
                      "aria-expanded": ae(Q.id),
                      "data-test": `mm-ctx-toggle-${Q.id}`,
                      onClick: (Z) => re(Q.id)
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(ae(Q.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(ae(Q.id) ? P.$t("收起前情（{n} 条上文）", { n: Y(Q.id).length }) : P.$t("展开前情（{n} 条上文）", { n: Y(Q.id).length })),
                        1
                        /* TEXT */
                      )
                    ], 8, nr),
                    ae(Q.id) ? (e.openBlock(), e.createElementBlock("div", {
                      key: 0,
                      class: "mm-ctx__list",
                      "data-test": `mm-ctx-list-${Q.id}`
                    }, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(Y(Q.id), (Z) => (e.openBlock(), e.createElementBlock("div", {
                          key: Z.id,
                          class: "mm-ctx__item",
                          "data-test": `mm-ctx-seg-${Z.id}`
                        }, [
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av xs",
                              style: e.normalizeStyle({ background: e.unref(de)(x(Z.id)).color })
                            },
                            e.toDisplayString(e.unref(de)(x(Z.id)).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode("div", sr, [
                            e.createElementVNode("div", rr, [
                              e.createElementVNode(
                                "span",
                                ir,
                                e.toDisplayString(x(Z.id)),
                                1
                                /* TEXT */
                              ),
                              p.value ? (e.openBlock(), e.createElementBlock("button", {
                                key: 0,
                                type: "button",
                                class: e.normalizeClass(["mm-play", { on: V.value === Z.id }]),
                                title: V.value === Z.id ? P.$t("暂停") : P.$t("播放这段原声"),
                                "data-test": `mm-ctx-play-${Z.id}`,
                                onClick: (w) => ge(Z.id)
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(ke(Z.id))
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createElementVNode(
                                  "time",
                                  null,
                                  e.toDisplayString(e.unref(De)(Z.start)),
                                  1
                                  /* TEXT */
                                )
                              ], 10, cr)) : (e.openBlock(), e.createElementBlock(
                                "time",
                                dr,
                                e.toDisplayString(e.unref(De)(Z.start)),
                                1
                                /* TEXT */
                              ))
                            ]),
                            e.createElementVNode(
                              "p",
                              mr,
                              e.toDisplayString(Z.text),
                              1
                              /* TEXT */
                            )
                          ])
                        ], 8, or))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ], 8, ar)) : e.createCommentVNode("v-if", !0)
                  ], 8, lr)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode(
                    "div",
                    e.mergeProps({ ref_for: !0 }, j(Q.id)),
                    [
                      e.createElementVNode(
                        "span",
                        {
                          class: "mm-av",
                          style: e.normalizeStyle({ background: e.unref(de)(x(Q.id)).color })
                        },
                        e.toDisplayString(e.unref(de)(x(Q.id)).text),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode("div", ur, [
                        e.createElementVNode("div", pr, [
                          e.createElementVNode(
                            "span",
                            vr,
                            e.toDisplayString(x(Q.id)),
                            1
                            /* TEXT */
                          ),
                          p.value ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: e.normalizeClass(["mm-play", { on: V.value === Q.id }]),
                            title: V.value === Q.id ? P.$t("暂停") : P.$t("播放这段原声"),
                            "data-test": `mm-seg-play-${Q.id}`,
                            onClick: (Z) => ge(Q.id)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(ke(Q.id))
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createElementVNode(
                              "time",
                              null,
                              e.toDisplayString(e.unref(De)(Q.start)),
                              1
                              /* TEXT */
                            )
                          ], 10, kr)) : (e.openBlock(), e.createElementBlock(
                            "time",
                            yr,
                            e.toDisplayString(e.unref(De)(Q.start)),
                            1
                            /* TEXT */
                          )),
                          R(Q.id) ? (e.openBlock(), e.createElementBlock(
                            "span",
                            gr,
                            e.toDisplayString(P.$t("本人")),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          Q.originalText !== void 0 && Q.originalText !== Q.text ? (e.openBlock(), e.createElementBlock("span", {
                            key: 3,
                            class: "mm-mini",
                            title: P.$t("原文：{t}", { t: Q.originalText || "" })
                          }, e.toDisplayString(P.$t("已修改")), 9, fr)) : e.createCommentVNode("v-if", !0),
                          Q.originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                            key: 4,
                            class: "mm-mini",
                            title: P.$t("识别时是 {l}", { l: Q.originalSpeakerLabel })
                          }, e.toDisplayString(P.$t("已改发言人")), 9, Er)) : e.createCommentVNode("v-if", !0)
                        ]),
                        E.value === Q.id && b.value ? (e.openBlock(), e.createBlock(It, {
                          key: 0,
                          detail: n.detail,
                          "segment-id": Q.id,
                          onDone: Ae
                        }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                        k.value === Q.id && H(Q.id) ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 1 },
                          [
                            e.withDirectives(e.createElementVNode("textarea", {
                              "onUpdate:modelValue": te[8] || (te[8] = (Z) => N.value = Z),
                              class: "mm-seg__edit",
                              rows: "3",
                              "data-test": `mm-seg-edit-${Q.id}`
                            }, null, 8, Nr), [
                              [e.vModelText, N.value]
                            ]),
                            e.createElementVNode("div", Vr, [
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm primary",
                                disabled: D.value || !N.value.trim(),
                                "data-test": `mm-seg-save-${Q.id}`,
                                onClick: (Z) => Qe(Q.id)
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(D.value ? "ri-loader-4-line spin" : "ri-check-line")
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
                              ], 8, $r),
                              e.createElementVNode(
                                "button",
                                {
                                  type: "button",
                                  class: "ss-link",
                                  onClick: te[9] || (te[9] = (Z) => k.value = "")
                                },
                                e.toDisplayString(P.$t("取消")),
                                1
                                /* TEXT */
                              )
                            ])
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : (e.openBlock(), e.createElementBlock(
                          "p",
                          br,
                          e.toDisplayString(Q.text),
                          1
                          /* TEXT */
                        )),
                        u.value === Q.id && ne(Q.id) ? (e.openBlock(), e.createElementBlock("div", hr, [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": te[10] || (te[10] = (Z) => r.value = Z),
                            type: "text",
                            placeholder: P.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                            "data-test": `mm-seg-return-note-${Q.id}`
                          }, null, 8, _r), [
                            [e.vModelText, r.value]
                          ]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm danger",
                            disabled: D.value,
                            "data-test": `mm-seg-return-ok-${Q.id}`,
                            onClick: (Z) => Ze(Q.id)
                          }, e.toDisplayString(P.$t("确认退回")), 9, Br),
                          e.createElementVNode(
                            "button",
                            {
                              type: "button",
                              class: "ss-link",
                              onClick: te[11] || (te[11] = (Z) => u.value = "")
                            },
                            e.toDisplayString(P.$t("取消")),
                            1
                            /* TEXT */
                          )
                        ])) : e.createCommentVNode("v-if", !0)
                      ]),
                      k.value !== Q.id && u.value !== Q.id && E.value !== Q.id && (H(Q.id) || ne(Q.id) || b.value) ? (e.openBlock(), e.createElementBlock("div", Sr, [
                        b.value ? (e.openBlock(), e.createElementBlock("button", {
                          key: 0,
                          type: "button",
                          class: "mm-op",
                          "data-test": `mm-seg-move-${Q.id}`,
                          onClick: (Z) => ye(Q.id)
                        }, [
                          te[15] || (te[15] = e.createElementVNode(
                            "i",
                            { class: "ri-user-shared-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(P.$t("改发言人")),
                            1
                            /* TEXT */
                          )
                        ], 8, Dr)) : e.createCommentVNode("v-if", !0),
                        H(Q.id) ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "mm-op",
                          "data-test": `mm-seg-modify-${Q.id}`,
                          onClick: (Z) => Fe(Q.id)
                        }, [
                          te[16] || (te[16] = e.createElementVNode(
                            "i",
                            { class: "ri-pencil-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(P.$t("修改")),
                            1
                            /* TEXT */
                          )
                        ], 8, wr)) : e.createCommentVNode("v-if", !0),
                        ne(Q.id) ? (e.openBlock(), e.createElementBlock("button", {
                          key: 2,
                          type: "button",
                          class: "mm-op danger",
                          "data-test": `mm-seg-return-${Q.id}`,
                          onClick: (Z) => Je(Q.id)
                        }, e.toDisplayString(P.$t("退回给发言人")), 9, Cr)) : e.createCommentVNode("v-if", !0)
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
        $s,
        e.toDisplayString(P.$t("还没有纪要内容：上传会议文件、处理完成后在这里按议题整理")),
        1
        /* TEXT */
      )),
      g.value ? (e.openBlock(), e.createElementBlock("p", Tr, [
        te[17] || (te[17] = e.createElementVNode(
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
      ])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Mr = /* @__PURE__ */ ce(Ir, [["__scopeId", "data-v-8ab554c7"]]), ct = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/markdown.ts"];
if (!ct) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/markdown.ts");
ct.default;
const Ar = {
  class: "mm-plan",
  "data-test": "mm-plan"
}, jr = {
  key: 0,
  class: "mm-plan__empty"
}, zr = { class: "mm-plan__head" }, Lr = { class: "ss-muted" }, Fr = {
  key: 0,
  class: "ss-chip ok"
}, Pr = {
  key: 0,
  class: "mm-plan__owner",
  "data-test": "mm-plan-owner"
}, Ur = ["disabled"], Or = {
  key: 1,
  class: "ss-note"
}, Rr = {
  key: 2,
  class: "ss-note"
}, qr = { class: "mm-plan__summary" }, Kr = { class: "mm-plan__sumhead" }, Hr = ["innerHTML"], Wr = {
  key: 2,
  class: "ss-muted"
}, Gr = { class: "mm-plan__sumhead" }, Yr = { class: "ss-muted" }, Jr = { class: "ss-table-wrap" }, Qr = {
  key: 0,
  class: "c-del"
}, Zr = { key: 0 }, Xr = ["data-test"], xr = { class: "num" }, ei = ["onUpdate:modelValue"], ti = { value: "" }, li = ["value"], ni = { key: 1 }, ai = { class: "wrap" }, oi = ["onUpdate:modelValue", "placeholder"], si = { key: 1 }, ri = {
  key: 2,
  class: "mm-plan__from"
}, ii = { class: "wrap" }, ci = ["onUpdate:modelValue", "placeholder"], di = { key: 1 }, mi = ["onUpdate:modelValue", "data-test"], ui = { key: 1 }, pi = {
  key: 2,
  class: "mm-plan__warn"
}, vi = { class: "mm-plan__to" }, ki = {
  key: 0,
  class: "mm-plan__warn"
}, yi = { key: 0 }, gi = ["title"], fi = { key: 2 }, Ei = { key: 0 }, Ni = ["title", "onClick"], Vi = { key: 0 }, $i = ["colspan"], bi = {
  key: 3,
  class: "mm-plan__problems"
}, hi = {
  key: 4,
  class: "ss-actions"
}, _i = ["disabled"], Bi = ["disabled"], Si = ["disabled"], Di = {
  key: 2,
  class: "ss-note danger"
}, wi = /* @__PURE__ */ e.defineComponent({
  __name: "PlanPanel",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(n, { emit: v }) {
    const l = n, m = v, f = ue.useNotificationStore(), s = e.ref({ depts: [], people: [] }), a = e.ref([]), c = e.ref(""), i = e.ref(!1), k = e.ref(!1), N = e.ref(!1), u = e.ref([]), r = e.ref(""), E = e.ref(""), D = nt(Date.now()), o = e.computed(() => l.detail.meeting), g = e.computed(() => o.value.plan), B = e.computed(() => o.value.status === "plan_confirm" && l.detail.my.isPlanOwner), L = e.computed(() => l.detail.my.isHost && (o.value.status === "pending_owner" || o.value.status === "plan_confirm"));
    function A(R) {
      return l.detail.names[R]?.name || s.value.people.find((Y) => Y.id === R)?.name || R;
    }
    function C(R) {
      return s.value.depts.find((Y) => Y.id === R)?.name || R || "-";
    }
    function T(R) {
      const Y = s.value.depts.find((re) => re.id === R)?.leaderIds?.[0], ae = Y ? s.value.people.find((re) => re.id === Y) : void 0;
      return ae && !ae.left ? ae.name : "";
    }
    function F(R) {
      return R ? s.value.people.filter((Y) => Y.deptId === R && !Y.left).map((Y) => Y.id) : [];
    }
    function X(R) {
      return R.assigneeId ? A(R.assigneeId) : T(R.deptId);
    }
    function M(R, Y) {
      Y ? R.assigneeId = Y : delete R.assigneeId, i.value = !0;
    }
    function z(R) {
      return R ? o.value.decisions.findIndex((Y) => Y.id === R) + 1 : 0;
    }
    function y() {
      a.value = (g.value?.items || []).map((R) => ({ ...R })), c.value = g.value?.summary || "", i.value = !1, k.value = !1, N.value = !1;
    }
    e.watch(g, () => {
      i.value || y();
    }, { immediate: !0, deep: !0 });
    const _ = e.computed(() => {
      const R = g.value;
      return R ? R.ownerIds?.length ? R.ownerIds : R.ownerId ? [R.ownerId] : [] : [];
    }), b = e.computed(() => _.value.map((R) => A(R)).filter(Boolean).join(t.t("、"))), q = e.computed(() => u.value.length === _.value.length && u.value.every((R) => _.value.includes(R)));
    e.watch(() => _.value.join(","), () => {
      u.value = [..._.value];
    }, { immediate: !0 });
    const O = e.computed(() => {
      const R = [];
      return a.value.length || R.push(t.t("至少保留一项任务")), a.value.forEach((Y, ae) => {
        const re = ae + 1;
        Y.deptId || R.push(t.t("第 {n} 项没有选责任部门", { n: re })), Y.title.trim() || R.push(t.t("第 {n} 项没有填执行事项", { n: re })), /^\d{4}-\d{2}-\d{2}$/.test(Y.due || "") || R.push(t.t("第 {n} 项没有设完成时间", { n: re })), Y.deptId && !Y.assigneeId && s.value.depts.length && !T(Y.deptId) && R.push(t.t("第 {n} 项的部门没有负责人，请在「下发给」里选人", { n: re }));
      }), R;
    });
    function h() {
      a.value.push({ id: `new-${Date.now().toString(36)}-${a.value.length}`, deptId: "", title: "", standard: "", due: "" }), i.value = !0;
    }
    function p(R) {
      a.value.splice(R, 1), i.value = !0;
    }
    async function d() {
      if (!(!u.value.length || r.value)) {
        r.value = "owner", E.value = "";
        try {
          const R = [...u.value];
          await J("meeting.plan.owner", { id: o.value.id, ownerIds: R }), f.success(t.t("已指定 {name} 为任务负责人，已通知确认方案", { name: R.map((Y) => A(Y)).join(t.t("、")) })), m("changed");
        } catch (R) {
          E.value = le.errorMessage(R);
        } finally {
          r.value = "";
        }
      }
    }
    async function U(R = !1) {
      if (N.value = !0, O.value.length)
        return E.value = t.t("还有没填完的任务，先补齐再保存"), !1;
      r.value = "save", E.value = "";
      try {
        return await J("meeting.plan.save", { id: o.value.id, items: a.value.map((Y) => ({ ...Y, title: Y.title.trim(), standard: Y.standard.trim() })), summary: c.value }), i.value = !1, k.value = !1, R || f.success(t.t("方案已保存")), m("changed"), !0;
      } catch (Y) {
        return E.value = le.errorMessage(Y), !1;
      } finally {
        r.value = "";
      }
    }
    async function x() {
      if (N.value = !0, O.value.length) {
        E.value = t.t("还有没填完的任务，先补齐再确认");
        return;
      }
      if (window.confirm(t.t("确认后将生成 {n} 项任务，按「下发给」一栏下发，方案不能再改。确定？", { n: a.value.length })) && !(i.value && !await U(!0))) {
        r.value = "confirm", E.value = "";
        try {
          await J("meeting.plan.confirm", { id: o.value.id }), f.success(t.t("方案已确认，任务已下发")), m("changed");
        } catch (R) {
          E.value = le.errorMessage(R);
        } finally {
          r.value = "";
        }
      }
    }
    return e.onMounted(async () => {
      try {
        s.value = await je();
      } catch (R) {
        E.value = le.errorMessage(R);
      }
    }), (R, Y) => (e.openBlock(), e.createElementBlock("section", Ar, [
      g.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("header", zr, [
            e.createElementVNode(
              "h4",
              null,
              e.toDisplayString(R.$t("AI 执行方案")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Lr,
              e.toDisplayString(R.$t("生成于 {t}", { t: e.unref(we)(g.value.generatedAt) })),
              1
              /* TEXT */
            ),
            Y[9] || (Y[9] = e.createElementVNode(
              "span",
              { class: "mm-grow" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["ss-chip", _.value.length ? "brand" : "warn"]),
                "data-test": "mm-plan-owner-chip"
              },
              e.toDisplayString(_.value.length ? R.$t("任务负责人：{name}", { name: b.value }) : R.$t("还没有指定任务负责人")),
              3
              /* TEXT, CLASS */
            ),
            g.value.confirmedAt ? (e.openBlock(), e.createElementBlock(
              "span",
              Fr,
              e.toDisplayString(R.$t("{t} 已确认", { t: e.unref(we)(g.value.confirmedAt) })),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createCommentVNode(" 主持人指定任务负责人 "),
          L.value ? (e.openBlock(), e.createElementBlock("div", Pr, [
            Y[10] || (Y[10] = e.createElementVNode(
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
              e.toDisplayString(o.value.status === "pending_owner" ? R.$t("指定任务负责人（可多选）：其中任何一位都能确认方案，确认后按部门下发给各部门负责人") : R.$t("更换任务负责人（可多选）")),
              1
              /* TEXT */
            ),
            e.createVNode(Ye, {
              values: u.value,
              "onUpdate:values": Y[0] || (Y[0] = (ae) => u.value = ae),
              multiple: "",
              max: 10,
              class: "mm-plan__owner-pick",
              people: s.value,
              "aria-label": R.$t("任务负责人"),
              "data-test": "mm-plan-owner-select"
            }, null, 8, ["values", "people", "aria-label"]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !u.value.length || q.value || !!r.value,
              "data-test": "mm-plan-owner-save",
              onClick: d
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(r.value === "owner" ? "ri-loader-4-line spin" : "ri-check-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(R.$t("指定")),
                1
                /* TEXT */
              )
            ], 8, Ur)
          ])) : o.value.status === "pending_owner" ? (e.openBlock(), e.createElementBlock("p", Or, [
            Y[11] || (Y[11] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(R.$t("等待主持人 {name} 指定任务负责人", { name: A(o.value.hostId) })),
              1
              /* TEXT */
            )
          ])) : o.value.status === "plan_confirm" && !n.detail.my.isPlanOwner ? (e.openBlock(), e.createElementBlock("p", Rr, [
            Y[12] || (Y[12] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(R.$t("等待任务负责人 {name} 确认方案", { name: b.value })),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 方案概述 "),
          e.createElementVNode("div", qr, [
            e.createElementVNode("div", Kr, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(R.$t("方案概述")),
                1
                /* TEXT */
              ),
              B.value && !k.value ? (e.openBlock(), e.createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: "ss-link",
                  onClick: Y[1] || (Y[1] = (ae) => k.value = !0)
                },
                e.toDisplayString(R.$t("编辑")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            k.value ? e.withDirectives((e.openBlock(), e.createElementBlock(
              "textarea",
              {
                key: 0,
                "onUpdate:modelValue": Y[2] || (Y[2] = (ae) => c.value = ae),
                rows: "6",
                class: "mm-plan__textarea",
                onInput: Y[3] || (Y[3] = (ae) => i.value = !0)
              },
              null,
              544
              /* NEED_HYDRATION, NEED_PATCH */
            )), [
              [e.vModelText, c.value]
            ]) : c.value.trim() ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createCommentVNode(" eslint-disable-next-line vue/no-v-html -- renderMarkdown 已过 sanitizeHtml "),
                e.createElementVNode("div", {
                  class: "mm-plan__md",
                  innerHTML: e.unref(ct.renderMarkdown)(c.value)
                }, null, 8, Hr)
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              "p",
              Wr,
              e.toDisplayString(R.$t("（没有概述）")),
              1
              /* TEXT */
            ))
          ]),
          e.createCommentVNode(" 任务清单 "),
          e.createElementVNode("div", Gr, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(R.$t("任务清单 · {n} 项", { n: a.value.length })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Yr,
              e.toDisplayString(R.$t("每项一个责任部门；「下发给」默认是该部门在通讯录里的第一位负责人，可以改成任何人")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", Jr, [
            e.createElementVNode(
              "table",
              {
                class: e.normalizeClass(["ss-table mm-plan__table", { edit: B.value }])
              },
              [
                e.createElementVNode("colgroup", null, [
                  Y[13] || (Y[13] = e.createElementVNode(
                    "col",
                    { class: "c-no" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  Y[14] || (Y[14] = e.createElementVNode(
                    "col",
                    { class: "c-dept" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  Y[15] || (Y[15] = e.createElementVNode(
                    "col",
                    null,
                    null,
                    -1
                    /* CACHED */
                  )),
                  Y[16] || (Y[16] = e.createElementVNode(
                    "col",
                    null,
                    null,
                    -1
                    /* CACHED */
                  )),
                  Y[17] || (Y[17] = e.createElementVNode(
                    "col",
                    { class: "c-due" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  Y[18] || (Y[18] = e.createElementVNode(
                    "col",
                    { class: "c-to" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  B.value ? (e.openBlock(), e.createElementBlock("col", Qr)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("thead", null, [
                  e.createElementVNode("tr", null, [
                    Y[19] || (Y[19] = e.createElementVNode(
                      "th",
                      null,
                      "#",
                      -1
                      /* CACHED */
                    )),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(R.$t("责任部门")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(R.$t("执行事项")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(R.$t("交付标准")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(R.$t("完成时间")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(R.$t("下发给")),
                      1
                      /* TEXT */
                    ),
                    B.value ? (e.openBlock(), e.createElementBlock("th", Zr)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("tbody", null, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(a.value, (ae, re) => (e.openBlock(), e.createElementBlock("tr", {
                      key: ae.id,
                      "data-test": `mm-plan-item-${re}`
                    }, [
                      e.createElementVNode(
                        "td",
                        xr,
                        e.toDisplayString(re + 1),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", null, [
                        B.value ? e.withDirectives((e.openBlock(), e.createElementBlock("select", {
                          key: 0,
                          "onUpdate:modelValue": (H) => ae.deptId = H,
                          onChange: Y[4] || (Y[4] = (H) => i.value = !0)
                        }, [
                          e.createElementVNode(
                            "option",
                            ti,
                            e.toDisplayString(R.$t("选择部门")),
                            1
                            /* TEXT */
                          ),
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(s.value.depts, (H) => (e.openBlock(), e.createElementBlock("option", {
                              key: H.id,
                              value: H.id
                            }, e.toDisplayString(H.name), 9, li))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ], 40, ei)), [
                          [e.vModelSelect, ae.deptId]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          ni,
                          e.toDisplayString(C(ae.deptId)),
                          1
                          /* TEXT */
                        ))
                      ]),
                      e.createElementVNode("td", ai, [
                        B.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (H) => ae.title = H,
                          type: "text",
                          class: "wide",
                          placeholder: R.$t("执行事项"),
                          onInput: Y[5] || (Y[5] = (H) => i.value = !0)
                        }, null, 40, oi)), [
                          [e.vModelText, ae.title]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          si,
                          e.toDisplayString(ae.title),
                          1
                          /* TEXT */
                        )),
                        z(ae.decisionId) ? (e.openBlock(), e.createElementBlock(
                          "small",
                          ri,
                          e.toDisplayString(R.$t("来自决议 {n}", { n: z(ae.decisionId) })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("td", ii, [
                        B.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (H) => ae.standard = H,
                          type: "text",
                          class: "wide",
                          placeholder: R.$t("交付标准"),
                          onInput: Y[6] || (Y[6] = (H) => i.value = !0)
                        }, null, 40, ci)), [
                          [e.vModelText, ae.standard]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          di,
                          e.toDisplayString(ae.standard || "-"),
                          1
                          /* TEXT */
                        ))
                      ]),
                      e.createElementVNode("td", null, [
                        B.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (H) => ae.due = H,
                          type: "date",
                          "data-test": `mm-plan-due-${re}`,
                          onChange: Y[7] || (Y[7] = (H) => i.value = !0)
                        }, null, 40, mi)), [
                          [e.vModelText, ae.due]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          ui,
                          e.toDisplayString(ae.due || "-"),
                          1
                          /* TEXT */
                        )),
                        ae.due && ae.due < e.unref(D) ? (e.openBlock(), e.createElementBlock(
                          "small",
                          pi,
                          e.toDisplayString(R.$t("早于今天")),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("td", vi, [
                        B.value ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createCommentVNode(" 不选 = 部门第一负责人（显示在占位里）；部门没设负责人或要交给别人时直接选人 "),
                            e.createVNode(Ye, {
                              "model-value": ae.assigneeId || "",
                              people: s.value,
                              pinned: F(ae.deptId),
                              "pinned-label": R.$t("本部门"),
                              placeholder: T(ae.deptId) ? R.$t("默认：{name}", { name: T(ae.deptId) }) : R.$t("选择下发给谁"),
                              "aria-label": R.$t("下发给"),
                              clearable: "",
                              "data-test": `mm-plan-to-${re}`,
                              "onUpdate:modelValue": (H) => M(ae, H)
                            }, null, 8, ["model-value", "people", "pinned", "pinned-label", "placeholder", "aria-label", "data-test", "onUpdate:modelValue"]),
                            ae.deptId && !ae.assigneeId && !T(ae.deptId) && s.value.depts.length ? (e.openBlock(), e.createElementBlock(
                              "small",
                              ki,
                              e.toDisplayString(R.$t("部门没有负责人，请选人")),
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
                            X(ae) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              yi,
                              e.toDisplayString(X(ae)),
                              1
                              /* TEXT */
                            )) : ae.deptId ? (e.openBlock(), e.createElementBlock("span", {
                              key: 1,
                              class: "mm-plan__warn",
                              title: R.$t("企微通讯录里这个部门没有设置负责人，确认后无法下发")
                            }, e.toDisplayString(R.$t("部门没有负责人")), 9, gi)) : (e.openBlock(), e.createElementBlock("span", fi, "-"))
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ]),
                      B.value ? (e.openBlock(), e.createElementBlock("td", Ei, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link mm-plan__del",
                          title: R.$t("删除这项任务"),
                          onClick: (H) => p(re)
                        }, [...Y[20] || (Y[20] = [
                          e.createElementVNode(
                            "i",
                            { class: "ri-delete-bin-line" },
                            null,
                            -1
                            /* CACHED */
                          )
                        ])], 8, Ni)
                      ])) : e.createCommentVNode("v-if", !0)
                    ], 8, Xr))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  a.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", Vi, [
                    e.createElementVNode("td", {
                      colspan: B.value ? 7 : 6,
                      class: "mm-plan__none"
                    }, e.toDisplayString(R.$t("AI 没有从决议里拆出任务")), 9, $i)
                  ]))
                ])
              ],
              2
              /* CLASS */
            )
          ]),
          B.value && O.value.length && N.value ? (e.openBlock(), e.createElementBlock("ul", bi, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(O.value, (ae) => (e.openBlock(), e.createElementBlock(
                "li",
                { key: ae },
                e.toDisplayString(ae),
                1
                /* TEXT */
              ))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])) : e.createCommentVNode("v-if", !0),
          B.value ? (e.openBlock(), e.createElementBlock("div", hi, [
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm",
              "data-test": "mm-plan-add",
              onClick: h
            }, [
              Y[21] || (Y[21] = e.createElementVNode(
                "i",
                { class: "ri-add-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(R.$t("添加任务")),
                1
                /* TEXT */
              )
            ]),
            Y[22] || (Y[22] = e.createElementVNode(
              "span",
              { class: "grow" },
              null,
              -1
              /* CACHED */
            )),
            i.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn sm",
              disabled: !!r.value,
              "data-test": "mm-plan-save",
              onClick: Y[8] || (Y[8] = (ae) => U())
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(r.value === "save" ? "ri-loader-4-line spin" : "ri-save-3-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(R.$t("保存修改")),
                1
                /* TEXT */
              )
            ], 8, _i)) : e.createCommentVNode("v-if", !0),
            i.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-link",
              disabled: !!r.value,
              onClick: y
            }, e.toDisplayString(R.$t("放弃修改")), 9, Bi)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: !!r.value,
              "data-test": "mm-plan-confirm",
              onClick: x
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(r.value === "confirm" ? "ri-loader-4-line spin" : "ri-send-plane-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(R.$t("确认方案并下发")),
                1
                /* TEXT */
              )
            ], 8, Si)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        jr,
        e.toDisplayString(R.$t("纪要定稿后，主持人选择「生成任务」，AI 会在这里按决议事项生成执行方案和任务清单。")),
        1
        /* TEXT */
      )),
      E.value ? (e.openBlock(), e.createElementBlock("p", Di, [
        Y[23] || (Y[23] = e.createElementVNode(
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
      ])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Ci = /* @__PURE__ */ ce(wi, [["__scopeId", "data-v-63ed3326"]]), Ti = {
  class: "mm-dt",
  "data-test": "mm-meeting-detail"
}, Ii = {
  key: 0,
  class: "ss-note danger"
}, Mi = {
  key: 1,
  class: "ss-note"
}, Ai = {
  class: "mm-dt__sticky",
  "data-test": "mm-meeting-steps"
}, ji = { class: "mm-dt__titlerow" }, zi = { class: "mm-steps" }, Li = ["data-test"], Fi = {
  key: 0,
  class: "mm-dt__procline"
}, Pi = { class: "mm-dt__procbar" }, Ui = { class: "mm-dt__info" }, Oi = { key: 0 }, Ri = {
  key: 0,
  class: "ss-note warn"
}, qi = { class: "mm-banner__icon" }, Ki = { class: "mm-banner__text" }, Hi = { key: 0 }, Wi = {
  key: 0,
  class: "mm-banner__ops"
}, Gi = ["disabled", "data-test", "onClick"], Yi = {
  key: 0,
  class: "ri-loader-4-line spin"
}, Ji = {
  key: 2,
  class: "ss-note danger"
}, Qi = {
  class: "mm-dt__tabs",
  role: "tablist"
}, Zi = ["aria-selected", "data-test", "onClick"], Xi = {
  key: 0,
  class: "mm-dt__extra"
}, xi = { class: "mm-dt__grid" }, ec = { class: "mm-dt__main" }, tc = {
  key: 0,
  class: "mm-dt__empty"
}, lc = {
  key: 1,
  class: "ss-table-wrap"
}, nc = {
  class: "ss-table",
  "data-test": "mm-confirm-table"
}, ac = { class: "num" }, oc = ["data-test"], sc = { class: "mm-person" }, rc = { class: "num" }, ic = {
  key: 0,
  class: "ss-chip ok"
}, cc = ["title"], dc = {
  key: 2,
  class: "ss-chip warn"
}, mc = {
  key: 3,
  class: "mm-dt__note"
}, uc = { class: "ss-muted" }, pc = {
  key: 0,
  class: "mm-dt__sub"
}, vc = ["disabled"], kc = {
  key: 1,
  class: "mm-dt__empty"
}, yc = {
  key: 2,
  class: "mm-raw",
  "data-test": "mm-transcript"
}, gc = { class: "mm-dt__sub" }, fc = ["disabled"], Ec = ["disabled"], Nc = ["disabled", "title"], Vc = {
  key: 0,
  class: "mm-dt__empty"
}, $c = {
  key: 1,
  class: "ss-table-wrap"
}, bc = { class: "ss-table" }, hc = { class: "num" }, _c = { class: "num" }, Bc = ["disabled", "data-test", "onClick"], Sc = {
  key: 1,
  class: "ss-muted"
}, Dc = { class: "mm-dt__sub" }, wc = {
  key: 0,
  class: "ss-muted"
}, Cc = ["disabled"], Tc = {
  key: 2,
  class: "ss-note danger"
}, Ic = {
  key: 3,
  class: "mm-dt__empty"
}, Mc = {
  key: 4,
  class: "mm-log"
}, Ac = {
  key: 0,
  class: "mm-dt__empty"
}, jc = {
  key: 1,
  class: "mm-tasks",
  "data-test": "mm-meeting-tasks"
}, zc = ["onClick"], Lc = { class: "mm-tasks__main" }, Fc = { class: "mm-tasks__bar" }, Pc = { class: "mm-tasks__pct" }, Uc = {
  key: 0,
  class: "ss-chip bad"
}, Oc = { class: "mm-dt__side" }, Rc = { class: "mm-side" }, qc = { key: 0 }, Kc = { class: "mm-avatars" }, Hc = ["title"], Wc = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingDetail",
  props: {
    meetingId: {},
    focus: {}
  },
  emits: ["changed", "role"],
  setup(n, { expose: v, emit: l }) {
    const m = n, f = l, s = ue.useNotificationStore(), a = e.ref(null), c = e.ref(""), i = e.ref(""), k = e.ref("minutes"), N = e.ref(""), u = e.ref(0), r = e.ref(null), E = e.ref(Date.now()), D = e.ref(0), o = e.computed(() => a.value?.meeting), g = e.computed(() => ie.value?.me?.person?.id), B = e.computed(() => ie.value?.settings?.confirmTimeoutHours ?? 24), L = e.computed(() => ll(o.value.status)), A = e.computed(() => Vt[o.value.status] || "muted"), C = e.computed(() => {
      const j = o.value.status;
      return j === "pending_confirm" && a.value?.confirm.total ? t.t("待确认 {a}/{b}", { a: a.value.confirm.done, b: a.value.confirm.total }) : rt[j];
    }), T = e.computed(() => r.value?.stage || o.value.process?.stage || "extract"), F = e.computed(() => Math.max(0, Math.min(100, Math.round(r.value?.progress ?? o.value.process?.progress ?? 0)))), X = e.computed(() => [...o.value.segments].sort((j, $) => j.start - $.start)), M = e.computed(() => o.value.confirmations.find((j) => j.personId === g.value)), z = e.computed(() => o.value.files.some((j) => (j.kind === "audio" || j.kind === "video") && !!j.path)), y = e.computed(() => !!a.value?.my.isHost && a.value.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review", "failed"].includes(o.value.status) && z.value), _ = (j) => j && a.value?.names[j]?.name || "", b = e.computed(() => {
      const j = [...new Set(o.value.files.map(($) => $.kind))].map(($) => Dt[$]).join(" / ");
      return j ? `${ut[o.value.source]} ${j}` : ut[o.value.source];
    }), q = e.computed(() => {
      const j = a.value?.confirm;
      return j?.total ? j.done >= j.total ? t.t("均已确认") : t.t("已确认 {a}/{b}", { a: j.done, b: j.total }) : "";
    });
    function O(j) {
      return o.value.segments.filter(($) => Re(o.value, $.speakerLabel) === j).length;
    }
    function h(j) {
      return j.objection ? "warn" : j.status === "done" ? "ok" : j.status === "cancelled" ? "muted" : j.status === "to_accept" ? "brand" : "muted";
    }
    const p = e.computed(() => {
      if (!a.value) return [];
      const j = a.value.confirm, $ = [
        { key: "minutes", title: t.t("纪要内容") },
        { key: "confirm", title: t.t("发言确认"), extra: j?.total ? `${j.done}/${j.total}` : "" },
        { key: "transcript", title: t.t("转写原文") },
        { key: "files", title: t.t("文件与处理记录") }
      ];
      return (o.value.plan || ["pending_owner", "plan_confirm", "dispatched"].includes(o.value.status)) && $.push({ key: "plan", title: t.t("执行方案") }), (o.value.status === "dispatched" || a.value?.tasks.length) && $.push({ key: "tasks", title: t.t("关联任务"), extra: a.value?.tasks.length ? String(a.value.tasks.length) : "" }), $;
    });
    e.watch(p, (j) => {
      j.length && !j.some(($) => $.key === k.value) && (k.value = "minutes");
    });
    const d = e.computed(() => {
      const j = a.value;
      if (!j) return null;
      const $ = j.meeting, S = j.my, V = _($.hostId), W = j.projectStatus !== "active", I = (ee, se, me = "primary") => W ? [] : [{ key: ee, label: se, kind: me }], G = (ee, se) => ({ tone: "muted", icon: "ri-time-line", title: ee, desc: se, actions: [] });
      switch ($.status) {
        case "pending_upload":
          return S.isHost ? { tone: "warn", icon: "ri-upload-cloud-2-line", title: t.t("上传会议文件，开始转写和整理"), desc: t.t("录音、录屏、文字记录都支持；优先上传录音或录屏，能按声纹自动认出发言人"), actions: I("pick", t.t("选择文件")) } : G(t.t("等待主持人 {name} 上传会议文件", { name: V }));
        case "processing":
          return { tone: "brand", icon: "ri-loader-4-line spin", title: t.t("正在处理：{stage}", { stage: Oe[T.value] }), desc: t.t("完成后自动通知每位发言人确认本人发言"), actions: [] };
        case "failed":
          return S.isHost ? { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败"), desc: $.process?.error || "", actions: I("retry", t.t("重试")) } : { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败，等待主持人 {name} 重试", { name: V }), desc: $.process?.error || "", actions: [] };
        case "pending_assign": {
          const ee = $.speakers.filter((se) => !se.personId).length;
          return S.isHost ? { tone: "warn", icon: "ri-user-search-line", title: t.t("有 {n} 位发言人没认出来，请先指认", { n: ee }), desc: t.t("试听片段后从参会人里选人；全部指认完自动进入发言确认"), actions: k.value === "minutes" ? [] : I("goMinutes", t.t("去指认")) } : G(t.t("等待主持人 {name} 指认发言人", { name: V }));
        }
        case "pending_confirm": {
          const ee = j.confirm;
          if (M.value?.status === "pending") {
            const se = $.segments.filter((ke) => S.myLabels.includes(ke.speakerLabel) || Re($, ke.speakerLabel) === g.value).length, me = M.value.returnedAt ? t.t("主持人退回了你的发言：{note}。改完后重新确认。", { note: M.value.returnNote || t.t("（没有写原因）") }) : "";
            return { tone: me ? "warn" : "brand", icon: "ri-chat-check-line", title: t.t("请核对你的 {n} 段发言", { n: se }), desc: me || t.t("有误的直接在纪要里修改；没问题就点「确认我的发言」"), actions: I("confirm", t.t("确认我的发言")) };
          }
          return M.value?.status === "confirmed" ? { tone: "ok", icon: "ri-check-double-line", title: t.t("你已确认本人发言"), desc: t.t("其他发言人确认中（{a}/{b}），全部确认后进入主持人终审", { a: ee.done, b: ee.total }), actions: [] } : { tone: "brand", icon: "ri-chat-check-line", title: t.t("发言人确认中 {a}/{b}", { a: ee.done, b: ee.total }), desc: S.isHost ? t.t("全部确认后自动进入你的终审；超时未确认的系统自动催办") : t.t("全部确认后进入主持人终审"), actions: k.value === "confirm" ? [] : [{ key: "goConfirm", label: t.t("查看确认进度"), kind: "soft" }] };
        }
        case "pending_review":
          return S.isHost ? { tone: "brand", icon: "ri-check-line", title: t.t("{n} 位发言人已全部确认，等你终审", { n: j.confirm.total }), desc: t.t("可直接修改任意段落，或把某段退回给指定发言人（只有被退回的人需要重新确认）"), actions: I("approve", t.t("审核通过")) } : G(t.t("发言人已全部确认，等待主持人 {name} 终审", { name: V }));
        case "finalized":
          return S.isHost ? {
            tone: "ok",
            icon: "ri-file-shield-2-line",
            title: t.t("纪要已定稿，下一步：是否生成任务？"),
            desc: $.decisions.length ? t.t("AI 识别出 {n} 项决议事项；选「生成任务」由 AI 拆成执行方案，再由你指定任务负责人", { n: $.decisions.length }) : t.t("没有识别到决议事项，一般选「无需生成任务」结束会议"),
            actions: W ? [] : [{ key: "generate", label: t.t("生成任务"), kind: "primary" }, { key: "none", label: t.t("无需生成任务"), kind: "plain" }]
          } : G(t.t("纪要已定稿，等待主持人 {name} 选择是否生成任务", { name: V }));
        case "ended":
          return { tone: "muted", icon: "ri-flag-line", title: t.t("会议已结束（无需生成任务）"), desc: $.finalizedAt ? t.t("纪要于 {t} 定稿", { t: we($.finalizedAt) }) : "", actions: [] };
        case "pending_owner":
          return S.isHost ? { tone: "brand", icon: "ri-user-star-line", title: t.t("执行方案已生成，请指定任务负责人"), desc: t.t("任务负责人负责确认方案；确认后自动下发给各部门负责人"), actions: k.value === "plan" ? [] : I("goPlan", t.t("去指定")) } : G(t.t("执行方案已生成，等待主持人 {name} 指定任务负责人", { name: V }));
        case "plan_confirm":
          return S.isPlanOwner ? { tone: "brand", icon: "ri-file-list-3-line", title: t.t("请确认执行方案"), desc: t.t("可以编辑任务、增删、设完成时间；确认后按部门下发给第一负责人"), actions: k.value === "plan" ? [] : I("goPlan", t.t("去确认方案")) } : G(t.t("等待任务负责人 {name} 确认方案", { name: ($.plan?.ownerIds?.length ? $.plan.ownerIds : $.plan?.ownerId ? [$.plan.ownerId] : []).map((ee) => _(ee)).filter(Boolean).join(t.t("、")) }));
        case "dispatched":
          return { tone: "ok", icon: "ri-send-plane-line", title: t.t("已派发 {n} 项任务", { n: j.tasks.length || $.taskIds.length }), desc: t.t("各部门负责人接收后开始执行，进度在「任务」里跟进"), actions: k.value === "tasks" ? [] : [{ key: "goTasks", label: t.t("查看关联任务"), kind: "soft" }] };
        default:
          return null;
      }
    });
    async function U() {
      const j = m.meetingId;
      try {
        const $ = await J("meeting.get", { id: j });
        if (j !== m.meetingId) return;
        a.value = $, c.value = "", $?.meeting?.status !== "processing" && (r.value = null);
      } catch ($) {
        c.value = le.errorMessage($);
      }
    }
    function x() {
      U(), f("changed");
    }
    let R = null;
    function Y() {
      R && clearTimeout(R), R = setTimeout(() => {
        R = null, U();
      }, 300);
    }
    async function ae(j) {
      if (!(!a.value || i.value)) {
        i.value = "exportAudio", c.value = "";
        try {
          const $ = await J("meeting.exportAudio", { id: a.value.meeting.id, ...j ? { fileId: j } : {} });
          $ && s.success(t.t("已导出：{name}", { name: $.name }));
        } catch ($) {
          c.value = le.errorMessage($), s.error(le.errorMessage($));
        } finally {
          i.value = "";
        }
      }
    }
    async function re(j) {
      if (j === "goPlan") {
        k.value = "plan";
        return;
      }
      if (j === "goTasks") {
        k.value = "tasks";
        return;
      }
      if (j === "goMinutes") {
        k.value = "minutes";
        return;
      }
      if (j === "goConfirm") {
        k.value = "confirm";
        return;
      }
      if (!a.value || i.value) return;
      const $ = a.value.meeting.id;
      if (!(j === "approve" && !window.confirm(t.t("审核通过后纪要锁定，不能再改，并通知全部参会人。确定通过？"))) && !(j === "none" && !window.confirm(t.t("确定无需生成任务？会议将直接结束。"))) && !(j === "reprocess" && !window.confirm(t.t("用当前的转写模型把这场会议重新转写一遍？发言人识别、确认状态和对纪要的修改都会清掉，处理完重新走确认。")))) {
        i.value = j, c.value = "";
        try {
          j === "pick" ? await J("meeting.pickFiles", { id: $ }) && s.success(t.t("文件已上传，开始处理")) : j === "retry" ? await J("meeting.retry", { id: $ }) : j === "reprocess" ? (await J("meeting.reprocess", { id: $ }), s.success(t.t("已开始重新转写"))) : j === "confirm" ? (await J("meeting.confirm", { id: $ }), s.success(t.t("已确认你的发言"))) : j === "approve" ? (await J("meeting.review.approve", { id: $ }), s.success(t.t("纪要已定稿，已通知参会人"))) : j === "generate" ? (await J("meeting.decide", { id: $, decision: "generate" }), s.success(t.t("执行方案已生成，下一步指定任务负责人")), k.value = "plan") : j === "none" && await J("meeting.decide", { id: $, decision: "none" }), await U(), f("changed");
        } catch (S) {
          c.value = le.errorMessage(S), s.error(le.errorMessage(S));
        } finally {
          i.value = "";
        }
      }
    }
    e.watch(() => m.focus?.seq, () => {
      const j = m.focus;
      if (!j) return;
      const $ = ["minutes", "confirm", "transcript", "files", "plan", "tasks"];
      j.tab && $.includes(j.tab) && (k.value = j.tab), j.anchor && ($.includes(j.anchor) ? k.value = j.anchor : (k.value = "minutes", N.value = j.anchor, u.value = j.seq));
    }, { immediate: !0 }), e.watch(() => fl(a.value, g.value), (j) => {
      j && f("role", j);
    }, { immediate: !0 });
    let H = null;
    e.watch(() => a.value?.meeting.status === "processing", (j) => {
      j && !H && (H = setInterval(() => {
        E.value = Date.now();
      }, 1e3)), !j && H && (clearInterval(H), H = null);
    }, { immediate: !0 });
    let ne = null;
    return e.onMounted(() => {
      U(), ne = Ce((j) => {
        if (j?.type === "changed") {
          (j.scope === "all" || j.scope === "meeting" && (!j.id || j.id === m.meetingId)) && Y();
          return;
        }
        j?.type !== "process" || j.meetingId !== m.meetingId || (r.value = { stage: j.stage, progress: j.progress, text: j.text, at: Date.now() }, E.value = Date.now(), (j.stage === "done" || a.value && a.value.meeting.status !== "processing") && U());
      });
    }), e.onBeforeUnmount(() => {
      ne?.(), R && clearTimeout(R), H && clearInterval(H);
    }), v({ refresh: U }), (j, $) => (e.openBlock(), e.createElementBlock("section", Ti, [
      c.value && !a.value ? (e.openBlock(), e.createElementBlock("p", Ii, [
        $[7] || ($[7] = e.createElementVNode(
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
            onClick: U
          },
          e.toDisplayString(j.$t("重试")),
          1
          /* TEXT */
        )
      ])) : a.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Mi, [
        $[8] || ($[8] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(j.$t("正在加载会议…")),
          1
          /* TEXT */
        )
      ])),
      a.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 顶部：标题 + 状态 + 环节进度（sticky：滚动时一直看得见） "),
          e.createElementVNode("div", Ai, [
            e.createElementVNode("div", ji, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(o.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["ss-chip", A.value]),
                  "data-test": "mm-meeting-status"
                },
                e.toDisplayString(C.value),
                3
                /* TEXT, CLASS */
              ),
              $[10] || ($[10] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ol", zi, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(zt), (S, V) => (e.openBlock(), e.createElementBlock("li", {
                    key: S.key,
                    class: e.normalizeClass({ done: V < L.value || o.value.status === "dispatched" && V === L.value, cur: V === L.value && o.value.status !== "dispatched", bad: V === L.value && o.value.status === "failed" }),
                    "data-test": `mm-step-${S.key}`
                  }, [
                    $[9] || ($[9] = e.createElementVNode(
                      "i",
                      { class: "mm-steps__dot" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(S.label),
                      1
                      /* TEXT */
                    )
                  ], 10, Li))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ]),
            o.value.status === "processing" ? (e.openBlock(), e.createElementBlock("div", Fi, [
              e.createElementVNode("span", Pi, [
                e.createElementVNode(
                  "i",
                  {
                    style: e.normalizeStyle({ width: `${F.value}%` })
                  },
                  null,
                  4
                  /* STYLE */
                )
              ]),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(j.$t("处理中 · {stage} {p}%", { stage: e.unref(Oe)[T.value], p: F.value })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("p", Ui, [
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
              e.toDisplayString(e.unref(we)(o.value.time)),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(j.$t("主持人 {name}", { name: _(o.value.hostId) })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(b.value),
              1
              /* TEXT */
            ),
            o.value.durationSec ? (e.openBlock(), e.createElementBlock(
              "span",
              Oi,
              e.toDisplayString(e.unref(ul)(o.value.durationSec)),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          a.value.projectStatus !== "active" ? (e.openBlock(), e.createElementBlock("p", Ri, [
            $[11] || ($[11] = e.createElementVNode(
              "i",
              { class: "ri-lock-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(a.value.projectStatus === "archived" ? j.$t("项目已归档，会议只读") : j.$t("项目结项中，会议只读")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 当前环节的操作横幅 "),
          d.value ? (e.openBlock(), e.createElementBlock(
            "div",
            {
              key: 1,
              class: e.normalizeClass(["mm-banner", d.value.tone]),
              "data-test": "mm-meeting-banner"
            },
            [
              e.createElementVNode("span", qi, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(d.value.icon)
                  },
                  null,
                  2
                  /* CLASS */
                )
              ]),
              e.createElementVNode("div", Ki, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(d.value.title),
                  1
                  /* TEXT */
                ),
                d.value.desc ? (e.openBlock(), e.createElementBlock(
                  "small",
                  Hi,
                  e.toDisplayString(d.value.desc),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              d.value.actions.length ? (e.openBlock(), e.createElementBlock("div", Wi, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(d.value.actions, (S) => (e.openBlock(), e.createElementBlock("button", {
                    key: S.key,
                    type: "button",
                    class: e.normalizeClass(["mm-btn", S.kind]),
                    disabled: !!i.value,
                    "data-test": `mm-action-${S.key}`,
                    onClick: (V) => re(S.key)
                  }, [
                    i.value === S.key ? (e.openBlock(), e.createElementBlock("i", Yi)) : e.createCommentVNode("v-if", !0),
                    e.createTextVNode(
                      e.toDisplayString(S.label),
                      1
                      /* TEXT */
                    )
                  ], 10, Gi))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0)
            ],
            2
            /* CLASS */
          )) : e.createCommentVNode("v-if", !0),
          c.value ? (e.openBlock(), e.createElementBlock("p", Ji, [
            $[12] || ($[12] = e.createElementVNode(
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
          e.createCommentVNode(" 内容页签 "),
          e.createElementVNode("nav", Qi, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(p.value, (S) => (e.openBlock(), e.createElementBlock("button", {
                key: S.key,
                type: "button",
                role: "tab",
                class: e.normalizeClass({ on: k.value === S.key }),
                "aria-selected": k.value === S.key,
                "data-test": `mm-dtab-${S.key}`,
                onClick: (V) => k.value = S.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(S.title),
                  1
                  /* TEXT */
                ),
                S.extra ? (e.openBlock(), e.createElementBlock(
                  "span",
                  Xi,
                  e.toDisplayString(S.extra),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, Zi))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", xi, [
            e.createElementVNode("div", ec, [
              e.createCommentVNode(" 纪要内容 "),
              k.value === "minutes" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  o.value.status === "pending_upload" || o.value.status === "processing" || o.value.status === "failed" ? (e.openBlock(), e.createBlock(no, {
                    key: 0,
                    detail: a.value,
                    live: r.value,
                    now: E.value,
                    "wait-from": D.value,
                    onChanged: x,
                    onLog: $[0] || ($[0] = (S) => k.value = "files"),
                    onWait: $[1] || ($[1] = (S) => D.value = Date.now())
                  }, null, 8, ["detail", "live", "now", "wait-from"])) : e.createCommentVNode("v-if", !0),
                  o.value.status === "pending_assign" || a.value.my.isHost && (o.value.status === "pending_confirm" || o.value.status === "pending_review") ? (e.openBlock(), e.createBlock(Uo, {
                    key: `sa-${o.value.status}`,
                    detail: a.value,
                    onChanged: x
                  }, null, 8, ["detail"])) : e.createCommentVNode("v-if", !0),
                  o.value.segments.length || !["pending_upload", "processing", "failed"].includes(o.value.status) ? (e.openBlock(), e.createBlock(Mr, {
                    key: 2,
                    detail: a.value,
                    anchor: N.value,
                    "anchor-seq": u.value,
                    onChanged: x
                  }, null, 8, ["detail", "anchor", "anchor-seq"])) : e.createCommentVNode("v-if", !0)
                ],
                64
                /* STABLE_FRAGMENT */
              )) : k.value === "confirm" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 1 },
                [
                  e.createCommentVNode(" 发言确认 "),
                  o.value.confirmations.length ? (e.openBlock(), e.createElementBlock("div", lc, [
                    e.createElementVNode("table", nc, [
                      e.createElementVNode("thead", null, [
                        e.createElementVNode("tr", null, [
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(j.$t("发言人")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(j.$t("部门")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            ac,
                            e.toDisplayString(j.$t("发言段数")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(j.$t("状态")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(j.$t("确认时间")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(j.$t("催办")),
                            1
                            /* TEXT */
                          )
                        ])
                      ]),
                      e.createElementVNode("tbody", null, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(o.value.confirmations, (S) => (e.openBlock(), e.createElementBlock("tr", {
                            key: S.personId,
                            "data-test": `mm-confirm-${S.personId}`
                          }, [
                            e.createElementVNode("td", null, [
                              e.createElementVNode("span", sc, [
                                e.createElementVNode(
                                  "span",
                                  {
                                    class: "mm-av sm",
                                    style: e.normalizeStyle({ background: e.unref(de)(_(S.personId)).color })
                                  },
                                  e.toDisplayString(e.unref(de)(_(S.personId)).text),
                                  5
                                  /* TEXT, STYLE */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(_(S.personId)),
                                  1
                                  /* TEXT */
                                )
                              ])
                            ]),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(a.value.names[S.personId]?.deptName || "-"),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              rc,
                              e.toDisplayString(O(S.personId)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", null, [
                              S.status === "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "span",
                                ic,
                                e.toDisplayString(j.$t("已确认")),
                                1
                                /* TEXT */
                              )) : S.returnedAt ? (e.openBlock(), e.createElementBlock("span", {
                                key: 1,
                                class: "ss-chip bad",
                                title: S.returnNote || ""
                              }, e.toDisplayString(j.$t("被退回")), 9, cc)) : (e.openBlock(), e.createElementBlock(
                                "span",
                                dc,
                                e.toDisplayString(j.$t("未确认")),
                                1
                                /* TEXT */
                              )),
                              S.returnedAt && S.returnNote && S.status !== "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "small",
                                mc,
                                e.toDisplayString(S.returnNote),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0)
                            ]),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(S.confirmedAt ? e.unref(we)(S.confirmedAt) : "-"),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(S.remindedAt ? j.$t("已催办 {t}", { t: e.unref(we)(S.remindedAt) }) : "-"),
                              1
                              /* TEXT */
                            )
                          ], 8, oc))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    tc,
                    e.toDisplayString(j.$t("转写和发言人识别完成后，这里显示每位发言人的确认状态")),
                    1
                    /* TEXT */
                  )),
                  e.createElementVNode(
                    "small",
                    uc,
                    e.toDisplayString(j.$t("超过 {h} 小时未确认，系统自动催办（只提醒，不改状态）；全员确认后自动进入主持人终审。", { h: B.value })),
                    1
                    /* TEXT */
                  )
                ],
                64
                /* STABLE_FRAGMENT */
              )) : k.value === "transcript" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 2 },
                [
                  e.createCommentVNode(" 转写原文 "),
                  z.value ? (e.openBlock(), e.createElementBlock("div", pc, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(j.$t("转写原文")),
                      1
                      /* TEXT */
                    ),
                    $[13] || ($[13] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!i.value,
                      "data-test": "mm-transcript-export-audio",
                      onClick: $[2] || ($[2] = (S) => ae())
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(i.value === "exportAudio" ? "ri-loader-4-line spin" : "ri-download-2-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(j.$t("导出录音")),
                        1
                        /* TEXT */
                      )
                    ], 8, vc)
                  ])) : e.createCommentVNode("v-if", !0),
                  X.value.length ? (e.openBlock(), e.createElementBlock("ol", yc, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(X.value, (S) => (e.openBlock(), e.createElementBlock("li", {
                        key: S.id
                      }, [
                        e.createElementVNode(
                          "time",
                          null,
                          e.toDisplayString(e.unref(De)(S.start)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "b",
                          null,
                          e.toDisplayString(e.unref(it)(a.value, S.speakerLabel)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(S.originalText || S.text),
                          1
                          /* TEXT */
                        )
                      ]))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    kc,
                    e.toDisplayString(j.$t("还没有转写内容")),
                    1
                    /* TEXT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : k.value === "files" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 3 },
                [
                  e.createCommentVNode(" 文件与处理记录 "),
                  e.createElementVNode("div", gc, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(j.$t("上传的文件")),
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
                    a.value.my.isHost && a.value.projectStatus === "active" && (o.value.status === "pending_upload" || o.value.status === "failed") ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!i.value,
                      onClick: $[3] || ($[3] = (S) => re("pick"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(i.value === "pick" ? "ri-loader-4-line spin" : "ri-upload-2-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(j.$t("上传文件")),
                        1
                        /* TEXT */
                      )
                    ], 8, fc)) : e.createCommentVNode("v-if", !0),
                    z.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!i.value,
                      "data-test": "mm-files-export-audio",
                      onClick: $[4] || ($[4] = (S) => ae())
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(i.value === "exportAudio" ? "ri-loader-4-line spin" : "ri-download-2-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(j.$t("导出录音")),
                        1
                        /* TEXT */
                      )
                    ], 8, Ec)) : e.createCommentVNode("v-if", !0),
                    y.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 2,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!i.value,
                      "data-test": "mm-reprocess",
                      title: j.$t("换了更准的转写模型后，用现在的模型把这场会议重新转写一遍"),
                      onClick: $[5] || ($[5] = (S) => re("reprocess"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(i.value === "reprocess" ? "ri-loader-4-line spin" : "ri-refresh-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(j.$t("用当前模型重新转写")),
                        1
                        /* TEXT */
                      )
                    ], 8, Nc)) : e.createCommentVNode("v-if", !0)
                  ]),
                  o.value.files.length ? (e.openBlock(), e.createElementBlock("div", $c, [
                    e.createElementVNode("table", bc, [
                      e.createElementVNode("thead", null, [
                        e.createElementVNode("tr", null, [
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(j.$t("文件")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(j.$t("类型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            hc,
                            e.toDisplayString(j.$t("大小")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(j.$t("上传时间")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(j.$t("操作")),
                            1
                            /* TEXT */
                          )
                        ])
                      ]),
                      e.createElementVNode("tbody", null, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(o.value.files, (S) => (e.openBlock(), e.createElementBlock("tr", {
                            key: S.id
                          }, [
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(S.name),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(e.unref(Dt)[S.kind] || S.kind),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              _c,
                              e.toDisplayString(e.unref(ml)(S.size)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(e.unref(we)(S.uploadedAt)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", null, [
                              S.path ? (e.openBlock(), e.createElementBlock("button", {
                                key: 0,
                                type: "button",
                                class: "ss-link",
                                disabled: !!i.value,
                                "data-test": `mm-file-export-${S.id}`,
                                onClick: (V) => ae(S.id)
                              }, e.toDisplayString(j.$t("导出")), 9, Bc)) : (e.openBlock(), e.createElementBlock("span", Sc, "-"))
                            ])
                          ]))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Vc,
                    e.toDisplayString(j.$t("还没有上传文件")),
                    1
                    /* TEXT */
                  )),
                  e.createElementVNode("div", Dc, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(j.$t("处理记录")),
                      1
                      /* TEXT */
                    ),
                    o.value.process ? (e.openBlock(), e.createElementBlock("span", wc, [
                      e.createTextVNode(
                        e.toDisplayString(j.$t("{stage} · {p}%", { stage: e.unref(Oe)[o.value.process.stage], p: Math.round(o.value.process.progress || 0) })),
                        1
                        /* TEXT */
                      ),
                      o.value.process.finishedAt ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createTextVNode(
                            " · " + e.toDisplayString(j.$t("完成于 {t}", { t: e.unref(we)(o.value.process.finishedAt) })),
                            1
                            /* TEXT */
                          )
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : e.createCommentVNode("v-if", !0)
                    ])) : e.createCommentVNode("v-if", !0),
                    $[15] || ($[15] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    a.value.my.isHost && a.value.projectStatus === "active" && o.value.status === "failed" ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm primary",
                      disabled: !!i.value,
                      "data-test": "mm-files-retry",
                      onClick: $[6] || ($[6] = (S) => re("retry"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(i.value === "retry" ? "ri-loader-4-line spin" : "ri-restart-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(j.$t("重试")),
                        1
                        /* TEXT */
                      )
                    ], 8, Cc)) : e.createCommentVNode("v-if", !0)
                  ]),
                  o.value.process?.error ? (e.openBlock(), e.createElementBlock("p", Tc, [
                    $[16] || ($[16] = e.createElementVNode(
                      "i",
                      { class: "ri-error-warning-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(o.value.process.error),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0),
                  o.value.process?.log?.length ? (e.openBlock(), e.createElementBlock("ol", Mc, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(o.value.process.log, (S, V) => (e.openBlock(), e.createElementBlock("li", { key: V }, [
                        e.createElementVNode(
                          "time",
                          null,
                          e.toDisplayString(e.unref(we)(S.at)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(S.text),
                          1
                          /* TEXT */
                        )
                      ]))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Ic,
                    e.toDisplayString(j.$t("还没有处理记录")),
                    1
                    /* TEXT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : k.value === "plan" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 4 },
                [
                  e.createCommentVNode(" 执行方案 "),
                  e.createVNode(Ci, {
                    detail: a.value,
                    onChanged: x
                  }, null, 8, ["detail"])
                ],
                2112
                /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
              )) : k.value === "tasks" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 5 },
                [
                  e.createCommentVNode(" 关联任务 "),
                  a.value.tasks.length ? (e.openBlock(), e.createElementBlock("ul", jc, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(a.value.tasks, (S) => (e.openBlock(), e.createElementBlock("li", {
                        key: S.id,
                        onClick: (V) => e.unref(fe)({ kind: "task", id: S.id })
                      }, [
                        e.createElementVNode("div", Lc, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(S.title),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(S.deptName) + " · " + e.toDisplayString(S.assigneeName) + " · " + e.toDisplayString(j.$t("截止 {d}", { d: S.due })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("span", Fc, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass({ bad: S.overdue }),
                              style: e.normalizeStyle({ width: `${Math.max(0, Math.min(100, S.percent || 0))}%` })
                            },
                            null,
                            6
                            /* CLASS, STYLE */
                          )
                        ]),
                        e.createElementVNode(
                          "small",
                          Pc,
                          e.toDisplayString(Math.round(S.percent || 0)) + "%",
                          1
                          /* TEXT */
                        ),
                        S.overdue ? (e.openBlock(), e.createElementBlock(
                          "span",
                          Uc,
                          e.toDisplayString(j.$t("逾期 {n} 天", { n: S.overdueDays })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode(
                          "span",
                          {
                            class: e.normalizeClass(["ss-chip", h(S)])
                          },
                          e.toDisplayString(e.unref(Et)(S.objection) || e.unref(We)[S.status]),
                          3
                          /* TEXT, CLASS */
                        ),
                        $[17] || ($[17] = e.createElementVNode(
                          "i",
                          {
                            class: "ri-arrow-right-s-line",
                            "aria-hidden": "true"
                          },
                          null,
                          -1
                          /* CACHED */
                        ))
                      ], 8, zc))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Ac,
                    e.toDisplayString(j.$t("这场会议还没有派发任务")),
                    1
                    /* TEXT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createCommentVNode(" 右侧栏：决议事项 + 参会人 "),
            e.createElementVNode("aside", Oc, [
              e.createVNode(rs, {
                detail: a.value,
                onChanged: x
              }, null, 8, ["detail"]),
              e.createElementVNode("section", Rc, [
                e.createElementVNode("h5", null, [
                  e.createTextVNode(
                    e.toDisplayString(j.$t("参会人")) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(o.value.attendeeIds.length),
                    1
                    /* TEXT */
                  ),
                  q.value ? (e.openBlock(), e.createElementBlock(
                    "small",
                    qc,
                    " · " + e.toDisplayString(q.value),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", Kc, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(o.value.attendeeIds, (S) => (e.openBlock(), e.createElementBlock("span", {
                      key: S,
                      class: e.normalizeClass(["mm-av", { host: S === o.value.hostId }]),
                      style: e.normalizeStyle({ background: e.unref(de)(_(S)).color }),
                      title: S === o.value.hostId ? j.$t("{name}（主持人）", { name: _(S) }) : _(S)
                    }, e.toDisplayString(e.unref(de)(_(S)).text), 15, Hc))),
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
}), Gc = /* @__PURE__ */ ce(Wc, [["__scopeId", "data-v-5c4084e4"]]), Yc = ["aria-label"], Jc = { class: "mm-cd" }, Qc = { class: "mm-cd__head" }, Zc = ["title"], Xc = { class: "mm-cd__body" }, xc = {
  key: 0,
  class: "ss-note danger"
}, ed = {
  key: 1,
  class: "ss-note warn"
}, td = { class: "ss-field" }, ld = { value: "" }, nd = ["value"], ad = { class: "ss-field" }, od = ["placeholder"], sd = { class: "mm-cd__row" }, rd = { class: "ss-field" }, id = { class: "ss-field" }, cd = {
  class: "mm-cd__seg",
  role: "radiogroup"
}, dd = ["aria-checked", "data-test", "onClick"], md = { class: "ss-field" }, ud = { class: "ss-muted" }, pd = { class: "ss-field" }, vd = { class: "ss-muted" }, kd = {
  key: 0,
  class: "mm-cd__chips"
}, yd = ["title", "onClick"], gd = { class: "mm-cd__picker" }, fd = { class: "mm-cd__search" }, Ed = ["placeholder"], Nd = { class: "mm-cd__groups" }, Vd = { class: "mm-cd__ghead" }, $d = ["onClick"], bd = ["data-test"], hd = ["checked", "disabled", "onChange"], _d = {
  key: 0,
  class: "mm-cd__none"
}, Bd = { class: "ss-muted" }, Sd = {
  key: 2,
  class: "ss-note danger"
}, Dd = { class: "mm-cd__foot" }, wd = { class: "ss-muted" }, Cd = ["disabled"], Td = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingCreateDialog",
  props: {
    projectId: {}
  },
  emits: ["close", "created"],
  setup(n, { emit: v }) {
    const l = n, m = v, f = ["offline", "tencent", "zoom"], s = ue.useNotificationStore(), a = e.ref([]), c = e.ref({ depts: [], people: [] }), i = e.ref(!1), k = e.ref(""), N = e.ref(""), u = e.ref(!1), r = e.ref(""), E = e.ref(/* @__PURE__ */ new Set());
    function D() {
      const M = /* @__PURE__ */ new Date();
      return M.setMinutes(0, 0, 0), M.setHours(M.getHours() + 1), M.getTime();
    }
    const o = e.reactive({
      projectId: l.projectId || "",
      title: "",
      time: cl(D()),
      source: "offline",
      hostId: ie.value?.me?.person?.id || ""
    }), g = e.computed(() => Ft(c.value, r.value)), B = e.computed(() => {
      const M = new Set(E.value);
      return o.hostId && M.add(o.hostId), c.value.people.filter((z) => M.has(z.id));
    }), L = e.computed(() => B.value.length);
    function A(M) {
      if (M === o.hostId) return;
      const z = new Set(E.value);
      z.has(M) ? z.delete(M) : z.add(M), E.value = z;
    }
    function C(M) {
      const z = new Set(E.value), y = M.every((_) => z.has(_.id));
      for (const _ of M)
        _.id !== o.hostId && (y ? z.delete(_.id) : z.add(_.id));
      E.value = z;
    }
    function T() {
      u.value || m("close");
    }
    function F(M) {
      M.key === "Escape" && T();
    }
    async function X() {
      if (u.value) return;
      N.value = "";
      const M = dl(o.time);
      if (!o.projectId) {
        N.value = t.t("请选择所属项目");
        return;
      }
      if (!o.title.trim()) {
        N.value = t.t("请填写会议主题");
        return;
      }
      if (!Number.isFinite(M)) {
        N.value = t.t("请填写会议时间");
        return;
      }
      if (!o.hostId) {
        N.value = t.t("请选择主持人");
        return;
      }
      const z = [.../* @__PURE__ */ new Set([o.hostId, ...E.value])];
      if (z.length < 2) {
        N.value = t.t("请至少再选一位参会人");
        return;
      }
      u.value = !0;
      try {
        const y = await J("meeting.create", {
          projectId: o.projectId,
          title: o.title.trim(),
          time: M,
          source: o.source,
          hostId: o.hostId,
          attendeeIds: z
        });
        s.success(t.t("会议已创建，下一步上传会议文件")), m("created", y.id);
      } catch (y) {
        N.value = le.errorMessage(y);
      } finally {
        u.value = !1;
      }
    }
    return e.onMounted(async () => {
      document.addEventListener("keydown", F);
      try {
        const [M, z] = await Promise.all([
          J("project.list", { status: "active" }),
          je()
        ]);
        a.value = (Array.isArray(M) ? M : []).filter((y) => !y.status || y.status === "active"), c.value = z, !o.projectId && a.value.length === 1 && (o.projectId = a.value[0].id);
      } catch (M) {
        k.value = le.errorMessage(M);
      } finally {
        i.value = !0;
      }
    }), e.onBeforeUnmount(() => document.removeEventListener("keydown", F)), (M, z) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode("div", {
        class: "mm-dialog-overlay",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": M.$t("创建会议"),
        "data-test": "mm-create-dialog",
        onClick: e.withModifiers(T, ["self"])
      }, [
        e.createElementVNode("section", Jc, [
          e.createElementVNode("header", Qc, [
            e.createElementVNode(
              "h3",
              null,
              e.toDisplayString(M.$t("创建会议")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-cd__x",
              title: M.$t("关闭"),
              onClick: T
            }, [...z[5] || (z[5] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, Zc)
          ]),
          e.createElementVNode("div", Xc, [
            k.value ? (e.openBlock(), e.createElementBlock("p", xc, [
              z[6] || (z[6] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(k.value),
                1
                /* TEXT */
              )
            ])) : i.value && !a.value.length ? (e.openBlock(), e.createElementBlock("p", ed, [
              z[7] || (z[7] = e.createElementVNode(
                "i",
                { class: "ri-information-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(M.$t("没有进行中的项目：先在「项目」里新建项目（结项中、已归档的项目不能新建会议）。")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", td, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(M.$t("所属项目")) + " ",
                  1
                  /* TEXT */
                ),
                z[8] || (z[8] = e.createElementVNode(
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
                  "onUpdate:modelValue": z[0] || (z[0] = (y) => o.projectId = y),
                  "data-test": "mm-create-project"
                },
                [
                  e.createElementVNode(
                    "option",
                    ld,
                    e.toDisplayString(M.$t("选择项目")),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(a.value, (y) => (e.openBlock(), e.createElementBlock("option", {
                      key: y.id,
                      value: y.id
                    }, e.toDisplayString(y.name), 9, nd))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ],
                512
                /* NEED_PATCH */
              ), [
                [e.vModelSelect, o.projectId]
              ])
            ]),
            e.createElementVNode("label", ad, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(M.$t("会议主题")) + " ",
                  1
                  /* TEXT */
                ),
                z[9] || (z[9] = e.createElementVNode(
                  "b",
                  { class: "req" },
                  "*",
                  -1
                  /* CACHED */
                ))
              ]),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": z[1] || (z[1] = (y) => o.title = y),
                type: "text",
                maxlength: "80",
                placeholder: M.$t("例如：A2 量产导入第 5 次周例会"),
                "data-test": "mm-create-title"
              }, null, 8, od), [
                [e.vModelText, o.title]
              ])
            ]),
            e.createElementVNode("div", sd, [
              e.createElementVNode("label", rd, [
                e.createElementVNode("span", null, [
                  e.createTextVNode(
                    e.toDisplayString(M.$t("会议时间")) + " ",
                    1
                    /* TEXT */
                  ),
                  z[10] || (z[10] = e.createElementVNode(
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
                    "onUpdate:modelValue": z[2] || (z[2] = (y) => o.time = y),
                    type: "datetime-local",
                    "data-test": "mm-create-time"
                  },
                  null,
                  512
                  /* NEED_PATCH */
                ), [
                  [e.vModelText, o.time]
                ])
              ]),
              e.createElementVNode("div", id, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(M.$t("来源")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", cd, [
                  (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(f, (y) => e.createElementVNode("button", {
                      key: y,
                      type: "button",
                      role: "radio",
                      "aria-checked": o.source === y,
                      class: e.normalizeClass({ on: o.source === y }),
                      "data-test": `mm-create-source-${y}`,
                      onClick: (_) => o.source = y
                    }, e.toDisplayString(e.unref(ut)[y]), 11, dd)),
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode("div", md, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(M.$t("主持人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  ud,
                  e.toDisplayString(M.$t("（默认是你，可以改；主持人负责上传、指认、终审）")),
                  1
                  /* TEXT */
                )
              ]),
              e.createVNode(Ye, {
                modelValue: o.hostId,
                "onUpdate:modelValue": z[3] || (z[3] = (y) => o.hostId = y),
                people: c.value,
                "aria-label": M.$t("主持人"),
                "data-test": "mm-create-host"
              }, null, 8, ["modelValue", "people", "aria-label"])
            ]),
            e.createElementVNode("div", pd, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(M.$t("参会人")) + " ",
                  1
                  /* TEXT */
                ),
                z[11] || (z[11] = e.createElementVNode(
                  "b",
                  { class: "req" },
                  "*",
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "small",
                  vd,
                  e.toDisplayString(M.$t("已选 {n} 人（主持人自动参会）", { n: L.value })),
                  1
                  /* TEXT */
                )
              ]),
              B.value.length ? (e.openBlock(), e.createElementBlock("div", kd, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(B.value, (y) => (e.openBlock(), e.createElementBlock("span", {
                    key: y.id,
                    class: "mm-cd__chip"
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(y.name) + " ",
                      1
                      /* TEXT */
                    ),
                    y.id !== o.hostId ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      title: M.$t("移除"),
                      onClick: (_) => A(y.id)
                    }, [...z[12] || (z[12] = [
                      e.createElementVNode(
                        "i",
                        { class: "ri-close-line" },
                        null,
                        -1
                        /* CACHED */
                      )
                    ])], 8, yd)) : e.createCommentVNode("v-if", !0)
                  ]))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", gd, [
                e.createElementVNode("label", fd, [
                  z[13] || (z[13] = e.createElementVNode(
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
                    "onUpdate:modelValue": z[4] || (z[4] = (y) => r.value = y),
                    type: "search",
                    placeholder: M.$t("搜索姓名、职务"),
                    "data-test": "mm-create-search"
                  }, null, 8, Ed), [
                    [e.vModelText, r.value]
                  ])
                ]),
                e.createElementVNode("div", Nd, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(g.value, (y) => (e.openBlock(), e.createElementBlock("div", {
                      key: y.id,
                      class: "mm-cd__group"
                    }, [
                      e.createElementVNode("div", Vd, [
                        e.createElementVNode(
                          "b",
                          null,
                          e.toDisplayString(y.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(y.people.length),
                          1
                          /* TEXT */
                        ),
                        z[14] || (z[14] = e.createElementVNode(
                          "span",
                          { class: "mm-grow" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          onClick: (_) => C(y.people)
                        }, e.toDisplayString(y.people.every((_) => E.value.has(_.id)) ? M.$t("取消全选") : M.$t("全选")), 9, $d)
                      ]),
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(y.people, (_) => (e.openBlock(), e.createElementBlock("label", {
                          key: _.id,
                          class: "mm-cd__person",
                          "data-test": `mm-create-person-${_.id}`
                        }, [
                          e.createElementVNode("input", {
                            type: "checkbox",
                            checked: E.value.has(_.id) || _.id === o.hostId,
                            disabled: _.id === o.hostId,
                            onChange: (b) => A(_.id)
                          }, null, 40, hd),
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(de)(_.name).color })
                            },
                            e.toDisplayString(e.unref(de)(_.name).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(_.name),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(_.title || ""),
                            1
                            /* TEXT */
                          )
                        ], 8, bd))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  i.value && !g.value.length ? (e.openBlock(), e.createElementBlock(
                    "p",
                    _d,
                    e.toDisplayString(r.value.trim() ? M.$t("没有找到这个人") : M.$t("组织里还没有人员")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ]),
              e.createElementVNode("small", Bd, [
                z[15] || (z[15] = e.createElementVNode(
                  "i",
                  { class: "ri-information-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  " " + e.toDisplayString(M.$t("找不到人员请联系管理员同步通讯录")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            N.value ? (e.openBlock(), e.createElementBlock("p", Sd, [
              z[16] || (z[16] = e.createElementVNode(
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
          e.createElementVNode("footer", Dd, [
            e.createElementVNode(
              "span",
              wd,
              e.toDisplayString(M.$t("创建后在会议详情里上传录音、录屏或文字记录")),
              1
              /* TEXT */
            ),
            z[17] || (z[17] = e.createElementVNode(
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
                onClick: T
              },
              e.toDisplayString(M.$t("取消")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: u.value,
              "data-test": "mm-create-submit",
              onClick: X
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(u.value ? "ri-loader-4-line spin" : "ri-add-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(M.$t("创建会议")),
                1
                /* TEXT */
              )
            ], 8, Cd)
          ])
        ])
      ], 8, Yc)
    ]));
  }
}), Wt = /* @__PURE__ */ ce(Td, [["__scopeId", "data-v-b8a4a4be"]]), Id = {
  class: "mm-meetings",
  "data-test": "mm-meetings"
}, Md = { class: "mm-meetings__head" }, Ad = { class: "mm-search" }, jd = ["placeholder"], zd = {
  key: 0,
  class: "ss-note danger"
}, Ld = { class: "mm-meetings__grid" }, Fd = { class: "mm-mlist" }, Pd = { class: "mm-chips" }, Ud = ["data-test", "onClick"], Od = {
  key: 0,
  class: "mm-mlist__state"
}, Rd = {
  key: 1,
  class: "mm-mlist__empty"
}, qd = {
  key: 0,
  class: "mm-mlist__group"
}, Kd = ["data-test", "onClick", "onKeydown"], Hd = { class: "mm-mcard__title" }, Wd = { class: "mm-mcard__name" }, Gd = ["title"], Yd = ["disabled", "title", "aria-label", "data-test", "onClick"], Jd = { class: "mm-mcard__meta" }, Qd = {
  key: 1,
  class: "mm-placeholder"
}, Zd = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingsTab",
  emits: ["role"],
  setup(n, { expose: v, emit: l }) {
    const m = [
      { key: "all", title: t.t("全部") },
      { key: "todo", title: t.t("待我处理") },
      { key: "processing", title: t.t("处理中") },
      { key: "final", title: t.t("已定稿") }
    ], f = l, s = ue.useNotificationStore(), a = e.ref("all"), c = e.ref(""), i = e.ref(!1), k = e.ref(""), N = e.ref(""), u = e.ref(!1), r = e.ref(dt.value), E = e.ref(null), D = e.ref(null), o = e.reactive({ all: [], todo: [], processing: [], final: [] }), g = e.computed(() => ({ all: o.all.length, todo: o.todo.length, processing: o.processing.length, final: o.final.length })), B = e.computed(() => o[a.value]), L = e.computed(() => [
      { key: "mine", title: t.t("需要我处理"), items: B.value.filter((b) => b.needsMe) },
      { key: "other", title: t.t("其他"), items: B.value.filter((b) => !b.needsMe) }
    ]);
    let A = 0, C = "";
    async function T() {
      const b = ++A;
      i.value = !0;
      try {
        const q = c.value.trim(), O = await Promise.all(m.map((p) => J("meeting.list", { filter: p.key, ...q ? { q } : {} })));
        if (b !== A) return;
        m.forEach((p, d) => {
          o[p.key] = Array.isArray(O[d]) ? O[d] : [];
        }), N.value = "";
        const h = !o.all.some((p) => p.id === r.value) && !q && r.value !== C;
        if (!r.value || h) {
          const p = o.all.find((d) => d.needsMe) || o.all[0];
          p ? X(p.id) : r.value = "";
        }
      } catch (q) {
        b === A && (N.value = le.errorMessage(q));
      } finally {
        b === A && (i.value = !1);
      }
    }
    async function F() {
      await Promise.all([T(), D.value?.refresh?.()]);
    }
    function X(b) {
      b !== r.value && (E.value = null), r.value = b, dt.value = b;
    }
    e.watch(r, (b) => {
      b || f("role", "");
    });
    function M(b) {
      u.value = !1, a.value = "all", c.value = "", X(b), T();
    }
    async function z(b) {
      if (k.value) return;
      const q = b.taskCount ? t.t("确定删除会议「{title}」？该会议的文件、纪要以及关联的 {n} 项任务和通知都会一并删除，无法恢复。", { title: b.title, n: b.taskCount }) : t.t("确定删除会议「{title}」？该会议的文件、纪要和相关通知都会一并删除，无法恢复。", { title: b.title });
      if (window.confirm(q)) {
        k.value = b.id;
        try {
          await J("meeting.delete", { id: b.id }), r.value === b.id && (r.value = "", dt.value = ""), C === b.id && (C = ""), s.success(t.t("已删除会议")), await Promise.all([T(), ve().catch(() => {
          })]);
        } catch (O) {
          const h = le.errorMessage(O);
          N.value = h, s.error(h);
        } finally {
          k.value = "";
        }
      }
    }
    function y() {
      const b = he.value;
      b.tab !== "meetings" || !b.link || b.link.kind !== "meeting" && b.link.kind !== "meeting_plan" || (o.all.some((q) => q.id === b.link.id) || (a.value = "all", c.value = ""), C = b.link.id, X(b.link.id), E.value = { tab: b.link.kind === "meeting_plan" ? "plan" : void 0, anchor: b.link.anchor, seq: b.seq });
    }
    e.watch(() => he.value.seq, y);
    let _ = null;
    return e.watch(c, () => {
      _ && clearTimeout(_), _ = setTimeout(() => {
        _ = null, T();
      }, 250);
    }), e.onMounted(() => {
      y(), kt.value && (kt.value = !1, u.value = !0), T();
    }), e.onBeforeUnmount(() => {
      _ && clearTimeout(_);
    }), v({ refresh: F }), (b, q) => (e.openBlock(), e.createElementBlock("div", Id, [
      e.createElementVNode("header", Md, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(b.$t("会议")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(b.$t("上传会议文件后自动转写、识别发言人、整理纪要")),
          1
          /* TEXT */
        ),
        q[7] || (q[7] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", Ad, [
          q[5] || (q[5] = e.createElementVNode(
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
            "onUpdate:modelValue": q[0] || (q[0] = (O) => c.value = O),
            type: "search",
            placeholder: b.$t("搜索会议、项目"),
            "data-test": "mm-meeting-search"
          }, null, 8, jd), [
            [e.vModelText, c.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "mm-btn primary",
          "data-test": "mm-meeting-create",
          onClick: q[1] || (q[1] = (O) => u.value = !0)
        }, [
          q[6] || (q[6] = e.createElementVNode(
            "i",
            { class: "ri-add-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(b.$t("创建会议")),
            1
            /* TEXT */
          )
        ])
      ]),
      N.value ? (e.openBlock(), e.createElementBlock("p", zd, [
        q[8] || (q[8] = e.createElementVNode(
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
            onClick: F
          },
          e.toDisplayString(b.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", Ld, [
        e.createElementVNode("aside", Fd, [
          e.createElementVNode("div", Pd, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(m, (O) => e.createElementVNode("button", {
                key: O.key,
                type: "button",
                class: e.normalizeClass(["mm-chip", { on: a.value === O.key }]),
                "data-test": `mm-meeting-filter-${O.key}`,
                onClick: (h) => a.value = O.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(O.title) + " ",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(g.value[O.key]),
                  1
                  /* TEXT */
                )
              ], 10, Ud)),
              64
              /* STABLE_FRAGMENT */
            ))
          ]),
          i.value && !o.all.length ? (e.openBlock(), e.createElementBlock("p", Od, [
            q[9] || (q[9] = e.createElementVNode(
              "i",
              { class: "ri-loader-4-line spin" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(b.$t("正在加载会议…")),
              1
              /* TEXT */
            )
          ])) : B.value.length ? (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            { key: 2 },
            e.renderList(L.value, (O) => (e.openBlock(), e.createElementBlock(
              e.Fragment,
              {
                key: O.key
              },
              [
                O.items.length ? (e.openBlock(), e.createElementBlock("div", qd, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(O.title),
                    1
                    /* TEXT */
                  ),
                  q[10] || (q[10] = e.createElementVNode(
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
                  e.renderList(O.items, (h) => (e.openBlock(), e.createElementBlock("div", {
                    key: h.id,
                    role: "button",
                    tabindex: "0",
                    class: e.normalizeClass(["mm-mcard", { on: h.id === r.value }]),
                    "data-test": `mm-meeting-${h.id}`,
                    onClick: (p) => X(h.id),
                    onKeydown: [
                      e.withKeys(e.withModifiers((p) => X(h.id), ["self"]), ["enter"]),
                      e.withKeys(e.withModifiers((p) => X(h.id), ["self", "prevent"]), ["space"])
                    ]
                  }, [
                    e.createElementVNode("span", Hd, [
                      e.createElementVNode(
                        "span",
                        Wd,
                        e.toDisplayString(h.title),
                        1
                        /* TEXT */
                      ),
                      h.needsMe ? (e.openBlock(), e.createElementBlock("i", {
                        key: 0,
                        class: "mm-mcard__dot",
                        title: b.$t("需要我处理")
                      }, null, 8, Gd)) : e.createCommentVNode("v-if", !0),
                      h.canDelete !== !1 ? (e.openBlock(), e.createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: "mm-mcard__del",
                        disabled: k.value === h.id,
                        title: b.$t("删除会议"),
                        "aria-label": b.$t("删除会议"),
                        "data-test": `mm-meeting-delete-${h.id}`,
                        onClick: e.withModifiers((p) => z(h), ["stop"])
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(k.value === h.id ? "ri-loader-4-line spin" : "ri-delete-bin-line"),
                            "aria-hidden": "true"
                          },
                          null,
                          2
                          /* CLASS */
                        )
                      ], 8, Yd)) : e.createCommentVNode("v-if", !0)
                    ]),
                    e.createElementVNode("span", Jd, [
                      e.createElementVNode(
                        "small",
                        null,
                        e.toDisplayString(h.projectName) + " · " + e.toDisplayString(e.unref(Pt)(h.time)),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "span",
                        {
                          class: e.normalizeClass(["mm-tag", e.unref(Vt)[h.status]])
                        },
                        e.toDisplayString(h.confirmText || e.unref(rt)[h.status]),
                        3
                        /* TEXT, CLASS */
                      )
                    ])
                  ], 42, Kd))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ],
              64
              /* STABLE_FRAGMENT */
            ))),
            128
            /* KEYED_FRAGMENT */
          )) : (e.openBlock(), e.createElementBlock("div", Rd, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(c.value.trim() ? b.$t("没有找到匹配的会议") : a.value === "all" ? b.$t("还没有参加过会议") : b.$t("这个筛选下没有会议")),
              1
              /* TEXT */
            ),
            a.value === "all" && !c.value.trim() ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-link",
                onClick: q[2] || (q[2] = (O) => u.value = !0)
              },
              e.toDisplayString(b.$t("新建会议")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]))
        ]),
        r.value ? (e.openBlock(), e.createBlock(Gc, {
          key: r.value,
          ref_key: "detailRef",
          ref: D,
          "meeting-id": r.value,
          focus: E.value,
          onChanged: T,
          onRole: q[3] || (q[3] = (O) => f("role", O))
        }, null, 8, ["meeting-id", "focus"])) : (e.openBlock(), e.createElementBlock("section", Qd, [
          q[11] || (q[11] = e.createElementVNode(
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
            e.toDisplayString(o.all.length ? b.$t("选择左侧的会议查看详情") : b.$t("新建一场会议，上传录音或文字记录后自动整理纪要")),
            1
            /* TEXT */
          )
        ]))
      ]),
      u.value ? (e.openBlock(), e.createBlock(Wt, {
        key: 1,
        onClose: q[4] || (q[4] = (O) => u.value = !1),
        onCreated: M
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Xd = /* @__PURE__ */ ce(Zd, [["__scopeId", "data-v-505d9adc"]]), xd = ["title"], em = { class: "mm-pc__name" }, tm = { class: "mm-pc__dept" }, lm = /* @__PURE__ */ e.defineComponent({
  __name: "PersonChip",
  props: {
    name: {},
    dept: {},
    plain: { type: Boolean }
  },
  setup(n) {
    const v = n, l = e.computed(() => de(v.name));
    return (m, f) => (e.openBlock(), e.createElementBlock("span", {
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
        em,
        e.toDisplayString(n.name || "—"),
        1
        /* TEXT */
      ),
      n.dept ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          f[0] || (f[0] = e.createElementVNode(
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
            tm,
            e.toDisplayString(n.dept),
            1
            /* TEXT */
          )
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, xd));
  }
}), qe = /* @__PURE__ */ ce(lm, [["__scopeId", "data-v-4f4c03f2"]]), nm = { class: "mm-tt" }, am = {
  class: "mm-tt__head",
  "aria-hidden": "true"
}, om = {
  key: 0,
  class: "mm-tt__empty"
}, sm = { class: "mm-tt__group" }, rm = ["data-test", "onClick"], im = ["data-test", "onClick"], cm = { class: "mm-tt__title" }, dm = { key: 0 }, mm = { class: "mm-tt__prog" }, um = /* @__PURE__ */ e.defineComponent({
  __name: "TaskTable",
  props: {
    tasks: {},
    groupBy: { default: "status" },
    selectedId: { default: "" },
    showProject: { type: Boolean, default: !1 },
    emptyText: { default: "" }
  },
  emits: ["select"],
  setup(n, { emit: v }) {
    const l = n, m = v, f = e.computed(() => Sl(l.tasks, l.groupBy)), s = e.reactive({}), a = (i) => (i.key in s ? s[i.key] : i.collapsedByDefault) && !(l.selectedId && i.tasks.some((k) => k.id === l.selectedId) && !(i.key in s));
    function c(i) {
      s[i.key] = !a(i);
    }
    return (i, k) => (e.openBlock(), e.createElementBlock("div", nm, [
      e.createElementVNode("div", am, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(i.$t("任务")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(i.$t("部门负责人")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(i.$t("截止")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(i.$t("进度")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(i.$t("状态")),
          1
          /* TEXT */
        )
      ]),
      f.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
        "p",
        om,
        e.toDisplayString(n.emptyText || i.$t("没有任务")),
        1
        /* TEXT */
      )),
      (e.openBlock(!0), e.createElementBlock(
        e.Fragment,
        null,
        e.renderList(f.value, (N) => (e.openBlock(), e.createElementBlock(
          e.Fragment,
          {
            key: N.key
          },
          [
            e.createElementVNode("div", sm, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(N.title) + " · " + e.toDisplayString(N.tasks.length),
                1
                /* TEXT */
              ),
              N.collapsedByDefault || s[N.key] ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "mm-tt__fold",
                "data-test": `mm-tt-fold-${N.key}`,
                onClick: (u) => c(N)
              }, [
                e.createTextVNode(
                  e.toDisplayString(a(N) ? i.$t("展开") : i.$t("收起")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(a(N) ? "ri-arrow-down-s-line" : "ri-arrow-up-s-line"),
                    "aria-hidden": "true"
                  },
                  null,
                  2
                  /* CLASS */
                )
              ], 8, rm)) : e.createCommentVNode("v-if", !0)
            ]),
            a(N) ? e.createCommentVNode("v-if", !0) : (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              e.renderList(N.tasks, (u) => (e.openBlock(), e.createElementBlock("button", {
                key: u.id,
                type: "button",
                class: e.normalizeClass(["mm-tt__row", { on: u.id === n.selectedId, ended: u.status === "done" || u.status === "cancelled" }]),
                "data-test": `mm-task-row-${u.id}`,
                onClick: (r) => m("select", u)
              }, [
                e.createElementVNode("span", cm, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(u.title),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(n.showProject ? `${u.projectName} · ${u.meetingTitle}` : u.meetingTitle),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("span", null, [
                  e.createVNode(qe, {
                    name: u.assigneeName,
                    dept: u.deptName
                  }, null, 8, ["name", "dept"])
                ]),
                e.createElementVNode(
                  "span",
                  {
                    class: e.normalizeClass(["mm-tt__due", { bad: u.overdue }])
                  },
                  [
                    e.createTextVNode(
                      e.toDisplayString(e.unref(Nt)(u.due)) + " ",
                      1
                      /* TEXT */
                    ),
                    u.overdue && u.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                      "small",
                      dm,
                      e.toDisplayString(i.$t("逾期 {n} 天", { n: u.overdueDays })),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0)
                  ],
                  2
                  /* CLASS */
                ),
                e.createElementVNode("span", mm, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(["mm-bar", { bad: u.overdue }])
                    },
                    [
                      e.createElementVNode(
                        "b",
                        {
                          style: e.normalizeStyle({ width: `${e.unref(Be)(u.percent)}%` })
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
                    e.toDisplayString(e.unref(Be)(u.percent)) + "%",
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("span", null, [
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["mm-tag", e.unref(Rt)(u)])
                    },
                    e.toDisplayString(e.unref(hl)(u)),
                    3
                    /* TEXT, CLASS */
                  )
                ])
              ], 10, im))),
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
}), Gt = /* @__PURE__ */ ce(um, [["__scopeId", "data-v-f1ba1ed1"]]), Te = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/composables/useDialog.ts"];
if (!Te) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/composables/useDialog.ts");
Te.default;
const pm = {
  class: "mm-ob",
  "data-test": "mm-objection-panel"
}, vm = {
  key: 0,
  class: "ss-note danger"
}, km = { class: "mm-ob__title" }, ym = { class: "ss-chip" }, gm = { class: "mm-ob__sides" }, fm = {
  class: "mm-ob__side raiser",
  "data-test": "mm-ob-raiser"
}, Em = {
  key: 0,
  class: "strong"
}, Nm = {
  class: "mm-ob__side owner",
  "data-test": "mm-ob-owner"
}, Vm = {
  key: 0,
  class: "strong"
}, $m = {
  key: 1,
  class: "muted"
}, bm = { key: 2 }, hm = {
  key: 0,
  class: "mm-ob__box",
  "data-test": "mm-ob-review"
}, _m = { class: "sub" }, Bm = { class: "mm-ob__btns" }, Sm = ["disabled"], Dm = ["disabled"], wm = ["disabled"], Cm = {
  key: 1,
  class: "mm-ob__box",
  "data-test": "mm-ob-reply"
}, Tm = { class: "sub" }, Im = { class: "mm-ob__btns" }, Mm = ["disabled"], Am = ["disabled"], jm = {
  key: 2,
  class: "mm-ob__box",
  "data-test": "mm-ob-arbitrate"
}, zm = { class: "sub" }, Lm = { class: "mm-ob__btns" }, Fm = ["disabled"], Pm = ["disabled"], Um = ["disabled"], Om = {
  key: 3,
  class: "ss-note info"
}, Rm = {
  key: 4,
  class: "mm-ob__form",
  "data-test": "mm-ob-form"
}, qm = { class: "ss-muted" }, Km = { class: "ss-field" }, Hm = { class: "ss-field" }, Wm = { class: "ss-field" }, Gm = { class: "ss-field" }, Ym = ["placeholder"], Jm = { class: "ss-actions" }, Qm = ["disabled"], Zm = {
  key: 2,
  class: "ss-empty"
}, Xm = {
  key: 3,
  class: "mm-ob__hist"
}, xm = { class: "ss-chip" }, eu = { class: "mm-ob__log" }, tu = {
  key: 0,
  class: "ss-muted"
}, lu = {
  key: 1,
  class: "mm-tl",
  "data-test": "mm-ob-log"
}, nu = /* @__PURE__ */ e.defineComponent({
  __name: "ObjectionPanel",
  props: {
    task: {},
    can: {},
    names: {}
  },
  emits: ["changed"],
  setup(n, { emit: v }) {
    const l = n, m = v, f = {
      review_adopt: t.t("采纳并调整"),
      review_reject: t.t("驳回并说明"),
      arb_keep: t.t("维持原方案"),
      arb_adjust: t.t("按异议调整")
    }, s = Te.useDialog(), a = ue.useNotificationStore(), c = e.ref(!1), i = e.ref(""), k = e.ref(""), N = e.ref(""), u = e.reactive({ title: "", standard: "", due: "" }), r = e.computed(() => Le(l.task) ? l.task.objection : null), E = e.computed(() => gt(l.names, r.value?.raisedBy, l.task.assigneeName)), D = e.computed(() => {
      const M = r.value?.review;
      return M ? M.decision === "adopt" ? t.t("已采纳") : t.t("已驳回") : t.t("待复核");
    }), o = e.computed(() => !!(l.can.review || l.can.reply || l.can.escalate || l.can.arbitrate)), g = e.computed(() => {
      const M = r.value?.stage;
      return M === "review" ? t.t("等待任务负责人 {name} 复核", { name: l.task.ownerName }) : M === "dept_reply" ? t.t("任务负责人已驳回，等待部门负责人 {name} 接受驳回或提交裁决", { name: E.value }) : M === "arbitration" ? t.t("已提交裁决，等待项目负责人裁决") : "";
    }), B = e.computed(() => [...l.task.objectionHistory ?? []].sort((M, z) => (z.resolvedAt || z.raisedAt) - (M.resolvedAt || M.raisedAt))), L = e.computed(() => Il(l.task.events));
    e.watch(() => [l.task.id, r.value?.stage], () => {
      k.value = "", i.value = "";
    });
    function A(M) {
      Object.assign(u, jl(l.task)), N.value = "", k.value = M;
    }
    async function C(M, z, y) {
      c.value = !0, i.value = "";
      try {
        return await J(M, z), a.success(y), k.value = "", m("changed"), !0;
      } catch (_) {
        return i.value = le.errorMessage(_), !1;
      } finally {
        c.value = !1;
      }
    }
    async function T() {
      const M = l.task.id, z = N.value.trim(), y = Al(u, l.task);
      switch (k.value) {
        case "review_adopt":
          await C("task.objection.review", { id: M, decision: "adopt", note: z, changes: y }, t.t("已采纳，任务回到待接收，等待部门负责人重新确认"));
          break;
        case "review_reject":
          await C("task.objection.review", { id: M, decision: "reject", note: z }, t.t("已驳回，等待部门负责人回应"));
          break;
        case "arb_keep":
          await C("task.objection.arbitrate", { id: M, decision: "keep", note: z }, t.t("已裁决：维持原方案"));
          break;
        case "arb_adjust":
          await C("task.objection.arbitrate", { id: M, decision: "adjust", note: z, changes: y }, t.t("已裁决：按异议调整"));
          break;
      }
    }
    async function F(M) {
      await s.confirm(M === "accept" ? { title: t.t("接受驳回"), message: t.t("接受后异议结束，任务回到发起前的状态，按原方案执行。") } : { title: t.t("提交裁决"), message: t.t("提交后由项目负责人裁决，裁决结果为最终结果。") }) && await C("task.objection.reply", { id: l.task.id, decision: M }, M === "accept" ? t.t("已接受驳回") : t.t("已提交项目负责人裁决"));
    }
    async function X(M) {
      const z = await s.prompt({
        title: t.t("删除该任务"),
        message: t.t("删除后任务变为「已取消」（终态，结项时视同完成），并通知相关负责人。请写明原因："),
        placeholder: t.t("例如：该事项已并入其它任务"),
        confirmLabel: t.t("删除任务")
      });
      if (z === null) return;
      const y = z.trim() || t.t("删除该任务");
      M === "review" ? await C("task.objection.review", { id: l.task.id, decision: "adopt", note: y, changes: { cancel: !0 } }, t.t("任务已删除")) : await C("task.objection.arbitrate", { id: l.task.id, decision: "adjust", note: y, changes: { cancel: !0 } }, t.t("任务已删除"));
    }
    return (M, z) => (e.openBlock(), e.createElementBlock("div", pm, [
      i.value ? (e.openBlock(), e.createElementBlock("p", vm, [
        z[13] || (z[13] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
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
      r.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("h4", km, [
            e.createTextVNode(
              e.toDisplayString(M.$t("当前分歧：{t}", { t: e.unref(pt)[r.value.target] })) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              ym,
              e.toDisplayString(r.value.kind === "change" ? M.$t("执行中申请变更") : M.$t("接收时提出异议")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", gm, [
            e.createElementVNode("article", fm, [
              e.createElementVNode("header", null, [
                e.createElementVNode(
                  "i",
                  {
                    class: "av",
                    style: e.normalizeStyle({ background: e.unref(de)(E.value).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(de)(E.value).text),
                  5
                  /* TEXT, STYLE */
                ),
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(E.value),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(M.$t("部门负责人")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "p",
                null,
                e.toDisplayString(r.value.reason),
                1
                /* TEXT */
              ),
              r.value.suggestion || r.value.suggestedDue ? (e.openBlock(), e.createElementBlock("p", Em, [
                e.createTextVNode(
                  e.toDisplayString(r.value.suggestion),
                  1
                  /* TEXT */
                ),
                r.value.suggestedDue ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(r.value.suggestion ? M.$t("，") : "") + e.toDisplayString(M.$t("建议截止调整为 {d}", { d: e.unref(Nt)(r.value.suggestedDue) })),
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
                e.toDisplayString(e.unref(He)(r.value.raisedAt)),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("article", Nm, [
              e.createElementVNode("header", null, [
                e.createElementVNode(
                  "i",
                  {
                    class: "av",
                    style: e.normalizeStyle({ background: e.unref(de)(n.task.ownerName).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(de)(n.task.ownerName).text),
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
                  e.toDisplayString(D.value),
                  1
                  /* TEXT */
                )
              ]),
              r.value.review ? (e.openBlock(), e.createElementBlock(
                "p",
                Vm,
                e.toDisplayString(r.value.review.note || "—"),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "p",
                $m,
                e.toDisplayString(M.$t("还没有复核意见")),
                1
                /* TEXT */
              )),
              r.value.review ? (e.openBlock(), e.createElementBlock(
                "time",
                bm,
                e.toDisplayString(e.unref(He)(r.value.review.at)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 任务负责人复核 "),
          n.can.review ? (e.openBlock(), e.createElementBlock("section", hm, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(M.$t("你的复核")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              _m,
              e.toDisplayString(M.$t("采纳后任务回到待接收，由部门负责人重新确认；驳回后由部门负责人决定接受驳回还是提交裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", Bm, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: c.value,
                "data-test": "mm-ob-reject",
                onClick: z[0] || (z[0] = (y) => A("review_reject"))
              }, e.toDisplayString(M.$t("驳回并说明")), 9, Sm),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: c.value,
                "data-test": "mm-ob-adopt",
                onClick: z[1] || (z[1] = (y) => A("review_adopt"))
              }, e.toDisplayString(M.$t("采纳并调整")), 9, Dm)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: c.value,
              "data-test": "mm-ob-delete-review",
              onClick: z[2] || (z[2] = (y) => X("review"))
            }, [
              e.createTextVNode(
                e.toDisplayString(M.$t("更多：删除该任务")) + " ",
                1
                /* TEXT */
              ),
              z[14] || (z[14] = e.createElementVNode(
                "i",
                { class: "ri-arrow-right-s-line" },
                null,
                -1
                /* CACHED */
              ))
            ], 8, wm)
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 部门负责人回应驳回 "),
          n.can.reply || n.can.escalate ? (e.openBlock(), e.createElementBlock("section", Cm, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(M.$t("任务负责人驳回了你的异议")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              Tm,
              e.toDisplayString(M.$t("接受驳回则回到发起前的状态按原方案执行；不接受可以提交项目负责人裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", Im, [
              n.can.reply ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn",
                disabled: c.value,
                "data-test": "mm-ob-accept-reject",
                onClick: z[3] || (z[3] = (y) => F("accept"))
              }, e.toDisplayString(M.$t("接受驳回")), 9, Mm)) : e.createCommentVNode("v-if", !0),
              n.can.escalate ? (e.openBlock(), e.createElementBlock("button", {
                key: 1,
                type: "button",
                class: "ss-btn primary",
                disabled: c.value,
                "data-test": "mm-ob-escalate",
                onClick: z[4] || (z[4] = (y) => F("escalate"))
              }, e.toDisplayString(M.$t("提交裁决")), 9, Am)) : e.createCommentVNode("v-if", !0)
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 项目负责人裁决 "),
          n.can.arbitrate ? (e.openBlock(), e.createElementBlock("section", jm, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(M.$t("你的裁决（最终结果）")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              zm,
              e.toDisplayString(M.$t("裁决后通知任务负责人和部门负责人，记入总结报告")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", Lm, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: c.value,
                "data-test": "mm-ob-keep",
                onClick: z[5] || (z[5] = (y) => A("arb_keep"))
              }, e.toDisplayString(M.$t("维持原方案")), 9, Fm),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: c.value,
                "data-test": "mm-ob-adjust",
                onClick: z[6] || (z[6] = (y) => A("arb_adjust"))
              }, e.toDisplayString(M.$t("按异议调整")), 9, Pm)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: c.value,
              "data-test": "mm-ob-delete-arbitrate",
              onClick: z[7] || (z[7] = (y) => X("arbitrate"))
            }, [
              e.createTextVNode(
                e.toDisplayString(M.$t("更多：删除该任务")) + " ",
                1
                /* TEXT */
              ),
              z[15] || (z[15] = e.createElementVNode(
                "i",
                { class: "ri-arrow-right-s-line" },
                null,
                -1
                /* CACHED */
              ))
            ], 8, Um)
          ])) : e.createCommentVNode("v-if", !0),
          o.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Om, [
            z[16] || (z[16] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(g.value),
              1
              /* TEXT */
            )
          ])),
          e.createCommentVNode(" 复核 / 裁决的说明与调整内容 "),
          k.value ? (e.openBlock(), e.createElementBlock("section", Rm, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(f[k.value]),
              1
              /* TEXT */
            ),
            k.value === "review_adopt" || k.value === "arb_adjust" ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  qm,
                  e.toDisplayString(M.$t("按异议改好任务内容；没改的项保持原样。")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("label", Km, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(M.$t("任务标题")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": z[8] || (z[8] = (y) => u.title = y),
                      type: "text",
                      "data-test": "mm-ob-title"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, u.title]
                  ])
                ]),
                e.createElementVNode("label", Hm, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(M.$t("交付标准")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "textarea",
                    {
                      "onUpdate:modelValue": z[9] || (z[9] = (y) => u.standard = y),
                      rows: "2"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, u.standard]
                  ])
                ]),
                e.createElementVNode("label", Wm, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(M.$t("截止日期")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": z[10] || (z[10] = (y) => u.due = y),
                      type: "date",
                      "data-test": "mm-ob-due"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, u.due]
                  ])
                ])
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", Gm, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(k.value === "review_reject" ? M.$t("驳回理由") : M.$t("说明（可选）")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": z[11] || (z[11] = (y) => N.value = y),
                rows: "3",
                placeholder: k.value === "review_reject" ? M.$t("写明为什么维持原方案，部门负责人会看到") : "",
                "data-test": "mm-ob-note"
              }, null, 8, Ym), [
                [e.vModelText, N.value]
              ])
            ]),
            e.createElementVNode("div", Jm, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary sm",
                disabled: c.value || k.value === "review_reject" && !N.value.trim(),
                "data-test": "mm-ob-submit",
                onClick: T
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
                  e.toDisplayString(M.$t("确认")),
                  1
                  /* TEXT */
                )
              ], 8, Qm),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: z[12] || (z[12] = (y) => k.value = "")
                },
                e.toDisplayString(M.$t("取消")),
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
        Zm,
        e.toDisplayString(M.$t("当前没有处理中的异议")),
        1
        /* TEXT */
      )),
      B.value.length ? (e.openBlock(), e.createElementBlock("section", Xm, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(M.$t("以往的异议")),
          1
          /* TEXT */
        ),
        e.createElementVNode("ul", null, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(B.value, (y) => (e.openBlock(), e.createElementBlock("li", {
              key: y.id
            }, [
              e.createElementVNode(
                "span",
                xm,
                e.toDisplayString(y.kind === "change" ? M.$t("变更申请") : M.$t("异议")) + " · " + e.toDisplayString(e.unref(pt)[y.target]),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(y.reason),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["ss-chip", y.outcome === "adopted" || y.outcome === "adjusted" ? "ok" : y.outcome === "cancelled" ? "bad" : ""])
                },
                e.toDisplayString(e.unref(Ml)(y.outcome)),
                3
                /* TEXT, CLASS */
              ),
              e.createElementVNode(
                "time",
                null,
                e.toDisplayString(e.unref(He)(y.resolvedAt || y.raisedAt)),
                1
                /* TEXT */
              )
            ]))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", eu, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(M.$t("变更记录")),
          1
          /* TEXT */
        ),
        L.value.length ? (e.openBlock(), e.createElementBlock("ol", lu, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(L.value, (y, _) => (e.openBlock(), e.createElementBlock("li", { key: _ }, [
              z[17] || (z[17] = e.createElementVNode(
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
                    e.toDisplayString(e.unref(gt)(n.names, y.by, y.by)),
                    1
                    /* TEXT */
                  ),
                  e.createTextVNode(
                    " " + e.toDisplayString(e.unref(Tl)(y)),
                    1
                    /* TEXT */
                  ),
                  y.note ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(M.$t("：")) + e.toDisplayString(y.note),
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
                  e.toDisplayString(e.unref(He)(y.at)),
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
          tu,
          e.toDisplayString(M.$t("没有变更记录")),
          1
          /* TEXT */
        ))
      ])
    ]));
  }
}), au = /* @__PURE__ */ ce(nu, [["__scopeId", "data-v-16692f6c"]]), ou = ["aria-label"], su = ["aria-label"], ru = {
  key: 0,
  class: "mm-td__loading"
}, iu = {
  key: 1,
  class: "ss-note danger"
}, cu = { class: "mm-td__head" }, du = { class: "mm-td__meta" }, mu = {
  class: "mm-td__tabs",
  role: "tablist"
}, uu = ["aria-selected", "data-test", "onClick"], pu = ["aria-label"], vu = { class: "mm-td__body" }, ku = {
  key: 0,
  class: "mm-td__dl"
}, yu = { class: "pre" }, gu = { class: "pre" }, fu = { class: "mm-td__prog" }, Eu = { class: "mm-td__log" }, Nu = {
  key: 0,
  class: "ss-empty"
}, Vu = {
  key: 1,
  class: "mm-tl"
}, $u = {
  key: 0,
  class: "mm-tl__note"
}, bu = {
  key: 3,
  class: "mm-td__form",
  "data-test": "mm-form-progress"
}, hu = { class: "mm-td__range" }, _u = { class: "mm-td__status" }, Bu = { class: "mm-tag brand" }, Su = { class: "ss-field" }, Du = ["placeholder"], wu = { class: "ss-actions" }, Cu = ["disabled"], Tu = {
  key: 4,
  class: "mm-td__form",
  "data-test": "mm-form-complete"
}, Iu = { class: "ss-muted" }, Mu = { class: "ss-field" }, Au = ["placeholder"], ju = { class: "ss-actions" }, zu = ["disabled"], Lu = {
  key: 5,
  class: "mm-td__form",
  "data-test": "mm-form-raise"
}, Fu = { class: "ss-muted" }, Pu = ["aria-label"], Uu = ["value"], Ou = { class: "ss-field" }, Ru = ["placeholder"], qu = { class: "ss-field" }, Ku = ["placeholder"], Hu = {
  key: 0,
  class: "ss-field"
}, Wu = ["min"], Gu = { class: "ss-actions" }, Yu = ["disabled"], Ju = {
  key: 0,
  class: "mm-td__foot"
}, Qu = ["disabled"], Zu = ["disabled"], Xu = ["disabled"], xu = ["disabled"], ep = ["disabled"], tp = /* @__PURE__ */ e.defineComponent({
  __name: "TaskDetailPanel",
  props: {
    taskId: {},
    refreshSeq: { default: 0 }
  },
  emits: ["close", "changed", "role"],
  setup(n, { emit: v }) {
    const l = n, m = v, f = [
      { key: "detail", title: t.t("详情") },
      { key: "progress", title: t.t("进度记录") },
      { key: "objection", title: t.t("异议与变更") }
    ], s = ue.useNotificationStore(), a = e.ref(null), c = e.ref(!1), i = e.ref(!1), k = e.ref(""), N = e.ref("detail"), u = e.ref(""), r = e.reactive({ percent: 0, note: "" }), E = e.ref(""), D = e.reactive({ target: "time", reason: "", suggestion: "", suggestedDue: "" }), o = e.computed(() => a.value?.task ?? null), g = e.computed(() => a.value?.can ?? {}), B = e.computed(() => !!o.value && Le(o.value)), L = e.computed(() => !!(g.value.accept || g.value.object || g.value.progress || g.value.complete || g.value.change)), A = e.computed(() => [...o.value?.progressLog ?? []].sort((p, d) => d.at - p.at)), C = e.computed(() => g.value.object ? t.t("提出异议") : t.t("申请变更")), T = (p) => p === "done" ? "ok" : p === "in_progress" ? "brand" : p === "to_accept" ? "warn" : "";
    let F = 0, X = !1;
    e.onBeforeUnmount(() => {
      X = !0;
    });
    async function M(p) {
      const d = l.taskId;
      if (!d) return;
      const U = ++F;
      c.value = !0, k.value = "";
      try {
        const x = await J("task.get", { id: d });
        if (X || U !== F || d !== l.taskId) return;
        a.value = x, m("role", Ll(x.task, ie.value?.me.person?.id, x.project?.ownerId, x.can)), p && (N.value = zl(x.task, x.can), u.value = "");
      } catch (x) {
        if (X || U !== F) return;
        k.value = le.errorMessage(x), p && (a.value = null);
      } finally {
        !X && U === F && (c.value = !1);
      }
    }
    e.watch(() => l.taskId, () => {
      a.value = null, u.value = "", k.value = "", M(!0);
    }, { immediate: !0 }), e.watch(() => l.refreshSeq, () => {
      M(!1);
    });
    function z(p) {
      const d = o.value;
      d && (p === "progress" && Object.assign(r, { percent: Be(d.percent), note: "" }), p === "complete" && (E.value = ""), p === "raise" && Object.assign(D, { target: "time", reason: "", suggestion: "", suggestedDue: "" }), u.value = p);
    }
    async function y(p, d, U) {
      if (i.value) return;
      const x = l.taskId;
      i.value = !0, k.value = "";
      try {
        if (await J(p, d), X) return;
        s.success(U), u.value = "", l.taskId === x ? await _() : m("changed");
      } catch (R) {
        !X && l.taskId === x && (k.value = le.errorMessage(R));
      } finally {
        X || (i.value = !1);
      }
    }
    async function _() {
      await M(!1), m("changed");
    }
    function b() {
      return y("task.accept", { id: l.taskId }, t.t("已接收任务"));
    }
    function q() {
      const p = Math.max(0, Math.min(100, Math.round(Number(r.percent) || 0)));
      return y("task.progress", { id: l.taskId, percent: p, note: r.note.trim(), status: "in_progress" }, t.t("进度已更新"));
    }
    function O() {
      return y("task.complete", { id: l.taskId, note: E.value.trim() || void 0 }, t.t("已标记完成，已通知任务负责人"));
    }
    function h() {
      const p = {
        id: l.taskId,
        target: D.target,
        reason: D.reason.trim(),
        suggestion: D.suggestion.trim()
      };
      return D.target === "time" && D.suggestedDue && (p.suggestedDue = D.suggestedDue), y("task.objection.raise", p, t.t("已提交，等待任务负责人复核")).then(() => {
        k.value || (N.value = "objection");
      });
    }
    return (p, d) => (e.openBlock(), e.createElementBlock("aside", {
      class: "mm-td",
      "aria-label": p.$t("任务详情"),
      "data-test": "mm-task-detail"
    }, [
      e.createElementVNode("button", {
        type: "button",
        class: "mm-td__close",
        "aria-label": p.$t("关闭"),
        "data-test": "mm-task-detail-close",
        onClick: d[0] || (d[0] = (U) => m("close"))
      }, [...d[18] || (d[18] = [
        e.createElementVNode(
          "i",
          { class: "ri-close-line" },
          null,
          -1
          /* CACHED */
        )
      ])], 8, su),
      c.value && !a.value ? (e.openBlock(), e.createElementBlock("p", ru, [
        d[19] || (d[19] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(p.$t("加载中…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      k.value ? (e.openBlock(), e.createElementBlock("p", iu, [
        d[20] || (d[20] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(k.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      a.value && o.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createElementVNode("header", cu, [
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["mm-tag", e.unref(Rt)(o.value)]),
                "data-test": "mm-task-status"
              },
              e.toDisplayString(e.unref(_l)(o.value)),
              3
              /* TEXT, CLASS */
            ),
            e.createElementVNode(
              "h3",
              null,
              e.toDisplayString(o.value.title),
              1
              /* TEXT */
            ),
            e.createElementVNode("p", du, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(o.value.deptName) + " · " + e.toDisplayString(o.value.assigneeName),
                1
                /* TEXT */
              ),
              d[21] || (d[21] = e.createElementVNode(
                "i",
                { "aria-hidden": "true" },
                "|",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(p.$t("任务负责人 {name}", { name: o.value.ownerName })),
                1
                /* TEXT */
              ),
              d[22] || (d[22] = e.createElementVNode(
                "i",
                { "aria-hidden": "true" },
                "|",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass({ bad: o.value.overdue })
                },
                [
                  e.createTextVNode(
                    e.toDisplayString(p.$t("截止 {d}", { d: e.unref(Nt)(o.value.due) })),
                    1
                    /* TEXT */
                  ),
                  B.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(p.$t("（处理期间照常计时）")),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0),
                  o.value.overdue && o.value.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createTextVNode(
                        " · " + e.toDisplayString(p.$t("逾期 {n} 天", { n: o.value.overdueDays })),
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
          e.createElementVNode("nav", mu, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(f, (U) => e.createElementVNode("button", {
                key: U.key,
                type: "button",
                role: "tab",
                "aria-selected": N.value === U.key,
                class: e.normalizeClass({ on: N.value === U.key }),
                "data-test": `mm-td-tab-${U.key}`,
                onClick: (x) => N.value = U.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(U.title),
                  1
                  /* TEXT */
                ),
                U.key === "objection" && B.value ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  class: "mm-dot",
                  "aria-label": p.$t("有处理中的异议")
                }, null, 8, pu)) : e.createCommentVNode("v-if", !0)
              ], 10, uu)),
              64
              /* STABLE_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", vu, [
            e.createCommentVNode(" 详情 "),
            N.value === "detail" ? (e.openBlock(), e.createElementBlock("dl", ku, [
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(p.$t("来源会议")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: d[1] || (d[1] = (U) => e.unref(fe)({ kind: "meeting", id: o.value.meetingId }))
                  },
                  e.toDisplayString(o.value.meetingTitle || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(p.$t("所属项目")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: d[2] || (d[2] = (U) => e.unref(fe)({ kind: "project", id: o.value.projectId }))
                  },
                  e.toDisplayString(o.value.projectName || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(p.$t("责任部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(qe, {
                  name: o.value.assigneeName,
                  dept: o.value.deptName
                }, null, 8, ["name", "dept"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(p.$t("任务负责人")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(qe, {
                  name: o.value.ownerName
                }, null, 8, ["name"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(p.$t("执行事项")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                yu,
                e.toDisplayString(o.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(p.$t("交付标准")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                gu,
                e.toDisplayString(o.value.standard || "—"),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(p.$t("完成时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                {
                  class: e.normalizeClass({ bad: o.value.overdue })
                },
                [
                  e.createTextVNode(
                    e.toDisplayString(o.value.due || "—"),
                    1
                    /* TEXT */
                  ),
                  o.value.overdue && o.value.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(p.$t("（逾期 {n} 天）", { n: o.value.overdueDays })),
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
                e.toDisplayString(p.$t("当前进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", fu, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(["mm-bar", { bad: o.value.overdue }])
                  },
                  [
                    e.createElementVNode(
                      "b",
                      {
                        style: e.normalizeStyle({ width: `${e.unref(Be)(o.value.percent)}%` })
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
                  e.toDisplayString(e.unref(Be)(o.value.percent)) + "%",
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(p.$t("下发时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                null,
                e.toDisplayString(e.unref(Se)(o.value.createdAt)),
                1
                /* TEXT */
              ),
              o.value.acceptedAt ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  e.createElementVNode(
                    "dt",
                    null,
                    e.toDisplayString(p.$t("接收时间")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(Se)(o.value.acceptedAt)),
                    1
                    /* TEXT */
                  )
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0),
              o.value.doneAt ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 1 },
                [
                  e.createElementVNode(
                    "dt",
                    null,
                    e.toDisplayString(p.$t("完成于")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(Se)(o.value.doneAt)),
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
                e.createElementVNode("div", Eu, [
                  A.value.length ? (e.openBlock(), e.createElementBlock("ol", Vu, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(A.value, (U, x) => (e.openBlock(), e.createElementBlock("li", { key: x }, [
                        d[23] || (d[23] = e.createElementVNode(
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
                              e.toDisplayString(e.unref(gt)(a.value.names, U.by, U.by)),
                              1
                              /* TEXT */
                            ),
                            e.createTextVNode(
                              " " + e.toDisplayString(p.$t("更新进度到 {n}%", { n: e.unref(Be)(U.percent) })) + " · ",
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-tag sm", T(U.status)])
                              },
                              e.toDisplayString(e.unref(We)[U.status]),
                              3
                              /* TEXT, CLASS */
                            )
                          ]),
                          U.note ? (e.openBlock(), e.createElementBlock(
                            "p",
                            $u,
                            e.toDisplayString(U.note),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          e.createElementVNode(
                            "time",
                            null,
                            e.toDisplayString(e.unref(He)(U.at)),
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
                    Nu,
                    e.toDisplayString(p.$t("还没有进度记录")),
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
                e.createVNode(au, {
                  task: o.value,
                  can: a.value.can,
                  names: a.value.names,
                  onChanged: _
                }, null, 8, ["task", "can", "names"])
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )),
            e.createCommentVNode(" 动作表单 "),
            u.value === "progress" ? (e.openBlock(), e.createElementBlock("section", bu, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(p.$t("更新进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", hu, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(p.$t("完成百分比")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": d[3] || (d[3] = (U) => r.percent = U),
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
                    r.percent,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": d[4] || (d[4] = (U) => r.percent = U),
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
                    r.percent,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                d[24] || (d[24] = e.createElementVNode(
                  "em",
                  null,
                  "%",
                  -1
                  /* CACHED */
                ))
              ]),
              e.createElementVNode("p", _u, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(p.$t("状态")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  Bu,
                  e.toDisplayString(e.unref(We).in_progress),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(o.value.status === "not_started" ? p.$t("第一次更新进度后，任务从「未开始」变为「进行中」；做完了用「标记完成」") : p.$t("做完了用「标记完成」")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("label", Su, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(p.$t("说明")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": d[5] || (d[5] = (U) => r.note = U),
                  rows: "3",
                  placeholder: p.$t("这周做了什么、遇到什么问题"),
                  "data-test": "mm-progress-note"
                }, null, 8, Du), [
                  [e.vModelText, r.note]
                ])
              ]),
              e.createElementVNode("div", wu, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: i.value,
                  "data-test": "mm-progress-submit",
                  onClick: q
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(i.value ? "ri-loader-4-line spin" : "ri-check-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(p.$t("提交进度")),
                    1
                    /* TEXT */
                  )
                ], 8, Cu),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: d[6] || (d[6] = (U) => u.value = "")
                  },
                  e.toDisplayString(p.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            u.value === "complete" ? (e.openBlock(), e.createElementBlock("section", Tu, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(p.$t("标记完成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                Iu,
                e.toDisplayString(p.$t("标记后通知任务负责人 {name}；完成后不能再改进度。", { name: o.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", Mu, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(p.$t("完成说明（可选）")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": d[7] || (d[7] = (U) => E.value = U),
                  rows: "3",
                  placeholder: p.$t("交付物放在哪里、和交付标准的对照")
                }, null, 8, Au), [
                  [e.vModelText, E.value]
                ])
              ]),
              e.createElementVNode("div", ju, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: i.value,
                  "data-test": "mm-complete-submit",
                  onClick: O
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(i.value ? "ri-loader-4-line spin" : "ri-check-double-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(p.$t("确认完成")),
                    1
                    /* TEXT */
                  )
                ], 8, zu),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: d[8] || (d[8] = (U) => u.value = "")
                  },
                  e.toDisplayString(p.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            u.value === "raise" ? (e.openBlock(), e.createElementBlock("section", Lu, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(C.value),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                Fu,
                e.toDisplayString(p.$t("提交后由任务负责人 {name} 复核；处理期间任务照常计时，原截止日有效。", { name: o.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("div", {
                class: "mm-td__radios",
                role: "radiogroup",
                "aria-label": p.$t("分歧点")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(pt), (U, x) => (e.openBlock(), e.createElementBlock(
                    "label",
                    {
                      key: x,
                      class: e.normalizeClass({ on: D.target === x })
                    },
                    [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": d[9] || (d[9] = (R) => D.target = R),
                        type: "radio",
                        value: x
                      }, null, 8, Uu), [
                        [e.vModelRadio, D.target]
                      ]),
                      e.createTextVNode(
                        e.toDisplayString(U),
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
              ], 8, Pu),
              e.createElementVNode("label", Ou, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(p.$t("原因")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": d[10] || (d[10] = (U) => D.reason = U),
                  rows: "3",
                  placeholder: p.$t("为什么按原方案做不了"),
                  "data-test": "mm-raise-reason"
                }, null, 8, Ru), [
                  [e.vModelText, D.reason]
                ])
              ]),
              e.createElementVNode("label", qu, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(p.$t("建议")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": d[11] || (d[11] = (U) => D.suggestion = U),
                  rows: "2",
                  placeholder: p.$t("你建议怎么调整"),
                  "data-test": "mm-raise-suggestion"
                }, null, 8, Ku), [
                  [e.vModelText, D.suggestion]
                ])
              ]),
              D.target === "time" ? (e.openBlock(), e.createElementBlock("label", Hu, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(p.$t("建议的新截止日")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": d[12] || (d[12] = (U) => D.suggestedDue = U),
                  type: "date",
                  min: e.unref(wl)(),
                  "data-test": "mm-raise-due"
                }, null, 8, Wu), [
                  [e.vModelText, D.suggestedDue]
                ])
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", Gu, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: i.value || !D.reason.trim() || !D.suggestion.trim(),
                  "data-test": "mm-raise-submit",
                  onClick: h
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(i.value ? "ri-loader-4-line spin" : "ri-send-plane-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(p.$t("提交")),
                    1
                    /* TEXT */
                  )
                ], 8, Yu),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: d[13] || (d[13] = (U) => u.value = "")
                  },
                  e.toDisplayString(p.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          L.value && !u.value ? (e.openBlock(), e.createElementBlock("footer", Ju, [
            g.value.accept ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              disabled: i.value,
              "data-test": "mm-task-accept",
              onClick: b
            }, [
              d[25] || (d[25] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-circle-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(p.$t("接收任务")),
                1
                /* TEXT */
              )
            ], 8, Qu)) : e.createCommentVNode("v-if", !0),
            g.value.object ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: i.value,
              "data-test": "mm-task-object",
              onClick: d[14] || (d[14] = (U) => z("raise"))
            }, [
              d[26] || (d[26] = e.createElementVNode(
                "i",
                { class: "ri-question-answer-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(p.$t("提出异议")),
                1
                /* TEXT */
              )
            ], 8, Zu)) : e.createCommentVNode("v-if", !0),
            g.value.progress ? (e.openBlock(), e.createElementBlock("button", {
              key: 2,
              type: "button",
              class: "ss-btn primary",
              disabled: i.value,
              "data-test": "mm-task-progress",
              onClick: d[15] || (d[15] = (U) => z("progress"))
            }, [
              d[27] || (d[27] = e.createElementVNode(
                "i",
                { class: "ri-line-chart-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(p.$t("更新进度")),
                1
                /* TEXT */
              )
            ], 8, Xu)) : e.createCommentVNode("v-if", !0),
            g.value.complete ? (e.openBlock(), e.createElementBlock("button", {
              key: 3,
              type: "button",
              class: "ss-btn",
              disabled: i.value,
              "data-test": "mm-task-complete",
              onClick: d[16] || (d[16] = (U) => z("complete"))
            }, [
              d[28] || (d[28] = e.createElementVNode(
                "i",
                { class: "ri-check-double-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(p.$t("标记完成")),
                1
                /* TEXT */
              )
            ], 8, xu)) : e.createCommentVNode("v-if", !0),
            g.value.change ? (e.openBlock(), e.createElementBlock("button", {
              key: 4,
              type: "button",
              class: "ss-btn ghost",
              disabled: i.value,
              "data-test": "mm-task-change",
              onClick: d[17] || (d[17] = (U) => z("raise"))
            }, [
              d[29] || (d[29] = e.createElementVNode(
                "i",
                { class: "ri-edit-2-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(p.$t("申请变更")),
                1
                /* TEXT */
              )
            ], 8, ep)) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 8, ou));
  }
}), lp = /* @__PURE__ */ ce(tp, [["__scopeId", "data-v-960b84a7"]]), np = {
  class: "mm-tasks",
  "data-test": "mm-tasks-tab"
}, ap = { class: "mm-pagehead" }, op = { class: "mm-search" }, sp = ["placeholder", "aria-label"], rp = {
  key: 0,
  class: "mm-banner",
  "data-test": "mm-plan-banner"
}, ip = { class: "mm-banner__n" }, cp = { class: "mm-banner__text" }, dp = {
  key: 1,
  class: "ss-note danger"
}, mp = { class: "mm-tasks__main" }, up = { class: "mm-tasks__bar" }, pp = ["aria-label"], vp = ["aria-selected", "title", "data-test", "onClick"], kp = { class: "mm-select" }, yp = { value: "status" }, gp = { value: "project" }, fp = { value: "dept" }, Ep = { class: "mm-select" }, Np = { value: "" }, Vp = ["value"], $p = ["disabled", "aria-label", "title"], bp = /* @__PURE__ */ e.defineComponent({
  __name: "TasksTab",
  emits: ["role"],
  setup(n, { expose: v, emit: l }) {
    const m = [
      { key: "received", title: t.t("我接收的"), hint: t.t("下发给我的部门、由我接收和执行的任务") },
      { key: "assigned", title: t.t("我分派的"), hint: t.t("我作为任务负责人确认下发的任务") },
      { key: "all", title: t.t("全部任务"), hint: t.t("我参与的项目里的全部任务") }
    ], f = {
      received: t.t("没有下发给你的任务"),
      all: t.t("你参与的项目里还没有任务"),
      assigned: t.t("你还没有下发过任务")
    }, s = e.ref("all"), a = e.ref("status"), c = e.ref(""), i = e.ref(""), k = e.ref([]), N = e.ref([]), u = e.ref([]), r = e.ref(""), E = e.ref(0), D = e.ref(!1), o = e.ref(""), g = l, B = e.computed(() => Dl(k.value, i.value)), L = e.computed(() => {
      const h = u.value[0];
      if (!h) return "";
      const p = [h.title, h.subtitle].filter(Boolean).join(" · ");
      return u.value.length > 1 ? t.t("{line} 等 {n} 份", { line: p, n: u.value.length }) : p;
    });
    let A = 0;
    async function C() {
      const h = ++A;
      D.value = !0;
      try {
        const p = await J("task.list", { view: s.value, projectId: c.value || void 0 });
        if (h !== A) return;
        k.value = Array.isArray(p) ? p : [], o.value = "";
      } catch (p) {
        h === A && (o.value = le.errorMessage(p));
      } finally {
        h === A && (D.value = !1);
      }
    }
    async function T() {
      const [h, p] = await Promise.allSettled([
        J("project.list", {}),
        J("home.get")
      ]);
      h.status === "fulfilled" && Array.isArray(h.value) && (N.value = h.value.map((d) => ({ id: d.id, name: d.name }))), p.status === "fulfilled" && (u.value = (p.value?.todos ?? []).filter((d) => d.type === "confirm_plan"));
    }
    async function F() {
      E.value += 1, await Promise.all([C(), T()]);
    }
    e.watch([s, c], () => {
      C();
    });
    function X(h) {
      tt.value = h, g("role", h);
    }
    e.watch(r, (h) => {
      h || X("");
    });
    function M() {
      const h = he.value;
      if (h.tab !== "tasks" || h.link?.kind !== "task") return;
      const p = h.link.id;
      r.value = p, i.value = "", !k.value.some((d) => d.id === p) && (s.value !== "all" || c.value) && (s.value = "all", c.value = "");
    }
    e.watch(() => he.value.seq, M);
    let z = null, y = null, _ = 0;
    function b() {
      z && clearTimeout(z), z = setTimeout(() => {
        z = null, _ = Date.now(), F();
      }, 250);
    }
    function q() {
      z || Date.now() - _ < 800 || b();
    }
    v({ refresh: q });
    let O = !1;
    return e.onMounted(async () => {
      M(), _ = Date.now(), await F(), !O && (M(), y = Ce((h) => {
        h.type !== "changed" || !["all", "task", "meeting", "project", "org"].includes(h.scope) || b();
      }));
    }), e.onBeforeUnmount(() => {
      O = !0, y?.(), y = null, z && clearTimeout(z), tt.value = "";
    }), (h, p) => (e.openBlock(), e.createElementBlock("div", np, [
      e.createElementVNode("header", ap, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(h.$t("任务")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(h.$t("会议决议拆出的任务，在这里接收、跟进、处理异议")),
          1
          /* TEXT */
        ),
        p[7] || (p[7] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", op, [
          p[6] || (p[6] = e.createElementVNode(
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
            "onUpdate:modelValue": p[0] || (p[0] = (d) => i.value = d),
            type: "search",
            placeholder: h.$t("搜索任务"),
            "aria-label": h.$t("搜索任务"),
            "data-test": "mm-tasks-search"
          }, null, 8, sp), [
            [e.vModelText, i.value]
          ])
        ])
      ]),
      u.value.length ? (e.openBlock(), e.createElementBlock("section", rp, [
        e.createElementVNode(
          "span",
          ip,
          e.toDisplayString(u.value.length),
          1
          /* TEXT */
        ),
        e.createElementVNode("div", cp, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(h.$t("{n} 份执行方案待你确认", { n: u.value.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(L.value),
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
            onClick: p[1] || (p[1] = (d) => e.unref(fe)(u.value[0].link))
          },
          e.toDisplayString(h.$t("去确认方案")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      o.value ? (e.openBlock(), e.createElementBlock("p", dp, [
        p[8] || (p[8] = e.createElementVNode(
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
      e.createElementVNode(
        "section",
        {
          class: e.normalizeClass(["mm-tasks__card", { split: !!r.value }])
        },
        [
          e.createElementVNode("div", mp, [
            e.createElementVNode("div", up, [
              e.createElementVNode("div", {
                class: "mm-seg",
                role: "tablist",
                "aria-label": h.$t("任务视图")
              }, [
                (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(m, (d) => e.createElementVNode("button", {
                    key: d.key,
                    type: "button",
                    role: "tab",
                    "aria-selected": s.value === d.key,
                    class: e.normalizeClass({ on: s.value === d.key }),
                    title: d.hint,
                    "data-test": `mm-tasks-view-${d.key}`,
                    onClick: (U) => s.value = d.key
                  }, e.toDisplayString(d.title), 11, vp)),
                  64
                  /* STABLE_FRAGMENT */
                ))
              ], 8, pp),
              e.createElementVNode("label", kp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(h.$t("分组：")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "select",
                  {
                    "onUpdate:modelValue": p[2] || (p[2] = (d) => a.value = d),
                    "data-test": "mm-tasks-groupby"
                  },
                  [
                    e.createElementVNode(
                      "option",
                      yp,
                      e.toDisplayString(h.$t("状态")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "option",
                      gp,
                      e.toDisplayString(h.$t("项目")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "option",
                      fp,
                      e.toDisplayString(h.$t("部门")),
                      1
                      /* TEXT */
                    )
                  ],
                  512
                  /* NEED_PATCH */
                ), [
                  [e.vModelSelect, a.value]
                ]),
                p[9] || (p[9] = e.createElementVNode(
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
              e.createElementVNode("label", Ep, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(h.$t("项目：")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "select",
                  {
                    "onUpdate:modelValue": p[3] || (p[3] = (d) => c.value = d),
                    "data-test": "mm-tasks-project"
                  },
                  [
                    e.createElementVNode(
                      "option",
                      Np,
                      e.toDisplayString(h.$t("全部")),
                      1
                      /* TEXT */
                    ),
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(N.value, (d) => (e.openBlock(), e.createElementBlock("option", {
                        key: d.id,
                        value: d.id
                      }, e.toDisplayString(d.name), 9, Vp))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ],
                  512
                  /* NEED_PATCH */
                ), [
                  [e.vModelSelect, c.value]
                ]),
                p[10] || (p[10] = e.createElementVNode(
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
              p[11] || (p[11] = e.createElementVNode(
                "span",
                { class: "grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-icon-btn",
                disabled: D.value,
                "aria-label": h.$t("刷新"),
                title: h.$t("刷新"),
                onClick: F
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(D.value ? "ri-loader-4-line spin" : "ri-refresh-line")
                  },
                  null,
                  2
                  /* CLASS */
                )
              ], 8, $p)
            ]),
            e.createVNode(Gt, {
              tasks: B.value,
              "group-by": a.value,
              "selected-id": r.value,
              "empty-text": D.value ? h.$t("加载中…") : i.value ? h.$t("没有匹配「{q}」的任务", { q: i.value }) : f[s.value],
              onSelect: p[4] || (p[4] = (d) => r.value = d.id)
            }, null, 8, ["tasks", "group-by", "selected-id", "empty-text"])
          ]),
          r.value ? (e.openBlock(), e.createBlock(lp, {
            key: r.value,
            "task-id": r.value,
            "refresh-seq": E.value,
            onClose: p[5] || (p[5] = (d) => r.value = ""),
            onChanged: F,
            onRole: X
          }, null, 8, ["task-id", "refresh-seq"])) : e.createCommentVNode("v-if", !0)
        ],
        2
        /* CLASS */
      )
    ]));
  }
}), hp = /* @__PURE__ */ ce(bp, [["__scopeId", "data-v-6a0cb0ba"]]), _p = {
  class: "mm-rv",
  "data-test": "mm-report-view"
}, Bp = { class: "mm-rv__head" }, Sp = { class: "mm-rv__meta" }, Dp = { key: 0 }, wp = { key: 1 }, Cp = {
  key: 2,
  class: "ok"
}, Tp = ["aria-label"], Ip = { key: 0 }, Mp = { class: "mm-rv__hint" }, Ap = ["innerHTML"], jp = /* @__PURE__ */ e.defineComponent({
  __name: "ReportView",
  props: {
    report: {},
    approverName: {}
  },
  setup(n) {
    const v = n, l = e.computed(() => v.report.stats ?? { total: 0, done: 0, cancelled: 0, overdue: 0, onTime: 0, late: 0, completionRate: 0 }), m = e.computed(() => ct.renderMarkdown(v.report.markdown || ""));
    return (f, s) => (e.openBlock(), e.createElementBlock("article", _p, [
      e.createElementVNode("header", Bp, [
        e.createElementVNode("div", Sp, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(n.report.kind === "summary" ? f.$t("项目总结报告") : f.$t("进度汇总报告")),
            1
            /* TEXT */
          ),
          n.report.periodFrom && n.report.periodTo ? (e.openBlock(), e.createElementBlock(
            "span",
            Dp,
            e.toDisplayString(f.$t("统计区间 {a} ~ {b}", { a: e.unref(vt)(n.report.periodFrom), b: e.unref(vt)(n.report.periodTo) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(f.$t("生成于 {t}", { t: e.unref(Se)(n.report.generatedAt) })),
            1
            /* TEXT */
          ),
          n.report.editedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            wp,
            e.toDisplayString(f.$t("修改于 {t}", { t: e.unref(Se)(n.report.editedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          n.report.approvedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            Cp,
            e.toDisplayString(f.$t("{who} 于 {t} 审核通过", { who: n.approverName || "—", t: e.unref(Se)(n.report.approvedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode("ul", {
          class: "mm-rv__stats",
          "aria-label": f.$t("统计（由系统计算）")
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
              e.toDisplayString(f.$t("已完成")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(e.unref(Be)(l.value.completionRate)) + "%",
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(f.$t("完成率")),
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
              e.toDisplayString(f.$t("按期")),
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
                e.toDisplayString(f.$t("延期")),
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
                e.toDisplayString(f.$t("逾期")),
                1
                /* TEXT */
              )
            ],
            2
            /* CLASS */
          ),
          l.value.cancelled ? (e.openBlock(), e.createElementBlock("li", Ip, [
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
              e.toDisplayString(f.$t("已取消")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ], 8, Tp),
        e.createElementVNode("p", Mp, [
          s[0] || (s[0] = e.createElementVNode(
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
            e.toDisplayString(f.$t("报告里的数字由系统按任务数据计算，模型只写叙述")),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createCommentVNode(" eslint-disable-next-line vue/no-v-html -- renderMarkdown 出口已净化 "),
      e.createElementVNode("div", {
        class: "mm-rv__md",
        innerHTML: m.value
      }, null, 8, Ap)
    ]));
  }
}), Yt = /* @__PURE__ */ ce(jp, [["__scopeId", "data-v-776da457"]]), zp = {
  class: "mm-prp",
  "data-test": "mm-project-reports"
}, Lp = { class: "mm-prp__bar" }, Fp = { class: "ss-muted" }, Pp = ["disabled"], Up = {
  key: 0,
  class: "ss-note warn"
}, Op = {
  key: 1,
  class: "ss-note danger"
}, Rp = {
  key: 2,
  class: "ss-empty"
}, qp = {
  key: 3,
  class: "mm-prp__split"
}, Kp = ["aria-label"], Hp = ["aria-selected", "data-test", "onClick"], Wp = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectReports",
  props: {
    project: {},
    focusReportId: { default: "" },
    canGenerate: { type: Boolean, default: !1 }
  },
  emits: ["changed"],
  setup(n, { emit: v }) {
    const l = n, m = v, f = ue.useNotificationStore(), s = e.ref(!1), a = e.ref(""), c = e.ref(0), i = e.ref(""), k = e.ref(null);
    let N = null;
    const u = e.computed(() => {
      const o = [...l.project.weeklyReports ?? []];
      return k.value && !o.some((g) => g.id === k.value.id) && o.push(k.value), o.sort((g, B) => B.generatedAt - g.generatedAt);
    }), r = e.computed(() => u.value.find((o) => o.id === i.value) ?? u.value[0] ?? null), E = e.computed(() => ie.value?.settings.reportCycleDays ?? 7);
    e.watch(() => [l.project.id, l.focusReportId], () => {
      i.value = l.focusReportId && u.value.some((o) => o.id === l.focusReportId) ? l.focusReportId : "";
    }, { immediate: !0 }), e.watch(() => l.project.id, () => {
      k.value = null, a.value = "";
    });
    async function D() {
      s.value = !0, a.value = "", c.value = 0;
      const o = Date.now();
      N = setInterval(() => {
        c.value = Math.floor((Date.now() - o) / 1e3);
      }, 1e3);
      try {
        const g = await J("project.report.generate", { id: l.project.id });
        g?.id && (k.value = g, i.value = g.id), f.success(t.t("进度报告已生成")), m("changed");
      } catch (g) {
        a.value = le.errorMessage(g);
      } finally {
        s.value = !1, N && clearInterval(N), N = null;
      }
    }
    return e.onBeforeUnmount(() => {
      N && clearInterval(N);
    }), (o, g) => (e.openBlock(), e.createElementBlock("div", zp, [
      e.createElementVNode("div", Lp, [
        e.createElementVNode(
          "p",
          Fp,
          e.toDisplayString(n.canGenerate ? o.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人；项目负责人也可以现在手动生成一份。", { n: E.value }) : o.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人。", { n: E.value })),
          1
          /* TEXT */
        ),
        g[0] || (g[0] = e.createElementVNode(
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
          disabled: s.value,
          "data-test": "mm-report-generate",
          onClick: D
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(s.value ? "ri-loader-4-line spin" : "ri-file-chart-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(s.value ? o.$t("生成中… {s} 秒", { s: c.value }) : o.$t("生成一份进度报告")),
            1
            /* TEXT */
          )
        ], 8, Pp)) : e.createCommentVNode("v-if", !0)
      ]),
      s.value && c.value > 60 ? (e.openBlock(), e.createElementBlock("p", Up, [
        g[1] || (g[1] = e.createElementVNode(
          "i",
          { class: "ri-time-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(o.$t("比平时慢，模型还在写叙述；数字已由系统算好，模型不可用时会用模板兜底。")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      a.value ? (e.openBlock(), e.createElementBlock("p", Op, [
        g[2] || (g[2] = e.createElementVNode(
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
      u.value.length ? (e.openBlock(), e.createElementBlock("div", qp, [
        e.createElementVNode("ul", {
          class: "mm-prp__list",
          role: "listbox",
          "aria-label": o.$t("进度报告列表")
        }, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(u.value, (B) => (e.openBlock(), e.createElementBlock("li", {
              key: B.id
            }, [
              e.createElementVNode("button", {
                type: "button",
                role: "option",
                "aria-selected": B.id === i.value,
                class: e.normalizeClass({ on: B.id === i.value }),
                "data-test": `mm-report-${B.id}`,
                onClick: (L) => i.value = B.id
              }, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(B.periodFrom && B.periodTo ? `${e.unref(yt)(B.periodFrom)} ~ ${e.unref(yt)(B.periodTo)}` : e.unref(Se)(B.generatedAt)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(o.$t("完成率 {p}% · 逾期 {n}", { p: e.unref(Be)(B.stats?.completionRate), n: B.stats?.overdue ?? 0 })),
                  1
                  /* TEXT */
                )
              ], 10, Hp)
            ]))),
            128
            /* KEYED_FRAGMENT */
          ))
        ], 8, Kp),
        r.value ? (e.openBlock(), e.createBlock(Yt, {
          key: 0,
          report: r.value
        }, null, 8, ["report"])) : e.createCommentVNode("v-if", !0)
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        Rp,
        e.toDisplayString(o.$t("还没有进度报告")),
        1
        /* TEXT */
      ))
    ]));
  }
}), Gp = /* @__PURE__ */ ce(Wp, [["__scopeId", "data-v-27c1c06c"]]), Yp = {
  class: "mm-psm",
  "data-test": "mm-project-summary"
}, Jp = {
  key: 0,
  class: "ss-note danger"
}, Qp = {
  key: 1,
  class: "ss-empty"
}, Zp = {
  key: 0,
  class: "mm-psm__wait",
  "data-test": "mm-summary-waiting"
}, Xp = {
  key: 1,
  class: "mm-psm__wait failed",
  "data-test": "mm-summary-missing"
}, xp = ["disabled"], ev = {
  key: 0,
  class: "ss-note info"
}, tv = {
  key: 1,
  class: "mm-psm__bar"
}, lv = { class: "ss-muted" }, nv = ["disabled"], av = ["disabled"], ov = ["disabled"], sv = { class: "ss-muted" }, rv = ["disabled"], iv = ["disabled"], cv = {
  key: 2,
  class: "ss-note info"
}, dv = {
  key: 3,
  class: "ss-note ok"
}, mv = ["aria-label"], uv = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectSummary",
  props: {
    project: {},
    can: {},
    members: { default: () => [] },
    generating: { type: Boolean, default: !1 },
    isOwner: { type: Boolean, default: !1 }
  },
  emits: ["changed"],
  setup(n, { emit: v }) {
    const l = n, m = v, f = Te.useDialog(), s = ue.useNotificationStore(), a = e.ref(!1), c = e.ref(""), i = e.ref(""), k = e.ref(!1), N = e.ref(""), u = e.ref(Date.now());
    let r = null;
    const E = e.computed(() => l.project.summary ?? null), D = e.computed(() => l.members?.find((T) => T.id === E.value?.approvedBy)?.name || ""), o = e.computed(() => {
      const T = l.project.closeCheck?.at, F = T ? Math.max(0, Math.floor((u.value - T) / 1e3)) : 0;
      return T ? F > 300 ? t.t("已经 {m} 分钟了，比平时慢；可以点「重新生成」再试一次", { m: Math.floor(F / 60) }) : t.t("已用时 {s} 秒；生成完会自动显示在这里", { s: F }) : t.t("生成完会自动显示在这里");
    });
    e.watch(() => l.project.id, () => {
      k.value = !1, i.value = "";
    }), e.onMounted(() => {
      r = setInterval(() => {
        u.value = Date.now();
      }, 1e3);
    }), e.onBeforeUnmount(() => {
      r && clearInterval(r);
    });
    async function g(T, F, X, M) {
      a.value = !0, c.value = T, i.value = "";
      try {
        return await J(F, X), s.success(M), m("changed"), !0;
      } catch (z) {
        return i.value = le.errorMessage(z), !1;
      } finally {
        a.value = !1, c.value = "";
      }
    }
    function B() {
      N.value = E.value?.markdown ?? "", k.value = !0;
    }
    async function L() {
      await g("save", "project.summary.save", { id: l.project.id, markdown: N.value }, t.t("总结报告已保存")) && (k.value = !1);
    }
    async function A(T) {
      T && !await f.confirm({
        title: t.t("重新生成总结报告"),
        message: E.value?.editedAt ? t.t("重新生成会覆盖你在线修改过的内容，确定吗？") : t.t("按当前项目数据重新生成一份总结报告？"),
        danger: !!E.value?.editedAt
      }) || await g("regen", "project.summary.regenerate", { id: l.project.id }, t.t("总结报告已重新生成"));
    }
    async function C() {
      await f.confirm({
        title: t.t("审核通过并归档"),
        message: t.t("归档后项目全部只读、不能重新激活，并通知全部项目成员。确定审核通过吗？"),
        confirmLabel: t.t("通过并归档")
      }) && await g("approve", "project.summary.approve", { id: l.project.id }, t.t("项目已归档"));
    }
    return (T, F) => (e.openBlock(), e.createElementBlock("div", Yp, [
      i.value ? (e.openBlock(), e.createElementBlock("p", Jp, [
        F[4] || (F[4] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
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
      n.project.status === "active" ? (e.openBlock(), e.createElementBlock(
        "p",
        Qp,
        e.toDisplayString(T.$t("项目还在进行中。项目负责人「发起结项」且检查通过后，AI 会在这里生成项目总结报告（概况、关键决策、任务按期 / 延期完成情况、变更与裁决记录），审核通过后归档。")),
        1
        /* TEXT */
      )) : E.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          n.generating ? (e.openBlock(), e.createElementBlock("p", ev, [
            F[8] || (F[8] = e.createElementVNode(
              "i",
              { class: "ri-loader-4-line spin" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(T.$t("AI 正在重新生成总结报告，生成完会自动刷新")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          n.project.status === "closing" && n.can.reviewSummary ? (e.openBlock(), e.createElementBlock("div", tv, [
            k.value ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createElementVNode(
                  "p",
                  sv,
                  e.toDisplayString(T.$t("直接改 Markdown 正文；统计数字以系统计算为准，不随正文修改。")),
                  1
                  /* TEXT */
                ),
                F[11] || (F[11] = e.createElementVNode(
                  "span",
                  { class: "grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm",
                  disabled: a.value,
                  onClick: F[2] || (F[2] = (X) => k.value = !1)
                }, e.toDisplayString(T.$t("取消")), 9, rv),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: a.value || !N.value.trim(),
                  "data-test": "mm-summary-save",
                  onClick: L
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
                    e.toDisplayString(T.$t("保存修改")),
                    1
                    /* TEXT */
                  )
                ], 8, iv)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  lv,
                  e.toDisplayString(T.$t("看一遍总结，需要的话在线修改；审核通过后项目归档，全部只读，并通知项目成员。")),
                  1
                  /* TEXT */
                ),
                F[10] || (F[10] = e.createElementVNode(
                  "span",
                  { class: "grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm",
                  disabled: a.value || n.generating,
                  "data-test": "mm-summary-edit",
                  onClick: B
                }, [
                  F[9] || (F[9] = e.createElementVNode(
                    "i",
                    { class: "ri-edit-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(T.$t("在线修改")),
                    1
                    /* TEXT */
                  )
                ], 8, nv),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm",
                  disabled: a.value || n.generating,
                  "data-test": "mm-summary-regen",
                  onClick: F[1] || (F[1] = (X) => A(!0))
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(a.value && c.value === "regen" ? "ri-loader-4-line spin" : "ri-refresh-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(T.$t("重新生成")),
                    1
                    /* TEXT */
                  )
                ], 8, av),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: a.value || n.generating,
                  "data-test": "mm-summary-approve",
                  onClick: C
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(a.value && c.value === "approve" ? "ri-loader-4-line spin" : "ri-checkbox-circle-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(T.$t("审核通过并归档")),
                    1
                    /* TEXT */
                  )
                ], 8, ov)
              ],
              64
              /* STABLE_FRAGMENT */
            ))
          ])) : n.project.status === "closing" ? (e.openBlock(), e.createElementBlock("p", cv, [
            F[12] || (F[12] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(T.$t("总结报告待项目负责人审核，审核通过后项目归档。")),
              1
              /* TEXT */
            )
          ])) : n.project.status === "archived" ? (e.openBlock(), e.createElementBlock("p", dv, [
            F[13] || (F[13] = e.createElementVNode(
              "i",
              { class: "ri-archive-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(T.$t("项目已归档，全部内容只读。")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          k.value ? e.withDirectives((e.openBlock(), e.createElementBlock("textarea", {
            key: 4,
            "onUpdate:modelValue": F[3] || (F[3] = (X) => N.value = X),
            class: "mm-psm__editor",
            rows: "24",
            "aria-label": T.$t("总结报告正文"),
            "data-test": "mm-summary-editor"
          }, null, 8, mv)), [
            [e.vModelText, N.value]
          ]) : (e.openBlock(), e.createBlock(Yt, {
            key: 5,
            report: E.value,
            "approver-name": D.value
          }, null, 8, ["report", "approver-name"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          n.generating || a.value && c.value === "regen" ? (e.openBlock(), e.createElementBlock("div", Zp, [
            F[5] || (F[5] = e.createElementVNode(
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
                e.toDisplayString(T.$t("AI 正在生成项目总结报告…")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(o.value),
                1
                /* TEXT */
              )
            ])
          ])) : (e.openBlock(), e.createElementBlock("div", Xp, [
            F[7] || (F[7] = e.createElementVNode(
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
                e.toDisplayString(T.$t("总结报告还没有生成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(n.isOwner ? T.$t("上次生成可能没成功，点「重新生成」再试一次") : T.$t("等项目负责人重新生成")),
                1
                /* TEXT */
              )
            ]),
            n.isOwner ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn sm primary",
              disabled: a.value,
              "data-test": "mm-summary-regen-empty",
              onClick: F[0] || (F[0] = (X) => A(!1))
            }, [
              F[6] || (F[6] = e.createElementVNode(
                "i",
                { class: "ri-refresh-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(T.$t("重新生成")),
                1
                /* TEXT */
              )
            ], 8, xp)) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      ))
    ]));
  }
}), pv = /* @__PURE__ */ ce(uv, [["__scopeId", "data-v-a7ff6e93"]]), Jt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/TModal.vue"];
if (!Jt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/TModal.vue");
const st = Jt.default, vv = { class: "mm-pp" }, kv = {
  key: 0,
  class: "mm-pp__chosen"
}, yv = ["aria-label", "onClick"], gv = { key: 1 }, fv = { class: "mm-pp__search" }, Ev = ["placeholder"], Nv = ["aria-multiselectable"], Vv = { class: "mm-pp__dept" }, $v = ["aria-selected", "disabled", "data-test", "onClick"], bv = { key: 0 }, hv = {
  key: 1,
  class: "ri-check-line",
  "aria-hidden": "true"
}, _v = {
  key: 0,
  class: "mm-pp__empty"
}, Bv = /* @__PURE__ */ e.defineComponent({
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
  setup(n, { emit: v }) {
    const l = n, m = v, f = e.ref(""), s = e.computed(() => {
      const r = l.modelValue;
      return Array.isArray(r) ? r : r ? [r] : [];
    }), a = (r) => s.value.includes(r), c = (r) => l.depts.find((E) => E.id === r)?.name || "", i = e.computed(() => l.people.filter((r) => !r.left)), k = e.computed(() => s.value.map((r) => l.people.find((E) => E.id === r)).filter((r) => !!r)), N = e.computed(() => {
      const r = [], E = /* @__PURE__ */ new Map();
      for (const D of i.value) {
        if (!bt(D, c(D.deptId), f.value)) continue;
        const o = E.get(D.deptId) ?? [];
        o.push(D), E.set(D.deptId, o);
      }
      for (const D of l.depts) {
        const o = E.get(D.id);
        o?.length && r.push({ id: D.id, name: D.name, people: o }), E.delete(D.id);
      }
      for (const [D, o] of E) r.push({ id: D, name: c(D) || "—", people: o });
      return r;
    });
    function u(r) {
      if (!l.multiple) {
        m("update:modelValue", r);
        return;
      }
      if (a(r)) {
        if (l.locked?.includes(r)) return;
        m("update:modelValue", s.value.filter((E) => E !== r));
      } else
        m("update:modelValue", [...s.value, r]);
    }
    return (r, E) => (e.openBlock(), e.createElementBlock("div", vv, [
      n.multiple && k.value.length ? (e.openBlock(), e.createElementBlock("div", kv, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(k.value, (D) => (e.openBlock(), e.createElementBlock("span", {
            key: D.id,
            class: "mm-pp__chip"
          }, [
            e.createElementVNode(
              "i",
              {
                style: e.normalizeStyle({ background: e.unref(de)(D.name).color }),
                "aria-hidden": "true"
              },
              e.toDisplayString(e.unref(de)(D.name).text),
              5
              /* TEXT, STYLE */
            ),
            e.createTextVNode(
              e.toDisplayString(D.name) + " ",
              1
              /* TEXT */
            ),
            n.locked?.includes(D.id) ? (e.openBlock(), e.createElementBlock(
              "em",
              gv,
              e.toDisplayString(n.lockedHint || ""),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              "aria-label": r.$t("移除 {name}", { name: D.name }),
              onClick: (o) => u(D.id)
            }, [...E[1] || (E[1] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, yv))
          ]))),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", fv, [
        E[2] || (E[2] = e.createElementVNode(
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
          "onUpdate:modelValue": E[0] || (E[0] = (D) => f.value = D),
          type: "search",
          placeholder: r.$t("搜索姓名、部门")
        }, null, 8, Ev), [
          [e.vModelText, f.value]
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
          e.renderList(N.value, (D) => (e.openBlock(), e.createElementBlock("li", {
            key: D.id
          }, [
            e.createElementVNode(
              "p",
              Vv,
              e.toDisplayString(D.name),
              1
              /* TEXT */
            ),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(D.people, (o) => (e.openBlock(), e.createElementBlock("button", {
                key: o.id,
                type: "button",
                role: "option",
                class: e.normalizeClass(["mm-pp__opt", { on: a(o.id) }]),
                "aria-selected": a(o.id),
                disabled: n.locked?.includes(o.id) && a(o.id),
                "data-test": `mm-pp-${o.id}`,
                onClick: (g) => u(o.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    style: e.normalizeStyle({ background: e.unref(de)(o.name).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(de)(o.name).text),
                  5
                  /* TEXT, STYLE */
                ),
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(o.name),
                  1
                  /* TEXT */
                ),
                o.title ? (e.openBlock(), e.createElementBlock(
                  "small",
                  bv,
                  e.toDisplayString(o.title),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                a(o.id) ? (e.openBlock(), e.createElementBlock("b", hv)) : e.createCommentVNode("v-if", !0)
              ], 10, $v))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]))),
          128
          /* KEYED_FRAGMENT */
        )),
        N.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "li",
          _v,
          e.toDisplayString(r.$t("没有匹配的人员")),
          1
          /* TEXT */
        ))
      ], 12, Nv)
    ]));
  }
}), ze = /* @__PURE__ */ ce(Bv, [["__scopeId", "data-v-60f28bb6"]]), Sv = {
  class: "mm-pmd",
  "data-test": "mm-project-members"
}, Dv = { class: "ss-muted" }, wv = {
  key: 0,
  class: "ss-muted"
}, Cv = {
  key: 1,
  class: "ss-note danger",
  "data-test": "mm-pm-error"
}, Tv = ["disabled"], Iv = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectMembersDialog",
  props: {
    open: { type: Boolean },
    projectId: {},
    ownerId: {},
    memberIds: {},
    members: {}
  },
  emits: ["close", "saved"],
  setup(n, { emit: v }) {
    const l = n, m = v, f = e.ref([]), s = e.ref([]), a = e.ref([]), c = e.ref(!1), i = e.ref(""), k = e.computed(() => a.value.length !== l.memberIds.length || a.value.some((r) => !l.memberIds.includes(r))), N = e.computed(() => l.memberIds.filter((r) => !a.value.includes(r)).map((r) => f.value.find((E) => E.id === r)?.name || l.members?.find((E) => E.id === r)?.name || r));
    e.watch(() => l.open, async (r) => {
      if (r) {
        a.value = [...l.memberIds], i.value = "";
        try {
          const E = await J("people.list"), D = (l.members ?? []).filter((o) => !(E?.people ?? []).some((g) => g.id === o.id)).map((o) => ({ ...o, left: !1 }));
          f.value = [...E?.people ?? [], ...D], s.value = E?.depts ?? [];
        } catch (E) {
          i.value = le.errorMessage(E);
        }
      }
    }, { immediate: !0 });
    async function u() {
      c.value = !0, i.value = "";
      try {
        const r = [.../* @__PURE__ */ new Set([l.ownerId, ...a.value])], E = await J("project.members", { id: l.projectId, memberIds: r });
        m("saved", E);
      } catch (r) {
        i.value = le.errorMessage(r);
      } finally {
        c.value = !1;
      }
    }
    return (r, E) => (e.openBlock(), e.createBlock(st, {
      open: n.open,
      title: r.$t("编辑成员"),
      icon: "ri-team-line",
      size: "md",
      onClose: E[2] || (E[2] = (D) => m("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: E[1] || (E[1] = (D) => m("close"))
          },
          e.toDisplayString(r.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: c.value || !k.value,
          "data-test": "mm-pm-save",
          onClick: u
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
            e.toDisplayString(r.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, Tv)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", Sv, [
          e.createElementVNode(
            "p",
            Dv,
            e.toDisplayString(r.$t("项目负责人不能移除；成员还有未完成的待办或任务时也不能移除。")),
            1
            /* TEXT */
          ),
          e.createVNode(ze, {
            modelValue: a.value,
            "onUpdate:modelValue": E[0] || (E[0] = (D) => a.value = D),
            people: f.value,
            depts: s.value,
            locked: [n.ownerId],
            "locked-hint": r.$t("负责人"),
            "max-height": 300
          }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"]),
          N.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            wv,
            e.toDisplayString(r.$t("将移除：{names}", { names: N.value.join(r.$t("、")) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          i.value ? (e.openBlock(), e.createElementBlock("p", Cv, [
            E[3] || (E[3] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(i.value),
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
}), Mv = /* @__PURE__ */ ce(Iv, [["__scopeId", "data-v-a1802897"]]), Av = {
  class: "mm-pd",
  "data-test": "mm-project-detail"
}, jv = {
  key: 0,
  class: "mm-pd__loading"
}, zv = {
  key: 1,
  class: "ss-note danger"
}, Lv = { class: "mm-pd__head" }, Fv = { class: "mm-pd__titlerow" }, Pv = ["aria-label"], Uv = ["aria-current"], Ov = ["aria-label", "aria-expanded"], Rv = {
  key: 0,
  class: "mm-more__menu",
  role: "menu"
}, qv = ["disabled"], Kv = ["disabled"], Hv = { class: "mm-pd__meta" }, Wv = {
  key: 0,
  class: "mm-pd__desc"
}, Gv = {
  key: 1,
  class: "mm-pd__fail",
  "data-test": "mm-close-fail"
}, Yv = ["aria-label"], Jv = { class: "ss-muted" }, Qv = { class: "mm-block-list" }, Zv = { class: "t" }, Xv = ["onClick"], xv = {
  class: "mm-pd__stats",
  "data-test": "mm-project-stats"
}, ek = { class: "brand" }, tk = {
  class: "mm-pd__tabs",
  role: "tablist"
}, lk = ["aria-selected", "data-test", "onClick"], nk = { key: 0 }, ak = {
  key: 2,
  class: "mm-pd__ov"
}, ok = { class: "mm-pd__ovl" }, sk = {
  key: 0,
  class: "mm-pd__blockers",
  "data-test": "mm-close-blockers"
}, rk = { class: "mm-block-list" }, ik = ["title"], ck = { key: 0 }, dk = ["data-test", "onClick"], mk = {
  key: 1,
  class: "ss-note ok"
}, uk = { class: "mm-pd__depts" }, pk = {
  key: 0,
  class: "ss-muted"
}, vk = { key: 1 }, kk = { class: "n" }, yk = { class: "mm-bar wide" }, gk = { class: "v" }, fk = { class: "mm-pd__ovr" }, Ek = { class: "mm-pd__decisions" }, Nk = {
  key: 0,
  class: "ss-muted"
}, Vk = {
  key: 1,
  class: "mm-tl"
}, $k = ["onClick"], bk = { class: "mm-pd__members" }, hk = { class: "mm-avs" }, _k = ["title", "aria-label"], Bk = { class: "mm-pd__list" }, Sk = { class: "mm-pd__listbar" }, Dk = { class: "ss-muted" }, wk = {
  key: 0,
  class: "ss-empty"
}, Ck = ["data-test", "onClick"], Tk = { class: "t" }, Ik = {
  key: 0,
  class: "mm-tag warn"
}, Mk = { class: "mm-pd__list" }, Ak = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectDetail",
  props: {
    projectId: {},
    refreshSeq: { default: 0 },
    focus: { default: null }
  },
  emits: ["changed", "role"],
  setup(n, { emit: v }) {
    const l = n, m = v, f = Te.useDialog(), s = ue.useNotificationStore(), a = e.ref(null), c = e.ref(!1), i = e.ref(!1), k = e.ref(""), N = e.ref("overview"), u = e.ref(""), r = e.ref(null), E = e.ref(!1), D = e.ref(!1), o = e.ref(!1), g = e.ref(null), B = e.computed(() => a.value?.project ?? null), L = e.computed(() => B.value ? Pl(B.value.status) : 0), A = e.computed(() => Tt(a.value?.closeBlockers)), C = e.computed(() => !!B.value && B.value.ownerId === ie.value?.me.person?.id), T = e.computed(() => [
      { key: "overview", title: t.t("概览"), count: void 0 },
      { key: "meetings", title: t.t("会议"), count: a.value?.meetings.length ?? 0 },
      { key: "tasks", title: t.t("任务"), count: a.value?.tasks.length ?? 0 },
      { key: "reports", title: t.t("进度报告"), count: B.value?.weeklyReports?.length ?? 0 },
      { key: "summary", title: t.t("总结报告"), count: void 0 }
    ]);
    function F(h) {
      return h === "failed" ? "bad" : h === "dispatched" || h === "ended" ? "ok" : h === "processing" ? "brand" : "warn";
    }
    let X = 0, M = !1;
    async function z() {
      const h = l.projectId;
      if (!h) return;
      const p = ++X;
      c.value = !0;
      try {
        const d = await J("project.get", { id: h });
        if (M || p !== X || h !== l.projectId) return;
        a.value = d, m("role", Fl(d.project, ie.value?.me.person?.id)), k.value = "";
      } catch (d) {
        !M && p === X && (k.value = le.errorMessage(d));
      } finally {
        !M && p === X && (c.value = !1);
      }
    }
    e.watch(() => l.projectId, () => {
      a.value = null, r.value = null, E.value = !1, D.value = !1, o.value = !1, u.value = "", N.value = "overview", z();
    }, { immediate: !0 }), e.watch(() => l.refreshSeq, () => {
      z();
    }), e.watch(() => l.focus?.seq, () => {
      l.focus && (N.value = l.focus.tab, u.value = l.focus.reportId || "");
    }, { immediate: !0 });
    async function y() {
      if (!B.value || i.value) return;
      const h = B.value.id;
      if (!(!await f.confirm({
        title: t.t("发起结项"),
        message: t.t("先检查：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。通过后项目进入「结项中」，不能再新建会议和任务，也不能撤回；AI 随后生成总结报告交你审核。"),
        confirmLabel: t.t("检查并结项")
      }) || M || l.projectId !== h)) {
        i.value = !0, k.value = "";
        try {
          const d = await J("project.close", { id: h });
          if (M) return;
          if (l.projectId !== h) {
            m("changed");
            return;
          }
          d?.ok ? (r.value = null, s.success(t.t("结项检查通过，项目进入结项中，AI 正在生成总结报告")), N.value = "summary") : r.value = Tt(d?.items), await z(), m("changed");
        } catch (d) {
          !M && l.projectId === h && (k.value = le.errorMessage(d));
        } finally {
          M || (i.value = !1);
        }
      }
    }
    async function _() {
      await z(), m("changed");
    }
    async function b() {
      D.value = !1, s.success(t.t("成员已更新")), await z(), m("changed");
    }
    function q(h) {
      o.value = !1, m("changed"), h && fe({ kind: "meeting", id: h });
    }
    function O(h) {
      E.value && g.value && !g.value.contains(h.target) && (E.value = !1);
    }
    return e.onMounted(() => document.addEventListener("click", O)), e.onBeforeUnmount(() => {
      M = !0, document.removeEventListener("click", O);
    }), (h, p) => (e.openBlock(), e.createElementBlock("section", Av, [
      c.value && !a.value ? (e.openBlock(), e.createElementBlock("p", jv, [
        p[8] || (p[8] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(h.$t("加载中…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      k.value ? (e.openBlock(), e.createElementBlock("p", zv, [
        p[9] || (p[9] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(k.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      a.value && B.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 顶部：名称 + 状态 + 进度条（sticky，滚动时始终可见） "),
          e.createElementVNode("header", Lv, [
            e.createElementVNode("div", Fv, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(B.value.name),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", e.unref(Ul)(B.value.status)]),
                  "data-test": "mm-project-status"
                },
                e.toDisplayString(e.unref(lt)[B.value.status]),
                3
                /* TEXT, CLASS */
              ),
              p[14] || (p[14] = e.createElementVNode(
                "span",
                { class: "grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ol", {
                class: "mm-steps",
                "aria-label": h.$t("项目状态")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(qt), (d, U) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: d },
                    [
                      U > 0 ? (e.openBlock(), e.createElementBlock(
                        "li",
                        {
                          key: 0,
                          class: e.normalizeClass(["mm-steps__line", { done: U <= L.value }]),
                          "aria-hidden": "true"
                        },
                        null,
                        2
                        /* CLASS */
                      )) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("li", {
                        class: e.normalizeClass(["mm-steps__step", { done: U < L.value, on: U === L.value }]),
                        "aria-current": U === L.value ? "step" : void 0
                      }, [
                        p[10] || (p[10] = e.createElementVNode(
                          "i",
                          { "aria-hidden": "true" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(e.unref(lt)[d]),
                          1
                          /* TEXT */
                        )
                      ], 10, Uv)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 8, Pv),
              e.createElementVNode(
                "div",
                {
                  ref_key: "moreEl",
                  ref: g,
                  class: "mm-more"
                },
                [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "mm-more__btn",
                    "aria-label": h.$t("更多"),
                    "aria-expanded": E.value,
                    "data-test": "mm-project-more",
                    onClick: p[0] || (p[0] = e.withModifiers((d) => E.value = !E.value, ["stop"]))
                  }, [...p[11] || (p[11] = [
                    e.createElementVNode(
                      "i",
                      { class: "ri-more-fill" },
                      null,
                      -1
                      /* CACHED */
                    )
                  ])], 8, Ov),
                  E.value ? (e.openBlock(), e.createElementBlock("div", Rv, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      disabled: !a.value.can.editMembers,
                      "data-test": "mm-project-edit-members",
                      onClick: p[1] || (p[1] = (d) => {
                        E.value = !1, D.value = !0;
                      })
                    }, [
                      p[12] || (p[12] = e.createElementVNode(
                        "i",
                        { class: "ri-team-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(h.$t("编辑成员")),
                        1
                        /* TEXT */
                      )
                    ], 8, qv),
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      onClick: p[2] || (p[2] = (d) => {
                        E.value = !1, z();
                      })
                    }, [
                      p[13] || (p[13] = e.createElementVNode(
                        "i",
                        { class: "ri-refresh-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(h.$t("刷新")),
                        1
                        /* TEXT */
                      )
                    ])
                  ])) : e.createCommentVNode("v-if", !0)
                ],
                512
                /* NEED_PATCH */
              ),
              a.value.can.close && B.value.status === "active" ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn primary",
                disabled: i.value,
                "data-test": "mm-project-close",
                onClick: y
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(i.value ? "ri-loader-4-line spin" : "ri-flag-2-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(h.$t("发起结项")),
                  1
                  /* TEXT */
                )
              ], 8, Kv)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode(
              "p",
              Hv,
              e.toDisplayString(h.$t("负责人 {owner} · {n} 位成员 · {date} 创建", { owner: a.value.ownerName, n: a.value.members.length, date: e.unref(vt)(B.value.createdAt) })),
              1
              /* TEXT */
            )
          ]),
          B.value.desc ? (e.openBlock(), e.createElementBlock(
            "p",
            Wv,
            e.toDisplayString(B.value.desc),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 结项检查不通过：列出未完成事项 "),
          r.value ? (e.openBlock(), e.createElementBlock("section", Gv, [
            e.createElementVNode("header", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(h.$t("结项检查未通过，还有 {n} 项未完成", { n: r.value.length })),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-x",
                "aria-label": h.$t("关闭"),
                onClick: p[3] || (p[3] = (d) => r.value = null)
              }, [...p[15] || (p[15] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-close-line" },
                  null,
                  -1
                  /* CACHED */
                )
              ])], 8, Yv)
            ]),
            e.createElementVNode(
              "p",
              Jv,
              e.toDisplayString(h.$t("结项要求：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("ul", Qv, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(r.value, (d) => (e.openBlock(), e.createElementBlock("li", {
                  key: `${d.kind}-${d.id}`
                }, [
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["mm-tag", e.unref(Me)(d, a.value.tasks, { canArbitrate: !!a.value.can.close }).tone])
                    },
                    e.toDisplayString(e.unref(Me)(d, a.value.tasks, { canArbitrate: !!a.value.can.close }).chip),
                    3
                    /* TEXT, CLASS */
                  ),
                  e.createElementVNode("span", Zv, [
                    e.createTextVNode(
                      e.toDisplayString(d.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "small",
                      null,
                      " · " + e.toDisplayString(d.reason),
                      1
                      /* TEXT */
                    )
                  ]),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    onClick: (U) => e.unref(fe)(e.unref(Me)(d, a.value.tasks, { canArbitrate: !!a.value.can.close }).link)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(e.unref(Me)(d, a.value.tasks, { canArbitrate: !!a.value.can.close }).action) + " ",
                      1
                      /* TEXT */
                    ),
                    p[16] || (p[16] = e.createElementVNode(
                      "i",
                      { class: "ri-arrow-right-s-line" },
                      null,
                      -1
                      /* CACHED */
                    ))
                  ], 8, Xv)
                ]))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 5 个统计 "),
          e.createElementVNode("ul", xv, [
            e.createElementVNode("li", null, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(h.$t("{n} 场", { n: a.value.stats.meetings })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(h.$t("会议")),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("li", null, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(a.value.stats.done) + " / " + e.toDisplayString(a.value.stats.total),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(h.$t("任务完成")),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode(
              "li",
              {
                class: e.normalizeClass({ bad: a.value.stats.overdue > 0 })
              },
              [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(a.value.stats.overdue),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(h.$t("逾期任务")),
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
                class: e.normalizeClass({ warn: a.value.stats.objections > 0 })
              },
              [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(a.value.stats.objections),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(h.$t("处理中异议")),
                  1
                  /* TEXT */
                )
              ],
              2
              /* CLASS */
            ),
            e.createElementVNode("li", ek, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(e.unref(Be)(a.value.stats.weekRate)) + "%",
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(h.$t("本周完成率")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("nav", tk, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(T.value, (d) => (e.openBlock(), e.createElementBlock("button", {
                key: d.key,
                type: "button",
                role: "tab",
                "aria-selected": N.value === d.key,
                class: e.normalizeClass({ on: N.value === d.key }),
                "data-test": `mm-pd-tab-${d.key}`,
                onClick: (U) => N.value = d.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(d.title),
                  1
                  /* TEXT */
                ),
                d.count !== void 0 ? (e.openBlock(), e.createElementBlock(
                  "em",
                  nk,
                  e.toDisplayString(d.count),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, lk))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          e.createCommentVNode(" 概览 "),
          N.value === "overview" ? (e.openBlock(), e.createElementBlock("div", ak, [
            e.createElementVNode("div", ok, [
              B.value.status === "active" && A.value.length ? (e.openBlock(), e.createElementBlock("section", sk, [
                e.createElementVNode(
                  "h4",
                  null,
                  e.toDisplayString(h.$t("结项前需处理 · {n} 项", { n: A.value.length })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("ul", rk, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(A.value, (d) => (e.openBlock(), e.createElementBlock("li", {
                      key: `${d.kind}-${d.id}`
                    }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: e.normalizeClass(["mm-tag", e.unref(Me)(d, a.value.tasks, { canArbitrate: !!a.value.can.close }).tone])
                        },
                        e.toDisplayString(e.unref(Me)(d, a.value.tasks, { canArbitrate: !!a.value.can.close }).chip),
                        3
                        /* TEXT, CLASS */
                      ),
                      e.createElementVNode("span", {
                        class: "t",
                        title: d.reason ? `${d.title} · ${d.reason}` : d.title
                      }, [
                        e.createTextVNode(
                          e.toDisplayString(d.title),
                          1
                          /* TEXT */
                        ),
                        d.reason ? (e.openBlock(), e.createElementBlock(
                          "small",
                          ck,
                          " · " + e.toDisplayString(d.reason),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ], 8, ik),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-link",
                        "data-test": `mm-blocker-${d.id}`,
                        onClick: (U) => e.unref(fe)(e.unref(Me)(d, a.value.tasks, { canArbitrate: !!a.value.can.close }).link)
                      }, [
                        e.createTextVNode(
                          e.toDisplayString(e.unref(Me)(d, a.value.tasks, { canArbitrate: !!a.value.can.close }).action) + " ",
                          1
                          /* TEXT */
                        ),
                        p[17] || (p[17] = e.createElementVNode(
                          "i",
                          { class: "ri-arrow-right-s-line" },
                          null,
                          -1
                          /* CACHED */
                        ))
                      ], 8, dk)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])) : B.value.status === "active" ? (e.openBlock(), e.createElementBlock("p", mk, [
                p[18] || (p[18] = e.createElementVNode(
                  "i",
                  { class: "ri-checkbox-circle-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(h.$t("会议、任务都已收尾，没有处理中的异议，可以发起结项。")),
                  1
                  /* TEXT */
                )
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("section", uk, [
                e.createElementVNode(
                  "h4",
                  null,
                  e.toDisplayString(h.$t("各部门任务进度")),
                  1
                  /* TEXT */
                ),
                a.value.deptProgress.length ? (e.openBlock(), e.createElementBlock("ul", vk, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(a.value.deptProgress, (d) => (e.openBlock(), e.createElementBlock("li", {
                      key: d.deptId
                    }, [
                      e.createElementVNode(
                        "span",
                        kk,
                        e.toDisplayString(d.name),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("i", yk, [
                        e.createElementVNode(
                          "b",
                          {
                            style: e.normalizeStyle({ width: `${e.unref($t)(d.done, d.total)}%` })
                          },
                          null,
                          4
                          /* STYLE */
                        )
                      ]),
                      e.createElementVNode(
                        "span",
                        gk,
                        e.toDisplayString(d.done) + "/" + e.toDisplayString(d.total),
                        1
                        /* TEXT */
                      )
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])) : (e.openBlock(), e.createElementBlock(
                  "p",
                  pk,
                  e.toDisplayString(h.$t("还没有任务")),
                  1
                  /* TEXT */
                ))
              ])
            ]),
            e.createElementVNode("div", fk, [
              e.createElementVNode("section", Ek, [
                e.createElementVNode("h4", null, [
                  e.createTextVNode(
                    e.toDisplayString(h.$t("关键决策")) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(h.$t("来自会议纪要")),
                    1
                    /* TEXT */
                  )
                ]),
                a.value.decisions.length ? (e.openBlock(), e.createElementBlock("ol", Vk, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(a.value.decisions, (d, U) => (e.openBlock(), e.createElementBlock("li", { key: U }, [
                      p[20] || (p[20] = e.createElementVNode(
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
                          e.toDisplayString(d.text),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode("time", null, [
                          e.createTextVNode(
                            e.toDisplayString(e.unref(yt)(d.at)),
                            1
                            /* TEXT */
                          ),
                          d.meetingTitle ? (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            { key: 0 },
                            [
                              p[19] || (p[19] = e.createTextVNode(
                                " · ",
                                -1
                                /* CACHED */
                              )),
                              d.meetingId ? (e.openBlock(), e.createElementBlock("button", {
                                key: 0,
                                type: "button",
                                class: "mm-linkish",
                                onClick: (x) => e.unref(fe)({ kind: "meeting", id: d.meetingId })
                              }, e.toDisplayString(d.meetingTitle), 9, $k)) : (e.openBlock(), e.createElementBlock(
                                e.Fragment,
                                { key: 1 },
                                [
                                  e.createTextVNode(
                                    e.toDisplayString(d.meetingTitle),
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
                  Nk,
                  e.toDisplayString(h.$t("还没有定稿的决议")),
                  1
                  /* TEXT */
                ))
              ]),
              e.createElementVNode("section", bk, [
                e.createElementVNode("h4", null, [
                  e.createTextVNode(
                    e.toDisplayString(h.$t("成员")) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(a.value.members.length),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("div", hk, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(a.value.members, (d) => (e.openBlock(), e.createElementBlock("i", {
                      key: d.id,
                      style: e.normalizeStyle({ background: e.unref(de)(d.name).color }),
                      title: d.name,
                      "aria-label": d.name
                    }, e.toDisplayString(e.unref(de)(d.name).text), 13, _k))),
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
              e.createElementVNode("div", Bk, [
                e.createElementVNode("div", Sk, [
                  e.createElementVNode(
                    "p",
                    Dk,
                    e.toDisplayString(B.value.status === "active" ? h.$t("项目进行中才能新建会议。") : h.$t("项目已结项，不能再新建会议。")),
                    1
                    /* TEXT */
                  ),
                  p[22] || (p[22] = e.createElementVNode(
                    "span",
                    { class: "grow" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  a.value.can.createMeeting ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn primary sm",
                    "data-test": "mm-project-new-meeting",
                    onClick: p[4] || (p[4] = (d) => o.value = !0)
                  }, [
                    p[21] || (p[21] = e.createElementVNode(
                      "i",
                      { class: "ri-add-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(h.$t("新建会议")),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0)
                ]),
                a.value.meetings.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                  "p",
                  wk,
                  e.toDisplayString(h.$t("这个项目还没有会议")),
                  1
                  /* TEXT */
                )),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(a.value.meetings, (d) => (e.openBlock(), e.createElementBlock("button", {
                    key: d.id,
                    type: "button",
                    class: "mm-mrow",
                    "data-test": `mm-pd-meeting-${d.id}`,
                    onClick: (U) => e.unref(fe)({ kind: "meeting", id: d.id })
                  }, [
                    e.createElementVNode("span", Tk, [
                      e.createElementVNode(
                        "strong",
                        null,
                        e.toDisplayString(d.title),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("small", null, [
                        e.createTextVNode(
                          e.toDisplayString(e.unref(Se)(d.time)),
                          1
                          /* TEXT */
                        ),
                        d.confirmText ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(d.confirmText),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])
                    ]),
                    d.needsMe ? (e.openBlock(), e.createElementBlock(
                      "span",
                      Ik,
                      e.toDisplayString(h.$t("待你处理")),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", F(d.status)])
                      },
                      e.toDisplayString(e.unref(rt)[d.status] || d.status),
                      3
                      /* TEXT, CLASS */
                    ),
                    p[23] || (p[23] = e.createElementVNode(
                      "i",
                      {
                        class: "ri-arrow-right-s-line",
                        "aria-hidden": "true"
                      },
                      null,
                      -1
                      /* CACHED */
                    ))
                  ], 8, Ck))),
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
              e.createElementVNode("div", Mk, [
                e.createVNode(Gt, {
                  tasks: a.value.tasks,
                  "group-by": "status",
                  "empty-text": h.$t("这个项目还没有任务"),
                  onSelect: p[5] || (p[5] = (d) => e.unref(fe)({ kind: "task", id: d.id }))
                }, null, 8, ["tasks", "empty-text"])
              ])
            ],
            2112
            /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
          )) : N.value === "reports" ? (e.openBlock(), e.createBlock(Gp, {
            key: 5,
            project: B.value,
            "focus-report-id": u.value,
            "can-generate": a.value.can.generateReport ?? B.value.status !== "archived",
            onChanged: _
          }, null, 8, ["project", "focus-report-id", "can-generate"])) : (e.openBlock(), e.createBlock(pv, {
            key: 6,
            project: B.value,
            can: a.value.can,
            members: a.value.members,
            generating: !!a.value.summaryGenerating,
            "is-owner": C.value,
            onChanged: _
          }, null, 8, ["project", "can", "members", "generating", "is-owner"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      a.value && B.value ? (e.openBlock(), e.createBlock(Mv, {
        key: 3,
        open: D.value,
        "project-id": B.value.id,
        "owner-id": B.value.ownerId,
        "member-ids": B.value.memberIds,
        members: a.value.members,
        onClose: p[6] || (p[6] = (d) => D.value = !1),
        onSaved: b
      }, null, 8, ["open", "project-id", "owner-id", "member-ids", "members"])) : e.createCommentVNode("v-if", !0),
      a.value && B.value && o.value ? (e.openBlock(), e.createBlock(Wt, {
        key: 4,
        "project-id": B.value.id,
        onClose: p[7] || (p[7] = (d) => o.value = !1),
        onCreated: q
      }, null, 8, ["project-id"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), jk = /* @__PURE__ */ ce(Ak, [["__scopeId", "data-v-1cad72dc"]]), zk = {
  class: "mm-pcd",
  "data-test": "mm-project-create"
}, Lk = { class: "ss-field" }, Fk = ["placeholder"], Pk = { class: "ss-field" }, Uk = ["placeholder"], Ok = { class: "mm-pcd__cols" }, Rk = { class: "mm-pcd__f" }, qk = { class: "mm-pcd__f" }, Kk = { class: "ss-muted" }, Hk = {
  key: 0,
  class: "ss-note danger"
}, Wk = ["disabled"], Gk = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectCreateDialog",
  props: {
    open: { type: Boolean }
  },
  emits: ["close", "created"],
  setup(n, { emit: v }) {
    const l = n, m = v, f = e.ref([]), s = e.ref([]), a = e.ref(!1), c = e.ref(""), i = e.reactive({ name: "", desc: "", ownerId: "", memberIds: [] }), k = e.computed(() => [.../* @__PURE__ */ new Set([...i.ownerId ? [i.ownerId] : [], ...i.memberIds])]);
    e.watch(() => l.open, async (u) => {
      if (!u) return;
      const r = ie.value?.me.person?.id || "";
      Object.assign(i, { name: "", desc: "", ownerId: r, memberIds: r ? [r] : [] }), c.value = "";
      try {
        const E = await J("people.list");
        f.value = E?.people ?? [], s.value = E?.depts ?? [];
      } catch (E) {
        c.value = le.errorMessage(E);
      }
    }, { immediate: !0 }), e.watch(() => i.ownerId, (u) => {
      u && !i.memberIds.includes(u) && (i.memberIds = [u, ...i.memberIds]);
    });
    async function N() {
      a.value = !0, c.value = "";
      try {
        const u = await J("project.create", { name: i.name.trim(), desc: i.desc.trim(), ownerId: i.ownerId, memberIds: k.value });
        m("created", u);
      } catch (u) {
        c.value = le.errorMessage(u);
      } finally {
        a.value = !1;
      }
    }
    return (u, r) => (e.openBlock(), e.createBlock(st, {
      open: n.open,
      title: u.$t("新建项目"),
      icon: "ri-folder-add-line",
      size: "lg",
      onClose: r[5] || (r[5] = (E) => m("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: r[4] || (r[4] = (E) => m("close"))
          },
          e.toDisplayString(u.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: a.value || !i.name.trim() || !i.ownerId,
          "data-test": "mm-pc-submit",
          onClick: N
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
            e.toDisplayString(u.$t("创建项目")),
            1
            /* TEXT */
          )
        ], 8, Wk)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", zk, [
          e.createElementVNode("label", Lk, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(u.$t("项目名称")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": r[0] || (r[0] = (E) => i.name = E),
              type: "text",
              maxlength: "60",
              placeholder: u.$t("如：A2 量产导入项目"),
              "data-test": "mm-pc-name"
            }, null, 8, Fk), [
              [e.vModelText, i.name]
            ])
          ]),
          e.createElementVNode("label", Pk, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(u.$t("项目说明")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("textarea", {
              "onUpdate:modelValue": r[1] || (r[1] = (E) => i.desc = E),
              rows: "3",
              placeholder: u.$t("项目目标、范围、关键节点"),
              "data-test": "mm-pc-desc"
            }, null, 8, Uk), [
              [e.vModelText, i.desc]
            ])
          ]),
          e.createElementVNode("div", Ok, [
            e.createElementVNode("div", Rk, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(u.$t("项目负责人")),
                1
                /* TEXT */
              ),
              e.createVNode(ze, {
                modelValue: i.ownerId,
                "onUpdate:modelValue": r[2] || (r[2] = (E) => i.ownerId = E),
                people: f.value,
                depts: s.value,
                multiple: !1,
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("div", qk, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(u.$t("项目成员（{n} 人）", { n: k.value.length })),
                1
                /* TEXT */
              ),
              e.createVNode(ze, {
                modelValue: i.memberIds,
                "onUpdate:modelValue": r[3] || (r[3] = (E) => i.memberIds = E),
                people: f.value,
                depts: s.value,
                locked: i.ownerId ? [i.ownerId] : [],
                "locked-hint": u.$t("负责人"),
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"])
            ])
          ]),
          e.createElementVNode(
            "p",
            Kk,
            e.toDisplayString(u.$t("项目负责人自动成为成员；之后会议的主持人、参会人、任务负责人和接收任务的部门负责人也会自动加入。")),
            1
            /* TEXT */
          ),
          c.value ? (e.openBlock(), e.createElementBlock("p", Hk, [
            r[6] || (r[6] = e.createElementVNode(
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
        ])
      ]),
      _: 1
      /* STABLE */
    }, 8, ["open", "title"]));
  }
}), Yk = /* @__PURE__ */ ce(Gk, [["__scopeId", "data-v-ed67c1d7"]]), Jk = {
  class: "mm-projects",
  "data-test": "mm-projects-tab"
}, Qk = { class: "mm-pagehead" }, Zk = {
  key: 0,
  class: "ss-note danger"
}, Xk = { class: "mm-projects__grid" }, xk = { class: "mm-plist" }, ey = { class: "mm-search" }, ty = ["placeholder", "aria-label"], ly = ["aria-label"], ny = ["aria-selected", "data-test", "onClick"], ay = {
  key: 0,
  class: "mm-plist__empty"
}, oy = {
  key: 1,
  class: "mm-plist__empty"
}, sy = ["data-test", "onClick"], ry = { class: "mm-pcard__top" }, iy = {
  key: 0,
  class: "mm-pcard__over"
}, cy = { class: "mm-pcard__bot" }, dy = { class: "mm-bar" }, my = { class: "owner" }, uy = { class: "mm-plist__foot" }, py = { class: "mm-projects__detail" }, vy = {
  key: 1,
  class: "mm-projects__none"
}, ky = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectsTab",
  emits: ["role"],
  setup(n, { expose: v, emit: l }) {
    const m = ["active", "closing", "archived"], f = {
      active: t.t("没有进行中的项目"),
      closing: t.t("没有结项中的项目"),
      archived: t.t("没有已归档的项目")
    }, s = ue.useNotificationStore(), a = e.ref([]), c = e.ref("active"), i = e.ref(""), k = e.ref(""), N = e.ref(0), u = e.ref(null), r = e.ref(!1), E = e.ref(!1), D = e.ref(""), o = l;
    function g(d) {
      tt.value = d, o("role", d);
    }
    e.watch(k, (d) => {
      d || g("");
    });
    const B = e.computed(() => Object.fromEntries(m.map((d) => [d, a.value.filter((U) => U.status === d).length]))), L = e.computed(() => {
      const d = i.value.trim().toLowerCase();
      return a.value.filter((U) => U.status === c.value && (!d || `${U.name} ${U.ownerName}`.toLowerCase().includes(d)));
    }), A = (d) => typeof d.rate == "number" && Number.isFinite(d.rate) ? Be(d.rate) : $t(d.done, d.total);
    async function C() {
      E.value = !0;
      try {
        const d = await J("project.list", {});
        a.value = Array.isArray(d) ? d : [], D.value = "", F();
      } catch (d) {
        D.value = le.errorMessage(d);
      } finally {
        E.value = !1;
      }
    }
    let T = !0;
    function F() {
      const d = a.value.find((U) => U.id === k.value);
      if (d) {
        d.status !== c.value && (c.value = d.status);
        return;
      }
      if (!(k.value && u.value)) {
        if (T && !B.value[c.value]) {
          const U = m.find((x) => B.value[x] > 0);
          U && (c.value = U);
        }
        T = !1, k.value = L.value[0]?.id ?? "";
      }
    }
    e.watch(c, () => {
      L.value.some((d) => d.id === k.value) || (k.value = L.value[0]?.id ?? "");
    });
    function X(d) {
      k.value = d, u.value = null;
    }
    async function M(d) {
      if (a.value.some((U) => U.id === d)) return d;
      for (const U of a.value)
        try {
          const x = await J("project.get", { id: U.id });
          if (x?.project?.weeklyReports?.some((R) => R.id === d) || x?.project?.summary?.id === d) return U.id;
        } catch {
        }
      return "";
    }
    async function z() {
      const d = he.value;
      if (d.tab !== "projects") return;
      const U = Ol(d.link);
      if (!U) return;
      let x = U.projectId || "", R = U.reportId;
      if (d.link?.kind === "report" && !d.link.anchor && (x = await M(d.link.id), x === d.link.id && (R = void 0)), !x) {
        s.warn(t.t("没找到要打开的项目或报告"));
        return;
      }
      const Y = a.value.find((ae) => ae.id === x);
      Y && (c.value = Y.status), i.value = "", k.value = x, u.value = { tab: U.tab, reportId: R, seq: d.seq };
    }
    e.watch(() => he.value.seq, () => {
      z();
    });
    async function y(d) {
      r.value = !1, s.success(t.t("项目已创建")), c.value = "active", i.value = "", await C(), d?.id && X(d.id);
    }
    let _ = null, b = null, q = 0;
    function O() {
      _ && clearTimeout(_), _ = setTimeout(() => {
        _ = null, q = Date.now(), C(), N.value += 1;
      }, 250);
    }
    function h() {
      _ || Date.now() - q < 800 || O();
    }
    v({ refresh: h });
    let p = !1;
    return e.onMounted(async () => {
      q = Date.now(), await C(), !p && (await z(), !p && (b = Ce((d) => {
        d.type !== "changed" || !["all", "project", "task", "meeting", "org"].includes(d.scope) || O();
      })));
    }), e.onBeforeUnmount(() => {
      p = !0, b?.(), b = null, _ && clearTimeout(_), tt.value = "";
    }), (d, U) => (e.openBlock(), e.createElementBlock("div", Jk, [
      e.createElementVNode("header", Qk, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(d.$t("项目")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(d.$t("汇总查看项目下的会议、任务和报告")),
          1
          /* TEXT */
        ),
        U[5] || (U[5] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.unref(ie)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: "ss-btn",
          "data-test": "mm-project-new",
          onClick: U[0] || (U[0] = (x) => r.value = !0)
        }, [
          U[4] || (U[4] = e.createElementVNode(
            "i",
            { class: "ri-add-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(d.$t("新建项目")),
            1
            /* TEXT */
          )
        ])) : e.createCommentVNode("v-if", !0)
      ]),
      D.value ? (e.openBlock(), e.createElementBlock("p", Zk, [
        U[6] || (U[6] = e.createElementVNode(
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
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", Xk, [
        e.createElementVNode("aside", xk, [
          e.createElementVNode("label", ey, [
            U[7] || (U[7] = e.createElementVNode(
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
              "onUpdate:modelValue": U[1] || (U[1] = (x) => i.value = x),
              type: "search",
              placeholder: d.$t("搜索项目"),
              "aria-label": d.$t("搜索项目"),
              "data-test": "mm-projects-search"
            }, null, 8, ty), [
              [e.vModelText, i.value]
            ])
          ]),
          e.createElementVNode("div", {
            class: "mm-plist__filters",
            role: "tablist",
            "aria-label": d.$t("项目状态")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(m, (x) => e.createElementVNode("button", {
                key: x,
                type: "button",
                role: "tab",
                "aria-selected": c.value === x,
                class: e.normalizeClass({ on: c.value === x }),
                "data-test": `mm-projects-filter-${x}`,
                onClick: (R) => c.value = x
              }, [
                e.createTextVNode(
                  e.toDisplayString(e.unref(lt)[x]) + " ",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(B.value[x]),
                  1
                  /* TEXT */
                )
              ], 10, ny)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, ly),
          E.value && !a.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            ay,
            e.toDisplayString(d.$t("加载中…")),
            1
            /* TEXT */
          )) : L.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            oy,
            e.toDisplayString(i.value ? d.$t("没有匹配的项目") : f[c.value]),
            1
            /* TEXT */
          )),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(L.value, (x) => (e.openBlock(), e.createElementBlock("button", {
              key: x.id,
              type: "button",
              class: e.normalizeClass(["mm-pcard", { on: x.id === k.value }]),
              "data-test": `mm-project-card-${x.id}`,
              onClick: (R) => X(x.id)
            }, [
              e.createElementVNode("span", ry, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(x.name),
                  1
                  /* TEXT */
                ),
                x.overdue > 0 ? (e.openBlock(), e.createElementBlock(
                  "span",
                  iy,
                  e.toDisplayString(d.$t("逾期 {n}", { n: x.overdue })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("span", cy, [
                e.createElementVNode("i", dy, [
                  e.createElementVNode(
                    "b",
                    {
                      style: e.normalizeStyle({ width: `${A(x)}%` })
                    },
                    null,
                    4
                    /* STYLE */
                  )
                ]),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(A(x)) + "%",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  my,
                  e.toDisplayString(x.ownerName),
                  1
                  /* TEXT */
                )
              ])
            ], 10, sy))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode(
            "p",
            uy,
            e.toDisplayString(d.$t("只显示你参与的项目")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", py, [
          k.value ? (e.openBlock(), e.createBlock(jk, {
            key: 0,
            "project-id": k.value,
            "refresh-seq": N.value,
            focus: u.value,
            onChanged: C,
            onRole: g
          }, null, 8, ["project-id", "refresh-seq", "focus"])) : (e.openBlock(), e.createElementBlock("div", vy, [
            U[9] || (U[9] = e.createElementVNode(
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
              e.toDisplayString(a.value.length ? d.$t("选择左侧的一个项目查看详情") : d.$t("还没有你参与的项目")),
              1
              /* TEXT */
            ),
            !a.value.length && e.unref(ie)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              onClick: U[2] || (U[2] = (x) => r.value = !0)
            }, [
              U[8] || (U[8] = e.createElementVNode(
                "i",
                { class: "ri-add-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(d.$t("新建项目")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]))
        ])
      ]),
      e.createVNode(Yk, {
        open: r.value,
        onClose: U[3] || (U[3] = (x) => r.value = !1),
        onCreated: y
      }, null, 8, ["open"])
    ]));
  }
}), yy = /* @__PURE__ */ ce(ky, [["__scopeId", "data-v-0f0a7b72"]]), gy = {
  class: "mm-rec",
  "data-test": "mm-rec"
}, fy = { class: "mm-rec__tip" }, Ey = {
  class: "mm-rec__script",
  "data-test": "mm-rec-script"
}, Ny = { class: "mm-rec__bar" }, Vy = ["disabled"], $y = {
  key: 0,
  class: "mm-rec__dot"
}, by = { class: "mm-rec__meter" }, hy = {
  key: 0,
  class: "ss-note warn"
}, _y = ["src"], By = {
  key: 2,
  class: "ss-note danger",
  "data-test": "mm-rec-error"
}, Mt = 10, Sy = 15, Dy = /* @__PURE__ */ e.defineComponent({
  __name: "VoiceRecorder",
  props: {
    script: {},
    disabled: { type: Boolean }
  },
  emits: ["recorded", "reset"],
  setup(n, { emit: v }) {
    const l = v, m = e.ref("idle"), f = e.ref(0), s = e.ref(0), a = e.ref(""), c = e.ref("");
    let i = null, k = null, N = [], u = null, r = 0, E = null, D = 0;
    function o() {
      u && (clearInterval(u), u = null), r && (cancelAnimationFrame(r), r = 0);
      try {
        i?.getTracks().forEach((C) => C.stop());
      } catch {
      }
      i = null;
      try {
        E?.close();
      } catch {
      }
      E = null, s.value = 0;
    }
    function g() {
      for (const C of ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"])
        try {
          if (typeof MediaRecorder < "u" && MediaRecorder.isTypeSupported(C)) return C;
        } catch {
        }
      return "";
    }
    async function B() {
      a.value = "", c.value && (URL.revokeObjectURL(c.value), c.value = ""), l("reset");
      try {
        i = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !0, noiseSuppression: !1, autoGainControl: !0 } });
      } catch (T) {
        a.value = T?.name === "NotAllowedError" ? t.t("没有麦克风权限：请在系统设置 → 隐私与安全性 → 麦克风里允许本应用，或改用「导入录音文件」") : t.t("打不开麦克风：{p0}", { p0: T?.message || "-" }), o();
        return;
      }
      const C = g();
      try {
        k = C ? new MediaRecorder(i, { mimeType: C }) : new MediaRecorder(i);
      } catch (T) {
        a.value = t.t("这台电脑不支持录音：{p0}", { p0: T?.message || "-" }), o();
        return;
      }
      N = [], k.ondataavailable = (T) => {
        T.data && T.data.size && N.push(T.data);
      }, k.onstop = () => void A(k?.mimeType || C);
      try {
        E = new AudioContext();
        const T = E.createAnalyser();
        T.fftSize = 1024, E.createMediaStreamSource(i).connect(T);
        const F = new Uint8Array(T.fftSize), X = () => {
          T.getByteTimeDomainData(F);
          let M = 0;
          for (const z of F) M = Math.max(M, Math.abs(z - 128));
          s.value = Math.min(100, Math.round(M / 128 * 140)), r = requestAnimationFrame(X);
        };
        X();
      } catch {
      }
      D = Date.now(), f.value = 0, m.value = "recording", k.start(250), u = setInterval(() => {
        f.value = Math.floor((Date.now() - D) / 1e3), f.value >= Sy && L();
      }, 200);
    }
    function L() {
      k && k.state !== "inactive" && k.stop(), u && (clearInterval(u), u = null);
    }
    async function A(C) {
      const T = Math.round((Date.now() - D) / 100) / 10;
      o(), m.value = "done", f.value = Math.round(T);
      const F = new Blob(N, { type: C || "audio/webm" });
      if (!F.size) {
        a.value = t.t("没有录到声音，请重录");
        return;
      }
      c.value = URL.createObjectURL(F);
      const X = new Uint8Array(await F.arrayBuffer());
      let M = "";
      for (let y = 0; y < X.length; y += 32768) M += String.fromCharCode(...X.subarray(y, y + 32768));
      const z = /ogg/.test(C) ? "ogg" : /mp4/.test(C) ? "m4a" : "webm";
      l("recorded", { data: btoa(M), ext: z, seconds: T });
    }
    return e.onBeforeUnmount(() => {
      try {
        k && k.state !== "inactive" && k.stop();
      } catch {
      }
      o(), c.value && URL.revokeObjectURL(c.value);
    }), (C, T) => (e.openBlock(), e.createElementBlock("div", gy, [
      e.createElementVNode(
        "p",
        fy,
        e.toDisplayString(C.$t("请在安静的地方，用平时开会说话的音量和语速，朗读下面这段话：")),
        1
        /* TEXT */
      ),
      e.createElementVNode(
        "blockquote",
        Ey,
        e.toDisplayString(n.script),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", Ny, [
        m.value !== "recording" ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: e.normalizeClass(["ss-btn", m.value === "idle" ? "primary" : ""]),
          disabled: n.disabled,
          "data-test": "mm-rec-start",
          onClick: B
        }, [
          T[0] || (T[0] = e.createElementVNode(
            "i",
            { class: "ri-mic-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(m.value === "idle" ? C.$t("开始录音") : C.$t("重录")),
            1
            /* TEXT */
          )
        ], 10, Vy)) : (e.openBlock(), e.createElementBlock("button", {
          key: 1,
          type: "button",
          class: "ss-btn danger",
          "data-test": "mm-rec-stop",
          onClick: L
        }, [
          T[1] || (T[1] = e.createElementVNode(
            "i",
            { class: "ri-stop-circle-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(C.$t("停止录音")),
            1
            /* TEXT */
          )
        ])),
        e.createElementVNode(
          "span",
          {
            class: e.normalizeClass(["mm-rec__time", { live: m.value === "recording", short: f.value > 0 && f.value < Mt && m.value !== "recording" }])
          },
          [
            m.value === "recording" ? (e.openBlock(), e.createElementBlock("i", $y)) : e.createCommentVNode("v-if", !0),
            e.createTextVNode(
              e.toDisplayString(C.$t("{s} 秒", { s: f.value })),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        ),
        e.createElementVNode("i", by, [
          e.createElementVNode(
            "b",
            {
              style: e.normalizeStyle({ width: `${s.value}%` })
            },
            null,
            4
            /* STYLE */
          )
        ])
      ]),
      m.value === "done" && f.value < Mt ? (e.openBlock(), e.createElementBlock("p", hy, [
        T[2] || (T[2] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(C.$t("录音不足 10 秒，建议重录")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("audio", {
        key: 1,
        src: c.value,
        controls: "",
        class: "mm-rec__audio",
        "data-test": "mm-rec-preview"
      }, null, 8, _y)) : e.createCommentVNode("v-if", !0),
      a.value ? (e.openBlock(), e.createElementBlock("p", By, [
        T[3] || (T[3] = e.createElementVNode(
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
    ]));
  }
}), Qt = /* @__PURE__ */ ce(Dy, [["__scopeId", "data-v-f9d93abd"]]), wy = {
  class: "mm-sv",
  "data-test": "mm-voiceprint"
}, Cy = { class: "mm-sp__head" }, Ty = { class: "ss-actions" }, Iy = ["disabled"], My = ["disabled", "title"], Ay = {
  key: 0,
  class: "ss-note warn"
}, jy = { class: "ss-muted mm-sv__tip" }, zy = {
  key: 2,
  class: "ss-note danger"
}, Ly = {
  class: "mm-sv__cov",
  "data-test": "mm-vp-coverage"
}, Fy = { class: "mm-sv__num" }, Py = { class: "mm-sv__bar" }, Uy = { class: "mm-bar" }, Oy = { class: "mm-sv__tools" }, Ry = {
  class: "mm-subtabs",
  role: "tablist"
}, qy = ["aria-selected", "data-test", "onClick"], Ky = { class: "mm-search" }, Hy = ["placeholder", "aria-label"], Wy = { class: "ss-table-wrap" }, Gy = { class: "ss-table mm-sv__table" }, Yy = { class: "num" }, Jy = { key: 0 }, Qy = {
  colspan: "6",
  class: "mm-sv__empty"
}, Zy = ["data-test"], Xy = { class: "mm-sv__st" }, xy = ["title", "data-test"], eg = ["title", "data-test"], tg = { class: "mono" }, lg = { class: "mono" }, ng = { class: "num" }, ag = ["disabled", "onClick"], og = ["disabled", "data-test", "onClick"], sg = ["disabled", "data-test", "onClick"], rg = ["disabled", "data-test", "onClick"], ig = ["disabled", "data-test", "onClick"], cg = ["disabled", "data-test", "onClick"], dg = ["onClick"], mg = { class: "mm-sv__foot" }, ug = ["aria-label"], pg = ["disabled", "aria-label"], vg = ["aria-current", "onClick"], kg = ["disabled", "aria-label"], yg = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-import-dialog"
}, gg = { class: "mm-sv__f" }, fg = { class: "mm-sv__f" }, Eg = {
  key: 0,
  class: "ss-muted"
}, Ng = { class: "mm-sv__consent" }, Vg = {
  key: 0,
  class: "ss-note danger"
}, $g = ["disabled"], bg = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-record-dialog"
}, hg = { class: "mm-sv__f" }, _g = { class: "mm-sv__consent" }, Bg = {
  key: 1,
  class: "ss-note danger"
}, Sg = ["disabled"], Dg = 8, wg = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsVoiceprint",
  props: {
    people: {},
    depts: {},
    refreshSeq: { default: 0 }
  },
  setup(n) {
    const v = [
      { key: "all", title: t.t("全部人员") },
      { key: "missing", title: t.t("未采集") },
      { key: "collected", title: t.t("已采集") }
    ], l = n, m = Te.useDialog(), f = ue.useNotificationStore(), s = e.ref([]), a = e.ref(!1), c = e.ref(!1), i = e.ref(""), k = e.ref({}), N = e.ref(null), u = e.ref("all"), r = e.ref(""), E = e.ref(1), D = e.ref(!1), o = e.reactive({ personId: "", path: "", consent: !1 }), g = e.ref(""), B = e.ref(null), L = e.ref(!1), A = e.reactive({ personId: "", consent: !1, recorded: null }), C = e.ref(""), T = e.computed(() => !!ie.value?.pushChannel || !!ie.value?.wecomConnected), F = e.computed(() => ie.value?.me.person?.id || ""), X = e.computed(() => ie.value?.pushChannel === "webhook"), M = e.computed(() => s.value.filter(($) => $.status === "collected").length), z = e.computed(() => $t(M.value, s.value.length)), y = ($) => $ === "all" ? s.value.length : s.value.filter((S) => S.status === $).length, _ = e.computed(() => s.value.filter(($) => u.value === "all" || $.status === u.value).filter(($) => bt($.person, $.deptName, r.value)).sort(($, S) => $.status === S.status ? (S.enrolledAt || 0) - ($.enrolledAt || 0) : $.status === "missing" ? -1 : 1)), b = e.computed(() => Kt(_.value, E.value, Dg));
    async function q() {
      a.value = !0;
      try {
        const $ = await J("voiceprint.list");
        s.value = Array.isArray($) ? $ : [], i.value = "";
      } catch ($) {
        i.value = le.errorMessage($);
      } finally {
        a.value = !1;
      }
    }
    e.watch(() => l.refreshSeq, () => {
      q();
    }, { immediate: !0 });
    const O = ($) => s.value.find((S) => S.person.id === $)?.person.name || l.people.find((S) => S.id === $)?.name || $, h = e.computed(() => {
      const $ = s.value.find((W) => W.person.id === A.personId), S = $?.person || l.people.find((W) => W.id === A.personId), V = $?.deptName || l.depts.find((W) => W.id === S?.deptId)?.name || "";
      return t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
        dept: V,
        name: S?.name || ""
      });
    });
    async function p() {
      const $ = await J("voiceprint.link"), S = {};
      if ($ && typeof $ == "object" && Array.isArray($.links))
        for (const I of $.links) I?.personId && I.url && (S[I.personId] = I.url);
      const V = ie.value?.me.person?.id, W = at($);
      if (V && W && !S[V] && (S[V] = W), !Object.keys(S).length) throw new Error(t.t("没拿到采集链接，请先在「手机端」开启手机页服务"));
      return k.value = S, S;
    }
    async function d() {
      c.value = !0, i.value = "";
      try {
        const $ = await p(), S = s.value.filter((I) => I.status === "missing" && $[I.person.id]), V = S.length ? S : s.value.filter((I) => $[I.person.id]), W = V.map((I) => `${I.person.name}${I.deptName ? ` · ${I.deptName}` : ""}${t.t("：")}${$[I.person.id]}`).join(`
`);
        await ot(W) ? f.success(S.length ? t.t("已复制 {n} 位未采集员工的采集链接（每人一条，请分别发给本人）", { n: V.length }) : t.t("已复制 {n} 人的采集链接", { n: V.length })) : i.value = t.t("复制失败，请重试");
      } catch ($) {
        i.value = le.errorMessage($);
      } finally {
        c.value = !1;
      }
    }
    async function U($) {
      c.value = !0, i.value = "";
      try {
        const V = (k.value[$.person.id] ? k.value : await p())[$.person.id];
        if (!V) throw new Error(t.t("没拿到 {name} 的采集链接", { name: $.person.name }));
        await ot(V) && f.success(t.t("已复制 {name} 的采集链接", { name: $.person.name }));
      } catch (S) {
        i.value = le.errorMessage(S);
      } finally {
        c.value = !1;
      }
    }
    async function x() {
      if (await m.confirm({
        title: X.value ? t.t("发送到企微群") : t.t("推送到企微"),
        message: X.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒还没采集的人（已采集的不打扰）？") : t.t("给还没采集的人逐个推送声纹采集卡片（已采集的不打扰）？")
      })) {
        c.value = !0, i.value = "", N.value = null;
        try {
          const S = await J("voiceprint.send");
          N.value = { sent: Number(S?.sent) || 0, failed: Array.isArray(S?.failed) ? S.failed : [] }, S?.skipped ? f.success(t.t("所有人都已采集过声纹，不用再发")) : N.value.failed.length || f.success(S?.group ? t.t("采集邀请已发到企微群") : t.t("采集卡片已推送到企微"));
        } catch (S) {
          i.value = le.errorMessage(S);
        } finally {
          c.value = !1;
        }
      }
    }
    async function R($) {
      if (await m.confirm({
        title: t.t("删除声纹（撤回授权）"),
        message: t.t("删除 {name} 的声纹样本和授权记录？之后的会议里不再能自动识别 TA，需要重新授权采集。", { name: $.person.name }),
        danger: !0,
        confirmLabel: t.t("删除")
      })) {
        c.value = !0, i.value = "";
        try {
          await J("voiceprint.delete", { personId: $.person.id }), f.success(t.t("已删除并撤回授权")), await q();
        } catch (V) {
          i.value = le.errorMessage(V);
        } finally {
          c.value = !1;
        }
      }
    }
    async function Y($) {
      const S = !$.autoLearn;
      if (!(!S && !await m.confirm({
        title: t.t("关闭会议补充"),
        message: t.t("关闭后不再从会议里补充样本，已补充的 {n} 条样本会一并删除；注册时录的声纹不受影响。", { n: $.extraCount || 0 }),
        confirmLabel: t.t("关闭并删除样本"),
        danger: !0
      }))) {
        c.value = !0, i.value = "";
        try {
          await J("voiceprint.autoLearn.set", { enabled: S }), f.success(S ? t.t("已开启：之后确认会议发言时会自动补充声纹") : t.t("已关闭并删除会议补充样本")), await q();
        } catch (V) {
          i.value = le.errorMessage(V);
        } finally {
          c.value = !1;
        }
      }
    }
    function ae($) {
      Object.assign(o, { personId: $, path: "", consent: !1 }), g.value = "", B.value && (B.value.value = ""), D.value = !0;
    }
    function re($) {
      const S = $.target.files?.[0];
      o.path = Rl(S), g.value = S && !o.path ? t.t("读不到这个文件的本机路径，请选择电脑上的录音文件") : "";
    }
    async function H() {
      c.value = !0, g.value = "";
      try {
        await J("voiceprint.enroll", { personId: o.personId, path: o.path, consent: !0 }), D.value = !1, f.success(t.t("声纹已采集")), await q();
      } catch ($) {
        g.value = le.errorMessage($);
      } finally {
        c.value = !1;
      }
    }
    function ne($) {
      Object.assign(A, { personId: $ || F.value, consent: !1, recorded: null }), C.value = "", L.value = !0;
    }
    async function j() {
      if (!(!A.recorded || !A.personId)) {
        c.value = !0, C.value = "";
        try {
          const $ = await J("voiceprint.enrollData", {
            personId: A.personId,
            consent: !0,
            data: A.recorded.data,
            ext: A.recorded.ext
          });
          L.value = !1, f.success($?.seconds ? t.t("声纹已采集（{s} 秒）", { s: $.seconds }) : t.t("声纹已采集")), await q();
        } catch ($) {
          C.value = le.errorMessage($);
        } finally {
          c.value = !1;
        }
      }
    }
    return ($, S) => (e.openBlock(), e.createElementBlock("div", wy, [
      e.createElementVNode("header", Cy, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString($.$t("声纹库")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString($.$t("员工在企微里打开采集链接，授权同意后录 10～15 秒，用于会议发言人识别（只在本场参会人中比对）")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", Ty, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: c.value,
            "data-test": "mm-vp-copy",
            onClick: d
          }, [
            S[16] || (S[16] = e.createElementVNode(
              "i",
              { class: "ri-link" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString($.$t("复制采集链接")),
              1
              /* TEXT */
            )
          ], 8, Iy),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: c.value || !T.value,
            title: T.value ? "" : $.$t("未连接企微"),
            "data-test": "mm-vp-send",
            onClick: x
          }, [
            S[17] || (S[17] = e.createElementVNode(
              "i",
              { class: "ri-send-plane-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(X.value ? $.$t("发送到企微群") : $.$t("推送到企微")),
              1
              /* TEXT */
            )
          ], 8, My)
        ])
      ]),
      T.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Ay, [
        S[18] || (S[18] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString($.$t("未连接企微：先在「消息推送」里配置企微自建应用或群机器人才能推送；也可以复制采集链接自己发。采集链接要先在「手机端」开启手机页服务。")),
          1
          /* TEXT */
        )
      ])),
      e.createElementVNode(
        "p",
        jy,
        e.toDisplayString($.$t("每人的采集链接都带本人令牌（等同免登），只能本人打开录自己的声纹；复制时按人一条一行。")),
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
            " " + e.toDisplayString($.$t("已推送 {a} 人", { a: N.value.sent })),
            1
            /* TEXT */
          ),
          N.value.failed.length ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString($.$t("，{b} 人失败：{names}", { b: N.value.failed.length, names: N.value.failed.slice(0, 6).map((V) => $.$t("{p0}（{p1}）", { p0: O(V.personId), p1: V.error })).join($.$t("；")) })),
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
      i.value ? (e.openBlock(), e.createElementBlock("p", zy, [
        S[19] || (S[19] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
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
      e.createElementVNode("div", Ly, [
        e.createElementVNode("div", Fy, [
          e.createElementVNode(
            "b",
            null,
            e.toDisplayString(M.value),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            "/ " + e.toDisplayString($.$t("{n} 人", { n: s.value.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString($.$t("已采集")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", Py, [
          e.createElementVNode("i", Uy, [
            e.createElementVNode(
              "b",
              {
                style: e.normalizeStyle({ width: `${z.value}%` })
              },
              null,
              4
              /* STYLE */
            )
          ]),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString($.$t("覆盖率 {p}% · 还有 {n} 人未采集", { p: z.value, n: s.value.length - M.value })),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", Oy, [
        e.createElementVNode("nav", Ry, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(v, (V) => e.createElementVNode("button", {
              key: V.key,
              type: "button",
              role: "tab",
              "aria-selected": u.value === V.key,
              class: e.normalizeClass({ on: u.value === V.key }),
              "data-test": `mm-vp-filter-${V.key}`,
              onClick: (W) => {
                u.value = V.key, E.value = 1;
              }
            }, [
              e.createTextVNode(
                e.toDisplayString(V.title) + " ",
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "em",
                null,
                e.toDisplayString(y(V.key)),
                1
                /* TEXT */
              )
            ], 10, qy)),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        S[23] || (S[23] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", Ky, [
          S[20] || (S[20] = e.createElementVNode(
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
            "onUpdate:modelValue": S[0] || (S[0] = (V) => r.value = V),
            type: "search",
            placeholder: $.$t("搜索员工"),
            "aria-label": $.$t("搜索员工"),
            onInput: S[1] || (S[1] = (V) => E.value = 1)
          }, null, 40, Hy), [
            [e.vModelText, r.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-record",
          onClick: S[2] || (S[2] = (V) => ne(F.value))
        }, [
          S[21] || (S[21] = e.createElementVNode(
            "i",
            { class: "ri-mic-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString($.$t("现场录音")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-import",
          onClick: S[3] || (S[3] = (V) => ae(""))
        }, [
          S[22] || (S[22] = e.createElementVNode(
            "i",
            { class: "ri-upload-2-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString($.$t("导入录音代为采集")),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", Wy, [
        e.createElementVNode("table", Gy, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString($.$t("员工")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString($.$t("部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString($.$t("状态")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString($.$t("授权时间（个保法单独同意）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString($.$t("采集时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                Yy,
                e.toDisplayString($.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            b.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", Jy, [
              e.createElementVNode(
                "td",
                Qy,
                e.toDisplayString(a.value ? $.$t("加载中…") : $.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(b.value.rows, (V) => (e.openBlock(), e.createElementBlock("tr", {
                key: V.person.id,
                "data-test": `mm-vp-row-${V.person.id}`
              }, [
                e.createElementVNode("td", null, [
                  e.createVNode(qe, {
                    name: V.person.name
                  }, null, 8, ["name"])
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(V.deptName || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", null, [
                  e.createElementVNode("span", Xy, [
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["ss-chip", V.status === "collected" ? "ok" : "warn"])
                      },
                      e.toDisplayString(V.status === "collected" ? $.$t("已采集") : $.$t("未采集")),
                      3
                      /* TEXT, CLASS */
                    ),
                    V.needsUpdate ? (e.openBlock(), e.createElementBlock("span", {
                      key: 0,
                      class: "ss-chip warn",
                      title: $.$t("这份声纹是旧模型采的。本机已装更准的声纹模型，请本人用采集链接重录一次（只要有一位参会人还是旧声纹，整场就只能用旧模型认人）"),
                      "data-test": `mm-vp-old-${V.person.id}`
                    }, e.toDisplayString($.$t("建议重录")), 9, xy)) : e.createCommentVNode("v-if", !0),
                    V.autoLearn ? (e.openBlock(), e.createElementBlock("span", {
                      key: 1,
                      class: "mm-sv__learn",
                      title: $.$t("确认会议发言后，用本人的发言自动补充声纹"),
                      "data-test": `mm-vp-learn-${V.person.id}`
                    }, [
                      S[24] || (S[24] = e.createElementVNode(
                        "i",
                        { class: "ri-loop-right-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(V.extraCount ? $.$t("会议补充 {n} 条", { n: V.extraCount }) : $.$t("会议补充已开")),
                        1
                        /* TEXT */
                      )
                    ], 8, eg)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode(
                  "td",
                  tg,
                  e.toDisplayString(V.consentAt ? e.unref(Se)(V.consentAt, !0) : "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  lg,
                  e.toDisplayString(V.enrolledAt ? e.unref(Se)(V.enrolledAt) : "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", ng, [
                  V.status === "collected" ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      V.person.id === F.value ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: c.value,
                            "data-test": "mm-vp-learn-toggle",
                            onClick: (W) => Y(V)
                          }, e.toDisplayString(V.autoLearn ? $.$t("关闭会议补充") : $.$t("开启会议补充")), 9, ag),
                          S[25] || (S[25] = e.createElementVNode(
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
                      V.needsUpdate ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: c.value,
                            "data-test": `mm-vp-copy-${V.person.id}`,
                            onClick: (W) => U(V)
                          }, e.toDisplayString($.$t("复制重录链接")), 9, og),
                          S[26] || (S[26] = e.createElementVNode(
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
                        disabled: c.value,
                        "data-test": `mm-vp-rec-${V.person.id}`,
                        onClick: (W) => ne(V.person.id)
                      }, e.toDisplayString($.$t("现场重录")), 9, sg),
                      S[27] || (S[27] = e.createElementVNode(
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
                        disabled: c.value,
                        "data-test": `mm-vp-del-${V.person.id}`,
                        onClick: (W) => R(V)
                      }, e.toDisplayString($.$t("删除（撤回授权）")), 9, rg)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-link",
                        disabled: c.value,
                        "data-test": `mm-vp-rec-${V.person.id}`,
                        onClick: (W) => ne(V.person.id)
                      }, e.toDisplayString($.$t("现场录音")), 9, ig),
                      S[28] || (S[28] = e.createElementVNode(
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
                        disabled: c.value,
                        "data-test": `mm-vp-copy-${V.person.id}`,
                        onClick: (W) => U(V)
                      }, e.toDisplayString($.$t("复制链接")), 9, cg),
                      S[29] || (S[29] = e.createElementVNode(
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
                        onClick: (W) => ae(V.person.id)
                      }, e.toDisplayString($.$t("代为采集")), 9, dg)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ], 8, Zy))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ]),
      e.createElementVNode("footer", mg, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString($.$t("共 {n} 人", { n: _.value.length })),
          1
          /* TEXT */
        ),
        S[32] || (S[32] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        b.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": $.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: b.value.page <= 1,
            "aria-label": $.$t("上一页"),
            onClick: S[4] || (S[4] = (V) => E.value = b.value.page - 1)
          }, [...S[30] || (S[30] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, pg),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(b.value.pages, (V) => (e.openBlock(), e.createElementBlock("button", {
              key: V,
              type: "button",
              class: e.normalizeClass({ on: V === b.value.page }),
              "aria-current": V === b.value.page ? "page" : void 0,
              onClick: (W) => E.value = V
            }, e.toDisplayString(V), 11, vg))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: b.value.page >= b.value.pages,
            "aria-label": $.$t("下一页"),
            onClick: S[5] || (S[5] = (V) => E.value = b.value.page + 1)
          }, [...S[31] || (S[31] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, kg)
        ], 8, ug)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createVNode(st, {
        open: D.value,
        title: $.$t("导入录音代为采集"),
        icon: "ri-mic-line",
        size: "md",
        description: $.$t("管理员代员工导入一段 10～15 秒、只有本人说话的清晰录音。必须先取得本人对采集声纹的单独同意。"),
        onClose: S[9] || (S[9] = (V) => D.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: S[8] || (S[8] = (V) => D.value = !1)
            },
            e.toDisplayString($.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: c.value || !o.personId || !o.path || !o.consent,
            "data-test": "mm-vp-import-submit",
            onClick: H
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
              e.toDisplayString($.$t("校验并采集")),
              1
              /* TEXT */
            )
          ], 8, $g)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", yg, [
            e.createElementVNode("div", gg, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString($.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(ze, {
                modelValue: o.personId,
                "onUpdate:modelValue": S[6] || (S[6] = (V) => o.personId = V),
                people: n.people,
                depts: n.depts,
                multiple: !1,
                "max-height": 200
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("label", fg, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString($.$t("录音文件")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "input",
                {
                  ref_key: "fileEl",
                  ref: B,
                  type: "file",
                  accept: ".mp3,.m4a,.wav,.aac,.amr,.flac,.ogg,.opus,.wma,.webm,.caf,.aiff,audio/*",
                  "data-test": "mm-vp-file",
                  onChange: re
                },
                null,
                544
                /* NEED_HYDRATION, NEED_PATCH */
              ),
              o.path ? (e.openBlock(), e.createElementBlock(
                "small",
                Eg,
                e.toDisplayString(o.path),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("label", Ng, [
              e.withDirectives(e.createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": S[7] || (S[7] = (V) => o.consent = V),
                  type: "checkbox",
                  "data-test": "mm-vp-consent"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [e.vModelCheckbox, o.consent]
              ]),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString($.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )
            ]),
            g.value ? (e.openBlock(), e.createElementBlock("p", Vg, [
              S[33] || (S[33] = e.createElementVNode(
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
            ])) : e.createCommentVNode("v-if", !0)
          ])
        ]),
        _: 1
        /* STABLE */
      }, 8, ["open", "title", "description"]),
      e.createVNode(st, {
        open: L.value,
        title: $.$t("现场录音采集声纹"),
        icon: "ri-mic-line",
        size: "md",
        description: $.$t("直接用本机麦克风录 10～15 秒声音；请由被采集人本人朗读并授权同意。"),
        onClose: S[15] || (S[15] = (V) => L.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: S[14] || (S[14] = (V) => L.value = !1)
            },
            e.toDisplayString($.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: c.value || !A.personId || !A.recorded || !A.consent,
            "data-test": "mm-vp-rec-submit",
            onClick: j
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
              e.toDisplayString($.$t("提交声纹")),
              1
              /* TEXT */
            )
          ], 8, Sg)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", bg, [
            e.createElementVNode("div", hg, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString($.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(ze, {
                modelValue: A.personId,
                "onUpdate:modelValue": S[10] || (S[10] = (V) => A.personId = V),
                people: n.people,
                depts: n.depts,
                multiple: !1,
                "max-height": 180
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            L.value ? (e.openBlock(), e.createBlock(Qt, {
              key: 0,
              script: h.value,
              disabled: c.value,
              onRecorded: S[11] || (S[11] = (V) => A.recorded = V),
              onReset: S[12] || (S[12] = (V) => A.recorded = null)
            }, null, 8, ["script", "disabled"])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", _g, [
              e.withDirectives(e.createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": S[13] || (S[13] = (V) => A.consent = V),
                  type: "checkbox",
                  "data-test": "mm-vp-rec-consent"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [e.vModelCheckbox, A.consent]
              ]),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(A.personId === F.value ? $.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。") : $.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )
            ]),
            C.value ? (e.openBlock(), e.createElementBlock("p", Bg, [
              S[34] || (S[34] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(C.value),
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
}), Cg = /* @__PURE__ */ ce(wg, [["__scopeId", "data-v-c960e8d1"]]), Tg = {
  class: "mm-so",
  "data-test": "mm-org"
}, Ig = { class: "mm-sp__head" }, Mg = { class: "ss-actions" }, Ag = ["disabled"], jg = ["disabled"], zg = {
  key: 0,
  class: "ss-note warn"
}, Lg = {
  key: 1,
  class: "ss-note warn",
  "data-test": "mm-org-warnings"
}, Fg = {
  key: 2,
  class: "ss-note danger"
}, Pg = {
  key: 3,
  class: "mm-so__last",
  "data-test": "mm-org-last"
}, Ug = { class: "mm-so__lasthead" }, Og = {
  key: 0,
  class: "ss-chip bad"
}, Rg = {
  key: 0,
  class: "ss-note danger"
}, qg = { class: "mm-so__diff" }, Kg = ["disabled", "aria-expanded", "onClick"], Hg = {
  key: 1,
  class: "mm-so__names"
}, Wg = {
  key: 4,
  class: "ss-muted"
}, Gg = { class: "mm-so__cols" }, Yg = ["aria-label"], Jg = { class: "mm-so__cap" }, Qg = ["data-test", "onClick"], Zg = {
  key: 0,
  class: "ss-muted"
}, Xg = { class: "ss-table-wrap" }, xg = { class: "ss-table" }, ef = { key: 0 }, tf = {
  colspan: "7",
  class: "mm-so__empty"
}, lf = ["data-test"], nf = ["placeholder"], af = ["placeholder"], of = { class: "mm-so__ops" }, sf = ["disabled", "onClick"], rf = ["title"], cf = { class: "mono" }, df = { class: "mm-so__ops" }, mf = ["data-test", "onClick"], uf = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsOrg",
  props: {
    people: {},
    depts: {}
  },
  emits: ["changed"],
  setup(n, { emit: v }) {
    const l = [
      { key: "added", title: t.t("新增") },
      { key: "changed", title: t.t("变更") },
      { key: "left", title: t.t("离职") }
    ], m = n, f = v, s = ue.useNotificationStore(), a = e.ref(!1), c = e.ref(""), i = e.ref(null), k = e.ref(""), N = e.ref(""), u = e.computed(() => !!ie.value?.wecomConnected), r = (y) => ie.value?.org.source !== "demo" || !!y.wecomIdManual, E = (y) => y.mobile || y.wecomUserId && r(y) ? t.t("群消息能提醒到本人") : t.t("没有手机号和企微账号：群消息里只写姓名"), D = e.ref(""), o = e.reactive({ mobile: "", wecomUserId: "" });
    function g(y) {
      D.value = y.id, o.mobile = y.mobile || "", o.wecomUserId = y.wecomUserId && r(y) ? y.wecomUserId : "";
    }
    async function B(y) {
      a.value = !0, c.value = "";
      try {
        const _ = { personId: y.id, mobile: o.mobile.trim() };
        (o.wecomUserId.trim() || r(y)) && (_.wecomUserId = o.wecomUserId.trim()), await J("org.person.contact", _), D.value = "", s.success(t.t("已保存")), f("changed");
      } catch (_) {
        c.value = le.errorMessage(_);
      } finally {
        a.value = !1;
      }
    }
    async function L() {
      a.value = !0, c.value = "";
      try {
        const y = await J("org.importFile");
        if (!y) return;
        i.value = y, s.success(t.t("导入完成：新增 {a}、变更 {b}、离职 {c}", { a: y.added.length, b: y.changed.length, c: y.left.length })), f("changed");
      } catch (y) {
        c.value = le.errorMessage(y);
      } finally {
        a.value = !1;
      }
    }
    const A = e.computed(() => i.value ?? ie.value?.org.lastSync ?? null), C = e.computed(() => m.people.filter((y) => y.deptId === N.value && !y.left)), T = (y) => m.people.find((_) => _.id === y)?.name || y, F = (y) => m.people.filter((_) => _.deptId === y && !_.left).length, X = (y) => y.leaderIds.map(T).join(t.t("、")), M = (y) => {
      const _ = m.depts.find((b) => b.id === N.value);
      return _ ? _.leaderIds.indexOf(y) + 1 : 0;
    };
    e.watch(() => m.depts, (y) => {
      y.some((_) => _.id === N.value) || (N.value = y[0]?.id ?? "");
    }, { immediate: !0 });
    async function z() {
      a.value = !0, c.value = "";
      try {
        const y = await J("org.sync");
        i.value = y, y?.error ? c.value = y.error : s.success(t.t("同步完成：新增 {a}、变更 {b}、离职 {c}", { a: y?.added?.length ?? 0, b: y?.changed?.length ?? 0, c: y?.left?.length ?? 0 })), f("changed");
      } catch (y) {
        c.value = le.errorMessage(y);
      } finally {
        a.value = !1;
      }
    }
    return (y, _) => (e.openBlock(), e.createElementBlock("div", Tg, [
      e.createElementVNode("header", Ig, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(y.$t("通讯录同步")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(y.$t("人员只来自企微通讯录：部门、部门负责人（任务下发给第一位）、成员、职务、直属上级。系统内不维护人员信息；离职人员保留历史数据，不能再被选。")),
            1
            /* TEXT */
          ),
          e.createElementVNode("p", null, [
            e.createTextVNode(
              e.toDisplayString(y.$t("没有企微自建应用时，可以导入企微管理后台导出的通讯录表格（通讯录 → 批量导入/导出 → 导出成员）。群消息按手机号或企微账号提醒本人，表里没有的可以在下面逐个填。")) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link",
              "data-test": "mm-org-link-contacts",
              onClick: _[0] || (_[0] = (b) => e.unref(Ee)(e.unref(_e).contacts))
            }, [
              e.createTextVNode(
                e.toDisplayString(y.$t("去企微后台导出")) + " ",
                1
                /* TEXT */
              ),
              _[4] || (_[4] = e.createElementVNode(
                "i",
                { class: "ri-external-link-line" },
                null,
                -1
                /* CACHED */
              ))
            ])
          ])
        ]),
        e.createElementVNode("div", Mg, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value,
            "data-test": "mm-org-import",
            onClick: L
          }, [
            _[5] || (_[5] = e.createElementVNode(
              "i",
              { class: "ri-file-excel-2-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(y.$t("导入通讯录表格")),
              1
              /* TEXT */
            )
          ], 8, Ag),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value,
            "data-test": "mm-org-sync",
            onClick: z
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(a.value ? "ri-loader-4-line spin" : "ri-refresh-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(y.$t("立即同步")),
              1
              /* TEXT */
            )
          ], 8, jg)
        ])
      ]),
      u.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", zg, [
        _[6] || (_[6] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(y.$t("未连接企微：「立即同步」会载入演示组织。到「消息推送」里填好 CorpID / AgentID / Secret 后再同步，就是真实通讯录。")),
          1
          /* TEXT */
        )
      ])),
      A.value?.warnings?.length ? (e.openBlock(), e.createElementBlock("div", Lg, [
        _[7] || (_[7] = e.createElementVNode(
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
            e.renderList(A.value.warnings, (b, q) => (e.openBlock(), e.createElementBlock(
              "p",
              { key: q },
              e.toDisplayString(b),
              1
              /* TEXT */
            ))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", Fg, [
        _[8] || (_[8] = e.createElementVNode(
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
      A.value ? (e.openBlock(), e.createElementBlock("section", Pg, [
        e.createElementVNode("div", Ug, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(y.$t("上次同步")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(e.unref(Se)(A.value.at)),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(y.$t("操作人 {name}", { name: T(A.value.by) })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            {
              class: e.normalizeClass(["ss-chip", A.value.source === "demo" ? "brand" : "ok"])
            },
            e.toDisplayString(A.value.source === "wecom" ? y.$t("企微通讯录") : A.value.source === "import" ? y.$t("导入的通讯录") : y.$t("演示组织")),
            3
            /* TEXT, CLASS */
          ),
          A.value.error ? (e.openBlock(), e.createElementBlock(
            "span",
            Og,
            e.toDisplayString(y.$t("同步出错")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        A.value.error ? (e.openBlock(), e.createElementBlock(
          "p",
          Rg,
          e.toDisplayString(A.value.error),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("ul", qg, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(l, (b) => e.createElementVNode(
              "li",
              {
                key: b.key,
                class: e.normalizeClass(b.key)
              },
              [
                e.createElementVNode("button", {
                  type: "button",
                  disabled: !A.value[b.key].length,
                  "aria-expanded": k.value === b.key,
                  onClick: (q) => k.value = k.value === b.key ? "" : b.key
                }, [
                  e.createElementVNode(
                    "b",
                    null,
                    e.toDisplayString(A.value[b.key].length),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(b.title),
                    1
                    /* TEXT */
                  )
                ], 8, Kg)
              ],
              2
              /* CLASS */
            )),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        k.value && A.value[k.value].length ? (e.openBlock(), e.createElementBlock(
          "p",
          Hg,
          e.toDisplayString(A.value[k.value].map(T).join(y.$t("、"))),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        Wg,
        e.toDisplayString(y.$t("还没有同步过")),
        1
        /* TEXT */
      )),
      e.createElementVNode("div", Gg, [
        e.createElementVNode("nav", {
          class: "mm-so__depts",
          "aria-label": y.$t("部门")
        }, [
          e.createElementVNode(
            "p",
            Jg,
            e.toDisplayString(y.$t("部门（{n}）", { n: n.depts.length })),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(n.depts, (b) => (e.openBlock(), e.createElementBlock("button", {
              key: b.id,
              type: "button",
              class: e.normalizeClass({ on: N.value === b.id }),
              "data-test": `mm-org-dept-${b.id}`,
              onClick: (q) => N.value = b.id
            }, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(b.name),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(y.$t("{n} 人", { n: F(b.id) })) + " · " + e.toDisplayString(y.$t("负责人 {names}", { names: X(b) || "—" })),
                1
                /* TEXT */
              )
            ], 10, Qg))),
            128
            /* KEYED_FRAGMENT */
          )),
          n.depts.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            Zg,
            e.toDisplayString(y.$t("还没有部门")),
            1
            /* TEXT */
          ))
        ], 8, Yg),
        e.createElementVNode("div", Xg, [
          e.createElementVNode("table", xg, [
            e.createElementVNode("thead", null, [
              e.createElementVNode("tr", null, [
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(y.$t("姓名")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(y.$t("职务")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(y.$t("直属上级")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(y.$t("部门负责人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(y.$t("企微账号")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(y.$t("手机号")),
                  1
                  /* TEXT */
                ),
                _[9] || (_[9] = e.createElementVNode(
                  "th",
                  null,
                  null,
                  -1
                  /* CACHED */
                ))
              ])
            ]),
            e.createElementVNode("tbody", null, [
              C.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", ef, [
                e.createElementVNode(
                  "td",
                  tf,
                  e.toDisplayString(y.$t("这个部门没有成员")),
                  1
                  /* TEXT */
                )
              ])),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(C.value, (b) => (e.openBlock(), e.createElementBlock("tr", {
                  key: b.id,
                  "data-test": `mm-org-row-${b.id}`
                }, [
                  e.createElementVNode("td", null, [
                    e.createVNode(qe, {
                      name: b.name
                    }, null, 8, ["name"])
                  ]),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(b.title || "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(b.leaderId ? T(b.leaderId) : "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("td", null, [
                    M(b.id) > 0 ? (e.openBlock(), e.createElementBlock(
                      "span",
                      {
                        key: 0,
                        class: e.normalizeClass(["ss-chip", M(b.id) === 1 ? "brand" : ""])
                      },
                      e.toDisplayString(M(b.id) === 1 ? y.$t("第一负责人") : y.$t("负责人 {n}", { n: M(b.id) })),
                      3
                      /* TEXT, CLASS */
                    )) : e.createCommentVNode("v-if", !0)
                  ]),
                  D.value === b.id ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": _[1] || (_[1] = (q) => o.wecomUserId = q),
                          class: "mm-so__in mono",
                          placeholder: y.$t("企微账号"),
                          spellcheck: "false",
                          "data-test": "mm-org-edit-uid"
                        }, null, 8, nf), [
                          [e.vModelText, o.wecomUserId]
                        ])
                      ]),
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": _[2] || (_[2] = (q) => o.mobile = q),
                          class: "mm-so__in mono",
                          type: "tel",
                          placeholder: y.$t("手机号"),
                          "data-test": "mm-org-edit-mobile"
                        }, null, 8, af), [
                          [e.vModelText, o.mobile]
                        ])
                      ]),
                      e.createElementVNode("td", of, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          disabled: a.value,
                          "data-test": "mm-org-edit-save",
                          onClick: (q) => B(b)
                        }, e.toDisplayString(y.$t("保存")), 9, sf),
                        e.createElementVNode(
                          "button",
                          {
                            type: "button",
                            class: "ss-link",
                            onClick: _[3] || (_[3] = (q) => D.value = "")
                          },
                          e.toDisplayString(y.$t("取消")),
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
                        title: E(b)
                      }, e.toDisplayString(b.wecomUserId && r(b) ? b.wecomUserId : "—"), 9, rf),
                      e.createElementVNode(
                        "td",
                        cf,
                        e.toDisplayString(b.mobile || "—"),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", df, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          "data-test": `mm-org-edit-${b.id}`,
                          onClick: (q) => g(b)
                        }, e.toDisplayString(y.$t("编辑")), 9, mf)
                      ])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ], 8, lf))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])
        ])
      ])
    ]));
  }
}), pf = /* @__PURE__ */ ce(uf, [["__scopeId", "data-v-8cd11796"]]), vf = {
  class: "mm-sr",
  "data-test": "mm-roles"
}, kf = { class: "mm-sp__head" }, yf = {
  key: 0,
  class: "ss-note danger"
}, gf = { class: "mm-sr__cols" }, ff = { class: "mm-sr__card" }, Ef = { class: "ss-muted" }, Nf = { class: "mm-sr__card" }, Vf = { class: "ss-muted" }, $f = {
  key: 1,
  class: "ss-note warn"
}, bf = { class: "ss-actions" }, hf = ["disabled"], _f = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsRoles",
  props: {
    settings: {},
    people: {},
    depts: {}
  },
  emits: ["saved"],
  setup(n, { emit: v }) {
    const l = n, m = v, f = Te.useDialog(), s = ue.useNotificationStore(), a = e.ref(!1), c = e.ref(""), i = e.reactive({ adminIds: [], projectCreatorIds: [] }), k = (o, g) => o.length === g.length && o.every((B) => g.includes(B)), N = e.computed(() => !k(i.adminIds, l.settings.adminIds) || !k(i.projectCreatorIds, l.settings.projectCreatorIds)), u = e.computed(() => ie.value?.me.person?.id || ""), r = e.computed(() => !!u.value && l.settings.adminIds.includes(u.value) && !i.adminIds.includes(u.value));
    function E() {
      i.adminIds = [...l.settings.adminIds], i.projectCreatorIds = [...l.settings.projectCreatorIds];
    }
    e.watch(() => l.settings, E, { immediate: !0 });
    async function D() {
      if (!(r.value && !await f.confirm({ title: t.t("去掉自己的管理员"), message: t.t("保存后你将无法再进入系统设置，确定吗？"), danger: !0 }))) {
        a.value = !0, c.value = "";
        try {
          const o = await J("settings.save", { patch: { adminIds: i.adminIds, projectCreatorIds: i.projectCreatorIds } });
          s.success(t.t("角色权限已保存")), m("saved", o);
        } catch (o) {
          c.value = le.errorMessage(o);
        } finally {
          a.value = !1;
        }
      }
    }
    return (o, g) => (e.openBlock(), e.createElementBlock("div", vf, [
      e.createElementVNode("header", kf, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(o.$t("角色权限")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(o.$t("菜单对所有人相同，按钮按角色显示。系统级角色只有两类：管理员（系统设置、切换当前身份）和可新建项目的人；项目负责人、主持人、发言人、任务负责人、部门负责人都按项目 / 会议自动产生。")),
            1
            /* TEXT */
          )
        ])
      ]),
      c.value ? (e.openBlock(), e.createElementBlock("p", yf, [
        g[2] || (g[2] = e.createElementVNode(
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
      e.createElementVNode("div", gf, [
        e.createElementVNode("section", ff, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(o.$t("管理员（{n}）", { n: i.adminIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            Ef,
            e.toDisplayString(o.$t("管理员可以进入系统设置、代办与演示时切换当前身份，也可以新建项目。至少保留一位。")),
            1
            /* TEXT */
          ),
          e.createVNode(ze, {
            modelValue: i.adminIds,
            "onUpdate:modelValue": g[0] || (g[0] = (B) => i.adminIds = B),
            people: n.people,
            depts: n.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ]),
        e.createElementVNode("section", Nf, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(o.$t("可新建项目的人（{n}）", { n: i.projectCreatorIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            Vf,
            e.toDisplayString(o.$t("除管理员外，还有谁可以新建项目；建项目时指定的项目负责人不需要在这里。")),
            1
            /* TEXT */
          ),
          e.createVNode(ze, {
            modelValue: i.projectCreatorIds,
            "onUpdate:modelValue": g[1] || (g[1] = (B) => i.projectCreatorIds = B),
            people: n.people,
            depts: n.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ])
      ]),
      r.value ? (e.openBlock(), e.createElementBlock("p", $f, [
        g[3] || (g[3] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(o.$t("你把自己从管理员里去掉了：保存后将无法再进入系统设置。")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", bf, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: a.value || !N.value || !i.adminIds.length,
          "data-test": "mm-roles-save",
          onClick: D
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
            e.toDisplayString(o.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, hf),
        N.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: E
          },
          e.toDisplayString(o.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), Bf = /* @__PURE__ */ ce(_f, [["__scopeId", "data-v-cae13c9f"]]), Sf = {
  class: "mm-asr",
  "data-test": "mm-asr"
}, Df = ["aria-label"], wf = ["aria-checked"], Cf = ["aria-checked"], Tf = {
  key: 0,
  class: "ss-muted"
}, If = { class: "mm-asr__tag" }, Mf = {
  key: 0,
  class: "ss-chip ok",
  "data-test": "mm-asr-best-ready"
}, Af = { class: "mm-asr__facts" }, jf = {
  key: 0,
  class: "ss-note warn mm-asr__why"
}, zf = { class: "mm-asr__act" }, Lf = ["disabled"], Ff = { key: 0 }, Pf = ["disabled"], Uf = {
  class: "mm-asr__more",
  "data-test": "mm-asr-more"
}, Of = { class: "ss-table-wrap" }, Rf = { class: "ss-table mm-asr__table" }, qf = { class: "num" }, Kf = { class: "num" }, Hf = { class: "num" }, Wf = { class: "num" }, Gf = { class: "num" }, Yf = ["data-test"], Jf = { class: "num" }, Qf = { class: "num" }, Zf = { class: "num" }, Xf = { class: "num" }, xf = { class: "num" }, e1 = { class: "mm-asr__cell-act" }, t1 = { class: "ss-chip ok" }, l1 = ["disabled", "data-test", "onClick"], n1 = ["disabled", "data-test", "onClick"], a1 = {
  key: 2,
  class: "ss-muted"
}, o1 = { class: "ss-muted mm-asr__src" }, s1 = { class: "ss-field mm-asr__pref" }, r1 = { value: "auto" }, i1 = {
  key: 2,
  class: "mm-asr__cloud",
  "data-test": "mm-asr-cloud"
}, c1 = { class: "ss-field" }, d1 = { value: "dashscope" }, m1 = { value: "siliconflow" }, u1 = { value: "custom" }, p1 = { class: "ss-field" }, v1 = { class: "ss-field" }, k1 = { id: "mm-asr-models" }, y1 = ["value"], g1 = { class: "ss-field" }, f1 = {
  key: 0,
  class: "mm-asr__set"
}, E1 = { class: "mm-asr__secret" }, N1 = ["type", "placeholder"], V1 = ["title"], $1 = { class: "ss-note info" }, b1 = { class: "mm-asr__act" }, h1 = ["disabled"], _1 = ["disabled"], B1 = ["disabled"], S1 = {
  key: 3,
  class: "mm-asr__bar",
  "data-test": "mm-asr-bar"
}, D1 = {
  key: 4,
  class: "ss-muted mono mm-asr__log",
  "data-test": "mm-asr-log"
}, w1 = {
  key: 5,
  class: "ss-note danger",
  "data-test": "mm-asr-error"
}, C1 = /* @__PURE__ */ e.defineComponent({
  __name: "AsrModelPicker",
  emits: ["changed"],
  setup(n, { expose: v, emit: l }) {
    const m = l, f = ue.useNotificationStore(), s = e.ref(null), a = e.ref(!1), c = e.ref(!1), i = e.ref(""), k = e.ref(""), N = e.ref(""), u = e.ref(""), r = e.ref(null), E = /* @__PURE__ */ new Set(["asr-meeting-sensevoice", "asr-meeting-firered2"]), D = e.ref("local"), o = e.ref("auto"), g = e.reactive({ provider: "dashscope", baseUrl: "", model: "", apiKey: "" }), B = e.ref(!1), L = e.ref(""), A = e.ref(!1), C = e.computed(() => s.value?.asr.presets ?? []), T = e.computed(() => C.value.find((V) => V.id === g.provider)), F = e.computed(() => T.value?.models ?? []), X = e.computed(() => T.value?.keyUrl || ""), M = e.computed(() => !!s.value?.models.asrReady), z = e.computed(() => s.value?.recommend.engine === "firered" ? { title: t.t("FireRedASR2（最准）+ SenseVoice 兜底"), desc: t.t("实测最准的本机模型：普通话、各地口音、吴语 / 上海话 / 闽南语 / 粤语和专业名词都明显好于以前的 Whisper。嘈杂片段自动换 SenseVoice 的结果，不会出乱码。") } : { title: t.t("SenseVoice（快速）"), desc: t.t("又快又小：普通话、口音和粤语都认，带标点，比以前的 Whisper 准一倍，1 小时录音一两分钟转完。") }), y = e.computed(() => {
      const V = s.value?.recommend, W = s.value?.hardware;
      if (!V?.downgradeReason || !W) return "";
      const I = V.downgradeReason === "memory" ? t.t("内存 {n} GB", { n: W.memGb }) : V.downgradeReason === "cores" ? t.t("处理器 {n} 核", { n: W.cores }) : t.t("磁盘只剩 {n} GB", { n: W.freeDiskGb ?? 0 });
      return t.t("最准的 FireRedASR2 需要 16 GB 以上内存、8 核以上处理器和约 1.5 GB 磁盘，这台电脑{why}，所以推荐 SenseVoice。", { why: I });
    }), _ = e.computed(() => {
      const V = s.value;
      if (!V) return [];
      const W = V.estimates;
      return [
        { key: "firered", name: "FireRedASR2", note: t.t("最准，含方言"), room: "12.5%", phone: "10.6%", wu: "18.5%", time: W ? t.t("约 {n} 分钟", { n: W.firered }) : "—", size: "1.2 GB", ready: !!V.models.fireRed, installId: "asr-meeting-firered2" },
        { key: "sensevoice", name: "SenseVoice", note: t.t("快、小，也做兜底"), room: "14.3%", phone: "20.3%", wu: "34.5%", time: W ? t.t("约 {n} 分钟", { n: W.sensevoice }) : "—", size: "228 MB", ready: !!V.models.senseVoice, installId: "asr-meeting-sensevoice" },
        { key: "whisper", name: "Whisper large-v3", note: t.t("只在阿拉伯语等其他语种时用"), room: "31.7%", phone: "34.5%", wu: "77.7%", time: t.t("约 16 分钟"), size: "2.9 GB", ready: V.models.asrModel === "large-v3", installId: "" }
      ];
    });
    function b(V) {
      D.value = V.asr.mode, o.value = V.asr.localModel;
      const W = V.asr.cloud, I = W?.provider ?? "dashscope", G = V.asr.presets.find((ee) => ee.id === I);
      Object.assign(g, { provider: I, baseUrl: W?.baseUrl ?? G?.baseUrl ?? "", model: W?.model ?? G?.models[0] ?? "", apiKey: "" });
    }
    function q(V) {
      if (!V) return;
      const W = V.activeId && E.has(V.activeId) ? V.activeId : (V.queue || []).find((G) => E.has(G)) || "", I = !!N.value;
      N.value = W, W ? (u.value = V.line || t.t("正在下载…"), r.value = typeof V.percent == "number" ? V.percent : null, k.value = "") : (r.value = null, V.error ? (k.value = V.error, u.value = "") : I && (u.value = V.line || t.t("下载完成")));
    }
    async function O() {
      a.value = !0;
      try {
        const V = await J("setup.status");
        s.value = V, V && (b(V), q(V.modelDownload)), V?.modelDownload?.error || (k.value = "");
      } catch (V) {
        k.value = le.errorMessage(V);
      } finally {
        a.value = !1;
      }
    }
    async function h(V, W) {
      c.value = !0, i.value = V, k.value = "";
      try {
        await W();
      } catch (I) {
        k.value = le.errorMessage(I);
      } finally {
        c.value = !1, i.value = "";
      }
    }
    function p(V) {
      if (L.value = "", V === "cloud") {
        D.value = "cloud";
        return;
      }
      D.value = "local", s.value?.asr.mode !== "local" && d();
    }
    function d() {
      return h("mode", async () => {
        const V = await J("asr.mode.save", { mode: D.value === "cloud" ? "cloud" : "local", localModel: o.value });
        s.value && V && (s.value.asr = V), m("changed");
      });
    }
    function U() {
      const V = T.value;
      g.baseUrl = V?.baseUrl ?? "", g.model = V?.models[0] ?? "", L.value = "";
    }
    function x() {
      return { provider: g.provider, baseUrl: g.baseUrl.trim(), model: g.model.trim(), apiKey: g.apiKey.trim() };
    }
    function R() {
      return L.value = "", h("test", async () => {
        const V = await J("asr.cloud.test", x());
        A.value = !!V?.ok, L.value = V?.ok ? t.t("连接正常（{n} 毫秒），地址、模型和 API Key 都对", { n: V.ms ?? 0 }) : V?.error || t.t("连接失败");
      });
    }
    function Y() {
      return h("save", async () => {
        await J("asr.cloud.save", x());
        const V = await J("asr.mode.save", { mode: "cloud", localModel: o.value });
        s.value && V && (s.value.asr = V), g.apiKey = "", B.value = !1, f.success(t.t("已改为在线接口转写")), m("changed");
      });
    }
    function ae() {
      return window.confirm(t.t("清除在线接口和保存的 API Key？会议转写会改回本机模型。")) ? h("clear", async () => {
        const V = await J("asr.cloud.save", { clear: !0 });
        s.value && V && (s.value.asr = V, b(s.value)), m("changed");
      }) : Promise.resolve();
    }
    async function re() {
      if (B.value) {
        B.value = !1;
        return;
      }
      if (!g.apiKey && s.value?.asr.cloud?.hasKey)
        try {
          g.apiKey = (await J("asr.cloud.reveal"))?.apiKey || "";
        } catch (V) {
          k.value = le.errorMessage(V);
          return;
        }
      B.value = !0;
    }
    function H() {
      Ee(X.value);
    }
    const ne = () => window.electronAPI?.pyExt;
    async function j(V, W = !1) {
      const I = W ? [...V] : V.filter((ee) => !(ee === "asr-meeting-firered2" && s.value?.models.fireRed) && !(ee === "asr-meeting-sensevoice" && s.value?.models.senseVoice));
      if (!I.length) {
        u.value = t.t("下载完成"), m("changed");
        return;
      }
      k.value = "", N.value = I[0], r.value = 0, u.value = t.t("开始下载…");
      try {
        const ee = await J("model.download.start", { ids: I, ...W ? { force: !0 } : {} });
        q(ee);
        return;
      } catch (ee) {
        const se = le.errorMessage(ee);
        if (!/未知操作|unexpected action/i.test(se)) {
          N.value = "", r.value = null, k.value = se;
          return;
        }
      }
      const G = ne();
      if (!G?.install) {
        N.value = "", r.value = null, k.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        for (const ee of I) {
          N.value = ee, u.value = t.t("开始下载…"), W && G.remove && await G.remove(ee);
          const se = await G.install(ee);
          if (!se?.ok) {
            k.value = se?.error || t.t("下载失败");
            break;
          }
          await O();
        }
        k.value || (u.value = t.t("下载完成")), m("changed");
      } catch (ee) {
        k.value = le.errorMessage(ee);
      } finally {
        N.value = "", r.value = null;
      }
    }
    let $ = null, S = null;
    return e.onMounted(() => {
      O(), S = Ce((W) => {
        if (W.type !== "model_download") return;
        const I = N.value;
        q(W.status), I && !N.value && O().then(() => m("changed"));
      });
      const V = ne();
      V?.onInstallProgress && ($ = V.onInstallProgress((W) => {
        W?.id && W.id === N.value && W.line && (u.value = String(W.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        $?.();
      } catch {
      }
      try {
        S?.();
      } catch {
      }
    }), v({ reload: O }), (V, W) => (e.openBlock(), e.createElementBlock("section", Sf, [
      e.createElementVNode("div", {
        class: "mm-asr__modes",
        role: "radiogroup",
        "aria-label": V.$t("转写方式")
      }, [
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": D.value !== "cloud",
          class: e.normalizeClass({ on: D.value !== "cloud" }),
          "data-test": "mm-asr-mode-local",
          onClick: W[0] || (W[0] = (I) => p("local"))
        }, [
          W[10] || (W[10] = e.createElementVNode(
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
              e.toDisplayString(V.$t("本机模型")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(V.$t("推荐 · 录音不出这台电脑")),
              1
              /* TEXT */
            )
          ])
        ], 10, wf),
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": D.value === "cloud",
          class: e.normalizeClass({ on: D.value === "cloud" }),
          "data-test": "mm-asr-mode-cloud",
          onClick: W[1] || (W[1] = (I) => p("cloud"))
        }, [
          W[11] || (W[11] = e.createElementVNode(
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
              e.toDisplayString(V.$t("在线接口")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(V.$t("填自己的语音识别 API")),
              1
              /* TEXT */
            )
          ])
        ], 10, Cf)
      ], 8, Df),
      a.value && !s.value ? (e.openBlock(), e.createElementBlock("p", Tf, [
        W[12] || (W[12] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          " " + e.toDisplayString(V.$t("正在检测这台电脑…")),
          1
          /* TEXT */
        )
      ])) : s.value && D.value !== "cloud" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode(
            "article",
            {
              class: e.normalizeClass(["mm-asr__best", { ready: M.value }]),
              "data-test": "mm-asr-best"
            },
            [
              e.createElementVNode("header", null, [
                e.createElementVNode("span", If, [
                  W[13] || (W[13] = e.createElementVNode(
                    "i",
                    { class: "ri-medal-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(V.$t("为这台电脑推荐")),
                    1
                    /* TEXT */
                  )
                ]),
                M.value ? (e.openBlock(), e.createElementBlock(
                  "span",
                  Mf,
                  e.toDisplayString(V.$t("已就绪")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(z.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                null,
                e.toDisplayString(z.value.desc),
                1
                /* TEXT */
              ),
              e.createElementVNode("ul", Af, [
                e.createElementVNode("li", null, [
                  W[14] || (W[14] = e.createElementVNode(
                    "i",
                    { class: "ri-hard-drive-2-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(V.$t("约 {n} MB", { n: s.value.recommend.sizeMb })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  W[15] || (W[15] = e.createElementVNode(
                    "i",
                    { class: "ri-timer-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(V.$t("1 小时录音约 {n} 分钟", { n: s.value.recommend.estMinPerHour })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  W[16] || (W[16] = e.createElementVNode(
                    "i",
                    { class: "ri-shield-check-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(V.$t("全程在本机")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              s.value.recommend.downgradeReason ? (e.openBlock(), e.createElementBlock("p", jf, [
                W[17] || (W[17] = e.createElementVNode(
                  "i",
                  { class: "ri-information-line" },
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
              e.createElementVNode("div", zf, [
                M.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "ss-btn sm",
                  disabled: !!N.value,
                  "data-test": "mm-asr-best-reinstall",
                  onClick: W[3] || (W[3] = (I) => j(s.value.recommend.installIds, !0))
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
                    e.toDisplayString(V.$t("重新下载")),
                    1
                    /* TEXT */
                  )
                ], 8, Pf)) : (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn primary",
                      disabled: !!N.value,
                      "data-test": "mm-asr-best-install",
                      onClick: W[2] || (W[2] = (I) => j(s.value.recommend.installIds))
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
                        e.toDisplayString(V.$t("一键下载")),
                        1
                        /* TEXT */
                      )
                    ], 8, Lf),
                    s.value.recommend.installIds.length > 1 ? (e.openBlock(), e.createElementBlock(
                      "small",
                      Ff,
                      e.toDisplayString(V.$t("会依次下载 SenseVoice（嘈杂片段的兜底）和 FireRedASR2")),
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
          e.createElementVNode("details", Uf, [
            e.createElementVNode(
              "summary",
              null,
              e.toDisplayString(V.$t("全部本机模型与实测对比")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", Of, [
              e.createElementVNode("table", Rf, [
                e.createElementVNode("thead", null, [
                  e.createElementVNode("tr", null, [
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(V.$t("模型")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      qf,
                      e.toDisplayString(V.$t("会议室录音")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      Kf,
                      e.toDisplayString(V.$t("电话音质")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      Hf,
                      e.toDisplayString(V.$t("吴语方言")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      Wf,
                      e.toDisplayString(V.$t("1 小时耗时")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      Gf,
                      e.toDisplayString(V.$t("体积")),
                      1
                      /* TEXT */
                    ),
                    W[18] || (W[18] = e.createElementVNode(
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
                    e.renderList(_.value, (I) => (e.openBlock(), e.createElementBlock("tr", {
                      key: I.key,
                      "data-test": `mm-asr-row-${I.key}`
                    }, [
                      e.createElementVNode("td", null, [
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(I.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(I.note),
                          1
                          /* TEXT */
                        )
                      ]),
                      e.createElementVNode(
                        "td",
                        Jf,
                        e.toDisplayString(I.room),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        Qf,
                        e.toDisplayString(I.phone),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        Zf,
                        e.toDisplayString(I.wu),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        Xf,
                        e.toDisplayString(I.time),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        xf,
                        e.toDisplayString(I.size),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", e1, [
                        I.ready ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createElementVNode(
                              "span",
                              t1,
                              e.toDisplayString(V.$t("已下载")),
                              1
                              /* TEXT */
                            ),
                            I.installId ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "ss-btn sm",
                              disabled: !!N.value,
                              "data-test": `mm-asr-reinstall-${I.key}`,
                              onClick: (G) => j([I.installId], !0)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(N.value === I.installId ? "ri-loader-4-line spin" : "ri-refresh-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(V.$t("重新下载")),
                                1
                                /* TEXT */
                              )
                            ], 8, l1)) : e.createCommentVNode("v-if", !0)
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : I.installId ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "ss-btn sm",
                          disabled: !!N.value,
                          "data-test": `mm-asr-install-${I.key}`,
                          onClick: (G) => j([I.installId])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(N.value === I.installId ? "ri-loader-4-line spin" : "ri-download-2-line")
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createTextVNode(
                            e.toDisplayString(V.$t("下载")),
                            1
                            /* TEXT */
                          )
                        ], 8, n1)) : (e.openBlock(), e.createElementBlock(
                          "small",
                          a1,
                          e.toDisplayString(V.$t("在 设置 → 语音 下载")),
                          1
                          /* TEXT */
                        ))
                      ])
                    ], 8, Yf))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode(
              "p",
              o1,
              e.toDisplayString(V.$t("表中是字错率（越低越准），用同一批带标准答案的录音在本机实测；耗时按这台电脑的配置估算。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("label", s1, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(V.$t("转写时用")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode(
                "select",
                {
                  "onUpdate:modelValue": W[4] || (W[4] = (I) => o.value = I),
                  "data-test": "mm-asr-pref",
                  onChange: W[5] || (W[5] = (I) => d())
                },
                [
                  e.createElementVNode(
                    "option",
                    r1,
                    e.toDisplayString(V.$t("自动（推荐）：装了 FireRedASR2 用它，否则 SenseVoice")),
                    1
                    /* TEXT */
                  ),
                  W[19] || (W[19] = e.createElementVNode(
                    "option",
                    { value: "firered" },
                    "FireRedASR2",
                    -1
                    /* CACHED */
                  )),
                  W[20] || (W[20] = e.createElementVNode(
                    "option",
                    { value: "sensevoice" },
                    "SenseVoice",
                    -1
                    /* CACHED */
                  )),
                  W[21] || (W[21] = e.createElementVNode(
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
                [e.vModelSelect, o.value]
              ])
            ])
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : s.value && D.value === "cloud" ? (e.openBlock(), e.createElementBlock("div", i1, [
        e.createElementVNode("label", c1, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(V.$t("服务商")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "select",
            {
              "onUpdate:modelValue": W[6] || (W[6] = (I) => g.provider = I),
              "data-test": "mm-asr-cloud-provider",
              onChange: U
            },
            [
              e.createElementVNode(
                "option",
                d1,
                e.toDisplayString(V.$t("阿里云百炼 · Qwen3-ASR-Flash（方言好）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "option",
                m1,
                e.toDisplayString(V.$t("硅基流动 · SenseVoice / TeleSpeech 方言")),
                1
                /* TEXT */
              ),
              W[22] || (W[22] = e.createElementVNode(
                "option",
                { value: "openai" },
                "OpenAI",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "option",
                u1,
                e.toDisplayString(V.$t("其他（OpenAI 兼容接口）")),
                1
                /* TEXT */
              )
            ],
            544
            /* NEED_HYDRATION, NEED_PATCH */
          ), [
            [e.vModelSelect, g.provider]
          ])
        ]),
        e.createElementVNode("label", p1, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(V.$t("接口地址")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": W[7] || (W[7] = (I) => g.baseUrl = I),
              type: "url",
              spellcheck: "false",
              placeholder: "https://…/v1",
              "data-test": "mm-asr-cloud-url"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelText, g.baseUrl]
          ])
        ]),
        e.createElementVNode("label", v1, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(V.$t("模型")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": W[8] || (W[8] = (I) => g.model = I),
              type: "text",
              spellcheck: "false",
              list: "mm-asr-models",
              "data-test": "mm-asr-cloud-model"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelText, g.model]
          ]),
          e.createElementVNode("datalist", k1, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(F.value, (I) => (e.openBlock(), e.createElementBlock("option", {
                key: I,
                value: I
              }, null, 8, y1))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ]),
        e.createElementVNode("label", g1, [
          e.createElementVNode("span", null, [
            W[23] || (W[23] = e.createTextVNode(
              "API Key ",
              -1
              /* CACHED */
            )),
            s.value.asr.cloud?.hasKey ? (e.openBlock(), e.createElementBlock(
              "em",
              f1,
              e.toDisplayString(V.$t("已保存")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("span", E1, [
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": W[9] || (W[9] = (I) => g.apiKey = I),
              type: B.value ? "text" : "password",
              autocomplete: "new-password",
              spellcheck: "false",
              placeholder: s.value.asr.cloud?.hasKey ? V.$t("已保存，点右边的眼睛查看") : V.$t("粘贴 API Key"),
              "data-test": "mm-asr-cloud-key"
            }, null, 8, N1), [
              [e.vModelDynamic, g.apiKey]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-asr__eye",
              title: B.value ? V.$t("隐藏") : V.$t("查看"),
              "data-test": "mm-asr-cloud-eye",
              onClick: re
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(B.value ? "ri-eye-off-line" : "ri-eye-line")
                },
                null,
                2
                /* CLASS */
              )
            ], 8, V1)
          ]),
          X.value ? (e.openBlock(), e.createElementBlock(
            "a",
            {
              key: 0,
              class: "ss-link mm-asr__keylink",
              href: "#",
              onClick: e.withModifiers(H, ["prevent"])
            },
            e.toDisplayString(V.$t("去哪拿 API Key")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode("p", $1, [
          W[24] || (W[24] = e.createElementVNode(
            "i",
            { class: "ri-information-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(V.$t("选在线接口后，会议录音会按片段（每段不超过 20 秒）上传到这个服务转写，按服务商的价格计费；认人（声纹）仍在本机。API Key 只加密保存在这台电脑。")),
            1
            /* TEXT */
          )
        ]),
        L.value ? (e.openBlock(), e.createElementBlock(
          "p",
          {
            key: 0,
            class: e.normalizeClass(["ss-note", A.value ? "ok" : "danger"]),
            "data-test": "mm-asr-cloud-test-msg"
          },
          [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(A.value ? "ri-checkbox-circle-line" : "ri-error-warning-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(L.value),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", b1, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: c.value,
            "data-test": "mm-asr-cloud-test",
            onClick: R
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(i.value === "test" ? "ri-loader-4-line spin" : "ri-plug-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(V.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, h1),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: c.value || !g.model.trim() || !(g.apiKey.trim() || s.value.asr.cloud?.hasKey),
            "data-test": "mm-asr-cloud-save",
            onClick: Y
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(i.value === "save" ? "ri-loader-4-line spin" : "ri-save-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(V.$t("保存并使用")),
              1
              /* TEXT */
            )
          ], 8, _1),
          s.value.asr.cloud ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-link",
            disabled: c.value,
            "data-test": "mm-asr-cloud-clear",
            onClick: ae
          }, e.toDisplayString(V.$t("清除在线接口")), 9, B1)) : e.createCommentVNode("v-if", !0)
        ])
      ])) : e.createCommentVNode("v-if", !0),
      N.value && r.value !== null ? (e.openBlock(), e.createElementBlock("div", S1, [
        e.createElementVNode(
          "i",
          {
            style: e.normalizeStyle({ width: `${r.value}%` })
          },
          null,
          4
          /* STYLE */
        )
      ])) : e.createCommentVNode("v-if", !0),
      u.value ? (e.openBlock(), e.createElementBlock(
        "p",
        D1,
        e.toDisplayString(u.value),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0),
      k.value ? (e.openBlock(), e.createElementBlock("p", w1, [
        W[25] || (W[25] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(k.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Zt = /* @__PURE__ */ ce(C1, [["__scopeId", "data-v-aa00b6e5"]]), T1 = {
  class: "mm-sa",
  "data-test": "mm-ai"
}, I1 = { class: "mm-sp__head" }, M1 = {
  key: 0,
  class: "ss-note danger"
}, A1 = { class: "mm-sa__block" }, j1 = { class: "ss-muted" }, z1 = { class: "mm-sa__block" }, L1 = { class: "mm-sa__range" }, F1 = { class: "ss-muted" }, P1 = { class: "mm-sa__block" }, U1 = { class: "ss-field" }, O1 = ["placeholder"], R1 = { class: "ss-field" }, q1 = ["placeholder"], K1 = { class: "ss-field" }, H1 = ["placeholder"], W1 = { class: "ss-actions" }, G1 = ["disabled"], Y1 = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsAi",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(n, { emit: v }) {
    const l = n, m = v, f = ue.useNotificationStore(), s = e.ref(!1), a = e.ref(""), c = e.reactive({ voiceprintThreshold: 0.55, planPrompt: "", summaryPrompt: "", organizePrompt: "" });
    function i(r) {
      const E = r.ai ?? { voiceprintThreshold: 0.55 };
      return {
        voiceprintThreshold: Number.isFinite(E.voiceprintThreshold) ? E.voiceprintThreshold : 0.55,
        planPrompt: E.planPrompt ?? "",
        summaryPrompt: E.summaryPrompt ?? "",
        organizePrompt: E.organizePrompt ?? ""
      };
    }
    const k = e.computed(() => JSON.stringify(i(l.settings)) !== JSON.stringify({ ...c, voiceprintThreshold: Number(c.voiceprintThreshold) }));
    function N() {
      Object.assign(c, i(l.settings));
    }
    e.watch(() => l.settings, N, { immediate: !0 });
    async function u() {
      s.value = !0, a.value = "";
      try {
        const r = Math.max(0, Math.min(1, Number(c.voiceprintThreshold) || 0.55)), E = {
          voiceprintThreshold: Math.round(r * 100) / 100,
          // 空串 = 用内置（不用 undefined：JSON 往返会丢字段，主进程深合并时清不掉旧提示词）
          planPrompt: c.planPrompt.trim(),
          summaryPrompt: c.summaryPrompt.trim(),
          organizePrompt: c.organizePrompt.trim()
        }, D = await J("settings.save", { patch: { ai: E } });
        f.success(t.t("AI 能力配置已保存")), m("saved", D);
      } catch (r) {
        a.value = le.errorMessage(r);
      } finally {
        s.value = !1;
      }
    }
    return (r, E) => (e.openBlock(), e.createElementBlock("div", T1, [
      e.createElementVNode("header", I1, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(r.$t("AI 能力配置")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(r.$t("转写、声纹识别、执行方案和总结报告用到的 AI。文字类 AI 用你在应用里选的模型；模型不可用时都有确定性兜底，流程不会断。报告里的数字由系统计算，模型只写叙述。")),
            1
            /* TEXT */
          )
        ])
      ]),
      a.value ? (e.openBlock(), e.createElementBlock("p", M1, [
        E[4] || (E[4] = e.createElementVNode(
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
      e.createElementVNode("section", A1, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(r.$t("转写")),
          1
          /* TEXT */
        ),
        e.createVNode(Zt),
        e.createElementVNode(
          "p",
          j1,
          e.toDisplayString(r.$t("录音和录屏都按停顿切片后逐段转写；文字记录（txt / docx / srt / vtt 等）跳过转写。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", z1, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(r.$t("声纹识别")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", L1, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(r.$t("相似度下限")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": E[0] || (E[0] = (D) => c.voiceprintThreshold = D),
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
              c.voiceprintThreshold,
              void 0,
              { number: !0 }
            ]
          ]),
          e.createElementVNode(
            "b",
            null,
            e.toDisplayString(Number(c.voiceprintThreshold).toFixed(2)),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode(
          "p",
          F1,
          e.toDisplayString(r.$t("只和本场参会人的声纹比对；低于下限的发言人留给主持人试听后指认。调高更严（指认更多），调低更松（可能认错）。默认 0.55。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", P1, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(r.$t("提示词")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(r.$t("留空 = 用内置提示词")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", U1, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(r.$t("纪要整理（按议题 / 时间线整理、识别决议、3 行摘要）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": E[1] || (E[1] = (D) => c.organizePrompt = D),
            rows: "4",
            placeholder: r.$t("留空使用内置")
          }, null, 8, O1), [
            [e.vModelText, c.organizePrompt]
          ])
        ]),
        e.createElementVNode("label", R1, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(r.$t("执行方案（从决议拆任务：每项一个责任部门、执行事项、交付标准、建议完成时间）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": E[2] || (E[2] = (D) => c.planPrompt = D),
            rows: "4",
            placeholder: r.$t("留空使用内置")
          }, null, 8, q1), [
            [e.vModelText, c.planPrompt]
          ])
        ]),
        e.createElementVNode("label", K1, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(r.$t("项目总结（概况、关键决策、任务完成情况、变更与裁决记录）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": E[3] || (E[3] = (D) => c.summaryPrompt = D),
            rows: "4",
            placeholder: r.$t("留空使用内置")
          }, null, 8, H1), [
            [e.vModelText, c.summaryPrompt]
          ])
        ])
      ]),
      e.createElementVNode("div", W1, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: s.value || !k.value,
          "data-test": "mm-ai-save",
          onClick: u
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(s.value ? "ri-loader-4-line spin" : "ri-save-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(r.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, G1),
        k.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: N
          },
          e.toDisplayString(r.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), J1 = /* @__PURE__ */ ce(Y1, [["__scopeId", "data-v-4bd27b96"]]), Q1 = {
  class: "mm-pf",
  "data-test": "mm-push-failed"
}, Z1 = { class: "mm-pf__head" }, X1 = ["disabled", "title"], x1 = { class: "ss-muted" }, eE = {
  key: 1,
  class: "ss-note danger"
}, tE = {
  key: 2,
  class: "mm-pf__empty"
}, lE = {
  key: 3,
  class: "ss-table-wrap"
}, nE = { class: "ss-table" }, aE = { class: "num" }, oE = ["data-test"], sE = { class: "nowrap" }, rE = { class: "nowrap" }, iE = { class: "mm-pf__err" }, cE = { class: "num" }, dE = ["disabled", "data-test", "onClick"], mE = {
  key: 4,
  class: "ss-muted"
}, uE = /* @__PURE__ */ e.defineComponent({
  __name: "PushFailedList",
  setup(n) {
    const v = e.ref([]), l = e.ref(0), m = e.ref(!1), f = e.ref(""), s = e.ref(""), a = e.ref(null), c = e.computed(() => !!ie.value?.pushChannel || !!ie.value?.wecomConnected);
    async function i() {
      try {
        const u = await J("notice.push.failed");
        v.value = u?.items ?? [], l.value = u?.total ?? 0, s.value = "";
      } catch (u) {
        s.value = le.errorMessage(u);
      } finally {
        m.value = !0;
      }
    }
    async function k(u) {
      f.value = u || "all", s.value = "", a.value = null;
      try {
        a.value = await J("notice.push.retry", u ? { ids: [u] } : { all: !0 }), await Promise.all([i(), ve().catch(() => null)]);
      } catch (r) {
        s.value = le.errorMessage(r);
      } finally {
        f.value = "";
      }
    }
    let N = null;
    return e.onMounted(() => {
      i(), N = Ce((u) => {
        u.type === "changed" && u.scope === "notice" && !f.value && i();
      });
    }), e.onBeforeUnmount(() => N?.()), (u, r) => (e.openBlock(), e.createElementBlock("section", Q1, [
      e.createElementVNode("div", Z1, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(u.$t("推送失败记录")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(u.$t("{n} 条", { n: l.value })),
            1
            /* TEXT */
          )
        ]),
        r[1] || (r[1] = e.createElementVNode(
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
          disabled: !!f.value || !c.value,
          title: c.value ? "" : u.$t("先配置并连接企业微信"),
          "data-test": "mm-push-retry-all",
          onClick: r[0] || (r[0] = (E) => k())
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(f.value === "all" ? "ri-loader-4-line spin" : "ri-send-plane-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(u.$t("全部重发")),
            1
            /* TEXT */
          )
        ], 8, X1)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createElementVNode(
        "p",
        x1,
        e.toDisplayString(u.$t("企微卡片没发出去的通知（系统内消息中心照常有）。常见原因：手机页服务没开、接收人不在企微应用可见范围。处理好原因后再重发。")),
        1
        /* TEXT */
      ),
      a.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 0,
          class: e.normalizeClass(["ss-note", a.value.failed ? "danger" : "ok"]),
          "data-test": "mm-push-result"
        },
        [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(a.value.failed ? "ri-error-warning-line" : "ri-checkbox-circle-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(u.$t("重发成功 {a} 条，仍失败 {b} 条", { a: a.value.sent, b: a.value.failed })),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      s.value ? (e.openBlock(), e.createElementBlock("p", eE, [
        r[2] || (r[2] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(s.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      !v.value.length && m.value ? (e.openBlock(), e.createElementBlock(
        "p",
        tE,
        e.toDisplayString(u.$t("没有发送失败的通知")),
        1
        /* TEXT */
      )) : v.value.length ? (e.openBlock(), e.createElementBlock("div", lE, [
        e.createElementVNode("table", nE, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(u.$t("时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(u.$t("接收人")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(u.$t("通知")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(u.$t("失败原因")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                aE,
                e.toDisplayString(u.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(v.value, (E) => (e.openBlock(), e.createElementBlock("tr", {
                key: E.id,
                "data-test": `mm-push-row-${E.id}`
              }, [
                e.createElementVNode(
                  "td",
                  sE,
                  e.toDisplayString(e.unref(we)(E.at)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  rE,
                  e.toDisplayString(E.toName),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(E.title),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  iE,
                  e.toDisplayString(E.error),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", cE, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !!f.value || !c.value,
                    "data-test": `mm-push-retry-${E.id}`,
                    onClick: (D) => k(E.id)
                  }, e.toDisplayString(f.value === E.id ? u.$t("发送中…") : u.$t("重发")), 9, dE)
                ])
              ], 8, oE))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ])) : e.createCommentVNode("v-if", !0),
      l.value > v.value.length ? (e.openBlock(), e.createElementBlock(
        "small",
        mE,
        e.toDisplayString(u.$t("只列出最近 {n} 条", { n: v.value.length })),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), pE = /* @__PURE__ */ ce(uE, [["__scopeId", "data-v-f0a4a0e3"]]), vE = {
  class: "mm-sw",
  "data-test": "mm-wecom"
}, kE = { class: "mm-sp__head" }, yE = {
  key: 0,
  class: "ss-note danger"
}, gE = { class: "mm-sw__form" }, fE = { class: "ss-grid" }, EE = { class: "ss-field" }, NE = { class: "ss-field" }, VE = { class: "ss-field" }, $E = {
  key: 0,
  class: "mm-sw__set"
}, bE = { class: "mm-sw__secret" }, hE = ["type", "placeholder"], _E = ["title", "disabled"], BE = { class: "ss-field" }, SE = ["placeholder"], DE = { class: "ss-muted" }, wE = { class: "ss-actions" }, CE = ["disabled"], TE = ["disabled"], IE = {
  class: "mm-sw__form",
  "data-test": "mm-webhook"
}, ME = { class: "mm-sw__h" }, AE = { class: "mm-sw__steps" }, jE = { class: "ss-field" }, zE = {
  key: 0,
  class: "mm-sw__set",
  "data-test": "mm-webhook-set"
}, LE = ["placeholder"], FE = { class: "ss-muted" }, PE = { class: "ss-actions" }, UE = ["disabled"], OE = ["disabled"], RE = ["disabled"], qE = { class: "mm-sw__events" }, KE = { class: "ss-table-wrap" }, HE = { class: "ss-table" }, WE = { class: "num" }, GE = { class: "wrap" }, YE = { class: "wrap" }, JE = { class: "ss-muted" }, QE = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsWecom",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(n, { emit: v }) {
    const l = n, m = v, f = t.t("标题 + 摘要 + 按钮"), s = [
      { event: t.t("发言待确认 / 未确认催办"), to: t.t("发言人"), card: f },
      { event: t.t("纪要待终审"), to: t.t("主持人"), card: f },
      { event: t.t("正式纪要已生成"), to: t.t("参会人"), card: t.t("会议主题 + 3 行摘要") },
      { event: t.t("执行方案待确认"), to: t.t("任务负责人"), card: t.t("任务名 + 截止") },
      { event: t.t("新任务待接收"), to: t.t("部门负责人"), card: t.t("任务名 + 截止") },
      { event: t.t("进度更新 / 到期 / 逾期提醒"), to: t.t("部门负责人（逾期同时通知任务负责人）"), card: f },
      { event: t.t("任务进度有更新 / 任务已完成"), to: t.t("任务负责人（可多位，每位都发）"), card: t.t("任务名 + 进度 / 说明") },
      { event: t.t("异议待复核"), to: t.t("任务负责人"), card: f },
      { event: t.t("调整后方案待确认"), to: t.t("部门负责人"), card: t.t("任务名 + 截止") },
      { event: t.t("待裁决"), to: t.t("项目负责人"), card: f },
      { event: t.t("裁决结果"), to: t.t("任务负责人、部门负责人"), card: f },
      { event: t.t("进度汇总报告"), to: t.t("任务负责人、项目负责人"), card: t.t("完成率 + 逾期数") },
      { event: t.t("总结报告待审核"), to: t.t("项目负责人"), card: f },
      { event: t.t("项目已归档"), to: t.t("项目成员"), card: t.t("项目已归档") }
    ], a = Te.useDialog(), c = ue.useNotificationStore(), i = e.ref(!1), k = e.ref(""), N = e.ref(""), u = e.ref(null), r = e.reactive({ corpId: "", agentId: "", secret: "", cardBaseUrl: "" }), E = e.computed(() => !!ie.value?.wecomConnected), D = e.computed(() => ie.value?.pushChannel ?? (E.value ? "app" : null)), o = e.ref(""), g = e.ref(!1);
    async function B() {
      if (!g.value && !r.secret && l.settings.wecom.hasSecret)
        try {
          const _ = await J("wecom.secret.reveal");
          r.secret = _?.secret || "";
        } catch (_) {
          N.value = le.errorMessage(_);
          return;
        }
      g.value = !g.value;
    }
    const L = e.ref(null), A = e.computed(() => !r.corpId.trim() && !r.agentId.trim()), C = e.computed(() => A.value ? !!(l.settings.wecom.corpId || l.settings.wecom.agentId || l.settings.wecom.hasSecret) : !!r.corpId.trim() && !!r.agentId.trim() && (l.settings.wecom.hasSecret || !!r.secret));
    e.watch(() => l.settings.wecom, (_) => {
      Object.assign(r, { corpId: _?.corpId ?? "", agentId: _?.agentId ?? "", secret: r.secret, cardBaseUrl: _?.cardBaseUrl ?? "" });
    }, { immediate: !0 });
    async function T() {
      if (!(A.value && !await a.confirm({
        title: t.t("断开企微"),
        message: t.t("清空企微配置后，通讯录不再从企微同步，通知只进系统内消息中心。确定吗？"),
        danger: !0
      }))) {
        i.value = !0, k.value = "save", N.value = "", u.value = null;
        try {
          const _ = { corpId: r.corpId.trim(), agentId: r.agentId.trim(), cardBaseUrl: r.cardBaseUrl.trim() };
          r.secret && (_.secret = r.secret), await J("wecom.save", _), A.value && (r.secret = "", g.value = !1), c.success(A.value ? t.t("已断开企微") : t.t("企微配置已保存")), m("saved"), await ve().catch(() => null);
        } catch (_) {
          N.value = le.errorMessage(_);
        } finally {
          i.value = !1, k.value = "";
        }
      }
    }
    async function F(_, b) {
      i.value = !0, k.value = _, N.value = "", L.value = null;
      try {
        await b();
      } catch (q) {
        L.value = { ok: !1, error: le.errorMessage(q) };
      } finally {
        i.value = !1, k.value = "";
      }
    }
    function X() {
      return F("hook", async () => {
        await J("wecom.webhook.save", { url: o.value.trim() }), o.value = "", c.success(t.t("群机器人已保存")), m("saved"), await ve().catch(() => null);
      });
    }
    function M() {
      return F("hookTest", async () => {
        const _ = await J("wecom.webhook.test");
        L.value = { ok: !!_?.ok, error: _?.error };
      });
    }
    async function z() {
      await a.confirm({ title: t.t("移除群机器人"), message: t.t("移除后通知不再发到企微群（自建应用照常）。确定吗？"), danger: !0 }) && await F("hook", async () => {
        await J("wecom.webhook.save", { url: "" }), c.success(t.t("已移除群机器人")), m("saved"), await ve().catch(() => null);
      });
    }
    async function y() {
      i.value = !0, k.value = "test", N.value = "", u.value = null;
      try {
        const _ = await J("wecom.test");
        u.value = { ok: !!_?.ok, error: _?.error }, await ve().catch(() => null);
      } catch (_) {
        u.value = { ok: !1, error: le.errorMessage(_) };
      } finally {
        i.value = !1, k.value = "";
      }
    }
    return (_, b) => (e.openBlock(), e.createElementBlock("div", vE, [
      e.createElementVNode("header", kE, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(_.$t("消息推送")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(_.$t("配置企业微信自建应用后，通讯录真实同步、14 类通知以卡片推到企微；没配置时用演示组织，通知只进系统内消息中心。卡片只放标题、摘要和按钮，长文在系统内看。")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(_.$t("配不了自建应用（要 CorpID、Secret 和企业可信 IP）时，可以只配一个「企微群机器人」：通知发到一个企微群里并点名提醒相关的人，见下方。")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode(
          "span",
          {
            class: e.normalizeClass(["ss-chip", D.value ? "ok" : "warn"]),
            "data-test": "mm-wecom-state"
          },
          e.toDisplayString(D.value === "app" ? _.$t("企微已连接") : D.value === "webhook" ? _.$t("群机器人已连接") : _.$t("未连接企微")),
          3
          /* TEXT, CLASS */
        )
      ]),
      N.value ? (e.openBlock(), e.createElementBlock("p", yE, [
        b[8] || (b[8] = e.createElementVNode(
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
      u.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 1,
          class: e.normalizeClass(["ss-note", u.value.ok ? "ok" : "danger"]),
          "data-test": "mm-wecom-test-result"
        },
        [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(u.value.ok ? "ri-checkbox-circle-line" : "ri-error-warning-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(u.value.ok ? _.$t("连接正常") : u.value.error || _.$t("连接失败")),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", gE, [
        e.createElementVNode("div", fE, [
          e.createElementVNode("label", EE, [
            b[9] || (b[9] = e.createElementVNode(
              "span",
              null,
              "CorpID",
              -1
              /* CACHED */
            )),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": b[0] || (b[0] = (q) => r.corpId = q),
                type: "text",
                autocomplete: "off",
                spellcheck: "false",
                "data-test": "mm-wecom-corp"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, r.corpId]
            ])
          ]),
          e.createElementVNode("label", NE, [
            b[10] || (b[10] = e.createElementVNode(
              "span",
              null,
              "AgentID",
              -1
              /* CACHED */
            )),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": b[1] || (b[1] = (q) => r.agentId = q),
                type: "text",
                autocomplete: "off",
                spellcheck: "false",
                "data-test": "mm-wecom-agent"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, r.agentId]
            ])
          ]),
          e.createElementVNode("label", VE, [
            e.createElementVNode("span", null, [
              b[11] || (b[11] = e.createTextVNode(
                "Secret ",
                -1
                /* CACHED */
              )),
              n.settings.wecom.hasSecret ? (e.openBlock(), e.createElementBlock(
                "em",
                $E,
                e.toDisplayString(_.$t("已配置")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("span", bE, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": b[2] || (b[2] = (q) => r.secret = q),
                type: g.value ? "text" : "password",
                autocomplete: "new-password",
                spellcheck: "false",
                placeholder: n.settings.wecom.hasSecret ? _.$t("已保存，点右边的眼睛查看") : _.$t("应用的 Secret"),
                "data-test": "mm-wecom-secret"
              }, null, 8, hE), [
                [e.vModelDynamic, r.secret]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-sw__eye",
                title: g.value ? _.$t("隐藏") : _.$t("查看"),
                disabled: i.value,
                "data-test": "mm-wecom-secret-eye",
                onClick: B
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
              ], 8, _E)
            ])
          ])
        ]),
        e.createElementVNode("label", BE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(_.$t("卡片跳转地址前缀")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": b[3] || (b[3] = (q) => r.cardBaseUrl = q),
            type: "url",
            placeholder: _.$t("留空 = 用手机页服务的局域网地址，如 http://192.168.1.10:8260"),
            spellcheck: "false",
            "data-test": "mm-wecom-base"
          }, null, 8, SE), [
            [e.vModelText, r.cardBaseUrl]
          ])
        ]),
        e.createElementVNode(
          "p",
          DE,
          e.toDisplayString(_.$t("Secret 只保存在本机（系统加密存储），不会显示出来。卡片按钮会跳到「前缀 + 每人专属链接」，员工手机要能访问这个地址（同一局域网或可信域名）。CorpID 和 AgentID 都清空后保存 = 断开企微。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("div", wE, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: i.value || !C.value,
            "data-test": "mm-wecom-save",
            onClick: T
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(i.value && k.value === "save" ? "ri-loader-4-line spin" : "ri-save-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(_.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, CE),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: i.value || !n.settings.wecom.hasSecret && !E.value,
            "data-test": "mm-wecom-test",
            onClick: y
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(i.value && k.value === "test" ? "ri-loader-4-line spin" : "ri-plug-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(_.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, TE),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-profile",
            onClick: b[4] || (b[4] = (q) => e.unref(Ee)(e.unref(_e).profile))
          }, [
            e.createTextVNode(
              e.toDisplayString(_.$t("打开企微·我的企业")) + " ",
              1
              /* TEXT */
            ),
            b[12] || (b[12] = e.createElementVNode(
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
            onClick: b[5] || (b[5] = (q) => e.unref(Ee)(e.unref(_e).apps))
          }, [
            e.createTextVNode(
              e.toDisplayString(_.$t("打开企微·应用管理")) + " ",
              1
              /* TEXT */
            ),
            b[13] || (b[13] = e.createElementVNode(
              "i",
              { class: "ri-external-link-line" },
              null,
              -1
              /* CACHED */
            ))
          ])
        ])
      ]),
      e.createElementVNode("section", IE, [
        e.createElementVNode("h4", ME, [
          e.createTextVNode(
            e.toDisplayString(_.$t("企微群机器人")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(_.$t("没有自建应用时用：通知发到一个企微群里，并点名提醒要处理的人")),
            1
            /* TEXT */
          ),
          b[15] || (b[15] = e.createTextVNode()),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-webhook-doc",
            onClick: b[6] || (b[6] = (q) => e.unref(Ee)(e.unref(_e).webhookDoc))
          }, [
            e.createTextVNode(
              e.toDisplayString(_.$t("查看企微官方说明")) + " ",
              1
              /* TEXT */
            ),
            b[14] || (b[14] = e.createElementVNode(
              "i",
              { class: "ri-external-link-line" },
              null,
              -1
              /* CACHED */
            ))
          ])
        ]),
        e.createElementVNode("ol", AE, [
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(_.$t("在企业微信里打开要接收通知的内部群，点右上角「…」")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(_.$t("选「消息推送」（旧版叫「群机器人」）→「添加」→ 新建一个，名字可以叫「会议助手」")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(_.$t("复制生成的 Webhook 地址，粘贴到下面保存，再点「测试发送」看群里有没有收到")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", jE, [
          e.createElementVNode("span", null, [
            e.createTextVNode(
              e.toDisplayString(_.$t("Webhook 地址")) + " ",
              1
              /* TEXT */
            ),
            n.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock(
              "em",
              zE,
              e.toDisplayString(_.$t("已配置")) + " " + e.toDisplayString(n.settings.wecom.webhookMasked),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": b[7] || (b[7] = (q) => o.value = q),
            type: "password",
            autocomplete: "off",
            spellcheck: "false",
            placeholder: n.settings.wecom.hasWebhook ? _.$t("已配置，要换地址再粘贴") : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
            "data-test": "mm-webhook-url"
          }, null, 8, LE), [
            [e.vModelText, o.value]
          ])
        ]),
        e.createElementVNode(
          "p",
          FE,
          e.toDisplayString(_.$t("地址里的 key 等于发消息的凭据，只保存在本机（系统加密存储），不会显示出来。配了自建应用时通知发给个人，群机器人不再发。群消息里的按钮不带个人令牌：手机上打开过自己专属链接的人点了能直接进入。每个机器人每分钟最多发 20 条，同一事件的几个人合成一条。")),
          1
          /* TEXT */
        ),
        L.value ? (e.openBlock(), e.createElementBlock(
          "p",
          {
            key: 0,
            class: e.normalizeClass(["ss-note", L.value.ok ? "ok" : "danger"]),
            "data-test": "mm-webhook-result"
          },
          [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(L.value.ok ? "ri-checkbox-circle-line" : "ri-error-warning-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(L.value.ok ? _.$t("已发到群里，请到企微群里看一眼") : L.value.error || _.$t("发送失败")),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", PE, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: i.value || !o.value.trim(),
            "data-test": "mm-webhook-save",
            onClick: X
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(i.value && k.value === "hook" ? "ri-loader-4-line spin" : "ri-save-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(_.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, UE),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: i.value || !n.settings.wecom.hasWebhook,
            "data-test": "mm-webhook-test",
            onClick: M
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(i.value && k.value === "hookTest" ? "ri-loader-4-line spin" : "ri-send-plane-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(_.$t("测试发送")),
              1
              /* TEXT */
            )
          ], 8, OE),
          n.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-btn",
            disabled: i.value,
            "data-test": "mm-webhook-remove",
            onClick: z
          }, [
            b[16] || (b[16] = e.createElementVNode(
              "i",
              { class: "ri-delete-bin-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(_.$t("移除")),
              1
              /* TEXT */
            )
          ], 8, RE)) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      e.createVNode(pE),
      e.createElementVNode("section", qE, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(_.$t("14 类通知")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(_.$t("只发提醒，不改任何状态")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", KE, [
          e.createElementVNode("table", HE, [
            e.createElementVNode("thead", null, [
              e.createElementVNode("tr", null, [
                b[17] || (b[17] = e.createElementVNode(
                  "th",
                  null,
                  "#",
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(_.$t("事件")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(_.$t("接收人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(_.$t("卡片内容")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode("tbody", null, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(s, (q, O) => e.createElementVNode("tr", { key: O }, [
                  e.createElementVNode(
                    "td",
                    WE,
                    e.toDisplayString(O + 1),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(q.event),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    GE,
                    e.toDisplayString(q.to),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    YE,
                    e.toDisplayString(q.card),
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
          JE,
          e.toDisplayString(_.$t("提醒周期（发言确认超时、到期提前、进度跟踪、周报）在「参数设置」里改。")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), ZE = /* @__PURE__ */ ce(QE, [["__scopeId", "data-v-c940056b"]]), XE = {
  adminIds: [],
  projectCreatorIds: [],
  confirmTimeoutHours: 24,
  dueRemindDays: 1,
  trackCycleDays: 7,
  reportCycleDays: 7,
  wecom: { corpId: "", agentId: "", hasSecret: !1 },
  // 声纹认人门槛：2026-11-16 用真实 67 分钟会议录音实测，同一会议室不同人之间余弦最高 0.53、本人 0.67~0.77，取 0.55
  ai: { asr: "local", voiceprintThreshold: 0.55 }
}, xE = {
  class: "mm-spa",
  "data-test": "mm-params"
}, eN = { class: "mm-sp__head" }, tN = {
  key: 0,
  class: "ss-note danger"
}, lN = { class: "mm-spa__list" }, nN = { class: "mm-spa__num" }, aN = ["onUpdate:modelValue", "min", "max", "aria-label", "data-test"], oN = {
  key: 1,
  class: "ss-note warn"
}, sN = { class: "ss-actions" }, rN = ["disabled"], iN = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsParams",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(n, { emit: v }) {
    const l = [
      { key: "confirmTimeoutHours", title: t.t("发言确认超时"), hint: t.t("发言人超过这么久没确认，就催办一次（不改状态）"), unit: t.t("小时"), min: 1, max: 720 },
      { key: "dueRemindDays", title: t.t("到期提前提醒"), hint: t.t("任务截止前几天提醒部门负责人"), unit: t.t("天"), min: 0, max: 30 },
      { key: "trackCycleDays", title: t.t("进度跟踪周期"), hint: t.t("多久提醒部门负责人更新一次进度"), unit: t.t("天"), min: 1, max: 90 },
      { key: "reportCycleDays", title: t.t("周报周期"), hint: t.t("多久给任务负责人和项目负责人发一份进度汇总报告"), unit: t.t("天"), min: 1, max: 90 }
    ], m = n, f = v, s = ue.useNotificationStore(), a = e.ref(!1), c = e.ref(""), i = e.reactive({ confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7 }), k = e.computed(() => l.some((D) => Number(i[D.key]) !== m.settings[D.key])), N = e.computed(() => {
      for (const D of l) {
        const o = Number(i[D.key]);
        if (!Number.isInteger(o) || o < D.min || o > D.max) return t.t("「{t}」要填 {a}～{b} 之间的整数", { t: D.title, a: D.min, b: D.max });
      }
      return "";
    });
    function u() {
      for (const D of l) i[D.key] = m.settings[D.key];
    }
    function r() {
      for (const D of l) i[D.key] = XE[D.key];
    }
    e.watch(() => m.settings, u, { immediate: !0 });
    async function E() {
      a.value = !0, c.value = "";
      try {
        const D = Object.fromEntries(l.map((g) => [g.key, Number(i[g.key])])), o = await J("settings.save", { patch: D });
        s.success(t.t("参数已保存")), f("saved", o);
      } catch (D) {
        c.value = le.errorMessage(D);
      } finally {
        a.value = !1;
      }
    }
    return (D, o) => (e.openBlock(), e.createElementBlock("div", xE, [
      e.createElementVNode("header", eN, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(D.$t("参数设置")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(D.$t("催办与提醒周期。提醒只推消息，不改任何状态；逾期是任务上的标记，不是状态。")),
            1
            /* TEXT */
          )
        ])
      ]),
      c.value ? (e.openBlock(), e.createElementBlock("p", tN, [
        o[0] || (o[0] = e.createElementVNode(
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
      e.createElementVNode("ul", lN, [
        (e.openBlock(), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(l, (g) => e.createElementVNode("li", {
            key: g.key
          }, [
            e.createElementVNode("div", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(g.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(g.hint),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("label", nN, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": (B) => i[g.key] = B,
                type: "number",
                min: g.min,
                max: g.max,
                step: "1",
                "aria-label": g.title,
                "data-test": `mm-param-${g.key}`
              }, null, 8, aN), [
                [
                  e.vModelText,
                  i[g.key],
                  void 0,
                  { number: !0 }
                ]
              ]),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(g.unit),
                1
                /* TEXT */
              )
            ])
          ])),
          64
          /* STABLE_FRAGMENT */
        ))
      ]),
      N.value ? (e.openBlock(), e.createElementBlock("p", oN, [
        o[1] || (o[1] = e.createElementVNode(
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
      e.createElementVNode("div", sN, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: a.value || !k.value || !!N.value,
          "data-test": "mm-params-save",
          onClick: E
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
            e.toDisplayString(D.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, rN),
        k.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: u
          },
          e.toDisplayString(D.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-link",
            onClick: r
          },
          e.toDisplayString(D.$t("恢复默认")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), cN = /* @__PURE__ */ ce(iN, [["__scopeId", "data-v-ae3507ae"]]), dN = {
  class: "mm-sm",
  "data-test": "mm-mobile-settings"
}, mN = { class: "mm-sp__head" }, uN = {
  key: 0,
  class: "ss-note danger"
}, pN = { class: "mm-sm__svc" }, vN = { class: "mm-sm__addr" }, kN = {
  key: 0,
  class: "mono"
}, yN = {
  key: 1,
  class: "muted"
}, gN = { class: "ss-muted" }, fN = { class: "mm-sm__tools" }, EN = { class: "mm-sm__qr" }, NN = { class: "mm-search" }, VN = ["placeholder", "aria-label"], $N = { class: "ss-table-wrap" }, bN = { class: "ss-table" }, hN = { class: "num" }, _N = { key: 0 }, BN = {
  colspan: "4",
  class: "mm-sm__empty"
}, SN = { class: "mm-sm__link" }, DN = { class: "mono" }, wN = ["src", "alt"], CN = {
  key: 1,
  class: "ss-muted"
}, TN = { class: "num" }, IN = ["disabled", "title", "data-test", "onClick"], MN = ["disabled", "data-test", "onClick"], AN = { class: "mm-sm__foot" }, jN = ["aria-label"], zN = ["disabled", "aria-label"], LN = ["onClick"], FN = ["disabled", "aria-label"], PN = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsMobile",
  props: {
    people: {},
    depts: {}
  },
  setup(n) {
    const v = n, l = Te.useDialog(), m = ue.useNotificationStore(), f = e.ref({ running: !!ie.value?.mobile.running, url: ie.value?.mobile.url }), s = e.ref(""), a = e.ref(""), c = e.ref(""), i = e.ref(1), k = e.ref(!1), N = e.reactive({}), u = e.reactive({}), r = (C) => v.depts.find((T) => T.id === C)?.name || "", E = e.computed(() => v.people.filter((C) => !C.left && bt(C, r(C.deptId), c.value))), D = e.computed(() => Kt(E.value, i.value, 10));
    e.watch(c, () => {
      i.value = 1;
    });
    async function o() {
      try {
        const C = await J("mobile.status");
        C && (f.value = { running: !!C.running, url: C.url });
      } catch (C) {
        a.value = le.errorMessage(C);
      }
    }
    async function g(C) {
      !N[C] || u[C] || (u[C] = await Ot.toDataURL(N[C], { margin: 1, width: 240 }).catch(() => ""));
    }
    async function B(C) {
      s.value = C.id, a.value = "";
      try {
        if (!N[C.id]) {
          const T = at(await J("mobile.link", { personId: C.id }));
          if (!T) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          N[C.id] = T;
        }
        k.value && await g(C.id), await ot(N[C.id]) && m.success(t.t("已复制 {name} 的专属链接", { name: C.name }));
      } catch (T) {
        a.value = le.errorMessage(T);
      } finally {
        s.value = "";
      }
    }
    async function L(C) {
      if (await l.confirm({
        title: t.t("重置专属链接"),
        message: t.t("重置后 {name} 的旧链接立即失效（包括已发出的企微卡片按钮），需要把新链接重新发给本人。确定吗？", { name: C.name }),
        danger: !0,
        confirmLabel: t.t("重置")
      })) {
        s.value = C.id, a.value = "";
        try {
          const F = at(await J("mobile.link", { personId: C.id, reset: !0 }));
          if (!F) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          N[C.id] = F, delete u[C.id], k.value && await g(C.id), m.success(t.t("已重置 {name} 的专属链接", { name: C.name }));
        } catch (F) {
          a.value = le.errorMessage(F);
        } finally {
          s.value = "";
        }
      }
    }
    e.watch(k, (C) => {
      C && Object.keys(N).forEach((T) => {
        g(T);
      });
    });
    let A = null;
    return e.onMounted(() => {
      o(), A = Ce((C) => {
        C.type === "mobile" && (f.value = { running: C.running, url: C.url }, C.running || (Object.keys(N).forEach((T) => delete N[T]), Object.keys(u).forEach((T) => delete u[T])));
      });
    }), e.onBeforeUnmount(() => A?.()), (C, T) => (e.openBlock(), e.createElementBlock("div", dN, [
      e.createElementVNode("header", mN, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(C.$t("手机端")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(C.$t("在本机开一个手机页服务，同一局域网里的手机用浏览器打开。每个人一个带令牌的专属链接（等同企微免登），功能与电脑端一致，另有声纹采集页；企微卡片的按钮也跳到这里。")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode(
          "span",
          {
            class: e.normalizeClass(["ss-chip", f.value.running ? "ok" : ""]),
            "data-test": "mm-mobile-settings-state"
          },
          e.toDisplayString(f.value.running ? C.$t("运行中") : C.$t("未开启")),
          3
          /* TEXT, CLASS */
        )
      ]),
      a.value ? (e.openBlock(), e.createElementBlock("p", uN, [
        T[5] || (T[5] = e.createElementVNode(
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
      e.createElementVNode("section", pN, [
        e.createElementVNode("div", vN, [
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(C.$t("局域网地址")),
            1
            /* TEXT */
          ),
          f.value.running && f.value.url ? (e.openBlock(), e.createElementBlock(
            "b",
            kN,
            e.toDisplayString(f.value.url),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock(
            "b",
            yN,
            e.toDisplayString(C.$t("服务未开启")),
            1
            /* TEXT */
          ))
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn",
          "data-test": "mm-mobile-goto-home",
          onClick: T[0] || (T[0] = (F) => e.unref(Ne)("home"))
        }, [
          T[6] || (T[6] = e.createElementVNode(
            "i",
            { class: "ri-home-4-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(C.$t("到首页开关服务、扫码")),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode(
        "p",
        gN,
        e.toDisplayString(C.$t("专属链接只发给本人，泄露了可以让管理员重置。")),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", fN, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(C.$t("每人专属链接")),
          1
          /* TEXT */
        ),
        T[8] || (T[8] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", EN, [
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": T[1] || (T[1] = (F) => k.value = F),
              type: "checkbox",
              "data-test": "mm-mobile-qr"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelCheckbox, k.value]
          ]),
          e.createTextVNode(
            e.toDisplayString(C.$t("同时显示二维码")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", NN, [
          T[7] || (T[7] = e.createElementVNode(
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
            "onUpdate:modelValue": T[2] || (T[2] = (F) => c.value = F),
            type: "search",
            placeholder: C.$t("搜索员工"),
            "aria-label": C.$t("搜索员工")
          }, null, 8, VN), [
            [e.vModelText, c.value]
          ])
        ])
      ]),
      e.createElementVNode("div", $N, [
        e.createElementVNode("table", bN, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(C.$t("员工")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(C.$t("部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(C.$t("专属链接")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                hN,
                e.toDisplayString(C.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            D.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", _N, [
              e.createElementVNode(
                "td",
                BN,
                e.toDisplayString(C.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(D.value.rows, (F) => (e.openBlock(), e.createElementBlock("tr", {
                key: F.id
              }, [
                e.createElementVNode("td", null, [
                  e.createVNode(qe, {
                    name: F.name
                  }, null, 8, ["name"])
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(r(F.deptId) || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", SN, [
                  N[F.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode(
                        "span",
                        DN,
                        e.toDisplayString(N[F.id]),
                        1
                        /* TEXT */
                      ),
                      k.value && u[F.id] ? (e.openBlock(), e.createElementBlock("img", {
                        key: 0,
                        src: u[F.id],
                        alt: C.$t("{name} 的专属链接二维码", { name: F.name }),
                        width: "120",
                        height: "120"
                      }, null, 8, wN)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock("span", CN, "—"))
                ]),
                e.createElementVNode("td", TN, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !f.value.running || s.value === F.id,
                    title: f.value.running ? "" : C.$t("先开启手机页服务"),
                    "data-test": `mm-mobile-link-${F.id}`,
                    onClick: (X) => B(F)
                  }, e.toDisplayString(N[F.id] ? C.$t("复制链接") : C.$t("生成并复制")), 9, IN),
                  N[F.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      T[9] || (T[9] = e.createElementVNode(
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
                        disabled: s.value === F.id,
                        "data-test": `mm-mobile-reset-${F.id}`,
                        onClick: (X) => L(F)
                      }, e.toDisplayString(C.$t("重置")), 9, MN)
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
      e.createElementVNode("footer", AN, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(C.$t("共 {n} 人", { n: E.value.length })),
          1
          /* TEXT */
        ),
        T[12] || (T[12] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        D.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": C.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: D.value.page <= 1,
            "aria-label": C.$t("上一页"),
            onClick: T[3] || (T[3] = (F) => i.value = D.value.page - 1)
          }, [...T[10] || (T[10] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, zN),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(D.value.pages, (F) => (e.openBlock(), e.createElementBlock("button", {
              key: F,
              type: "button",
              class: e.normalizeClass({ on: F === D.value.page }),
              onClick: (X) => i.value = F
            }, e.toDisplayString(F), 11, LN))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: D.value.page >= D.value.pages,
            "aria-label": C.$t("下一页"),
            onClick: T[4] || (T[4] = (F) => i.value = D.value.page + 1)
          }, [...T[11] || (T[11] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, FN)
        ], 8, jN)) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), UN = /* @__PURE__ */ ce(PN, [["__scopeId", "data-v-d5d7ac31"]]), ON = {
  class: "mm-sd",
  "data-test": "mm-demo"
}, RN = { class: "mm-sp__head" }, qN = {
  key: 0,
  class: "ss-note danger"
}, KN = { class: "ss-note warn" }, HN = { class: "mm-sd__cards" }, WN = { class: "mm-sd__card" }, GN = ["disabled"], YN = { class: "mm-sd__card" }, JN = ["disabled"], QN = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsDemo",
  emits: ["changed"],
  setup(n, { emit: v }) {
    const l = v, m = Te.useDialog(), f = ue.useNotificationStore(), s = e.ref(!1), a = e.ref(""), c = e.ref("");
    async function i(u, r) {
      s.value = !0, a.value = u, c.value = "";
      try {
        await J(u === "load" ? "demo.load" : "demo.clear"), await ve().catch(() => null), f.success(r), l("changed");
      } catch (E) {
        c.value = le.errorMessage(E);
      } finally {
        s.value = !1, a.value = "";
      }
    }
    async function k() {
      await m.confirm({
        title: t.t("载入演示数据"),
        message: t.t("载入演示组织和示例项目？工作台里已有正式数据时，请先确认不会和演示数据混在一起。"),
        confirmLabel: t.t("载入")
      }) && await i("load", t.t("演示数据已载入"));
    }
    async function N() {
      await m.confirm({
        title: t.t("清空数据"),
        message: t.t("删除全部项目、会议（含上传的文件）、任务和通知，不能撤销；组织、声纹与系统设置保留。确定清空吗？"),
        confirmLabel: t.t("清空"),
        danger: !0
      }) && await i("clear", t.t("数据已清空"));
    }
    return (u, r) => (e.openBlock(), e.createElementBlock("div", ON, [
      e.createElementVNode("header", RN, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(u.$t("演示数据")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(u.$t("一键载入演示组织（20 人、6 个部门）和 3 个项目，以及若干会议、任务、异议，与原型同名，用来演示完整闭环或培训；也可以一键清空。")),
            1
            /* TEXT */
          )
        ])
      ]),
      c.value ? (e.openBlock(), e.createElementBlock("p", qN, [
        r[0] || (r[0] = e.createElementVNode(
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
      e.createElementVNode("p", KN, [
        r[1] || (r[1] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(u.$t("演示数据和正式数据在同一个工作台里。正式使用前请先清空演示数据；清空不能撤销。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("div", HN, [
        e.createElementVNode("section", WN, [
          r[2] || (r[2] = e.createElementVNode(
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
              e.toDisplayString(u.$t("载入演示数据")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(u.$t("载入后右上角「当前身份」可以切到任意演示人员，看每个角色的按钮")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: s.value,
            "data-test": "mm-demo-load",
            onClick: k
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(s.value && a.value === "load" ? "ri-loader-4-line spin" : "ri-download-2-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(u.$t("载入")),
              1
              /* TEXT */
            )
          ], 8, GN)
        ]),
        e.createElementVNode("section", YN, [
          r[3] || (r[3] = e.createElementVNode(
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
              e.toDisplayString(u.$t("清空数据")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(u.$t("删除全部项目、会议（含上传的文件）、任务和通知；组织、声纹与系统设置保留")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn danger",
            disabled: s.value,
            "data-test": "mm-demo-clear",
            onClick: N
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(s.value && a.value === "clear" ? "ri-loader-4-line spin" : "ri-delete-bin-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(u.$t("清空")),
              1
              /* TEXT */
            )
          ], 8, JN)
        ])
      ])
    ]));
  }
}), ZN = /* @__PURE__ */ ce(QN, [["__scopeId", "data-v-2c906f2d"]]), XN = {
  class: "mm-settings",
  "data-test": "mm-settings-tab"
}, xN = { class: "mm-pagehead" }, eV = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-settings-denied"
}, tV = {
  key: 1,
  class: "mm-settings__grid"
}, lV = ["aria-label"], nV = ["aria-current", "data-test", "onClick"], aV = { class: "mm-settings__panel" }, oV = {
  key: 0,
  class: "ss-note danger"
}, sV = {
  key: 1,
  class: "ss-muted"
}, rV = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsTab",
  setup(n, { expose: v }) {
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
    e.watch(mt, (L) => {
      L && l.some((A) => A.key === L) && (m.value = L), L && (mt.value = "");
    }, { immediate: !0 });
    const f = e.ref(null), s = e.ref([]), a = e.ref([]), c = e.ref(0), i = e.ref(""), k = e.computed(() => !!ie.value?.me.isAdmin);
    async function N() {
      try {
        f.value = await J("settings.get"), i.value = "";
      } catch (L) {
        i.value = le.errorMessage(L);
      }
    }
    async function u() {
      try {
        const L = await J("people.list");
        s.value = L?.people ?? [], a.value = L?.depts ?? [];
      } catch (L) {
        i.value = le.errorMessage(L);
      }
    }
    let r = 0;
    async function E() {
      r = Date.now(), c.value += 1, await Promise.all([N(), u(), ve().catch(() => null)]);
    }
    async function D(L) {
      L && typeof L == "object" && "adminIds" in L ? f.value = L : await N(), await ve().catch(() => null);
    }
    let o = null, g = null;
    e.onMounted(() => {
      k.value && E(), g = Ce((L) => {
        L.type !== "changed" || !["all", "org", "settings"].includes(L.scope) || (o && clearTimeout(o), o = setTimeout(() => {
          o = null, k.value && E();
        }, 300));
      });
    }), e.watch(k, (L) => {
      L && !f.value && E();
    });
    function B() {
      o || !k.value || Date.now() - r < 800 || (o = setTimeout(() => {
        o = null, E();
      }, 300));
    }
    return v({ refresh: B }), e.onBeforeUnmount(() => {
      g?.(), o && clearTimeout(o);
    }), (L, A) => (e.openBlock(), e.createElementBlock("div", XN, [
      e.createElementVNode("header", xN, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(L.$t("系统设置")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(L.$t("仅管理员可见")),
          1
          /* TEXT */
        )
      ]),
      k.value ? (e.openBlock(), e.createElementBlock("div", tV, [
        e.createElementVNode("nav", {
          class: "mm-smenu",
          "aria-label": L.$t("设置项")
        }, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(l, (C) => e.createElementVNode("button", {
              key: C.key,
              type: "button",
              class: e.normalizeClass({ on: m.value === C.key }),
              "aria-current": m.value === C.key ? "page" : void 0,
              "data-test": `mm-settings-menu-${C.key}`,
              onClick: (T) => m.value = C.key
            }, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(C.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(C.sub),
                1
                /* TEXT */
              )
            ], 10, nV)),
            64
            /* STABLE_FRAGMENT */
          ))
        ], 8, lV),
        e.createElementVNode("section", aV, [
          i.value ? (e.openBlock(), e.createElementBlock("p", oV, [
            A[0] || (A[0] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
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
          !f.value && !i.value ? (e.openBlock(), e.createElementBlock(
            "p",
            sV,
            e.toDisplayString(L.$t("加载中…")),
            1
            /* TEXT */
          )) : f.value ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 2 },
            [
              m.value === "voiceprint" ? (e.openBlock(), e.createBlock(Cg, {
                key: 0,
                people: s.value,
                depts: a.value,
                "refresh-seq": c.value
              }, null, 8, ["people", "depts", "refresh-seq"])) : m.value === "org" ? (e.openBlock(), e.createBlock(pf, {
                key: 1,
                people: s.value,
                depts: a.value,
                onChanged: E
              }, null, 8, ["people", "depts"])) : m.value === "roles" ? (e.openBlock(), e.createBlock(Bf, {
                key: 2,
                settings: f.value,
                people: s.value,
                depts: a.value,
                onSaved: D
              }, null, 8, ["settings", "people", "depts"])) : m.value === "ai" ? (e.openBlock(), e.createBlock(J1, {
                key: 3,
                settings: f.value,
                onSaved: D
              }, null, 8, ["settings"])) : m.value === "wecom" ? (e.openBlock(), e.createBlock(ZE, {
                key: 4,
                settings: f.value,
                onSaved: D
              }, null, 8, ["settings"])) : m.value === "params" ? (e.openBlock(), e.createBlock(cN, {
                key: 5,
                settings: f.value,
                onSaved: D
              }, null, 8, ["settings"])) : m.value === "mobile" ? (e.openBlock(), e.createBlock(UN, {
                key: 6,
                people: s.value,
                depts: a.value
              }, null, 8, ["people", "depts"])) : (e.openBlock(), e.createBlock(ZN, {
                key: 7,
                onChanged: E
              }))
            ],
            64
            /* STABLE_FRAGMENT */
          )) : e.createCommentVNode("v-if", !0)
        ])
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        eV,
        e.toDisplayString(L.$t("只有管理员可以查看和修改系统设置。如需调整，请联系管理员。")),
        1
        /* TEXT */
      ))
    ]));
  }
}), iV = /* @__PURE__ */ ce(rV, [["__scopeId", "data-v-0fcda9a3"]]), cV = ["aria-label"], dV = { class: "mm-sw2" }, mV = { class: "mm-sw2__head" }, uV = { class: "mm-sw2__title" }, pV = {
  class: "mm-sw2__progress",
  "data-test": "mm-setup-progress"
}, vV = { class: "mm-bar" }, kV = { class: "mm-sw2__body" }, yV = ["aria-label"], gV = ["data-test", "onClick"], fV = { class: "mm-sw2__num" }, EV = {
  key: 0,
  class: "ri-check-line"
}, NV = { class: "mm-sw2__stxt" }, VV = { class: "mm-sw2__panel" }, $V = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-identity"
}, bV = { class: "ss-muted" }, hV = ["placeholder"], _V = { class: "mm-sw2__people" }, BV = ["disabled", "data-test", "onClick"], SV = {
  key: 0,
  class: "ss-muted"
}, DV = {
  key: 0,
  class: "ss-note danger"
}, wV = {
  key: 0,
  class: "ss-note danger"
}, CV = {
  key: 1,
  class: "ss-note"
}, TV = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-models"
}, IV = { class: "ss-muted" }, MV = {
  class: "mm-sw2__hw",
  "data-test": "mm-setup-hw"
}, AV = { class: "mm-sw2__items" }, jV = {
  class: "ss-chip ok",
  "data-test": "mm-setup-spk-ok"
}, zV = ["disabled"], LV = ["disabled"], FV = {
  key: 0,
  class: "ss-muted mono mm-sw2__log",
  "data-test": "mm-setup-install-log"
}, PV = {
  key: 1,
  class: "ss-note danger"
}, UV = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-org"
}, OV = { class: "ss-muted" }, RV = {
  class: "ss-note info",
  "data-test": "mm-setup-org-now"
}, qV = { class: "mm-sw2__opts" }, KV = ["disabled"], HV = { class: "mm-sw2__row" }, WV = ["disabled"], GV = { class: "mm-sw2__links" }, YV = { class: "mm-sw2__form" }, JV = { class: "mm-sw2__secret" }, QV = ["type", "placeholder"], ZV = ["title", "disabled"], XV = ["disabled"], xV = {
  class: "mm-sw2__guide",
  "data-test": "mm-setup-app-guide"
}, e$ = { class: "mm-sw2__ol" }, t$ = {
  key: 0,
  class: "ss-note warn mm-sw2__ip",
  "data-test": "mm-setup-egress-ip"
}, l$ = { class: "mono" }, n$ = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-push"
}, a$ = { class: "ss-muted" }, o$ = { class: "mm-sw2__box" }, s$ = { class: "mm-sw2__boxhead" }, r$ = { class: "mm-sw2__ol" }, i$ = { class: "mm-sw2__row" }, c$ = ["placeholder"], d$ = ["disabled"], m$ = ["disabled"], u$ = { class: "mm-sw2__box" }, p$ = {
  class: "ss-muted",
  "data-test": "mm-setup-mentionable"
}, v$ = { class: "mm-sw2__row" }, k$ = { class: "mm-sw2__who" }, y$ = ["placeholder"], g$ = ["disabled"], f$ = { class: "ss-muted" }, E$ = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-mobile-step"
}, N$ = { class: "ss-muted" }, V$ = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-voice"
}, $$ = { class: "ss-muted" }, b$ = {
  key: 0,
  class: "ss-note warn"
}, h$ = { class: "mm-sw2__consent" }, _$ = { class: "mm-sw2__row" }, B$ = ["disabled"], S$ = ["disabled"], D$ = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-ai"
}, w$ = { class: "ss-muted" }, C$ = ["disabled"], T$ = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-finish"
}, I$ = { class: "mm-sw2__sum" }, M$ = ["onClick"], A$ = { class: "ss-muted" }, j$ = {
  key: 7,
  class: "ss-note danger",
  "data-test": "mm-setup-error"
}, z$ = { class: "mm-sw2__foot" }, L$ = ["disabled"], F$ = ["disabled"], P$ = /* @__PURE__ */ e.defineComponent({
  __name: "SetupWizard",
  emits: ["close", "done"],
  setup(n, { emit: v }) {
    const l = [
      { key: "models", title: t.t("电脑配置与语音模型") },
      { key: "org", title: t.t("组织架构") },
      { key: "push", title: t.t("通知推送") },
      { key: "mobile", title: t.t("手机端") },
      { key: "voice", title: t.t("采集你的声纹") },
      { key: "ai", title: t.t("大模型") }
    ], m = [...l.map((w) => w.key), "finish"], f = v, s = e.ref(null), a = e.ref("models"), c = e.computed(() => m.indexOf(a.value)), i = e.reactive(/* @__PURE__ */ new Set()), k = e.ref(""), N = e.ref(""), u = e.ref(!1), r = e.ref(""), E = e.ref(""), D = e.ref(""), o = e.ref(null), g = e.reactive({ corpId: "", agentId: "", secret: "" }), B = e.ref(""), L = e.ref(null), A = e.ref(""), C = e.ref(!1), T = e.ref(null), F = e.ref(null), X = e.ref(null), M = e.ref(!1), z = e.ref(!1), y = e.ref(!1), _ = e.ref([]), b = e.ref([]), q = e.ref(""), O = e.computed(() => {
      const w = q.value.trim(), K = w ? _.value.filter(($e) => $e.name.includes(w)) : _.value, oe = [];
      for (const $e of b.value) {
        const Xe = K.filter((Xt) => Xt.deptId === $e.id);
        Xe.length && oe.push({ id: $e.id, name: $e.name, people: Xe });
      }
      const pe = K.filter(($e) => !b.value.some((Xe) => Xe.id === $e.deptId));
      return pe.length && oe.push({ id: "_", name: t.t("其他"), people: pe }), oe;
    }), h = e.computed(() => /60020|可信 IP|trusted IP/i.test(N.value) ? /(\d{1,3}(?:\.\d{1,3}){3})/.exec(N.value)?.[1] ?? "" : "");
    async function p() {
      try {
        await navigator.clipboard.writeText(h.value);
      } catch {
      }
    }
    const d = /当前身份无效|请先选择身份|identity is invalid|select an identity/i;
    async function U() {
      try {
        s.value = await J("setup.status"), k.value = "", y.value = !1, A.value = s.value.me.mobile || "", !g.corpId && s.value.wecom?.corpId && (g.corpId = s.value.wecom.corpId), !g.agentId && s.value.wecom?.agentId && (g.agentId = s.value.wecom.agentId), ge(s.value.modelDownload);
      } catch (w) {
        const K = le.errorMessage(w);
        d.test(K) ? await x() : k.value = K;
      }
    }
    async function x() {
      try {
        const w = await J("people.list");
        b.value = w?.depts ?? [], _.value = w?.people ?? [];
      } catch {
      }
      q.value = "", y.value = !0;
    }
    function R(w) {
      return I("identity", async () => {
        await J("identity.set", { personId: w }), et(), await ve().catch(() => null), y.value = !1, await U();
      });
    }
    async function Y() {
      if (!z.value && !g.secret && s.value?.wecom?.hasSecret)
        try {
          const w = await J("wecom.secret.reveal");
          g.secret = w?.secret || "";
        } catch (w) {
          N.value = le.errorMessage(w);
          return;
        }
      z.value = !z.value;
    }
    function ae(w) {
      const K = s.value;
      if (!K) return !1;
      switch (w) {
        case "models":
          return (K.models.asrReady || K.asr?.mode === "cloud" && !!K.asr.cloud?.hasKey) && K.models.speaker && K.models.python && K.models.ffmpeg;
        case "org":
          return K.org.people > 0 && (K.org.source !== "demo" || M.value);
        case "push":
          return !!K.push.channel;
        case "mobile":
          return K.mobile.running;
        case "voice":
          return K.me.voiceprint;
        case "ai":
          return !!X.value?.ok;
      }
    }
    function re(w) {
      return w === "finish" ? "todo" : ae(w) ? "done" : i.has(w) ? "skipped" : "todo";
    }
    const H = e.computed(() => l.filter((w) => ae(w.key)).length);
    function ne(w) {
      const K = s.value;
      if (!K) return "";
      switch (w) {
        case "models": {
          const oe = K.asr?.mode === "cloud" ? t.t("在线接口") : K.recommend.engine === "firered" ? "FireRedASR2" : "SenseVoice";
          return ae(w) ? t.t("{m} 和声纹模型已就绪", { m: oe }) : t.t("推荐 {m}", { m: oe });
        }
        case "org":
          return t.t("{src} · {n} 人", { src: j.value, n: K.org.people });
        case "push":
          return K.push.channel === "app" ? t.t("企微自建应用") : K.push.channel === "webhook" ? t.t("企微群机器人") : t.t("只进消息中心");
        case "mobile":
          return K.mobile.running ? t.t("运行中") : t.t("未开启");
        case "voice":
          return K.me.voiceprint ? t.t("已采集") : t.t("未采集");
        case "ai":
          return X.value ? X.value.ok ? t.t("可用") : t.t("没连上") : t.t("未测试");
      }
    }
    const j = e.computed(() => {
      const w = s.value?.org.source;
      return w === "wecom" ? t.t("企微通讯录") : w === "import" ? t.t("导入的通讯录") : w === "demo" ? t.t("演示组织") : t.t("还没有组织");
    }), $ = e.computed(() => ({ good: t.t("配置很好"), ok: t.t("够用"), weak: t.t("偏弱") })[s.value?.recommend.tier || "ok"]), S = e.computed(() => ({ good: "ok", ok: "brand", weak: "warn" })[s.value?.recommend.tier || "ok"]), V = e.computed(() => t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
      dept: s.value?.me.deptName || "",
      name: s.value?.me.name || ""
    }));
    let W = 0;
    async function I(w, K) {
      W++, u.value = !0, r.value = w, N.value = "";
      try {
        await K();
      } catch (oe) {
        N.value = le.errorMessage(oe);
      } finally {
        W = Math.max(0, W - 1), u.value = W > 0, W || (r.value = "");
      }
    }
    function G(w) {
      w && (a.value = w, N.value = "");
    }
    function ee() {
      a.value !== "finish" && i.add(a.value), G(m[c.value + 1]);
    }
    e.watch(a, (w) => {
      w === "mobile" && s.value && !s.value.mobile.running && I("mobile", async () => {
        await J("mobile.start"), await U(), await ve().catch(() => null);
      });
    });
    const se = () => window.electronAPI?.pyExt;
    let me = null, ke = null;
    function ge(w) {
      if (!w) return;
      const K = s.value?.recommend.speakerInstallId || "speaker-campplus", oe = w.activeId === K || (w.queue || []).includes(K) ? K : "", pe = !!E.value;
      E.value = oe, oe ? (D.value = w.activeId === K ? w.line || t.t("正在下载…") : t.t("已排队，等待前一个模型完成…"), N.value = "") : pe && (w.error ? (N.value = w.error, D.value = "") : D.value = w.line || t.t("下载完成"));
    }
    async function Ie(w, K = !1) {
      E.value = w, D.value = t.t("开始下载…"), N.value = "";
      try {
        const pe = await J("model.download.start", { ids: [w], ...K ? { force: !0 } : {} });
        ge(pe);
        return;
      } catch (pe) {
        const $e = le.errorMessage(pe);
        if (!/未知操作|unexpected action/i.test($e)) {
          E.value = "", N.value = $e;
          return;
        }
      }
      const oe = se();
      if (!oe?.install) {
        E.value = "", N.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        K && oe.remove && await oe.remove(w);
        const pe = await oe.install(w);
        pe?.ok ? D.value = t.t("下载完成") : N.value = pe?.error || t.t("下载失败"), await U();
      } catch (pe) {
        N.value = le.errorMessage(pe);
      } finally {
        E.value = "";
      }
    }
    function ye() {
      return I("demo", async () => {
        const w = s.value?.org.source !== "demo" ? await J("org.sync", { source: "demo" }) : null;
        if (w?.error) throw new Error(w.error);
        M.value = !0, await ve().catch(() => null), w?.needIdentity ? await x() : await U();
      });
    }
    function Ae() {
      return I("import", async () => {
        const w = await J("org.importFile");
        w && (o.value = w, await ve().catch(() => null), w.needIdentity ? await x() : await U());
      });
    }
    function Fe() {
      return I("app", async () => {
        const w = { corpId: g.corpId.trim(), agentId: g.agentId.trim() };
        g.secret && (w.secret = g.secret), await J("wecom.save", w);
        const K = await J("org.sync");
        if (K?.error) throw new Error(K.error);
        await ve().catch(() => null), K?.needIdentity ? await x() : await U();
      });
    }
    function Je() {
      return I("hook", async () => {
        L.value = null, await J("wecom.webhook.save", { url: B.value.trim() }), B.value = "", await U(), await ve().catch(() => null);
      });
    }
    function Qe() {
      return I("hookTest", async () => {
        const w = await J("wecom.webhook.test");
        L.value = { ok: !!w?.ok, error: w?.error };
      });
    }
    function Ze() {
      return I("mobileNo", async () => {
        s.value && (await J("org.person.contact", { personId: s.value.me.id, mobile: A.value.trim() }), await U());
      });
    }
    function P() {
      return I("voice", async () => {
        if (!(!T.value || !s.value)) {
          F.value = null;
          try {
            const w = await J("voiceprint.enrollData", { personId: s.value.me.id, consent: !0, data: T.value.data, ext: T.value.ext });
            F.value = { ok: !0, seconds: w?.seconds };
          } catch (w) {
            F.value = { ok: !1, error: le.errorMessage(w) };
          }
          await U();
        }
      });
    }
    function te() {
      return I("voice", async () => {
        if (s.value) {
          F.value = null;
          try {
            const w = await J("voiceprint.import", { personId: s.value.me.id, consent: !0 });
            w && (F.value = { ok: !0, seconds: w.seconds });
          } catch (w) {
            F.value = { ok: !1, error: le.errorMessage(w) };
          }
          await U();
        }
      });
    }
    function Q() {
      return I("llm", async () => {
        X.value = await J("setup.llmTest");
      });
    }
    function Z() {
      return I("finish", async () => {
        await J("setup.finish"), await ve().catch(() => null), f("done");
      });
    }
    return e.onMounted(() => {
      U(), ke = Ce((K) => {
        if (K.type !== "model_download") return;
        const oe = E.value;
        ge(K.status), oe && !E.value && U();
      });
      const w = se();
      w?.onInstallProgress && (me = w.onInstallProgress((K) => {
        K?.id && K.id === E.value && K.line && (D.value = String(K.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        me?.();
      } catch {
      }
      try {
        ke?.();
      } catch {
      }
    }), (w, K) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-setup-overlay",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": w.$t("配置引导"),
      "data-test": "mm-setup"
    }, [
      e.createElementVNode("div", dV, [
        e.createElementVNode("header", mV, [
          e.createElementVNode("div", uV, [
            e.createElementVNode(
              "h2",
              null,
              e.toDisplayString(w.$t("配置引导")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(w.$t("把泰途会议智能管理要用到的配置一步步配好。每一步都可以先跳过，之后点右上角「配置引导」继续。")),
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
              onClick: K[0] || (K[0] = (oe) => f("close"))
            },
            e.toDisplayString(w.$t("稍后再说")),
            1
            /* TEXT */
          )
        ]),
        e.createCommentVNode(" 进度条固定在顶部，内容区自己滚 "),
        e.createElementVNode("div", pV, [
          e.createElementVNode("i", vV, [
            e.createElementVNode(
              "b",
              {
                style: e.normalizeStyle({ width: `${Math.round(H.value / l.length * 100)}%` })
              },
              null,
              4
              /* STYLE */
            )
          ]),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(w.$t("已完成 {a} / {b}", { a: H.value, b: l.length })),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", kV, [
          e.createElementVNode("nav", {
            class: "mm-sw2__steps",
            "aria-label": w.$t("步骤")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(l, (oe, pe) => e.createElementVNode("button", {
                key: oe.key,
                type: "button",
                class: e.normalizeClass({ on: a.value === oe.key, ok: re(oe.key) === "done", skip: re(oe.key) === "skipped" }),
                "data-test": `mm-setup-step-${oe.key}`,
                onClick: ($e) => G(oe.key)
              }, [
                e.createElementVNode("span", fV, [
                  re(oe.key) === "done" ? (e.openBlock(), e.createElementBlock("i", EV)) : (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(pe + 1),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ]),
                e.createElementVNode("span", NV, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(oe.title),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(ne(oe.key)),
                    1
                    /* TEXT */
                  )
                ])
              ], 10, gV)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, yV),
          e.createElementVNode("section", VV, [
            e.createCommentVNode(" 通讯录换成新的（企微同步 / 导入）后，原来的身份不在里面了：直接在这里选「你是谁」，选中的人成为管理员 "),
            y.value ? (e.openBlock(), e.createElementBlock("div", $V, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(w.$t("通讯录已更新，你是哪一位？")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                bV,
                e.toDisplayString(w.$t("组织已经换成新的通讯录（{n} 人），原来的演示身份不在里面了。选你自己，之后按你的身份继续配置；你会成为泰途会议智能管理的管理员。", { n: _.value.length })),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": K[1] || (K[1] = (oe) => q.value = oe),
                class: "mm-sw2__search",
                type: "search",
                placeholder: w.$t("搜索姓名"),
                "data-test": "mm-setup-identity-search"
              }, null, 8, hV), [
                [e.vModelText, q.value]
              ]),
              e.createElementVNode("div", _V, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(O.value, (oe) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    {
                      key: oe.id
                    },
                    [
                      e.createElementVNode(
                        "h5",
                        null,
                        e.toDisplayString(oe.name),
                        1
                        /* TEXT */
                      ),
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(oe.people, (pe) => (e.openBlock(), e.createElementBlock("button", {
                          key: pe.id,
                          type: "button",
                          class: "mm-sw2__person",
                          disabled: u.value,
                          "data-test": `mm-setup-me-${pe.id}`,
                          onClick: ($e) => R(pe.id)
                        }, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(pe.name),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(pe.title || ""),
                            1
                            /* TEXT */
                          )
                        ], 8, BV))),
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
                O.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                  "p",
                  SV,
                  e.toDisplayString(w.$t("没有找到这个人")),
                  1
                  /* TEXT */
                ))
              ]),
              N.value ? (e.openBlock(), e.createElementBlock("p", DV, [
                K[21] || (K[21] = e.createElementVNode(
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
                k.value ? (e.openBlock(), e.createElementBlock("p", wV, [
                  K[22] || (K[22] = e.createElementVNode(
                    "i",
                    { class: "ri-error-warning-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(k.value),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                !s.value && !k.value ? (e.openBlock(), e.createElementBlock("p", CV, [
                  K[23] || (K[23] = e.createElementVNode(
                    "i",
                    { class: "ri-loader-4-line spin" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(w.$t("正在检测…")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                s.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 2 },
                  [
                    e.createCommentVNode(" 1 电脑配置与语音模型 "),
                    a.value === "models" ? (e.openBlock(), e.createElementBlock("div", TV, [
                      e.createElementVNode(
                        "h3",
                        null,
                        e.toDisplayString(w.$t("电脑配置与语音模型")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "p",
                        IV,
                        e.toDisplayString(w.$t("按这台电脑的配置推荐跑得动的最准的转写模型（录音不出电脑）；也可以改填自己的在线语音识别接口。认人（声纹）始终在本机。")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("div", MV, [
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(w.$t("处理器")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "b",
                            null,
                            e.toDisplayString(s.value.hardware.cpu || s.value.hardware.arch),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "em",
                            null,
                            e.toDisplayString(w.$t("{n} 核", { n: s.value.hardware.cores })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(w.$t("内存")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "b",
                            null,
                            e.toDisplayString(w.$t("{n} GB", { n: s.value.hardware.memGb })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(w.$t("模型所在磁盘剩余")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "b",
                            null,
                            e.toDisplayString(s.value.hardware.freeDiskGb === null ? "—" : w.$t("{n} GB", { n: s.value.hardware.freeDiskGb })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(w.$t("评级")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("b", null, [
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["ss-chip", S.value])
                              },
                              e.toDisplayString($.value),
                              3
                              /* TEXT, CLASS */
                            )
                          ])
                        ])
                      ]),
                      e.createVNode(Zt, {
                        "data-test": "mm-setup-asr",
                        onChanged: U
                      }),
                      e.createElementVNode("ul", AV, [
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(w.$t("声纹模型 CAM++")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(w.$t("用来按声音认出是谁在发言")),
                              1
                              /* TEXT */
                            )
                          ]),
                          s.value.models.speaker ? (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            { key: 0 },
                            [
                              e.createElementVNode(
                                "span",
                                jV,
                                e.toDisplayString(w.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!E.value,
                                "data-test": "mm-setup-spk-reinstall",
                                onClick: K[2] || (K[2] = (oe) => Ie(s.value.recommend.speakerInstallId, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(E.value === s.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-refresh-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(w.$t("重新下载")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, zV)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn primary sm",
                            disabled: !!E.value,
                            "data-test": "mm-setup-spk-install",
                            onClick: K[3] || (K[3] = (oe) => Ie(s.value.recommend.speakerInstallId))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(E.value === s.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-download-2-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(w.$t("下载")),
                              1
                              /* TEXT */
                            )
                          ], 8, LV))
                        ]),
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(w.$t("本机语音运行组件")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(w.$t("随应用自带的 Python 和 ffmpeg")),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode(
                            "span",
                            {
                              class: e.normalizeClass(["ss-chip", s.value.models.python && s.value.models.ffmpeg ? "ok" : "bad"])
                            },
                            e.toDisplayString(s.value.models.python && s.value.models.ffmpeg ? w.$t("正常") : w.$t("缺失")),
                            3
                            /* TEXT, CLASS */
                          )
                        ])
                      ]),
                      D.value ? (e.openBlock(), e.createElementBlock(
                        "p",
                        FV,
                        e.toDisplayString(D.value),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      s.value.models.python && s.value.models.ffmpeg ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", PV, [
                        K[24] || (K[24] = e.createElementVNode(
                          "i",
                          { class: "ri-error-warning-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(w.$t("本机语音运行组件不完整，录音没法处理。请重新安装应用，或到应用的 设置 → 语音 里修复。")),
                          1
                          /* TEXT */
                        )
                      ]))
                    ])) : a.value === "org" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.createCommentVNode(" 2 组织架构 "),
                        e.createElementVNode("div", UV, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(w.$t("组织架构")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            OV,
                            e.toDisplayString(w.$t("任务按部门派给部门负责人，发言人只在本场参会人里认，都要先有组织架构。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("p", RV, [
                            K[25] || (K[25] = e.createElementVNode(
                              "i",
                              { class: "ri-team-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(w.$t("现在：{src} · {n} 人 · {d} 个部门", { src: j.value, n: s.value.org.people, d: s.value.org.depts })),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode("div", qV, [
                            e.createElementVNode("article", null, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(w.$t("先用演示组织")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(w.$t("20 人、6 个部门，和原型同名，适合演示和培训。右上角「当前身份」能切到任意人推进流程。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: u.value,
                                "data-test": "mm-setup-org-demo",
                                onClick: ye
                              }, e.toDisplayString(s.value.org.source === "demo" ? w.$t("就用演示组织") : w.$t("换回演示组织")), 9, KV)
                            ]),
                            e.createElementVNode("article", null, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(w.$t("导入通讯录表格（推荐）")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(w.$t("企业微信管理后台 → 通讯录 → 批量导入/导出 → 导出成员，把导出的表格直接导进来。自己整理的表格也行：至少要有「姓名」「部门」，「手机」「账号」「是否部门负责人」「直属上级」有就更好。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("div", HV, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-btn primary sm",
                                  disabled: u.value,
                                  "data-test": "mm-setup-org-import",
                                  onClick: Ae
                                }, [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(r.value === "import" ? "ri-loader-4-line spin" : "ri-file-excel-2-line")
                                    },
                                    null,
                                    2
                                    /* CLASS */
                                  ),
                                  e.createTextVNode(
                                    e.toDisplayString(w.$t("选择表格导入")),
                                    1
                                    /* TEXT */
                                  )
                                ], 8, WV),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-contacts",
                                  onClick: K[4] || (K[4] = (oe) => e.unref(Ee)(e.unref(_e).contacts))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(w.$t("去企微后台导出")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  K[26] || (K[26] = e.createElementVNode(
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
                                e.toDisplayString(w.$t("企业微信自建应用")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(w.$t("有自建应用（CorpID、AgentID、Secret，且本机出口 IP 在企业可信 IP 里）时，直接从企微同步通讯录，通知按人发卡片。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("div", GV, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-profile",
                                  onClick: K[5] || (K[5] = (oe) => e.unref(Ee)(e.unref(_e).profile))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(w.$t("打开企微·我的企业（查 CorpID）")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  K[27] || (K[27] = e.createElementVNode(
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
                                  onClick: K[6] || (K[6] = (oe) => e.unref(Ee)(e.unref(_e).apps))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(w.$t("打开企微·应用管理")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  K[28] || (K[28] = e.createElementVNode(
                                    "i",
                                    { class: "ri-external-link-line" },
                                    null,
                                    -1
                                    /* CACHED */
                                  ))
                                ])
                              ]),
                              e.createElementVNode("div", YV, [
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": K[7] || (K[7] = (oe) => g.corpId = oe),
                                    type: "text",
                                    placeholder: "CorpID",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-corp"
                                  },
                                  null,
                                  512
                                  /* NEED_PATCH */
                                ), [
                                  [e.vModelText, g.corpId]
                                ]),
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": K[8] || (K[8] = (oe) => g.agentId = oe),
                                    type: "text",
                                    placeholder: "AgentID",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-agent"
                                  },
                                  null,
                                  512
                                  /* NEED_PATCH */
                                ), [
                                  [e.vModelText, g.agentId]
                                ]),
                                e.createElementVNode("span", JV, [
                                  e.withDirectives(e.createElementVNode("input", {
                                    "onUpdate:modelValue": K[9] || (K[9] = (oe) => g.secret = oe),
                                    type: z.value ? "text" : "password",
                                    placeholder: s.value.wecom?.hasSecret ? w.$t("已保存，点右边的眼睛查看") : "Secret",
                                    autocomplete: "new-password",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-secret"
                                  }, null, 8, QV), [
                                    [e.vModelDynamic, g.secret]
                                  ]),
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "mm-sw2__eye",
                                    title: z.value ? w.$t("隐藏") : w.$t("查看"),
                                    disabled: u.value,
                                    "data-test": "mm-setup-secret-eye",
                                    onClick: Y
                                  }, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass(z.value ? "ri-eye-off-line" : "ri-eye-line")
                                      },
                                      null,
                                      2
                                      /* CLASS */
                                    )
                                  ], 8, ZV)
                                ])
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: u.value || !g.corpId.trim() || !g.agentId.trim() || !g.secret && !s.value.push.appConfigured,
                                "data-test": "mm-setup-app-sync",
                                onClick: Fe
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(r.value === "app" ? "ri-loader-4-line spin" : "ri-refresh-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(w.$t("保存并同步通讯录")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, XV),
                              e.createElementVNode("details", xV, [
                                e.createElementVNode(
                                  "summary",
                                  null,
                                  e.toDisplayString(w.$t("第一次接入：在企业微信管理后台做这几步")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode("ol", e$, [
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(w.$t("应用管理 → 自建 → 创建应用；可见范围选全公司（应用只能读到可见范围里的部门和成员）")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: K[10] || (K[10] = (oe) => e.unref(Ee)(e.unref(_e).apps))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(w.$t("去打开")) + " ",
                                        1
                                        /* TEXT */
                                      ),
                                      K[29] || (K[29] = e.createElementVNode(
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
                                    e.toDisplayString(w.$t("应用详情 → 开发者接口 → 网页授权及 JS-SDK → 设置可信域名：填公司备案的域名，下载 WW_verify 开头的验证文件，放到网站根目录后点验证")),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "li",
                                    null,
                                    e.toDisplayString(w.$t("同一页「企业可信 IP」：填这台电脑所在网络的公网出口 IP。不知道就先点上面的「保存并同步通讯录」，失败时这里会显示要填的 IP")),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(w.$t("「我的企业」页面底部复制企业 ID（CorpID），应用详情里复制 AgentId 和 Secret，填到上面，再点「保存并同步通讯录」")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: K[11] || (K[11] = (oe) => e.unref(Ee)(e.unref(_e).profile))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(w.$t("去打开")) + " ",
                                        1
                                        /* TEXT */
                                      ),
                                      K[30] || (K[30] = e.createElementVNode(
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
                          h.value ? (e.openBlock(), e.createElementBlock("p", t$, [
                            K[32] || (K[32] = e.createElementVNode(
                              "i",
                              { class: "ri-global-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createElementVNode("span", null, [
                              e.createTextVNode(
                                e.toDisplayString(w.$t("企业微信要求把这个 IP 加进应用的「企业可信 IP」：")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "b",
                                l$,
                                e.toDisplayString(h.value),
                                1
                                /* TEXT */
                              )
                            ]),
                            e.createElementVNode(
                              "button",
                              {
                                type: "button",
                                class: "ss-btn sm",
                                onClick: p
                              },
                              e.toDisplayString(w.$t("复制")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              "data-test": "mm-setup-ip-open",
                              onClick: K[12] || (K[12] = (oe) => e.unref(Ee)(e.unref(_e).apps))
                            }, [
                              e.createTextVNode(
                                e.toDisplayString(w.$t("去应用管理填写")) + " ",
                                1
                                /* TEXT */
                              ),
                              K[31] || (K[31] = e.createElementVNode(
                                "i",
                                { class: "ri-external-link-line" },
                                null,
                                -1
                                /* CACHED */
                              ))
                            ])
                          ])) : e.createCommentVNode("v-if", !0),
                          o.value ? (e.openBlock(), e.createElementBlock(
                            "div",
                            {
                              key: 1,
                              class: e.normalizeClass(["ss-note", o.value.warnings?.length ? "warn" : "ok"]),
                              "data-test": "mm-setup-import-result"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(o.value.warnings?.length ? "ri-alert-line" : "ri-checkbox-circle-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createElementVNode("div", null, [
                                e.createElementVNode(
                                  "p",
                                  null,
                                  e.toDisplayString(w.$t("已导入 {n} 人、{d} 个部门（新增 {a}，变更 {c}，不在表里的 {l} 人标为离职）", { n: o.value.people, d: o.value.depts, a: o.value.added.length, c: o.value.changed.length, l: o.value.left.length })),
                                  1
                                  /* TEXT */
                                ),
                                (e.openBlock(!0), e.createElementBlock(
                                  e.Fragment,
                                  null,
                                  e.renderList(o.value.warnings || [], (oe, pe) => (e.openBlock(), e.createElementBlock(
                                    "p",
                                    { key: pe },
                                    e.toDisplayString(oe),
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
                    )) : a.value === "push" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 2 },
                      [
                        e.createCommentVNode(" 3 通知推送 "),
                        e.createElementVNode("div", n$, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(w.$t("通知推送")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            a$,
                            e.toDisplayString(w.$t("发言待确认、新任务、到期提醒这些通知发到哪里。不配也能用，通知只进系统内的消息中心。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            {
                              class: e.normalizeClass(["ss-note", s.value.push.channel ? "ok" : "warn"]),
                              "data-test": "mm-setup-push-now"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(s.value.push.channel ? "ri-checkbox-circle-line" : "ri-information-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                " " + e.toDisplayString(s.value.push.channel === "app" ? w.$t("已连接企业微信自建应用：通知按人发卡片") : s.value.push.channel === "webhook" ? w.$t("已连接企微群机器人：通知发到群里") : w.$t("还没配置：通知只进消息中心")),
                                1
                                /* TEXT */
                              )
                            ],
                            2
                            /* CLASS */
                          ),
                          e.createElementVNode("article", o$, [
                            e.createElementVNode("div", s$, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(w.$t("企微群机器人（推荐，最省事）")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-link",
                                "data-test": "mm-setup-link-webhook-doc",
                                onClick: K[13] || (K[13] = (oe) => e.unref(Ee)(e.unref(_e).webhookDoc))
                              }, [
                                e.createTextVNode(
                                  e.toDisplayString(w.$t("查看企微官方说明")) + " ",
                                  1
                                  /* TEXT */
                                ),
                                K[33] || (K[33] = e.createElementVNode(
                                  "i",
                                  { class: "ri-external-link-line" },
                                  null,
                                  -1
                                  /* CACHED */
                                ))
                              ])
                            ]),
                            e.createElementVNode("ol", r$, [
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(w.$t("在企业微信里打开要接收通知的内部群，点右上角「…」")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(w.$t("选「消息推送」（旧版叫「群机器人」）→「添加」→ 新建一个，名字可以叫「会议助手」")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(w.$t("复制生成的 Webhook 地址，粘贴到下面保存，再点「测试发送」看群里有没有收到")),
                                1
                                /* TEXT */
                              )
                            ]),
                            e.createElementVNode("div", i$, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": K[14] || (K[14] = (oe) => B.value = oe),
                                type: "password",
                                spellcheck: "false",
                                autocomplete: "off",
                                placeholder: s.value.push.hasWebhook ? w.$t("已配置 {m}，要换地址再粘贴", { m: s.value.push.webhookMasked }) : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
                                "data-test": "mm-setup-hook"
                              }, null, 8, c$), [
                                [e.vModelText, B.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn primary sm",
                                disabled: u.value || !B.value.trim(),
                                "data-test": "mm-setup-hook-save",
                                onClick: Je
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(r.value === "hook" ? "ri-loader-4-line spin" : "ri-save-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(w.$t("保存")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, d$),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: u.value || !s.value.push.hasWebhook,
                                "data-test": "mm-setup-hook-test",
                                onClick: Qe
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(r.value === "hookTest" ? "ri-loader-4-line spin" : "ri-send-plane-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(w.$t("测试发送")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, m$)
                            ]),
                            L.value ? (e.openBlock(), e.createElementBlock(
                              "p",
                              {
                                key: 0,
                                class: e.normalizeClass(["ss-note", L.value.ok ? "ok" : "danger"]),
                                "data-test": "mm-setup-hook-result"
                              },
                              e.toDisplayString(L.value.ok ? w.$t("已发到群里，请到企微群里看一眼") : L.value.error),
                              3
                              /* TEXT, CLASS */
                            )) : e.createCommentVNode("v-if", !0)
                          ]),
                          e.createElementVNode("article", u$, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(w.$t("让群消息真正提醒到人")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(w.$t("群机器人按手机号或企微账号提醒本人（对方企微里会有提醒）。导入的通讯录里带了就不用管；演示时可以把你自己的手机号填上，群里就会提醒到你。")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "p",
                              p$,
                              e.toDisplayString(w.$t("现在能提醒到本人的：{a} / {b} 人", { a: s.value.org.mentionable, b: s.value.org.people })),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("div", v$, [
                              e.createElementVNode(
                                "span",
                                k$,
                                e.toDisplayString(s.value.me.name),
                                1
                                /* TEXT */
                              ),
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": K[15] || (K[15] = (oe) => A.value = oe),
                                type: "tel",
                                placeholder: w.$t("你的手机号"),
                                "data-test": "mm-setup-mobile"
                              }, null, 8, y$), [
                                [e.vModelText, A.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: u.value || A.value.trim() === (s.value.me.mobile || ""),
                                "data-test": "mm-setup-mobile-save",
                                onClick: Ze
                              }, e.toDisplayString(w.$t("保存")), 9, g$)
                            ]),
                            e.createElementVNode(
                              "p",
                              f$,
                              e.toDisplayString(w.$t("其他人的手机号、企微账号在「系统设置 → 通讯录」里逐个填。")),
                              1
                              /* TEXT */
                            )
                          ])
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : a.value === "mobile" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 3 },
                      [
                        e.createCommentVNode(" 4 手机端 "),
                        e.createElementVNode("div", E$, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(w.$t("手机端")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            N$,
                            e.toDisplayString(w.$t("同事用手机确认发言、接任务、录声纹，企微消息里的按钮也跳到这里。手机要和这台电脑在同一个网络。")),
                            1
                            /* TEXT */
                          ),
                          e.createVNode(Ht)
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : a.value === "voice" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 4 },
                      [
                        e.createCommentVNode(" 5 声纹 "),
                        e.createElementVNode("div", V$, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(w.$t("采集你的声纹")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            $$,
                            e.toDisplayString(w.$t("采集过声纹的人，上传会议录音后会被自动认出来。先录你自己的；其他同事可以扫码在手机上自己录，或管理员在「系统设置 → 声纹库」代为导入。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            {
                              class: e.normalizeClass(["ss-note", s.value.me.voiceprint ? "ok" : "info"]),
                              "data-test": "mm-setup-voice-now"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(s.value.me.voiceprint ? "ri-checkbox-circle-line" : "ri-mic-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                " " + e.toDisplayString(s.value.me.voiceprint ? w.$t("{name} 的声纹已采集（重新录会覆盖）", { name: s.value.me.name }) : w.$t("{name} 还没有采集声纹", { name: s.value.me.name })) + " · " + e.toDisplayString(w.$t("全公司已采集 {a} / {b} 人", { a: s.value.voiceprints.collected, b: s.value.voiceprints.total })),
                                1
                                /* TEXT */
                              )
                            ],
                            2
                            /* CLASS */
                          ),
                          s.value.models.speaker ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", b$, [
                            K[34] || (K[34] = e.createElementVNode(
                              "i",
                              { class: "ri-alert-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(w.$t("还没有下载声纹模型：请先在第 1 步下载。")),
                              1
                              /* TEXT */
                            )
                          ])),
                          e.createElementVNode("label", h$, [
                            e.withDirectives(e.createElementVNode(
                              "input",
                              {
                                "onUpdate:modelValue": K[16] || (K[16] = (oe) => C.value = oe),
                                type: "checkbox",
                                "data-test": "mm-setup-consent"
                              },
                              null,
                              512
                              /* NEED_PATCH */
                            ), [
                              [e.vModelCheckbox, C.value]
                            ]),
                            e.createElementVNode(
                              "span",
                              null,
                              e.toDisplayString(w.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。")),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createVNode(Qt, {
                            script: V.value,
                            disabled: u.value || !s.value.models.speaker,
                            onRecorded: K[17] || (K[17] = (oe) => T.value = oe),
                            onReset: K[18] || (K[18] = (oe) => T.value = null)
                          }, null, 8, ["script", "disabled"]),
                          e.createElementVNode("div", _$, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-btn primary",
                              disabled: u.value || !C.value || !T.value || !s.value.models.speaker,
                              "data-test": "mm-setup-voice-submit",
                              onClick: P
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(r.value === "voice" ? "ri-loader-4-line spin" : "ri-upload-2-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(w.$t("提交声纹")),
                                1
                                /* TEXT */
                              )
                            ], 8, B$),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              disabled: u.value || !C.value || !s.value.models.speaker,
                              "data-test": "mm-setup-voice-import",
                              onClick: te
                            }, e.toDisplayString(w.$t("改用已有的录音文件")), 9, S$)
                          ]),
                          F.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 1,
                              class: e.normalizeClass(["ss-note", F.value.ok ? "ok" : "danger"]),
                              "data-test": "mm-setup-voice-result"
                            },
                            e.toDisplayString(F.value.ok ? w.$t("声纹已采集（{s} 秒）", { s: F.value.seconds }) : F.value.error),
                            3
                            /* TEXT, CLASS */
                          )) : e.createCommentVNode("v-if", !0)
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : a.value === "ai" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 5 },
                      [
                        e.createCommentVNode(" 6 大模型 "),
                        e.createElementVNode("div", D$, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(w.$t("大模型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            w$,
                            e.toDisplayString(w.$t("整理议题和决议、生成执行方案、写周报和项目总结，用的是应用里当前选的大模型（会议转写和声纹不用它，只在本机）。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn primary",
                            disabled: u.value,
                            "data-test": "mm-setup-llm-test",
                            onClick: Q
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(r.value === "llm" ? "ri-loader-4-line spin" : "ri-flashlight-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(w.$t("测试连接")),
                              1
                              /* TEXT */
                            )
                          ], 8, C$),
                          X.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 0,
                              class: e.normalizeClass(["ss-note", X.value.ok ? "ok" : "warn"]),
                              "data-test": "mm-setup-llm-result"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(X.value.ok ? "ri-checkbox-circle-line" : "ri-alert-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                " " + e.toDisplayString(X.value.ok ? w.$t("大模型可用：回复「{r}」，用时 {s} 秒", { r: X.value.reply, s: ((X.value.ms || 0) / 1e3).toFixed(1) }) : w.$t("没连上大模型：纪要整理和拆任务会按规则兜底，效果差很多。请到应用的「设置 → 模型」里选一个能用的模型，再回来测试。")),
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
                    )) : a.value === "finish" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 6 },
                      [
                        e.createCommentVNode(" 完成 "),
                        e.createElementVNode("div", T$, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(w.$t("配置完成情况")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("ul", I$, [
                            (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(l, (oe) => e.createElementVNode(
                                "li",
                                {
                                  key: oe.key,
                                  class: e.normalizeClass(re(oe.key))
                                },
                                [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(re(oe.key) === "done" ? "ri-checkbox-circle-fill" : "ri-error-warning-line")
                                    },
                                    null,
                                    2
                                    /* CLASS */
                                  ),
                                  e.createElementVNode(
                                    "strong",
                                    null,
                                    e.toDisplayString(oe.title),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "span",
                                    null,
                                    e.toDisplayString(ne(oe.key)),
                                    1
                                    /* TEXT */
                                  ),
                                  re(oe.key) !== "done" ? (e.openBlock(), e.createElementBlock("button", {
                                    key: 0,
                                    type: "button",
                                    class: "ss-link",
                                    onClick: (pe) => G(oe.key)
                                  }, e.toDisplayString(w.$t("去配置")), 9, M$)) : e.createCommentVNode("v-if", !0)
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
                            A$,
                            e.toDisplayString(w.$t("没配好的也可以先用，之后点右上角「配置引导」继续。")),
                            1
                            /* TEXT */
                          )
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : e.createCommentVNode("v-if", !0),
                    N.value ? (e.openBlock(), e.createElementBlock("p", j$, [
                      K[35] || (K[35] = e.createElementVNode(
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
        e.createElementVNode("footer", z$, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: c.value <= 0,
            "data-test": "mm-setup-prev",
            onClick: K[19] || (K[19] = (oe) => G(m[c.value - 1]))
          }, e.toDisplayString(w.$t("上一步")), 9, L$),
          K[36] || (K[36] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          a.value !== "finish" && re(a.value) !== "done" ? (e.openBlock(), e.createElementBlock(
            "button",
            {
              key: 0,
              type: "button",
              class: "ss-link",
              "data-test": "mm-setup-skip",
              onClick: ee
            },
            e.toDisplayString(w.$t("先跳过")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          a.value !== "finish" ? (e.openBlock(), e.createElementBlock(
            "button",
            {
              key: 1,
              type: "button",
              class: "ss-btn primary",
              "data-test": "mm-setup-next",
              onClick: K[20] || (K[20] = (oe) => G(m[c.value + 1]))
            },
            e.toDisplayString(w.$t("下一步")),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn primary",
            disabled: u.value,
            "data-test": "mm-setup-done",
            onClick: Z
          }, e.toDisplayString(w.$t("完成")), 9, F$))
        ])
      ])
    ], 8, cV));
  }
}), U$ = /* @__PURE__ */ ce(P$, [["__scopeId", "data-v-f0da4bff"]]), O$ = {
  class: "mm-wb",
  "data-test": "mm-workbench"
}, R$ = { class: "mm-head" }, q$ = { class: "mm-head__top" }, K$ = { class: "mm-head__sub" }, H$ = ["title"], W$ = ["disabled", "title"], G$ = {
  key: 2,
  class: "ri-arrow-down-s-line"
}, Y$ = {
  key: 0,
  class: "mm-id__panel",
  "data-test": "mm-identity-panel"
}, J$ = { class: "mm-id__tip" }, Q$ = ["placeholder"], Z$ = {
  key: 1,
  class: "mm-id__state"
}, X$ = {
  key: 2,
  class: "mm-id__state danger"
}, x$ = {
  key: 3,
  class: "mm-id__list"
}, eb = ["disabled", "data-test", "onClick"], tb = { class: "mm-id__name" }, lb = {
  key: 0,
  class: "mm-id__tag"
}, nb = {
  key: 0,
  class: "mm-id__state"
}, ab = {
  class: "mm-tabs",
  role: "tablist"
}, ob = ["aria-selected", "data-test", "onClick"], sb = {
  key: 0,
  class: "mm-badge"
}, rb = {
  key: 0,
  class: "ss-note danger"
}, ib = {
  key: 1,
  class: "ss-note"
}, cb = {
  key: 0,
  class: "ss-note info mm-setup",
  "data-test": "mm-no-org"
}, db = ["disabled"], mb = {
  key: 1,
  class: "ss-note warn"
}, At = "totalclaw:meeting-mgmt-tab:v1", ub = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingMgmtWorkbenchView",
  setup(n) {
    const v = [
      { key: "home", title: t.t("首页") },
      { key: "meetings", title: t.t("会议") },
      { key: "tasks", title: t.t("任务") },
      { key: "projects", title: t.t("项目") },
      { key: "settings", title: t.t("系统设置") }
    ], l = ue.useNotificationStore(), m = ie, f = e.computed(() => m.value?.me ?? null), s = e.computed(() => he.value.tab), a = e.ref(""), c = e.ref(!1), i = e.ref(0), k = e.ref(null), N = e.reactive({}), u = e.ref(!1), r = e.computed(() => !!f.value?.isAdmin || (m.value?.settings.adminIds.length ?? 0) === 0), E = e.computed(() => !!m.value && (m.value.canSwitchIdentity ?? (r.value || !!Pe.value))), D = e.computed(() => v.filter((H) => H.key !== "settings" || !!f.value?.isAdmin)), o = e.computed(() => `${f.value?.person?.id || "none"}:${i.value}`);
    function g(H) {
      const ne = m.value?.badges;
      return ne ? H === "home" ? ne.home : H === "meetings" ? ne.meetings : H === "tasks" ? ne.tasks : 0 : 0;
    }
    function B(H, ne) {
      N[H] = typeof ne == "string" ? ne : "";
    }
    const L = e.computed(() => {
      if (s.value === "settings") return t.t("管理员");
      const H = N[s.value];
      return H || (f.value?.isAdmin ? t.t("管理员") : t.t("项目成员"));
    }), A = e.ref(null), C = e.ref(!1), T = e.ref(""), F = e.ref(!1), X = e.ref(""), M = e.ref(!1), z = e.ref({ depts: [], people: [] }), y = e.computed(() => Ft(z.value, T.value)), _ = e.computed(() => z.value.people.find((H) => H.id === Pe.value)?.name || ""), b = (H) => (m.value?.settings.adminIds || []).includes(H);
    async function q() {
      if (E.value) {
        C.value = !0, T.value = "", F.value = !0, X.value = "";
        try {
          z.value = await je();
        } catch (H) {
          X.value = le.errorMessage(H);
        } finally {
          F.value = !1;
        }
      }
    }
    function O() {
      if (C.value) {
        C.value = !1;
        return;
      }
      q();
    }
    async function h(H) {
      if (!M.value) {
        if (H === f.value?.person?.id) {
          C.value = !1;
          return;
        }
        M.value = !0;
        try {
          await J("identity.set", { personId: H }), await ve(), C.value = !1;
          const ne = f.value?.person?.name || "";
          l.success(t.t("当前身份已切换为 {name}", { name: ne }));
        } catch (ne) {
          X.value = le.errorMessage(ne), l.error(le.errorMessage(ne));
        } finally {
          M.value = !1;
        }
      }
    }
    function p(H) {
      if (!C.value) return;
      const ne = A.value;
      ne && H.target instanceof Node && ne.contains(H.target) || (C.value = !1);
    }
    async function d() {
      a.value = "";
      try {
        await ve();
      } catch (H) {
        a.value = le.errorMessage(H);
      }
    }
    async function U() {
      if (!c.value) {
        c.value = !0;
        try {
          await J("demo.load"), et(), await ve(), i.value += 1, l.success(t.t("演示数据已载入"));
        } catch (H) {
          l.error(le.errorMessage(H));
        } finally {
          c.value = !1;
        }
      }
    }
    let x = null;
    function R() {
      x || (x = setTimeout(() => {
        x = null, ve().catch(() => {
        });
        try {
          k.value?.refresh?.();
        } catch {
        }
      }, 300));
    }
    const Y = e.computed(() => !!m.value && !f.value?.person && m.value.org.peopleCount > 0 && !!m.value.canSwitchIdentity);
    e.watch(() => m.value?.setupPending, (H) => {
      H && !_t.value && (_t.value = !0, u.value = !0);
    }, { immediate: !0 }), e.watch(Y, (H) => {
      H && (u.value = !0);
    }, { immediate: !0 });
    function ae() {
      u.value = !1, et(), i.value += 1, l.success(t.t("配置已保存，可以开始使用了"));
    }
    e.watch(() => f.value, (H) => {
      H?.isAdmin && H.person?.id && il(H.person.id);
    }, { immediate: !0 }), e.watch(() => f.value?.person?.id, () => {
      for (const H of Object.keys(N)) delete N[H];
    }), e.watch([s, () => f.value?.isAdmin, m], () => {
      m.value && s.value === "settings" && !f.value?.isAdmin && Ne("home");
    }), e.watch(s, (H) => {
      try {
        localStorage.setItem(At, H);
      } catch {
      }
    });
    let re = null;
    return e.onMounted(() => {
      if (he.value.seq === 0)
        try {
          const H = localStorage.getItem(At);
          H && v.some((ne) => ne.key === H) && H !== "home" && Ne(H);
        } catch {
        }
      d(), re = Ce((H) => {
        H && (H.type === "changed" ? ((H.scope === "org" || H.scope === "all") && et(), R()) : H.type === "mobile" && m.value && (m.value = { ...m.value, mobile: { running: H.running, url: H.url } }));
      }), document.addEventListener("mousedown", p);
    }), e.onBeforeUnmount(() => {
      re?.(), x && clearTimeout(x), document.removeEventListener("mousedown", p);
    }), (H, ne) => (e.openBlock(), e.createElementBlock("div", O$, [
      e.createElementVNode("section", R$, [
        e.createElementVNode("div", q$, [
          e.createVNode(el),
          ne[11] || (ne[11] = e.createElementVNode(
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
            e.toDisplayString(H.$t("泰途会议智能管理")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            K$,
            e.toDisplayString(H.$t("会议 → 纪要 → 任务 → 跟进 → 归档，全流程闭环")),
            1
            /* TEXT */
          ),
          ne[12] || (ne[12] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          e.unref(m) ? (e.openBlock(), e.createElementBlock("span", {
            key: 0,
            class: e.normalizeClass(["mm-wecom", { on: e.unref(m).wecomConnected || e.unref(m).pushChannel === "webhook" }]),
            title: e.unref(m).wecomConnected ? H.$t("通讯录与消息卡片走企业微信") : e.unref(m).pushChannel === "webhook" ? H.$t("通知发到企微群（群机器人）") : H.$t("没有配置企业微信：通知只进系统内消息中心"),
            "data-test": "mm-wecom"
          }, e.toDisplayString(e.unref(m).wecomConnected ? H.$t("企微已连接") : e.unref(m).pushChannel === "webhook" ? H.$t("群机器人已连接") : H.$t("未连接企微")), 11, H$)) : e.createCommentVNode("v-if", !0),
          e.unref(m) && (f.value?.isAdmin || Y.value) ? (e.openBlock(), e.createElementBlock("button", {
            key: 1,
            type: "button",
            class: "ss-btn sm",
            "data-test": "mm-setup-open",
            onClick: ne[0] || (ne[0] = (j) => u.value = !0)
          }, [
            ne[8] || (ne[8] = e.createElementVNode(
              "i",
              { class: "ri-settings-4-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(H.$t("配置引导")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createElementVNode(
            "div",
            {
              ref_key: "idRoot",
              ref: A,
              class: "mm-id"
            },
            [
              e.createElementVNode("button", {
                type: "button",
                class: e.normalizeClass(["mm-id__pill", { switchable: E.value }]),
                disabled: !e.unref(m),
                title: E.value ? H.$t("切换当前身份") : H.$t("只有管理员可以切换身份"),
                "data-test": "mm-identity",
                onClick: O
              }, [
                f.value?.person ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(L.value) + " · " + e.toDisplayString(f.value.person.name),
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
                      e.toDisplayString(H.$t("选择身份")),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )),
                E.value ? (e.openBlock(), e.createElementBlock("i", G$)) : e.createCommentVNode("v-if", !0)
              ], 10, W$),
              C.value ? (e.openBlock(), e.createElementBlock("div", Y$, [
                e.createElementVNode(
                  "p",
                  J$,
                  e.toDisplayString(H.$t("切换后按这个人的角色显示按钮（管理员代办、演示用）")),
                  1
                  /* TEXT */
                ),
                e.unref(Pe) && e.unref(Pe) !== f.value?.person?.id && _.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "mm-id__back",
                  onClick: ne[1] || (ne[1] = (j) => h(e.unref(Pe)))
                }, [
                  ne[9] || (ne[9] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-go-back-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(H.$t("回到 {name}（管理员）", { name: _.value })),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": ne[2] || (ne[2] = (j) => T.value = j),
                  class: "mm-id__search",
                  type: "search",
                  placeholder: H.$t("搜索姓名")
                }, null, 8, Q$), [
                  [e.vModelText, T.value]
                ]),
                F.value ? (e.openBlock(), e.createElementBlock("p", Z$, [
                  ne[10] || (ne[10] = e.createElementVNode(
                    "i",
                    { class: "ri-loader-4-line spin" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(H.$t("正在加载人员…")),
                    1
                    /* TEXT */
                  )
                ])) : X.value ? (e.openBlock(), e.createElementBlock(
                  "p",
                  X$,
                  e.toDisplayString(X.value),
                  1
                  /* TEXT */
                )) : (e.openBlock(), e.createElementBlock("div", x$, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(y.value, (j) => (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      {
                        key: j.id
                      },
                      [
                        e.createElementVNode(
                          "h5",
                          null,
                          e.toDisplayString(j.name),
                          1
                          /* TEXT */
                        ),
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(j.people, ($) => (e.openBlock(), e.createElementBlock("button", {
                            key: $.id,
                            type: "button",
                            class: e.normalizeClass(["mm-id__row", { on: $.id === f.value?.person?.id }]),
                            disabled: M.value,
                            "data-test": `mm-identity-${$.id}`,
                            onClick: (S) => h($.id)
                          }, [
                            e.createElementVNode(
                              "span",
                              {
                                class: "mm-av",
                                style: e.normalizeStyle({ background: e.unref(de)($.name).color })
                              },
                              e.toDisplayString(e.unref(de)($.name).text),
                              5
                              /* TEXT, STYLE */
                            ),
                            e.createElementVNode(
                              "span",
                              tb,
                              e.toDisplayString($.name),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString($.title || ""),
                              1
                              /* TEXT */
                            ),
                            b($.id) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              lb,
                              e.toDisplayString(H.$t("管理员")),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0)
                          ], 10, eb))),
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
                  y.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                    "p",
                    nb,
                    e.toDisplayString(H.$t("找不到人员请联系管理员同步通讯录")),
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
        e.createElementVNode("nav", ab, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(D.value, (j) => (e.openBlock(), e.createElementBlock("button", {
              key: j.key,
              type: "button",
              role: "tab",
              class: e.normalizeClass(["mm-tab", { active: s.value === j.key }]),
              "aria-selected": s.value === j.key,
              "data-test": `mm-tab-${j.key}`,
              onClick: ($) => e.unref(Ne)(j.key)
            }, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(j.title),
                1
                /* TEXT */
              ),
              g(j.key) ? (e.openBlock(), e.createElementBlock(
                "em",
                sb,
                e.toDisplayString(g(j.key)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ], 10, ob))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      a.value && !e.unref(m) ? (e.openBlock(), e.createElementBlock("p", rb, [
        ne[13] || (ne[13] = e.createElementVNode(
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
            onClick: d
          },
          e.toDisplayString(H.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.unref(m) ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.unref(m).org.peopleCount === 0 ? (e.openBlock(), e.createElementBlock("p", cb, [
            ne[15] || (ne[15] = e.createElementVNode(
              "i",
              { class: "ri-team-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(r.value ? H.$t("还没有组织人员：可在「系统设置 → 通讯录同步」同步企业微信通讯录，也可以先载入演示数据走一遍全流程。") : H.$t("还没有组织人员，请联系管理员同步通讯录。")),
              1
              /* TEXT */
            ),
            r.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn sm primary",
              disabled: c.value,
              "data-test": "mm-demo-load",
              onClick: U
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(c.value ? "ri-loader-4-line spin" : "ri-magic-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(H.$t("载入演示数据")),
                1
                /* TEXT */
              )
            ], 8, db)) : e.createCommentVNode("v-if", !0)
          ])) : f.value?.person ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", mb, [
            ne[16] || (ne[16] = e.createElementVNode(
              "i",
              { class: "ri-user-search-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(H.$t("还没有选择当前身份：点右上角选择你是谁，按钮按你的角色显示。")),
              1
              /* TEXT */
            ),
            E.value ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                onClick: q
              },
              e.toDisplayString(H.$t("选择身份")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])),
          (e.openBlock(), e.createElementBlock("div", {
            key: o.value,
            class: "mm-body"
          }, [
            f.value?.person ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                s.value === "home" ? (e.openBlock(), e.createBlock(
                  ja,
                  {
                    key: 0,
                    ref_key: "tabRef",
                    ref: k,
                    onRole: ne[3] || (ne[3] = (j) => B("home", j))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : s.value === "meetings" ? (e.openBlock(), e.createBlock(
                  Xd,
                  {
                    key: 1,
                    ref_key: "tabRef",
                    ref: k,
                    onRole: ne[4] || (ne[4] = (j) => B("meetings", j))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : s.value === "tasks" ? (e.openBlock(), e.createBlock(
                  hp,
                  {
                    key: 2,
                    ref_key: "tabRef",
                    ref: k,
                    onRole: ne[5] || (ne[5] = (j) => B("tasks", j))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : s.value === "projects" ? (e.openBlock(), e.createBlock(
                  yy,
                  {
                    key: 3,
                    ref_key: "tabRef",
                    ref: k,
                    onRole: ne[6] || (ne[6] = (j) => B("projects", j))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : e.createCommentVNode("v-if", !0)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.createCommentVNode("v-if", !0),
            s.value === "settings" ? (e.openBlock(), e.createBlock(
              iV,
              {
                key: 1,
                ref_key: "tabRef",
                ref: k
              },
              null,
              512
              /* NEED_PATCH */
            )) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock("p", ib, [
        ne[14] || (ne[14] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(H.$t("正在加载工作台…")),
          1
          /* TEXT */
        )
      ])),
      u.value ? (e.openBlock(), e.createBlock(U$, {
        key: 3,
        onClose: ne[7] || (ne[7] = (j) => u.value = !1),
        onDone: ae
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), vb = /* @__PURE__ */ ce(ub, [["__scopeId", "data-v-8b277d9c"]]), ht = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:pinyin-pro"];
if (!ht) throw new Error("宿主模块未就绪：npm:pinyin-pro");
ht.default;
const pb = /* @__PURE__ */ xt({
  __proto__: null
}, [ht]);
export {
  vb as default
};
