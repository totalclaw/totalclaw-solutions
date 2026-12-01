function al(n, v) {
  for (var l = 0; l < v.length; l++) {
    const p = v[l];
    if (typeof p != "string" && !Array.isArray(p)) {
      for (const E in p)
        if (E !== "default" && !(E in n)) {
          const r = Object.getOwnPropertyDescriptor(p, E);
          r && Object.defineProperty(n, E, r.get ? r : {
            enumerable: !0,
            get: () => p[E]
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
const ge = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/stores/notification.ts"];
if (!ge) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/stores/notification.ts");
ge.default;
const Ot = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/PageBackButton.vue"];
if (!Ot) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/PageBackButton.vue");
const ol = Ot.default, bt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/ipcPlain.ts"];
if (!bt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/ipcPlain.ts");
bt.default;
const ee = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts"];
if (!ee) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts");
ee.default;
async function Z(n, v) {
  const l = window.electronAPI?.workbenches?.meetingMgmt;
  if (!l?.invoke) throw new Error(t.t("泰途会议智能管理接口不可用，请重启应用"));
  return l.invoke(n, bt.toPlain(v ?? {}));
}
function Ae(n) {
  const v = window.electronAPI?.workbenches?.meetingMgmt;
  return v?.onEvent ? v.onEvent(n) : () => {
  };
}
const Ce = {
  contacts: "https://work.weixin.qq.com/wework_admin/frame#contacts",
  apps: "https://work.weixin.qq.com/wework_admin/frame#apps",
  profile: "https://work.weixin.qq.com/wework_admin/frame#profile",
  webhookDoc: "https://developer.work.weixin.qq.com/document/path/91770"
};
function be(n) {
  if (!n) return;
  const v = window.electronAPI;
  typeof v?.openExternal == "function" ? v.openExternal(n) : typeof v?.shell?.openExternal == "function" ? v.shell.openExternal(n) : window.open(n, "_blank", "noopener");
}
const ce = e.ref(null), Tt = e.ref(!1);
async function Ve() {
  const n = await Z("boot");
  return ce.value = n, n;
}
const at = e.ref(""), Se = e.ref({ tab: "home", seq: 0 });
function he(n) {
  Se.value = { tab: n, seq: Se.value.seq + 1 };
}
const yt = e.ref("");
function sl(n) {
  yt.value = n, he("settings");
}
function Ee(n) {
  const v = n.kind === "task" ? "tasks" : n.kind === "meeting" || n.kind === "meeting_plan" ? "meetings" : "projects";
  Se.value = { tab: v, link: n, seq: Se.value.seq + 1 };
}
const dt = {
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
}, Rt = [
  { key: "upload", label: t.t("上传"), statuses: ["pending_upload"] },
  { key: "process", label: t.t("处理"), statuses: ["processing", "failed", "pending_assign"] },
  { key: "confirm", label: t.t("发言确认"), statuses: ["pending_confirm"] },
  { key: "review", label: t.t("终审"), statuses: ["pending_review"] },
  { key: "final", label: t.t("定稿"), statuses: ["finalized", "ended"] },
  { key: "plan", label: t.t("方案"), statuses: ["pending_owner", "plan_confirm"] },
  { key: "dispatched", label: t.t("已派发"), statuses: ["dispatched"] }
];
function rl(n) {
  const v = Rt.findIndex((l) => l.statuses.includes(n));
  return v < 0 ? 0 : v;
}
const gt = {
  offline: t.t("线下"),
  tencent: t.t("腾讯会议"),
  zoom: t.t("Zoom")
}, Je = {
  to_accept: t.t("待接收"),
  not_started: t.t("未开始"),
  in_progress: t.t("进行中"),
  done: t.t("已完成"),
  cancelled: t.t("已取消")
};
function ht(n) {
  return n ? n.stage === "review" ? t.t("异议处理中 · 待复核") : n.stage === "dept_reply" ? t.t("异议处理中 · 待部门回应") : n.stage === "arbitration" ? t.t("异议处理中 · 待裁决") : "" : "";
}
const ft = {
  content: t.t("任务内容"),
  time: t.t("时间节点"),
  requirement: t.t("执行要求")
}, ot = {
  active: t.t("进行中"),
  closing: t.t("结项中"),
  archived: t.t("已归档")
}, il = {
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
}, cl = {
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
}, dl = {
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
  task_progress: t.t("进度更新"),
  speech_dispute: t.t("发言人说不是本人")
}, It = ["#e05a8a", "#3b82f6", "#f59e0b", "#8b5cf6", "#ef4444", "#0ea5a4", "#16a34a", "#6366f1", "#d97706", "#0284c7"];
function pe(n) {
  const v = String(n || "?");
  let l = 0;
  for (const p of v) l = l * 31 + p.charCodeAt(0) >>> 0;
  return { text: v.slice(0, 1), color: It[l % It.length] };
}
const _t = (n) => n && /^\d{4}-\d{2}-\d{2}$/.test(n) ? n.slice(5) : n || "-";
function Nt(n) {
  if (!n) return "-";
  const v = new Date(n), l = (p) => String(p).padStart(2, "0");
  return `${v.getFullYear()}-${l(v.getMonth() + 1)}-${l(v.getDate())}`;
}
function Me(n) {
  const v = Math.max(0, Math.floor(n || 0)), l = Math.floor(v / 3600), p = Math.floor(v % 3600 / 60), E = v % 60, r = (s) => String(s).padStart(2, "0");
  return l ? `${l}:${r(p)}:${r(E)}` : `${r(p)}:${r(E)}`;
}
function ml(n, v = Date.now()) {
  if (!n) return "";
  const l = v - n;
  if (l < 6e4) return t.t("刚刚");
  if (l < 36e5) return t.t("{n} 分钟前", { n: Math.floor(l / 6e4) });
  const p = new Date(n), E = (c) => String(c).padStart(2, "0"), r = new Date(v), s = new Date(v - 864e5), o = `${E(p.getHours())}:${E(p.getMinutes())}`;
  return p.toDateString() === r.toDateString() ? t.t("今天 {t}", { t: o }) : p.toDateString() === s.toDateString() ? t.t("昨天 {t}", { t: o }) : `${E(p.getMonth() + 1)}-${E(p.getDate())} ${o}`;
}
const Vt = e.ref(!1), kt = e.ref(""), qt = "totalclaw:meeting-mgmt-operator:v1";
function ul() {
  try {
    return localStorage.getItem(qt) || "";
  } catch {
    return "";
  }
}
const Re = e.ref(ul());
function pl(n) {
  Re.value = n;
  try {
    localStorage.setItem(qt, n);
  } catch {
  }
}
let qe = null;
function Le(n = !1) {
  if (!n && qe && Date.now() - qe.at < 3e4) return qe.data;
  const v = Z("people.list").then((l) => ({ depts: l?.depts ?? [], people: l?.people ?? [] }));
  return qe = { at: Date.now(), data: v }, v.catch(() => {
    qe = null;
  }), v;
}
function nt() {
  qe = null;
}
function Kt(n, v = "", l) {
  const p = v.trim().toLowerCase(), E = n.people.filter((c) => !c.left && !0 && (!p || c.name.toLowerCase().includes(p) || (c.title || "").toLowerCase().includes(p))), r = [], s = /* @__PURE__ */ new Set();
  for (const c of n.depts) {
    const N = E.filter((V) => V.deptId === c.id);
    s.add(c.id), N.length && r.push({ id: c.id, name: c.name, people: N });
  }
  const o = E.filter((c) => !s.has(c.deptId));
  return o.length && r.push({ id: "", name: t.t("其他"), people: o }), r;
}
const Be = (n) => String(n).padStart(2, "0");
function we(n) {
  if (!n) return "-";
  const v = new Date(n);
  return `${v.getFullYear()}-${Be(v.getMonth() + 1)}-${Be(v.getDate())} ${Be(v.getHours())}:${Be(v.getMinutes())}`;
}
function Ht(n) {
  if (!n) return "-";
  const v = new Date(n);
  return `${Be(v.getMonth() + 1)}-${Be(v.getDate())}`;
}
function st(n) {
  const v = new Date(n);
  return `${v.getFullYear()}-${Be(v.getMonth() + 1)}-${Be(v.getDate())}`;
}
function vl(n) {
  const v = new Date(n);
  return `${st(n)}T${Be(v.getHours())}:${Be(v.getMinutes())}`;
}
function kl(n) {
  const v = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(n || "");
  return v ? new Date(+v[1], +v[2] - 1, +v[3], +v[4], +v[5]).getTime() : NaN;
}
function yl(n) {
  const v = Number(n) || 0;
  return v >= 1024 ** 3 ? `${(v / 1024 ** 3).toFixed(2)} GB` : v >= 1024 ** 2 ? `${(v / 1024 ** 2).toFixed(1)} MB` : v >= 1024 ? `${Math.round(v / 1024)} KB` : `${v} B`;
}
function gl(n) {
  const v = Math.round(Number(n) || 0);
  if (!v) return "";
  const l = Math.max(1, Math.round(v / 60));
  return l < 60 ? t.t("{n} 分钟", { n: l }) : t.t("{h} 小时 {m} 分", { h: Math.floor(l / 60), m: Be(l % 60) });
}
function fl(n) {
  const v = Math.max(0, Math.floor(n / 1e3));
  if (v < 60) return t.t("{n} 秒", { n: v });
  const l = Math.floor(v / 60);
  return l < 60 ? t.t("{m} 分 {s} 秒", { m: l, s: v % 60 }) : t.t("{h} 小时 {m} 分", { h: Math.floor(l / 60), m: Be(l % 60) });
}
function Nl(n) {
  return n >= 5 && n < 11 ? t.t("早上好") : n >= 11 && n < 13 ? t.t("中午好") : n >= 13 && n < 18 ? t.t("下午好") : t.t("晚上好");
}
const Vl = () => [t.t("周日"), t.t("周一"), t.t("周二"), t.t("周三"), t.t("周四"), t.t("周五"), t.t("周六")];
function Mt(n, v = Date.now()) {
  const l = /^(\d{4})-(\d{2})-(\d{2})$/.exec(n || "");
  if (!l) return { day: "", md: n || "-" };
  const p = `${l[2]}-${l[3]}`;
  if (n === st(v)) return { day: t.t("今天"), md: p };
  if (n === st(v + 864e5)) return { day: t.t("明天"), md: p };
  const E = new Date(+l[1], +l[2] - 1, +l[3]).getDay();
  return { day: Vl()[E], md: p };
}
const Ge = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
function El(n) {
  const v = n + 1;
  let l = !1;
  try {
    l = String(t.i18n.global.locale.value || "zh-CN") === "zh-CN";
  } catch {
    l = !0;
  }
  if (!l) return String(v);
  const p = Ge[10];
  return v <= 10 ? Ge[v] : v < 20 ? p + Ge[v - 10] : v < 100 ? Ge[Math.floor(v / 10)] + p + (v % 10 ? Ge[v % 10] : "") : String(v);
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
}, Ke = {
  extract: t.t("提取音轨"),
  transcribe: t.t("转写"),
  diarize: t.t("识别发言人"),
  parse: t.t("解析文字记录"),
  organize: t.t("AI 整理纪要"),
  done: t.t("处理完成")
}, At = {
  audio: t.t("录音"),
  video: t.t("录屏"),
  transcript: t.t("文字记录")
};
function jt(n, v) {
  const l = Array.isArray(n) ? n : [], p = {
    all: l.length,
    meeting: l.filter((s) => s.group === "meeting").length,
    task: l.filter((s) => s.group === "task").length,
    project: l.filter((s) => s.group === "project").length
  }, E = v === "all" ? l : l.filter((s) => s.group === v), r = (s) => E.filter((o) => o.urgency === s).sort((o, c) => (o.at || 0) - (c.at || 0));
  return { counts: p, urgent: r("urgent"), today: r("today"), week: r("week") };
}
function $l(n) {
  if (!n) return "";
  const v = n.me?.person?.name;
  if (v && (n.projects || []).some((p) => p.ownerName === v)) return t.t("项目负责人");
  const l = new Set((n.todos || []).map((p) => p.type));
  return l.has("arbitrate") || l.has("review_report") ? t.t("项目负责人") : l.has("review_minutes") || l.has("assign_speaker") || l.has("decide_tasks") || l.has("assign_owner") || l.has("retry_process") || l.has("resolve_dispute") || l.has("proxy_confirm") ? t.t("主持人") : l.has("confirm_plan") || l.has("review_objection") ? t.t("任务负责人") : l.has("accept_task") || l.has("update_progress") || l.has("dept_reply") ? t.t("部门负责人") : l.has("confirm_speech") ? t.t("发言人") : n.me?.isAdmin ? t.t("管理员") : t.t("项目成员");
}
function bl(n, v) {
  if (!n) return "";
  const l = n.meeting.status;
  return n.my.isPlanOwner && (l === "plan_confirm" || l === "dispatched") ? t.t("任务负责人") : n.my.isHost ? t.t("主持人") : n.my.isPlanOwner ? t.t("任务负责人") : n.my.isSpeaker ? t.t("发言人") : v && n.meeting.attendeeIds.includes(v) ? t.t("参会人") : t.t("项目成员");
}
function He(n, v) {
  return n.speakers.find((l) => l.label === v)?.personId;
}
function mt(n, v) {
  return n.speakers.find((l) => l.label === v);
}
function hl(n, v) {
  return mt(n, v)?.kind === "ignored";
}
function ut(n, v) {
  const l = mt(n.meeting, v);
  if (l?.kind === "external") return l.externalName || v;
  if (l?.kind === "ignored") return t.t("无效 / 杂音");
  const p = l?.personId;
  return p && n.names[p] ? n.names[p].name : t.t("未识别 {label}", { label: v });
}
function _l(n, v) {
  const l = mt(n.meeting, v);
  return l?.kind === "external" ? t.t("外部") : l?.personId && n.names[l.personId]?.left ? t.t("已离职") : "";
}
function Qe(n, v, l) {
  if (mt(n.meeting, v)?.kind) return !1;
  if (n.my.myLabels.includes(v)) return !0;
  const p = He(n.meeting, v);
  return !!l && p === l;
}
function Bl(n, v) {
  const l = n.meeting;
  return l.status !== "pending_confirm" || !l.segments.some((E) => Qe(n, E.speakerLabel, v)) ? !1 : n.my.isHost ? (v ? l.confirmations.find((E) => E.personId === v) : void 0)?.status === "pending" : !0;
}
function Sl(n, v, l = 2) {
  const p = n.meeting.segments.map((r, s) => ({ s: r, idx: s })).sort((r, s) => r.s.start - s.s.start || r.idx - s.idx).map((r) => r.s), E = /* @__PURE__ */ new Map();
  for (let r = 0; r < p.length; r++) {
    const s = p[r];
    if (!Qe(n, s.speakerLabel, v)) continue;
    const o = [];
    for (let c = r - 1; c >= 0 && o.length < l; c--) {
      const N = p[c];
      if (Qe(n, N.speakerLabel, v)) break;
      o.unshift(N);
    }
    o.length && E.set(s.id, o);
  }
  return E;
}
function Dl(n) {
  const v = n.meeting, l = new Map(v.segments.map((o) => [o.id, o])), p = /* @__PURE__ */ new Set(), E = [], r = (o) => {
    const c = [];
    for (const N of o) {
      const V = l.get(N);
      if (!V) continue;
      const g = ut(n, V.speakerLabel);
      c.includes(g) || c.push(g);
    }
    return c;
  };
  for (const o of v.topics || []) {
    const c = (o.segmentIds || []).filter((N) => l.has(N) && !p.has(N));
    c.forEach((N) => p.add(N)), E.push({ id: o.id, title: o.title, segmentIds: c, speakers: r(c) });
  }
  const s = v.segments.filter((o) => !p.has(o.id)).sort((o, c) => o.start - c.start).map((o) => o.id);
  return s.length && E.push({ id: "__rest", title: E.length ? t.t("其他发言") : t.t("全部发言"), segmentIds: s, speakers: r(s) }), E;
}
function wl(n, v) {
  const l = n?.log?.length ? n.log[n.log.length - 1].at : void 0;
  return Math.max(v || 0, l || 0, n?.startedAt || 0) || void 0;
}
const Cl = 10 * 6e4, Wt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:qrcode"];
if (!Wt) throw new Error("宿主模块未就绪：npm:qrcode");
const Gt = Wt.default;
function Pe(n) {
  return !!n.objection && n.objection.stage !== "resolved";
}
function Tl(n) {
  if (Pe(n)) {
    const v = n.objection.stage;
    if (v === "review") return t.t("待复核");
    if (v === "dept_reply") return t.t("待部门回应");
    if (v === "arbitration") return t.t("待裁决");
  }
  return Je[n.status] ?? n.status;
}
function Il(n) {
  return Pe(n) ? ht(n.objection) : Je[n.status] ?? n.status;
}
function Yt(n) {
  if (Pe(n)) return "bad";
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
function Ml(n) {
  return n.status === "done" || n.status === "cancelled" ? "done" : n.status === "to_accept" || Pe(n) ? "action" : "doing";
}
function zt(n) {
  const v = (l) => l.status === "done" || l.status === "cancelled" ? 1 : 0;
  return [...n].sort((l, p) => v(l) - v(p) || +!!p.overdue - +!!l.overdue || String(l.due || "9999").localeCompare(String(p.due || "9999")) || String(l.title).localeCompare(String(p.title)));
}
function Al(n, v) {
  if (v === "status")
    return [
      { key: "action", title: t.t("需要处理") },
      { key: "doing", title: t.t("进行中") },
      { key: "done", title: t.t("已完成") }
    ].map((E) => ({ key: E.key, title: E.title, tasks: zt(n.filter((r) => Ml(r) === E.key)), collapsedByDefault: E.key === "done" })).filter((E) => E.tasks.length > 0);
  const l = /* @__PURE__ */ new Map();
  for (const p of n) {
    const E = v === "project" ? p.projectId : p.deptId, r = (v === "project" ? p.projectName : p.deptName) || t.t("未分类"), s = l.get(E) ?? { title: r, tasks: [] };
    s.tasks.push(p), l.set(E, s);
  }
  return [...l.entries()].map(([p, E]) => ({ key: p, title: E.title, tasks: zt(E.tasks), collapsedByDefault: !1 })).sort((p, E) => p.title.localeCompare(E.title, "zh-CN"));
}
function jl(n, v) {
  const l = v.trim().toLowerCase();
  return l ? n.filter((p) => [p.title, p.meetingTitle, p.deptName, p.assigneeName, p.ownerName, p.projectName, p.standard].some((E) => String(E || "").toLowerCase().includes(l))) : n;
}
function Te(n) {
  const v = Number(n);
  return Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : 0;
}
function St(n, v) {
  return v > 0 ? Te(n / v * 100) : 0;
}
const _e = (n) => String(n).padStart(2, "0");
function Ie(n, v = !1) {
  if (!n) return "—";
  const l = new Date(n), p = `${l.getFullYear()}-${_e(l.getMonth() + 1)}-${_e(l.getDate())} ${_e(l.getHours())}:${_e(l.getMinutes())}`;
  return v ? `${p}:${_e(l.getSeconds())}` : p;
}
function Ye(n) {
  if (!n) return "";
  const v = new Date(n);
  return `${_e(v.getMonth() + 1)}-${_e(v.getDate())} ${_e(v.getHours())}:${_e(v.getMinutes())}`;
}
function Et(n) {
  if (!n) return "";
  const v = new Date(n);
  return `${_e(v.getMonth() + 1)}-${_e(v.getDate())}`;
}
function zl(n = Date.now()) {
  const v = new Date(n);
  return `${v.getFullYear()}-${_e(v.getMonth() + 1)}-${_e(v.getDate())}`;
}
function $t(n, v, l = "") {
  if (!v) return l;
  const p = n?.[v];
  return p ? typeof p == "string" ? p : p.name || l || v : l || v;
}
const Ll = /* @__PURE__ */ new Set([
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
function Fl(n) {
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
function Pl(n) {
  return (n ?? []).filter((v) => Ll.has(v.action)).sort((v, l) => l.at - v.at);
}
function Ul(n) {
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
function Ol(n, v) {
  const l = {}, p = n.title.trim(), E = n.standard.trim(), r = n.due.trim();
  return p && p !== v.title && (l.title = p), E && E !== v.standard && (l.standard = E), r && r !== v.due && (l.due = r), Object.keys(l).length ? l : void 0;
}
function Rl(n) {
  return { title: n.title, standard: n.standard, due: n.objection?.suggestedDue || n.due };
}
function ql(n, v) {
  return v?.review || v?.reply || v?.escalate || v?.arbitrate || Pe(n) ? "objection" : "detail";
}
function Kl(n, v, l, p = {}) {
  return v ? p.arbitrate ? t.t("项目负责人") : p.review ? t.t("任务负责人") : p.accept || p.object || p.progress || p.complete || p.change || p.reply || p.escalate || n.assigneeId === v ? t.t("部门负责人") : (n.ownerIds?.length ? n.ownerIds : [n.ownerId]).includes(v) ? t.t("任务负责人") : l && l === v ? t.t("项目负责人") : t.t("项目成员") : "";
}
function Hl(n, v) {
  return !n || !v ? "" : n.ownerId === v ? t.t("项目负责人") : n.memberIds.includes(v) ? t.t("项目成员") : "";
}
const Jt = ["active", "closing", "archived"];
function Wl(n) {
  const v = Jt.indexOf(n);
  return v < 0 ? 0 : v;
}
function Gl(n) {
  return n === "active" ? "brand" : n === "closing" ? "warn" : "muted";
}
function ze(n, v = [], l = {}) {
  if (n.kind === "objection") {
    const r = v.find((s) => s.id === n.id)?.objection?.stage === "arbitration" && l.canArbitrate ? t.t("去裁决") : t.t("去处理");
    return { chip: t.t("异议"), tone: "warn", action: r, link: { kind: "task", id: n.id } };
  }
  if (n.kind === "meeting") return { chip: t.t("会议"), tone: "brand", action: t.t("查看"), link: { kind: "meeting", id: n.id } };
  const p = v.find((E) => E.id === n.id)?.overdue;
  return { chip: p ? t.t("逾期") : t.t("未完成"), tone: p ? "bad" : "", action: t.t("查看"), link: { kind: "task", id: n.id } };
}
function Lt(n) {
  const v = n ?? [], l = new Set(v.filter((p) => p.kind === "objection").map((p) => p.id));
  return v.filter((p) => !(p.kind === "task" && l.has(p.id)));
}
function Yl(n) {
  return n ? n.kind === "project" ? { projectId: n.id, tab: "overview" } : n.kind === "project_summary" ? { projectId: n.id, tab: "summary" } : n.kind === "report" ? n.anchor ? { projectId: n.id, reportId: n.anchor, tab: "reports" } : { projectId: n.id, reportId: n.id, tab: "reports" } : null : null;
}
function Qt(n, v, l) {
  const p = Math.max(1, Math.ceil(n.length / l)), E = Math.min(Math.max(1, v), p);
  return { rows: n.slice((E - 1) * l, E * l), page: E, pages: p };
}
function rt(n) {
  if (typeof n == "string") return n;
  if (n && typeof n == "object") {
    const v = n;
    for (const l of ["url", "link", "href"]) if (typeof v[l] == "string") return v[l];
  }
  return "";
}
function Dt(n, v, l) {
  const p = l.trim().toLowerCase();
  return p ? [n.name, n.title, v].some((E) => String(E || "").toLowerCase().includes(p)) : !0;
}
async function it(n) {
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
function Jl(n) {
  if (!n) return "";
  const v = window.electronAPI?.getPathForFile;
  try {
    return (v ? v(n) : n.path) || "";
  } catch {
    return "";
  }
}
const Ql = { class: "mm-mob__bar" }, Zl = { class: "mm-mob__visual" }, Xl = ["title"], xl = ["src", "alt"], en = {
  key: 1,
  class: "mm-mob__qr-ph"
}, tn = {
  key: 1,
  class: "mm-mob__idle-ico",
  "aria-hidden": "true"
}, ln = { class: "mm-mob__info" }, nn = { class: "mm-mob__top" }, an = { class: "mm-mob__title" }, on = { class: "mm-mob__pill" }, sn = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, rn = {
  key: 1,
  class: "muted"
}, cn = {
  key: 0,
  class: "mm-mob__pill info",
  "data-test": "mm-mobile-public"
}, dn = {
  key: 0,
  class: "mm-mob__desc"
}, mn = { class: "mm-mob__note" }, un = { class: "mm-mob__ops" }, pn = ["disabled"], vn = ["disabled"], kn = {
  key: 0,
  class: "ss-note danger mm-mob__strip"
}, yn = {
  key: 1,
  class: "ss-note warn mm-mob__lan mm-mob__strip",
  "data-test": "mm-mobile-lan"
}, gn = { class: "mm-card__head" }, fn = ["disabled"], Nn = ["disabled"], Vn = {
  key: 0,
  class: "ss-note danger"
}, En = { class: "mm-mob__addr" }, $n = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, bn = {
  key: 1,
  class: "muted"
}, hn = {
  key: 1,
  class: "mm-mob__qr"
}, _n = ["src", "alt"], Bn = {
  key: 1,
  class: "mm-mob__qr-ph"
}, Sn = { class: "mm-mob__qr-text" }, Dn = { class: "mm-mob__qr-acts" }, wn = {
  key: 2,
  class: "ss-note warn mm-mob__lan",
  "data-test": "mm-mobile-lan"
}, Cn = {
  key: 3,
  class: "ss-note info",
  "data-test": "mm-mobile-public"
}, Tn = { class: "mm-mob__note" }, In = { class: "mm-mob-modal__box" }, Mn = { class: "mm-mob-modal__head" }, An = ["src", "alt"], jn = {
  key: 0,
  class: "mono"
}, zn = /* @__PURE__ */ e.defineComponent({
  __name: "MobileAccessCard",
  props: {
    compact: { type: Boolean }
  },
  setup(n) {
    const v = ge.useNotificationStore(), l = e.ref({ ...ce.value?.mobile ?? {}, running: !!ce.value?.mobile.running }), p = e.ref(!1), E = e.ref(""), r = e.ref(""), s = e.ref(""), o = e.ref(!1), c = e.computed(() => ce.value?.me?.person ?? null), N = e.computed(() => !!ce.value?.me?.isAdmin);
    async function V() {
      if (r.value = "", s.value = "", o.value = !1, !(!l.value.running || !c.value))
        try {
          const i = rt(await Z("mobile.link", {}));
          if (!i) return;
          r.value = i, s.value = await Gt.toDataURL(i, { margin: 1, width: 264 }).catch(() => "");
        } catch (i) {
          E.value = ee.errorMessage(i);
        }
    }
    async function g() {
      try {
        const i = await Z("mobile.status");
        i && (l.value = { ...i, running: !!i.running });
      } catch (i) {
        E.value = ee.errorMessage(i);
      }
    }
    async function d(i) {
      p.value = !0, E.value = "";
      try {
        const b = await Z(i ? "mobile.start" : "mobile.stop");
        b && typeof b == "object" && "running" in b ? l.value = { ...b, running: !!b.running } : await g(), v.success(i ? t.t("手机页服务已开启") : t.t("手机页服务已停止"));
      } catch (b) {
        E.value = ee.errorMessage(b);
      } finally {
        p.value = !1;
      }
    }
    async function $() {
      r.value && await it(r.value) && v.success(t.t("已复制专属链接"));
    }
    function _(i) {
      i.key === "Escape" && o.value && (o.value = !1);
    }
    e.watch(() => [l.value.running, l.value.url, c.value?.id], () => {
      V();
    });
    let k = null;
    return e.onMounted(() => {
      g().then(V), k = Ae((i) => {
        i.type === "mobile" && (l.value = { ...l.value, running: i.running, url: i.url }, ce.value && (ce.value.mobile = { ...ce.value.mobile, running: i.running, url: i.url }), g());
      }), document.addEventListener("keydown", _);
    }), e.onBeforeUnmount(() => {
      k?.(), document.removeEventListener("keydown", _);
    }), (i, b) => (e.openBlock(), e.createElementBlock(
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
            e.createElementVNode("div", Ql, [
              e.createElementVNode("div", Zl, [
                l.value.running ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    s.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-mob__qr-btn",
                      title: i.$t("用手机扫码打开"),
                      onClick: b[0] || (b[0] = (T) => o.value = !0)
                    }, [
                      e.createElementVNode("img", {
                        src: s.value,
                        alt: i.$t("我的手机端专属链接二维码"),
                        width: "84",
                        height: "84",
                        "data-test": "mm-mobile-qr"
                      }, null, 8, xl),
                      b[9] || (b[9] = e.createElementVNode(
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
                    ], 8, Xl)) : (e.openBlock(), e.createElementBlock("span", en, [...b[10] || (b[10] = [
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
                )) : (e.openBlock(), e.createElementBlock("span", tn, [...b[11] || (b[11] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-smartphone-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])]))
              ]),
              e.createElementVNode("div", ln, [
                e.createElementVNode("div", nn, [
                  e.createElementVNode("span", an, [
                    b[12] || (b[12] = e.createElementVNode(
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
                      e.toDisplayString(i.$t("手机端")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", l.value.running ? "ok" : ""]),
                        "data-test": "mm-mobile-state"
                      },
                      e.toDisplayString(l.value.running ? i.$t("运行中") : i.$t("未开启")),
                      3
                      /* TEXT, CLASS */
                    )
                  ]),
                  e.createElementVNode("span", on, [
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(i.$t("局域网地址")),
                      1
                      /* TEXT */
                    ),
                    l.value.running && l.value.url ? (e.openBlock(), e.createElementBlock(
                      "b",
                      sn,
                      e.toDisplayString(l.value.url),
                      1
                      /* TEXT */
                    )) : (e.openBlock(), e.createElementBlock(
                      "b",
                      rn,
                      e.toDisplayString(N.value ? i.$t("服务未开启") : i.$t("服务未开启，请管理员在首页开启")),
                      1
                      /* TEXT */
                    ))
                  ]),
                  l.value.publicBase && !(l.value.running && l.value.lanOnly) ? (e.openBlock(), e.createElementBlock("span", cn, [
                    b[13] || (b[13] = e.createElementVNode(
                      "i",
                      { class: "ri-global-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(i.$t("消息里的链接用外网地址：{url}", { url: l.value.publicBase })),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0)
                ]),
                l.value.running ? (e.openBlock(), e.createElementBlock("p", dn, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(i.$t("用手机扫码打开")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(c.value ? i.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: c.value.name }) : i.$t("当前身份无效，无法生成专属链接")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode(
                  "p",
                  mn,
                  e.toDisplayString(i.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("div", un, [
                l.value.running && r.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      "data-test": "mm-mobile-copy",
                      onClick: $
                    }, [
                      b[14] || (b[14] = e.createElementVNode(
                        "i",
                        { class: "ri-file-copy-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(i.$t("复制链接")),
                        1
                        /* TEXT */
                      )
                    ]),
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      "data-test": "mm-mobile-open",
                      onClick: b[1] || (b[1] = (T) => e.unref(be)(r.value))
                    }, [
                      b[15] || (b[15] = e.createElementVNode(
                        "i",
                        { class: "ri-external-link-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(i.$t("在浏览器打开")),
                        1
                        /* TEXT */
                      )
                    ])
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0),
                N.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 1 },
                  [
                    l.value.running ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: p.value,
                      "data-test": "mm-mobile-stop",
                      onClick: b[3] || (b[3] = (T) => d(!1))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(p.value ? "ri-loader-4-line spin" : "ri-stop-circle-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(i.$t("停止服务")),
                        1
                        /* TEXT */
                      )
                    ], 8, vn)) : (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn primary sm",
                      disabled: p.value,
                      "data-test": "mm-mobile-start",
                      onClick: b[2] || (b[2] = (T) => d(!0))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(p.value ? "ri-loader-4-line spin" : "ri-play-circle-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(i.$t("开启手机页服务")),
                        1
                        /* TEXT */
                      )
                    ], 8, pn))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ]),
            E.value ? (e.openBlock(), e.createElementBlock("p", kn, [
              b[16] || (b[16] = e.createElementVNode(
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
            l.value.running && l.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", yn, [
              b[17] || (b[17] = e.createElementVNode(
                "i",
                { class: "ri-wifi-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(i.$t("这是公司内网地址：手机要连公司 Wi-Fi（和这台电脑同一个网络）才能打开，用 4G 或在公司外面打不开。发到企业微信的消息里也会注明这一点。")) + " ",
                  1
                  /* TEXT */
                ),
                N.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(i.$t("要在外面也能打开，需要一个外网能访问到这台电脑的地址，填到 系统设置 → 企业微信 →「卡片跳转地址前缀」。")),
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
            e.createElementVNode("header", gn, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(i.$t("手机端")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", l.value.running ? "ok" : ""]),
                  "data-test": "mm-mobile-state"
                },
                e.toDisplayString(l.value.running ? i.$t("运行中") : i.$t("未开启")),
                3
                /* TEXT, CLASS */
              ),
              b[18] || (b[18] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              N.value ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  l.value.running ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-btn sm",
                    disabled: p.value,
                    "data-test": "mm-mobile-stop",
                    onClick: b[5] || (b[5] = (T) => d(!1))
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(p.value ? "ri-loader-4-line spin" : "ri-stop-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(i.$t("停止服务")),
                      1
                      /* TEXT */
                    )
                  ], 8, Nn)) : (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn primary sm",
                    disabled: p.value,
                    "data-test": "mm-mobile-start",
                    onClick: b[4] || (b[4] = (T) => d(!0))
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(p.value ? "ri-loader-4-line spin" : "ri-play-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(i.$t("开启手机页服务")),
                      1
                      /* TEXT */
                    )
                  ], 8, fn))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            E.value ? (e.openBlock(), e.createElementBlock("p", Vn, [
              b[19] || (b[19] = e.createElementVNode(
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
            e.createElementVNode("div", En, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(i.$t("局域网地址")),
                1
                /* TEXT */
              ),
              l.value.running && l.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                $n,
                e.toDisplayString(l.value.url),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "b",
                bn,
                e.toDisplayString(N.value ? i.$t("服务未开启") : i.$t("服务未开启，请管理员在首页开启")),
                1
                /* TEXT */
              ))
            ]),
            l.value.running ? (e.openBlock(), e.createElementBlock("div", hn, [
              s.value ? (e.openBlock(), e.createElementBlock("img", {
                key: 0,
                src: s.value,
                alt: i.$t("我的手机端专属链接二维码"),
                width: "132",
                height: "132",
                "data-test": "mm-mobile-qr"
              }, null, 8, _n)) : (e.openBlock(), e.createElementBlock("span", Bn, [...b[20] || (b[20] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-loader-4-line spin" },
                  null,
                  -1
                  /* CACHED */
                )
              ])])),
              e.createElementVNode("div", Sn, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(i.$t("用手机扫码打开")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(c.value ? i.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: c.value.name }) : i.$t("当前身份无效，无法生成专属链接")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", Dn, [
                  r.value ? (e.openBlock(), e.createElementBlock(
                    "button",
                    {
                      key: 0,
                      type: "button",
                      class: "ss-link",
                      "data-test": "mm-mobile-copy",
                      onClick: $
                    },
                    e.toDisplayString(i.$t("复制链接")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  r.value ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-link",
                    "data-test": "mm-mobile-open",
                    onClick: b[6] || (b[6] = (T) => e.unref(be)(r.value))
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(i.$t("在浏览器打开")) + " ",
                      1
                      /* TEXT */
                    ),
                    b[21] || (b[21] = e.createElementVNode(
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
            l.value.running && l.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", wn, [
              b[22] || (b[22] = e.createElementVNode(
                "i",
                { class: "ri-wifi-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(i.$t("这是公司内网地址：手机要连公司 Wi-Fi（和这台电脑同一个网络）才能打开，用 4G 或在公司外面打不开。发到企业微信的消息里也会注明这一点。")) + " ",
                  1
                  /* TEXT */
                ),
                N.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(i.$t("要在外面也能打开，需要一个外网能访问到这台电脑的地址，填到 系统设置 → 企业微信 →「卡片跳转地址前缀」。")),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ])) : l.value.publicBase ? (e.openBlock(), e.createElementBlock("p", Cn, [
              b[23] || (b[23] = e.createElementVNode(
                "i",
                { class: "ri-global-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(i.$t("消息里的链接用外网地址：{url}", { url: l.value.publicBase })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "p",
              Tn,
              e.toDisplayString(i.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
              1
              /* TEXT */
            )
          ],
          64
          /* STABLE_FRAGMENT */
        )),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          o.value && s.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            class: "mm-mob-modal",
            role: "dialog",
            "aria-modal": "true",
            onClick: b[8] || (b[8] = e.withModifiers((T) => o.value = !1, ["self"]))
          }, [
            e.createElementVNode("div", In, [
              e.createElementVNode("div", Mn, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(i.$t("用手机扫码打开")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("button", {
                  type: "button",
                  class: "mm-mob-modal__close",
                  onClick: b[7] || (b[7] = (T) => o.value = !1)
                }, [...b[24] || (b[24] = [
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
                src: s.value,
                alt: i.$t("我的手机端专属链接二维码"),
                width: "220",
                height: "220"
              }, null, 8, An),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(c.value ? i.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: c.value.name }) : ""),
                1
                /* TEXT */
              ),
              l.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                jn,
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
}), de = (n, v) => {
  const l = n.__vccOpts || n;
  for (const [p, E] of v)
    l[p] = E;
  return l;
}, Zt = /* @__PURE__ */ de(zn, [["__scopeId", "data-v-7e7127bb"]]), Ln = {
  class: "mm-home",
  "data-test": "mm-home"
}, Fn = {
  key: 0,
  class: "ss-note danger"
}, Pn = {
  key: 1,
  class: "ss-note"
}, Un = {
  key: 0,
  class: "ss-note danger mm-home__push",
  "data-test": "mm-home-push-failed"
}, On = { class: "mm-card mm-hello" }, Rn = { class: "mm-hello__text" }, qn = { "data-test": "mm-home-brief" }, Kn = {
  key: 0,
  class: "bad"
}, Hn = { class: "mm-hello__counts" }, Wn = { class: "mm-home__primary" }, Gn = {
  class: "mm-card mm-todos",
  "data-test": "mm-home-todos"
}, Yn = { class: "mm-card__head" }, Jn = { class: "mm-chips" }, Qn = ["data-test", "onClick"], Zn = {
  key: 0,
  class: "mm-empty"
}, Xn = {
  key: 1,
  class: "mm-todos__list"
}, xn = { class: "mm-group__lbl" }, ea = { class: "mm-group__n" }, ta = ["data-test", "onClick"], la = { class: "mm-todo__tag" }, na = { class: "mm-todo__main" }, aa = { key: 0 }, oa = ["onClick"], sa = {
  class: "mm-card mm-card--notices",
  "data-test": "mm-home-notices"
}, ra = { class: "mm-card__head" }, ia = {
  key: 0,
  class: "mm-tag bad"
}, ca = ["disabled"], da = {
  key: 0,
  class: "mm-empty"
}, ma = ["data-test", "onClick"], ua = { class: "mm-notices__body" }, pa = { class: "mm-notices__top" }, va = { key: 0 }, ka = { class: "mm-home__bento" }, ya = {
  class: "mm-card",
  "data-test": "mm-home-mytasks"
}, ga = { class: "mm-card__head" }, fa = {
  key: 0,
  class: "mm-empty"
}, Na = {
  key: 1,
  class: "mm-mytasks"
}, Va = ["data-test", "onClick"], Ea = { class: "mm-mytasks__day" }, $a = { class: "mm-mytasks__body" }, ba = { class: "mm-mytasks__bar" }, ha = { class: "mm-bar" }, _a = { class: "mm-mytasks__pct" }, Ba = {
  key: 0,
  class: "mm-tag bad"
}, Sa = {
  key: 1,
  class: "mm-tag warn"
}, Da = {
  class: "mm-card",
  "data-test": "mm-home-projects"
}, wa = { class: "mm-card__head" }, Ca = {
  key: 0,
  class: "mm-empty"
}, Ta = {
  key: 1,
  class: "mm-rows"
}, Ia = ["onClick"], Ma = {
  key: 0,
  class: "bad"
}, Aa = {
  class: "mm-card",
  "data-test": "mm-home-meetings"
}, ja = { class: "mm-card__head" }, za = {
  key: 0,
  class: "mm-empty mm-empty--row"
}, La = { class: "mm-empty__msg" }, Fa = {
  key: 1,
  class: "mm-rows"
}, Pa = ["onClick"], Ua = { class: "mm-row__main" }, lt = "", Oa = /* @__PURE__ */ e.defineComponent({
  __name: "HomeTab",
  emits: ["role"],
  setup(n, { expose: v, emit: l }) {
    const p = l, E = [
      { key: "all", title: t.t("全部") },
      { key: "meeting", title: t.t("会议") },
      { key: "task", title: t.t("任务") },
      { key: "project", title: t.t("项目") }
    ], r = [
      { key: "urgent", title: t.t("紧急") },
      { key: "today", title: t.t("今天") },
      { key: "week", title: t.t("本周") }
    ], s = e.ref(null), o = e.ref(""), c = e.ref(!1), N = e.ref("all"), V = e.ref(!1), g = e.ref(!1), d = e.ref([]), $ = e.computed(() => ce.value?.me ?? s.value?.me ?? null), _ = e.computed(() => ce.value?.me?.isAdmin && ce.value?.pushFailed || 0), k = e.computed(() => Nl((/* @__PURE__ */ new Date()).getHours())), i = e.computed(() => jt(s.value?.todos ?? [], "all")), b = e.computed(() => jt(s.value?.todos ?? [], N.value)), T = e.computed(() => i.value.today.length), U = e.computed(() => {
      const O = i.value.urgent.length, S = T.value;
      let y;
      O && S ? y = t.t("今天有 {urgent}、{n} 件需在今天完成的事项", { urgent: lt, n: S }) : O ? y = t.t("今天有 {urgent}的事项", { urgent: lt }) : S ? y = t.t("今天有 {n} 件需在今天完成的事项", { n: S }) : y = t.t("今天没有紧急或需要今天完成的事项");
      const u = y.indexOf(lt);
      return u < 0 ? { before: y, red: "", after: "" } : { before: y.slice(0, u), red: t.t("{n} 件紧急", { n: O }), after: y.slice(u + lt.length) };
    }), C = e.computed(() => b.value.urgent.length + b.value.today.length + b.value.week.length), L = e.computed(() => g.value ? d.value : (s.value?.notices ?? []).slice(0, 5)), I = e.computed(() => (s.value?.projects ?? []).some((O) => O.status === "active"));
    function W(O) {
      return O.type === "update_progress" && O.urgency === "urgent" ? t.t("任务逾期") : il[O.type] || O.type;
    }
    const w = (O) => Math.max(0, Math.min(100, Math.round(Number(O) || 0)));
    async function F() {
      try {
        s.value = await Z("home.get"), o.value = "", g.value && (d.value = await Z("notice.list", {}));
      } catch (O) {
        o.value = ee.errorMessage(O);
      }
    }
    async function B() {
      if (g.value) {
        g.value = !1;
        return;
      }
      try {
        d.value = await Z("notice.list", {}), g.value = !0;
      } catch (O) {
        o.value = ee.errorMessage(O);
      }
    }
    async function j() {
      c.value = !0;
      try {
        await Z("notice.read", { all: !0 }), await F();
      } catch (O) {
        o.value = ee.errorMessage(O);
      } finally {
        c.value = !1;
      }
    }
    async function z(O) {
      if (!O.read)
        try {
          await Z("notice.read", { ids: [O.id] });
        } catch {
        }
      Ee(O.link);
    }
    function Q() {
      Vt.value = !0, he("meetings");
    }
    return e.watch(() => $l(s.value), (O) => {
      O && p("role", O);
    }, { immediate: !0 }), e.onMounted(() => {
      F();
    }), v({ refresh: F }), (O, S) => (e.openBlock(), e.createElementBlock("div", Ln, [
      o.value ? (e.openBlock(), e.createElementBlock("p", Fn, [
        S[9] || (S[9] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(o.value),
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
          e.toDisplayString(O.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      !s.value && !o.value ? (e.openBlock(), e.createElementBlock("p", Pn, [
        S[10] || (S[10] = e.createElementVNode(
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
      s.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          _.value ? (e.openBlock(), e.createElementBlock("p", Un, [
            S[11] || (S[11] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(O.$t("有 {n} 条企微通知没发出去，相关的人可能没收到卡片（系统内消息照常有）", { n: _.value })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "button",
              {
                type: "button",
                class: "ss-link",
                onClick: S[0] || (S[0] = (y) => e.unref(sl)("wecom"))
              },
              e.toDisplayString(O.$t("查看并重发")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 问候与核心指标 "),
          e.createElementVNode("section", On, [
            e.createElementVNode("div", Rn, [
              e.createElementVNode(
                "h2",
                null,
                e.toDisplayString(O.$t("{greet}，{name}", { greet: k.value, name: s.value.greetingName || $.value?.person?.name || "" })),
                1
                /* TEXT */
              ),
              e.createElementVNode("p", qn, [
                e.createTextVNode(
                  e.toDisplayString(U.value.before),
                  1
                  /* TEXT */
                ),
                U.value.red ? (e.openBlock(), e.createElementBlock(
                  "b",
                  Kn,
                  e.toDisplayString(U.value.red),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                e.createTextVNode(
                  e.toDisplayString(U.value.after),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode("div", Hn, [
              e.createElementVNode(
                "div",
                {
                  class: e.normalizeClass(["mm-count", { brand: s.value.counts.todos > 0, zero: !s.value.counts.todos }])
                },
                [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(s.value.counts.todos),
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
                  class: e.normalizeClass(["mm-count", { warn: s.value.counts.dueToday > 0, zero: !s.value.counts.dueToday }]),
                  role: "button",
                  tabindex: "0",
                  onClick: S[1] || (S[1] = (y) => e.unref(he)("tasks")),
                  onKeydown: S[2] || (S[2] = e.withKeys((y) => e.unref(he)("tasks"), ["enter"]))
                },
                [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(s.value.counts.dueToday),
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
                  class: e.normalizeClass(["mm-count", { bad: s.value.counts.overdue > 0, zero: !s.value.counts.overdue }]),
                  role: "button",
                  tabindex: "0",
                  onClick: S[3] || (S[3] = (y) => e.unref(he)("tasks")),
                  onKeydown: S[4] || (S[4] = e.withKeys((y) => e.unref(he)("tasks"), ["enter"]))
                },
                [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(s.value.counts.overdue),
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
                  class: e.normalizeClass(["mm-count", { unread: s.value.counts.unread > 0, zero: !s.value.counts.unread }])
                },
                [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(s.value.counts.unread),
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
          e.createElementVNode("div", Wn, [
            e.createCommentVNode(" 待我处理 "),
            e.createElementVNode("section", Gn, [
              e.createElementVNode("header", Yn, [
                S[12] || (S[12] = e.createElementVNode(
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
                S[13] || (S[13] = e.createElementVNode(
                  "span",
                  { class: "mm-grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode("div", Jn, [
                  (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(E, (y) => e.createElementVNode("button", {
                      key: y.key,
                      type: "button",
                      class: e.normalizeClass(["mm-chip", { on: N.value === y.key }]),
                      "data-test": `mm-todo-filter-${y.key}`,
                      onClick: (u) => N.value = y.key
                    }, [
                      e.createTextVNode(
                        e.toDisplayString(y.title) + " ",
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(b.value.counts[y.key]),
                        1
                        /* TEXT */
                      )
                    ], 10, Qn)),
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ]),
              C.value ? (e.openBlock(), e.createElementBlock("div", Xn, [
                (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(r, (y) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    {
                      key: y.key
                    },
                    [
                      b.value[y.key].length ? (e.openBlock(), e.createElementBlock(
                        "div",
                        {
                          key: 0,
                          class: e.normalizeClass(["mm-group", y.key])
                        },
                        [
                          e.createElementVNode(
                            "span",
                            xn,
                            e.toDisplayString(y.title),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "span",
                            ea,
                            e.toDisplayString(b.value[y.key].length),
                            1
                            /* TEXT */
                          ),
                          S[15] || (S[15] = e.createElementVNode(
                            "i",
                            { class: "mm-group__line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          y.key === "week" ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: "ss-link",
                            "data-test": "mm-week-toggle",
                            onClick: S[5] || (S[5] = (u) => V.value = !V.value)
                          }, [
                            e.createTextVNode(
                              e.toDisplayString(V.value ? O.$t("收起") : O.$t("展开")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(V.value ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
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
                      y.key !== "week" || V.value ? (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        e.renderList(b.value[y.key], (u) => (e.openBlock(), e.createElementBlock("article", {
                          key: u.id,
                          class: e.normalizeClass(["mm-todo", { urgent: u.urgency === "urgent" }]),
                          "data-test": `mm-todo-${u.id}`,
                          onClick: (h) => e.unref(Ee)(u.link)
                        }, [
                          e.createElementVNode(
                            "span",
                            la,
                            e.toDisplayString(W(u)),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("div", na, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(u.title),
                              1
                              /* TEXT */
                            ),
                            u.subtitle ? (e.openBlock(), e.createElementBlock(
                              "small",
                              aa,
                              e.toDisplayString(u.subtitle),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0)
                          ]),
                          u.hint ? (e.openBlock(), e.createElementBlock(
                            "span",
                            {
                              key: 0,
                              class: e.normalizeClass(["mm-todo__hint", u.urgency])
                            },
                            e.toDisplayString(u.hint),
                            3
                            /* TEXT, CLASS */
                          )) : e.createCommentVNode("v-if", !0),
                          e.createElementVNode("button", {
                            type: "button",
                            class: e.normalizeClass(["mm-btn", u.urgency === "urgent" ? "primary" : "soft"]),
                            onClick: e.withModifiers((h) => e.unref(Ee)(u.link), ["stop"])
                          }, e.toDisplayString(e.unref(cl)[u.type]), 11, oa)
                        ], 10, ta))),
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
              ])) : (e.openBlock(), e.createElementBlock("p", Zn, [
                S[14] || (S[14] = e.createElementVNode(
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
            e.createElementVNode("section", sa, [
              e.createElementVNode("header", ra, [
                S[16] || (S[16] = e.createElementVNode(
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
                s.value.counts.unread ? (e.openBlock(), e.createElementBlock(
                  "span",
                  ia,
                  e.toDisplayString(O.$t("{n} 未读", { n: s.value.counts.unread })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                S[17] || (S[17] = e.createElementVNode(
                  "span",
                  { class: "mm-grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                g.value && s.value.counts.unread ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "ss-link",
                  disabled: c.value,
                  "data-test": "mm-notice-readall",
                  onClick: j
                }, e.toDisplayString(O.$t("全部标为已读")), 9, ca)) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-link",
                  "data-test": "mm-notice-all",
                  onClick: B
                }, [
                  e.createTextVNode(
                    e.toDisplayString(g.value ? O.$t("收起") : O.$t("全部")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(g.value ? "ri-arrow-up-s-line" : "ri-arrow-right-s-line")
                    },
                    null,
                    2
                    /* CLASS */
                  )
                ])
              ]),
              L.value.length ? (e.openBlock(), e.createElementBlock(
                "ul",
                {
                  key: 1,
                  class: e.normalizeClass(["mm-notices", { all: g.value }])
                },
                [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(L.value, (y) => (e.openBlock(), e.createElementBlock("li", {
                      key: y.id,
                      class: e.normalizeClass({ unread: !y.read }),
                      "data-test": `mm-notice-${y.id}`,
                      onClick: (u) => z(y)
                    }, [
                      S[19] || (S[19] = e.createElementVNode(
                        "i",
                        {
                          class: "mm-dot",
                          "aria-hidden": "true"
                        },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createElementVNode("div", ua, [
                        e.createElementVNode("div", pa, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(y.title || e.unref(dl)[y.type]),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "time",
                            null,
                            e.toDisplayString(e.unref(ml)(y.at)),
                            1
                            /* TEXT */
                          )
                        ]),
                        y.summary ? (e.openBlock(), e.createElementBlock(
                          "small",
                          va,
                          e.toDisplayString(y.summary),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])
                    ], 10, ma))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ],
                2
                /* CLASS */
              )) : (e.openBlock(), e.createElementBlock("p", da, [
                S[18] || (S[18] = e.createElementVNode(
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
          e.createElementVNode("div", ka, [
            e.createCommentVNode(" 我的任务 · 本周截止 "),
            e.createElementVNode("section", ya, [
              e.createElementVNode("header", ga, [
                S[21] || (S[21] = e.createElementVNode(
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
                S[22] || (S[22] = e.createElementVNode(
                  "span",
                  { class: "mm-grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-link",
                  onClick: S[6] || (S[6] = (y) => e.unref(he)("tasks"))
                }, [
                  e.createTextVNode(
                    e.toDisplayString(O.$t("全部任务")),
                    1
                    /* TEXT */
                  ),
                  S[20] || (S[20] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-right-s-line" },
                    null,
                    -1
                    /* CACHED */
                  ))
                ])
              ]),
              s.value.myTasksThisWeek.length ? (e.openBlock(), e.createElementBlock("ul", Na, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(s.value.myTasksThisWeek, (y) => (e.openBlock(), e.createElementBlock("li", {
                    key: y.id,
                    "data-test": `mm-mytask-${y.id}`,
                    onClick: (u) => e.unref(Ee)({ kind: "task", id: y.id })
                  }, [
                    e.createElementVNode("div", Ea, [
                      e.createElementVNode(
                        "small",
                        null,
                        e.toDisplayString(e.unref(Mt)(y.due).day),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "b",
                        null,
                        e.toDisplayString(e.unref(Mt)(y.due).md),
                        1
                        /* TEXT */
                      )
                    ]),
                    e.createElementVNode("div", $a, [
                      e.createElementVNode(
                        "strong",
                        null,
                        e.toDisplayString(y.title),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("div", ba, [
                        e.createElementVNode("span", ha, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass({ bad: y.overdue }),
                              style: e.normalizeStyle({ width: `${w(y.percent)}%` })
                            },
                            null,
                            6
                            /* CLASS, STYLE */
                          )
                        ]),
                        e.createElementVNode(
                          "span",
                          _a,
                          e.toDisplayString(w(y.percent)) + "%",
                          1
                          /* TEXT */
                        ),
                        y.overdue ? (e.openBlock(), e.createElementBlock(
                          "span",
                          Ba,
                          e.toDisplayString(O.$t("逾期 {n} 天", { n: y.overdueDays })),
                          1
                          /* TEXT */
                        )) : y.objection ? (e.openBlock(), e.createElementBlock(
                          "span",
                          Sa,
                          e.toDisplayString(e.unref(ht)(y.objection)),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])
                    ])
                  ], 8, Va))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : (e.openBlock(), e.createElementBlock("p", fa, [
                S[23] || (S[23] = e.createElementVNode(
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
            e.createElementVNode("section", Da, [
              e.createElementVNode("header", wa, [
                S[25] || (S[25] = e.createElementVNode(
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
                S[26] || (S[26] = e.createElementVNode(
                  "span",
                  { class: "mm-grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-link",
                  onClick: S[7] || (S[7] = (y) => e.unref(he)("projects"))
                }, [
                  e.createTextVNode(
                    e.toDisplayString(O.$t("全部项目")),
                    1
                    /* TEXT */
                  ),
                  S[24] || (S[24] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-right-s-line" },
                    null,
                    -1
                    /* CACHED */
                  ))
                ])
              ]),
              s.value.projects.length ? (e.openBlock(), e.createElementBlock("ul", Ta, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(s.value.projects, (y) => (e.openBlock(), e.createElementBlock("li", {
                    key: y.id,
                    onClick: (u) => e.unref(Ee)({ kind: "project", id: y.id })
                  }, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(y.name),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", y.status === "active" ? "brand" : y.status === "closing" ? "warn" : ""])
                      },
                      e.toDisplayString(e.unref(ot)[y.status]),
                      3
                      /* TEXT, CLASS */
                    ),
                    S[28] || (S[28] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(O.$t("任务 {a}/{b}", { a: y.done, b: y.total })),
                      1
                      /* TEXT */
                    ),
                    y.overdue ? (e.openBlock(), e.createElementBlock(
                      "small",
                      Ma,
                      e.toDisplayString(O.$t("逾期 {n}", { n: y.overdue })),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0)
                  ], 8, Ia))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : (e.openBlock(), e.createElementBlock("p", Ca, [
                S[27] || (S[27] = e.createElementVNode(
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
            e.createElementVNode("section", Aa, [
              e.createElementVNode("header", ja, [
                S[30] || (S[30] = e.createElementVNode(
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
                S[31] || (S[31] = e.createElementVNode(
                  "span",
                  { class: "mm-grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-link",
                  onClick: S[8] || (S[8] = (y) => e.unref(he)("meetings"))
                }, [
                  e.createTextVNode(
                    e.toDisplayString(O.$t("全部会议")),
                    1
                    /* TEXT */
                  ),
                  S[29] || (S[29] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-right-s-line" },
                    null,
                    -1
                    /* CACHED */
                  ))
                ])
              ]),
              s.value.recentMeetings.length ? (e.openBlock(), e.createElementBlock("ul", Fa, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(s.value.recentMeetings, (y) => (e.openBlock(), e.createElementBlock("li", {
                    key: y.id,
                    onClick: (u) => e.unref(Ee)({ kind: "meeting", id: y.id })
                  }, [
                    e.createElementVNode("div", Ua, [
                      e.createElementVNode(
                        "strong",
                        null,
                        e.toDisplayString(y.title),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "small",
                        null,
                        e.toDisplayString(y.projectName) + " · " + e.toDisplayString(e.unref(Ht)(y.time)),
                        1
                        /* TEXT */
                      )
                    ]),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", e.unref(Bt)[y.status]])
                      },
                      e.toDisplayString(e.unref(dt)[y.status]),
                      3
                      /* TEXT, CLASS */
                    )
                  ], 8, Pa))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : (e.openBlock(), e.createElementBlock("div", za, [
                e.createElementVNode("span", La, [
                  S[32] || (S[32] = e.createElementVNode(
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
                I.value ? (e.openBlock(), e.createElementBlock(
                  "button",
                  {
                    key: 0,
                    type: "button",
                    class: "mm-btn soft sm",
                    "data-test": "mm-home-new-meeting",
                    onClick: Q
                  },
                  e.toDisplayString(O.$t("新建会议")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]))
            ])
          ]),
          e.createCommentVNode(" 手机端紧凑横条：扫码 + 链接 + 启停，收成单行不占侧栏 "),
          e.createVNode(Zt, { compact: "" })
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Ra = /* @__PURE__ */ de(Oa, [["__scopeId", "data-v-ea93ab2f"]]), De = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/composables/useDialog.ts"];
if (!De) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/composables/useDialog.ts");
De.default;
const qa = {
  class: "mm-up",
  "data-test": "mm-upload-panel"
}, Ka = {
  key: 0,
  class: "mm-up__zone"
}, Ha = ["disabled"], Wa = { class: "mm-up__formats" }, Ga = { class: "ss-muted" }, Ya = {
  key: 1,
  class: "ss-note"
}, Ja = {
  key: 0,
  class: "mm-up__proc",
  "data-test": "mm-process-queued"
}, Qa = { class: "mm-up__line" }, Za = ["disabled"], Xa = { class: "ss-muted" }, xa = {
  key: 1,
  class: "mm-up__proc"
}, eo = { class: "mm-up__stages" }, to = { class: "mm-up__bar" }, lo = { class: "mm-up__line" }, no = {
  key: 0,
  class: "ss-muted"
}, ao = {
  key: 1,
  class: "ss-muted"
}, oo = ["disabled"], so = {
  key: 0,
  class: "ss-note warn",
  "data-test": "mm-process-stalled"
}, ro = {
  key: 1,
  class: "ss-muted"
}, io = {
  class: "ss-note danger",
  "data-test": "mm-process-failed"
}, co = { key: 0 }, mo = { key: 1 }, uo = { class: "ss-actions" }, po = ["disabled"], vo = ["disabled"], ko = {
  key: 2,
  class: "ss-muted"
}, yo = {
  key: 3,
  class: "ss-note danger"
}, go = /* @__PURE__ */ e.defineComponent({
  __name: "UploadPanel",
  props: {
    detail: {},
    live: {},
    now: {},
    waitFrom: {}
  },
  emits: ["changed", "log", "wait"],
  setup(n, { emit: v }) {
    const l = n, p = v, E = ge.useNotificationStore(), r = e.ref(!1), s = e.ref(""), o = e.computed(() => l.detail.meeting), c = e.computed(() => l.detail.names[o.value.hostId]?.name || ""), N = e.computed(() => {
      const I = o.value.process;
      return l.live ? { stage: l.live.stage, progress: l.live.progress, text: l.live.text } : { stage: I?.stage || "extract", progress: I?.progress || 0, text: I?.log?.length ? I.log[I.log.length - 1].text : "" };
    }), V = e.computed(() => Math.max(0, Math.min(100, Math.round(N.value.progress || 0)))), g = e.computed(() => {
      const I = o.value.files || [];
      if (I.length && I.every((w) => w.kind === "transcript")) return ["parse", "organize"];
      const W = I.some((w) => w.kind === "video") ? ["extract", "transcribe", "diarize", "organize"] : ["transcribe", "diarize", "organize"];
      return W.includes(N.value.stage) ? W : ["extract", "transcribe", "diarize", "parse", "organize"];
    }), d = e.computed(() => Math.max(0, g.value.indexOf(N.value.stage))), $ = e.computed(() => o.value.process?.startedAt || 0), _ = e.computed(() => Math.max(wl(o.value.process, l.live?.at) || 0, l.waitFrom || 0)), k = e.computed(() => !!_.value && l.now - _.value > Cl), i = e.computed(() => Math.floor((l.now - _.value) / 6e4)), b = e.computed(() => !!o.value.process?.queued), T = e.computed(() => !!l.detail.my.isHost && !!l.detail.can?.cancel);
    async function U() {
      if (!r.value && window.confirm(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。"))) {
        r.value = !0, s.value = "";
        try {
          await Z("meeting.process.cancel", { id: o.value.id }), E.success(t.t("已取消处理")), p("changed");
        } catch (I) {
          s.value = ee.errorMessage(I);
        } finally {
          r.value = !1;
        }
      }
    }
    async function C() {
      if (!r.value) {
        r.value = !0, s.value = "";
        try {
          await Z("meeting.pickFiles", { id: o.value.id }) && E.success(t.t("文件已上传，开始处理")), p("changed");
        } catch (I) {
          s.value = ee.errorMessage(I);
        } finally {
          r.value = !1;
        }
      }
    }
    async function L() {
      if (!r.value) {
        r.value = !0, s.value = "";
        try {
          await Z("meeting.retry", { id: o.value.id }), p("changed");
        } catch (I) {
          s.value = ee.errorMessage(I);
        } finally {
          r.value = !1;
        }
      }
    }
    return (I, W) => (e.openBlock(), e.createElementBlock("section", qa, [
      e.createCommentVNode(" 待上传 "),
      o.value.status === "pending_upload" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          n.detail.my.isHost ? (e.openBlock(), e.createElementBlock("div", Ka, [
            W[3] || (W[3] = e.createElementVNode(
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
              onClick: C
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
            ], 8, Ha),
            e.createElementVNode("ul", Wa, [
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
              Ga,
              e.toDisplayString(I.$t("扩展名不认识的文件会先探测，有音轨就当录音处理；可以一次选多个文件。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("p", Ya, [
            W[4] || (W[4] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(I.$t("等待主持人 {name} 上传会议文件", { name: c.value })),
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
          b.value ? (e.openBlock(), e.createElementBlock("div", Ja, [
            e.createElementVNode("p", Qa, [
              e.createElementVNode("b", null, [
                W[5] || (W[5] = e.createElementVNode(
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
              W[7] || (W[7] = e.createElementVNode(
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
                onClick: U
              }, [
                W[6] || (W[6] = e.createElementVNode(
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
              ], 8, Za)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode(
              "small",
              Xa,
              e.toDisplayString(I.$t("为了不把电脑拖慢，同一时间只处理一场会议；前面的处理完会自动开始这一场，不用守着。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("div", xa, [
            e.createElementVNode("ol", eo, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(g.value, (w, F) => (e.openBlock(), e.createElementBlock(
                  "li",
                  {
                    key: w,
                    class: e.normalizeClass({ done: F < d.value, cur: F === d.value })
                  },
                  [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(F < d.value ? "ri-checkbox-circle-fill" : F === d.value ? "ri-loader-4-line spin" : "ri-checkbox-blank-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(e.unref(Ke)[w]),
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
            e.createElementVNode("div", to, [
              e.createElementVNode(
                "i",
                {
                  style: e.normalizeStyle({ width: `${V.value}%` })
                },
                null,
                4
                /* STYLE */
              )
            ]),
            e.createElementVNode("p", lo, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(e.unref(Ke)[N.value.stage]) + " · " + e.toDisplayString(V.value) + "%",
                1
                /* TEXT */
              ),
              N.value.text ? (e.openBlock(), e.createElementBlock(
                "span",
                no,
                e.toDisplayString(N.value.text),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0),
              W[9] || (W[9] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              $.value ? (e.openBlock(), e.createElementBlock(
                "span",
                ao,
                e.toDisplayString(I.$t("已用时 {t}", { t: e.unref(fl)(n.now - $.value) })),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0),
              T.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 2,
                type: "button",
                class: "ss-btn sm",
                disabled: r.value,
                "data-test": "mm-process-cancel",
                onClick: U
              }, [
                W[8] || (W[8] = e.createElementVNode(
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
              ], 8, oo)) : e.createCommentVNode("v-if", !0)
            ]),
            k.value ? (e.openBlock(), e.createElementBlock("p", so, [
              W[10] || (W[10] = e.createElementVNode(
                "i",
                { class: "ri-hourglass-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(I.$t("已经 {m} 分钟没有新进度。长录音转写较慢，可以继续等待；也可以看看处理日志。", { m: i.value })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: W[0] || (W[0] = (w) => p("wait"))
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
                  onClick: W[1] || (W[1] = (w) => p("log"))
                },
                e.toDisplayString(I.$t("查看日志")),
                1
                /* TEXT */
              )
            ])) : (e.openBlock(), e.createElementBlock(
              "small",
              ro,
              e.toDisplayString(I.$t("处理在后台进行，可以先去做别的事；完成后发言人会收到确认通知。")),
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
          e.createElementVNode("p", io, [
            W[11] || (W[11] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            o.value.process?.cancelled ? (e.openBlock(), e.createElementBlock(
              "span",
              co,
              e.toDisplayString(I.$t("已取消处理，可以重试或换文件重新上传")),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock(
              "span",
              mo,
              e.toDisplayString(I.$t("处理失败（{stage}）：{error}", { stage: e.unref(Ke)[o.value.process?.stage || "extract"], error: o.value.process?.error || I.$t("未知原因") })),
              1
              /* TEXT */
            ))
          ]),
          e.createElementVNode("div", uo, [
            n.detail.my.isHost ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              disabled: r.value,
              "data-test": "mm-retry",
              onClick: L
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
            ], 8, po)) : e.createCommentVNode("v-if", !0),
            n.detail.my.isHost ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: r.value,
              onClick: C
            }, [
              W[12] || (W[12] = e.createElementVNode(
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
            ], 8, vo)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn ghost",
              onClick: W[2] || (W[2] = (w) => p("log"))
            }, [
              W[13] || (W[13] = e.createElementVNode(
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
              ko,
              e.toDisplayString(I.$t("等待主持人 {name} 重试", { name: c.value })),
              1
              /* TEXT */
            ))
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      s.value ? (e.openBlock(), e.createElementBlock("p", yo, [
        W[14] || (W[14] = e.createElementVNode(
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
      ])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), fo = /* @__PURE__ */ de(go, [["__scopeId", "data-v-0f0fa138"]]), No = ["data-test"], Vo = ["aria-label", "data-test", "onClick"], Eo = ["data-test"], $o = { class: "mm-pss__name" }, bo = { key: 0 }, ho = ["aria-label", "aria-expanded", "aria-activedescendant", "placeholder", "disabled", "data-test"], _o = ["aria-label", "data-test"], Bo = {
  key: 3,
  class: "ri-arrow-down-s-line mm-pss__caret",
  "aria-hidden": "true"
}, So = ["aria-multiselectable", "data-test"], Do = { class: "mm-pss-pop__group" }, wo = ["id", "aria-selected", "data-test", "onMouseenter", "onClick"], Co = { class: "mm-pss-pop__name" }, To = { key: 0 }, Io = { key: 1 }, Mo = {
  key: 2,
  class: "ri-check-line mm-pss-pop__check",
  "aria-hidden": "true"
}, Ao = {
  key: 0,
  class: "mm-pss-pop__empty"
}, jo = /* @__PURE__ */ e.defineComponent({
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
    const l = n, p = v, E = e.ref(null), r = e.ref(null), s = e.ref(null), o = e.ref(!1), c = e.ref(""), N = e.ref(0), V = e.ref(null), g = e.ref(!1), d = e.ref({}), $ = `mm-pss-${Math.random().toString(36).slice(2, 9)}`, _ = `${$}-list`, k = e.computed(() => l.placeholder || t.t("搜索姓名、拼音或部门")), i = e.computed(() => l.people ?? V.value ?? { depts: [], people: [] }), b = (P) => i.value.depts.find((a) => a.id === P)?.name || "";
    let T = null;
    const U = e.ref(!1);
    function C() {
      T || U.value || Promise.resolve().then(() => kh).then((P) => {
        T = P.pinyin, U.value = !0;
      }).catch(() => {
      });
    }
    const L = /* @__PURE__ */ new Map();
    function I(P) {
      if (U.value, !T || !/[㐀-鿿]/.test(P)) return "";
      const a = L.get(P);
      if (a !== void 0) return a;
      let m = "";
      try {
        const f = T(P, { toneType: "none", type: "array" }).map((ae) => String(ae).toLowerCase());
        m = `${f.join("")} ${f.map((ae) => ae[0] || "").join("")}`;
      } catch {
        m = "";
      }
      return L.set(P, m), m;
    }
    function W(P, a, m, f, ae = "") {
      const se = b(m) || ae, ve = pe(a), Ne = l.hint?.(P) || "";
      return U.value, {
        value: P,
        label: a,
        sub: [se, f].filter(Boolean).join(" · "),
        hint: Ne,
        initial: ve.text,
        color: ve.color,
        deptId: m,
        search: `${a} ${se} ${f || ""} ${I(a)}`.toLowerCase()
      };
    }
    const w = e.computed(() => {
      const P = l.only ? new Set(l.only) : null, a = new Set(l.exclude ?? []);
      return i.value.people.filter((m) => !m.left && (!P || P.has(m.id)) && !a.has(m.id)).map((m) => W(m.id, m.name, m.deptId, m.title));
    }), F = e.computed(() => (l.extras ?? []).map((P) => {
      const a = pe(P.label);
      return { value: P.value, label: P.label, sub: P.sub || "", hint: "", initial: a.text, color: a.color, deptId: "", search: `${P.label} ${P.sub || ""} ${I(P.label)}`.toLowerCase() };
    })), B = e.computed(() => {
      const P = new Set(l.exclude ?? []);
      return (l.pinned ?? []).filter((a) => !P.has(a)).map((a) => {
        const m = i.value.people.find((ae) => ae.id === a);
        if (m) return W(m.id, m.name, m.deptId, m.title);
        const f = l.names?.[a];
        return W(a, f?.name || a, "", void 0, f?.deptName || "");
      });
    });
    function j(P, a) {
      return a ? a.split(/\s+/).filter(Boolean).every((m) => P.search.includes(m)) : !0;
    }
    const z = e.computed(() => {
      const P = c.value.trim().toLowerCase(), a = [], m = F.value.filter((ie) => j(ie, P));
      m.length && a.push({ key: "__extras", label: l.extrasLabel || t.t("本场发言人"), options: m });
      const f = B.value.filter((ie) => j(ie, P));
      f.length && a.push({ key: "__pinned", label: l.pinnedLabel || t.t("本场参会人"), options: f });
      const ae = new Set(l.pinned ?? []), se = w.value.filter((ie) => !ae.has(ie.value) && j(ie, P)), ve = /* @__PURE__ */ new Set();
      for (const ie of i.value.depts) {
        ve.add(ie.id);
        const fe = se.filter(($e) => $e.deptId === ie.id);
        fe.length && a.push({ key: ie.id, label: ie.name, options: fe });
      }
      const Ne = se.filter((ie) => !ve.has(ie.deptId));
      return Ne.length && a.push({ key: "__other", label: t.t("其他"), options: Ne }), a;
    }), Q = e.computed(() => z.value.flatMap((P) => P.options)), O = e.computed(() => l.multiple ? l.values.filter(Boolean) : l.modelValue ? [l.modelValue] : []), S = (P) => O.value.includes(P), y = e.computed(() => l.multiple ? null : h(l.modelValue)), u = e.computed(() => O.value.map(h).filter((P) => !!P));
    function h(P) {
      return P ? F.value.find((a) => a.value === P) ?? B.value.find((a) => a.value === P) ?? w.value.find((a) => a.value === P) ?? (() => {
        const a = i.value.people.find((f) => f.id === P), m = l.names?.[P];
        return a || m ? W(P, a?.name || m.name, a?.deptId || "", a?.title, m?.deptName || "") : null;
      })() : null;
    }
    const K = (P) => `${$}-${P.value.replace(/[^A-Za-z0-9_-]/g, "_")}`;
    function D() {
      const P = E.value;
      if (!P) return;
      const a = P.getBoundingClientRect(), m = window.innerHeight || 800, f = m - a.bottom - 12, ae = a.top - 12, se = f < 220 && ae > f, ve = Math.max(160, Math.min(340, se ? ae : f));
      d.value = {
        position: "fixed",
        left: `${Math.round(a.left)}px`,
        width: `${Math.round(Math.max(a.width, 260))}px`,
        maxHeight: `${Math.round(ve)}px`,
        ...se ? { bottom: `${Math.round(m - a.top + 4)}px` } : { top: `${Math.round(a.bottom + 4)}px` }
      };
    }
    function R() {
      o.value && D();
    }
    function te() {
      if (l.disabled || o.value) return;
      C(), !l.people && !V.value && !g.value && (g.value = !0, Le().then((a) => {
        V.value = a;
      }).catch(() => {
      }).finally(() => {
        g.value = !1;
      })), c.value = "", o.value = !0;
      const P = Q.value.findIndex((a) => S(a.value));
      N.value = P >= 0 ? P : 0, D(), window.addEventListener("scroll", R, !0), window.addEventListener("resize", R), e.nextTick(q);
    }
    function oe() {
      o.value && (o.value = !1, c.value = "", window.removeEventListener("scroll", R, !0), window.removeEventListener("resize", R));
    }
    function Y(P) {
      if (!l.disabled) {
        if (P.target !== r.value && P.preventDefault(), o.value && P.target !== r.value) {
          oe();
          return;
        }
        r.value?.focus(), te();
      }
    }
    function ne() {
      oe();
    }
    function re(P) {
      if (!P) return;
      const a = O.value;
      a.includes(P) ? p("update:values", a.filter((m) => m !== P)) : (!l.max || a.length < l.max) && p("update:values", [...a, P]), c.value = "";
    }
    function ue() {
      if (l.multiple) {
        p("update:values", []);
        return;
      }
      ye("");
    }
    function ye(P) {
      if (l.multiple) {
        re(P);
        return;
      }
      P !== l.modelValue && (p("update:modelValue", P), p("change", P)), oe(), r.value?.blur();
    }
    function q() {
      const P = Q.value[N.value];
      if (!P || !s.value) return;
      s.value.querySelector(`#${CSS.escape(K(P))}`)?.scrollIntoView?.({ block: "nearest" });
    }
    function x(P) {
      if (l.multiple && P.key === "Backspace" && !c.value && O.value.length) {
        re(O.value[O.value.length - 1]);
        return;
      }
      if (!o.value && (P.key === "ArrowDown" || P.key === "Enter")) {
        P.preventDefault(), te();
        return;
      }
      if (!o.value) return;
      const a = Q.value.length;
      if (P.key === "ArrowDown")
        P.preventDefault(), a && (N.value = (N.value + 1) % a), e.nextTick(q);
      else if (P.key === "ArrowUp")
        P.preventDefault(), a && (N.value = (N.value - 1 + a) % a), e.nextTick(q);
      else if (P.key === "Enter") {
        P.preventDefault();
        const m = Q.value[N.value];
        m && ye(m.value);
      } else P.key === "Escape" ? (P.preventDefault(), P.stopPropagation(), oe()) : P.key === "Tab" && oe();
    }
    return e.watch(() => Q.value.length, (P) => {
      N.value >= P && (N.value = Math.max(0, P - 1));
    }), e.watch(() => l.disabled, (P) => {
      P && oe();
    }), e.onMounted(() => {
      !l.people && O.value.length && (g.value = !0, Le().then((P) => {
        V.value = P;
      }).catch(() => {
      }).finally(() => {
        g.value = !1;
      }));
    }), e.onBeforeUnmount(oe), (P, a) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        ref_key: "root",
        ref: E,
        class: e.normalizeClass(["mm-pss", { open: o.value, disabled: n.disabled, multi: n.multiple }]),
        onMousedown: Y
      },
      [
        a[7] || (a[7] = e.createElementVNode(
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
          e.renderList(u.value, (m) => (e.openBlock(), e.createElementBlock("span", {
            key: m.value,
            class: "mm-pss__chip",
            "data-test": n.dataTest ? `${n.dataTest}-chip-${m.value}` : void 0
          }, [
            e.createElementVNode(
              "span",
              {
                class: "mm-pss__av",
                style: e.normalizeStyle({ background: m.color })
              },
              e.toDisplayString(m.initial),
              5
              /* TEXT, STYLE */
            ),
            e.createTextVNode(
              e.toDisplayString(m.label) + " ",
              1
              /* TEXT */
            ),
            n.disabled ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "mm-pss__chip-x",
              "aria-label": P.$t("移除 {name}", { name: m.label }),
              "data-test": n.dataTest ? `${n.dataTest}-chip-x-${m.value}` : void 0,
              onMousedown: a[0] || (a[0] = e.withModifiers(() => {
              }, ["prevent", "stop"])),
              onClick: (f) => re(m.value)
            }, [...a[5] || (a[5] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 40, Vo))
          ], 8, No))),
          128
          /* KEYED_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0),
        !n.multiple && !o.value && y.value ? (e.openBlock(), e.createElementBlock("span", {
          key: 1,
          class: "mm-pss__value",
          "data-test": n.dataTest ? `${n.dataTest}-value` : void 0
        }, [
          e.createElementVNode(
            "span",
            {
              class: "mm-pss__av",
              style: e.normalizeStyle({ background: y.value.color })
            },
            e.toDisplayString(y.value.initial),
            5
            /* TEXT, STYLE */
          ),
          e.createElementVNode(
            "span",
            $o,
            e.toDisplayString(y.value.label),
            1
            /* TEXT */
          ),
          y.value.sub ? (e.openBlock(), e.createElementBlock(
            "small",
            bo,
            e.toDisplayString(y.value.sub),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ], 8, Eo)) : e.createCommentVNode("v-if", !0),
        e.withDirectives(e.createElementVNode("input", {
          ref_key: "inputEl",
          ref: r,
          "onUpdate:modelValue": a[1] || (a[1] = (m) => c.value = m),
          class: e.normalizeClass(["mm-pss__input", { ghost: !n.multiple && !o.value && !!y.value }]),
          type: "text",
          role: "combobox",
          autocomplete: "off",
          spellcheck: "false",
          "aria-label": n.ariaLabel || k.value,
          "aria-expanded": o.value,
          "aria-autocomplete": "list",
          "aria-controls": _,
          "aria-activedescendant": o.value && Q.value[N.value] ? K(Q.value[N.value]) : void 0,
          placeholder: n.multiple ? O.value.length ? "" : k.value : !o.value && y.value ? "" : k.value,
          disabled: n.disabled,
          "data-test": n.dataTest,
          onFocus: te,
          onInput: a[2] || (a[2] = (m) => N.value = 0),
          onKeydown: x,
          onBlur: ne
        }, null, 42, ho), [
          [e.vModelText, c.value]
        ]),
        n.clearable && O.value.length && !n.disabled ? (e.openBlock(), e.createElementBlock("button", {
          key: 2,
          type: "button",
          class: "mm-pss__clear",
          "aria-label": P.$t("清除"),
          "data-test": n.dataTest ? `${n.dataTest}-clear` : void 0,
          onMousedown: a[3] || (a[3] = e.withModifiers(() => {
          }, ["prevent", "stop"])),
          onClick: ue
        }, [...a[6] || (a[6] = [
          e.createElementVNode(
            "i",
            { class: "ri-close-circle-fill" },
            null,
            -1
            /* CACHED */
          )
        ])], 40, _o)) : (e.openBlock(), e.createElementBlock("i", Bo)),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          o.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            id: _,
            ref_key: "popEl",
            ref: s,
            class: "mm-pss-pop",
            role: "listbox",
            "aria-multiselectable": n.multiple || void 0,
            style: e.normalizeStyle(d.value),
            "data-test": n.dataTest ? `${n.dataTest}-list` : void 0,
            onMousedown: a[4] || (a[4] = e.withModifiers(() => {
            }, ["prevent"]))
          }, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(z.value, (m) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: m.key
                },
                [
                  e.createElementVNode(
                    "div",
                    Do,
                    e.toDisplayString(m.label),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(m.options, (f) => (e.openBlock(), e.createElementBlock("div", {
                      id: K(f),
                      key: f.value,
                      role: "option",
                      "aria-selected": S(f.value),
                      class: e.normalizeClass(["mm-pss-pop__opt", { active: Q.value[N.value]?.value === f.value, sel: S(f.value) }]),
                      "data-test": n.dataTest ? `${n.dataTest}-opt-${f.value}` : void 0,
                      onMouseenter: (ae) => N.value = Q.value.indexOf(f),
                      onClick: (ae) => ye(f.value)
                    }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: "mm-pss__av",
                          style: e.normalizeStyle({ background: f.color })
                        },
                        e.toDisplayString(f.initial),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode(
                        "span",
                        Co,
                        e.toDisplayString(f.label),
                        1
                        /* TEXT */
                      ),
                      f.sub ? (e.openBlock(), e.createElementBlock(
                        "small",
                        To,
                        e.toDisplayString(f.sub),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      f.hint ? (e.openBlock(), e.createElementBlock(
                        "em",
                        Io,
                        e.toDisplayString(f.hint),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      S(f.value) ? (e.openBlock(), e.createElementBlock("i", Mo)) : e.createCommentVNode("v-if", !0)
                    ], 42, wo))),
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
            Q.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "div",
              Ao,
              e.toDisplayString(g.value ? P.$t("正在加载人员…") : c.value.trim() ? P.$t("没有找到「{q}」", { q: c.value.trim() }) : P.$t("没有可选的人员")),
              1
              /* TEXT */
            ))
          ], 44, So)) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      34
      /* CLASS, NEED_HYDRATION */
    ));
  }
}), Ze = /* @__PURE__ */ de(jo, [["__scopeId", "data-v-93b193b5"]]), zo = { class: "mm-sa__head" }, Lo = { class: "ss-muted" }, Fo = ["aria-expanded"], Po = {
  key: 0,
  class: "ss-note"
}, Uo = ["data-test"], Oo = { class: "mm-sa__who" }, Ro = { class: "mm-sa__label" }, qo = { class: "mm-sa__sample" }, Ko = ["src"], Ho = { class: "mm-sa__ops" }, Wo = ["disabled", "data-test", "onClick"], Go = ["data-test"], Yo = ["data-test"], Jo = {
  key: 2,
  class: "ss-chip ok"
}, Qo = {
  key: 3,
  class: "ss-chip warn"
}, Zo = ["data-test", "onClick"], Xo = ["aria-label"], xo = ["aria-checked", "data-test", "onClick"], es = ["disabled", "data-test", "onClick"], ts = ["onUpdate:modelValue", "placeholder", "aria-label", "data-test", "onKeydown"], ls = ["disabled", "data-test", "onClick"], ns = { class: "ss-muted mm-sa__hint" }, as = ["disabled", "data-test", "onClick"], os = {
  key: 2,
  class: "ss-chip warn"
}, ss = {
  key: 0,
  class: "ss-note danger"
}, rs = { class: "ss-muted" }, is = /* @__PURE__ */ e.defineComponent({
  __name: "SpeakerAssignPanel",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(n, { emit: v }) {
    const l = n, p = v, E = e.ref(null), r = [
      { key: "person", title: t.t("员工") },
      { key: "external", title: t.t("外部人员") },
      { key: "ignored", title: t.t("无效 / 杂音") }
    ], s = e.reactive({}), o = e.reactive({}), c = e.reactive({}), N = e.reactive({}), V = e.reactive({}), g = e.reactive({}), d = e.ref(""), $ = e.ref(""), _ = e.ref("");
    let k = !1;
    const i = e.computed(() => l.detail.meeting), b = e.computed(() => i.value.status !== "pending_assign"), T = e.ref(!b.value), U = e.computed(() => l.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(i.value.status)), C = e.ref({ depts: [], people: [] });
    e.onMounted(async () => {
      try {
        C.value = await Le();
      } catch {
      }
    }), e.onBeforeUnmount(() => {
      k = !0, O();
    }), e.watch(() => i.value.id, () => {
      O();
      for (const h of [s, o, c, g, N, V]) Object.keys(h).forEach((K) => {
        delete h[K];
      });
      $.value = "", _.value = "";
    });
    function L(h) {
      return i.value.segments.filter((K) => K.speakerLabel === h).map((K) => K.id).join(",");
    }
    e.watch(() => i.value.speakers.map((h) => `${h.label}:${L(h.label)}`).join("|"), () => {
      for (const h of Object.keys(s)) o[h] !== L(h) && (delete s[h], delete o[h]);
    });
    const I = e.computed(() => l.detail.names[i.value.hostId]?.name || ""), W = (h) => l.detail.names[h]?.name || h;
    function w(h) {
      return !!h.personId || h.kind === "external" || h.kind === "ignored";
    }
    function F(h) {
      return N[h] || "person";
    }
    const B = e.computed(() => {
      const h = i.value.speakers.map((K) => {
        const D = i.value.segments.filter((oe) => oe.speakerLabel === K.label).sort((oe, Y) => oe.start - Y.start), R = D.filter((oe) => oe.text.trim()).slice(0, 2).map((oe) => oe.text.length > 60 ? `${oe.text.slice(0, 60)}…` : oe.text), te = D.reduce((oe, Y) => oe + Math.max(0, Y.end - Y.start), 0);
        return { ...K, count: D.length, seconds: te, samples: R };
      });
      return [...h.filter((K) => !w(K)), ...h.filter((K) => w(K))];
    }), j = e.computed(() => B.value.filter((h) => !w(h)));
    function z(h, K) {
      return i.value.speakers.find((D) => D.personId === h && D.label !== K)?.label || "";
    }
    function Q(h) {
      $.value = h.label, c[h.label] = h.personId || "", N[h.label] = h.kind === "external" ? "external" : h.kind === "ignored" ? "ignored" : "person", V[h.label] = h.externalName || "";
    }
    e.watch(() => i.value.speakers.map((h) => h.label).join("|"), () => {
      for (const h of i.value.speakers) V[h.label] === void 0 && !/^S\d+$/.test(h.label) && (V[h.label] = h.externalName || h.label);
    }, { immediate: !0 });
    function O(h) {
      E.value?.querySelectorAll("audio").forEach((K) => {
        K !== h && K.pause();
      });
    }
    async function S(h) {
      if (g[h]) return;
      O();
      const K = i.value.id;
      if (s[h] && o[h] !== L(h) && (delete s[h], delete o[h]), s[h]) {
        const D = s[h];
        s[h] = "", setTimeout(() => {
          !k && i.value.id === K && (s[h] = D);
        }, 0);
        return;
      }
      g[h] = !0, _.value = "";
      try {
        const D = await Z("meeting.speaker.clip", { id: K, label: h });
        if (k || i.value.id !== K) return;
        if (!D?.dataUrl) throw new Error(t.t("这位发言人没有可试听的片段"));
        O(), s[h] = D.dataUrl, o[h] = L(h);
      } catch (D) {
        !k && i.value.id === K && (_.value = ee.errorMessage(D));
      } finally {
        delete g[h];
      }
    }
    async function y(h, K) {
      const D = (V[h] || "").trim();
      if (!(K === "external" && !D)) {
        d.value = h, _.value = "";
        try {
          await Z("meeting.speaker.mark", { id: i.value.id, label: h, kind: K, ...K === "external" ? { name: D } : {} }), $.value = "", p("changed");
        } catch (R) {
          _.value = ee.errorMessage(R);
        } finally {
          d.value = "";
        }
      }
    }
    async function u(h) {
      const K = c[h];
      if (K) {
        d.value = h, _.value = "";
        try {
          await Z("meeting.speaker.assign", { id: i.value.id, label: h, personId: K }), $.value = "", p("changed");
        } catch (D) {
          _.value = ee.errorMessage(D);
        } finally {
          d.value = "";
        }
      }
    }
    return (h, K) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        ref_key: "rootEl",
        ref: E,
        class: e.normalizeClass(["mm-sa", { quiet: b.value }]),
        "data-test": "mm-speaker-assign"
      },
      [
        e.createElementVNode("header", zo, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(b.value ? h.$t("更正发言人") : h.$t("指认发言人")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            Lo,
            e.toDisplayString(b.value ? h.$t("声纹认错了：试听后整组改给正确的人；只是个别段认错，在下面的纪要里逐段改") : j.value.length ? h.$t("{n} 位没认出来 · 试听片段后选人；客户、嘉宾标「外部人员」，杂音标「无效」", { n: j.value.length }) : h.$t("发言人都已认出")),
            1
            /* TEXT */
          ),
          K[3] || (K[3] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          b.value ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-link",
            "aria-expanded": T.value,
            "data-test": "mm-speaker-toggle",
            onClick: K[0] || (K[0] = (D) => T.value = !T.value)
          }, [
            e.createTextVNode(
              e.toDisplayString(T.value ? h.$t("收起") : h.$t("展开")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(T.value ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
              },
              null,
              2
              /* CLASS */
            )
          ], 8, Fo)) : e.createCommentVNode("v-if", !0)
        ]),
        !n.detail.my.isHost && !b.value ? (e.openBlock(), e.createElementBlock("p", Po, [
          K[4] || (K[4] = e.createElementVNode(
            "i",
            { class: "ri-time-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(h.$t("等待主持人 {name} 指认发言人", { name: I.value })),
            1
            /* TEXT */
          )
        ])) : e.createCommentVNode("v-if", !0),
        T.value ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(B.value, (D) => (e.openBlock(), e.createElementBlock("article", {
                key: D.label,
                class: e.normalizeClass(["mm-sa__row", { unknown: !w(D), ignored: D.kind === "ignored" }]),
                "data-test": `mm-speaker-${D.label}`
              }, [
                e.createElementVNode("div", Oo, [
                  e.createElementVNode(
                    "span",
                    Ro,
                    e.toDisplayString(D.label),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(h.$t("{n} 段 · 约 {t}", { n: D.count, t: e.unref(Me)(D.seconds) })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("div", qo, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(D.samples, (R, te) => (e.openBlock(), e.createElementBlock(
                      "p",
                      { key: te },
                      e.toDisplayString(R),
                      1
                      /* TEXT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  s[D.label] ? (e.openBlock(), e.createElementBlock("audio", {
                    key: 0,
                    src: s[D.label],
                    controls: "",
                    autoplay: "",
                    preload: "auto",
                    class: "mm-sa__audio",
                    onPlay: K[1] || (K[1] = (R) => O(R.target))
                  }, null, 40, Ko)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", Ho, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !!g[D.label],
                    "data-test": `mm-speaker-clip-${D.label}`,
                    onClick: (R) => S(D.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(g[D.label] ? "ri-loader-4-line spin" : "ri-play-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(h.$t("试听")),
                      1
                      /* TEXT */
                    )
                  ], 8, Wo),
                  w(D) && $.value !== D.label ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      D.kind === "external" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 0,
                        class: "ss-chip brand",
                        "data-test": `mm-speaker-ext-${D.label}`
                      }, e.toDisplayString(h.$t("外部人员 · {name}", { name: D.externalName || D.label })), 9, Go)) : D.kind === "ignored" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 1,
                        class: "ss-chip muted",
                        "data-test": `mm-speaker-ign-${D.label}`
                      }, e.toDisplayString(h.$t("无效 / 杂音")), 9, Yo)) : (e.openBlock(), e.createElementBlock("span", Jo, [
                        e.createTextVNode(
                          e.toDisplayString(W(D.personId)),
                          1
                          /* TEXT */
                        ),
                        D.matchedBy === "voiceprint" && D.score != null ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(h.$t("声纹 {p}", { p: D.score.toFixed(2) })),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : D.matchedBy === "nickname" ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 1 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(h.$t("昵称匹配")),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])),
                      D.personId && n.detail.names[D.personId]?.left ? (e.openBlock(), e.createElementBlock(
                        "span",
                        Qo,
                        e.toDisplayString(h.$t("已离职")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      n.detail.my.isHost && U.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 4,
                        type: "button",
                        class: "ss-link",
                        "data-test": `mm-speaker-edit-${D.label}`,
                        onClick: (R) => Q(D)
                      }, e.toDisplayString(h.$t("更正")), 9, Zo)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : n.detail.my.isHost && U.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createElementVNode("div", {
                        class: "mm-sa__modes",
                        role: "radiogroup",
                        "aria-label": h.$t("这位发言人是")
                      }, [
                        (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(r, (R) => e.createElementVNode("button", {
                            key: R.key,
                            type: "button",
                            role: "radio",
                            "aria-checked": F(D.label) === R.key,
                            class: e.normalizeClass({ on: F(D.label) === R.key }),
                            "data-test": `mm-speaker-mode-${R.key}-${D.label}`,
                            onClick: (te) => N[D.label] = R.key
                          }, e.toDisplayString(R.title), 11, xo)),
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ], 8, Xo),
                      F(D.label) === "person" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createVNode(Ze, {
                            "model-value": c[D.label] || "",
                            "onUpdate:modelValue": (R) => c[D.label] = R,
                            class: "mm-sa__select",
                            people: C.value,
                            pinned: i.value.attendeeIds,
                            "pinned-label": h.$t("本场参会人"),
                            names: n.detail.names,
                            hint: (R) => z(R, D.label) ? h.$t("（已指认给 {l}）", { l: z(R, D.label) }) : "",
                            "aria-label": h.$t("选择发言人…"),
                            "data-test": `mm-speaker-pick-${D.label}`
                          }, null, 8, ["model-value", "onUpdate:modelValue", "people", "pinned", "pinned-label", "names", "hint", "aria-label", "data-test"]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !c[D.label] || d.value === D.label,
                            "data-test": `mm-speaker-save-${D.label}`,
                            onClick: (R) => u(D.label)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(d.value === D.label ? "ri-loader-4-line spin" : "ri-check-line")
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
                          ], 8, es)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : F(D.label) === "external" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (R) => V[D.label] = R,
                            type: "text",
                            class: "mm-sa__ext",
                            maxlength: "40",
                            placeholder: h.$t("称呼，例如「客户 王总」"),
                            "aria-label": h.$t("外部人员的称呼"),
                            "data-test": `mm-speaker-ext-input-${D.label}`,
                            onKeydown: e.withKeys((R) => y(D.label, "external"), ["enter"])
                          }, null, 40, ts), [
                            [e.vModelText, V[D.label]]
                          ]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !(V[D.label] || "").trim() || d.value === D.label,
                            "data-test": `mm-speaker-ext-save-${D.label}`,
                            onClick: (R) => y(D.label, "external")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(d.value === D.label ? "ri-loader-4-line spin" : "ri-check-line")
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
                          ], 8, ls)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode(
                            "span",
                            ns,
                            e.toDisplayString(h.$t("不进纪要正文、不用确认")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm",
                            disabled: d.value === D.label,
                            "data-test": `mm-speaker-ign-save-${D.label}`,
                            onClick: (R) => y(D.label, "ignored")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(d.value === D.label ? "ri-loader-4-line spin" : "ri-volume-mute-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(h.$t("标为无效")),
                              1
                              /* TEXT */
                            )
                          ], 8, as)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )),
                      $.value === D.label ? (e.openBlock(), e.createElementBlock(
                        "button",
                        {
                          key: 3,
                          type: "button",
                          class: "ss-link",
                          onClick: K[2] || (K[2] = (R) => $.value = "")
                        },
                        e.toDisplayString(h.$t("取消")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock(
                    "span",
                    os,
                    e.toDisplayString(h.$t("未识别")),
                    1
                    /* TEXT */
                  ))
                ])
              ], 10, Uo))),
              128
              /* KEYED_FRAGMENT */
            )),
            _.value ? (e.openBlock(), e.createElementBlock("p", ss, [
              K[5] || (K[5] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(_.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "small",
              rs,
              e.toDisplayString(b.value ? h.$t("改给别人后，新的发言人要重新确认，其他人的确认保留；外部人员和杂音不用确认，也不会拿来学声纹。") : h.$t("只和本场参会人比对声纹；没来得及加进参会人的人也能直接选。客户、嘉宾等外部人员填个称呼即可；杂音、空调声标「无效」。全部指认完自动进入发言确认，系统通知每位员工发言人核对本人发言。")),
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
}), cs = /* @__PURE__ */ de(is, [["__scopeId", "data-v-6ededa69"]]), ds = {
  class: "mm-side",
  "data-test": "mm-decisions"
}, ms = ["disabled"], us = ["disabled"], ps = {
  key: 0,
  class: "ss-note warn mm-stale",
  "data-test": "mm-minutes-stale"
}, vs = ["disabled"], ks = {
  key: 0,
  class: "ss-muted"
}, ys = {
  key: 1,
  class: "mm-decisions"
}, gs = { class: "mm-summary" }, fs = {
  key: 3,
  class: "ss-muted"
}, Ns = {
  key: 4,
  class: "ss-muted"
}, Vs = {
  key: 5,
  class: "ss-muted"
}, Es = {
  key: 2,
  class: "mm-mde",
  "data-test": "mm-minutes-editor"
}, $s = { class: "mm-mde__no" }, bs = ["onUpdate:modelValue", "aria-label", "data-test"], hs = ["aria-label", "onClick"], _s = ["onUpdate:modelValue", "aria-label", "data-test"], Bs = { class: "ss-actions" }, Ss = ["disabled"], Ds = ["disabled"], ws = {
  key: 3,
  class: "ss-note"
}, Cs = {
  key: 4,
  class: "ss-note danger"
}, Ts = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesDraftSide",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(n, { emit: v }) {
    const l = n, p = v, E = e.computed(() => l.detail.meeting), r = e.computed(() => !["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"].includes(E.value.status)), s = e.computed(() => l.detail.my.isHost && l.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(E.value.status)), o = e.computed(() => l.detail.my.isHost && !r.value && l.detail.projectStatus === "active"), c = e.ref(!1), N = e.ref(""), V = e.ref(""), g = e.ref("");
    let d = 0;
    const $ = e.reactive({ decisions: [], summary: ["", "", ""] });
    function _() {
      $.decisions = E.value.decisions.map((T) => ({ key: ++d, id: T.id, text: T.text })), $.summary = [0, 1, 2].map((T) => E.value.summaryLines[T] || ""), V.value = "", g.value = "", c.value = !0;
    }
    function k() {
      $.decisions.push({ key: ++d, text: "" });
    }
    async function i() {
      N.value = "save", V.value = "";
      try {
        await Z("meeting.minutes.save", {
          id: E.value.id,
          decisions: $.decisions.map((T) => ({ ...T.id ? { id: T.id } : {}, text: T.text })),
          summaryLines: $.summary.map((T) => T.trim()).filter(Boolean)
        }), c.value = !1, p("changed");
      } catch (T) {
        V.value = ee.errorMessage(T);
      } finally {
        N.value = "";
      }
    }
    async function b() {
      if (window.confirm(t.t("按现在的发言人和文字重新整理议题、决议和摘要？会覆盖现在的内容（包括你手改过的）。"))) {
        N.value = "ai", V.value = "", g.value = "";
        try {
          const T = await Z("meeting.minutes.reorganize", { id: E.value.id });
          g.value = T?.note || t.t("已重新整理"), p("changed");
        } catch (T) {
          V.value = ee.errorMessage(T);
        } finally {
          N.value = "";
        }
      }
    }
    return (T, U) => (e.openBlock(), e.createElementBlock("section", ds, [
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
        U[2] || (U[2] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        (s.value || o.value) && !c.value ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 0 },
          [
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link",
              disabled: !!N.value,
              "data-test": "mm-minutes-edit",
              onClick: _
            }, [
              U[1] || (U[1] = e.createElementVNode(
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
            ], 8, ms),
            s.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-link",
              disabled: !!N.value || !E.value.segments.length,
              "data-test": "mm-minutes-reorganize",
              onClick: b
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(N.value === "ai" ? "ri-loader-4-line spin" : "ri-sparkling-line")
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
            ], 8, us)) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0)
      ]),
      s.value && E.value.minutesStale && !c.value ? (e.openBlock(), e.createElementBlock("p", ps, [
        U[3] || (U[3] = e.createElementVNode(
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
          disabled: !!N.value || !E.value.segments.length,
          "data-test": "mm-minutes-stale-reorganize",
          onClick: b
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(N.value === "ai" ? "ri-loader-4-line spin" : "ri-sparkling-line")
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
        ], 8, vs)
      ])) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("div", Es, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList($.decisions, (C, L) => (e.openBlock(), e.createElementBlock("div", {
            key: C.key,
            class: "mm-mde__row"
          }, [
            e.createElementVNode(
              "span",
              $s,
              e.toDisplayString(L + 1),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("textarea", {
              "onUpdate:modelValue": (I) => C.text = I,
              rows: "2",
              "aria-label": T.$t("决议 {n}", { n: L + 1 }),
              "data-test": `mm-decision-input-${L}`
            }, null, 8, bs), [
              [e.vModelText, C.text]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-mde__del",
              "aria-label": T.$t("删除这条决议"),
              onClick: (I) => $.decisions.splice(L, 1)
            }, [...U[4] || (U[4] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, hs)
          ]))),
          128
          /* KEYED_FRAGMENT */
        )),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-link",
          "data-test": "mm-decision-add",
          onClick: k
        }, [
          U[5] || (U[5] = e.createElementVNode(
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
          e.renderList($.summary, (C, L) => e.withDirectives((e.openBlock(), e.createElementBlock("input", {
            key: L,
            "onUpdate:modelValue": (I) => $.summary[L] = I,
            type: "text",
            maxlength: "200",
            "aria-label": T.$t("摘要第 {n} 行", { n: L + 1 }),
            "data-test": `mm-summary-input-${L}`
          }, null, 8, _s)), [
            [e.vModelText, $.summary[L]]
          ])),
          128
          /* KEYED_FRAGMENT */
        )),
        e.createElementVNode("div", Bs, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn sm primary",
            disabled: !!N.value,
            "data-test": "mm-minutes-save",
            onClick: i
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(N.value === "save" ? "ri-loader-4-line spin" : "ri-check-line")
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
          ], 8, Ss),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            disabled: !!N.value,
            onClick: U[0] || (U[0] = (C) => c.value = !1)
          }, e.toDisplayString(T.$t("取消")), 9, Ds)
        ])
      ])) : (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          E.value.decisions.length ? (e.openBlock(), e.createElementBlock("ol", ys, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(E.value.decisions, (C, L) => (e.openBlock(), e.createElementBlock("li", {
                key: C.id
              }, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(L + 1),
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
            ks,
            e.toDisplayString(r.value ? T.$t("处理完成后在这里列出会上形成的决议") : T.$t("没有识别到决议事项")),
            1
            /* TEXT */
          )),
          E.value.summaryLines.length && (!r.value || s.value) ? (e.openBlock(), e.createElementBlock(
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
              e.createElementVNode("ul", gs, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(E.value.summaryLines, (C, L) => (e.openBlock(), e.createElementBlock(
                    "li",
                    { key: L },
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
          s.value ? (e.openBlock(), e.createElementBlock(
            "small",
            fs,
            e.toDisplayString(T.$t("AI 初稿，定稿前请核对：决议会拆成任务，摘要会进纪要通知。发言人改过后可「AI 重新整理」。")),
            1
            /* TEXT */
          )) : r.value ? (e.openBlock(), e.createElementBlock(
            "small",
            Ns,
            e.toDisplayString(T.$t("终审通过后可选择「生成任务」或「无需生成任务」")),
            1
            /* TEXT */
          )) : o.value ? (e.openBlock(), e.createElementBlock(
            "small",
            Vs,
            e.toDisplayString(T.$t("纪要已定稿：发现错字可以编辑修正，已拆出的任务不跟着变。")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )),
      g.value ? (e.openBlock(), e.createElementBlock("p", ws, [
        U[6] || (U[6] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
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
      V.value ? (e.openBlock(), e.createElementBlock("p", Cs, [
        U[7] || (U[7] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(V.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Is = /* @__PURE__ */ de(Ts, [["__scopeId", "data-v-f9408fc6"]]), Ms = ["data-test"], As = ["placeholder", "aria-label", "data-test"], js = ["disabled", "data-test"], zs = {
  key: 1,
  class: "ss-note danger"
}, Ls = /* @__PURE__ */ e.defineComponent({
  __name: "SegmentSpeakerPicker",
  props: {
    detail: {},
    segmentId: {}
  },
  emits: ["done"],
  setup(n, { emit: v }) {
    const l = n, p = v, E = e.computed(() => l.detail.meeting), r = e.computed(() => E.value.segments.find((i) => i.id === l.segmentId)?.speakerLabel || ""), s = e.ref(`label:${r.value}`), o = e.ref(""), c = e.ref(!1), N = e.ref(""), V = e.ref({ depts: [], people: [] }), g = e.computed(() => {
      const i = E.value.speakers.map((b) => ({
        value: `label:${b.label}`,
        label: b.kind === "external" ? t.t("{name}（外部人员）", { name: b.externalName || b.label }) : b.kind === "ignored" ? t.t("无效 / 杂音") : b.personId ? `${ut(l.detail, b.label)}（${b.label}）` : b.label,
        sub: b.personId && l.detail.names[b.personId]?.deptName || ""
      }));
      return i.push({ value: "external:", label: t.t("新的外部人员（客户 / 嘉宾）…"), sub: t.t("填称呼") }), E.value.speakers.some((b) => b.kind === "ignored") || i.push({ value: "ignored:", label: t.t("无效 / 杂音"), sub: t.t("不进纪要正文、不用确认") }), i;
    }), d = e.computed(() => E.value.speakers.filter((i) => !i.kind).map((i) => i.personId).filter(Boolean)), $ = e.computed({
      get: () => s.value.startsWith("person:") ? s.value.slice(7) : s.value,
      set: (i) => {
        s.value = i ? /^(label|external|ignored):/.test(i) ? i : `person:${i}` : "";
      }
    }), _ = e.computed(() => !s.value || s.value === `label:${r.value}` ? !1 : s.value === "external:" ? !!o.value.trim() : !0);
    async function k() {
      if (!_.value || c.value) return;
      const i = s.value.indexOf(":"), [b, T] = [s.value.slice(0, i), s.value.slice(i + 1)], U = b === "label" ? { label: T } : b === "external" ? { external: o.value.trim() } : b === "ignored" ? { ignored: !0 } : { personId: T };
      c.value = !0, N.value = "";
      try {
        await Z("meeting.segment.speaker", { id: E.value.id, segmentId: l.segmentId, ...U }), p("done", !0);
      } catch (C) {
        N.value = ee.errorMessage(C);
      } finally {
        c.value = !1;
      }
    }
    return e.onMounted(async () => {
      try {
        V.value = await Le();
      } catch (i) {
        N.value = ee.errorMessage(i);
      }
    }), (i, b) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-ssp",
      "data-test": `mm-seg-speaker-${n.segmentId}`
    }, [
      e.createVNode(Ze, {
        modelValue: $.value,
        "onUpdate:modelValue": b[0] || (b[0] = (T) => $.value = T),
        class: "mm-ssp__select",
        people: V.value,
        extras: g.value,
        "extras-label": i.$t("本场发言人 / 非员工"),
        exclude: d.value,
        "aria-label": i.$t("这段的发言人"),
        "data-test": `mm-seg-speaker-pick-${n.segmentId}`
      }, null, 8, ["modelValue", "people", "extras", "extras-label", "exclude", "aria-label", "data-test"]),
      s.value === "external:" ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
        key: 0,
        "onUpdate:modelValue": b[1] || (b[1] = (T) => o.value = T),
        type: "text",
        class: "mm-ssp__ext",
        maxlength: "40",
        placeholder: i.$t("称呼，例如「客户 王总」"),
        "aria-label": i.$t("外部人员的称呼"),
        "data-test": `mm-seg-speaker-ext-${n.segmentId}`,
        onKeydown: e.withKeys(k, ["enter"])
      }, null, 40, As)), [
        [e.vModelText, o.value]
      ]) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("button", {
        type: "button",
        class: "ss-btn sm primary",
        disabled: c.value || !_.value,
        "data-test": `mm-seg-speaker-save-${n.segmentId}`,
        onClick: k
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
          e.toDisplayString(i.$t("改给这个人")),
          1
          /* TEXT */
        )
      ], 8, js),
      e.createElementVNode(
        "button",
        {
          type: "button",
          class: "ss-link",
          onClick: b[2] || (b[2] = (T) => p("done", !1))
        },
        e.toDisplayString(i.$t("取消")),
        1
        /* TEXT */
      ),
      N.value ? (e.openBlock(), e.createElementBlock("p", zs, [
        b[3] || (b[3] = e.createElementVNode(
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
    ], 8, Ms));
  }
}), Ft = /* @__PURE__ */ de(Ls, [["__scopeId", "data-v-1a940a35"]]), Fs = {
  class: "mm-min",
  "data-test": "mm-minutes"
}, Ps = { class: "mm-min__bar" }, Us = {
  class: "mm-seg-switch",
  role: "tablist"
}, Os = ["aria-selected"], Rs = ["aria-selected"], qs = {
  key: 0,
  class: "mm-seg-switch",
  role: "tablist"
}, Ks = ["aria-selected"], Hs = ["aria-selected"], Ws = { class: "ss-muted" }, Gs = ["disabled"], Ys = {
  key: 0,
  class: "mm-min__empty"
}, Js = ["data-test"], Qs = ["aria-expanded", "onClick"], Zs = {
  key: 0,
  class: "mm-topic__body"
}, Xs = ["data-test"], xs = ["aria-expanded", "data-test", "onClick"], er = ["data-test"], tr = ["data-test"], lr = { class: "mm-ctx__body" }, nr = { class: "mm-seg__who" }, ar = { class: "mm-seg__name" }, or = ["title", "data-test", "onClick"], sr = { key: 1 }, rr = { class: "mm-ctx__text" }, ir = { class: "mm-seg__body" }, cr = { class: "mm-seg__who" }, dr = { class: "mm-seg__name" }, mr = {
  key: 0,
  class: "mm-mini"
}, ur = ["title", "data-test", "onClick"], pr = { key: 2 }, vr = {
  key: 3,
  class: "mm-mini brand"
}, kr = ["title"], yr = ["title"], gr = ["title", "data-test"], fr = ["data-test"], Nr = { class: "ss-actions" }, Vr = ["disabled", "data-test", "onClick"], Er = {
  key: 2,
  class: "mm-seg__text"
}, $r = {
  key: 3,
  class: "mm-seg__return"
}, br = ["placeholder", "data-test"], hr = ["disabled", "data-test", "onClick"], _r = {
  key: 0,
  class: "mm-seg__ops"
}, Br = ["data-test", "onClick"], Sr = ["data-test", "onClick"], Dr = ["data-test", "onClick"], wr = ["data-test", "onClick"], Cr = ["data-test", "onClick"], Tr = { class: "mm-timeline" }, Ir = ["data-test"], Mr = ["aria-expanded", "data-test", "onClick"], Ar = ["data-test"], jr = ["data-test"], zr = { class: "mm-ctx__body" }, Lr = { class: "mm-seg__who" }, Fr = { class: "mm-seg__name" }, Pr = ["title", "data-test", "onClick"], Ur = { key: 1 }, Or = { class: "mm-ctx__text" }, Rr = { class: "mm-seg__body" }, qr = { class: "mm-seg__who" }, Kr = { class: "mm-seg__name" }, Hr = {
  key: 0,
  class: "mm-mini"
}, Wr = ["title", "data-test", "onClick"], Gr = { key: 2 }, Yr = {
  key: 3,
  class: "mm-mini brand"
}, Jr = ["title"], Qr = ["title"], Zr = ["title", "data-test"], Xr = ["data-test"], xr = { class: "ss-actions" }, ei = ["disabled", "data-test", "onClick"], ti = {
  key: 2,
  class: "mm-seg__text"
}, li = {
  key: 3,
  class: "mm-seg__return"
}, ni = ["placeholder", "data-test"], ai = ["disabled", "data-test", "onClick"], oi = {
  key: 0,
  class: "mm-seg__ops"
}, si = ["data-test", "onClick"], ri = ["data-test", "onClick"], ii = ["data-test", "onClick"], ci = ["data-test", "onClick"], di = ["data-test", "onClick"], mi = {
  key: 3,
  class: "ss-note danger"
}, ui = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesPanel",
  props: {
    detail: {},
    anchor: {},
    anchorSeq: {}
  },
  emits: ["changed"],
  setup(n, { emit: v }) {
    const l = n, p = v, E = ge.useNotificationStore(), r = De.useDialog(), s = e.ref("topic"), o = e.ref("all"), c = e.ref(/* @__PURE__ */ new Set()), N = e.ref(/* @__PURE__ */ new Set()), V = e.ref(""), g = e.ref(""), d = e.ref(""), $ = e.ref(""), _ = e.ref(""), k = e.ref(!1), i = e.ref(!1), b = e.ref(""), T = e.computed(() => l.detail.meeting), U = e.computed(() => ce.value?.me?.person?.id), C = e.computed(() => new Map(T.value.segments.map((A) => [A.id, A]))), L = e.computed(() => Dl(l.detail)), I = e.computed(() => [...T.value.segments].sort((A, X) => A.start - X.start)), W = e.computed(() => T.value.confirmations.find((A) => A.personId === U.value)), w = e.computed(() => T.value.segments.filter((A) => Qe(l.detail, A.speakerLabel, U.value)).length), F = e.computed(() => Sl(l.detail, U.value, 2)), B = e.computed(() => {
      const A = L.value.map((X, J) => ({ ...X, origIndex: J }));
      return o.value !== "mine" ? A : A.map((X) => {
        const J = X.segmentIds.filter((G) => ue(G));
        return { ...X, segmentIds: J, speakers: J.length ? [D(J[0])] : [] };
      }).filter((X) => X.segmentIds.length > 0);
    }), j = e.computed(() => o.value === "mine" ? I.value.filter((A) => ue(A.id)) : I.value), z = e.computed(() => T.value.status === "pending_review" && l.detail.my.isHost && l.detail.projectStatus === "active"), Q = e.computed(() => l.detail.my.isHost && l.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(T.value.status)), O = ["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"], S = e.computed(() => O.includes(T.value.status)), y = e.computed(() => S.value && l.detail.my.isHost && l.detail.projectStatus === "active"), u = e.computed(() => T.value.files.some((A) => (A.kind === "audio" || A.kind === "video") && !!A.path)), h = e.computed(() => {
      if (o.value === "mine")
        return T.value.status === "pending_confirm" ? t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情，点「修改」编辑", { n: w.value }) : t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情", { n: w.value });
      const A = (T.value.topics || []).length, X = A ? t.t("AI 整理 · {n} 个议题", { n: A }) : t.t("AI 整理");
      return z.value ? `${X} · ${t.t("悬停段落可修改、退回或改发言人")}` : T.value.status === "pending_confirm" && l.detail.my.isHost ? `${X} · ${t.t("悬停段落可补全文字或改发言人")}` : T.value.status === "pending_confirm" && W.value ? `${X} · ${t.t("悬停本人发言可补全、修改，或标「这段不是我」")}` : Q.value ? `${X} · ${t.t("发言人认错了：悬停段落可改发言人")}` : y.value ? `${X} · ${t.t("纪要已定稿；发现错字可悬停段落修改")}` : S.value ? `${X} · ${t.t("纪要已定稿")}` : X;
    });
    function K(A) {
      return C.value.get(A)?.speakerLabel || "";
    }
    function D(A) {
      return ut(l.detail, K(A));
    }
    function R(A) {
      return _l(l.detail, K(A));
    }
    const te = e.computed(() => l.detail.projectStatus === "active");
    function oe(A) {
      return te.value && T.value.status === "pending_confirm" && !!W.value && ue(A);
    }
    function Y(A) {
      const X = C.value.get(A)?.disputed;
      return !!X && X.by === U.value;
    }
    function ne(A) {
      return Q.value && !!C.value.get(A)?.disputed;
    }
    function re(A) {
      return P(A) || a(A) || Q.value || oe(A) || ne(A);
    }
    function ue(A) {
      return Qe(l.detail, K(A), U.value);
    }
    function ye(A) {
      return F.value.get(A) || [];
    }
    function q(A) {
      return N.value.has(A);
    }
    function x(A) {
      const X = new Set(N.value);
      X.has(A) ? X.delete(A) : X.add(A), N.value = X;
    }
    function P(A) {
      return z.value || y.value ? !0 : T.value.status !== "pending_confirm" || l.detail.projectStatus !== "active" ? !1 : l.detail.my.isHost || ue(A);
    }
    function a(A) {
      if (!z.value) return !1;
      const X = He(T.value, K(A));
      return !!X && T.value.confirmations.some((J) => J.personId === X);
    }
    function m(A) {
      return {
        class: ["mm-seg", {
          own: ue(A),
          hoverable: re(A),
          hl: l.anchor === A,
          editing: V.value === A || d.value === A || _.value === A,
          ignored: hl(T.value, K(A)),
          disputed: !!C.value.get(A)?.disputed
        }],
        "data-seg": A,
        "data-test": `mm-seg-${A}`
      };
    }
    function f(A) {
      return c.value.has(A);
    }
    function ae(A) {
      const X = new Set(c.value);
      X.has(A) ? X.delete(A) : X.add(A), c.value = X;
    }
    const se = e.ref(""), ve = e.ref(""), Ne = /* @__PURE__ */ new Map();
    let ie = null, fe = 0, $e = !1;
    function je() {
      fe++, ie?.pause(), se.value = "", ve.value = "";
    }
    function Ue(A) {
      return ve.value === A ? "ri-loader-4-line spin" : se.value === A ? "ri-pause-fill" : "ri-play-fill";
    }
    async function Oe(A) {
      if (se.value === A && ie) {
        je();
        return;
      }
      je();
      const X = fe;
      ve.value = A, b.value = "";
      try {
        const J = C.value.get(A), G = `${T.value.id}:${A}:${J ? `${J.start}:${J.end}` : ""}`;
        let me = Ne.get(G);
        if (!me) {
          const Ct = await Z("meeting.segment.audio", { id: T.value.id, segmentId: A });
          if ($e || X !== fe) return;
          if (me = Ct?.dataUrl || "", !me) throw new Error(t.t("这段没有可播放的原声"));
          Ne.size >= 30 && Ne.delete(Ne.keys().next().value), Ne.set(G, me);
        }
        if ($e || X !== fe) return;
        if (ie || (ie = new Audio(), ie.onended = () => {
          se.value = "";
        }), ie.src = me, await ie.play(), $e || X !== fe) {
          ie.pause();
          return;
        }
        se.value = A;
      } catch (J) {
        !$e && X === fe && (b.value = ee.errorMessage(J));
      } finally {
        !$e && X === fe && (ve.value = "");
      }
    }
    e.onBeforeUnmount(() => {
      $e = !0, je(), ie = null;
    }), e.watch(
      [() => T.value.id, () => T.value.status, () => U.value || "", () => l.detail.my.isHost, () => W.value?.status || "", () => w.value > 0],
      ([A, X, J], G) => {
        o.value = Bl(l.detail, U.value) ? "mine" : "all", !G || G[0] !== A || G[2] !== J ? (N.value = /* @__PURE__ */ new Set(), V.value = "", d.value = "", _.value = "", G && G[0] !== A && je()) : G[1] !== X && (V.value = "", d.value = "", _.value = "");
      },
      { immediate: !0 }
    ), e.watch([() => B.value.map((A) => A.id).join("|"), o], () => {
      if (o.value === "mine") {
        c.value = new Set(B.value.map((J) => J.id));
        return;
      }
      const A = B.value[0]?.id, X = new Set([...c.value].filter((J) => B.value.some((G) => G.id === J)));
      !X.size && A && X.add(A), c.value = X;
    }, { immediate: !0 }), e.watch([() => l.anchor, () => l.anchorSeq], async () => {
      const A = l.anchor;
      if (!A || !C.value.has(A)) return;
      o.value === "mine" && !ue(A) && (o.value = "all");
      const X = B.value.find((me) => me.segmentIds.includes(A));
      X && !c.value.has(X.id) && (c.value = /* @__PURE__ */ new Set([...c.value, X.id])), await e.nextTick();
      const J = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(A) : A.replace(/["\\]/g, "\\$&");
      document.querySelector(`[data-seg="${J}"]`)?.scrollIntoView?.({ block: "center", behavior: "smooth" });
    }, { immediate: !0 });
    async function vt() {
      if (!i.value) {
        i.value = !0, b.value = "";
        try {
          const A = await Z("meeting.exportAudio", { id: T.value.id });
          A && E.success(t.t("已导出：{name}", { name: A.name }));
        } catch (A) {
          b.value = ee.errorMessage(A), E.error(ee.errorMessage(A));
        } finally {
          i.value = !1;
        }
      }
    }
    function Xe(A) {
      V.value = "", d.value = "", _.value = A;
    }
    function xe(A) {
      _.value = "", A && p("changed");
    }
    function et(A) {
      _.value = "", d.value = "", V.value = A, g.value = C.value.get(A)?.text || "";
    }
    function tt(A) {
      V.value = "", _.value = "", d.value = A, $.value = "";
    }
    async function M(A) {
      const X = g.value.trim();
      if (!(!X || k.value)) {
        k.value = !0, b.value = "";
        try {
          await Z("meeting.segment.edit", { id: T.value.id, segmentId: A, text: X }), V.value = "", p("changed");
        } catch (J) {
          b.value = ee.errorMessage(J);
        } finally {
          k.value = !1;
        }
      }
    }
    async function H(A) {
      if (k.value) return;
      const X = Y(A);
      let J = "";
      if (!X) {
        const G = await r.prompt({
          title: t.t("这段不是我说的"),
          message: t.t("这段不是你说的？会退回给主持人改发言人，处理前不算进你的确认。可以写一句说明（可不填）："),
          confirmLabel: t.t("退回主持人")
        });
        if (G === null) return;
        J = G.trim();
      }
      k.value = !0, b.value = "";
      try {
        await Z("meeting.segment.dispute", { id: T.value.id, segmentId: A, ...X ? { withdraw: !0 } : { note: J } }), E.success(X ? t.t("已撤回") : t.t("已退回主持人处理")), p("changed");
      } catch (G) {
        b.value = ee.errorMessage(G);
      } finally {
        k.value = !1;
      }
    }
    async function le(A) {
      if (k.value) return;
      const X = He(T.value, K(A)), J = X && l.detail.names[X]?.name || "";
      if (window.confirm(t.t("核实过了，这段就是 {name} 说的？{name} 需要重新确认本人发言。", { name: J }))) {
        k.value = !0, b.value = "";
        try {
          await Z("meeting.segment.dispute.keep", { id: T.value.id, segmentId: A }), p("changed");
        } catch (G) {
          b.value = ee.errorMessage(G);
        } finally {
          k.value = !1;
        }
      }
    }
    async function ke(A) {
      const X = He(T.value, K(A));
      if (!X || k.value) return;
      const J = l.detail.names[X]?.name || "";
      if (window.confirm(t.t("把这段退回给 {name} 重新确认？只有 {name} 需要重新确认。", { name: J }))) {
        k.value = !0, b.value = "";
        try {
          await Z("meeting.review.return", { id: T.value.id, personId: X, note: $.value.trim() }), d.value = "", p("changed");
        } catch (G) {
          b.value = ee.errorMessage(G);
        } finally {
          k.value = !1;
        }
      }
    }
    return (A, X) => (e.openBlock(), e.createElementBlock("section", Fs, [
      e.createElementVNode("div", Ps, [
        e.createElementVNode("div", Us, [
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: s.value === "topic" }),
            "aria-selected": s.value === "topic",
            "data-test": "mm-minutes-topic",
            onClick: X[0] || (X[0] = (J) => s.value = "topic")
          }, e.toDisplayString(A.$t("按议题")), 11, Os),
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: s.value === "timeline" }),
            "aria-selected": s.value === "timeline",
            "data-test": "mm-minutes-timeline",
            onClick: X[1] || (X[1] = (J) => s.value = "timeline")
          }, e.toDisplayString(A.$t("按时间线")), 11, Rs)
        ]),
        w.value > 0 ? (e.openBlock(), e.createElementBlock("div", qs, [
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: o.value === "mine" }),
            "aria-selected": o.value === "mine",
            "data-test": "mm-minutes-mine",
            onClick: X[2] || (X[2] = (J) => o.value = "mine")
          }, e.toDisplayString(A.$t("我的发言 {n}", { n: w.value })), 11, Ks),
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: o.value === "all" }),
            "aria-selected": o.value === "all",
            "data-test": "mm-minutes-all",
            onClick: X[3] || (X[3] = (J) => o.value = "all")
          }, e.toDisplayString(A.$t("全部发言")), 11, Hs)
        ])) : e.createCommentVNode("v-if", !0),
        e.createElementVNode(
          "span",
          Ws,
          e.toDisplayString(h.value),
          1
          /* TEXT */
        ),
        X[12] || (X[12] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        u.value ? (e.openBlock(), e.createElementBlock("button", {
          key: 1,
          type: "button",
          class: "ss-btn sm",
          disabled: i.value,
          "data-test": "mm-minutes-export-audio",
          onClick: vt
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(i.value ? "ri-loader-4-line spin" : "ri-download-2-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(A.$t("导出录音")),
            1
            /* TEXT */
          )
        ], 8, Gs)) : e.createCommentVNode("v-if", !0)
      ]),
      T.value.segments.length ? s.value === "topic" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createCommentVNode(" 按议题 "),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(B.value, (J) => (e.openBlock(), e.createElementBlock("div", {
              key: J.id,
              class: e.normalizeClass(["mm-topic", { open: f(J.id) }]),
              "data-test": `mm-topic-${J.id}`
            }, [
              e.createElementVNode("button", {
                type: "button",
                class: "mm-topic__head",
                "aria-expanded": f(J.id),
                onClick: (G) => ae(J.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(f(J.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(J.id === "__rest" ? J.title : A.$t("议题{n} · {title}", { n: e.unref(El)(J.origIndex), title: J.title })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("small", null, [
                  e.createTextVNode(
                    e.toDisplayString(A.$t("{n} 段", { n: J.segmentIds.length })),
                    1
                    /* TEXT */
                  ),
                  !f(J.id) && J.speakers.length ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        " · " + e.toDisplayString(J.speakers.join(e.unref(t.listSeparator)())),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ], 8, Qs),
              f(J.id) ? (e.openBlock(), e.createElementBlock("div", Zs, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(J.segmentIds, (G) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: G },
                    [
                      o.value === "mine" && ye(G).length ? (e.openBlock(), e.createElementBlock("div", {
                        key: 0,
                        class: "mm-ctx",
                        "data-test": `mm-ctx-${G}`
                      }, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "mm-ctx__btn",
                          "aria-expanded": q(G),
                          "data-test": `mm-ctx-toggle-${G}`,
                          onClick: (me) => x(G)
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(q(G) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(q(G) ? A.$t("收起前情（{n} 条上文）", { n: ye(G).length }) : A.$t("展开前情（{n} 条上文）", { n: ye(G).length })),
                            1
                            /* TEXT */
                          )
                        ], 8, xs),
                        q(G) ? (e.openBlock(), e.createElementBlock("div", {
                          key: 0,
                          class: "mm-ctx__list",
                          "data-test": `mm-ctx-list-${G}`
                        }, [
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(ye(G), (me) => (e.openBlock(), e.createElementBlock("div", {
                              key: me.id,
                              class: "mm-ctx__item",
                              "data-test": `mm-ctx-seg-${me.id}`
                            }, [
                              e.createElementVNode(
                                "span",
                                {
                                  class: "mm-av xs",
                                  style: e.normalizeStyle({ background: e.unref(pe)(D(me.id)).color })
                                },
                                e.toDisplayString(e.unref(pe)(D(me.id)).text),
                                5
                                /* TEXT, STYLE */
                              ),
                              e.createElementVNode("div", lr, [
                                e.createElementVNode("div", nr, [
                                  e.createElementVNode(
                                    "span",
                                    ar,
                                    e.toDisplayString(D(me.id)),
                                    1
                                    /* TEXT */
                                  ),
                                  u.value ? (e.openBlock(), e.createElementBlock("button", {
                                    key: 0,
                                    type: "button",
                                    class: e.normalizeClass(["mm-play", { on: se.value === me.id }]),
                                    title: se.value === me.id ? A.$t("暂停") : A.$t("播放这段原声"),
                                    "data-test": `mm-ctx-play-${me.id}`,
                                    onClick: (Ct) => Oe(me.id)
                                  }, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass(Ue(me.id))
                                      },
                                      null,
                                      2
                                      /* CLASS */
                                    ),
                                    e.createElementVNode(
                                      "time",
                                      null,
                                      e.toDisplayString(e.unref(Me)(me.start)),
                                      1
                                      /* TEXT */
                                    )
                                  ], 10, or)) : (e.openBlock(), e.createElementBlock(
                                    "time",
                                    sr,
                                    e.toDisplayString(e.unref(Me)(me.start)),
                                    1
                                    /* TEXT */
                                  ))
                                ]),
                                e.createElementVNode(
                                  "p",
                                  rr,
                                  e.toDisplayString(me.text),
                                  1
                                  /* TEXT */
                                )
                              ])
                            ], 8, tr))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ], 8, er)) : e.createCommentVNode("v-if", !0)
                      ], 8, Xs)) : e.createCommentVNode("v-if", !0),
                      C.value.get(G) ? (e.openBlock(), e.createElementBlock(
                        "div",
                        e.mergeProps({
                          key: 1,
                          ref_for: !0
                        }, m(G)),
                        [
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(pe)(D(G)).color })
                            },
                            e.toDisplayString(e.unref(pe)(D(G)).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode("div", ir, [
                            e.createElementVNode("div", cr, [
                              e.createElementVNode(
                                "span",
                                dr,
                                e.toDisplayString(D(G)),
                                1
                                /* TEXT */
                              ),
                              R(G) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                mr,
                                e.toDisplayString(R(G)),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              u.value ? (e.openBlock(), e.createElementBlock("button", {
                                key: 1,
                                type: "button",
                                class: e.normalizeClass(["mm-play", { on: se.value === G }]),
                                title: se.value === G ? A.$t("暂停") : A.$t("播放这段原声"),
                                "data-test": `mm-seg-play-${G}`,
                                onClick: (me) => Oe(G)
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(Ue(G))
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createElementVNode(
                                  "time",
                                  null,
                                  e.toDisplayString(e.unref(Me)(C.value.get(G).start)),
                                  1
                                  /* TEXT */
                                )
                              ], 10, ur)) : (e.openBlock(), e.createElementBlock(
                                "time",
                                pr,
                                e.toDisplayString(e.unref(Me)(C.value.get(G).start)),
                                1
                                /* TEXT */
                              )),
                              ue(G) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                vr,
                                e.toDisplayString(A.$t("本人")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              C.value.get(G).originalText !== void 0 && C.value.get(G).originalText !== C.value.get(G).text ? (e.openBlock(), e.createElementBlock("span", {
                                key: 4,
                                class: "mm-mini",
                                title: A.$t("原文：{t}", { t: C.value.get(G).originalText || "" })
                              }, e.toDisplayString(A.$t("已修改")), 9, kr)) : e.createCommentVNode("v-if", !0),
                              C.value.get(G).originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                                key: 5,
                                class: "mm-mini",
                                title: A.$t("识别时是 {l}", { l: C.value.get(G).originalSpeakerLabel })
                              }, e.toDisplayString(A.$t("已改发言人")), 9, yr)) : e.createCommentVNode("v-if", !0),
                              C.value.get(G).disputed ? (e.openBlock(), e.createElementBlock("span", {
                                key: 6,
                                class: "mm-mini warn",
                                title: C.value.get(G).disputed.note || "",
                                "data-test": `mm-seg-disputed-${G}`
                              }, e.toDisplayString(A.$t("发言人说不是本人")), 9, gr)) : e.createCommentVNode("v-if", !0)
                            ]),
                            _.value === G && Q.value ? (e.openBlock(), e.createBlock(Ft, {
                              key: 0,
                              detail: n.detail,
                              "segment-id": G,
                              onDone: xe
                            }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                            V.value === G && P(G) ? (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              { key: 1 },
                              [
                                e.withDirectives(e.createElementVNode("textarea", {
                                  "onUpdate:modelValue": X[4] || (X[4] = (me) => g.value = me),
                                  class: "mm-seg__edit",
                                  rows: "3",
                                  "data-test": `mm-seg-edit-${G}`
                                }, null, 8, fr), [
                                  [e.vModelText, g.value]
                                ]),
                                e.createElementVNode("div", Nr, [
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "ss-btn sm primary",
                                    disabled: k.value || !g.value.trim(),
                                    "data-test": `mm-seg-save-${G}`,
                                    onClick: (me) => M(G)
                                  }, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass(k.value ? "ri-loader-4-line spin" : "ri-check-line")
                                      },
                                      null,
                                      2
                                      /* CLASS */
                                    ),
                                    e.createTextVNode(
                                      e.toDisplayString(A.$t("保存")),
                                      1
                                      /* TEXT */
                                    )
                                  ], 8, Vr),
                                  e.createElementVNode(
                                    "button",
                                    {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: X[5] || (X[5] = (me) => V.value = "")
                                    },
                                    e.toDisplayString(A.$t("取消")),
                                    1
                                    /* TEXT */
                                  )
                                ])
                              ],
                              64
                              /* STABLE_FRAGMENT */
                            )) : (e.openBlock(), e.createElementBlock(
                              "p",
                              Er,
                              e.toDisplayString(C.value.get(G).text),
                              1
                              /* TEXT */
                            )),
                            d.value === G && a(G) ? (e.openBlock(), e.createElementBlock("div", $r, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": X[6] || (X[6] = (me) => $.value = me),
                                type: "text",
                                placeholder: A.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                                "data-test": `mm-seg-return-note-${G}`
                              }, null, 8, br), [
                                [e.vModelText, $.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm danger",
                                disabled: k.value,
                                "data-test": `mm-seg-return-ok-${G}`,
                                onClick: (me) => ke(G)
                              }, e.toDisplayString(A.$t("确认退回")), 9, hr),
                              e.createElementVNode(
                                "button",
                                {
                                  type: "button",
                                  class: "ss-link",
                                  onClick: X[7] || (X[7] = (me) => d.value = "")
                                },
                                e.toDisplayString(A.$t("取消")),
                                1
                                /* TEXT */
                              )
                            ])) : e.createCommentVNode("v-if", !0)
                          ]),
                          V.value !== G && d.value !== G && _.value !== G && re(G) ? (e.openBlock(), e.createElementBlock("div", _r, [
                            ne(G) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-keep-${G}`,
                              onClick: (me) => le(G)
                            }, [
                              X[13] || (X[13] = e.createElementVNode(
                                "i",
                                { class: "ri-user-follow-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(A.$t("确认就是本人")),
                                1
                                /* TEXT */
                              )
                            ], 8, Br)) : e.createCommentVNode("v-if", !0),
                            Q.value ? (e.openBlock(), e.createElementBlock("button", {
                              key: 1,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-move-${G}`,
                              onClick: (me) => Xe(G)
                            }, [
                              X[14] || (X[14] = e.createElementVNode(
                                "i",
                                { class: "ri-user-shared-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(A.$t("改发言人")),
                                1
                                /* TEXT */
                              )
                            ], 8, Sr)) : e.createCommentVNode("v-if", !0),
                            P(G) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 2,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-modify-${G}`,
                              onClick: (me) => et(G)
                            }, [
                              X[15] || (X[15] = e.createElementVNode(
                                "i",
                                { class: "ri-pencil-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(A.$t("修改")),
                                1
                                /* TEXT */
                              )
                            ], 8, Dr)) : e.createCommentVNode("v-if", !0),
                            oe(G) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 3,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-dispute-${G}`,
                              onClick: (me) => H(G)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(Y(G) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(Y(G) ? A.$t("撤回「不是我」") : A.$t("这段不是我")),
                                1
                                /* TEXT */
                              )
                            ], 8, wr)) : e.createCommentVNode("v-if", !0),
                            a(G) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 4,
                              type: "button",
                              class: "mm-op danger",
                              "data-test": `mm-seg-return-${G}`,
                              onClick: (me) => tt(G)
                            }, e.toDisplayString(A.$t("退回给发言人")), 9, Cr)) : e.createCommentVNode("v-if", !0)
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
            ], 10, Js))),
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
          e.createElementVNode("div", Tr, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(j.value, (J) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: J.id
                },
                [
                  o.value === "mine" && ye(J.id).length ? (e.openBlock(), e.createElementBlock("div", {
                    key: 0,
                    class: "mm-ctx",
                    "data-test": `mm-ctx-${J.id}`
                  }, [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "mm-ctx__btn",
                      "aria-expanded": q(J.id),
                      "data-test": `mm-ctx-toggle-${J.id}`,
                      onClick: (G) => x(J.id)
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(q(J.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(q(J.id) ? A.$t("收起前情（{n} 条上文）", { n: ye(J.id).length }) : A.$t("展开前情（{n} 条上文）", { n: ye(J.id).length })),
                        1
                        /* TEXT */
                      )
                    ], 8, Mr),
                    q(J.id) ? (e.openBlock(), e.createElementBlock("div", {
                      key: 0,
                      class: "mm-ctx__list",
                      "data-test": `mm-ctx-list-${J.id}`
                    }, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(ye(J.id), (G) => (e.openBlock(), e.createElementBlock("div", {
                          key: G.id,
                          class: "mm-ctx__item",
                          "data-test": `mm-ctx-seg-${G.id}`
                        }, [
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av xs",
                              style: e.normalizeStyle({ background: e.unref(pe)(D(G.id)).color })
                            },
                            e.toDisplayString(e.unref(pe)(D(G.id)).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode("div", zr, [
                            e.createElementVNode("div", Lr, [
                              e.createElementVNode(
                                "span",
                                Fr,
                                e.toDisplayString(D(G.id)),
                                1
                                /* TEXT */
                              ),
                              u.value ? (e.openBlock(), e.createElementBlock("button", {
                                key: 0,
                                type: "button",
                                class: e.normalizeClass(["mm-play", { on: se.value === G.id }]),
                                title: se.value === G.id ? A.$t("暂停") : A.$t("播放这段原声"),
                                "data-test": `mm-ctx-play-${G.id}`,
                                onClick: (me) => Oe(G.id)
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(Ue(G.id))
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createElementVNode(
                                  "time",
                                  null,
                                  e.toDisplayString(e.unref(Me)(G.start)),
                                  1
                                  /* TEXT */
                                )
                              ], 10, Pr)) : (e.openBlock(), e.createElementBlock(
                                "time",
                                Ur,
                                e.toDisplayString(e.unref(Me)(G.start)),
                                1
                                /* TEXT */
                              ))
                            ]),
                            e.createElementVNode(
                              "p",
                              Or,
                              e.toDisplayString(G.text),
                              1
                              /* TEXT */
                            )
                          ])
                        ], 8, jr))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ], 8, Ar)) : e.createCommentVNode("v-if", !0)
                  ], 8, Ir)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode(
                    "div",
                    e.mergeProps({ ref_for: !0 }, m(J.id)),
                    [
                      e.createElementVNode(
                        "span",
                        {
                          class: "mm-av",
                          style: e.normalizeStyle({ background: e.unref(pe)(D(J.id)).color })
                        },
                        e.toDisplayString(e.unref(pe)(D(J.id)).text),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode("div", Rr, [
                        e.createElementVNode("div", qr, [
                          e.createElementVNode(
                            "span",
                            Kr,
                            e.toDisplayString(D(J.id)),
                            1
                            /* TEXT */
                          ),
                          R(J.id) ? (e.openBlock(), e.createElementBlock(
                            "span",
                            Hr,
                            e.toDisplayString(R(J.id)),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          u.value ? (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: e.normalizeClass(["mm-play", { on: se.value === J.id }]),
                            title: se.value === J.id ? A.$t("暂停") : A.$t("播放这段原声"),
                            "data-test": `mm-seg-play-${J.id}`,
                            onClick: (G) => Oe(J.id)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(Ue(J.id))
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createElementVNode(
                              "time",
                              null,
                              e.toDisplayString(e.unref(Me)(J.start)),
                              1
                              /* TEXT */
                            )
                          ], 10, Wr)) : (e.openBlock(), e.createElementBlock(
                            "time",
                            Gr,
                            e.toDisplayString(e.unref(Me)(J.start)),
                            1
                            /* TEXT */
                          )),
                          ue(J.id) ? (e.openBlock(), e.createElementBlock(
                            "span",
                            Yr,
                            e.toDisplayString(A.$t("本人")),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          J.originalText !== void 0 && J.originalText !== J.text ? (e.openBlock(), e.createElementBlock("span", {
                            key: 4,
                            class: "mm-mini",
                            title: A.$t("原文：{t}", { t: J.originalText || "" })
                          }, e.toDisplayString(A.$t("已修改")), 9, Jr)) : e.createCommentVNode("v-if", !0),
                          J.originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                            key: 5,
                            class: "mm-mini",
                            title: A.$t("识别时是 {l}", { l: J.originalSpeakerLabel })
                          }, e.toDisplayString(A.$t("已改发言人")), 9, Qr)) : e.createCommentVNode("v-if", !0),
                          J.disputed ? (e.openBlock(), e.createElementBlock("span", {
                            key: 6,
                            class: "mm-mini warn",
                            title: J.disputed.note || "",
                            "data-test": `mm-seg-disputed-${J.id}`
                          }, e.toDisplayString(A.$t("发言人说不是本人")), 9, Zr)) : e.createCommentVNode("v-if", !0)
                        ]),
                        _.value === J.id && Q.value ? (e.openBlock(), e.createBlock(Ft, {
                          key: 0,
                          detail: n.detail,
                          "segment-id": J.id,
                          onDone: xe
                        }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                        V.value === J.id && P(J.id) ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 1 },
                          [
                            e.withDirectives(e.createElementVNode("textarea", {
                              "onUpdate:modelValue": X[8] || (X[8] = (G) => g.value = G),
                              class: "mm-seg__edit",
                              rows: "3",
                              "data-test": `mm-seg-edit-${J.id}`
                            }, null, 8, Xr), [
                              [e.vModelText, g.value]
                            ]),
                            e.createElementVNode("div", xr, [
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm primary",
                                disabled: k.value || !g.value.trim(),
                                "data-test": `mm-seg-save-${J.id}`,
                                onClick: (G) => M(J.id)
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(k.value ? "ri-loader-4-line spin" : "ri-check-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(A.$t("保存")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, ei),
                              e.createElementVNode(
                                "button",
                                {
                                  type: "button",
                                  class: "ss-link",
                                  onClick: X[9] || (X[9] = (G) => V.value = "")
                                },
                                e.toDisplayString(A.$t("取消")),
                                1
                                /* TEXT */
                              )
                            ])
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : (e.openBlock(), e.createElementBlock(
                          "p",
                          ti,
                          e.toDisplayString(J.text),
                          1
                          /* TEXT */
                        )),
                        d.value === J.id && a(J.id) ? (e.openBlock(), e.createElementBlock("div", li, [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": X[10] || (X[10] = (G) => $.value = G),
                            type: "text",
                            placeholder: A.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                            "data-test": `mm-seg-return-note-${J.id}`
                          }, null, 8, ni), [
                            [e.vModelText, $.value]
                          ]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm danger",
                            disabled: k.value,
                            "data-test": `mm-seg-return-ok-${J.id}`,
                            onClick: (G) => ke(J.id)
                          }, e.toDisplayString(A.$t("确认退回")), 9, ai),
                          e.createElementVNode(
                            "button",
                            {
                              type: "button",
                              class: "ss-link",
                              onClick: X[11] || (X[11] = (G) => d.value = "")
                            },
                            e.toDisplayString(A.$t("取消")),
                            1
                            /* TEXT */
                          )
                        ])) : e.createCommentVNode("v-if", !0)
                      ]),
                      V.value !== J.id && d.value !== J.id && _.value !== J.id && re(J.id) ? (e.openBlock(), e.createElementBlock("div", oi, [
                        ne(J.id) ? (e.openBlock(), e.createElementBlock("button", {
                          key: 0,
                          type: "button",
                          class: "mm-op",
                          "data-test": `mm-seg-keep-${J.id}`,
                          onClick: (G) => le(J.id)
                        }, [
                          X[16] || (X[16] = e.createElementVNode(
                            "i",
                            { class: "ri-user-follow-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(A.$t("确认就是本人")),
                            1
                            /* TEXT */
                          )
                        ], 8, si)) : e.createCommentVNode("v-if", !0),
                        Q.value ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "mm-op",
                          "data-test": `mm-seg-move-${J.id}`,
                          onClick: (G) => Xe(J.id)
                        }, [
                          X[17] || (X[17] = e.createElementVNode(
                            "i",
                            { class: "ri-user-shared-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(A.$t("改发言人")),
                            1
                            /* TEXT */
                          )
                        ], 8, ri)) : e.createCommentVNode("v-if", !0),
                        P(J.id) ? (e.openBlock(), e.createElementBlock("button", {
                          key: 2,
                          type: "button",
                          class: "mm-op",
                          "data-test": `mm-seg-modify-${J.id}`,
                          onClick: (G) => et(J.id)
                        }, [
                          X[18] || (X[18] = e.createElementVNode(
                            "i",
                            { class: "ri-pencil-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(A.$t("修改")),
                            1
                            /* TEXT */
                          )
                        ], 8, ii)) : e.createCommentVNode("v-if", !0),
                        oe(J.id) ? (e.openBlock(), e.createElementBlock("button", {
                          key: 3,
                          type: "button",
                          class: "mm-op",
                          "data-test": `mm-seg-dispute-${J.id}`,
                          onClick: (G) => H(J.id)
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(Y(J.id) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createTextVNode(
                            e.toDisplayString(Y(J.id) ? A.$t("撤回「不是我」") : A.$t("这段不是我")),
                            1
                            /* TEXT */
                          )
                        ], 8, ci)) : e.createCommentVNode("v-if", !0),
                        a(J.id) ? (e.openBlock(), e.createElementBlock("button", {
                          key: 4,
                          type: "button",
                          class: "mm-op danger",
                          "data-test": `mm-seg-return-${J.id}`,
                          onClick: (G) => tt(J.id)
                        }, e.toDisplayString(A.$t("退回给发言人")), 9, di)) : e.createCommentVNode("v-if", !0)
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
        Ys,
        e.toDisplayString(A.$t("还没有纪要内容：上传会议文件、处理完成后在这里按议题整理")),
        1
        /* TEXT */
      )),
      b.value ? (e.openBlock(), e.createElementBlock("p", mi, [
        X[19] || (X[19] = e.createElementVNode(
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
}), pi = /* @__PURE__ */ de(ui, [["__scopeId", "data-v-19373feb"]]), pt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/markdown.ts"];
if (!pt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/markdown.ts");
pt.default;
const vi = {
  class: "mm-plan",
  "data-test": "mm-plan"
}, ki = {
  key: 0,
  class: "mm-plan__empty"
}, yi = { class: "mm-plan__head" }, gi = { class: "ss-muted" }, fi = {
  key: 0,
  class: "ss-chip ok"
}, Ni = {
  key: 0,
  class: "mm-plan__owner",
  "data-test": "mm-plan-owner"
}, Vi = ["disabled"], Ei = {
  key: 1,
  class: "ss-note"
}, $i = {
  key: 2,
  class: "ss-note"
}, bi = { class: "mm-plan__summary" }, hi = { class: "mm-plan__sumhead" }, _i = ["innerHTML"], Bi = {
  key: 2,
  class: "ss-muted"
}, Si = { class: "mm-plan__sumhead" }, Di = { class: "ss-muted" }, wi = { class: "ss-table-wrap" }, Ci = {
  key: 0,
  class: "c-del"
}, Ti = { key: 0 }, Ii = ["data-test"], Mi = { class: "num" }, Ai = ["onUpdate:modelValue"], ji = { value: "" }, zi = ["value"], Li = { key: 1 }, Fi = { class: "wrap" }, Pi = ["onUpdate:modelValue", "placeholder"], Ui = { key: 1 }, Oi = {
  key: 2,
  class: "mm-plan__from"
}, Ri = { class: "wrap" }, qi = ["onUpdate:modelValue", "placeholder"], Ki = { key: 1 }, Hi = ["onUpdate:modelValue", "data-test"], Wi = { key: 1 }, Gi = {
  key: 2,
  class: "mm-plan__warn"
}, Yi = { class: "mm-plan__to" }, Ji = {
  key: 0,
  class: "mm-plan__warn"
}, Qi = { key: 0 }, Zi = ["title"], Xi = { key: 2 }, xi = { key: 0 }, ec = ["title", "onClick"], tc = { key: 0 }, lc = ["colspan"], nc = {
  key: 3,
  class: "mm-plan__problems"
}, ac = {
  key: 4,
  class: "ss-actions"
}, oc = ["disabled"], sc = ["disabled"], rc = ["disabled"], ic = {
  key: 2,
  class: "ss-note danger"
}, cc = /* @__PURE__ */ e.defineComponent({
  __name: "PlanPanel",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(n, { emit: v }) {
    const l = n, p = v, E = ge.useNotificationStore(), r = e.ref({ depts: [], people: [] }), s = e.ref([]), o = e.ref(""), c = e.ref(!1), N = e.ref(!1), V = e.ref(!1), g = e.ref([]), d = e.ref(""), $ = e.ref(""), _ = st(Date.now()), k = e.computed(() => l.detail.meeting), i = e.computed(() => k.value.plan), b = e.computed(() => k.value.status === "plan_confirm" && l.detail.my.isPlanOwner), T = e.computed(() => l.detail.my.isHost && (k.value.status === "pending_owner" || k.value.status === "plan_confirm"));
    function U(D) {
      return l.detail.names[D]?.name || r.value.people.find((R) => R.id === D)?.name || D;
    }
    function C(D) {
      return r.value.depts.find((R) => R.id === D)?.name || D || "-";
    }
    function L(D) {
      const R = r.value.depts.find((oe) => oe.id === D)?.leaderIds?.[0], te = R ? r.value.people.find((oe) => oe.id === R) : void 0;
      return te && !te.left ? te.name : "";
    }
    function I(D) {
      return D ? r.value.people.filter((R) => R.deptId === D && !R.left).map((R) => R.id) : [];
    }
    function W(D) {
      return D.assigneeId ? U(D.assigneeId) : L(D.deptId);
    }
    function w(D, R) {
      R ? D.assigneeId = R : delete D.assigneeId, c.value = !0;
    }
    function F(D) {
      return D ? k.value.decisions.findIndex((R) => R.id === D) + 1 : 0;
    }
    function B() {
      s.value = (i.value?.items || []).map((D) => ({ ...D })), o.value = i.value?.summary || "", c.value = !1, N.value = !1, V.value = !1;
    }
    e.watch(i, () => {
      c.value || B();
    }, { immediate: !0, deep: !0 });
    const j = e.computed(() => {
      const D = i.value;
      return D ? D.ownerIds?.length ? D.ownerIds : D.ownerId ? [D.ownerId] : [] : [];
    }), z = e.computed(() => j.value.map((D) => U(D)).filter(Boolean).join(t.t("、"))), Q = e.computed(() => g.value.length === j.value.length && g.value.every((D) => j.value.includes(D)));
    e.watch(() => j.value.join(","), () => {
      g.value = [...j.value];
    }, { immediate: !0 });
    const O = e.computed(() => {
      const D = [];
      return s.value.length || D.push(t.t("至少保留一项任务")), s.value.forEach((R, te) => {
        const oe = te + 1;
        R.deptId || D.push(t.t("第 {n} 项没有选责任部门", { n: oe })), R.title.trim() || D.push(t.t("第 {n} 项没有填执行事项", { n: oe })), /^\d{4}-\d{2}-\d{2}$/.test(R.due || "") || D.push(t.t("第 {n} 项没有设完成时间", { n: oe })), R.deptId && !R.assigneeId && r.value.depts.length && !L(R.deptId) && D.push(t.t("第 {n} 项的部门没有负责人，请在「下发给」里选人", { n: oe }));
      }), D;
    });
    function S() {
      s.value.push({ id: `new-${Date.now().toString(36)}-${s.value.length}`, deptId: "", title: "", standard: "", due: "" }), c.value = !0;
    }
    function y(D) {
      s.value.splice(D, 1), c.value = !0;
    }
    async function u() {
      if (!(!g.value.length || d.value)) {
        d.value = "owner", $.value = "";
        try {
          const D = [...g.value];
          await Z("meeting.plan.owner", { id: k.value.id, ownerIds: D }), E.success(t.t("已指定 {name} 为任务负责人，已通知确认方案", { name: D.map((R) => U(R)).join(t.t("、")) })), p("changed");
        } catch (D) {
          $.value = ee.errorMessage(D);
        } finally {
          d.value = "";
        }
      }
    }
    async function h(D = !1) {
      if (V.value = !0, O.value.length)
        return $.value = t.t("还有没填完的任务，先补齐再保存"), !1;
      d.value = "save", $.value = "";
      try {
        return await Z("meeting.plan.save", { id: k.value.id, items: s.value.map((R) => ({ ...R, title: R.title.trim(), standard: R.standard.trim() })), summary: o.value }), c.value = !1, N.value = !1, D || E.success(t.t("方案已保存")), p("changed"), !0;
      } catch (R) {
        return $.value = ee.errorMessage(R), !1;
      } finally {
        d.value = "";
      }
    }
    async function K() {
      if (V.value = !0, O.value.length) {
        $.value = t.t("还有没填完的任务，先补齐再确认");
        return;
      }
      if (window.confirm(t.t("确认后将生成 {n} 项任务，按「下发给」一栏下发，方案不能再改。确定？", { n: s.value.length })) && !(c.value && !await h(!0))) {
        d.value = "confirm", $.value = "";
        try {
          await Z("meeting.plan.confirm", { id: k.value.id }), E.success(t.t("方案已确认，任务已下发")), p("changed");
        } catch (D) {
          $.value = ee.errorMessage(D);
        } finally {
          d.value = "";
        }
      }
    }
    return e.onMounted(async () => {
      try {
        r.value = await Le();
      } catch (D) {
        $.value = ee.errorMessage(D);
      }
    }), (D, R) => (e.openBlock(), e.createElementBlock("section", vi, [
      i.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("header", yi, [
            e.createElementVNode(
              "h4",
              null,
              e.toDisplayString(D.$t("AI 执行方案")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              gi,
              e.toDisplayString(D.$t("生成于 {t}", { t: e.unref(we)(i.value.generatedAt) })),
              1
              /* TEXT */
            ),
            R[9] || (R[9] = e.createElementVNode(
              "span",
              { class: "mm-grow" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["ss-chip", j.value.length ? "brand" : "warn"]),
                "data-test": "mm-plan-owner-chip"
              },
              e.toDisplayString(j.value.length ? D.$t("任务负责人：{name}", { name: z.value }) : D.$t("还没有指定任务负责人")),
              3
              /* TEXT, CLASS */
            ),
            i.value.confirmedAt ? (e.openBlock(), e.createElementBlock(
              "span",
              fi,
              e.toDisplayString(D.$t("{t} 已确认", { t: e.unref(we)(i.value.confirmedAt) })),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createCommentVNode(" 主持人指定任务负责人 "),
          T.value ? (e.openBlock(), e.createElementBlock("div", Ni, [
            R[10] || (R[10] = e.createElementVNode(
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
              e.toDisplayString(k.value.status === "pending_owner" ? D.$t("指定任务负责人（可多选）：其中任何一位都能确认方案，确认后按部门下发给各部门负责人") : D.$t("更换任务负责人（可多选）")),
              1
              /* TEXT */
            ),
            e.createVNode(Ze, {
              values: g.value,
              "onUpdate:values": R[0] || (R[0] = (te) => g.value = te),
              multiple: "",
              max: 10,
              class: "mm-plan__owner-pick",
              people: r.value,
              "aria-label": D.$t("任务负责人"),
              "data-test": "mm-plan-owner-select"
            }, null, 8, ["values", "people", "aria-label"]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !g.value.length || Q.value || !!d.value,
              "data-test": "mm-plan-owner-save",
              onClick: u
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(d.value === "owner" ? "ri-loader-4-line spin" : "ri-check-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(D.$t("指定")),
                1
                /* TEXT */
              )
            ], 8, Vi)
          ])) : k.value.status === "pending_owner" ? (e.openBlock(), e.createElementBlock("p", Ei, [
            R[11] || (R[11] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(D.$t("等待主持人 {name} 指定任务负责人", { name: U(k.value.hostId) })),
              1
              /* TEXT */
            )
          ])) : k.value.status === "plan_confirm" && !n.detail.my.isPlanOwner ? (e.openBlock(), e.createElementBlock("p", $i, [
            R[12] || (R[12] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(D.$t("等待任务负责人 {name} 确认方案", { name: z.value })),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 方案概述 "),
          e.createElementVNode("div", bi, [
            e.createElementVNode("div", hi, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(D.$t("方案概述")),
                1
                /* TEXT */
              ),
              b.value && !N.value ? (e.openBlock(), e.createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: "ss-link",
                  onClick: R[1] || (R[1] = (te) => N.value = !0)
                },
                e.toDisplayString(D.$t("编辑")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            N.value ? e.withDirectives((e.openBlock(), e.createElementBlock(
              "textarea",
              {
                key: 0,
                "onUpdate:modelValue": R[2] || (R[2] = (te) => o.value = te),
                rows: "6",
                class: "mm-plan__textarea",
                onInput: R[3] || (R[3] = (te) => c.value = !0)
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
                  innerHTML: e.unref(pt.renderMarkdown)(o.value)
                }, null, 8, _i)
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              "p",
              Bi,
              e.toDisplayString(D.$t("（没有概述）")),
              1
              /* TEXT */
            ))
          ]),
          e.createCommentVNode(" 任务清单 "),
          e.createElementVNode("div", Si, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(D.$t("任务清单 · {n} 项", { n: s.value.length })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Di,
              e.toDisplayString(D.$t("每项一个责任部门；「下发给」默认是该部门在通讯录里的第一位负责人，可以改成任何人")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", wi, [
            e.createElementVNode(
              "table",
              {
                class: e.normalizeClass(["ss-table mm-plan__table", { edit: b.value }])
              },
              [
                e.createElementVNode("colgroup", null, [
                  R[13] || (R[13] = e.createElementVNode(
                    "col",
                    { class: "c-no" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  R[14] || (R[14] = e.createElementVNode(
                    "col",
                    { class: "c-dept" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  R[15] || (R[15] = e.createElementVNode(
                    "col",
                    null,
                    null,
                    -1
                    /* CACHED */
                  )),
                  R[16] || (R[16] = e.createElementVNode(
                    "col",
                    null,
                    null,
                    -1
                    /* CACHED */
                  )),
                  R[17] || (R[17] = e.createElementVNode(
                    "col",
                    { class: "c-due" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  R[18] || (R[18] = e.createElementVNode(
                    "col",
                    { class: "c-to" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  b.value ? (e.openBlock(), e.createElementBlock("col", Ci)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("thead", null, [
                  e.createElementVNode("tr", null, [
                    R[19] || (R[19] = e.createElementVNode(
                      "th",
                      null,
                      "#",
                      -1
                      /* CACHED */
                    )),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(D.$t("责任部门")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(D.$t("执行事项")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(D.$t("交付标准")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(D.$t("完成时间")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(D.$t("下发给")),
                      1
                      /* TEXT */
                    ),
                    b.value ? (e.openBlock(), e.createElementBlock("th", Ti)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("tbody", null, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(s.value, (te, oe) => (e.openBlock(), e.createElementBlock("tr", {
                      key: te.id,
                      "data-test": `mm-plan-item-${oe}`
                    }, [
                      e.createElementVNode(
                        "td",
                        Mi,
                        e.toDisplayString(oe + 1),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", null, [
                        b.value ? e.withDirectives((e.openBlock(), e.createElementBlock("select", {
                          key: 0,
                          "onUpdate:modelValue": (Y) => te.deptId = Y,
                          onChange: R[4] || (R[4] = (Y) => c.value = !0)
                        }, [
                          e.createElementVNode(
                            "option",
                            ji,
                            e.toDisplayString(D.$t("选择部门")),
                            1
                            /* TEXT */
                          ),
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(r.value.depts, (Y) => (e.openBlock(), e.createElementBlock("option", {
                              key: Y.id,
                              value: Y.id
                            }, e.toDisplayString(Y.name), 9, zi))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ], 40, Ai)), [
                          [e.vModelSelect, te.deptId]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          Li,
                          e.toDisplayString(C(te.deptId)),
                          1
                          /* TEXT */
                        ))
                      ]),
                      e.createElementVNode("td", Fi, [
                        b.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (Y) => te.title = Y,
                          type: "text",
                          class: "wide",
                          placeholder: D.$t("执行事项"),
                          onInput: R[5] || (R[5] = (Y) => c.value = !0)
                        }, null, 40, Pi)), [
                          [e.vModelText, te.title]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          Ui,
                          e.toDisplayString(te.title),
                          1
                          /* TEXT */
                        )),
                        F(te.decisionId) ? (e.openBlock(), e.createElementBlock(
                          "small",
                          Oi,
                          e.toDisplayString(D.$t("来自决议 {n}", { n: F(te.decisionId) })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("td", Ri, [
                        b.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (Y) => te.standard = Y,
                          type: "text",
                          class: "wide",
                          placeholder: D.$t("交付标准"),
                          onInput: R[6] || (R[6] = (Y) => c.value = !0)
                        }, null, 40, qi)), [
                          [e.vModelText, te.standard]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          Ki,
                          e.toDisplayString(te.standard || "-"),
                          1
                          /* TEXT */
                        ))
                      ]),
                      e.createElementVNode("td", null, [
                        b.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (Y) => te.due = Y,
                          type: "date",
                          "data-test": `mm-plan-due-${oe}`,
                          onChange: R[7] || (R[7] = (Y) => c.value = !0)
                        }, null, 40, Hi)), [
                          [e.vModelText, te.due]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          Wi,
                          e.toDisplayString(te.due || "-"),
                          1
                          /* TEXT */
                        )),
                        te.due && te.due < e.unref(_) ? (e.openBlock(), e.createElementBlock(
                          "small",
                          Gi,
                          e.toDisplayString(D.$t("早于今天")),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("td", Yi, [
                        b.value ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createCommentVNode(" 不选 = 部门第一负责人（显示在占位里）；部门没设负责人或要交给别人时直接选人 "),
                            e.createVNode(Ze, {
                              "model-value": te.assigneeId || "",
                              people: r.value,
                              pinned: I(te.deptId),
                              "pinned-label": D.$t("本部门"),
                              placeholder: L(te.deptId) ? D.$t("默认：{name}", { name: L(te.deptId) }) : D.$t("选择下发给谁"),
                              "aria-label": D.$t("下发给"),
                              clearable: "",
                              "data-test": `mm-plan-to-${oe}`,
                              "onUpdate:modelValue": (Y) => w(te, Y)
                            }, null, 8, ["model-value", "people", "pinned", "pinned-label", "placeholder", "aria-label", "data-test", "onUpdate:modelValue"]),
                            te.deptId && !te.assigneeId && !L(te.deptId) && r.value.depts.length ? (e.openBlock(), e.createElementBlock(
                              "small",
                              Ji,
                              e.toDisplayString(D.$t("部门没有负责人，请选人")),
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
                            W(te) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              Qi,
                              e.toDisplayString(W(te)),
                              1
                              /* TEXT */
                            )) : te.deptId ? (e.openBlock(), e.createElementBlock("span", {
                              key: 1,
                              class: "mm-plan__warn",
                              title: D.$t("企微通讯录里这个部门没有设置负责人，确认后无法下发")
                            }, e.toDisplayString(D.$t("部门没有负责人")), 9, Zi)) : (e.openBlock(), e.createElementBlock("span", Xi, "-"))
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ]),
                      b.value ? (e.openBlock(), e.createElementBlock("td", xi, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link mm-plan__del",
                          title: D.$t("删除这项任务"),
                          onClick: (Y) => y(oe)
                        }, [...R[20] || (R[20] = [
                          e.createElementVNode(
                            "i",
                            { class: "ri-delete-bin-line" },
                            null,
                            -1
                            /* CACHED */
                          )
                        ])], 8, ec)
                      ])) : e.createCommentVNode("v-if", !0)
                    ], 8, Ii))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  s.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", tc, [
                    e.createElementVNode("td", {
                      colspan: b.value ? 7 : 6,
                      class: "mm-plan__none"
                    }, e.toDisplayString(D.$t("AI 没有从决议里拆出任务")), 9, lc)
                  ]))
                ])
              ],
              2
              /* CLASS */
            )
          ]),
          b.value && O.value.length && V.value ? (e.openBlock(), e.createElementBlock("ul", nc, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(O.value, (te) => (e.openBlock(), e.createElementBlock(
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
          b.value ? (e.openBlock(), e.createElementBlock("div", ac, [
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm",
              "data-test": "mm-plan-add",
              onClick: S
            }, [
              R[21] || (R[21] = e.createElementVNode(
                "i",
                { class: "ri-add-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(D.$t("添加任务")),
                1
                /* TEXT */
              )
            ]),
            R[22] || (R[22] = e.createElementVNode(
              "span",
              { class: "grow" },
              null,
              -1
              /* CACHED */
            )),
            c.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn sm",
              disabled: !!d.value,
              "data-test": "mm-plan-save",
              onClick: R[8] || (R[8] = (te) => h())
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(d.value === "save" ? "ri-loader-4-line spin" : "ri-save-3-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(D.$t("保存修改")),
                1
                /* TEXT */
              )
            ], 8, oc)) : e.createCommentVNode("v-if", !0),
            c.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-link",
              disabled: !!d.value,
              onClick: B
            }, e.toDisplayString(D.$t("放弃修改")), 9, sc)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: !!d.value,
              "data-test": "mm-plan-confirm",
              onClick: K
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(d.value === "confirm" ? "ri-loader-4-line spin" : "ri-send-plane-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(D.$t("确认方案并下发")),
                1
                /* TEXT */
              )
            ], 8, rc)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        ki,
        e.toDisplayString(D.$t("纪要定稿后，主持人选择「生成任务」，AI 会在这里按决议事项生成执行方案和任务清单。")),
        1
        /* TEXT */
      )),
      $.value ? (e.openBlock(), e.createElementBlock("p", ic, [
        R[23] || (R[23] = e.createElementVNode(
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
}), dc = /* @__PURE__ */ de(cc, [["__scopeId", "data-v-63ed3326"]]), mc = {
  class: "mm-dt",
  "data-test": "mm-meeting-detail"
}, uc = {
  key: 0,
  class: "ss-note danger"
}, pc = {
  key: 1,
  class: "ss-note"
}, vc = {
  class: "mm-dt__sticky",
  "data-test": "mm-meeting-steps"
}, kc = { class: "mm-dt__titlerow" }, yc = { class: "mm-steps" }, gc = ["data-test"], fc = {
  key: 0,
  class: "mm-dt__procline"
}, Nc = { class: "mm-dt__procbar" }, Vc = { class: "mm-dt__info" }, Ec = { key: 0 }, $c = {
  key: 0,
  class: "ss-note warn"
}, bc = { class: "mm-banner__icon" }, hc = { class: "mm-banner__text" }, _c = { key: 0 }, Bc = {
  key: 0,
  class: "mm-banner__ops"
}, Sc = ["disabled", "data-test", "onClick"], Dc = {
  key: 0,
  class: "ri-loader-4-line spin"
}, wc = {
  key: 2,
  class: "ss-note warn",
  "data-test": "mm-reprocess-restored"
}, Cc = {
  key: 3,
  class: "ss-note warn",
  "data-test": "mm-dispute-note"
}, Tc = {
  key: 4,
  class: "ss-note warn",
  "data-test": "mm-proxy-note"
}, Ic = {
  key: 5,
  class: "ss-note danger"
}, Mc = {
  class: "mm-dt__tabs",
  role: "tablist"
}, Ac = ["aria-selected", "data-test", "onClick"], jc = {
  key: 0,
  class: "mm-dt__extra"
}, zc = { class: "mm-dt__grid" }, Lc = { class: "mm-dt__main" }, Fc = {
  key: 0,
  class: "mm-dt__empty"
}, Pc = {
  key: 1,
  class: "ss-table-wrap"
}, Uc = {
  class: "ss-table",
  "data-test": "mm-confirm-table"
}, Oc = { class: "num" }, Rc = ["data-test"], qc = { class: "mm-person" }, Kc = {
  key: 0,
  class: "ss-chip warn mm-dt__left"
}, Hc = { class: "num" }, Wc = ["title"], Gc = {
  key: 1,
  class: "ss-chip ok"
}, Yc = ["title"], Jc = {
  key: 3,
  class: "ss-chip warn"
}, Qc = {
  key: 4,
  class: "mm-dt__note"
}, Zc = {
  key: 5,
  class: "mm-dt__note"
}, Xc = {
  key: 6,
  class: "mm-dt__proxy"
}, xc = ["disabled", "data-test", "onClick"], ed = ["disabled", "data-test", "onClick"], td = { class: "ss-muted" }, ld = {
  key: 0,
  class: "mm-dt__sub"
}, nd = ["disabled"], ad = {
  key: 1,
  class: "mm-dt__empty"
}, od = {
  key: 2,
  class: "mm-raw",
  "data-test": "mm-transcript"
}, sd = { class: "mm-dt__sub" }, rd = ["disabled"], id = ["disabled"], cd = ["disabled", "title"], dd = {
  key: 0,
  class: "mm-dt__empty"
}, md = {
  key: 1,
  class: "ss-table-wrap"
}, ud = { class: "ss-table" }, pd = { class: "num" }, vd = { class: "num" }, kd = ["disabled", "data-test", "onClick"], yd = {
  key: 1,
  class: "ss-muted"
}, gd = { class: "mm-dt__sub" }, fd = {
  key: 0,
  class: "ss-muted"
}, Nd = ["disabled"], Vd = {
  key: 2,
  class: "ss-note danger"
}, Ed = {
  key: 3,
  class: "mm-dt__empty"
}, $d = {
  key: 4,
  class: "mm-log"
}, bd = {
  key: 0,
  class: "mm-dt__empty"
}, hd = {
  key: 1,
  class: "mm-tasks",
  "data-test": "mm-meeting-tasks"
}, _d = ["onClick"], Bd = { class: "mm-tasks__main" }, Sd = { class: "mm-tasks__bar" }, Dd = { class: "mm-tasks__pct" }, wd = {
  key: 0,
  class: "ss-chip bad"
}, Cd = { class: "mm-dt__side" }, Td = { class: "mm-side" }, Id = { key: 0 }, Md = { class: "mm-avatars" }, Ad = ["title"], jd = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingDetail",
  props: {
    meetingId: {},
    focus: {}
  },
  emits: ["changed", "role"],
  setup(n, { expose: v, emit: l }) {
    const p = n, E = l, r = ge.useNotificationStore(), s = De.useDialog(), o = e.ref(null), c = e.ref(""), N = e.ref(""), V = e.ref("minutes"), g = e.ref(""), d = e.ref(0), $ = e.ref(null), _ = e.ref(Date.now()), k = e.ref(0), i = e.computed(() => o.value?.meeting), b = e.computed(() => ce.value?.me?.person?.id), T = e.computed(() => ce.value?.settings?.confirmTimeoutHours ?? 24), U = e.computed(() => rl(i.value.status)), C = e.computed(() => Bt[i.value.status] || "muted"), L = e.computed(() => {
      const a = i.value.status;
      return a === "pending_confirm" && o.value?.confirm.total ? t.t("待确认 {a}/{b}", { a: o.value.confirm.done, b: o.value.confirm.total }) : dt[a];
    }), I = e.computed(() => $.value?.stage || i.value.process?.stage || "extract"), W = e.computed(() => Math.max(0, Math.min(100, Math.round($.value?.progress ?? i.value.process?.progress ?? 0)))), w = e.computed(() => [...i.value.segments].sort((a, m) => a.start - m.start)), F = e.computed(() => i.value.confirmations.find((a) => a.personId === b.value)), B = e.computed(() => i.value.files.some((a) => (a.kind === "audio" || a.kind === "video") && !!a.path)), j = e.computed(() => !!o.value?.my.isHost && o.value.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review", "failed"].includes(i.value.status) && B.value), z = (a) => a && o.value?.names[a]?.name || "", Q = e.computed(() => {
      const a = [...new Set(i.value.files.map((m) => m.kind))].map((m) => At[m]).join(" / ");
      return a ? `${gt[i.value.source]} ${a}` : gt[i.value.source];
    }), O = e.computed(() => {
      const a = o.value?.confirm;
      return a?.total ? a.done >= a.total ? t.t("均已确认") : t.t("已确认 {a}/{b}", { a: a.done, b: a.total }) : "";
    });
    function S(a) {
      return !!o.value?.my.isHost && o.value.projectStatus === "active" && i.value.status === "pending_confirm" && a.status === "pending" && !!o.value.names[a.personId]?.left;
    }
    const y = e.computed(() => {
      const a = o.value;
      if (!a?.my.isHost || a.projectStatus !== "active" || a.meeting.status !== "pending_confirm") return "";
      const m = a.meeting.confirmations.filter((f) => f.status === "pending" && a.names[f.personId]?.left).map((f) => z(f.personId));
      return m.length ? t.t("{names} 已离职，确认不了本人发言：请在「发言确认」里代为确认或跳过", { names: m.join(t.t("、")) }) : "";
    }), u = e.computed(() => {
      const a = o.value, m = a?.disputes || 0;
      return !m || !a ? "" : a.my.isHost ? t.t("有 {n} 段被发言人标为「不是我」（纪要里标黄的段）：改发言人，或核实后点「确认就是本人」；处理完才能终审", { n: m }) : t.t("有 {n} 段被发言人标为「不是我」，等主持人处理", { n: m });
    }), h = e.computed(() => {
      const a = o.value?.meeting.process;
      return !a?.restoredAt || o.value?.meeting.status === "processing" ? "" : t.t("上次重新转写没有完成（{why}），已保留原来的结果", { why: a.error || t.t("未知原因") });
    });
    function K(a) {
      return i.value.segments.filter((m) => He(i.value, m.speakerLabel) === a).length;
    }
    function D(a) {
      return a.objection ? "warn" : a.status === "done" ? "ok" : a.status === "cancelled" ? "muted" : a.status === "to_accept" ? "brand" : "muted";
    }
    const R = e.computed(() => {
      if (!o.value) return [];
      const a = o.value.confirm, m = [
        { key: "minutes", title: t.t("纪要内容") },
        { key: "confirm", title: t.t("发言确认"), extra: a?.total ? `${a.done}/${a.total}` : "" },
        { key: "transcript", title: t.t("转写原文") },
        { key: "files", title: t.t("文件与处理记录") }
      ];
      return (i.value.plan || ["pending_owner", "plan_confirm", "dispatched"].includes(i.value.status)) && m.push({ key: "plan", title: t.t("执行方案") }), (i.value.status === "dispatched" || o.value?.tasks.length) && m.push({ key: "tasks", title: t.t("关联任务"), extra: o.value?.tasks.length ? String(o.value.tasks.length) : "" }), m;
    });
    e.watch(R, (a) => {
      a.length && !a.some((m) => m.key === V.value) && (V.value = "minutes");
    });
    const te = e.computed(() => {
      const a = o.value;
      if (!a) return null;
      const m = a.meeting, f = a.my, ae = z(m.hostId), se = a.projectStatus !== "active", ve = (ie, fe, $e = "primary") => se ? [] : [{ key: ie, label: fe, kind: $e }], Ne = (ie, fe) => ({ tone: "muted", icon: "ri-time-line", title: ie, desc: fe, actions: [] });
      switch (m.status) {
        case "pending_upload":
          return f.isHost ? { tone: "warn", icon: "ri-upload-cloud-2-line", title: t.t("上传会议文件，开始转写和整理"), desc: t.t("录音、录屏、文字记录都支持；优先上传录音或录屏，能按声纹自动认出发言人"), actions: ve("pick", t.t("选择文件")) } : Ne(t.t("等待主持人 {name} 上传会议文件", { name: ae }));
        case "processing": {
          const ie = a.queue?.ahead || 0, fe = f.isHost && a.can?.cancel ? ve("cancel", t.t("取消处理"), "plain") : [];
          return m.process?.queued || ie > 0 ? { tone: "muted", icon: "ri-time-line", title: t.t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, ie) }), desc: t.t("同一时间只处理一场会议，轮到了自动开始"), actions: fe } : { tone: "brand", icon: "ri-loader-4-line spin", title: t.t("正在处理：{stage}", { stage: Ke[I.value] }), desc: t.t("完成后自动通知每位发言人确认本人发言"), actions: fe };
        }
        case "failed":
          return f.isHost ? { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败"), desc: m.process?.error || "", actions: ve("retry", t.t("重试")) } : { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败，等待主持人 {name} 重试", { name: ae }), desc: m.process?.error || "", actions: [] };
        case "pending_assign": {
          const ie = m.speakers.filter((fe) => !fe.personId && !fe.kind).length;
          return f.isHost ? { tone: "warn", icon: "ri-user-search-line", title: t.t("有 {n} 位发言人没认出来，请先指认", { n: ie }), desc: t.t("试听片段后从参会人里选人；客户、嘉宾标「外部人员」，杂音标「无效」；全部指认完自动进入发言确认"), actions: V.value === "minutes" ? [] : ve("goMinutes", t.t("去指认")) } : Ne(t.t("等待主持人 {name} 指认发言人", { name: ae }));
        }
        case "pending_confirm": {
          const ie = a.confirm;
          if (F.value?.status === "pending") {
            const fe = m.segments.filter((je) => f.myLabels.includes(je.speakerLabel) || He(m, je.speakerLabel) === b.value).length, $e = F.value.returnedAt ? t.t("主持人退回了你的发言：{note}。改完后重新确认。", { note: F.value.returnNote || t.t("（没有写原因）") }) : "";
            return { tone: $e ? "warn" : "brand", icon: "ri-chat-check-line", title: t.t("请核对你的 {n} 段发言", { n: fe }), desc: $e || t.t("有误的直接在纪要里修改；没问题就点「确认我的发言」"), actions: ve("confirm", t.t("确认我的发言")) };
          }
          return F.value?.status === "confirmed" ? { tone: "ok", icon: "ri-check-double-line", title: t.t("你已确认本人发言"), desc: t.t("其他发言人确认中（{a}/{b}），全部确认后进入主持人终审", { a: ie.done, b: ie.total }), actions: [] } : { tone: "brand", icon: "ri-chat-check-line", title: t.t("发言人确认中 {a}/{b}", { a: ie.done, b: ie.total }), desc: f.isHost ? t.t("全部确认后自动进入你的终审；超时未确认的系统自动催办") : t.t("全部确认后进入主持人终审"), actions: V.value === "confirm" ? [] : [{ key: "goConfirm", label: t.t("查看确认进度"), kind: "soft" }] };
        }
        case "pending_review":
          return f.isHost ? { tone: "brand", icon: "ri-check-line", title: t.t("{n} 位发言人已全部确认，等你终审", { n: a.confirm.total }), desc: t.t("可直接修改任意段落，或把某段退回给指定发言人（只有被退回的人需要重新确认）"), actions: ve("approve", t.t("审核通过")) } : Ne(t.t("发言人已全部确认，等待主持人 {name} 终审", { name: ae }));
        case "finalized":
          return f.isHost ? {
            tone: "ok",
            icon: "ri-file-shield-2-line",
            title: t.t("纪要已定稿，下一步：是否生成任务？"),
            desc: m.decisions.length ? t.t("AI 识别出 {n} 项决议事项；选「生成任务」由 AI 拆成执行方案，再由你指定任务负责人", { n: m.decisions.length }) : t.t("没有识别到决议事项，一般选「无需生成任务」结束会议"),
            actions: se ? [] : [{ key: "generate", label: t.t("生成任务"), kind: "primary" }, { key: "none", label: t.t("无需生成任务"), kind: "plain" }]
          } : Ne(t.t("纪要已定稿，等待主持人 {name} 选择是否生成任务", { name: ae }));
        case "ended":
          return { tone: "muted", icon: "ri-flag-line", title: t.t("会议已结束（无需生成任务）"), desc: m.finalizedAt ? t.t("纪要于 {t} 定稿", { t: we(m.finalizedAt) }) : "", actions: [] };
        case "pending_owner":
          return f.isHost ? { tone: "brand", icon: "ri-user-star-line", title: t.t("执行方案已生成，请指定任务负责人"), desc: t.t("任务负责人负责确认方案；确认后自动下发给各部门负责人"), actions: V.value === "plan" ? [] : ve("goPlan", t.t("去指定")) } : Ne(t.t("执行方案已生成，等待主持人 {name} 指定任务负责人", { name: ae }));
        case "plan_confirm":
          return f.isPlanOwner ? { tone: "brand", icon: "ri-file-list-3-line", title: t.t("请确认执行方案"), desc: t.t("可以编辑任务、增删、设完成时间；确认后按部门下发给第一负责人"), actions: V.value === "plan" ? [] : ve("goPlan", t.t("去确认方案")) } : Ne(t.t("等待任务负责人 {name} 确认方案", { name: (m.plan?.ownerIds?.length ? m.plan.ownerIds : m.plan?.ownerId ? [m.plan.ownerId] : []).map((ie) => z(ie)).filter(Boolean).join(t.t("、")) }));
        case "dispatched":
          return { tone: "ok", icon: "ri-send-plane-line", title: t.t("已派发 {n} 项任务", { n: a.tasks.length || m.taskIds.length }), desc: t.t("各部门负责人接收后开始执行，进度在「任务」里跟进"), actions: V.value === "tasks" ? [] : [{ key: "goTasks", label: t.t("查看关联任务"), kind: "soft" }] };
        default:
          return null;
      }
    });
    async function oe() {
      const a = p.meetingId;
      try {
        const m = await Z("meeting.get", { id: a });
        if (a !== p.meetingId) return;
        o.value = m, c.value = "", m?.meeting?.status !== "processing" && ($.value = null);
      } catch (m) {
        c.value = ee.errorMessage(m);
      }
    }
    function Y() {
      oe(), E("changed");
    }
    let ne = null;
    function re() {
      ne && clearTimeout(ne), ne = setTimeout(() => {
        ne = null, oe();
      }, 300);
    }
    async function ue(a) {
      if (!(!o.value || N.value)) {
        N.value = "exportAudio", c.value = "";
        try {
          const m = await Z("meeting.exportAudio", { id: o.value.meeting.id, ...a ? { fileId: a } : {} });
          m && r.success(t.t("已导出：{name}", { name: m.name }));
        } catch (m) {
          c.value = ee.errorMessage(m), r.error(ee.errorMessage(m));
        } finally {
          N.value = "";
        }
      }
    }
    async function ye(a) {
      if (a === "goPlan") {
        V.value = "plan";
        return;
      }
      if (a === "goTasks") {
        V.value = "tasks";
        return;
      }
      if (a === "goMinutes") {
        V.value = "minutes";
        return;
      }
      if (a === "goConfirm") {
        V.value = "confirm";
        return;
      }
      if (!o.value || N.value) return;
      const m = o.value.meeting.id, f = o.value.my.confirmRev;
      if (!(a === "approve" && !window.confirm(o.value.meeting.minutesStale ? t.t("发言人改过后还没有重新整理纪要，决议和摘要里可能还写着原来的人。仍然审核通过？通过后纪要锁定、不能再改，并通知全部参会人。") : t.t("审核通过后纪要锁定，不能再改，并通知全部参会人。确定通过？"))) && !(a === "none" && !window.confirm(t.t("确定无需生成任务？会议将直接结束。"))) && !(a === "reprocess" && !window.confirm(t.t("用当前的转写模型把这场会议重新转写一遍？成功后发言人识别、确认状态和对纪要的修改都会换成新结果、重新走确认；重转失败或取消会保留现在的结果。"))) && !(a === "cancel" && !window.confirm(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。")))) {
        N.value = a, c.value = "";
        try {
          a === "pick" ? await Z("meeting.pickFiles", { id: m }) && r.success(t.t("文件已上传，开始处理")) : a === "retry" ? await Z("meeting.retry", { id: m }) : a === "reprocess" ? (await Z("meeting.reprocess", { id: m }), r.success(t.t("已开始重新转写"))) : a === "cancel" ? (await Z("meeting.process.cancel", { id: m }), r.success(t.t("已取消处理"))) : a === "confirm" ? (await Z("meeting.confirm", { id: m, ...typeof f == "number" ? { rev: f } : {} }), r.success(t.t("已确认你的发言"))) : a === "approve" ? (await Z("meeting.review.approve", { id: m }), r.success(t.t("纪要已定稿，已通知参会人"))) : a === "generate" ? (await Z("meeting.decide", { id: m, decision: "generate" }), r.success(t.t("执行方案已生成，下一步指定任务负责人")), V.value = "plan") : a === "none" && await Z("meeting.decide", { id: m, decision: "none" }), await oe(), E("changed");
        } catch (ae) {
          if (c.value = ee.errorMessage(ae), r.error(ee.errorMessage(ae)), a === "confirm") {
            const se = ee.errorMessage(ae);
            oe().then(() => {
              c.value = se;
            });
          }
        } finally {
          N.value = "";
        }
      }
    }
    async function q(a, m) {
      if (!o.value || N.value) return;
      const f = z(a), ae = await s.prompt({
        title: m === "skip" ? t.t("跳过确认") : t.t("代为确认"),
        message: m === "skip" ? t.t("跳过 {name} 的确认（已离职）？可以写一句原因（可不填）：", { name: f }) : t.t("代 {name}（已离职）确认发言？请先核对过他的发言。可以写一句说明（可不填）：", { name: f }),
        confirmLabel: m === "skip" ? t.t("跳过") : t.t("代为确认")
      });
      if (ae !== null) {
        N.value = "proxy", c.value = "";
        try {
          await Z("meeting.confirm.proxy", { id: o.value.meeting.id, personId: a, mode: m, note: ae.trim() }), r.success(m === "skip" ? t.t("已跳过 {name}", { name: f }) : t.t("已代 {name} 确认", { name: f })), await oe(), E("changed");
        } catch (se) {
          c.value = ee.errorMessage(se);
        } finally {
          N.value = "";
        }
      }
    }
    e.watch(() => p.focus?.seq, () => {
      const a = p.focus;
      if (!a) return;
      const m = ["minutes", "confirm", "transcript", "files", "plan", "tasks"];
      a.tab && m.includes(a.tab) && (V.value = a.tab), a.anchor && (m.includes(a.anchor) ? V.value = a.anchor : (V.value = "minutes", g.value = a.anchor, d.value = a.seq));
    }, { immediate: !0 }), e.watch(() => bl(o.value, b.value), (a) => {
      a && E("role", a);
    }, { immediate: !0 });
    let x = null;
    e.watch(() => o.value?.meeting.status === "processing", (a) => {
      a && !x && (x = setInterval(() => {
        _.value = Date.now();
      }, 1e3)), !a && x && (clearInterval(x), x = null);
    }, { immediate: !0 });
    let P = null;
    return e.onMounted(() => {
      oe(), P = Ae((a) => {
        if (a?.type === "changed") {
          (a.scope === "all" || a.scope === "meeting" && (!a.id || a.id === p.meetingId)) && re();
          return;
        }
        a?.type !== "process" || a.meetingId !== p.meetingId || ($.value = { stage: a.stage, progress: a.progress, text: a.text, at: Date.now() }, _.value = Date.now(), (a.stage === "done" || o.value && o.value.meeting.status !== "processing") && oe());
      });
    }), e.onBeforeUnmount(() => {
      P?.(), ne && clearTimeout(ne), x && clearInterval(x);
    }), v({ refresh: oe }), (a, m) => (e.openBlock(), e.createElementBlock("section", mc, [
      c.value && !o.value ? (e.openBlock(), e.createElementBlock("p", uc, [
        m[8] || (m[8] = e.createElementVNode(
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
            onClick: oe
          },
          e.toDisplayString(a.$t("重试")),
          1
          /* TEXT */
        )
      ])) : o.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", pc, [
        m[9] || (m[9] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(a.$t("正在加载会议…")),
          1
          /* TEXT */
        )
      ])),
      o.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 顶部：标题 + 状态 + 环节进度（sticky：滚动时一直看得见） "),
          e.createElementVNode("div", vc, [
            e.createElementVNode("div", kc, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(i.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["ss-chip", C.value]),
                  "data-test": "mm-meeting-status"
                },
                e.toDisplayString(L.value),
                3
                /* TEXT, CLASS */
              ),
              m[11] || (m[11] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ol", yc, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(Rt), (f, ae) => (e.openBlock(), e.createElementBlock("li", {
                    key: f.key,
                    class: e.normalizeClass({ done: ae < U.value || i.value.status === "dispatched" && ae === U.value, cur: ae === U.value && i.value.status !== "dispatched", bad: ae === U.value && i.value.status === "failed" }),
                    "data-test": `mm-step-${f.key}`
                  }, [
                    m[10] || (m[10] = e.createElementVNode(
                      "i",
                      { class: "mm-steps__dot" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(f.label),
                      1
                      /* TEXT */
                    )
                  ], 10, gc))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ]),
            i.value.status === "processing" ? (e.openBlock(), e.createElementBlock("div", fc, [
              e.createElementVNode("span", Nc, [
                e.createElementVNode(
                  "i",
                  {
                    style: e.normalizeStyle({ width: `${W.value}%` })
                  },
                  null,
                  4
                  /* STYLE */
                )
              ]),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(a.$t("处理中 · {stage} {p}%", { stage: e.unref(Ke)[I.value], p: W.value })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("p", Vc, [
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
              e.toDisplayString(e.unref(we)(i.value.time)),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(a.$t("主持人 {name}", { name: z(i.value.hostId) })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(Q.value),
              1
              /* TEXT */
            ),
            i.value.durationSec ? (e.openBlock(), e.createElementBlock(
              "span",
              Ec,
              e.toDisplayString(e.unref(gl)(i.value.durationSec)),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          o.value.projectStatus !== "active" ? (e.openBlock(), e.createElementBlock("p", $c, [
            m[12] || (m[12] = e.createElementVNode(
              "i",
              { class: "ri-lock-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(o.value.projectStatus === "archived" ? a.$t("项目已归档，会议只读") : a.$t("项目结项中，会议只读")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 当前环节的操作横幅 "),
          te.value ? (e.openBlock(), e.createElementBlock(
            "div",
            {
              key: 1,
              class: e.normalizeClass(["mm-banner", te.value.tone]),
              "data-test": "mm-meeting-banner"
            },
            [
              e.createElementVNode("span", bc, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(te.value.icon)
                  },
                  null,
                  2
                  /* CLASS */
                )
              ]),
              e.createElementVNode("div", hc, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(te.value.title),
                  1
                  /* TEXT */
                ),
                te.value.desc ? (e.openBlock(), e.createElementBlock(
                  "small",
                  _c,
                  e.toDisplayString(te.value.desc),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              te.value.actions.length ? (e.openBlock(), e.createElementBlock("div", Bc, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(te.value.actions, (f) => (e.openBlock(), e.createElementBlock("button", {
                    key: f.key,
                    type: "button",
                    class: e.normalizeClass(["mm-btn", f.kind]),
                    disabled: !!N.value,
                    "data-test": `mm-action-${f.key}`,
                    onClick: (ae) => ye(f.key)
                  }, [
                    N.value === f.key ? (e.openBlock(), e.createElementBlock("i", Dc)) : e.createCommentVNode("v-if", !0),
                    e.createTextVNode(
                      e.toDisplayString(f.label),
                      1
                      /* TEXT */
                    )
                  ], 10, Sc))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0)
            ],
            2
            /* CLASS */
          )) : e.createCommentVNode("v-if", !0),
          h.value ? (e.openBlock(), e.createElementBlock("p", wc, [
            m[13] || (m[13] = e.createElementVNode(
              "i",
              { class: "ri-history-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(h.value),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          u.value ? (e.openBlock(), e.createElementBlock("p", Cc, [
            m[14] || (m[14] = e.createElementVNode(
              "i",
              { class: "ri-user-unfollow-line" },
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
          y.value ? (e.openBlock(), e.createElementBlock("p", Tc, [
            m[15] || (m[15] = e.createElementVNode(
              "i",
              { class: "ri-user-shared-2-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(y.value),
              1
              /* TEXT */
            ),
            V.value !== "confirm" ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-link",
                onClick: m[0] || (m[0] = (f) => V.value = "confirm")
              },
              e.toDisplayString(a.$t("去处理")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0),
          c.value ? (e.openBlock(), e.createElementBlock("p", Ic, [
            m[16] || (m[16] = e.createElementVNode(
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
          e.createElementVNode("nav", Mc, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(R.value, (f) => (e.openBlock(), e.createElementBlock("button", {
                key: f.key,
                type: "button",
                role: "tab",
                class: e.normalizeClass({ on: V.value === f.key }),
                "aria-selected": V.value === f.key,
                "data-test": `mm-dtab-${f.key}`,
                onClick: (ae) => V.value = f.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(f.title),
                  1
                  /* TEXT */
                ),
                f.extra ? (e.openBlock(), e.createElementBlock(
                  "span",
                  jc,
                  e.toDisplayString(f.extra),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, Ac))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", zc, [
            e.createElementVNode("div", Lc, [
              e.createCommentVNode(" 纪要内容 "),
              V.value === "minutes" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  i.value.status === "pending_upload" || i.value.status === "processing" || i.value.status === "failed" ? (e.openBlock(), e.createBlock(fo, {
                    key: 0,
                    detail: o.value,
                    live: $.value,
                    now: _.value,
                    "wait-from": k.value,
                    onChanged: Y,
                    onLog: m[1] || (m[1] = (f) => V.value = "files"),
                    onWait: m[2] || (m[2] = (f) => k.value = Date.now())
                  }, null, 8, ["detail", "live", "now", "wait-from"])) : e.createCommentVNode("v-if", !0),
                  i.value.status === "pending_assign" || o.value.my.isHost && (i.value.status === "pending_confirm" || i.value.status === "pending_review") ? (e.openBlock(), e.createBlock(cs, {
                    key: `sa-${i.value.status}`,
                    detail: o.value,
                    onChanged: Y
                  }, null, 8, ["detail"])) : e.createCommentVNode("v-if", !0),
                  i.value.segments.length || !["pending_upload", "processing", "failed"].includes(i.value.status) ? (e.openBlock(), e.createBlock(pi, {
                    key: 2,
                    detail: o.value,
                    anchor: g.value,
                    "anchor-seq": d.value,
                    onChanged: Y
                  }, null, 8, ["detail", "anchor", "anchor-seq"])) : e.createCommentVNode("v-if", !0)
                ],
                64
                /* STABLE_FRAGMENT */
              )) : V.value === "confirm" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 1 },
                [
                  e.createCommentVNode(" 发言确认 "),
                  i.value.confirmations.length ? (e.openBlock(), e.createElementBlock("div", Pc, [
                    e.createElementVNode("table", Uc, [
                      e.createElementVNode("thead", null, [
                        e.createElementVNode("tr", null, [
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(a.$t("发言人")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(a.$t("部门")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            Oc,
                            e.toDisplayString(a.$t("发言段数")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(a.$t("状态")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(a.$t("确认时间")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(a.$t("催办")),
                            1
                            /* TEXT */
                          )
                        ])
                      ]),
                      e.createElementVNode("tbody", null, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(i.value.confirmations, (f) => (e.openBlock(), e.createElementBlock("tr", {
                            key: f.personId,
                            "data-test": `mm-confirm-${f.personId}`
                          }, [
                            e.createElementVNode("td", null, [
                              e.createElementVNode("span", qc, [
                                e.createElementVNode(
                                  "span",
                                  {
                                    class: "mm-av sm",
                                    style: e.normalizeStyle({ background: e.unref(pe)(z(f.personId)).color })
                                  },
                                  e.toDisplayString(e.unref(pe)(z(f.personId)).text),
                                  5
                                  /* TEXT, STYLE */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(z(f.personId)),
                                  1
                                  /* TEXT */
                                )
                              ]),
                              o.value.names[f.personId]?.left ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Kc,
                                e.toDisplayString(a.$t("已离职")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0)
                            ]),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(o.value.names[f.personId]?.deptName || "-"),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              Hc,
                              e.toDisplayString(K(f.personId)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", null, [
                              f.status === "confirmed" && f.proxy ? (e.openBlock(), e.createElementBlock("span", {
                                key: 0,
                                class: "ss-chip ok",
                                title: a.$t("{name} 于 {t} 操作", { name: z(f.proxy.by), t: e.unref(we)(f.proxy.at) })
                              }, e.toDisplayString(f.proxy.mode === "skip" ? a.$t("已跳过（离职）") : a.$t("主持人代确认")), 9, Wc)) : f.status === "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Gc,
                                e.toDisplayString(a.$t("已确认")),
                                1
                                /* TEXT */
                              )) : f.returnedAt ? (e.openBlock(), e.createElementBlock("span", {
                                key: 2,
                                class: "ss-chip bad",
                                title: f.returnNote || ""
                              }, e.toDisplayString(a.$t("被退回")), 9, Yc)) : (e.openBlock(), e.createElementBlock(
                                "span",
                                Jc,
                                e.toDisplayString(a.$t("未确认")),
                                1
                                /* TEXT */
                              )),
                              f.returnedAt && f.returnNote && f.status !== "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "small",
                                Qc,
                                e.toDisplayString(f.returnNote),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              f.proxy?.note ? (e.openBlock(), e.createElementBlock(
                                "small",
                                Zc,
                                e.toDisplayString(f.proxy.note),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              S(f) ? (e.openBlock(), e.createElementBlock("span", Xc, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!N.value,
                                  "data-test": `mm-proxy-confirm-${f.personId}`,
                                  onClick: (ae) => q(f.personId, "confirm")
                                }, e.toDisplayString(a.$t("代为确认")), 9, xc),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!N.value,
                                  "data-test": `mm-proxy-skip-${f.personId}`,
                                  onClick: (ae) => q(f.personId, "skip")
                                }, e.toDisplayString(a.$t("跳过")), 9, ed)
                              ])) : e.createCommentVNode("v-if", !0)
                            ]),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(f.confirmedAt ? e.unref(we)(f.confirmedAt) : "-"),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(f.remindedAt ? a.$t("已催办 {t}", { t: e.unref(we)(f.remindedAt) }) : "-"),
                              1
                              /* TEXT */
                            )
                          ], 8, Rc))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Fc,
                    e.toDisplayString(a.$t("转写和发言人识别完成后，这里显示每位发言人的确认状态")),
                    1
                    /* TEXT */
                  )),
                  e.createElementVNode(
                    "small",
                    td,
                    e.toDisplayString(a.$t("超过 {h} 小时未确认，系统自动催办（只提醒，不改状态）；全员确认后自动进入主持人终审。", { h: T.value })),
                    1
                    /* TEXT */
                  )
                ],
                64
                /* STABLE_FRAGMENT */
              )) : V.value === "transcript" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 2 },
                [
                  e.createCommentVNode(" 转写原文 "),
                  B.value ? (e.openBlock(), e.createElementBlock("div", ld, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(a.$t("转写原文")),
                      1
                      /* TEXT */
                    ),
                    m[17] || (m[17] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!N.value,
                      "data-test": "mm-transcript-export-audio",
                      onClick: m[3] || (m[3] = (f) => ue())
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(N.value === "exportAudio" ? "ri-loader-4-line spin" : "ri-download-2-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(a.$t("导出录音")),
                        1
                        /* TEXT */
                      )
                    ], 8, nd)
                  ])) : e.createCommentVNode("v-if", !0),
                  w.value.length ? (e.openBlock(), e.createElementBlock("ol", od, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(w.value, (f) => (e.openBlock(), e.createElementBlock("li", {
                        key: f.id
                      }, [
                        e.createElementVNode(
                          "time",
                          null,
                          e.toDisplayString(e.unref(Me)(f.start)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "b",
                          null,
                          e.toDisplayString(e.unref(ut)(o.value, f.speakerLabel)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(f.originalText || f.text),
                          1
                          /* TEXT */
                        )
                      ]))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    ad,
                    e.toDisplayString(a.$t("还没有转写内容")),
                    1
                    /* TEXT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : V.value === "files" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 3 },
                [
                  e.createCommentVNode(" 文件与处理记录 "),
                  e.createElementVNode("div", sd, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(a.$t("上传的文件")),
                      1
                      /* TEXT */
                    ),
                    m[18] || (m[18] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    o.value.my.isHost && o.value.projectStatus === "active" && (i.value.status === "pending_upload" || i.value.status === "failed") ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!N.value,
                      onClick: m[4] || (m[4] = (f) => ye("pick"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(N.value === "pick" ? "ri-loader-4-line spin" : "ri-upload-2-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(a.$t("上传文件")),
                        1
                        /* TEXT */
                      )
                    ], 8, rd)) : e.createCommentVNode("v-if", !0),
                    B.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!N.value,
                      "data-test": "mm-files-export-audio",
                      onClick: m[5] || (m[5] = (f) => ue())
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(N.value === "exportAudio" ? "ri-loader-4-line spin" : "ri-download-2-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(a.$t("导出录音")),
                        1
                        /* TEXT */
                      )
                    ], 8, id)) : e.createCommentVNode("v-if", !0),
                    j.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 2,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!N.value,
                      "data-test": "mm-reprocess",
                      title: a.$t("换了更准的转写模型后，用现在的模型把这场会议重新转写一遍"),
                      onClick: m[6] || (m[6] = (f) => ye("reprocess"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(N.value === "reprocess" ? "ri-loader-4-line spin" : "ri-refresh-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(a.$t("用当前模型重新转写")),
                        1
                        /* TEXT */
                      )
                    ], 8, cd)) : e.createCommentVNode("v-if", !0)
                  ]),
                  i.value.files.length ? (e.openBlock(), e.createElementBlock("div", md, [
                    e.createElementVNode("table", ud, [
                      e.createElementVNode("thead", null, [
                        e.createElementVNode("tr", null, [
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(a.$t("文件")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(a.$t("类型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            pd,
                            e.toDisplayString(a.$t("大小")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(a.$t("上传时间")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(a.$t("操作")),
                            1
                            /* TEXT */
                          )
                        ])
                      ]),
                      e.createElementVNode("tbody", null, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(i.value.files, (f) => (e.openBlock(), e.createElementBlock("tr", {
                            key: f.id
                          }, [
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(f.name),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(e.unref(At)[f.kind] || f.kind),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              vd,
                              e.toDisplayString(e.unref(yl)(f.size)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(e.unref(we)(f.uploadedAt)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", null, [
                              f.path ? (e.openBlock(), e.createElementBlock("button", {
                                key: 0,
                                type: "button",
                                class: "ss-link",
                                disabled: !!N.value,
                                "data-test": `mm-file-export-${f.id}`,
                                onClick: (ae) => ue(f.id)
                              }, e.toDisplayString(a.$t("导出")), 9, kd)) : (e.openBlock(), e.createElementBlock("span", yd, "-"))
                            ])
                          ]))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    dd,
                    e.toDisplayString(a.$t("还没有上传文件")),
                    1
                    /* TEXT */
                  )),
                  e.createElementVNode("div", gd, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(a.$t("处理记录")),
                      1
                      /* TEXT */
                    ),
                    i.value.process ? (e.openBlock(), e.createElementBlock("span", fd, [
                      e.createTextVNode(
                        e.toDisplayString(a.$t("{stage} · {p}%", { stage: e.unref(Ke)[i.value.process.stage], p: Math.round(i.value.process.progress || 0) })),
                        1
                        /* TEXT */
                      ),
                      i.value.process.finishedAt ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createTextVNode(
                            " · " + e.toDisplayString(a.$t("完成于 {t}", { t: e.unref(we)(i.value.process.finishedAt) })),
                            1
                            /* TEXT */
                          )
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : e.createCommentVNode("v-if", !0)
                    ])) : e.createCommentVNode("v-if", !0),
                    m[19] || (m[19] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    o.value.my.isHost && o.value.projectStatus === "active" && i.value.status === "failed" ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm primary",
                      disabled: !!N.value,
                      "data-test": "mm-files-retry",
                      onClick: m[7] || (m[7] = (f) => ye("retry"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(N.value === "retry" ? "ri-loader-4-line spin" : "ri-restart-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(a.$t("重试")),
                        1
                        /* TEXT */
                      )
                    ], 8, Nd)) : e.createCommentVNode("v-if", !0)
                  ]),
                  i.value.process?.error ? (e.openBlock(), e.createElementBlock("p", Vd, [
                    m[20] || (m[20] = e.createElementVNode(
                      "i",
                      { class: "ri-error-warning-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(i.value.process.error),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0),
                  i.value.process?.log?.length ? (e.openBlock(), e.createElementBlock("ol", $d, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(i.value.process.log, (f, ae) => (e.openBlock(), e.createElementBlock("li", { key: ae }, [
                        e.createElementVNode(
                          "time",
                          null,
                          e.toDisplayString(e.unref(we)(f.at)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(f.text),
                          1
                          /* TEXT */
                        )
                      ]))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Ed,
                    e.toDisplayString(a.$t("还没有处理记录")),
                    1
                    /* TEXT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : V.value === "plan" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 4 },
                [
                  e.createCommentVNode(" 执行方案 "),
                  e.createVNode(dc, {
                    detail: o.value,
                    onChanged: Y
                  }, null, 8, ["detail"])
                ],
                2112
                /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
              )) : V.value === "tasks" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 5 },
                [
                  e.createCommentVNode(" 关联任务 "),
                  o.value.tasks.length ? (e.openBlock(), e.createElementBlock("ul", hd, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(o.value.tasks, (f) => (e.openBlock(), e.createElementBlock("li", {
                        key: f.id,
                        onClick: (ae) => e.unref(Ee)({ kind: "task", id: f.id })
                      }, [
                        e.createElementVNode("div", Bd, [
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
                            e.toDisplayString(f.deptName) + " · " + e.toDisplayString(f.assigneeName) + " · " + e.toDisplayString(a.$t("截止 {d}", { d: f.due })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("span", Sd, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass({ bad: f.overdue }),
                              style: e.normalizeStyle({ width: `${Math.max(0, Math.min(100, f.percent || 0))}%` })
                            },
                            null,
                            6
                            /* CLASS, STYLE */
                          )
                        ]),
                        e.createElementVNode(
                          "small",
                          Dd,
                          e.toDisplayString(Math.round(f.percent || 0)) + "%",
                          1
                          /* TEXT */
                        ),
                        f.overdue ? (e.openBlock(), e.createElementBlock(
                          "span",
                          wd,
                          e.toDisplayString(a.$t("逾期 {n} 天", { n: f.overdueDays })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode(
                          "span",
                          {
                            class: e.normalizeClass(["ss-chip", D(f)])
                          },
                          e.toDisplayString(e.unref(ht)(f.objection) || e.unref(Je)[f.status]),
                          3
                          /* TEXT, CLASS */
                        ),
                        m[21] || (m[21] = e.createElementVNode(
                          "i",
                          {
                            class: "ri-arrow-right-s-line",
                            "aria-hidden": "true"
                          },
                          null,
                          -1
                          /* CACHED */
                        ))
                      ], 8, _d))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    bd,
                    e.toDisplayString(a.$t("这场会议还没有派发任务")),
                    1
                    /* TEXT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createCommentVNode(" 右侧栏：决议事项 + 参会人 "),
            e.createElementVNode("aside", Cd, [
              e.createVNode(Is, {
                detail: o.value,
                onChanged: Y
              }, null, 8, ["detail"]),
              e.createElementVNode("section", Td, [
                e.createElementVNode("h5", null, [
                  e.createTextVNode(
                    e.toDisplayString(a.$t("参会人")) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(i.value.attendeeIds.length),
                    1
                    /* TEXT */
                  ),
                  O.value ? (e.openBlock(), e.createElementBlock(
                    "small",
                    Id,
                    " · " + e.toDisplayString(O.value),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", Md, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(i.value.attendeeIds, (f) => (e.openBlock(), e.createElementBlock("span", {
                      key: f,
                      class: e.normalizeClass(["mm-av", { host: f === i.value.hostId }]),
                      style: e.normalizeStyle({ background: e.unref(pe)(z(f)).color }),
                      title: f === i.value.hostId ? a.$t("{name}（主持人）", { name: z(f) }) : z(f)
                    }, e.toDisplayString(e.unref(pe)(z(f)).text), 15, Ad))),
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
}), zd = /* @__PURE__ */ de(jd, [["__scopeId", "data-v-5bcae0d9"]]), Ld = ["aria-label"], Fd = { class: "mm-cd" }, Pd = { class: "mm-cd__head" }, Ud = ["title"], Od = { class: "mm-cd__body" }, Rd = {
  key: 0,
  class: "ss-note danger"
}, qd = {
  key: 1,
  class: "ss-note warn"
}, Kd = { class: "ss-field" }, Hd = { value: "" }, Wd = ["value"], Gd = { class: "ss-field" }, Yd = ["placeholder"], Jd = { class: "mm-cd__row" }, Qd = { class: "ss-field" }, Zd = { class: "ss-field" }, Xd = {
  class: "mm-cd__seg",
  role: "radiogroup"
}, xd = ["aria-checked", "data-test", "onClick"], em = { class: "ss-field" }, tm = { class: "ss-muted" }, lm = { class: "ss-field" }, nm = { class: "ss-muted" }, am = {
  key: 0,
  class: "mm-cd__chips"
}, om = ["title", "onClick"], sm = { class: "mm-cd__picker" }, rm = { class: "mm-cd__search" }, im = ["placeholder"], cm = { class: "mm-cd__groups" }, dm = { class: "mm-cd__ghead" }, mm = ["onClick"], um = ["data-test"], pm = ["checked", "disabled", "onChange"], vm = {
  key: 0,
  class: "mm-cd__none"
}, km = { class: "ss-muted" }, ym = {
  key: 2,
  class: "ss-note danger"
}, gm = { class: "mm-cd__foot" }, fm = { class: "ss-muted" }, Nm = ["disabled"], Vm = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingCreateDialog",
  props: {
    projectId: {}
  },
  emits: ["close", "created"],
  setup(n, { emit: v }) {
    const l = n, p = v, E = ["offline", "tencent", "zoom"], r = ge.useNotificationStore(), s = e.ref([]), o = e.ref({ depts: [], people: [] }), c = e.ref(!1), N = e.ref(""), V = e.ref(""), g = e.ref(!1), d = e.ref(""), $ = e.ref(/* @__PURE__ */ new Set());
    function _() {
      const w = /* @__PURE__ */ new Date();
      return w.setMinutes(0, 0, 0), w.setHours(w.getHours() + 1), w.getTime();
    }
    const k = e.reactive({
      projectId: l.projectId || "",
      title: "",
      time: vl(_()),
      source: "offline",
      hostId: ce.value?.me?.person?.id || ""
    }), i = e.computed(() => Kt(o.value, d.value)), b = e.computed(() => {
      const w = new Set($.value);
      return k.hostId && w.add(k.hostId), o.value.people.filter((F) => w.has(F.id));
    }), T = e.computed(() => b.value.length);
    function U(w) {
      if (w === k.hostId) return;
      const F = new Set($.value);
      F.has(w) ? F.delete(w) : F.add(w), $.value = F;
    }
    function C(w) {
      const F = new Set($.value), B = w.every((j) => F.has(j.id));
      for (const j of w)
        j.id !== k.hostId && (B ? F.delete(j.id) : F.add(j.id));
      $.value = F;
    }
    function L() {
      g.value || p("close");
    }
    function I(w) {
      w.key === "Escape" && L();
    }
    async function W() {
      if (g.value) return;
      V.value = "";
      const w = kl(k.time);
      if (!k.projectId) {
        V.value = t.t("请选择所属项目");
        return;
      }
      if (!k.title.trim()) {
        V.value = t.t("请填写会议主题");
        return;
      }
      if (!Number.isFinite(w)) {
        V.value = t.t("请填写会议时间");
        return;
      }
      if (!k.hostId) {
        V.value = t.t("请选择主持人");
        return;
      }
      const F = [.../* @__PURE__ */ new Set([k.hostId, ...$.value])];
      if (F.length < 2) {
        V.value = t.t("请至少再选一位参会人");
        return;
      }
      g.value = !0;
      try {
        const B = await Z("meeting.create", {
          projectId: k.projectId,
          title: k.title.trim(),
          time: w,
          source: k.source,
          hostId: k.hostId,
          attendeeIds: F
        });
        r.success(t.t("会议已创建，下一步上传会议文件")), p("created", B.id);
      } catch (B) {
        V.value = ee.errorMessage(B);
      } finally {
        g.value = !1;
      }
    }
    return e.onMounted(async () => {
      document.addEventListener("keydown", I);
      try {
        const [w, F] = await Promise.all([
          Z("project.list", { status: "active" }),
          Le()
        ]);
        s.value = (Array.isArray(w) ? w : []).filter((B) => !B.status || B.status === "active"), o.value = F, !k.projectId && s.value.length === 1 && (k.projectId = s.value[0].id);
      } catch (w) {
        N.value = ee.errorMessage(w);
      } finally {
        c.value = !0;
      }
    }), e.onBeforeUnmount(() => document.removeEventListener("keydown", I)), (w, F) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode("div", {
        class: "mm-dialog-overlay",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": w.$t("创建会议"),
        "data-test": "mm-create-dialog",
        onClick: e.withModifiers(L, ["self"])
      }, [
        e.createElementVNode("section", Fd, [
          e.createElementVNode("header", Pd, [
            e.createElementVNode(
              "h3",
              null,
              e.toDisplayString(w.$t("创建会议")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-cd__x",
              title: w.$t("关闭"),
              onClick: L
            }, [...F[5] || (F[5] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, Ud)
          ]),
          e.createElementVNode("div", Od, [
            N.value ? (e.openBlock(), e.createElementBlock("p", Rd, [
              F[6] || (F[6] = e.createElementVNode(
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
            ])) : c.value && !s.value.length ? (e.openBlock(), e.createElementBlock("p", qd, [
              F[7] || (F[7] = e.createElementVNode(
                "i",
                { class: "ri-information-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(w.$t("没有进行中的项目：先在「项目」里新建项目（结项中、已归档的项目不能新建会议）。")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", Kd, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(w.$t("所属项目")) + " ",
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
                  "onUpdate:modelValue": F[0] || (F[0] = (B) => k.projectId = B),
                  "data-test": "mm-create-project"
                },
                [
                  e.createElementVNode(
                    "option",
                    Hd,
                    e.toDisplayString(w.$t("选择项目")),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(s.value, (B) => (e.openBlock(), e.createElementBlock("option", {
                      key: B.id,
                      value: B.id
                    }, e.toDisplayString(B.name), 9, Wd))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ],
                512
                /* NEED_PATCH */
              ), [
                [e.vModelSelect, k.projectId]
              ])
            ]),
            e.createElementVNode("label", Gd, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(w.$t("会议主题")) + " ",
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
                "onUpdate:modelValue": F[1] || (F[1] = (B) => k.title = B),
                type: "text",
                maxlength: "80",
                placeholder: w.$t("例如：A2 量产导入第 5 次周例会"),
                "data-test": "mm-create-title"
              }, null, 8, Yd), [
                [e.vModelText, k.title]
              ])
            ]),
            e.createElementVNode("div", Jd, [
              e.createElementVNode("label", Qd, [
                e.createElementVNode("span", null, [
                  e.createTextVNode(
                    e.toDisplayString(w.$t("会议时间")) + " ",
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
                    "onUpdate:modelValue": F[2] || (F[2] = (B) => k.time = B),
                    type: "datetime-local",
                    "data-test": "mm-create-time"
                  },
                  null,
                  512
                  /* NEED_PATCH */
                ), [
                  [e.vModelText, k.time]
                ])
              ]),
              e.createElementVNode("div", Zd, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(w.$t("来源")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", Xd, [
                  (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(E, (B) => e.createElementVNode("button", {
                      key: B,
                      type: "button",
                      role: "radio",
                      "aria-checked": k.source === B,
                      class: e.normalizeClass({ on: k.source === B }),
                      "data-test": `mm-create-source-${B}`,
                      onClick: (j) => k.source = B
                    }, e.toDisplayString(e.unref(gt)[B]), 11, xd)),
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode("div", em, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(w.$t("主持人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  tm,
                  e.toDisplayString(w.$t("（默认是你，可以改；主持人负责上传、指认、终审）")),
                  1
                  /* TEXT */
                )
              ]),
              e.createVNode(Ze, {
                modelValue: k.hostId,
                "onUpdate:modelValue": F[3] || (F[3] = (B) => k.hostId = B),
                people: o.value,
                "aria-label": w.$t("主持人"),
                "data-test": "mm-create-host"
              }, null, 8, ["modelValue", "people", "aria-label"])
            ]),
            e.createElementVNode("div", lm, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(w.$t("参会人")) + " ",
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
                  nm,
                  e.toDisplayString(w.$t("已选 {n} 人（主持人自动参会）", { n: T.value })),
                  1
                  /* TEXT */
                )
              ]),
              b.value.length ? (e.openBlock(), e.createElementBlock("div", am, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(b.value, (B) => (e.openBlock(), e.createElementBlock("span", {
                    key: B.id,
                    class: "mm-cd__chip"
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(B.name) + " ",
                      1
                      /* TEXT */
                    ),
                    B.id !== k.hostId ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      title: w.$t("移除"),
                      onClick: (j) => U(B.id)
                    }, [...F[12] || (F[12] = [
                      e.createElementVNode(
                        "i",
                        { class: "ri-close-line" },
                        null,
                        -1
                        /* CACHED */
                      )
                    ])], 8, om)) : e.createCommentVNode("v-if", !0)
                  ]))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", sm, [
                e.createElementVNode("label", rm, [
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
                    "onUpdate:modelValue": F[4] || (F[4] = (B) => d.value = B),
                    type: "search",
                    placeholder: w.$t("搜索姓名、职务"),
                    "data-test": "mm-create-search"
                  }, null, 8, im), [
                    [e.vModelText, d.value]
                  ])
                ]),
                e.createElementVNode("div", cm, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(i.value, (B) => (e.openBlock(), e.createElementBlock("div", {
                      key: B.id,
                      class: "mm-cd__group"
                    }, [
                      e.createElementVNode("div", dm, [
                        e.createElementVNode(
                          "b",
                          null,
                          e.toDisplayString(B.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(B.people.length),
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
                          onClick: (j) => C(B.people)
                        }, e.toDisplayString(B.people.every((j) => $.value.has(j.id)) ? w.$t("取消全选") : w.$t("全选")), 9, mm)
                      ]),
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(B.people, (j) => (e.openBlock(), e.createElementBlock("label", {
                          key: j.id,
                          class: "mm-cd__person",
                          "data-test": `mm-create-person-${j.id}`
                        }, [
                          e.createElementVNode("input", {
                            type: "checkbox",
                            checked: $.value.has(j.id) || j.id === k.hostId,
                            disabled: j.id === k.hostId,
                            onChange: (z) => U(j.id)
                          }, null, 40, pm),
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(pe)(j.name).color })
                            },
                            e.toDisplayString(e.unref(pe)(j.name).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(j.name),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(j.title || ""),
                            1
                            /* TEXT */
                          )
                        ], 8, um))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  c.value && !i.value.length ? (e.openBlock(), e.createElementBlock(
                    "p",
                    vm,
                    e.toDisplayString(d.value.trim() ? w.$t("没有找到这个人") : w.$t("组织里还没有人员")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ]),
              e.createElementVNode("small", km, [
                F[15] || (F[15] = e.createElementVNode(
                  "i",
                  { class: "ri-information-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  " " + e.toDisplayString(w.$t("找不到人员请联系管理员同步通讯录")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            V.value ? (e.openBlock(), e.createElementBlock("p", ym, [
              F[16] || (F[16] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(V.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("footer", gm, [
            e.createElementVNode(
              "span",
              fm,
              e.toDisplayString(w.$t("创建后在会议详情里上传录音、录屏或文字记录")),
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
                onClick: L
              },
              e.toDisplayString(w.$t("取消")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: g.value,
              "data-test": "mm-create-submit",
              onClick: W
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(g.value ? "ri-loader-4-line spin" : "ri-add-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(w.$t("创建会议")),
                1
                /* TEXT */
              )
            ], 8, Nm)
          ])
        ])
      ], 8, Ld)
    ]));
  }
}), Xt = /* @__PURE__ */ de(Vm, [["__scopeId", "data-v-b8a4a4be"]]), Em = {
  class: "mm-meetings",
  "data-test": "mm-meetings"
}, $m = { class: "mm-meetings__head" }, bm = { class: "mm-search" }, hm = ["placeholder"], _m = {
  key: 0,
  class: "ss-note danger"
}, Bm = { class: "mm-meetings__grid" }, Sm = { class: "mm-mlist" }, Dm = { class: "mm-chips" }, wm = ["data-test", "onClick"], Cm = {
  key: 0,
  class: "mm-mlist__state"
}, Tm = {
  key: 1,
  class: "mm-mlist__empty"
}, Im = {
  key: 0,
  class: "mm-mlist__group"
}, Mm = ["data-test", "onClick", "onKeydown"], Am = { class: "mm-mcard__title" }, jm = { class: "mm-mcard__name" }, zm = ["title"], Lm = ["disabled", "title", "aria-label", "data-test", "onClick"], Fm = { class: "mm-mcard__meta" }, Pm = {
  key: 1,
  class: "mm-placeholder"
}, Um = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingsTab",
  emits: ["role"],
  setup(n, { expose: v, emit: l }) {
    const p = [
      { key: "all", title: t.t("全部") },
      { key: "todo", title: t.t("待我处理") },
      { key: "processing", title: t.t("处理中") },
      { key: "final", title: t.t("已定稿") }
    ], E = l, r = ge.useNotificationStore(), s = e.ref("all"), o = e.ref(""), c = e.ref(!1), N = e.ref(""), V = e.ref(""), g = e.ref(!1), d = e.ref(kt.value), $ = e.ref(null), _ = e.ref(null), k = e.reactive({ all: [], todo: [], processing: [], final: [] }), i = e.computed(() => ({ all: k.all.length, todo: k.todo.length, processing: k.processing.length, final: k.final.length })), b = e.computed(() => k[s.value]), T = e.computed(() => [
      { key: "mine", title: t.t("需要我处理"), items: b.value.filter((z) => z.needsMe) },
      { key: "other", title: t.t("其他"), items: b.value.filter((z) => !z.needsMe) }
    ]);
    let U = 0, C = "";
    async function L() {
      const z = ++U;
      c.value = !0;
      try {
        const Q = o.value.trim(), O = await Promise.all(p.map((y) => Z("meeting.list", { filter: y.key, ...Q ? { q: Q } : {} })));
        if (z !== U) return;
        p.forEach((y, u) => {
          k[y.key] = Array.isArray(O[u]) ? O[u] : [];
        }), V.value = "";
        const S = !k.all.some((y) => y.id === d.value) && !Q && d.value !== C;
        if (!d.value || S) {
          const y = k.all.find((u) => u.needsMe) || k.all[0];
          y ? W(y.id) : d.value = "";
        }
      } catch (Q) {
        z === U && (V.value = ee.errorMessage(Q));
      } finally {
        z === U && (c.value = !1);
      }
    }
    async function I() {
      await Promise.all([L(), _.value?.refresh?.()]);
    }
    function W(z) {
      z !== d.value && ($.value = null), d.value = z, kt.value = z;
    }
    e.watch(d, (z) => {
      z || E("role", "");
    });
    function w(z) {
      g.value = !1, s.value = "all", o.value = "", W(z), L();
    }
    async function F(z) {
      if (N.value) return;
      const Q = z.taskCount ? t.t("确定删除会议「{title}」？该会议的文件、纪要以及关联的 {n} 项任务和通知都会一并删除，无法恢复。", { title: z.title, n: z.taskCount }) : t.t("确定删除会议「{title}」？该会议的文件、纪要和相关通知都会一并删除，无法恢复。", { title: z.title });
      if (window.confirm(Q)) {
        N.value = z.id;
        try {
          await Z("meeting.delete", { id: z.id }), d.value === z.id && (d.value = "", kt.value = ""), C === z.id && (C = ""), r.success(t.t("已删除会议")), await Promise.all([L(), Ve().catch(() => {
          })]);
        } catch (O) {
          const S = ee.errorMessage(O);
          V.value = S, r.error(S);
        } finally {
          N.value = "";
        }
      }
    }
    function B() {
      const z = Se.value;
      z.tab !== "meetings" || !z.link || z.link.kind !== "meeting" && z.link.kind !== "meeting_plan" || (k.all.some((Q) => Q.id === z.link.id) || (s.value = "all", o.value = ""), C = z.link.id, W(z.link.id), $.value = { tab: z.link.kind === "meeting_plan" ? "plan" : void 0, anchor: z.link.anchor, seq: z.seq });
    }
    e.watch(() => Se.value.seq, B);
    let j = null;
    return e.watch(o, () => {
      j && clearTimeout(j), j = setTimeout(() => {
        j = null, L();
      }, 250);
    }), e.onMounted(() => {
      B(), Vt.value && (Vt.value = !1, g.value = !0), L();
    }), e.onBeforeUnmount(() => {
      j && clearTimeout(j);
    }), v({ refresh: I }), (z, Q) => (e.openBlock(), e.createElementBlock("div", Em, [
      e.createElementVNode("header", $m, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(z.$t("会议")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(z.$t("上传会议文件后自动转写、识别发言人、整理纪要")),
          1
          /* TEXT */
        ),
        Q[7] || (Q[7] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", bm, [
          Q[5] || (Q[5] = e.createElementVNode(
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
            "onUpdate:modelValue": Q[0] || (Q[0] = (O) => o.value = O),
            type: "search",
            placeholder: z.$t("搜索会议、项目"),
            "data-test": "mm-meeting-search"
          }, null, 8, hm), [
            [e.vModelText, o.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "mm-btn primary",
          "data-test": "mm-meeting-create",
          onClick: Q[1] || (Q[1] = (O) => g.value = !0)
        }, [
          Q[6] || (Q[6] = e.createElementVNode(
            "i",
            { class: "ri-add-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(z.$t("创建会议")),
            1
            /* TEXT */
          )
        ])
      ]),
      V.value ? (e.openBlock(), e.createElementBlock("p", _m, [
        Q[8] || (Q[8] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(V.value),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-link",
            onClick: I
          },
          e.toDisplayString(z.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", Bm, [
        e.createElementVNode("aside", Sm, [
          e.createElementVNode("div", Dm, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(p, (O) => e.createElementVNode("button", {
                key: O.key,
                type: "button",
                class: e.normalizeClass(["mm-chip", { on: s.value === O.key }]),
                "data-test": `mm-meeting-filter-${O.key}`,
                onClick: (S) => s.value = O.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(O.title) + " ",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(i.value[O.key]),
                  1
                  /* TEXT */
                )
              ], 10, wm)),
              64
              /* STABLE_FRAGMENT */
            ))
          ]),
          c.value && !k.all.length ? (e.openBlock(), e.createElementBlock("p", Cm, [
            Q[9] || (Q[9] = e.createElementVNode(
              "i",
              { class: "ri-loader-4-line spin" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(z.$t("正在加载会议…")),
              1
              /* TEXT */
            )
          ])) : b.value.length ? (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            { key: 2 },
            e.renderList(T.value, (O) => (e.openBlock(), e.createElementBlock(
              e.Fragment,
              {
                key: O.key
              },
              [
                O.items.length ? (e.openBlock(), e.createElementBlock("div", Im, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(O.title),
                    1
                    /* TEXT */
                  ),
                  Q[10] || (Q[10] = e.createElementVNode(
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
                  e.renderList(O.items, (S) => (e.openBlock(), e.createElementBlock("div", {
                    key: S.id,
                    role: "button",
                    tabindex: "0",
                    class: e.normalizeClass(["mm-mcard", { on: S.id === d.value }]),
                    "data-test": `mm-meeting-${S.id}`,
                    onClick: (y) => W(S.id),
                    onKeydown: [
                      e.withKeys(e.withModifiers((y) => W(S.id), ["self"]), ["enter"]),
                      e.withKeys(e.withModifiers((y) => W(S.id), ["self", "prevent"]), ["space"])
                    ]
                  }, [
                    e.createElementVNode("span", Am, [
                      e.createElementVNode(
                        "span",
                        jm,
                        e.toDisplayString(S.title),
                        1
                        /* TEXT */
                      ),
                      S.needsMe ? (e.openBlock(), e.createElementBlock("i", {
                        key: 0,
                        class: "mm-mcard__dot",
                        title: z.$t("需要我处理")
                      }, null, 8, zm)) : e.createCommentVNode("v-if", !0),
                      S.canDelete !== !1 ? (e.openBlock(), e.createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: "mm-mcard__del",
                        disabled: N.value === S.id,
                        title: z.$t("删除会议"),
                        "aria-label": z.$t("删除会议"),
                        "data-test": `mm-meeting-delete-${S.id}`,
                        onClick: e.withModifiers((y) => F(S), ["stop"])
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(N.value === S.id ? "ri-loader-4-line spin" : "ri-delete-bin-line"),
                            "aria-hidden": "true"
                          },
                          null,
                          2
                          /* CLASS */
                        )
                      ], 8, Lm)) : e.createCommentVNode("v-if", !0)
                    ]),
                    e.createElementVNode("span", Fm, [
                      e.createElementVNode(
                        "small",
                        null,
                        e.toDisplayString(S.projectName) + " · " + e.toDisplayString(e.unref(Ht)(S.time)),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "span",
                        {
                          class: e.normalizeClass(["mm-tag", e.unref(Bt)[S.status]])
                        },
                        e.toDisplayString(S.confirmText || e.unref(dt)[S.status]),
                        3
                        /* TEXT, CLASS */
                      )
                    ])
                  ], 42, Mm))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ],
              64
              /* STABLE_FRAGMENT */
            ))),
            128
            /* KEYED_FRAGMENT */
          )) : (e.openBlock(), e.createElementBlock("div", Tm, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(o.value.trim() ? z.$t("没有找到匹配的会议") : s.value === "all" ? z.$t("还没有参加过会议") : z.$t("这个筛选下没有会议")),
              1
              /* TEXT */
            ),
            s.value === "all" && !o.value.trim() ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-link",
                onClick: Q[2] || (Q[2] = (O) => g.value = !0)
              },
              e.toDisplayString(z.$t("新建会议")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]))
        ]),
        d.value ? (e.openBlock(), e.createBlock(zd, {
          key: d.value,
          ref_key: "detailRef",
          ref: _,
          "meeting-id": d.value,
          focus: $.value,
          onChanged: L,
          onRole: Q[3] || (Q[3] = (O) => E("role", O))
        }, null, 8, ["meeting-id", "focus"])) : (e.openBlock(), e.createElementBlock("section", Pm, [
          Q[11] || (Q[11] = e.createElementVNode(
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
            e.toDisplayString(k.all.length ? z.$t("选择左侧的会议查看详情") : z.$t("新建一场会议，上传录音或文字记录后自动整理纪要")),
            1
            /* TEXT */
          )
        ]))
      ]),
      g.value ? (e.openBlock(), e.createBlock(Xt, {
        key: 1,
        onClose: Q[4] || (Q[4] = (O) => g.value = !1),
        onCreated: w
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Om = /* @__PURE__ */ de(Um, [["__scopeId", "data-v-505d9adc"]]), Rm = ["title"], qm = { class: "mm-pc__name" }, Km = { class: "mm-pc__dept" }, Hm = /* @__PURE__ */ e.defineComponent({
  __name: "PersonChip",
  props: {
    name: {},
    dept: {},
    plain: { type: Boolean }
  },
  setup(n) {
    const v = n, l = e.computed(() => pe(v.name));
    return (p, E) => (e.openBlock(), e.createElementBlock("span", {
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
        qm,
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
            Km,
            e.toDisplayString(n.dept),
            1
            /* TEXT */
          )
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, Rm));
  }
}), We = /* @__PURE__ */ de(Hm, [["__scopeId", "data-v-4f4c03f2"]]), Wm = { class: "mm-tt" }, Gm = {
  class: "mm-tt__head",
  "aria-hidden": "true"
}, Ym = {
  key: 0,
  class: "mm-tt__empty"
}, Jm = { class: "mm-tt__group" }, Qm = ["data-test", "onClick"], Zm = ["data-test", "onClick"], Xm = { class: "mm-tt__title" }, xm = { key: 0 }, eu = { class: "mm-tt__prog" }, tu = /* @__PURE__ */ e.defineComponent({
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
    const l = n, p = v, E = e.computed(() => Al(l.tasks, l.groupBy)), r = e.reactive({}), s = (c) => (c.key in r ? r[c.key] : c.collapsedByDefault) && !(l.selectedId && c.tasks.some((N) => N.id === l.selectedId) && !(c.key in r));
    function o(c) {
      r[c.key] = !s(c);
    }
    return (c, N) => (e.openBlock(), e.createElementBlock("div", Wm, [
      e.createElementVNode("div", Gm, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(c.$t("任务")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(c.$t("部门负责人")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(c.$t("截止")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(c.$t("进度")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(c.$t("状态")),
          1
          /* TEXT */
        )
      ]),
      E.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
        "p",
        Ym,
        e.toDisplayString(n.emptyText || c.$t("没有任务")),
        1
        /* TEXT */
      )),
      (e.openBlock(!0), e.createElementBlock(
        e.Fragment,
        null,
        e.renderList(E.value, (V) => (e.openBlock(), e.createElementBlock(
          e.Fragment,
          {
            key: V.key
          },
          [
            e.createElementVNode("div", Jm, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(V.title) + " · " + e.toDisplayString(V.tasks.length),
                1
                /* TEXT */
              ),
              V.collapsedByDefault || r[V.key] ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "mm-tt__fold",
                "data-test": `mm-tt-fold-${V.key}`,
                onClick: (g) => o(V)
              }, [
                e.createTextVNode(
                  e.toDisplayString(s(V) ? c.$t("展开") : c.$t("收起")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(s(V) ? "ri-arrow-down-s-line" : "ri-arrow-up-s-line"),
                    "aria-hidden": "true"
                  },
                  null,
                  2
                  /* CLASS */
                )
              ], 8, Qm)) : e.createCommentVNode("v-if", !0)
            ]),
            s(V) ? e.createCommentVNode("v-if", !0) : (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              e.renderList(V.tasks, (g) => (e.openBlock(), e.createElementBlock("button", {
                key: g.id,
                type: "button",
                class: e.normalizeClass(["mm-tt__row", { on: g.id === n.selectedId, ended: g.status === "done" || g.status === "cancelled" }]),
                "data-test": `mm-task-row-${g.id}`,
                onClick: (d) => p("select", g)
              }, [
                e.createElementVNode("span", Xm, [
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
                    e.toDisplayString(n.showProject ? `${g.projectName} · ${g.meetingTitle}` : g.meetingTitle),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("span", null, [
                  e.createVNode(We, {
                    name: g.assigneeName,
                    dept: g.deptName
                  }, null, 8, ["name", "dept"])
                ]),
                e.createElementVNode(
                  "span",
                  {
                    class: e.normalizeClass(["mm-tt__due", { bad: g.overdue }])
                  },
                  [
                    e.createTextVNode(
                      e.toDisplayString(e.unref(_t)(g.due)) + " ",
                      1
                      /* TEXT */
                    ),
                    g.overdue && g.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                      "small",
                      xm,
                      e.toDisplayString(c.$t("逾期 {n} 天", { n: g.overdueDays })),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0)
                  ],
                  2
                  /* CLASS */
                ),
                e.createElementVNode("span", eu, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(["mm-bar", { bad: g.overdue }])
                    },
                    [
                      e.createElementVNode(
                        "b",
                        {
                          style: e.normalizeStyle({ width: `${e.unref(Te)(g.percent)}%` })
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
                    e.toDisplayString(e.unref(Te)(g.percent)) + "%",
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("span", null, [
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["mm-tag", e.unref(Yt)(g)])
                    },
                    e.toDisplayString(e.unref(Tl)(g)),
                    3
                    /* TEXT, CLASS */
                  )
                ])
              ], 10, Zm))),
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
}), xt = /* @__PURE__ */ de(tu, [["__scopeId", "data-v-f1ba1ed1"]]), lu = {
  class: "mm-ob",
  "data-test": "mm-objection-panel"
}, nu = {
  key: 0,
  class: "ss-note danger"
}, au = { class: "mm-ob__title" }, ou = { class: "ss-chip" }, su = { class: "mm-ob__sides" }, ru = {
  class: "mm-ob__side raiser",
  "data-test": "mm-ob-raiser"
}, iu = {
  key: 0,
  class: "strong"
}, cu = {
  class: "mm-ob__side owner",
  "data-test": "mm-ob-owner"
}, du = {
  key: 0,
  class: "strong"
}, mu = {
  key: 1,
  class: "muted"
}, uu = { key: 2 }, pu = {
  key: 0,
  class: "mm-ob__box",
  "data-test": "mm-ob-review"
}, vu = { class: "sub" }, ku = { class: "mm-ob__btns" }, yu = ["disabled"], gu = ["disabled"], fu = ["disabled"], Nu = {
  key: 1,
  class: "mm-ob__box",
  "data-test": "mm-ob-reply"
}, Vu = { class: "sub" }, Eu = { class: "mm-ob__btns" }, $u = ["disabled"], bu = ["disabled"], hu = {
  key: 2,
  class: "mm-ob__box",
  "data-test": "mm-ob-arbitrate"
}, _u = { class: "sub" }, Bu = { class: "mm-ob__btns" }, Su = ["disabled"], Du = ["disabled"], wu = ["disabled"], Cu = {
  key: 3,
  class: "ss-note info"
}, Tu = {
  key: 4,
  class: "mm-ob__form",
  "data-test": "mm-ob-form"
}, Iu = { class: "ss-muted" }, Mu = { class: "ss-field" }, Au = { class: "ss-field" }, ju = { class: "ss-field" }, zu = { class: "ss-field" }, Lu = ["placeholder"], Fu = { class: "ss-actions" }, Pu = ["disabled"], Uu = {
  key: 2,
  class: "ss-empty"
}, Ou = {
  key: 3,
  class: "mm-ob__hist"
}, Ru = { class: "ss-chip" }, qu = { class: "mm-ob__log" }, Ku = {
  key: 0,
  class: "ss-muted"
}, Hu = {
  key: 1,
  class: "mm-tl",
  "data-test": "mm-ob-log"
}, Wu = /* @__PURE__ */ e.defineComponent({
  __name: "ObjectionPanel",
  props: {
    task: {},
    can: {},
    names: {}
  },
  emits: ["changed"],
  setup(n, { emit: v }) {
    const l = n, p = v, E = {
      review_adopt: t.t("采纳并调整"),
      review_reject: t.t("驳回并说明"),
      arb_keep: t.t("维持原方案"),
      arb_adjust: t.t("按异议调整")
    }, r = De.useDialog(), s = ge.useNotificationStore(), o = e.ref(!1), c = e.ref(""), N = e.ref(""), V = e.ref(""), g = e.reactive({ title: "", standard: "", due: "" }), d = e.computed(() => Pe(l.task) ? l.task.objection : null), $ = e.computed(() => $t(l.names, d.value?.raisedBy, l.task.assigneeName)), _ = e.computed(() => {
      const w = d.value?.review;
      return w ? w.decision === "adopt" ? t.t("已采纳") : t.t("已驳回") : t.t("待复核");
    }), k = e.computed(() => !!(l.can.review || l.can.reply || l.can.escalate || l.can.arbitrate)), i = e.computed(() => {
      const w = d.value?.stage;
      return w === "review" ? t.t("等待任务负责人 {name} 复核", { name: l.task.ownerName }) : w === "dept_reply" ? t.t("任务负责人已驳回，等待部门负责人 {name} 接受驳回或提交裁决", { name: $.value }) : w === "arbitration" ? t.t("已提交裁决，等待项目负责人裁决") : "";
    }), b = e.computed(() => [...l.task.objectionHistory ?? []].sort((w, F) => (F.resolvedAt || F.raisedAt) - (w.resolvedAt || w.raisedAt))), T = e.computed(() => Pl(l.task.events));
    e.watch(() => [l.task.id, d.value?.stage], () => {
      N.value = "", c.value = "";
    });
    function U(w) {
      Object.assign(g, Rl(l.task)), V.value = "", N.value = w;
    }
    async function C(w, F, B) {
      o.value = !0, c.value = "";
      try {
        return await Z(w, F), s.success(B), N.value = "", p("changed"), !0;
      } catch (j) {
        return c.value = ee.errorMessage(j), !1;
      } finally {
        o.value = !1;
      }
    }
    async function L() {
      const w = l.task.id, F = V.value.trim(), B = Ol(g, l.task);
      switch (N.value) {
        case "review_adopt":
          await C("task.objection.review", { id: w, decision: "adopt", note: F, changes: B }, t.t("已采纳，任务回到待接收，等待部门负责人重新确认"));
          break;
        case "review_reject":
          await C("task.objection.review", { id: w, decision: "reject", note: F }, t.t("已驳回，等待部门负责人回应"));
          break;
        case "arb_keep":
          await C("task.objection.arbitrate", { id: w, decision: "keep", note: F }, t.t("已裁决：维持原方案"));
          break;
        case "arb_adjust":
          await C("task.objection.arbitrate", { id: w, decision: "adjust", note: F, changes: B }, t.t("已裁决：按异议调整"));
          break;
      }
    }
    async function I(w) {
      await r.confirm(w === "accept" ? { title: t.t("接受驳回"), message: t.t("接受后异议结束，任务回到发起前的状态，按原方案执行。") } : { title: t.t("提交裁决"), message: t.t("提交后由项目负责人裁决，裁决结果为最终结果。") }) && await C("task.objection.reply", { id: l.task.id, decision: w }, w === "accept" ? t.t("已接受驳回") : t.t("已提交项目负责人裁决"));
    }
    async function W(w) {
      const F = await r.prompt({
        title: t.t("删除该任务"),
        message: t.t("删除后任务变为「已取消」（终态，结项时视同完成），并通知相关负责人。请写明原因："),
        placeholder: t.t("例如：该事项已并入其它任务"),
        confirmLabel: t.t("删除任务")
      });
      if (F === null) return;
      const B = F.trim() || t.t("删除该任务");
      w === "review" ? await C("task.objection.review", { id: l.task.id, decision: "adopt", note: B, changes: { cancel: !0 } }, t.t("任务已删除")) : await C("task.objection.arbitrate", { id: l.task.id, decision: "adjust", note: B, changes: { cancel: !0 } }, t.t("任务已删除"));
    }
    return (w, F) => (e.openBlock(), e.createElementBlock("div", lu, [
      c.value ? (e.openBlock(), e.createElementBlock("p", nu, [
        F[13] || (F[13] = e.createElementVNode(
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
      d.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("h4", au, [
            e.createTextVNode(
              e.toDisplayString(w.$t("当前分歧：{t}", { t: e.unref(ft)[d.value.target] })) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              ou,
              e.toDisplayString(d.value.kind === "change" ? w.$t("执行中申请变更") : w.$t("接收时提出异议")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", su, [
            e.createElementVNode("article", ru, [
              e.createElementVNode("header", null, [
                e.createElementVNode(
                  "i",
                  {
                    class: "av",
                    style: e.normalizeStyle({ background: e.unref(pe)($.value).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(pe)($.value).text),
                  5
                  /* TEXT, STYLE */
                ),
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString($.value),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(w.$t("部门负责人")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "p",
                null,
                e.toDisplayString(d.value.reason),
                1
                /* TEXT */
              ),
              d.value.suggestion || d.value.suggestedDue ? (e.openBlock(), e.createElementBlock("p", iu, [
                e.createTextVNode(
                  e.toDisplayString(d.value.suggestion),
                  1
                  /* TEXT */
                ),
                d.value.suggestedDue ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(d.value.suggestion ? w.$t("，") : "") + e.toDisplayString(w.$t("建议截止调整为 {d}", { d: e.unref(_t)(d.value.suggestedDue) })),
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
                e.toDisplayString(e.unref(Ye)(d.value.raisedAt)),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("article", cu, [
              e.createElementVNode("header", null, [
                e.createElementVNode(
                  "i",
                  {
                    class: "av",
                    style: e.normalizeStyle({ background: e.unref(pe)(n.task.ownerName).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(pe)(n.task.ownerName).text),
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
                  e.toDisplayString(_.value),
                  1
                  /* TEXT */
                )
              ]),
              d.value.review ? (e.openBlock(), e.createElementBlock(
                "p",
                du,
                e.toDisplayString(d.value.review.note || "—"),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "p",
                mu,
                e.toDisplayString(w.$t("还没有复核意见")),
                1
                /* TEXT */
              )),
              d.value.review ? (e.openBlock(), e.createElementBlock(
                "time",
                uu,
                e.toDisplayString(e.unref(Ye)(d.value.review.at)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 任务负责人复核 "),
          n.can.review ? (e.openBlock(), e.createElementBlock("section", pu, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(w.$t("你的复核")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              vu,
              e.toDisplayString(w.$t("采纳后任务回到待接收，由部门负责人重新确认；驳回后由部门负责人决定接受驳回还是提交裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", ku, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: o.value,
                "data-test": "mm-ob-reject",
                onClick: F[0] || (F[0] = (B) => U("review_reject"))
              }, e.toDisplayString(w.$t("驳回并说明")), 9, yu),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: o.value,
                "data-test": "mm-ob-adopt",
                onClick: F[1] || (F[1] = (B) => U("review_adopt"))
              }, e.toDisplayString(w.$t("采纳并调整")), 9, gu)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: o.value,
              "data-test": "mm-ob-delete-review",
              onClick: F[2] || (F[2] = (B) => W("review"))
            }, [
              e.createTextVNode(
                e.toDisplayString(w.$t("更多：删除该任务")) + " ",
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
            ], 8, fu)
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 部门负责人回应驳回 "),
          n.can.reply || n.can.escalate ? (e.openBlock(), e.createElementBlock("section", Nu, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(w.$t("任务负责人驳回了你的异议")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              Vu,
              e.toDisplayString(w.$t("接受驳回则回到发起前的状态按原方案执行；不接受可以提交项目负责人裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", Eu, [
              n.can.reply ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn",
                disabled: o.value,
                "data-test": "mm-ob-accept-reject",
                onClick: F[3] || (F[3] = (B) => I("accept"))
              }, e.toDisplayString(w.$t("接受驳回")), 9, $u)) : e.createCommentVNode("v-if", !0),
              n.can.escalate ? (e.openBlock(), e.createElementBlock("button", {
                key: 1,
                type: "button",
                class: "ss-btn primary",
                disabled: o.value,
                "data-test": "mm-ob-escalate",
                onClick: F[4] || (F[4] = (B) => I("escalate"))
              }, e.toDisplayString(w.$t("提交裁决")), 9, bu)) : e.createCommentVNode("v-if", !0)
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 项目负责人裁决 "),
          n.can.arbitrate ? (e.openBlock(), e.createElementBlock("section", hu, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(w.$t("你的裁决（最终结果）")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              _u,
              e.toDisplayString(w.$t("裁决后通知任务负责人和部门负责人，记入总结报告")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", Bu, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: o.value,
                "data-test": "mm-ob-keep",
                onClick: F[5] || (F[5] = (B) => U("arb_keep"))
              }, e.toDisplayString(w.$t("维持原方案")), 9, Su),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: o.value,
                "data-test": "mm-ob-adjust",
                onClick: F[6] || (F[6] = (B) => U("arb_adjust"))
              }, e.toDisplayString(w.$t("按异议调整")), 9, Du)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: o.value,
              "data-test": "mm-ob-delete-arbitrate",
              onClick: F[7] || (F[7] = (B) => W("arbitrate"))
            }, [
              e.createTextVNode(
                e.toDisplayString(w.$t("更多：删除该任务")) + " ",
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
            ], 8, wu)
          ])) : e.createCommentVNode("v-if", !0),
          k.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Cu, [
            F[16] || (F[16] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(i.value),
              1
              /* TEXT */
            )
          ])),
          e.createCommentVNode(" 复核 / 裁决的说明与调整内容 "),
          N.value ? (e.openBlock(), e.createElementBlock("section", Tu, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(E[N.value]),
              1
              /* TEXT */
            ),
            N.value === "review_adopt" || N.value === "arb_adjust" ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  Iu,
                  e.toDisplayString(w.$t("按异议改好任务内容；没改的项保持原样。")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("label", Mu, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(w.$t("任务标题")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": F[8] || (F[8] = (B) => g.title = B),
                      type: "text",
                      "data-test": "mm-ob-title"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, g.title]
                  ])
                ]),
                e.createElementVNode("label", Au, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(w.$t("交付标准")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "textarea",
                    {
                      "onUpdate:modelValue": F[9] || (F[9] = (B) => g.standard = B),
                      rows: "2"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, g.standard]
                  ])
                ]),
                e.createElementVNode("label", ju, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(w.$t("截止日期")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": F[10] || (F[10] = (B) => g.due = B),
                      type: "date",
                      "data-test": "mm-ob-due"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, g.due]
                  ])
                ])
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", zu, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(N.value === "review_reject" ? w.$t("驳回理由") : w.$t("说明（可选）")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": F[11] || (F[11] = (B) => V.value = B),
                rows: "3",
                placeholder: N.value === "review_reject" ? w.$t("写明为什么维持原方案，部门负责人会看到") : "",
                "data-test": "mm-ob-note"
              }, null, 8, Lu), [
                [e.vModelText, V.value]
              ])
            ]),
            e.createElementVNode("div", Fu, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary sm",
                disabled: o.value || N.value === "review_reject" && !V.value.trim(),
                "data-test": "mm-ob-submit",
                onClick: L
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
                  e.toDisplayString(w.$t("确认")),
                  1
                  /* TEXT */
                )
              ], 8, Pu),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: F[12] || (F[12] = (B) => N.value = "")
                },
                e.toDisplayString(w.$t("取消")),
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
        Uu,
        e.toDisplayString(w.$t("当前没有处理中的异议")),
        1
        /* TEXT */
      )),
      b.value.length ? (e.openBlock(), e.createElementBlock("section", Ou, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(w.$t("以往的异议")),
          1
          /* TEXT */
        ),
        e.createElementVNode("ul", null, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(b.value, (B) => (e.openBlock(), e.createElementBlock("li", {
              key: B.id
            }, [
              e.createElementVNode(
                "span",
                Ru,
                e.toDisplayString(B.kind === "change" ? w.$t("变更申请") : w.$t("异议")) + " · " + e.toDisplayString(e.unref(ft)[B.target]),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(B.reason),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["ss-chip", B.outcome === "adopted" || B.outcome === "adjusted" ? "ok" : B.outcome === "cancelled" ? "bad" : ""])
                },
                e.toDisplayString(e.unref(Ul)(B.outcome)),
                3
                /* TEXT, CLASS */
              ),
              e.createElementVNode(
                "time",
                null,
                e.toDisplayString(e.unref(Ye)(B.resolvedAt || B.raisedAt)),
                1
                /* TEXT */
              )
            ]))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", qu, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(w.$t("变更记录")),
          1
          /* TEXT */
        ),
        T.value.length ? (e.openBlock(), e.createElementBlock("ol", Hu, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(T.value, (B, j) => (e.openBlock(), e.createElementBlock("li", { key: j }, [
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
                    e.toDisplayString(e.unref($t)(n.names, B.by, B.by)),
                    1
                    /* TEXT */
                  ),
                  e.createTextVNode(
                    " " + e.toDisplayString(e.unref(Fl)(B)),
                    1
                    /* TEXT */
                  ),
                  B.note ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(w.$t("：")) + e.toDisplayString(B.note),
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
                  e.toDisplayString(e.unref(Ye)(B.at)),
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
          Ku,
          e.toDisplayString(w.$t("没有变更记录")),
          1
          /* TEXT */
        ))
      ])
    ]));
  }
}), Gu = /* @__PURE__ */ de(Wu, [["__scopeId", "data-v-16692f6c"]]), Yu = ["aria-label"], Ju = ["aria-label"], Qu = {
  key: 0,
  class: "mm-td__loading"
}, Zu = {
  key: 1,
  class: "ss-note danger"
}, Xu = { class: "mm-td__head" }, xu = { class: "mm-td__meta" }, ep = {
  class: "mm-td__tabs",
  role: "tablist"
}, tp = ["aria-selected", "data-test", "onClick"], lp = ["aria-label"], np = { class: "mm-td__body" }, ap = {
  key: 0,
  class: "mm-td__dl"
}, op = { class: "pre" }, sp = { class: "pre" }, rp = { class: "mm-td__prog" }, ip = { class: "mm-td__log" }, cp = {
  key: 0,
  class: "ss-empty"
}, dp = {
  key: 1,
  class: "mm-tl"
}, mp = {
  key: 0,
  class: "mm-tl__note"
}, up = {
  key: 3,
  class: "mm-td__form",
  "data-test": "mm-form-progress"
}, pp = { class: "mm-td__range" }, vp = { class: "mm-td__status" }, kp = { class: "mm-tag brand" }, yp = { class: "ss-field" }, gp = ["placeholder"], fp = { class: "ss-actions" }, Np = ["disabled"], Vp = {
  key: 4,
  class: "mm-td__form",
  "data-test": "mm-form-complete"
}, Ep = { class: "ss-muted" }, $p = { class: "ss-field" }, bp = ["placeholder"], hp = { class: "ss-actions" }, _p = ["disabled"], Bp = {
  key: 5,
  class: "mm-td__form",
  "data-test": "mm-form-raise"
}, Sp = { class: "ss-muted" }, Dp = ["aria-label"], wp = ["value"], Cp = { class: "ss-field" }, Tp = ["placeholder"], Ip = { class: "ss-field" }, Mp = ["placeholder"], Ap = {
  key: 0,
  class: "ss-field"
}, jp = ["min"], zp = { class: "ss-actions" }, Lp = ["disabled"], Fp = {
  key: 0,
  class: "mm-td__foot"
}, Pp = ["disabled"], Up = ["disabled"], Op = ["disabled"], Rp = ["disabled"], qp = ["disabled"], Kp = /* @__PURE__ */ e.defineComponent({
  __name: "TaskDetailPanel",
  props: {
    taskId: {},
    refreshSeq: { default: 0 }
  },
  emits: ["close", "changed", "role"],
  setup(n, { emit: v }) {
    const l = n, p = v, E = [
      { key: "detail", title: t.t("详情") },
      { key: "progress", title: t.t("进度记录") },
      { key: "objection", title: t.t("异议与变更") }
    ], r = ge.useNotificationStore(), s = e.ref(null), o = e.ref(!1), c = e.ref(!1), N = e.ref(""), V = e.ref("detail"), g = e.ref(""), d = e.reactive({ percent: 0, note: "" }), $ = e.ref(""), _ = e.reactive({ target: "time", reason: "", suggestion: "", suggestedDue: "" }), k = e.computed(() => s.value?.task ?? null), i = e.computed(() => s.value?.can ?? {}), b = e.computed(() => !!k.value && Pe(k.value)), T = e.computed(() => !!(i.value.accept || i.value.object || i.value.progress || i.value.complete || i.value.change)), U = e.computed(() => [...k.value?.progressLog ?? []].sort((y, u) => u.at - y.at)), C = e.computed(() => i.value.object ? t.t("提出异议") : t.t("申请变更")), L = (y) => y === "done" ? "ok" : y === "in_progress" ? "brand" : y === "to_accept" ? "warn" : "";
    let I = 0, W = !1;
    e.onBeforeUnmount(() => {
      W = !0;
    });
    async function w(y) {
      const u = l.taskId;
      if (!u) return;
      const h = ++I;
      o.value = !0, N.value = "";
      try {
        const K = await Z("task.get", { id: u });
        if (W || h !== I || u !== l.taskId) return;
        s.value = K, p("role", Kl(K.task, ce.value?.me.person?.id, K.project?.ownerId, K.can)), y && (V.value = ql(K.task, K.can), g.value = "");
      } catch (K) {
        if (W || h !== I) return;
        N.value = ee.errorMessage(K), y && (s.value = null);
      } finally {
        !W && h === I && (o.value = !1);
      }
    }
    e.watch(() => l.taskId, () => {
      s.value = null, g.value = "", N.value = "", w(!0);
    }, { immediate: !0 }), e.watch(() => l.refreshSeq, () => {
      w(!1);
    });
    function F(y) {
      const u = k.value;
      u && (y === "progress" && Object.assign(d, { percent: Te(u.percent), note: "" }), y === "complete" && ($.value = ""), y === "raise" && Object.assign(_, { target: "time", reason: "", suggestion: "", suggestedDue: "" }), g.value = y);
    }
    async function B(y, u, h) {
      if (c.value) return;
      const K = l.taskId;
      c.value = !0, N.value = "";
      try {
        if (await Z(y, u), W) return;
        r.success(h), g.value = "", l.taskId === K ? await j() : p("changed");
      } catch (D) {
        !W && l.taskId === K && (N.value = ee.errorMessage(D));
      } finally {
        W || (c.value = !1);
      }
    }
    async function j() {
      await w(!1), p("changed");
    }
    function z() {
      return B("task.accept", { id: l.taskId }, t.t("已接收任务"));
    }
    function Q() {
      const y = Math.max(0, Math.min(100, Math.round(Number(d.percent) || 0)));
      return B("task.progress", { id: l.taskId, percent: y, note: d.note.trim(), status: "in_progress" }, t.t("进度已更新"));
    }
    function O() {
      return B("task.complete", { id: l.taskId, note: $.value.trim() || void 0 }, t.t("已标记完成，已通知任务负责人"));
    }
    function S() {
      const y = {
        id: l.taskId,
        target: _.target,
        reason: _.reason.trim(),
        suggestion: _.suggestion.trim()
      };
      return _.target === "time" && _.suggestedDue && (y.suggestedDue = _.suggestedDue), B("task.objection.raise", y, t.t("已提交，等待任务负责人复核")).then(() => {
        N.value || (V.value = "objection");
      });
    }
    return (y, u) => (e.openBlock(), e.createElementBlock("aside", {
      class: "mm-td",
      "aria-label": y.$t("任务详情"),
      "data-test": "mm-task-detail"
    }, [
      e.createElementVNode("button", {
        type: "button",
        class: "mm-td__close",
        "aria-label": y.$t("关闭"),
        "data-test": "mm-task-detail-close",
        onClick: u[0] || (u[0] = (h) => p("close"))
      }, [...u[18] || (u[18] = [
        e.createElementVNode(
          "i",
          { class: "ri-close-line" },
          null,
          -1
          /* CACHED */
        )
      ])], 8, Ju),
      o.value && !s.value ? (e.openBlock(), e.createElementBlock("p", Qu, [
        u[19] || (u[19] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(y.$t("加载中…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      N.value ? (e.openBlock(), e.createElementBlock("p", Zu, [
        u[20] || (u[20] = e.createElementVNode(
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
      s.value && k.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createElementVNode("header", Xu, [
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["mm-tag", e.unref(Yt)(k.value)]),
                "data-test": "mm-task-status"
              },
              e.toDisplayString(e.unref(Il)(k.value)),
              3
              /* TEXT, CLASS */
            ),
            e.createElementVNode(
              "h3",
              null,
              e.toDisplayString(k.value.title),
              1
              /* TEXT */
            ),
            e.createElementVNode("p", xu, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(k.value.deptName) + " · " + e.toDisplayString(k.value.assigneeName),
                1
                /* TEXT */
              ),
              u[21] || (u[21] = e.createElementVNode(
                "i",
                { "aria-hidden": "true" },
                "|",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(y.$t("任务负责人 {name}", { name: k.value.ownerName })),
                1
                /* TEXT */
              ),
              u[22] || (u[22] = e.createElementVNode(
                "i",
                { "aria-hidden": "true" },
                "|",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass({ bad: k.value.overdue })
                },
                [
                  e.createTextVNode(
                    e.toDisplayString(y.$t("截止 {d}", { d: e.unref(_t)(k.value.due) })),
                    1
                    /* TEXT */
                  ),
                  b.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(y.$t("（处理期间照常计时）")),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0),
                  k.value.overdue && k.value.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createTextVNode(
                        " · " + e.toDisplayString(y.$t("逾期 {n} 天", { n: k.value.overdueDays })),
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
          e.createElementVNode("nav", ep, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(E, (h) => e.createElementVNode("button", {
                key: h.key,
                type: "button",
                role: "tab",
                "aria-selected": V.value === h.key,
                class: e.normalizeClass({ on: V.value === h.key }),
                "data-test": `mm-td-tab-${h.key}`,
                onClick: (K) => V.value = h.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(h.title),
                  1
                  /* TEXT */
                ),
                h.key === "objection" && b.value ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  class: "mm-dot",
                  "aria-label": y.$t("有处理中的异议")
                }, null, 8, lp)) : e.createCommentVNode("v-if", !0)
              ], 10, tp)),
              64
              /* STABLE_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", np, [
            e.createCommentVNode(" 详情 "),
            V.value === "detail" ? (e.openBlock(), e.createElementBlock("dl", ap, [
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(y.$t("来源会议")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: u[1] || (u[1] = (h) => e.unref(Ee)({ kind: "meeting", id: k.value.meetingId }))
                  },
                  e.toDisplayString(k.value.meetingTitle || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(y.$t("所属项目")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: u[2] || (u[2] = (h) => e.unref(Ee)({ kind: "project", id: k.value.projectId }))
                  },
                  e.toDisplayString(k.value.projectName || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(y.$t("责任部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(We, {
                  name: k.value.assigneeName,
                  dept: k.value.deptName
                }, null, 8, ["name", "dept"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(y.$t("任务负责人")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(We, {
                  name: k.value.ownerName
                }, null, 8, ["name"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(y.$t("执行事项")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                op,
                e.toDisplayString(k.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(y.$t("交付标准")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                sp,
                e.toDisplayString(k.value.standard || "—"),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(y.$t("完成时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                {
                  class: e.normalizeClass({ bad: k.value.overdue })
                },
                [
                  e.createTextVNode(
                    e.toDisplayString(k.value.due || "—"),
                    1
                    /* TEXT */
                  ),
                  k.value.overdue && k.value.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(y.$t("（逾期 {n} 天）", { n: k.value.overdueDays })),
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
                e.toDisplayString(y.$t("当前进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", rp, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(["mm-bar", { bad: k.value.overdue }])
                  },
                  [
                    e.createElementVNode(
                      "b",
                      {
                        style: e.normalizeStyle({ width: `${e.unref(Te)(k.value.percent)}%` })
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
                  e.toDisplayString(e.unref(Te)(k.value.percent)) + "%",
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(y.$t("下发时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                null,
                e.toDisplayString(e.unref(Ie)(k.value.createdAt)),
                1
                /* TEXT */
              ),
              k.value.acceptedAt ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  e.createElementVNode(
                    "dt",
                    null,
                    e.toDisplayString(y.$t("接收时间")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(Ie)(k.value.acceptedAt)),
                    1
                    /* TEXT */
                  )
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0),
              k.value.doneAt ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 1 },
                [
                  e.createElementVNode(
                    "dt",
                    null,
                    e.toDisplayString(y.$t("完成于")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(Ie)(k.value.doneAt)),
                    1
                    /* TEXT */
                  )
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ])) : V.value === "progress" ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createCommentVNode(" 进度记录 "),
                e.createElementVNode("div", ip, [
                  U.value.length ? (e.openBlock(), e.createElementBlock("ol", dp, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(U.value, (h, K) => (e.openBlock(), e.createElementBlock("li", { key: K }, [
                        u[23] || (u[23] = e.createElementVNode(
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
                              e.toDisplayString(e.unref($t)(s.value.names, h.by, h.by)),
                              1
                              /* TEXT */
                            ),
                            e.createTextVNode(
                              " " + e.toDisplayString(y.$t("更新进度到 {n}%", { n: e.unref(Te)(h.percent) })) + " · ",
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-tag sm", L(h.status)])
                              },
                              e.toDisplayString(e.unref(Je)[h.status]),
                              3
                              /* TEXT, CLASS */
                            )
                          ]),
                          h.note ? (e.openBlock(), e.createElementBlock(
                            "p",
                            mp,
                            e.toDisplayString(h.note),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          e.createElementVNode(
                            "time",
                            null,
                            e.toDisplayString(e.unref(Ye)(h.at)),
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
                    cp,
                    e.toDisplayString(y.$t("还没有进度记录")),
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
                e.createVNode(Gu, {
                  task: k.value,
                  can: s.value.can,
                  names: s.value.names,
                  onChanged: j
                }, null, 8, ["task", "can", "names"])
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )),
            e.createCommentVNode(" 动作表单 "),
            g.value === "progress" ? (e.openBlock(), e.createElementBlock("section", up, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(y.$t("更新进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", pp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(y.$t("完成百分比")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": u[3] || (u[3] = (h) => d.percent = h),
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
                    d.percent,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": u[4] || (u[4] = (h) => d.percent = h),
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
                    d.percent,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                u[24] || (u[24] = e.createElementVNode(
                  "em",
                  null,
                  "%",
                  -1
                  /* CACHED */
                ))
              ]),
              e.createElementVNode("p", vp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(y.$t("状态")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  kp,
                  e.toDisplayString(e.unref(Je).in_progress),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(k.value.status === "not_started" ? y.$t("第一次更新进度后，任务从「未开始」变为「进行中」；做完了用「标记完成」") : y.$t("做完了用「标记完成」")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("label", yp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(y.$t("说明")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": u[5] || (u[5] = (h) => d.note = h),
                  rows: "3",
                  placeholder: y.$t("这周做了什么、遇到什么问题"),
                  "data-test": "mm-progress-note"
                }, null, 8, gp), [
                  [e.vModelText, d.note]
                ])
              ]),
              e.createElementVNode("div", fp, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: c.value,
                  "data-test": "mm-progress-submit",
                  onClick: Q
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
                    e.toDisplayString(y.$t("提交进度")),
                    1
                    /* TEXT */
                  )
                ], 8, Np),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: u[6] || (u[6] = (h) => g.value = "")
                  },
                  e.toDisplayString(y.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            g.value === "complete" ? (e.openBlock(), e.createElementBlock("section", Vp, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(y.$t("标记完成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                Ep,
                e.toDisplayString(y.$t("标记后通知任务负责人 {name}；完成后不能再改进度。", { name: k.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", $p, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(y.$t("完成说明（可选）")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": u[7] || (u[7] = (h) => $.value = h),
                  rows: "3",
                  placeholder: y.$t("交付物放在哪里、和交付标准的对照")
                }, null, 8, bp), [
                  [e.vModelText, $.value]
                ])
              ]),
              e.createElementVNode("div", hp, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: c.value,
                  "data-test": "mm-complete-submit",
                  onClick: O
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(c.value ? "ri-loader-4-line spin" : "ri-check-double-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(y.$t("确认完成")),
                    1
                    /* TEXT */
                  )
                ], 8, _p),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: u[8] || (u[8] = (h) => g.value = "")
                  },
                  e.toDisplayString(y.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            g.value === "raise" ? (e.openBlock(), e.createElementBlock("section", Bp, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(C.value),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                Sp,
                e.toDisplayString(y.$t("提交后由任务负责人 {name} 复核；处理期间任务照常计时，原截止日有效。", { name: k.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("div", {
                class: "mm-td__radios",
                role: "radiogroup",
                "aria-label": y.$t("分歧点")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(ft), (h, K) => (e.openBlock(), e.createElementBlock(
                    "label",
                    {
                      key: K,
                      class: e.normalizeClass({ on: _.target === K })
                    },
                    [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": u[9] || (u[9] = (D) => _.target = D),
                        type: "radio",
                        value: K
                      }, null, 8, wp), [
                        [e.vModelRadio, _.target]
                      ]),
                      e.createTextVNode(
                        e.toDisplayString(h),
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
              ], 8, Dp),
              e.createElementVNode("label", Cp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(y.$t("原因")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": u[10] || (u[10] = (h) => _.reason = h),
                  rows: "3",
                  placeholder: y.$t("为什么按原方案做不了"),
                  "data-test": "mm-raise-reason"
                }, null, 8, Tp), [
                  [e.vModelText, _.reason]
                ])
              ]),
              e.createElementVNode("label", Ip, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(y.$t("建议")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": u[11] || (u[11] = (h) => _.suggestion = h),
                  rows: "2",
                  placeholder: y.$t("你建议怎么调整"),
                  "data-test": "mm-raise-suggestion"
                }, null, 8, Mp), [
                  [e.vModelText, _.suggestion]
                ])
              ]),
              _.target === "time" ? (e.openBlock(), e.createElementBlock("label", Ap, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(y.$t("建议的新截止日")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": u[12] || (u[12] = (h) => _.suggestedDue = h),
                  type: "date",
                  min: e.unref(zl)(),
                  "data-test": "mm-raise-due"
                }, null, 8, jp), [
                  [e.vModelText, _.suggestedDue]
                ])
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", zp, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: c.value || !_.reason.trim() || !_.suggestion.trim(),
                  "data-test": "mm-raise-submit",
                  onClick: S
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(c.value ? "ri-loader-4-line spin" : "ri-send-plane-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(y.$t("提交")),
                    1
                    /* TEXT */
                  )
                ], 8, Lp),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: u[13] || (u[13] = (h) => g.value = "")
                  },
                  e.toDisplayString(y.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          T.value && !g.value ? (e.openBlock(), e.createElementBlock("footer", Fp, [
            i.value.accept ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              disabled: c.value,
              "data-test": "mm-task-accept",
              onClick: z
            }, [
              u[25] || (u[25] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-circle-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(y.$t("接收任务")),
                1
                /* TEXT */
              )
            ], 8, Pp)) : e.createCommentVNode("v-if", !0),
            i.value.object ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: c.value,
              "data-test": "mm-task-object",
              onClick: u[14] || (u[14] = (h) => F("raise"))
            }, [
              u[26] || (u[26] = e.createElementVNode(
                "i",
                { class: "ri-question-answer-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(y.$t("提出异议")),
                1
                /* TEXT */
              )
            ], 8, Up)) : e.createCommentVNode("v-if", !0),
            i.value.progress ? (e.openBlock(), e.createElementBlock("button", {
              key: 2,
              type: "button",
              class: "ss-btn primary",
              disabled: c.value,
              "data-test": "mm-task-progress",
              onClick: u[15] || (u[15] = (h) => F("progress"))
            }, [
              u[27] || (u[27] = e.createElementVNode(
                "i",
                { class: "ri-line-chart-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(y.$t("更新进度")),
                1
                /* TEXT */
              )
            ], 8, Op)) : e.createCommentVNode("v-if", !0),
            i.value.complete ? (e.openBlock(), e.createElementBlock("button", {
              key: 3,
              type: "button",
              class: "ss-btn",
              disabled: c.value,
              "data-test": "mm-task-complete",
              onClick: u[16] || (u[16] = (h) => F("complete"))
            }, [
              u[28] || (u[28] = e.createElementVNode(
                "i",
                { class: "ri-check-double-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(y.$t("标记完成")),
                1
                /* TEXT */
              )
            ], 8, Rp)) : e.createCommentVNode("v-if", !0),
            i.value.change ? (e.openBlock(), e.createElementBlock("button", {
              key: 4,
              type: "button",
              class: "ss-btn ghost",
              disabled: c.value,
              "data-test": "mm-task-change",
              onClick: u[17] || (u[17] = (h) => F("raise"))
            }, [
              u[29] || (u[29] = e.createElementVNode(
                "i",
                { class: "ri-edit-2-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(y.$t("申请变更")),
                1
                /* TEXT */
              )
            ], 8, qp)) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 8, Yu));
  }
}), Hp = /* @__PURE__ */ de(Kp, [["__scopeId", "data-v-960b84a7"]]), Wp = {
  class: "mm-tasks",
  "data-test": "mm-tasks-tab"
}, Gp = { class: "mm-pagehead" }, Yp = { class: "mm-search" }, Jp = ["placeholder", "aria-label"], Qp = {
  key: 0,
  class: "mm-banner",
  "data-test": "mm-plan-banner"
}, Zp = { class: "mm-banner__n" }, Xp = { class: "mm-banner__text" }, xp = {
  key: 1,
  class: "ss-note danger"
}, ev = { class: "mm-tasks__main" }, tv = { class: "mm-tasks__bar" }, lv = ["aria-label"], nv = ["aria-selected", "title", "data-test", "onClick"], av = { class: "mm-select" }, ov = { value: "status" }, sv = { value: "project" }, rv = { value: "dept" }, iv = { class: "mm-select" }, cv = { value: "" }, dv = ["value"], mv = ["disabled", "aria-label", "title"], uv = /* @__PURE__ */ e.defineComponent({
  __name: "TasksTab",
  emits: ["role"],
  setup(n, { expose: v, emit: l }) {
    const p = [
      { key: "received", title: t.t("我接收的"), hint: t.t("下发给我的部门、由我接收和执行的任务") },
      { key: "assigned", title: t.t("我分派的"), hint: t.t("我作为任务负责人确认下发的任务") },
      { key: "all", title: t.t("全部任务"), hint: t.t("我参与的项目里的全部任务") }
    ], E = {
      received: t.t("没有下发给你的任务"),
      all: t.t("你参与的项目里还没有任务"),
      assigned: t.t("你还没有下发过任务")
    }, r = e.ref("all"), s = e.ref("status"), o = e.ref(""), c = e.ref(""), N = e.ref([]), V = e.ref([]), g = e.ref([]), d = e.ref(""), $ = e.ref(0), _ = e.ref(!1), k = e.ref(""), i = l, b = e.computed(() => jl(N.value, c.value)), T = e.computed(() => {
      const S = g.value[0];
      if (!S) return "";
      const y = [S.title, S.subtitle].filter(Boolean).join(" · ");
      return g.value.length > 1 ? t.t("{line} 等 {n} 份", { line: y, n: g.value.length }) : y;
    });
    let U = 0;
    async function C() {
      const S = ++U;
      _.value = !0;
      try {
        const y = await Z("task.list", { view: r.value, projectId: o.value || void 0 });
        if (S !== U) return;
        N.value = Array.isArray(y) ? y : [], k.value = "";
      } catch (y) {
        S === U && (k.value = ee.errorMessage(y));
      } finally {
        S === U && (_.value = !1);
      }
    }
    async function L() {
      const [S, y] = await Promise.allSettled([
        Z("project.list", {}),
        Z("home.get")
      ]);
      S.status === "fulfilled" && Array.isArray(S.value) && (V.value = S.value.map((u) => ({ id: u.id, name: u.name }))), y.status === "fulfilled" && (g.value = (y.value?.todos ?? []).filter((u) => u.type === "confirm_plan"));
    }
    async function I() {
      $.value += 1, await Promise.all([C(), L()]);
    }
    e.watch([r, o], () => {
      C();
    });
    function W(S) {
      at.value = S, i("role", S);
    }
    e.watch(d, (S) => {
      S || W("");
    });
    function w() {
      const S = Se.value;
      if (S.tab !== "tasks" || S.link?.kind !== "task") return;
      const y = S.link.id;
      d.value = y, c.value = "", !N.value.some((u) => u.id === y) && (r.value !== "all" || o.value) && (r.value = "all", o.value = "");
    }
    e.watch(() => Se.value.seq, w);
    let F = null, B = null, j = 0;
    function z() {
      F && clearTimeout(F), F = setTimeout(() => {
        F = null, j = Date.now(), I();
      }, 250);
    }
    function Q() {
      F || Date.now() - j < 800 || z();
    }
    v({ refresh: Q });
    let O = !1;
    return e.onMounted(async () => {
      w(), j = Date.now(), await I(), !O && (w(), B = Ae((S) => {
        S.type !== "changed" || !["all", "task", "meeting", "project", "org"].includes(S.scope) || z();
      }));
    }), e.onBeforeUnmount(() => {
      O = !0, B?.(), B = null, F && clearTimeout(F), at.value = "";
    }), (S, y) => (e.openBlock(), e.createElementBlock("div", Wp, [
      e.createElementVNode("header", Gp, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(S.$t("任务")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(S.$t("会议决议拆出的任务，在这里接收、跟进、处理异议")),
          1
          /* TEXT */
        ),
        y[7] || (y[7] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", Yp, [
          y[6] || (y[6] = e.createElementVNode(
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
            "onUpdate:modelValue": y[0] || (y[0] = (u) => c.value = u),
            type: "search",
            placeholder: S.$t("搜索任务"),
            "aria-label": S.$t("搜索任务"),
            "data-test": "mm-tasks-search"
          }, null, 8, Jp), [
            [e.vModelText, c.value]
          ])
        ])
      ]),
      g.value.length ? (e.openBlock(), e.createElementBlock("section", Qp, [
        e.createElementVNode(
          "span",
          Zp,
          e.toDisplayString(g.value.length),
          1
          /* TEXT */
        ),
        e.createElementVNode("div", Xp, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(S.$t("{n} 份执行方案待你确认", { n: g.value.length })),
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
            onClick: y[1] || (y[1] = (u) => e.unref(Ee)(g.value[0].link))
          },
          e.toDisplayString(S.$t("去确认方案")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      k.value ? (e.openBlock(), e.createElementBlock("p", xp, [
        y[8] || (y[8] = e.createElementVNode(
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
      e.createElementVNode(
        "section",
        {
          class: e.normalizeClass(["mm-tasks__card", { split: !!d.value }])
        },
        [
          e.createElementVNode("div", ev, [
            e.createElementVNode("div", tv, [
              e.createElementVNode("div", {
                class: "mm-seg",
                role: "tablist",
                "aria-label": S.$t("任务视图")
              }, [
                (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(p, (u) => e.createElementVNode("button", {
                    key: u.key,
                    type: "button",
                    role: "tab",
                    "aria-selected": r.value === u.key,
                    class: e.normalizeClass({ on: r.value === u.key }),
                    title: u.hint,
                    "data-test": `mm-tasks-view-${u.key}`,
                    onClick: (h) => r.value = u.key
                  }, e.toDisplayString(u.title), 11, nv)),
                  64
                  /* STABLE_FRAGMENT */
                ))
              ], 8, lv),
              e.createElementVNode("label", av, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(S.$t("分组：")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "select",
                  {
                    "onUpdate:modelValue": y[2] || (y[2] = (u) => s.value = u),
                    "data-test": "mm-tasks-groupby"
                  },
                  [
                    e.createElementVNode(
                      "option",
                      ov,
                      e.toDisplayString(S.$t("状态")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "option",
                      sv,
                      e.toDisplayString(S.$t("项目")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "option",
                      rv,
                      e.toDisplayString(S.$t("部门")),
                      1
                      /* TEXT */
                    )
                  ],
                  512
                  /* NEED_PATCH */
                ), [
                  [e.vModelSelect, s.value]
                ]),
                y[9] || (y[9] = e.createElementVNode(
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
              e.createElementVNode("label", iv, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(S.$t("项目：")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "select",
                  {
                    "onUpdate:modelValue": y[3] || (y[3] = (u) => o.value = u),
                    "data-test": "mm-tasks-project"
                  },
                  [
                    e.createElementVNode(
                      "option",
                      cv,
                      e.toDisplayString(S.$t("全部")),
                      1
                      /* TEXT */
                    ),
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(V.value, (u) => (e.openBlock(), e.createElementBlock("option", {
                        key: u.id,
                        value: u.id
                      }, e.toDisplayString(u.name), 9, dv))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ],
                  512
                  /* NEED_PATCH */
                ), [
                  [e.vModelSelect, o.value]
                ]),
                y[10] || (y[10] = e.createElementVNode(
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
              y[11] || (y[11] = e.createElementVNode(
                "span",
                { class: "grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-icon-btn",
                disabled: _.value,
                "aria-label": S.$t("刷新"),
                title: S.$t("刷新"),
                onClick: I
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(_.value ? "ri-loader-4-line spin" : "ri-refresh-line")
                  },
                  null,
                  2
                  /* CLASS */
                )
              ], 8, mv)
            ]),
            e.createVNode(xt, {
              tasks: b.value,
              "group-by": s.value,
              "selected-id": d.value,
              "empty-text": _.value ? S.$t("加载中…") : c.value ? S.$t("没有匹配「{q}」的任务", { q: c.value }) : E[r.value],
              onSelect: y[4] || (y[4] = (u) => d.value = u.id)
            }, null, 8, ["tasks", "group-by", "selected-id", "empty-text"])
          ]),
          d.value ? (e.openBlock(), e.createBlock(Hp, {
            key: d.value,
            "task-id": d.value,
            "refresh-seq": $.value,
            onClose: y[5] || (y[5] = (u) => d.value = ""),
            onChanged: I,
            onRole: W
          }, null, 8, ["task-id", "refresh-seq"])) : e.createCommentVNode("v-if", !0)
        ],
        2
        /* CLASS */
      )
    ]));
  }
}), pv = /* @__PURE__ */ de(uv, [["__scopeId", "data-v-6a0cb0ba"]]), vv = {
  class: "mm-rv",
  "data-test": "mm-report-view"
}, kv = { class: "mm-rv__head" }, yv = { class: "mm-rv__meta" }, gv = { key: 0 }, fv = { key: 1 }, Nv = {
  key: 2,
  class: "ok"
}, Vv = ["aria-label"], Ev = { key: 0 }, $v = { class: "mm-rv__hint" }, bv = ["innerHTML"], hv = /* @__PURE__ */ e.defineComponent({
  __name: "ReportView",
  props: {
    report: {},
    approverName: {}
  },
  setup(n) {
    const v = n, l = e.computed(() => v.report.stats ?? { total: 0, done: 0, cancelled: 0, overdue: 0, onTime: 0, late: 0, completionRate: 0 }), p = e.computed(() => pt.renderMarkdown(v.report.markdown || ""));
    return (E, r) => (e.openBlock(), e.createElementBlock("article", vv, [
      e.createElementVNode("header", kv, [
        e.createElementVNode("div", yv, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(n.report.kind === "summary" ? E.$t("项目总结报告") : E.$t("进度汇总报告")),
            1
            /* TEXT */
          ),
          n.report.periodFrom && n.report.periodTo ? (e.openBlock(), e.createElementBlock(
            "span",
            gv,
            e.toDisplayString(E.$t("统计区间 {a} ~ {b}", { a: e.unref(Nt)(n.report.periodFrom), b: e.unref(Nt)(n.report.periodTo) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(E.$t("生成于 {t}", { t: e.unref(Ie)(n.report.generatedAt) })),
            1
            /* TEXT */
          ),
          n.report.editedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            fv,
            e.toDisplayString(E.$t("修改于 {t}", { t: e.unref(Ie)(n.report.editedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          n.report.approvedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            Nv,
            e.toDisplayString(E.$t("{who} 于 {t} 审核通过", { who: n.approverName || "—", t: e.unref(Ie)(n.report.approvedAt) })),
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
              e.toDisplayString(e.unref(Te)(l.value.completionRate)) + "%",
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
          l.value.cancelled ? (e.openBlock(), e.createElementBlock("li", Ev, [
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
        ], 8, Vv),
        e.createElementVNode("p", $v, [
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
        innerHTML: p.value
      }, null, 8, bv)
    ]));
  }
}), el = /* @__PURE__ */ de(hv, [["__scopeId", "data-v-776da457"]]), _v = {
  class: "mm-prp",
  "data-test": "mm-project-reports"
}, Bv = { class: "mm-prp__bar" }, Sv = { class: "ss-muted" }, Dv = ["disabled"], wv = {
  key: 0,
  class: "ss-note warn"
}, Cv = {
  key: 1,
  class: "ss-note danger"
}, Tv = {
  key: 2,
  class: "ss-empty"
}, Iv = {
  key: 3,
  class: "mm-prp__split"
}, Mv = ["aria-label"], Av = ["aria-selected", "data-test", "onClick"], jv = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectReports",
  props: {
    project: {},
    focusReportId: { default: "" },
    canGenerate: { type: Boolean, default: !1 }
  },
  emits: ["changed"],
  setup(n, { emit: v }) {
    const l = n, p = v, E = ge.useNotificationStore(), r = e.ref(!1), s = e.ref(""), o = e.ref(0), c = e.ref(""), N = e.ref(null);
    let V = null;
    const g = e.computed(() => {
      const k = [...l.project.weeklyReports ?? []];
      return N.value && !k.some((i) => i.id === N.value.id) && k.push(N.value), k.sort((i, b) => b.generatedAt - i.generatedAt);
    }), d = e.computed(() => g.value.find((k) => k.id === c.value) ?? g.value[0] ?? null), $ = e.computed(() => ce.value?.settings.reportCycleDays ?? 7);
    e.watch(() => [l.project.id, l.focusReportId], () => {
      c.value = l.focusReportId && g.value.some((k) => k.id === l.focusReportId) ? l.focusReportId : "";
    }, { immediate: !0 }), e.watch(() => l.project.id, () => {
      N.value = null, s.value = "";
    });
    async function _() {
      r.value = !0, s.value = "", o.value = 0;
      const k = Date.now();
      V = setInterval(() => {
        o.value = Math.floor((Date.now() - k) / 1e3);
      }, 1e3);
      try {
        const i = await Z("project.report.generate", { id: l.project.id });
        i?.id && (N.value = i, c.value = i.id), E.success(t.t("进度报告已生成")), p("changed");
      } catch (i) {
        s.value = ee.errorMessage(i);
      } finally {
        r.value = !1, V && clearInterval(V), V = null;
      }
    }
    return e.onBeforeUnmount(() => {
      V && clearInterval(V);
    }), (k, i) => (e.openBlock(), e.createElementBlock("div", _v, [
      e.createElementVNode("div", Bv, [
        e.createElementVNode(
          "p",
          Sv,
          e.toDisplayString(n.canGenerate ? k.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人；项目负责人也可以现在手动生成一份。", { n: $.value }) : k.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人。", { n: $.value })),
          1
          /* TEXT */
        ),
        i[0] || (i[0] = e.createElementVNode(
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
          onClick: _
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
            e.toDisplayString(r.value ? k.$t("生成中… {s} 秒", { s: o.value }) : k.$t("生成一份进度报告")),
            1
            /* TEXT */
          )
        ], 8, Dv)) : e.createCommentVNode("v-if", !0)
      ]),
      r.value && o.value > 60 ? (e.openBlock(), e.createElementBlock("p", wv, [
        i[1] || (i[1] = e.createElementVNode(
          "i",
          { class: "ri-time-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(k.$t("比平时慢，模型还在写叙述；数字已由系统算好，模型不可用时会用模板兜底。")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      s.value ? (e.openBlock(), e.createElementBlock("p", Cv, [
        i[2] || (i[2] = e.createElementVNode(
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
      g.value.length ? (e.openBlock(), e.createElementBlock("div", Iv, [
        e.createElementVNode("ul", {
          class: "mm-prp__list",
          role: "listbox",
          "aria-label": k.$t("进度报告列表")
        }, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(g.value, (b) => (e.openBlock(), e.createElementBlock("li", {
              key: b.id
            }, [
              e.createElementVNode("button", {
                type: "button",
                role: "option",
                "aria-selected": b.id === c.value,
                class: e.normalizeClass({ on: b.id === c.value }),
                "data-test": `mm-report-${b.id}`,
                onClick: (T) => c.value = b.id
              }, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(b.periodFrom && b.periodTo ? `${e.unref(Et)(b.periodFrom)} ~ ${e.unref(Et)(b.periodTo)}` : e.unref(Ie)(b.generatedAt)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(k.$t("完成率 {p}% · 逾期 {n}", { p: e.unref(Te)(b.stats?.completionRate), n: b.stats?.overdue ?? 0 })),
                  1
                  /* TEXT */
                )
              ], 10, Av)
            ]))),
            128
            /* KEYED_FRAGMENT */
          ))
        ], 8, Mv),
        d.value ? (e.openBlock(), e.createBlock(el, {
          key: 0,
          report: d.value
        }, null, 8, ["report"])) : e.createCommentVNode("v-if", !0)
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        Tv,
        e.toDisplayString(k.$t("还没有进度报告")),
        1
        /* TEXT */
      ))
    ]));
  }
}), zv = /* @__PURE__ */ de(jv, [["__scopeId", "data-v-27c1c06c"]]), Lv = {
  class: "mm-psm",
  "data-test": "mm-project-summary"
}, Fv = {
  key: 0,
  class: "ss-note danger"
}, Pv = {
  key: 1,
  class: "ss-empty"
}, Uv = {
  key: 0,
  class: "mm-psm__wait",
  "data-test": "mm-summary-waiting"
}, Ov = {
  key: 1,
  class: "mm-psm__wait failed",
  "data-test": "mm-summary-missing"
}, Rv = ["disabled"], qv = {
  key: 0,
  class: "ss-note info"
}, Kv = {
  key: 1,
  class: "mm-psm__bar"
}, Hv = { class: "ss-muted" }, Wv = ["disabled"], Gv = ["disabled"], Yv = ["disabled"], Jv = { class: "ss-muted" }, Qv = ["disabled"], Zv = ["disabled"], Xv = {
  key: 2,
  class: "ss-note info"
}, xv = {
  key: 3,
  class: "ss-note ok"
}, ek = ["aria-label"], tk = /* @__PURE__ */ e.defineComponent({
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
    const l = n, p = v, E = De.useDialog(), r = ge.useNotificationStore(), s = e.ref(!1), o = e.ref(""), c = e.ref(""), N = e.ref(!1), V = e.ref(""), g = e.ref(Date.now());
    let d = null;
    const $ = e.computed(() => l.project.summary ?? null), _ = e.computed(() => l.members?.find((L) => L.id === $.value?.approvedBy)?.name || ""), k = e.computed(() => {
      const L = l.project.closeCheck?.at, I = L ? Math.max(0, Math.floor((g.value - L) / 1e3)) : 0;
      return L ? I > 300 ? t.t("已经 {m} 分钟了，比平时慢；可以点「重新生成」再试一次", { m: Math.floor(I / 60) }) : t.t("已用时 {s} 秒；生成完会自动显示在这里", { s: I }) : t.t("生成完会自动显示在这里");
    });
    e.watch(() => l.project.id, () => {
      N.value = !1, c.value = "";
    }), e.onMounted(() => {
      d = setInterval(() => {
        g.value = Date.now();
      }, 1e3);
    }), e.onBeforeUnmount(() => {
      d && clearInterval(d);
    });
    async function i(L, I, W, w) {
      s.value = !0, o.value = L, c.value = "";
      try {
        return await Z(I, W), r.success(w), p("changed"), !0;
      } catch (F) {
        return c.value = ee.errorMessage(F), !1;
      } finally {
        s.value = !1, o.value = "";
      }
    }
    function b() {
      V.value = $.value?.markdown ?? "", N.value = !0;
    }
    async function T() {
      await i("save", "project.summary.save", { id: l.project.id, markdown: V.value }, t.t("总结报告已保存")) && (N.value = !1);
    }
    async function U(L) {
      L && !await E.confirm({
        title: t.t("重新生成总结报告"),
        message: $.value?.editedAt ? t.t("重新生成会覆盖你在线修改过的内容，确定吗？") : t.t("按当前项目数据重新生成一份总结报告？"),
        danger: !!$.value?.editedAt
      }) || await i("regen", "project.summary.regenerate", { id: l.project.id }, t.t("总结报告已重新生成"));
    }
    async function C() {
      await E.confirm({
        title: t.t("审核通过并归档"),
        message: t.t("归档后项目全部只读、不能重新激活，并通知全部项目成员。确定审核通过吗？"),
        confirmLabel: t.t("通过并归档")
      }) && await i("approve", "project.summary.approve", { id: l.project.id }, t.t("项目已归档"));
    }
    return (L, I) => (e.openBlock(), e.createElementBlock("div", Lv, [
      c.value ? (e.openBlock(), e.createElementBlock("p", Fv, [
        I[4] || (I[4] = e.createElementVNode(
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
      n.project.status === "active" ? (e.openBlock(), e.createElementBlock(
        "p",
        Pv,
        e.toDisplayString(L.$t("项目还在进行中。项目负责人「发起结项」且检查通过后，AI 会在这里生成项目总结报告（概况、关键决策、任务按期 / 延期完成情况、变更与裁决记录），审核通过后归档。")),
        1
        /* TEXT */
      )) : $.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          n.generating ? (e.openBlock(), e.createElementBlock("p", qv, [
            I[8] || (I[8] = e.createElementVNode(
              "i",
              { class: "ri-loader-4-line spin" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(L.$t("AI 正在重新生成总结报告，生成完会自动刷新")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          n.project.status === "closing" && n.can.reviewSummary ? (e.openBlock(), e.createElementBlock("div", Kv, [
            N.value ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createElementVNode(
                  "p",
                  Jv,
                  e.toDisplayString(L.$t("直接改 Markdown 正文；统计数字以系统计算为准，不随正文修改。")),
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
                  disabled: s.value,
                  onClick: I[2] || (I[2] = (W) => N.value = !1)
                }, e.toDisplayString(L.$t("取消")), 9, Qv),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: s.value || !V.value.trim(),
                  "data-test": "mm-summary-save",
                  onClick: T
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
                    e.toDisplayString(L.$t("保存修改")),
                    1
                    /* TEXT */
                  )
                ], 8, Zv)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  Hv,
                  e.toDisplayString(L.$t("看一遍总结，需要的话在线修改；审核通过后项目归档，全部只读，并通知项目成员。")),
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
                  disabled: s.value || n.generating,
                  "data-test": "mm-summary-edit",
                  onClick: b
                }, [
                  I[9] || (I[9] = e.createElementVNode(
                    "i",
                    { class: "ri-edit-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(L.$t("在线修改")),
                    1
                    /* TEXT */
                  )
                ], 8, Wv),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm",
                  disabled: s.value || n.generating,
                  "data-test": "mm-summary-regen",
                  onClick: I[1] || (I[1] = (W) => U(!0))
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(s.value && o.value === "regen" ? "ri-loader-4-line spin" : "ri-refresh-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(L.$t("重新生成")),
                    1
                    /* TEXT */
                  )
                ], 8, Gv),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: s.value || n.generating,
                  "data-test": "mm-summary-approve",
                  onClick: C
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(s.value && o.value === "approve" ? "ri-loader-4-line spin" : "ri-checkbox-circle-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(L.$t("审核通过并归档")),
                    1
                    /* TEXT */
                  )
                ], 8, Yv)
              ],
              64
              /* STABLE_FRAGMENT */
            ))
          ])) : n.project.status === "closing" ? (e.openBlock(), e.createElementBlock("p", Xv, [
            I[12] || (I[12] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(L.$t("总结报告待项目负责人审核，审核通过后项目归档。")),
              1
              /* TEXT */
            )
          ])) : n.project.status === "archived" ? (e.openBlock(), e.createElementBlock("p", xv, [
            I[13] || (I[13] = e.createElementVNode(
              "i",
              { class: "ri-archive-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(L.$t("项目已归档，全部内容只读。")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          N.value ? e.withDirectives((e.openBlock(), e.createElementBlock("textarea", {
            key: 4,
            "onUpdate:modelValue": I[3] || (I[3] = (W) => V.value = W),
            class: "mm-psm__editor",
            rows: "24",
            "aria-label": L.$t("总结报告正文"),
            "data-test": "mm-summary-editor"
          }, null, 8, ek)), [
            [e.vModelText, V.value]
          ]) : (e.openBlock(), e.createBlock(el, {
            key: 5,
            report: $.value,
            "approver-name": _.value
          }, null, 8, ["report", "approver-name"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          n.generating || s.value && o.value === "regen" ? (e.openBlock(), e.createElementBlock("div", Uv, [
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
                e.toDisplayString(L.$t("AI 正在生成项目总结报告…")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(k.value),
                1
                /* TEXT */
              )
            ])
          ])) : (e.openBlock(), e.createElementBlock("div", Ov, [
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
                e.toDisplayString(L.$t("总结报告还没有生成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(n.isOwner ? L.$t("上次生成可能没成功，点「重新生成」再试一次") : L.$t("等项目负责人重新生成")),
                1
                /* TEXT */
              )
            ]),
            n.isOwner ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn sm primary",
              disabled: s.value,
              "data-test": "mm-summary-regen-empty",
              onClick: I[0] || (I[0] = (W) => U(!1))
            }, [
              I[6] || (I[6] = e.createElementVNode(
                "i",
                { class: "ri-refresh-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(L.$t("重新生成")),
                1
                /* TEXT */
              )
            ], 8, Rv)) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      ))
    ]));
  }
}), lk = /* @__PURE__ */ de(tk, [["__scopeId", "data-v-a7ff6e93"]]), tl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/TModal.vue"];
if (!tl) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/TModal.vue");
const ct = tl.default, nk = { class: "mm-pp" }, ak = {
  key: 0,
  class: "mm-pp__chosen"
}, ok = ["aria-label", "onClick"], sk = { key: 1 }, rk = { class: "mm-pp__search" }, ik = ["placeholder"], ck = ["aria-multiselectable"], dk = { class: "mm-pp__dept" }, mk = ["aria-selected", "disabled", "data-test", "onClick"], uk = { key: 0 }, pk = {
  key: 1,
  class: "ri-check-line",
  "aria-hidden": "true"
}, vk = {
  key: 0,
  class: "mm-pp__empty"
}, kk = /* @__PURE__ */ e.defineComponent({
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
    const l = n, p = v, E = e.ref(""), r = e.computed(() => {
      const d = l.modelValue;
      return Array.isArray(d) ? d : d ? [d] : [];
    }), s = (d) => r.value.includes(d), o = (d) => l.depts.find(($) => $.id === d)?.name || "", c = e.computed(() => l.people.filter((d) => !d.left)), N = e.computed(() => r.value.map((d) => l.people.find(($) => $.id === d)).filter((d) => !!d)), V = e.computed(() => {
      const d = [], $ = /* @__PURE__ */ new Map();
      for (const _ of c.value) {
        if (!Dt(_, o(_.deptId), E.value)) continue;
        const k = $.get(_.deptId) ?? [];
        k.push(_), $.set(_.deptId, k);
      }
      for (const _ of l.depts) {
        const k = $.get(_.id);
        k?.length && d.push({ id: _.id, name: _.name, people: k }), $.delete(_.id);
      }
      for (const [_, k] of $) d.push({ id: _, name: o(_) || "—", people: k });
      return d;
    });
    function g(d) {
      if (!l.multiple) {
        p("update:modelValue", d);
        return;
      }
      if (s(d)) {
        if (l.locked?.includes(d)) return;
        p("update:modelValue", r.value.filter(($) => $ !== d));
      } else
        p("update:modelValue", [...r.value, d]);
    }
    return (d, $) => (e.openBlock(), e.createElementBlock("div", nk, [
      n.multiple && N.value.length ? (e.openBlock(), e.createElementBlock("div", ak, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(N.value, (_) => (e.openBlock(), e.createElementBlock("span", {
            key: _.id,
            class: "mm-pp__chip"
          }, [
            e.createElementVNode(
              "i",
              {
                style: e.normalizeStyle({ background: e.unref(pe)(_.name).color }),
                "aria-hidden": "true"
              },
              e.toDisplayString(e.unref(pe)(_.name).text),
              5
              /* TEXT, STYLE */
            ),
            e.createTextVNode(
              e.toDisplayString(_.name) + " ",
              1
              /* TEXT */
            ),
            n.locked?.includes(_.id) ? (e.openBlock(), e.createElementBlock(
              "em",
              sk,
              e.toDisplayString(n.lockedHint || ""),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              "aria-label": d.$t("移除 {name}", { name: _.name }),
              onClick: (k) => g(_.id)
            }, [...$[1] || ($[1] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, ok))
          ]))),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", rk, [
        $[2] || ($[2] = e.createElementVNode(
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
          "onUpdate:modelValue": $[0] || ($[0] = (_) => E.value = _),
          type: "search",
          placeholder: d.$t("搜索姓名、部门")
        }, null, 8, ik), [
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
          e.renderList(V.value, (_) => (e.openBlock(), e.createElementBlock("li", {
            key: _.id
          }, [
            e.createElementVNode(
              "p",
              dk,
              e.toDisplayString(_.name),
              1
              /* TEXT */
            ),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(_.people, (k) => (e.openBlock(), e.createElementBlock("button", {
                key: k.id,
                type: "button",
                role: "option",
                class: e.normalizeClass(["mm-pp__opt", { on: s(k.id) }]),
                "aria-selected": s(k.id),
                disabled: n.locked?.includes(k.id) && s(k.id),
                "data-test": `mm-pp-${k.id}`,
                onClick: (i) => g(k.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    style: e.normalizeStyle({ background: e.unref(pe)(k.name).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(pe)(k.name).text),
                  5
                  /* TEXT, STYLE */
                ),
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(k.name),
                  1
                  /* TEXT */
                ),
                k.title ? (e.openBlock(), e.createElementBlock(
                  "small",
                  uk,
                  e.toDisplayString(k.title),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                s(k.id) ? (e.openBlock(), e.createElementBlock("b", pk)) : e.createCommentVNode("v-if", !0)
              ], 10, mk))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]))),
          128
          /* KEYED_FRAGMENT */
        )),
        V.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "li",
          vk,
          e.toDisplayString(d.$t("没有匹配的人员")),
          1
          /* TEXT */
        ))
      ], 12, ck)
    ]));
  }
}), Fe = /* @__PURE__ */ de(kk, [["__scopeId", "data-v-60f28bb6"]]), yk = {
  class: "mm-pmd",
  "data-test": "mm-project-members"
}, gk = { class: "ss-muted" }, fk = {
  key: 0,
  class: "ss-muted"
}, Nk = {
  key: 1,
  class: "ss-note danger",
  "data-test": "mm-pm-error"
}, Vk = ["disabled"], Ek = /* @__PURE__ */ e.defineComponent({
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
    const l = n, p = v, E = e.ref([]), r = e.ref([]), s = e.ref([]), o = e.ref(!1), c = e.ref(""), N = e.computed(() => s.value.length !== l.memberIds.length || s.value.some((d) => !l.memberIds.includes(d))), V = e.computed(() => l.memberIds.filter((d) => !s.value.includes(d)).map((d) => E.value.find(($) => $.id === d)?.name || l.members?.find(($) => $.id === d)?.name || d));
    e.watch(() => l.open, async (d) => {
      if (d) {
        s.value = [...l.memberIds], c.value = "";
        try {
          const $ = await Z("people.list"), _ = (l.members ?? []).filter((k) => !($?.people ?? []).some((i) => i.id === k.id)).map((k) => ({ ...k, left: !1 }));
          E.value = [...$?.people ?? [], ..._], r.value = $?.depts ?? [];
        } catch ($) {
          c.value = ee.errorMessage($);
        }
      }
    }, { immediate: !0 });
    async function g() {
      o.value = !0, c.value = "";
      try {
        const d = [.../* @__PURE__ */ new Set([l.ownerId, ...s.value])], $ = await Z("project.members", { id: l.projectId, memberIds: d });
        p("saved", $);
      } catch (d) {
        c.value = ee.errorMessage(d);
      } finally {
        o.value = !1;
      }
    }
    return (d, $) => (e.openBlock(), e.createBlock(ct, {
      open: n.open,
      title: d.$t("编辑成员"),
      icon: "ri-team-line",
      size: "md",
      onClose: $[2] || ($[2] = (_) => p("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: $[1] || ($[1] = (_) => p("close"))
          },
          e.toDisplayString(d.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: o.value || !N.value,
          "data-test": "mm-pm-save",
          onClick: g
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
            e.toDisplayString(d.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, Vk)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", yk, [
          e.createElementVNode(
            "p",
            gk,
            e.toDisplayString(d.$t("项目负责人不能移除；成员还有未完成的待办或任务时也不能移除。")),
            1
            /* TEXT */
          ),
          e.createVNode(Fe, {
            modelValue: s.value,
            "onUpdate:modelValue": $[0] || ($[0] = (_) => s.value = _),
            people: E.value,
            depts: r.value,
            locked: [n.ownerId],
            "locked-hint": d.$t("负责人"),
            "max-height": 300
          }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"]),
          V.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            fk,
            e.toDisplayString(d.$t("将移除：{names}", { names: V.value.join(d.$t("、")) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          c.value ? (e.openBlock(), e.createElementBlock("p", Nk, [
            $[3] || ($[3] = e.createElementVNode(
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
}), $k = /* @__PURE__ */ de(Ek, [["__scopeId", "data-v-a1802897"]]), bk = {
  class: "mm-pd",
  "data-test": "mm-project-detail"
}, hk = {
  key: 0,
  class: "mm-pd__loading"
}, _k = {
  key: 1,
  class: "ss-note danger"
}, Bk = { class: "mm-pd__head" }, Sk = { class: "mm-pd__titlerow" }, Dk = ["aria-label"], wk = ["aria-current"], Ck = ["aria-label", "aria-expanded"], Tk = {
  key: 0,
  class: "mm-more__menu",
  role: "menu"
}, Ik = ["disabled"], Mk = ["disabled"], Ak = { class: "mm-pd__meta" }, jk = {
  key: 0,
  class: "mm-pd__desc"
}, zk = {
  key: 1,
  class: "mm-pd__fail",
  "data-test": "mm-close-fail"
}, Lk = ["aria-label"], Fk = { class: "ss-muted" }, Pk = { class: "mm-block-list" }, Uk = { class: "t" }, Ok = ["onClick"], Rk = {
  class: "mm-pd__stats",
  "data-test": "mm-project-stats"
}, qk = { class: "brand" }, Kk = {
  class: "mm-pd__tabs",
  role: "tablist"
}, Hk = ["aria-selected", "data-test", "onClick"], Wk = { key: 0 }, Gk = {
  key: 2,
  class: "mm-pd__ov"
}, Yk = { class: "mm-pd__ovl" }, Jk = {
  key: 0,
  class: "mm-pd__blockers",
  "data-test": "mm-close-blockers"
}, Qk = { class: "mm-block-list" }, Zk = ["title"], Xk = { key: 0 }, xk = ["data-test", "onClick"], ey = {
  key: 1,
  class: "ss-note ok"
}, ty = { class: "mm-pd__depts" }, ly = {
  key: 0,
  class: "ss-muted"
}, ny = { key: 1 }, ay = { class: "n" }, oy = { class: "mm-bar wide" }, sy = { class: "v" }, ry = { class: "mm-pd__ovr" }, iy = { class: "mm-pd__decisions" }, cy = {
  key: 0,
  class: "ss-muted"
}, dy = {
  key: 1,
  class: "mm-tl"
}, my = ["onClick"], uy = { class: "mm-pd__members" }, py = { class: "mm-avs" }, vy = ["title", "aria-label"], ky = { class: "mm-pd__list" }, yy = { class: "mm-pd__listbar" }, gy = { class: "ss-muted" }, fy = {
  key: 0,
  class: "ss-empty"
}, Ny = ["data-test", "onClick"], Vy = { class: "t" }, Ey = {
  key: 0,
  class: "mm-tag warn"
}, $y = { class: "mm-pd__list" }, by = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectDetail",
  props: {
    projectId: {},
    refreshSeq: { default: 0 },
    focus: { default: null }
  },
  emits: ["changed", "role"],
  setup(n, { emit: v }) {
    const l = n, p = v, E = De.useDialog(), r = ge.useNotificationStore(), s = e.ref(null), o = e.ref(!1), c = e.ref(!1), N = e.ref(""), V = e.ref("overview"), g = e.ref(""), d = e.ref(null), $ = e.ref(!1), _ = e.ref(!1), k = e.ref(!1), i = e.ref(null), b = e.computed(() => s.value?.project ?? null), T = e.computed(() => b.value ? Wl(b.value.status) : 0), U = e.computed(() => Lt(s.value?.closeBlockers)), C = e.computed(() => !!b.value && b.value.ownerId === ce.value?.me.person?.id), L = e.computed(() => [
      { key: "overview", title: t.t("概览"), count: void 0 },
      { key: "meetings", title: t.t("会议"), count: s.value?.meetings.length ?? 0 },
      { key: "tasks", title: t.t("任务"), count: s.value?.tasks.length ?? 0 },
      { key: "reports", title: t.t("进度报告"), count: b.value?.weeklyReports?.length ?? 0 },
      { key: "summary", title: t.t("总结报告"), count: void 0 }
    ]);
    function I(S) {
      return S === "failed" ? "bad" : S === "dispatched" || S === "ended" ? "ok" : S === "processing" ? "brand" : "warn";
    }
    let W = 0, w = !1;
    async function F() {
      const S = l.projectId;
      if (!S) return;
      const y = ++W;
      o.value = !0;
      try {
        const u = await Z("project.get", { id: S });
        if (w || y !== W || S !== l.projectId) return;
        s.value = u, p("role", Hl(u.project, ce.value?.me.person?.id)), N.value = "";
      } catch (u) {
        !w && y === W && (N.value = ee.errorMessage(u));
      } finally {
        !w && y === W && (o.value = !1);
      }
    }
    e.watch(() => l.projectId, () => {
      s.value = null, d.value = null, $.value = !1, _.value = !1, k.value = !1, g.value = "", V.value = "overview", F();
    }, { immediate: !0 }), e.watch(() => l.refreshSeq, () => {
      F();
    }), e.watch(() => l.focus?.seq, () => {
      l.focus && (V.value = l.focus.tab, g.value = l.focus.reportId || "");
    }, { immediate: !0 });
    async function B() {
      if (!b.value || c.value) return;
      const S = b.value.id;
      if (!(!await E.confirm({
        title: t.t("发起结项"),
        message: t.t("先检查：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。通过后项目进入「结项中」，不能再新建会议和任务，也不能撤回；AI 随后生成总结报告交你审核。"),
        confirmLabel: t.t("检查并结项")
      }) || w || l.projectId !== S)) {
        c.value = !0, N.value = "";
        try {
          const u = await Z("project.close", { id: S });
          if (w) return;
          if (l.projectId !== S) {
            p("changed");
            return;
          }
          u?.ok ? (d.value = null, r.success(t.t("结项检查通过，项目进入结项中，AI 正在生成总结报告")), V.value = "summary") : d.value = Lt(u?.items), await F(), p("changed");
        } catch (u) {
          !w && l.projectId === S && (N.value = ee.errorMessage(u));
        } finally {
          w || (c.value = !1);
        }
      }
    }
    async function j() {
      await F(), p("changed");
    }
    async function z() {
      _.value = !1, r.success(t.t("成员已更新")), await F(), p("changed");
    }
    function Q(S) {
      k.value = !1, p("changed"), S && Ee({ kind: "meeting", id: S });
    }
    function O(S) {
      $.value && i.value && !i.value.contains(S.target) && ($.value = !1);
    }
    return e.onMounted(() => document.addEventListener("click", O)), e.onBeforeUnmount(() => {
      w = !0, document.removeEventListener("click", O);
    }), (S, y) => (e.openBlock(), e.createElementBlock("section", bk, [
      o.value && !s.value ? (e.openBlock(), e.createElementBlock("p", hk, [
        y[8] || (y[8] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(S.$t("加载中…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      N.value ? (e.openBlock(), e.createElementBlock("p", _k, [
        y[9] || (y[9] = e.createElementVNode(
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
      s.value && b.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 顶部：名称 + 状态 + 进度条（sticky，滚动时始终可见） "),
          e.createElementVNode("header", Bk, [
            e.createElementVNode("div", Sk, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(b.value.name),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", e.unref(Gl)(b.value.status)]),
                  "data-test": "mm-project-status"
                },
                e.toDisplayString(e.unref(ot)[b.value.status]),
                3
                /* TEXT, CLASS */
              ),
              y[14] || (y[14] = e.createElementVNode(
                "span",
                { class: "grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ol", {
                class: "mm-steps",
                "aria-label": S.$t("项目状态")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(Jt), (u, h) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: u },
                    [
                      h > 0 ? (e.openBlock(), e.createElementBlock(
                        "li",
                        {
                          key: 0,
                          class: e.normalizeClass(["mm-steps__line", { done: h <= T.value }]),
                          "aria-hidden": "true"
                        },
                        null,
                        2
                        /* CLASS */
                      )) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("li", {
                        class: e.normalizeClass(["mm-steps__step", { done: h < T.value, on: h === T.value }]),
                        "aria-current": h === T.value ? "step" : void 0
                      }, [
                        y[10] || (y[10] = e.createElementVNode(
                          "i",
                          { "aria-hidden": "true" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(e.unref(ot)[u]),
                          1
                          /* TEXT */
                        )
                      ], 10, wk)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 8, Dk),
              e.createElementVNode(
                "div",
                {
                  ref_key: "moreEl",
                  ref: i,
                  class: "mm-more"
                },
                [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "mm-more__btn",
                    "aria-label": S.$t("更多"),
                    "aria-expanded": $.value,
                    "data-test": "mm-project-more",
                    onClick: y[0] || (y[0] = e.withModifiers((u) => $.value = !$.value, ["stop"]))
                  }, [...y[11] || (y[11] = [
                    e.createElementVNode(
                      "i",
                      { class: "ri-more-fill" },
                      null,
                      -1
                      /* CACHED */
                    )
                  ])], 8, Ck),
                  $.value ? (e.openBlock(), e.createElementBlock("div", Tk, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      disabled: !s.value.can.editMembers,
                      "data-test": "mm-project-edit-members",
                      onClick: y[1] || (y[1] = (u) => {
                        $.value = !1, _.value = !0;
                      })
                    }, [
                      y[12] || (y[12] = e.createElementVNode(
                        "i",
                        { class: "ri-team-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(S.$t("编辑成员")),
                        1
                        /* TEXT */
                      )
                    ], 8, Ik),
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      onClick: y[2] || (y[2] = (u) => {
                        $.value = !1, F();
                      })
                    }, [
                      y[13] || (y[13] = e.createElementVNode(
                        "i",
                        { class: "ri-refresh-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(S.$t("刷新")),
                        1
                        /* TEXT */
                      )
                    ])
                  ])) : e.createCommentVNode("v-if", !0)
                ],
                512
                /* NEED_PATCH */
              ),
              s.value.can.close && b.value.status === "active" ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn primary",
                disabled: c.value,
                "data-test": "mm-project-close",
                onClick: B
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(c.value ? "ri-loader-4-line spin" : "ri-flag-2-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(S.$t("发起结项")),
                  1
                  /* TEXT */
                )
              ], 8, Mk)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode(
              "p",
              Ak,
              e.toDisplayString(S.$t("负责人 {owner} · {n} 位成员 · {date} 创建", { owner: s.value.ownerName, n: s.value.members.length, date: e.unref(Nt)(b.value.createdAt) })),
              1
              /* TEXT */
            )
          ]),
          b.value.desc ? (e.openBlock(), e.createElementBlock(
            "p",
            jk,
            e.toDisplayString(b.value.desc),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 结项检查不通过：列出未完成事项 "),
          d.value ? (e.openBlock(), e.createElementBlock("section", zk, [
            e.createElementVNode("header", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(S.$t("结项检查未通过，还有 {n} 项未完成", { n: d.value.length })),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-x",
                "aria-label": S.$t("关闭"),
                onClick: y[3] || (y[3] = (u) => d.value = null)
              }, [...y[15] || (y[15] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-close-line" },
                  null,
                  -1
                  /* CACHED */
                )
              ])], 8, Lk)
            ]),
            e.createElementVNode(
              "p",
              Fk,
              e.toDisplayString(S.$t("结项要求：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("ul", Pk, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(d.value, (u) => (e.openBlock(), e.createElementBlock("li", {
                  key: `${u.kind}-${u.id}`
                }, [
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["mm-tag", e.unref(ze)(u, s.value.tasks, { canArbitrate: !!s.value.can.close }).tone])
                    },
                    e.toDisplayString(e.unref(ze)(u, s.value.tasks, { canArbitrate: !!s.value.can.close }).chip),
                    3
                    /* TEXT, CLASS */
                  ),
                  e.createElementVNode("span", Uk, [
                    e.createTextVNode(
                      e.toDisplayString(u.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "small",
                      null,
                      " · " + e.toDisplayString(u.reason),
                      1
                      /* TEXT */
                    )
                  ]),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    onClick: (h) => e.unref(Ee)(e.unref(ze)(u, s.value.tasks, { canArbitrate: !!s.value.can.close }).link)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(e.unref(ze)(u, s.value.tasks, { canArbitrate: !!s.value.can.close }).action) + " ",
                      1
                      /* TEXT */
                    ),
                    y[16] || (y[16] = e.createElementVNode(
                      "i",
                      { class: "ri-arrow-right-s-line" },
                      null,
                      -1
                      /* CACHED */
                    ))
                  ], 8, Ok)
                ]))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 5 个统计 "),
          e.createElementVNode("ul", Rk, [
            e.createElementVNode("li", null, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(S.$t("{n} 场", { n: s.value.stats.meetings })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(S.$t("会议")),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("li", null, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(s.value.stats.done) + " / " + e.toDisplayString(s.value.stats.total),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(S.$t("任务完成")),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode(
              "li",
              {
                class: e.normalizeClass({ bad: s.value.stats.overdue > 0 })
              },
              [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(s.value.stats.overdue),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(S.$t("逾期任务")),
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
                class: e.normalizeClass({ warn: s.value.stats.objections > 0 })
              },
              [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(s.value.stats.objections),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(S.$t("处理中异议")),
                  1
                  /* TEXT */
                )
              ],
              2
              /* CLASS */
            ),
            e.createElementVNode("li", qk, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(e.unref(Te)(s.value.stats.weekRate)) + "%",
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(S.$t("本周完成率")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("nav", Kk, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(L.value, (u) => (e.openBlock(), e.createElementBlock("button", {
                key: u.key,
                type: "button",
                role: "tab",
                "aria-selected": V.value === u.key,
                class: e.normalizeClass({ on: V.value === u.key }),
                "data-test": `mm-pd-tab-${u.key}`,
                onClick: (h) => V.value = u.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(u.title),
                  1
                  /* TEXT */
                ),
                u.count !== void 0 ? (e.openBlock(), e.createElementBlock(
                  "em",
                  Wk,
                  e.toDisplayString(u.count),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, Hk))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          e.createCommentVNode(" 概览 "),
          V.value === "overview" ? (e.openBlock(), e.createElementBlock("div", Gk, [
            e.createElementVNode("div", Yk, [
              b.value.status === "active" && U.value.length ? (e.openBlock(), e.createElementBlock("section", Jk, [
                e.createElementVNode(
                  "h4",
                  null,
                  e.toDisplayString(S.$t("结项前需处理 · {n} 项", { n: U.value.length })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("ul", Qk, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(U.value, (u) => (e.openBlock(), e.createElementBlock("li", {
                      key: `${u.kind}-${u.id}`
                    }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: e.normalizeClass(["mm-tag", e.unref(ze)(u, s.value.tasks, { canArbitrate: !!s.value.can.close }).tone])
                        },
                        e.toDisplayString(e.unref(ze)(u, s.value.tasks, { canArbitrate: !!s.value.can.close }).chip),
                        3
                        /* TEXT, CLASS */
                      ),
                      e.createElementVNode("span", {
                        class: "t",
                        title: u.reason ? `${u.title} · ${u.reason}` : u.title
                      }, [
                        e.createTextVNode(
                          e.toDisplayString(u.title),
                          1
                          /* TEXT */
                        ),
                        u.reason ? (e.openBlock(), e.createElementBlock(
                          "small",
                          Xk,
                          " · " + e.toDisplayString(u.reason),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ], 8, Zk),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-link",
                        "data-test": `mm-blocker-${u.id}`,
                        onClick: (h) => e.unref(Ee)(e.unref(ze)(u, s.value.tasks, { canArbitrate: !!s.value.can.close }).link)
                      }, [
                        e.createTextVNode(
                          e.toDisplayString(e.unref(ze)(u, s.value.tasks, { canArbitrate: !!s.value.can.close }).action) + " ",
                          1
                          /* TEXT */
                        ),
                        y[17] || (y[17] = e.createElementVNode(
                          "i",
                          { class: "ri-arrow-right-s-line" },
                          null,
                          -1
                          /* CACHED */
                        ))
                      ], 8, xk)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])) : b.value.status === "active" ? (e.openBlock(), e.createElementBlock("p", ey, [
                y[18] || (y[18] = e.createElementVNode(
                  "i",
                  { class: "ri-checkbox-circle-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(S.$t("会议、任务都已收尾，没有处理中的异议，可以发起结项。")),
                  1
                  /* TEXT */
                )
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("section", ty, [
                e.createElementVNode(
                  "h4",
                  null,
                  e.toDisplayString(S.$t("各部门任务进度")),
                  1
                  /* TEXT */
                ),
                s.value.deptProgress.length ? (e.openBlock(), e.createElementBlock("ul", ny, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(s.value.deptProgress, (u) => (e.openBlock(), e.createElementBlock("li", {
                      key: u.deptId
                    }, [
                      e.createElementVNode(
                        "span",
                        ay,
                        e.toDisplayString(u.name),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("i", oy, [
                        e.createElementVNode(
                          "b",
                          {
                            style: e.normalizeStyle({ width: `${e.unref(St)(u.done, u.total)}%` })
                          },
                          null,
                          4
                          /* STYLE */
                        )
                      ]),
                      e.createElementVNode(
                        "span",
                        sy,
                        e.toDisplayString(u.done) + "/" + e.toDisplayString(u.total),
                        1
                        /* TEXT */
                      )
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])) : (e.openBlock(), e.createElementBlock(
                  "p",
                  ly,
                  e.toDisplayString(S.$t("还没有任务")),
                  1
                  /* TEXT */
                ))
              ])
            ]),
            e.createElementVNode("div", ry, [
              e.createElementVNode("section", iy, [
                e.createElementVNode("h4", null, [
                  e.createTextVNode(
                    e.toDisplayString(S.$t("关键决策")) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(S.$t("来自会议纪要")),
                    1
                    /* TEXT */
                  )
                ]),
                s.value.decisions.length ? (e.openBlock(), e.createElementBlock("ol", dy, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(s.value.decisions, (u, h) => (e.openBlock(), e.createElementBlock("li", { key: h }, [
                      y[20] || (y[20] = e.createElementVNode(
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
                          e.toDisplayString(u.text),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode("time", null, [
                          e.createTextVNode(
                            e.toDisplayString(e.unref(Et)(u.at)),
                            1
                            /* TEXT */
                          ),
                          u.meetingTitle ? (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            { key: 0 },
                            [
                              y[19] || (y[19] = e.createTextVNode(
                                " · ",
                                -1
                                /* CACHED */
                              )),
                              u.meetingId ? (e.openBlock(), e.createElementBlock("button", {
                                key: 0,
                                type: "button",
                                class: "mm-linkish",
                                onClick: (K) => e.unref(Ee)({ kind: "meeting", id: u.meetingId })
                              }, e.toDisplayString(u.meetingTitle), 9, my)) : (e.openBlock(), e.createElementBlock(
                                e.Fragment,
                                { key: 1 },
                                [
                                  e.createTextVNode(
                                    e.toDisplayString(u.meetingTitle),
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
                  cy,
                  e.toDisplayString(S.$t("还没有定稿的决议")),
                  1
                  /* TEXT */
                ))
              ]),
              e.createElementVNode("section", uy, [
                e.createElementVNode("h4", null, [
                  e.createTextVNode(
                    e.toDisplayString(S.$t("成员")) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(s.value.members.length),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("div", py, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(s.value.members, (u) => (e.openBlock(), e.createElementBlock("i", {
                      key: u.id,
                      style: e.normalizeStyle({ background: e.unref(pe)(u.name).color }),
                      title: u.name,
                      "aria-label": u.name
                    }, e.toDisplayString(e.unref(pe)(u.name).text), 13, vy))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])
            ])
          ])) : V.value === "meetings" ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 3 },
            [
              e.createCommentVNode(" 会议 "),
              e.createElementVNode("div", ky, [
                e.createElementVNode("div", yy, [
                  e.createElementVNode(
                    "p",
                    gy,
                    e.toDisplayString(b.value.status === "active" ? S.$t("项目进行中才能新建会议。") : S.$t("项目已结项，不能再新建会议。")),
                    1
                    /* TEXT */
                  ),
                  y[22] || (y[22] = e.createElementVNode(
                    "span",
                    { class: "grow" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  s.value.can.createMeeting ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn primary sm",
                    "data-test": "mm-project-new-meeting",
                    onClick: y[4] || (y[4] = (u) => k.value = !0)
                  }, [
                    y[21] || (y[21] = e.createElementVNode(
                      "i",
                      { class: "ri-add-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(S.$t("新建会议")),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0)
                ]),
                s.value.meetings.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                  "p",
                  fy,
                  e.toDisplayString(S.$t("这个项目还没有会议")),
                  1
                  /* TEXT */
                )),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(s.value.meetings, (u) => (e.openBlock(), e.createElementBlock("button", {
                    key: u.id,
                    type: "button",
                    class: "mm-mrow",
                    "data-test": `mm-pd-meeting-${u.id}`,
                    onClick: (h) => e.unref(Ee)({ kind: "meeting", id: u.id })
                  }, [
                    e.createElementVNode("span", Vy, [
                      e.createElementVNode(
                        "strong",
                        null,
                        e.toDisplayString(u.title),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("small", null, [
                        e.createTextVNode(
                          e.toDisplayString(e.unref(Ie)(u.time)),
                          1
                          /* TEXT */
                        ),
                        u.confirmText ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(u.confirmText),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])
                    ]),
                    u.needsMe ? (e.openBlock(), e.createElementBlock(
                      "span",
                      Ey,
                      e.toDisplayString(S.$t("待你处理")),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", I(u.status)])
                      },
                      e.toDisplayString(e.unref(dt)[u.status] || u.status),
                      3
                      /* TEXT, CLASS */
                    ),
                    y[23] || (y[23] = e.createElementVNode(
                      "i",
                      {
                        class: "ri-arrow-right-s-line",
                        "aria-hidden": "true"
                      },
                      null,
                      -1
                      /* CACHED */
                    ))
                  ], 8, Ny))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ],
            2112
            /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
          )) : V.value === "tasks" ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 4 },
            [
              e.createCommentVNode(" 任务 "),
              e.createElementVNode("div", $y, [
                e.createVNode(xt, {
                  tasks: s.value.tasks,
                  "group-by": "status",
                  "empty-text": S.$t("这个项目还没有任务"),
                  onSelect: y[5] || (y[5] = (u) => e.unref(Ee)({ kind: "task", id: u.id }))
                }, null, 8, ["tasks", "empty-text"])
              ])
            ],
            2112
            /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
          )) : V.value === "reports" ? (e.openBlock(), e.createBlock(zv, {
            key: 5,
            project: b.value,
            "focus-report-id": g.value,
            "can-generate": s.value.can.generateReport ?? b.value.status !== "archived",
            onChanged: j
          }, null, 8, ["project", "focus-report-id", "can-generate"])) : (e.openBlock(), e.createBlock(lk, {
            key: 6,
            project: b.value,
            can: s.value.can,
            members: s.value.members,
            generating: !!s.value.summaryGenerating,
            "is-owner": C.value,
            onChanged: j
          }, null, 8, ["project", "can", "members", "generating", "is-owner"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      s.value && b.value ? (e.openBlock(), e.createBlock($k, {
        key: 3,
        open: _.value,
        "project-id": b.value.id,
        "owner-id": b.value.ownerId,
        "member-ids": b.value.memberIds,
        members: s.value.members,
        onClose: y[6] || (y[6] = (u) => _.value = !1),
        onSaved: z
      }, null, 8, ["open", "project-id", "owner-id", "member-ids", "members"])) : e.createCommentVNode("v-if", !0),
      s.value && b.value && k.value ? (e.openBlock(), e.createBlock(Xt, {
        key: 4,
        "project-id": b.value.id,
        onClose: y[7] || (y[7] = (u) => k.value = !1),
        onCreated: Q
      }, null, 8, ["project-id"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), hy = /* @__PURE__ */ de(by, [["__scopeId", "data-v-1cad72dc"]]), _y = {
  class: "mm-pcd",
  "data-test": "mm-project-create"
}, By = { class: "ss-field" }, Sy = ["placeholder"], Dy = { class: "ss-field" }, wy = ["placeholder"], Cy = { class: "mm-pcd__cols" }, Ty = { class: "mm-pcd__f" }, Iy = { class: "mm-pcd__f" }, My = { class: "ss-muted" }, Ay = {
  key: 0,
  class: "ss-note danger"
}, jy = ["disabled"], zy = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectCreateDialog",
  props: {
    open: { type: Boolean }
  },
  emits: ["close", "created"],
  setup(n, { emit: v }) {
    const l = n, p = v, E = e.ref([]), r = e.ref([]), s = e.ref(!1), o = e.ref(""), c = e.reactive({ name: "", desc: "", ownerId: "", memberIds: [] }), N = e.computed(() => [.../* @__PURE__ */ new Set([...c.ownerId ? [c.ownerId] : [], ...c.memberIds])]);
    e.watch(() => l.open, async (g) => {
      if (!g) return;
      const d = ce.value?.me.person?.id || "";
      Object.assign(c, { name: "", desc: "", ownerId: d, memberIds: d ? [d] : [] }), o.value = "";
      try {
        const $ = await Z("people.list");
        E.value = $?.people ?? [], r.value = $?.depts ?? [];
      } catch ($) {
        o.value = ee.errorMessage($);
      }
    }, { immediate: !0 }), e.watch(() => c.ownerId, (g) => {
      g && !c.memberIds.includes(g) && (c.memberIds = [g, ...c.memberIds]);
    });
    async function V() {
      s.value = !0, o.value = "";
      try {
        const g = await Z("project.create", { name: c.name.trim(), desc: c.desc.trim(), ownerId: c.ownerId, memberIds: N.value });
        p("created", g);
      } catch (g) {
        o.value = ee.errorMessage(g);
      } finally {
        s.value = !1;
      }
    }
    return (g, d) => (e.openBlock(), e.createBlock(ct, {
      open: n.open,
      title: g.$t("新建项目"),
      icon: "ri-folder-add-line",
      size: "lg",
      onClose: d[5] || (d[5] = ($) => p("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: d[4] || (d[4] = ($) => p("close"))
          },
          e.toDisplayString(g.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: s.value || !c.name.trim() || !c.ownerId,
          "data-test": "mm-pc-submit",
          onClick: V
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(s.value ? "ri-loader-4-line spin" : "ri-check-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(g.$t("创建项目")),
            1
            /* TEXT */
          )
        ], 8, jy)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", _y, [
          e.createElementVNode("label", By, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(g.$t("项目名称")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": d[0] || (d[0] = ($) => c.name = $),
              type: "text",
              maxlength: "60",
              placeholder: g.$t("如：A2 量产导入项目"),
              "data-test": "mm-pc-name"
            }, null, 8, Sy), [
              [e.vModelText, c.name]
            ])
          ]),
          e.createElementVNode("label", Dy, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(g.$t("项目说明")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("textarea", {
              "onUpdate:modelValue": d[1] || (d[1] = ($) => c.desc = $),
              rows: "3",
              placeholder: g.$t("项目目标、范围、关键节点"),
              "data-test": "mm-pc-desc"
            }, null, 8, wy), [
              [e.vModelText, c.desc]
            ])
          ]),
          e.createElementVNode("div", Cy, [
            e.createElementVNode("div", Ty, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(g.$t("项目负责人")),
                1
                /* TEXT */
              ),
              e.createVNode(Fe, {
                modelValue: c.ownerId,
                "onUpdate:modelValue": d[2] || (d[2] = ($) => c.ownerId = $),
                people: E.value,
                depts: r.value,
                multiple: !1,
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("div", Iy, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(g.$t("项目成员（{n} 人）", { n: N.value.length })),
                1
                /* TEXT */
              ),
              e.createVNode(Fe, {
                modelValue: c.memberIds,
                "onUpdate:modelValue": d[3] || (d[3] = ($) => c.memberIds = $),
                people: E.value,
                depts: r.value,
                locked: c.ownerId ? [c.ownerId] : [],
                "locked-hint": g.$t("负责人"),
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"])
            ])
          ]),
          e.createElementVNode(
            "p",
            My,
            e.toDisplayString(g.$t("项目负责人自动成为成员；之后会议的主持人、参会人、任务负责人和接收任务的部门负责人也会自动加入。")),
            1
            /* TEXT */
          ),
          o.value ? (e.openBlock(), e.createElementBlock("p", Ay, [
            d[6] || (d[6] = e.createElementVNode(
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
}), Ly = /* @__PURE__ */ de(zy, [["__scopeId", "data-v-ed67c1d7"]]), Fy = {
  class: "mm-projects",
  "data-test": "mm-projects-tab"
}, Py = { class: "mm-pagehead" }, Uy = {
  key: 0,
  class: "ss-note danger"
}, Oy = { class: "mm-projects__grid" }, Ry = { class: "mm-plist" }, qy = { class: "mm-search" }, Ky = ["placeholder", "aria-label"], Hy = ["aria-label"], Wy = ["aria-selected", "data-test", "onClick"], Gy = {
  key: 0,
  class: "mm-plist__empty"
}, Yy = {
  key: 1,
  class: "mm-plist__empty"
}, Jy = ["data-test", "onClick"], Qy = { class: "mm-pcard__top" }, Zy = {
  key: 0,
  class: "mm-pcard__over"
}, Xy = { class: "mm-pcard__bot" }, xy = { class: "mm-bar" }, eg = { class: "owner" }, tg = { class: "mm-plist__foot" }, lg = { class: "mm-projects__detail" }, ng = {
  key: 1,
  class: "mm-projects__none"
}, ag = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectsTab",
  emits: ["role"],
  setup(n, { expose: v, emit: l }) {
    const p = ["active", "closing", "archived"], E = {
      active: t.t("没有进行中的项目"),
      closing: t.t("没有结项中的项目"),
      archived: t.t("没有已归档的项目")
    }, r = ge.useNotificationStore(), s = e.ref([]), o = e.ref("active"), c = e.ref(""), N = e.ref(""), V = e.ref(0), g = e.ref(null), d = e.ref(!1), $ = e.ref(!1), _ = e.ref(""), k = l;
    function i(u) {
      at.value = u, k("role", u);
    }
    e.watch(N, (u) => {
      u || i("");
    });
    const b = e.computed(() => Object.fromEntries(p.map((u) => [u, s.value.filter((h) => h.status === u).length]))), T = e.computed(() => {
      const u = c.value.trim().toLowerCase();
      return s.value.filter((h) => h.status === o.value && (!u || `${h.name} ${h.ownerName}`.toLowerCase().includes(u)));
    }), U = (u) => typeof u.rate == "number" && Number.isFinite(u.rate) ? Te(u.rate) : St(u.done, u.total);
    async function C() {
      $.value = !0;
      try {
        const u = await Z("project.list", {});
        s.value = Array.isArray(u) ? u : [], _.value = "", I();
      } catch (u) {
        _.value = ee.errorMessage(u);
      } finally {
        $.value = !1;
      }
    }
    let L = !0;
    function I() {
      const u = s.value.find((h) => h.id === N.value);
      if (u) {
        u.status !== o.value && (o.value = u.status);
        return;
      }
      if (!(N.value && g.value)) {
        if (L && !b.value[o.value]) {
          const h = p.find((K) => b.value[K] > 0);
          h && (o.value = h);
        }
        L = !1, N.value = T.value[0]?.id ?? "";
      }
    }
    e.watch(o, () => {
      T.value.some((u) => u.id === N.value) || (N.value = T.value[0]?.id ?? "");
    });
    function W(u) {
      N.value = u, g.value = null;
    }
    async function w(u) {
      if (s.value.some((h) => h.id === u)) return u;
      for (const h of s.value)
        try {
          const K = await Z("project.get", { id: h.id });
          if (K?.project?.weeklyReports?.some((D) => D.id === u) || K?.project?.summary?.id === u) return h.id;
        } catch {
        }
      return "";
    }
    async function F() {
      const u = Se.value;
      if (u.tab !== "projects") return;
      const h = Yl(u.link);
      if (!h) return;
      let K = h.projectId || "", D = h.reportId;
      if (u.link?.kind === "report" && !u.link.anchor && (K = await w(u.link.id), K === u.link.id && (D = void 0)), !K) {
        r.warn(t.t("没找到要打开的项目或报告"));
        return;
      }
      const R = s.value.find((te) => te.id === K);
      R && (o.value = R.status), c.value = "", N.value = K, g.value = { tab: h.tab, reportId: D, seq: u.seq };
    }
    e.watch(() => Se.value.seq, () => {
      F();
    });
    async function B(u) {
      d.value = !1, r.success(t.t("项目已创建")), o.value = "active", c.value = "", await C(), u?.id && W(u.id);
    }
    let j = null, z = null, Q = 0;
    function O() {
      j && clearTimeout(j), j = setTimeout(() => {
        j = null, Q = Date.now(), C(), V.value += 1;
      }, 250);
    }
    function S() {
      j || Date.now() - Q < 800 || O();
    }
    v({ refresh: S });
    let y = !1;
    return e.onMounted(async () => {
      Q = Date.now(), await C(), !y && (await F(), !y && (z = Ae((u) => {
        u.type !== "changed" || !["all", "project", "task", "meeting", "org"].includes(u.scope) || O();
      })));
    }), e.onBeforeUnmount(() => {
      y = !0, z?.(), z = null, j && clearTimeout(j), at.value = "";
    }), (u, h) => (e.openBlock(), e.createElementBlock("div", Fy, [
      e.createElementVNode("header", Py, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(u.$t("项目")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(u.$t("汇总查看项目下的会议、任务和报告")),
          1
          /* TEXT */
        ),
        h[5] || (h[5] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.unref(ce)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: "ss-btn",
          "data-test": "mm-project-new",
          onClick: h[0] || (h[0] = (K) => d.value = !0)
        }, [
          h[4] || (h[4] = e.createElementVNode(
            "i",
            { class: "ri-add-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(u.$t("新建项目")),
            1
            /* TEXT */
          )
        ])) : e.createCommentVNode("v-if", !0)
      ]),
      _.value ? (e.openBlock(), e.createElementBlock("p", Uy, [
        h[6] || (h[6] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(_.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", Oy, [
        e.createElementVNode("aside", Ry, [
          e.createElementVNode("label", qy, [
            h[7] || (h[7] = e.createElementVNode(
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
              "onUpdate:modelValue": h[1] || (h[1] = (K) => c.value = K),
              type: "search",
              placeholder: u.$t("搜索项目"),
              "aria-label": u.$t("搜索项目"),
              "data-test": "mm-projects-search"
            }, null, 8, Ky), [
              [e.vModelText, c.value]
            ])
          ]),
          e.createElementVNode("div", {
            class: "mm-plist__filters",
            role: "tablist",
            "aria-label": u.$t("项目状态")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(p, (K) => e.createElementVNode("button", {
                key: K,
                type: "button",
                role: "tab",
                "aria-selected": o.value === K,
                class: e.normalizeClass({ on: o.value === K }),
                "data-test": `mm-projects-filter-${K}`,
                onClick: (D) => o.value = K
              }, [
                e.createTextVNode(
                  e.toDisplayString(e.unref(ot)[K]) + " ",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(b.value[K]),
                  1
                  /* TEXT */
                )
              ], 10, Wy)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, Hy),
          $.value && !s.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            Gy,
            e.toDisplayString(u.$t("加载中…")),
            1
            /* TEXT */
          )) : T.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            Yy,
            e.toDisplayString(c.value ? u.$t("没有匹配的项目") : E[o.value]),
            1
            /* TEXT */
          )),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(T.value, (K) => (e.openBlock(), e.createElementBlock("button", {
              key: K.id,
              type: "button",
              class: e.normalizeClass(["mm-pcard", { on: K.id === N.value }]),
              "data-test": `mm-project-card-${K.id}`,
              onClick: (D) => W(K.id)
            }, [
              e.createElementVNode("span", Qy, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(K.name),
                  1
                  /* TEXT */
                ),
                K.overdue > 0 ? (e.openBlock(), e.createElementBlock(
                  "span",
                  Zy,
                  e.toDisplayString(u.$t("逾期 {n}", { n: K.overdue })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("span", Xy, [
                e.createElementVNode("i", xy, [
                  e.createElementVNode(
                    "b",
                    {
                      style: e.normalizeStyle({ width: `${U(K)}%` })
                    },
                    null,
                    4
                    /* STYLE */
                  )
                ]),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(U(K)) + "%",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  eg,
                  e.toDisplayString(K.ownerName),
                  1
                  /* TEXT */
                )
              ])
            ], 10, Jy))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode(
            "p",
            tg,
            e.toDisplayString(u.$t("只显示你参与的项目")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", lg, [
          N.value ? (e.openBlock(), e.createBlock(hy, {
            key: 0,
            "project-id": N.value,
            "refresh-seq": V.value,
            focus: g.value,
            onChanged: C,
            onRole: i
          }, null, 8, ["project-id", "refresh-seq", "focus"])) : (e.openBlock(), e.createElementBlock("div", ng, [
            h[9] || (h[9] = e.createElementVNode(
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
              e.toDisplayString(s.value.length ? u.$t("选择左侧的一个项目查看详情") : u.$t("还没有你参与的项目")),
              1
              /* TEXT */
            ),
            !s.value.length && e.unref(ce)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              onClick: h[2] || (h[2] = (K) => d.value = !0)
            }, [
              h[8] || (h[8] = e.createElementVNode(
                "i",
                { class: "ri-add-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(u.$t("新建项目")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]))
        ])
      ]),
      e.createVNode(Ly, {
        open: d.value,
        onClose: h[3] || (h[3] = (K) => d.value = !1),
        onCreated: B
      }, null, 8, ["open"])
    ]));
  }
}), og = /* @__PURE__ */ de(ag, [["__scopeId", "data-v-0f0a7b72"]]), sg = {
  class: "mm-rec",
  "data-test": "mm-rec"
}, rg = { class: "mm-rec__tip" }, ig = {
  class: "mm-rec__script",
  "data-test": "mm-rec-script"
}, cg = { class: "mm-rec__bar" }, dg = ["disabled"], mg = {
  key: 0,
  class: "mm-rec__dot"
}, ug = { class: "mm-rec__meter" }, pg = {
  key: 0,
  class: "ss-note warn"
}, vg = ["src"], kg = {
  key: 2,
  class: "ss-note danger",
  "data-test": "mm-rec-error"
}, Pt = 10, yg = 15, gg = /* @__PURE__ */ e.defineComponent({
  __name: "VoiceRecorder",
  props: {
    script: {},
    disabled: { type: Boolean }
  },
  emits: ["recorded", "reset"],
  setup(n, { emit: v }) {
    const l = v, p = e.ref("idle"), E = e.ref(0), r = e.ref(0), s = e.ref(""), o = e.ref("");
    let c = null, N = null, V = [], g = null, d = 0, $ = null, _ = 0;
    function k() {
      g && (clearInterval(g), g = null), d && (cancelAnimationFrame(d), d = 0);
      try {
        c?.getTracks().forEach((C) => C.stop());
      } catch {
      }
      c = null;
      try {
        $?.close();
      } catch {
      }
      $ = null, r.value = 0;
    }
    function i() {
      for (const C of ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"])
        try {
          if (typeof MediaRecorder < "u" && MediaRecorder.isTypeSupported(C)) return C;
        } catch {
        }
      return "";
    }
    async function b() {
      s.value = "", o.value && (URL.revokeObjectURL(o.value), o.value = ""), l("reset");
      try {
        c = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !0, noiseSuppression: !1, autoGainControl: !0 } });
      } catch (L) {
        s.value = L?.name === "NotAllowedError" ? t.t("没有麦克风权限：请在系统设置 → 隐私与安全性 → 麦克风里允许本应用，或改用「导入录音文件」") : t.t("打不开麦克风：{p0}", { p0: L?.message || "-" }), k();
        return;
      }
      const C = i();
      try {
        N = C ? new MediaRecorder(c, { mimeType: C }) : new MediaRecorder(c);
      } catch (L) {
        s.value = t.t("这台电脑不支持录音：{p0}", { p0: L?.message || "-" }), k();
        return;
      }
      V = [], N.ondataavailable = (L) => {
        L.data && L.data.size && V.push(L.data);
      }, N.onstop = () => void U(N?.mimeType || C);
      try {
        $ = new AudioContext();
        const L = $.createAnalyser();
        L.fftSize = 1024, $.createMediaStreamSource(c).connect(L);
        const I = new Uint8Array(L.fftSize), W = () => {
          L.getByteTimeDomainData(I);
          let w = 0;
          for (const F of I) w = Math.max(w, Math.abs(F - 128));
          r.value = Math.min(100, Math.round(w / 128 * 140)), d = requestAnimationFrame(W);
        };
        W();
      } catch {
      }
      _ = Date.now(), E.value = 0, p.value = "recording", N.start(250), g = setInterval(() => {
        E.value = Math.floor((Date.now() - _) / 1e3), E.value >= yg && T();
      }, 200);
    }
    function T() {
      N && N.state !== "inactive" && N.stop(), g && (clearInterval(g), g = null);
    }
    async function U(C) {
      const L = Math.round((Date.now() - _) / 100) / 10;
      k(), p.value = "done", E.value = Math.round(L);
      const I = new Blob(V, { type: C || "audio/webm" });
      if (!I.size) {
        s.value = t.t("没有录到声音，请重录");
        return;
      }
      o.value = URL.createObjectURL(I);
      const W = new Uint8Array(await I.arrayBuffer());
      let w = "";
      for (let B = 0; B < W.length; B += 32768) w += String.fromCharCode(...W.subarray(B, B + 32768));
      const F = /ogg/.test(C) ? "ogg" : /mp4/.test(C) ? "m4a" : "webm";
      l("recorded", { data: btoa(w), ext: F, seconds: L });
    }
    return e.onBeforeUnmount(() => {
      try {
        N && N.state !== "inactive" && N.stop();
      } catch {
      }
      k(), o.value && URL.revokeObjectURL(o.value);
    }), (C, L) => (e.openBlock(), e.createElementBlock("div", sg, [
      e.createElementVNode(
        "p",
        rg,
        e.toDisplayString(C.$t("请在安静的地方，用平时开会说话的音量和语速，朗读下面这段话：")),
        1
        /* TEXT */
      ),
      e.createElementVNode(
        "blockquote",
        ig,
        e.toDisplayString(n.script),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", cg, [
        p.value !== "recording" ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: e.normalizeClass(["ss-btn", p.value === "idle" ? "primary" : ""]),
          disabled: n.disabled,
          "data-test": "mm-rec-start",
          onClick: b
        }, [
          L[0] || (L[0] = e.createElementVNode(
            "i",
            { class: "ri-mic-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(p.value === "idle" ? C.$t("开始录音") : C.$t("重录")),
            1
            /* TEXT */
          )
        ], 10, dg)) : (e.openBlock(), e.createElementBlock("button", {
          key: 1,
          type: "button",
          class: "ss-btn danger",
          "data-test": "mm-rec-stop",
          onClick: T
        }, [
          L[1] || (L[1] = e.createElementVNode(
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
            class: e.normalizeClass(["mm-rec__time", { live: p.value === "recording", short: E.value > 0 && E.value < Pt && p.value !== "recording" }])
          },
          [
            p.value === "recording" ? (e.openBlock(), e.createElementBlock("i", mg)) : e.createCommentVNode("v-if", !0),
            e.createTextVNode(
              e.toDisplayString(C.$t("{s} 秒", { s: E.value })),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        ),
        e.createElementVNode("i", ug, [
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
      p.value === "done" && E.value < Pt ? (e.openBlock(), e.createElementBlock("p", pg, [
        L[2] || (L[2] = e.createElementVNode(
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
      o.value ? (e.openBlock(), e.createElementBlock("audio", {
        key: 1,
        src: o.value,
        controls: "",
        class: "mm-rec__audio",
        "data-test": "mm-rec-preview"
      }, null, 8, vg)) : e.createCommentVNode("v-if", !0),
      s.value ? (e.openBlock(), e.createElementBlock("p", kg, [
        L[3] || (L[3] = e.createElementVNode(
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
      ])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), ll = /* @__PURE__ */ de(gg, [["__scopeId", "data-v-f9d93abd"]]), fg = {
  class: "mm-sv",
  "data-test": "mm-voiceprint"
}, Ng = { class: "mm-sp__head" }, Vg = { class: "ss-actions" }, Eg = ["disabled"], $g = ["disabled", "title"], bg = {
  key: 0,
  class: "ss-note warn"
}, hg = { class: "ss-muted mm-sv__tip" }, _g = {
  key: 2,
  class: "ss-note danger"
}, Bg = {
  class: "mm-sv__cov",
  "data-test": "mm-vp-coverage"
}, Sg = { class: "mm-sv__num" }, Dg = { class: "mm-sv__bar" }, wg = { class: "mm-bar" }, Cg = { class: "mm-sv__tools" }, Tg = {
  class: "mm-subtabs",
  role: "tablist"
}, Ig = ["aria-selected", "data-test", "onClick"], Mg = { class: "mm-search" }, Ag = ["placeholder", "aria-label"], jg = { class: "ss-table-wrap" }, zg = { class: "ss-table mm-sv__table" }, Lg = { class: "num" }, Fg = { key: 0 }, Pg = {
  colspan: "6",
  class: "mm-sv__empty"
}, Ug = ["data-test"], Og = ["data-test"], Rg = { class: "mm-sv__st" }, qg = ["title"], Kg = ["title", "data-test"], Hg = ["title", "data-test"], Wg = { class: "mono" }, Gg = ["data-test"], Yg = { class: "mono" }, Jg = { class: "num" }, Qg = ["disabled", "data-test", "onClick"], Zg = ["disabled", "onClick"], Xg = ["disabled", "data-test", "onClick"], xg = ["disabled", "data-test", "title", "onClick"], ef = ["disabled", "data-test", "onClick"], tf = ["disabled", "data-test", "onClick"], lf = ["disabled", "data-test", "onClick"], nf = ["disabled", "data-test", "onClick"], af = ["disabled", "data-test", "onClick"], of = ["onClick"], sf = { class: "mm-sv__foot" }, rf = ["aria-label"], cf = ["disabled", "aria-label"], df = ["aria-current", "onClick"], mf = ["disabled", "aria-label"], uf = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-import-dialog"
}, pf = { class: "mm-sv__f" }, vf = { class: "mm-sv__f" }, kf = {
  key: 0,
  class: "ss-muted"
}, yf = { class: "mm-sv__consent" }, gf = {
  key: 0,
  class: "ss-note danger"
}, ff = ["disabled"], Nf = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-record-dialog"
}, Vf = { class: "mm-sv__f" }, Ef = {
  key: 0,
  class: "mm-sv__pick",
  "data-test": "mm-vp-rec-pick-hint"
}, $f = { class: "mm-sv__consent" }, bf = ["disabled"], hf = { key: 0 }, _f = { key: 1 }, Bf = {
  key: 1,
  class: "ss-note danger"
}, Sf = ["disabled"], Df = 8, wf = /* @__PURE__ */ e.defineComponent({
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
    ], l = n, p = De.useDialog(), E = ge.useNotificationStore(), r = e.ref([]), s = e.ref(!1), o = e.ref(!1), c = e.ref(""), N = e.ref({}), V = e.ref(null), g = e.ref("all"), d = e.ref(""), $ = e.ref(1), _ = e.ref(!1), k = e.reactive({ personId: "", path: "", consent: !1 }), i = e.ref(""), b = e.ref(null), T = e.ref(!1), U = e.reactive({ personId: "", consent: !1, recorded: null }), C = e.ref(""), L = e.computed(() => !!ce.value?.pushChannel || !!ce.value?.wecomConnected), I = e.computed(() => ce.value?.me.person?.id || ""), W = e.computed(() => !!ce.value?.me.isAdmin);
    function w(a) {
      const m = a.collectedBy && a.collectedBy !== a.person.id ? t.t("{name} 代为采集", { name: a.collectedByName || a.collectedBy }) : t.t("本人采集");
      return t.t("{who}授权 · {by}", { who: a.consentBy && a.consentBy !== a.person.id ? a.consentByName || a.consentBy : t.t("本人"), by: m });
    }
    function F(a) {
      const m = a.quality;
      return m ? t.t("有效语音 {s} 秒 · 信噪比 {snr} dB · 音量 {lv} dB", { s: m.speechSec, snr: m.snrDb, lv: m.levelDb }) : "";
    }
    function B(a) {
      return (a.samples || []).map((m) => t.t("{title}（{s} 秒）", { title: m.meetingTitle || m.meetingId, s: m.seconds })).join(`
`);
    }
    const j = e.computed(() => ce.value?.pushChannel === "webhook"), z = e.computed(() => r.value.filter((a) => a.status === "collected").length), Q = e.computed(() => St(z.value, r.value.length)), O = (a) => a === "all" ? r.value.length : r.value.filter((m) => m.status === a).length, S = e.computed(() => r.value.filter((a) => g.value === "all" || a.status === g.value).filter((a) => Dt(a.person, a.deptName, d.value)).sort((a, m) => a.status === m.status ? (m.enrolledAt || 0) - (a.enrolledAt || 0) : a.status === "missing" ? -1 : 1)), y = e.computed(() => Qt(S.value, $.value, Df));
    async function u() {
      s.value = !0;
      try {
        const a = await Z("voiceprint.list");
        r.value = Array.isArray(a) ? a : [], c.value = "";
      } catch (a) {
        c.value = ee.errorMessage(a);
      } finally {
        s.value = !1;
      }
    }
    e.watch(() => l.refreshSeq, () => {
      u();
    }, { immediate: !0 }), e.watch(() => U.personId, () => {
      U.consent = !1;
    });
    const h = (a) => r.value.find((m) => m.person.id === a)?.person.name || l.people.find((m) => m.id === a)?.name || a, K = e.computed(() => {
      const a = r.value.find((ae) => ae.person.id === U.personId), m = a?.person || l.people.find((ae) => ae.id === U.personId), f = a?.deptName || l.depts.find((ae) => ae.id === m?.deptId)?.name || "";
      return t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
        dept: f,
        name: m?.name || ""
      });
    });
    async function D() {
      const a = await Z("voiceprint.link"), m = {};
      if (a && typeof a == "object" && Array.isArray(a.links))
        for (const se of a.links) se?.personId && se.url && (m[se.personId] = se.url);
      const f = ce.value?.me.person?.id, ae = rt(a);
      if (f && ae && !m[f] && (m[f] = ae), !Object.keys(m).length) throw new Error(t.t("没拿到采集链接，请先在「手机端」开启手机页服务"));
      return N.value = m, m;
    }
    async function R() {
      o.value = !0, c.value = "";
      try {
        const a = await D(), m = r.value.filter((se) => se.status === "missing" && a[se.person.id]), f = m.length ? m : r.value.filter((se) => a[se.person.id]), ae = f.map((se) => `${se.person.name}${se.deptName ? ` · ${se.deptName}` : ""}${t.t("：")}${a[se.person.id]}`).join(`
`);
        await it(ae) ? E.success(m.length ? t.t("已复制 {n} 位未采集员工的采集链接（每人一条，请分别发给本人）", { n: f.length }) : t.t("已复制 {n} 人的采集链接", { n: f.length })) : c.value = t.t("复制失败，请重试");
      } catch (a) {
        c.value = ee.errorMessage(a);
      } finally {
        o.value = !1;
      }
    }
    async function te(a) {
      o.value = !0, c.value = "";
      try {
        const f = (N.value[a.person.id] ? N.value : await D())[a.person.id];
        if (!f) throw new Error(t.t("没拿到 {name} 的采集链接", { name: a.person.name }));
        await it(f) && E.success(t.t("已复制 {name} 的采集链接", { name: a.person.name }));
      } catch (m) {
        c.value = ee.errorMessage(m);
      } finally {
        o.value = !1;
      }
    }
    async function oe() {
      if (await p.confirm({
        title: j.value ? t.t("发送到企微群") : t.t("推送到企微"),
        message: j.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒还没采集的人（已采集的不打扰）？") : t.t("给还没采集的人逐个推送声纹采集卡片（已采集的不打扰）？")
      })) {
        o.value = !0, c.value = "", V.value = null;
        try {
          const m = await Z("voiceprint.send");
          V.value = { sent: Number(m?.sent) || 0, failed: Array.isArray(m?.failed) ? m.failed : [] }, m?.skipped ? E.success(t.t("所有人都已采集过声纹，不用再发")) : V.value.failed.length || E.success(m?.group ? t.t("采集邀请已发到企微群") : t.t("采集卡片已推送到企微"));
        } catch (m) {
          c.value = ee.errorMessage(m);
        } finally {
          o.value = !1;
        }
      }
    }
    async function Y(a) {
      if (await p.confirm({
        title: t.t("删除声纹（撤回授权）"),
        message: t.t("删除 {name} 的声纹样本和授权记录？之后的会议里不再能自动识别 TA，需要重新授权采集。", { name: a.person.name }),
        danger: !0,
        confirmLabel: t.t("删除")
      })) {
        o.value = !0, c.value = "";
        try {
          await Z("voiceprint.delete", { personId: a.person.id }), E.success(t.t("已删除并撤回授权")), await u();
        } catch (f) {
          c.value = ee.errorMessage(f);
        } finally {
          o.value = !1;
        }
      }
    }
    async function ne(a) {
      if (await p.confirm({
        title: t.t("删除补充样本"),
        message: t.t("删除 {name} 从会议里补充的 {n} 条声纹样本？注册时录的声纹不受影响。", { name: a.person.name, n: a.extraCount || 0 }),
        confirmLabel: t.t("删除"),
        danger: !0
      })) {
        o.value = !0, c.value = "";
        try {
          await Z("voiceprint.samples.clear", { personId: a.person.id }), E.success(t.t("已删除补充样本")), await u();
        } catch (f) {
          c.value = ee.errorMessage(f);
        } finally {
          o.value = !1;
        }
      }
    }
    async function re(a) {
      const m = !a.autoLearn;
      if (!(!m && !await p.confirm({
        title: t.t("关闭会议补充"),
        message: t.t("关闭后不再从会议里补充样本，已补充的 {n} 条样本会一并删除；注册时录的声纹不受影响。", { n: a.extraCount || 0 }),
        confirmLabel: t.t("关闭并删除样本"),
        danger: !0
      }))) {
        o.value = !0, c.value = "";
        try {
          await Z("voiceprint.autoLearn.set", { enabled: m, ...a.person.id !== I.value ? { personId: a.person.id } : {} }), E.success(m ? t.t("已开启：之后确认会议发言时会自动补充声纹") : t.t("已关闭并删除会议补充样本")), await u();
        } catch (f) {
          c.value = ee.errorMessage(f);
        } finally {
          o.value = !1;
        }
      }
    }
    function ue(a) {
      Object.assign(k, { personId: a, path: "", consent: !1 }), i.value = "", b.value && (b.value.value = ""), _.value = !0;
    }
    function ye(a) {
      const m = a.target.files?.[0];
      k.path = Jl(m), i.value = m && !k.path ? t.t("读不到这个文件的本机路径，请选择电脑上的录音文件") : "";
    }
    async function q() {
      o.value = !0, i.value = "";
      try {
        await Z("voiceprint.enroll", { personId: k.personId, path: k.path, consent: !0 }), _.value = !1, E.success(t.t("声纹已采集")), await u();
      } catch (a) {
        i.value = ee.errorMessage(a);
      } finally {
        o.value = !1;
      }
    }
    function x(a) {
      Object.assign(U, { personId: a, consent: !1, recorded: null }), C.value = "", T.value = !0;
    }
    async function P() {
      if (!(!U.recorded || !U.personId)) {
        o.value = !0, C.value = "";
        try {
          const a = await Z("voiceprint.enrollData", {
            personId: U.personId,
            consent: !0,
            data: U.recorded.data,
            ext: U.recorded.ext
          });
          T.value = !1, E.success(a?.seconds ? t.t("声纹已采集（{s} 秒）", { s: a.seconds }) : t.t("声纹已采集")), await u();
        } catch (a) {
          C.value = ee.errorMessage(a);
        } finally {
          o.value = !1;
        }
      }
    }
    return (a, m) => (e.openBlock(), e.createElementBlock("div", fg, [
      e.createElementVNode("header", Ng, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(a.$t("声纹库")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(a.$t("员工在企微里打开采集链接，授权同意后录 10～15 秒，用于会议发言人识别（只在本场参会人中比对）")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", Vg, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: o.value,
            "data-test": "mm-vp-copy",
            onClick: R
          }, [
            m[16] || (m[16] = e.createElementVNode(
              "i",
              { class: "ri-link" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(a.$t("复制采集链接")),
              1
              /* TEXT */
            )
          ], 8, Eg),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !L.value,
            title: L.value ? "" : a.$t("未连接企微"),
            "data-test": "mm-vp-send",
            onClick: oe
          }, [
            m[17] || (m[17] = e.createElementVNode(
              "i",
              { class: "ri-send-plane-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(j.value ? a.$t("发送到企微群") : a.$t("推送到企微")),
              1
              /* TEXT */
            )
          ], 8, $g)
        ])
      ]),
      L.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", bg, [
        m[18] || (m[18] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(a.$t("未连接企微：先在「消息推送」里配置企微自建应用或群机器人才能推送；也可以复制采集链接自己发。采集链接要先在「手机端」开启手机页服务。")),
          1
          /* TEXT */
        )
      ])),
      e.createElementVNode(
        "p",
        hg,
        e.toDisplayString(a.$t("每人的采集链接都带本人令牌（等同免登），只能本人打开录自己的声纹；复制时按人一条一行。")),
        1
        /* TEXT */
      ),
      V.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 1,
          class: e.normalizeClass(["ss-note", V.value.failed.length ? "warn" : "ok"]),
          "data-test": "mm-vp-send-result"
        },
        [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(V.value.failed.length ? "ri-alert-line" : "ri-checkbox-circle-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            " " + e.toDisplayString(a.$t("已推送 {a} 人", { a: V.value.sent })),
            1
            /* TEXT */
          ),
          V.value.failed.length ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(a.$t("，{b} 人失败：{names}", { b: V.value.failed.length, names: V.value.failed.slice(0, 6).map((f) => a.$t("{p0}（{p1}）", { p0: h(f.personId), p1: f.error })).join(a.$t("；")) })),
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
      c.value ? (e.openBlock(), e.createElementBlock("p", _g, [
        m[19] || (m[19] = e.createElementVNode(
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
      e.createElementVNode("div", Bg, [
        e.createElementVNode("div", Sg, [
          e.createElementVNode(
            "b",
            null,
            e.toDisplayString(z.value),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            "/ " + e.toDisplayString(a.$t("{n} 人", { n: r.value.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(a.$t("已采集")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", Dg, [
          e.createElementVNode("i", wg, [
            e.createElementVNode(
              "b",
              {
                style: e.normalizeStyle({ width: `${Q.value}%` })
              },
              null,
              4
              /* STYLE */
            )
          ]),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(a.$t("覆盖率 {p}% · 还有 {n} 人未采集", { p: Q.value, n: r.value.length - z.value })),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", Cg, [
        e.createElementVNode("nav", Tg, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(v, (f) => e.createElementVNode("button", {
              key: f.key,
              type: "button",
              role: "tab",
              "aria-selected": g.value === f.key,
              class: e.normalizeClass({ on: g.value === f.key }),
              "data-test": `mm-vp-filter-${f.key}`,
              onClick: (ae) => {
                g.value = f.key, $.value = 1;
              }
            }, [
              e.createTextVNode(
                e.toDisplayString(f.title) + " ",
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "em",
                null,
                e.toDisplayString(O(f.key)),
                1
                /* TEXT */
              )
            ], 10, Ig)),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        m[23] || (m[23] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", Mg, [
          m[20] || (m[20] = e.createElementVNode(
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
            "onUpdate:modelValue": m[0] || (m[0] = (f) => d.value = f),
            type: "search",
            placeholder: a.$t("搜索员工"),
            "aria-label": a.$t("搜索员工"),
            onInput: m[1] || (m[1] = (f) => $.value = 1)
          }, null, 40, Ag), [
            [e.vModelText, d.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-record",
          onClick: m[2] || (m[2] = (f) => x(""))
        }, [
          m[21] || (m[21] = e.createElementVNode(
            "i",
            { class: "ri-mic-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(a.$t("现场录音")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-import",
          onClick: m[3] || (m[3] = (f) => ue(""))
        }, [
          m[22] || (m[22] = e.createElementVNode(
            "i",
            { class: "ri-upload-2-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(a.$t("导入录音代为采集")),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", jg, [
        e.createElementVNode("table", zg, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(a.$t("员工")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(a.$t("部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(a.$t("状态")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(a.$t("授权时间（个保法单独同意）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(a.$t("采集时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                Lg,
                e.toDisplayString(a.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            y.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", Fg, [
              e.createElementVNode(
                "td",
                Pg,
                e.toDisplayString(s.value ? a.$t("加载中…") : a.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(y.value.rows, (f) => (e.openBlock(), e.createElementBlock("tr", {
                key: f.person.id,
                "data-test": `mm-vp-row-${f.person.id}`
              }, [
                e.createElementVNode("td", null, [
                  e.createVNode(We, {
                    name: f.person.name
                  }, null, 8, ["name"]),
                  f.left ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sv__left",
                    "data-test": `mm-vp-left-${f.person.id}`
                  }, e.toDisplayString(a.$t("已离职")), 9, Og)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(f.deptName || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", null, [
                  e.createElementVNode("span", Rg, [
                    e.createElementVNode("span", {
                      class: e.normalizeClass(["ss-chip", f.status === "collected" ? "ok" : "warn"]),
                      title: F(f)
                    }, e.toDisplayString(f.status === "collected" ? a.$t("已采集") : a.$t("未采集")), 11, qg),
                    f.needsUpdate ? (e.openBlock(), e.createElementBlock("span", {
                      key: 0,
                      class: "ss-chip warn",
                      title: a.$t("这份声纹是旧模型采的。本机已装更准的声纹模型，请本人用采集链接重录一次（只要有一位参会人还是旧声纹，整场就只能用旧模型认人）"),
                      "data-test": `mm-vp-old-${f.person.id}`
                    }, e.toDisplayString(a.$t("建议重录")), 9, Kg)) : e.createCommentVNode("v-if", !0),
                    f.autoLearn ? (e.openBlock(), e.createElementBlock("span", {
                      key: 1,
                      class: "mm-sv__learn",
                      title: a.$t("确认会议发言后，用本人的发言自动补充声纹"),
                      "data-test": `mm-vp-learn-${f.person.id}`
                    }, [
                      m[24] || (m[24] = e.createElementVNode(
                        "i",
                        { class: "ri-loop-right-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(f.extraCount ? a.$t("会议补充 {n} 条", { n: f.extraCount }) : a.$t("会议补充已开")),
                        1
                        /* TEXT */
                      )
                    ], 8, Hg)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("td", Wg, [
                  e.createTextVNode(
                    e.toDisplayString(f.consentAt ? e.unref(Ie)(f.consentAt, !0) : "—") + " ",
                    1
                    /* TEXT */
                  ),
                  f.consentAt ? (e.openBlock(), e.createElementBlock("small", {
                    key: 0,
                    class: "mm-sv__who",
                    "data-test": `mm-vp-who-${f.person.id}`
                  }, e.toDisplayString(w(f)), 9, Gg)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  Yg,
                  e.toDisplayString(f.enrolledAt ? e.unref(Ie)(f.enrolledAt) : "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", Jg, [
                  f.status === "collected" && f.left ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link danger",
                    disabled: o.value,
                    "data-test": `mm-vp-del-${f.person.id}`,
                    onClick: (ae) => Y(f)
                  }, e.toDisplayString(a.$t("删除（已离职）")), 9, Qg)) : f.status === "collected" ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      f.person.id === I.value ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": "mm-vp-learn-toggle",
                            onClick: (ae) => re(f)
                          }, e.toDisplayString(f.autoLearn ? a.$t("关闭会议补充") : a.$t("开启会议补充")), 9, Zg),
                          m[25] || (m[25] = e.createElementVNode(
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
                      )) : W.value && f.autoLearn ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": `mm-vp-learn-off-${f.person.id}`,
                            onClick: (ae) => re(f)
                          }, e.toDisplayString(a.$t("关闭会议补充")), 9, Xg),
                          m[26] || (m[26] = e.createElementVNode(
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
                      f.extraCount && (f.person.id === I.value || W.value) ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": `mm-vp-samples-clear-${f.person.id}`,
                            title: B(f),
                            onClick: (ae) => ne(f)
                          }, e.toDisplayString(a.$t("删除补充样本")), 9, xg),
                          m[27] || (m[27] = e.createElementVNode(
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
                      f.needsUpdate ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 3 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": `mm-vp-copy-${f.person.id}`,
                            onClick: (ae) => te(f)
                          }, e.toDisplayString(a.$t("复制重录链接")), 9, ef),
                          m[28] || (m[28] = e.createElementVNode(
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
                        "data-test": `mm-vp-rec-${f.person.id}`,
                        onClick: (ae) => x(f.person.id)
                      }, e.toDisplayString(a.$t("现场重录")), 9, tf),
                      m[29] || (m[29] = e.createElementVNode(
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
                        "data-test": `mm-vp-del-${f.person.id}`,
                        onClick: (ae) => Y(f)
                      }, e.toDisplayString(a.$t("删除（撤回授权）")), 9, lf)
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
                        "data-test": `mm-vp-rec-${f.person.id}`,
                        onClick: (ae) => x(f.person.id)
                      }, e.toDisplayString(a.$t("现场录音")), 9, nf),
                      m[30] || (m[30] = e.createElementVNode(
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
                        "data-test": `mm-vp-copy-${f.person.id}`,
                        onClick: (ae) => te(f)
                      }, e.toDisplayString(a.$t("复制链接")), 9, af),
                      m[31] || (m[31] = e.createElementVNode(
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
                        onClick: (ae) => ue(f.person.id)
                      }, e.toDisplayString(a.$t("代为采集")), 9, of)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ], 8, Ug))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ]),
      e.createElementVNode("footer", sf, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(a.$t("共 {n} 人", { n: S.value.length })),
          1
          /* TEXT */
        ),
        m[34] || (m[34] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        y.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": a.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: y.value.page <= 1,
            "aria-label": a.$t("上一页"),
            onClick: m[4] || (m[4] = (f) => $.value = y.value.page - 1)
          }, [...m[32] || (m[32] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, cf),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(y.value.pages, (f) => (e.openBlock(), e.createElementBlock("button", {
              key: f,
              type: "button",
              class: e.normalizeClass({ on: f === y.value.page }),
              "aria-current": f === y.value.page ? "page" : void 0,
              onClick: (ae) => $.value = f
            }, e.toDisplayString(f), 11, df))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: y.value.page >= y.value.pages,
            "aria-label": a.$t("下一页"),
            onClick: m[5] || (m[5] = (f) => $.value = y.value.page + 1)
          }, [...m[33] || (m[33] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, mf)
        ], 8, rf)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createVNode(ct, {
        open: _.value,
        title: a.$t("导入录音代为采集"),
        icon: "ri-mic-line",
        size: "md",
        description: a.$t("管理员代员工导入一段 10～15 秒、只有本人说话的清晰录音。必须先取得本人对采集声纹的单独同意。"),
        onClose: m[9] || (m[9] = (f) => _.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: m[8] || (m[8] = (f) => _.value = !1)
            },
            e.toDisplayString(a.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !k.personId || !k.path || !k.consent,
            "data-test": "mm-vp-import-submit",
            onClick: q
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
              e.toDisplayString(a.$t("校验并采集")),
              1
              /* TEXT */
            )
          ], 8, ff)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", uf, [
            e.createElementVNode("div", pf, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(a.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(Fe, {
                modelValue: k.personId,
                "onUpdate:modelValue": m[6] || (m[6] = (f) => k.personId = f),
                people: n.people,
                depts: n.depts,
                multiple: !1,
                "max-height": 200
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("label", vf, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(a.$t("录音文件")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "input",
                {
                  ref_key: "fileEl",
                  ref: b,
                  type: "file",
                  accept: ".mp3,.m4a,.wav,.aac,.amr,.flac,.ogg,.opus,.wma,.webm,.caf,.aiff,audio/*",
                  "data-test": "mm-vp-file",
                  onChange: ye
                },
                null,
                544
                /* NEED_HYDRATION, NEED_PATCH */
              ),
              k.path ? (e.openBlock(), e.createElementBlock(
                "small",
                kf,
                e.toDisplayString(k.path),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("label", yf, [
              e.withDirectives(e.createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": m[7] || (m[7] = (f) => k.consent = f),
                  type: "checkbox",
                  "data-test": "mm-vp-consent"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [e.vModelCheckbox, k.consent]
              ]),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(a.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )
            ]),
            i.value ? (e.openBlock(), e.createElementBlock("p", gf, [
              m[35] || (m[35] = e.createElementVNode(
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
      }, 8, ["open", "title", "description"]),
      e.createVNode(ct, {
        open: T.value,
        title: a.$t("现场录音采集声纹"),
        icon: "ri-mic-line",
        size: "md",
        description: a.$t("直接用本机麦克风录 10～15 秒声音；请由被采集人本人朗读并授权同意。"),
        onClose: m[15] || (m[15] = (f) => T.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: m[14] || (m[14] = (f) => T.value = !1)
            },
            e.toDisplayString(a.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !U.personId || !U.recorded || !U.consent,
            "data-test": "mm-vp-rec-submit",
            onClick: P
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
              e.toDisplayString(a.$t("提交声纹")),
              1
              /* TEXT */
            )
          ], 8, Sf)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", Nf, [
            e.createElementVNode("div", Vf, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(a.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(Fe, {
                modelValue: U.personId,
                "onUpdate:modelValue": m[10] || (m[10] = (f) => U.personId = f),
                people: n.people,
                depts: n.depts,
                multiple: !1,
                "max-height": 180
              }, null, 8, ["modelValue", "people", "depts"]),
              U.personId ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                "small",
                Ef,
                e.toDisplayString(a.$t("先选被采集的是谁：不会默认成你自己，免得把别人的声音记到你名下")),
                1
                /* TEXT */
              ))
            ]),
            T.value ? (e.openBlock(), e.createBlock(ll, {
              key: 0,
              script: K.value,
              disabled: o.value,
              onRecorded: m[11] || (m[11] = (f) => U.recorded = f),
              onReset: m[12] || (m[12] = (f) => U.recorded = null)
            }, null, 8, ["script", "disabled"])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", $f, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": m[13] || (m[13] = (f) => U.consent = f),
                type: "checkbox",
                disabled: !U.personId,
                "data-test": "mm-vp-rec-consent"
              }, null, 8, bf), [
                [e.vModelCheckbox, U.consent]
              ]),
              U.personId ? (e.openBlock(), e.createElementBlock(
                "span",
                _f,
                e.toDisplayString(U.personId === I.value ? a.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。") : a.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "span",
                hf,
                e.toDisplayString(a.$t("选好员工后在这里确认授权")),
                1
                /* TEXT */
              ))
            ]),
            C.value ? (e.openBlock(), e.createElementBlock("p", Bf, [
              m[36] || (m[36] = e.createElementVNode(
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
}), Cf = /* @__PURE__ */ de(wf, [["__scopeId", "data-v-a2bbd285"]]), Tf = {
  class: "mm-so",
  "data-test": "mm-org"
}, If = { class: "mm-sp__head" }, Mf = { class: "ss-actions" }, Af = ["disabled"], jf = ["disabled"], zf = {
  key: 0,
  class: "ss-note warn"
}, Lf = {
  key: 1,
  class: "ss-note warn",
  "data-test": "mm-org-warnings"
}, Ff = {
  key: 2,
  class: "ss-note danger"
}, Pf = {
  key: 3,
  class: "mm-so__last",
  "data-test": "mm-org-last"
}, Uf = { class: "mm-so__lasthead" }, Of = {
  key: 0,
  class: "ss-chip bad"
}, Rf = {
  key: 0,
  class: "ss-note danger"
}, qf = { class: "mm-so__diff" }, Kf = ["disabled", "aria-expanded", "onClick"], Hf = {
  key: 1,
  class: "mm-so__names"
}, Wf = {
  key: 4,
  class: "ss-muted"
}, Gf = { class: "mm-so__cols" }, Yf = ["aria-label"], Jf = { class: "mm-so__cap" }, Qf = ["data-test", "onClick"], Zf = {
  key: 0,
  class: "ss-muted"
}, Xf = { class: "ss-table-wrap" }, xf = { class: "ss-table" }, e1 = { key: 0 }, t1 = {
  colspan: "7",
  class: "mm-so__empty"
}, l1 = ["data-test"], n1 = ["placeholder"], a1 = ["placeholder"], o1 = { class: "mm-so__ops" }, s1 = ["disabled", "onClick"], r1 = ["title"], i1 = { class: "mono" }, c1 = { class: "mm-so__ops" }, d1 = ["data-test", "onClick"], m1 = /* @__PURE__ */ e.defineComponent({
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
    ], p = n, E = v, r = ge.useNotificationStore(), s = e.ref(!1), o = e.ref(""), c = e.ref(null), N = e.ref(""), V = e.ref(""), g = e.computed(() => !!ce.value?.wecomConnected), d = (B) => ce.value?.org.source !== "demo" || !!B.wecomIdManual, $ = (B) => B.mobile || B.wecomUserId && d(B) ? t.t("群消息能提醒到本人") : t.t("没有手机号和企微账号：群消息里只写姓名"), _ = e.ref(""), k = e.reactive({ mobile: "", wecomUserId: "" });
    function i(B) {
      _.value = B.id, k.mobile = B.mobile || "", k.wecomUserId = B.wecomUserId && d(B) ? B.wecomUserId : "";
    }
    async function b(B) {
      s.value = !0, o.value = "";
      try {
        const j = { personId: B.id, mobile: k.mobile.trim() };
        (k.wecomUserId.trim() || d(B)) && (j.wecomUserId = k.wecomUserId.trim()), await Z("org.person.contact", j), _.value = "", r.success(t.t("已保存")), E("changed");
      } catch (j) {
        o.value = ee.errorMessage(j);
      } finally {
        s.value = !1;
      }
    }
    async function T() {
      s.value = !0, o.value = "";
      try {
        const B = await Z("org.importFile");
        if (!B) return;
        c.value = B, r.success(t.t("导入完成：新增 {a}、变更 {b}、离职 {c}", { a: B.added.length, b: B.changed.length, c: B.left.length })), E("changed");
      } catch (B) {
        o.value = ee.errorMessage(B);
      } finally {
        s.value = !1;
      }
    }
    const U = e.computed(() => c.value ?? ce.value?.org.lastSync ?? null), C = e.computed(() => p.people.filter((B) => B.deptId === V.value && !B.left)), L = (B) => p.people.find((j) => j.id === B)?.name || B, I = (B) => p.people.filter((j) => j.deptId === B && !j.left).length, W = (B) => B.leaderIds.map(L).join(t.t("、")), w = (B) => {
      const j = p.depts.find((z) => z.id === V.value);
      return j ? j.leaderIds.indexOf(B) + 1 : 0;
    };
    e.watch(() => p.depts, (B) => {
      B.some((j) => j.id === V.value) || (V.value = B[0]?.id ?? "");
    }, { immediate: !0 });
    async function F() {
      s.value = !0, o.value = "";
      try {
        const B = await Z("org.sync");
        c.value = B, B?.error ? o.value = B.error : r.success(t.t("同步完成：新增 {a}、变更 {b}、离职 {c}", { a: B?.added?.length ?? 0, b: B?.changed?.length ?? 0, c: B?.left?.length ?? 0 })), E("changed");
      } catch (B) {
        o.value = ee.errorMessage(B);
      } finally {
        s.value = !1;
      }
    }
    return (B, j) => (e.openBlock(), e.createElementBlock("div", Tf, [
      e.createElementVNode("header", If, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(B.$t("通讯录同步")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(B.$t("人员只来自企微通讯录：部门、部门负责人（任务下发给第一位）、成员、职务、直属上级。系统内不维护人员信息；离职人员保留历史数据，不能再被选。")),
            1
            /* TEXT */
          ),
          e.createElementVNode("p", null, [
            e.createTextVNode(
              e.toDisplayString(B.$t("没有企微自建应用时，可以导入企微管理后台导出的通讯录表格（通讯录 → 批量导入/导出 → 导出成员）。群消息按手机号或企微账号提醒本人，表里没有的可以在下面逐个填。")) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link",
              "data-test": "mm-org-link-contacts",
              onClick: j[0] || (j[0] = (z) => e.unref(be)(e.unref(Ce).contacts))
            }, [
              e.createTextVNode(
                e.toDisplayString(B.$t("去企微后台导出")) + " ",
                1
                /* TEXT */
              ),
              j[4] || (j[4] = e.createElementVNode(
                "i",
                { class: "ri-external-link-line" },
                null,
                -1
                /* CACHED */
              ))
            ])
          ])
        ]),
        e.createElementVNode("div", Mf, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: s.value,
            "data-test": "mm-org-import",
            onClick: T
          }, [
            j[5] || (j[5] = e.createElementVNode(
              "i",
              { class: "ri-file-excel-2-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(B.$t("导入通讯录表格")),
              1
              /* TEXT */
            )
          ], 8, Af),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: s.value,
            "data-test": "mm-org-sync",
            onClick: F
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(s.value ? "ri-loader-4-line spin" : "ri-refresh-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(B.$t("立即同步")),
              1
              /* TEXT */
            )
          ], 8, jf)
        ])
      ]),
      g.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", zf, [
        j[6] || (j[6] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(B.$t("未连接企微：「立即同步」会载入演示组织。到「消息推送」里填好 CorpID / AgentID / Secret 后再同步，就是真实通讯录。")),
          1
          /* TEXT */
        )
      ])),
      U.value?.warnings?.length ? (e.openBlock(), e.createElementBlock("div", Lf, [
        j[7] || (j[7] = e.createElementVNode(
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
            e.renderList(U.value.warnings, (z, Q) => (e.openBlock(), e.createElementBlock(
              "p",
              { key: Q },
              e.toDisplayString(z),
              1
              /* TEXT */
            ))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      o.value ? (e.openBlock(), e.createElementBlock("p", Ff, [
        j[8] || (j[8] = e.createElementVNode(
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
      U.value ? (e.openBlock(), e.createElementBlock("section", Pf, [
        e.createElementVNode("div", Uf, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(B.$t("上次同步")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(e.unref(Ie)(U.value.at)),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(B.$t("操作人 {name}", { name: L(U.value.by) })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            {
              class: e.normalizeClass(["ss-chip", U.value.source === "demo" ? "brand" : "ok"])
            },
            e.toDisplayString(U.value.source === "wecom" ? B.$t("企微通讯录") : U.value.source === "import" ? B.$t("导入的通讯录") : B.$t("演示组织")),
            3
            /* TEXT, CLASS */
          ),
          U.value.error ? (e.openBlock(), e.createElementBlock(
            "span",
            Of,
            e.toDisplayString(B.$t("同步出错")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        U.value.error ? (e.openBlock(), e.createElementBlock(
          "p",
          Rf,
          e.toDisplayString(U.value.error),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("ul", qf, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(l, (z) => e.createElementVNode(
              "li",
              {
                key: z.key,
                class: e.normalizeClass(z.key)
              },
              [
                e.createElementVNode("button", {
                  type: "button",
                  disabled: !U.value[z.key].length,
                  "aria-expanded": N.value === z.key,
                  onClick: (Q) => N.value = N.value === z.key ? "" : z.key
                }, [
                  e.createElementVNode(
                    "b",
                    null,
                    e.toDisplayString(U.value[z.key].length),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(z.title),
                    1
                    /* TEXT */
                  )
                ], 8, Kf)
              ],
              2
              /* CLASS */
            )),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        N.value && U.value[N.value].length ? (e.openBlock(), e.createElementBlock(
          "p",
          Hf,
          e.toDisplayString(U.value[N.value].map(L).join(B.$t("、"))),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        Wf,
        e.toDisplayString(B.$t("还没有同步过")),
        1
        /* TEXT */
      )),
      e.createElementVNode("div", Gf, [
        e.createElementVNode("nav", {
          class: "mm-so__depts",
          "aria-label": B.$t("部门")
        }, [
          e.createElementVNode(
            "p",
            Jf,
            e.toDisplayString(B.$t("部门（{n}）", { n: n.depts.length })),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(n.depts, (z) => (e.openBlock(), e.createElementBlock("button", {
              key: z.id,
              type: "button",
              class: e.normalizeClass({ on: V.value === z.id }),
              "data-test": `mm-org-dept-${z.id}`,
              onClick: (Q) => V.value = z.id
            }, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(z.name),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(B.$t("{n} 人", { n: I(z.id) })) + " · " + e.toDisplayString(B.$t("负责人 {names}", { names: W(z) || "—" })),
                1
                /* TEXT */
              )
            ], 10, Qf))),
            128
            /* KEYED_FRAGMENT */
          )),
          n.depts.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            Zf,
            e.toDisplayString(B.$t("还没有部门")),
            1
            /* TEXT */
          ))
        ], 8, Yf),
        e.createElementVNode("div", Xf, [
          e.createElementVNode("table", xf, [
            e.createElementVNode("thead", null, [
              e.createElementVNode("tr", null, [
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(B.$t("姓名")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(B.$t("职务")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(B.$t("直属上级")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(B.$t("部门负责人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(B.$t("企微账号")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(B.$t("手机号")),
                  1
                  /* TEXT */
                ),
                j[9] || (j[9] = e.createElementVNode(
                  "th",
                  null,
                  null,
                  -1
                  /* CACHED */
                ))
              ])
            ]),
            e.createElementVNode("tbody", null, [
              C.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", e1, [
                e.createElementVNode(
                  "td",
                  t1,
                  e.toDisplayString(B.$t("这个部门没有成员")),
                  1
                  /* TEXT */
                )
              ])),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(C.value, (z) => (e.openBlock(), e.createElementBlock("tr", {
                  key: z.id,
                  "data-test": `mm-org-row-${z.id}`
                }, [
                  e.createElementVNode("td", null, [
                    e.createVNode(We, {
                      name: z.name
                    }, null, 8, ["name"])
                  ]),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(z.title || "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(z.leaderId ? L(z.leaderId) : "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("td", null, [
                    w(z.id) > 0 ? (e.openBlock(), e.createElementBlock(
                      "span",
                      {
                        key: 0,
                        class: e.normalizeClass(["ss-chip", w(z.id) === 1 ? "brand" : ""])
                      },
                      e.toDisplayString(w(z.id) === 1 ? B.$t("第一负责人") : B.$t("负责人 {n}", { n: w(z.id) })),
                      3
                      /* TEXT, CLASS */
                    )) : e.createCommentVNode("v-if", !0)
                  ]),
                  _.value === z.id ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": j[1] || (j[1] = (Q) => k.wecomUserId = Q),
                          class: "mm-so__in mono",
                          placeholder: B.$t("企微账号"),
                          spellcheck: "false",
                          "data-test": "mm-org-edit-uid"
                        }, null, 8, n1), [
                          [e.vModelText, k.wecomUserId]
                        ])
                      ]),
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": j[2] || (j[2] = (Q) => k.mobile = Q),
                          class: "mm-so__in mono",
                          type: "tel",
                          placeholder: B.$t("手机号"),
                          "data-test": "mm-org-edit-mobile"
                        }, null, 8, a1), [
                          [e.vModelText, k.mobile]
                        ])
                      ]),
                      e.createElementVNode("td", o1, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          disabled: s.value,
                          "data-test": "mm-org-edit-save",
                          onClick: (Q) => b(z)
                        }, e.toDisplayString(B.$t("保存")), 9, s1),
                        e.createElementVNode(
                          "button",
                          {
                            type: "button",
                            class: "ss-link",
                            onClick: j[3] || (j[3] = (Q) => _.value = "")
                          },
                          e.toDisplayString(B.$t("取消")),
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
                        title: $(z)
                      }, e.toDisplayString(z.wecomUserId && d(z) ? z.wecomUserId : "—"), 9, r1),
                      e.createElementVNode(
                        "td",
                        i1,
                        e.toDisplayString(z.mobile || "—"),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", c1, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          "data-test": `mm-org-edit-${z.id}`,
                          onClick: (Q) => i(z)
                        }, e.toDisplayString(B.$t("编辑")), 9, d1)
                      ])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ], 8, l1))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])
        ])
      ])
    ]));
  }
}), u1 = /* @__PURE__ */ de(m1, [["__scopeId", "data-v-8cd11796"]]), p1 = {
  class: "mm-sr",
  "data-test": "mm-roles"
}, v1 = { class: "mm-sp__head" }, k1 = {
  key: 0,
  class: "ss-note danger"
}, y1 = { class: "mm-sr__cols" }, g1 = { class: "mm-sr__card" }, f1 = { class: "ss-muted" }, N1 = { class: "mm-sr__card" }, V1 = { class: "ss-muted" }, E1 = {
  key: 1,
  class: "ss-note warn"
}, $1 = { class: "ss-actions" }, b1 = ["disabled"], h1 = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsRoles",
  props: {
    settings: {},
    people: {},
    depts: {}
  },
  emits: ["saved"],
  setup(n, { emit: v }) {
    const l = n, p = v, E = De.useDialog(), r = ge.useNotificationStore(), s = e.ref(!1), o = e.ref(""), c = e.reactive({ adminIds: [], projectCreatorIds: [] }), N = (k, i) => k.length === i.length && k.every((b) => i.includes(b)), V = e.computed(() => !N(c.adminIds, l.settings.adminIds) || !N(c.projectCreatorIds, l.settings.projectCreatorIds)), g = e.computed(() => ce.value?.me.person?.id || ""), d = e.computed(() => !!g.value && l.settings.adminIds.includes(g.value) && !c.adminIds.includes(g.value));
    function $() {
      c.adminIds = [...l.settings.adminIds], c.projectCreatorIds = [...l.settings.projectCreatorIds];
    }
    e.watch(() => l.settings, $, { immediate: !0 });
    async function _() {
      if (!(d.value && !await E.confirm({ title: t.t("去掉自己的管理员"), message: t.t("保存后你将无法再进入系统设置，确定吗？"), danger: !0 }))) {
        s.value = !0, o.value = "";
        try {
          const k = await Z("settings.save", { patch: { adminIds: c.adminIds, projectCreatorIds: c.projectCreatorIds } });
          r.success(t.t("角色权限已保存")), p("saved", k);
        } catch (k) {
          o.value = ee.errorMessage(k);
        } finally {
          s.value = !1;
        }
      }
    }
    return (k, i) => (e.openBlock(), e.createElementBlock("div", p1, [
      e.createElementVNode("header", v1, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(k.$t("角色权限")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(k.$t("菜单对所有人相同，按钮按角色显示。系统级角色只有两类：管理员（系统设置、切换当前身份）和可新建项目的人；项目负责人、主持人、发言人、任务负责人、部门负责人都按项目 / 会议自动产生。")),
            1
            /* TEXT */
          )
        ])
      ]),
      o.value ? (e.openBlock(), e.createElementBlock("p", k1, [
        i[2] || (i[2] = e.createElementVNode(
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
      e.createElementVNode("div", y1, [
        e.createElementVNode("section", g1, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(k.$t("管理员（{n}）", { n: c.adminIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            f1,
            e.toDisplayString(k.$t("管理员可以进入系统设置、代办与演示时切换当前身份，也可以新建项目。至少保留一位。")),
            1
            /* TEXT */
          ),
          e.createVNode(Fe, {
            modelValue: c.adminIds,
            "onUpdate:modelValue": i[0] || (i[0] = (b) => c.adminIds = b),
            people: n.people,
            depts: n.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ]),
        e.createElementVNode("section", N1, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(k.$t("可新建项目的人（{n}）", { n: c.projectCreatorIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            V1,
            e.toDisplayString(k.$t("除管理员外，还有谁可以新建项目；建项目时指定的项目负责人不需要在这里。")),
            1
            /* TEXT */
          ),
          e.createVNode(Fe, {
            modelValue: c.projectCreatorIds,
            "onUpdate:modelValue": i[1] || (i[1] = (b) => c.projectCreatorIds = b),
            people: n.people,
            depts: n.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ])
      ]),
      d.value ? (e.openBlock(), e.createElementBlock("p", E1, [
        i[3] || (i[3] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(k.$t("你把自己从管理员里去掉了：保存后将无法再进入系统设置。")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", $1, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: s.value || !V.value || !c.adminIds.length,
          "data-test": "mm-roles-save",
          onClick: _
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
            e.toDisplayString(k.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, b1),
        V.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: $
          },
          e.toDisplayString(k.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), _1 = /* @__PURE__ */ de(h1, [["__scopeId", "data-v-cae13c9f"]]), B1 = {
  class: "mm-asr",
  "data-test": "mm-asr"
}, S1 = ["aria-label"], D1 = ["aria-checked"], w1 = ["aria-checked"], C1 = {
  key: 0,
  class: "ss-muted"
}, T1 = { class: "mm-asr__tag" }, I1 = {
  key: 0,
  class: "ss-chip ok",
  "data-test": "mm-asr-best-ready"
}, M1 = { class: "mm-asr__facts" }, A1 = {
  key: 0,
  class: "ss-note warn mm-asr__why"
}, j1 = { class: "mm-asr__act" }, z1 = ["disabled"], L1 = { key: 0 }, F1 = ["disabled"], P1 = {
  class: "mm-asr__more",
  "data-test": "mm-asr-more"
}, U1 = { class: "ss-table-wrap" }, O1 = { class: "ss-table mm-asr__table" }, R1 = { class: "num" }, q1 = { class: "num" }, K1 = { class: "num" }, H1 = { class: "num" }, W1 = { class: "num" }, G1 = ["data-test"], Y1 = { class: "num" }, J1 = { class: "num" }, Q1 = { class: "num" }, Z1 = { class: "num" }, X1 = { class: "num" }, x1 = { class: "mm-asr__cell-act" }, eN = { class: "ss-chip ok" }, tN = ["disabled", "data-test", "onClick"], lN = ["disabled", "data-test", "onClick"], nN = {
  key: 2,
  class: "ss-muted"
}, aN = { class: "ss-muted mm-asr__src" }, oN = { class: "ss-field mm-asr__pref" }, sN = { value: "auto" }, rN = {
  key: 2,
  class: "mm-asr__cloud",
  "data-test": "mm-asr-cloud"
}, iN = { class: "ss-field" }, cN = { value: "dashscope" }, dN = { value: "siliconflow" }, mN = { value: "custom" }, uN = { class: "ss-field" }, pN = { class: "ss-field" }, vN = { id: "mm-asr-models" }, kN = ["value"], yN = { class: "ss-field" }, gN = {
  key: 0,
  class: "mm-asr__set"
}, fN = { class: "mm-asr__secret" }, NN = ["type", "placeholder"], VN = ["title"], EN = { class: "ss-note info" }, $N = { class: "mm-asr__act" }, bN = ["disabled"], hN = ["disabled"], _N = ["disabled"], BN = {
  key: 3,
  class: "mm-asr__bar",
  "data-test": "mm-asr-bar"
}, SN = {
  key: 4,
  class: "ss-muted mono mm-asr__log",
  "data-test": "mm-asr-log"
}, DN = {
  key: 5,
  class: "ss-note danger",
  "data-test": "mm-asr-error"
}, wN = /* @__PURE__ */ e.defineComponent({
  __name: "AsrModelPicker",
  emits: ["changed"],
  setup(n, { expose: v, emit: l }) {
    const p = l, E = ge.useNotificationStore(), r = e.ref(null), s = e.ref(!1), o = e.ref(!1), c = e.ref(""), N = e.ref(""), V = e.ref(""), g = e.ref(""), d = e.ref(null), $ = /* @__PURE__ */ new Set(["asr-meeting-sensevoice", "asr-meeting-firered2"]), _ = e.ref("local"), k = e.ref("auto"), i = e.reactive({ provider: "dashscope", baseUrl: "", model: "", apiKey: "" }), b = e.ref(!1), T = e.ref(""), U = e.ref(!1), C = e.computed(() => r.value?.asr.presets ?? []), L = e.computed(() => C.value.find((q) => q.id === i.provider)), I = e.computed(() => L.value?.models ?? []), W = e.computed(() => L.value?.keyUrl || ""), w = e.computed(() => !!r.value?.models.asrReady), F = e.computed(() => r.value?.recommend.engine === "firered" ? { title: t.t("FireRedASR2（最准）+ SenseVoice 兜底"), desc: t.t("实测最准的本机模型：普通话、各地口音、吴语 / 上海话 / 闽南语 / 粤语和专业名词都明显好于以前的 Whisper。嘈杂片段自动换 SenseVoice 的结果，不会出乱码。") } : { title: t.t("SenseVoice（快速）"), desc: t.t("又快又小：普通话、口音和粤语都认，带标点，比以前的 Whisper 准一倍，1 小时录音一两分钟转完。") }), B = e.computed(() => {
      const q = r.value?.recommend, x = r.value?.hardware;
      if (!q?.downgradeReason || !x) return "";
      const P = q.downgradeReason === "memory" ? t.t("内存 {n} GB", { n: x.memGb }) : q.downgradeReason === "cores" ? t.t("处理器 {n} 核", { n: x.cores }) : t.t("磁盘只剩 {n} GB", { n: x.freeDiskGb ?? 0 });
      return t.t("最准的 FireRedASR2 需要 16 GB 以上内存、8 核以上处理器和约 1.5 GB 磁盘，这台电脑{why}，所以推荐 SenseVoice。", { why: P });
    }), j = e.computed(() => {
      const q = r.value;
      if (!q) return [];
      const x = q.estimates;
      return [
        { key: "firered", name: "FireRedASR2", note: t.t("最准，含方言"), room: "12.5%", phone: "10.6%", wu: "18.5%", time: x ? t.t("约 {n} 分钟", { n: x.firered }) : "—", size: "1.2 GB", ready: !!q.models.fireRed, installId: "asr-meeting-firered2" },
        { key: "sensevoice", name: "SenseVoice", note: t.t("快、小，也做兜底"), room: "14.3%", phone: "20.3%", wu: "34.5%", time: x ? t.t("约 {n} 分钟", { n: x.sensevoice }) : "—", size: "228 MB", ready: !!q.models.senseVoice, installId: "asr-meeting-sensevoice" },
        { key: "whisper", name: "Whisper large-v3", note: t.t("只在阿拉伯语等其他语种时用"), room: "31.7%", phone: "34.5%", wu: "77.7%", time: t.t("约 16 分钟"), size: "2.9 GB", ready: q.models.asrModel === "large-v3", installId: "" }
      ];
    });
    function z(q) {
      _.value = q.asr.mode, k.value = q.asr.localModel;
      const x = q.asr.cloud, P = x?.provider ?? "dashscope", a = q.asr.presets.find((m) => m.id === P);
      Object.assign(i, { provider: P, baseUrl: x?.baseUrl ?? a?.baseUrl ?? "", model: x?.model ?? a?.models[0] ?? "", apiKey: "" });
    }
    function Q(q) {
      if (!q) return;
      const x = q.activeId && $.has(q.activeId) ? q.activeId : (q.queue || []).find((a) => $.has(a)) || "", P = !!V.value;
      V.value = x, x ? (g.value = q.line || t.t("正在下载…"), d.value = typeof q.percent == "number" ? q.percent : null, N.value = "") : (d.value = null, q.error ? (N.value = q.error, g.value = "") : P && (g.value = q.line || t.t("下载完成")));
    }
    async function O() {
      s.value = !0;
      try {
        const q = await Z("setup.status");
        r.value = q, q && (z(q), Q(q.modelDownload)), q?.modelDownload?.error || (N.value = "");
      } catch (q) {
        N.value = ee.errorMessage(q);
      } finally {
        s.value = !1;
      }
    }
    async function S(q, x) {
      o.value = !0, c.value = q, N.value = "";
      try {
        await x();
      } catch (P) {
        N.value = ee.errorMessage(P);
      } finally {
        o.value = !1, c.value = "";
      }
    }
    function y(q) {
      if (T.value = "", q === "cloud") {
        _.value = "cloud";
        return;
      }
      _.value = "local", r.value?.asr.mode !== "local" && u();
    }
    function u() {
      return S("mode", async () => {
        const q = await Z("asr.mode.save", { mode: _.value === "cloud" ? "cloud" : "local", localModel: k.value });
        r.value && q && (r.value.asr = q), p("changed");
      });
    }
    function h() {
      const q = L.value;
      i.baseUrl = q?.baseUrl ?? "", i.model = q?.models[0] ?? "", T.value = "";
    }
    function K() {
      return { provider: i.provider, baseUrl: i.baseUrl.trim(), model: i.model.trim(), apiKey: i.apiKey.trim() };
    }
    function D() {
      return T.value = "", S("test", async () => {
        const q = await Z("asr.cloud.test", K());
        U.value = !!q?.ok, T.value = q?.ok ? t.t("连接正常（{n} 毫秒），地址、模型和 API Key 都对", { n: q.ms ?? 0 }) : q?.error || t.t("连接失败");
      });
    }
    function R() {
      return S("save", async () => {
        await Z("asr.cloud.save", K());
        const q = await Z("asr.mode.save", { mode: "cloud", localModel: k.value });
        r.value && q && (r.value.asr = q), i.apiKey = "", b.value = !1, E.success(t.t("已改为在线接口转写")), p("changed");
      });
    }
    function te() {
      return window.confirm(t.t("清除在线接口和保存的 API Key？会议转写会改回本机模型。")) ? S("clear", async () => {
        const q = await Z("asr.cloud.save", { clear: !0 });
        r.value && q && (r.value.asr = q, z(r.value)), p("changed");
      }) : Promise.resolve();
    }
    async function oe() {
      if (b.value) {
        b.value = !1;
        return;
      }
      if (!i.apiKey && r.value?.asr.cloud?.hasKey)
        try {
          i.apiKey = (await Z("asr.cloud.reveal"))?.apiKey || "";
        } catch (q) {
          N.value = ee.errorMessage(q);
          return;
        }
      b.value = !0;
    }
    function Y() {
      be(W.value);
    }
    const ne = () => window.electronAPI?.pyExt;
    async function re(q, x = !1) {
      const P = x ? [...q] : q.filter((m) => !(m === "asr-meeting-firered2" && r.value?.models.fireRed) && !(m === "asr-meeting-sensevoice" && r.value?.models.senseVoice));
      if (!P.length) {
        g.value = t.t("下载完成"), p("changed");
        return;
      }
      N.value = "", V.value = P[0], d.value = 0, g.value = t.t("开始下载…");
      try {
        const m = await Z("model.download.start", { ids: P, ...x ? { force: !0 } : {} });
        Q(m);
        return;
      } catch (m) {
        const f = ee.errorMessage(m);
        if (!/未知操作|unexpected action/i.test(f)) {
          V.value = "", d.value = null, N.value = f;
          return;
        }
      }
      const a = ne();
      if (!a?.install) {
        V.value = "", d.value = null, N.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        for (const m of P) {
          V.value = m, g.value = t.t("开始下载…"), x && a.remove && await a.remove(m);
          const f = await a.install(m);
          if (!f?.ok) {
            N.value = f?.error || t.t("下载失败");
            break;
          }
          await O();
        }
        N.value || (g.value = t.t("下载完成")), p("changed");
      } catch (m) {
        N.value = ee.errorMessage(m);
      } finally {
        V.value = "", d.value = null;
      }
    }
    let ue = null, ye = null;
    return e.onMounted(() => {
      O(), ye = Ae((x) => {
        if (x.type !== "model_download") return;
        const P = V.value;
        Q(x.status), P && !V.value && O().then(() => p("changed"));
      });
      const q = ne();
      q?.onInstallProgress && (ue = q.onInstallProgress((x) => {
        x?.id && x.id === V.value && x.line && (g.value = String(x.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        ue?.();
      } catch {
      }
      try {
        ye?.();
      } catch {
      }
    }), v({ reload: O }), (q, x) => (e.openBlock(), e.createElementBlock("section", B1, [
      e.createElementVNode("div", {
        class: "mm-asr__modes",
        role: "radiogroup",
        "aria-label": q.$t("转写方式")
      }, [
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": _.value !== "cloud",
          class: e.normalizeClass({ on: _.value !== "cloud" }),
          "data-test": "mm-asr-mode-local",
          onClick: x[0] || (x[0] = (P) => y("local"))
        }, [
          x[10] || (x[10] = e.createElementVNode(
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
              e.toDisplayString(q.$t("本机模型")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(q.$t("推荐 · 录音不出这台电脑")),
              1
              /* TEXT */
            )
          ])
        ], 10, D1),
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": _.value === "cloud",
          class: e.normalizeClass({ on: _.value === "cloud" }),
          "data-test": "mm-asr-mode-cloud",
          onClick: x[1] || (x[1] = (P) => y("cloud"))
        }, [
          x[11] || (x[11] = e.createElementVNode(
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
              e.toDisplayString(q.$t("在线接口")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(q.$t("填自己的语音识别 API")),
              1
              /* TEXT */
            )
          ])
        ], 10, w1)
      ], 8, S1),
      s.value && !r.value ? (e.openBlock(), e.createElementBlock("p", C1, [
        x[12] || (x[12] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          " " + e.toDisplayString(q.$t("正在检测这台电脑…")),
          1
          /* TEXT */
        )
      ])) : r.value && _.value !== "cloud" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode(
            "article",
            {
              class: e.normalizeClass(["mm-asr__best", { ready: w.value }]),
              "data-test": "mm-asr-best"
            },
            [
              e.createElementVNode("header", null, [
                e.createElementVNode("span", T1, [
                  x[13] || (x[13] = e.createElementVNode(
                    "i",
                    { class: "ri-medal-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(q.$t("为这台电脑推荐")),
                    1
                    /* TEXT */
                  )
                ]),
                w.value ? (e.openBlock(), e.createElementBlock(
                  "span",
                  I1,
                  e.toDisplayString(q.$t("已就绪")),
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
              e.createElementVNode("ul", M1, [
                e.createElementVNode("li", null, [
                  x[14] || (x[14] = e.createElementVNode(
                    "i",
                    { class: "ri-hard-drive-2-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(q.$t("约 {n} MB", { n: r.value.recommend.sizeMb })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  x[15] || (x[15] = e.createElementVNode(
                    "i",
                    { class: "ri-timer-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(q.$t("1 小时录音约 {n} 分钟", { n: r.value.recommend.estMinPerHour })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  x[16] || (x[16] = e.createElementVNode(
                    "i",
                    { class: "ri-shield-check-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(q.$t("全程在本机")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              r.value.recommend.downgradeReason ? (e.openBlock(), e.createElementBlock("p", A1, [
                x[17] || (x[17] = e.createElementVNode(
                  "i",
                  { class: "ri-information-line" },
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
              e.createElementVNode("div", j1, [
                w.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "ss-btn sm",
                  disabled: !!V.value,
                  "data-test": "mm-asr-best-reinstall",
                  onClick: x[3] || (x[3] = (P) => re(r.value.recommend.installIds, !0))
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(V.value ? "ri-loader-4-line spin" : "ri-refresh-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(q.$t("重新下载")),
                    1
                    /* TEXT */
                  )
                ], 8, F1)) : (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn primary",
                      disabled: !!V.value,
                      "data-test": "mm-asr-best-install",
                      onClick: x[2] || (x[2] = (P) => re(r.value.recommend.installIds))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(V.value ? "ri-loader-4-line spin" : "ri-download-2-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(q.$t("一键下载")),
                        1
                        /* TEXT */
                      )
                    ], 8, z1),
                    r.value.recommend.installIds.length > 1 ? (e.openBlock(), e.createElementBlock(
                      "small",
                      L1,
                      e.toDisplayString(q.$t("会依次下载 SenseVoice（嘈杂片段的兜底）和 FireRedASR2")),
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
          e.createElementVNode("details", P1, [
            e.createElementVNode(
              "summary",
              null,
              e.toDisplayString(q.$t("全部本机模型与实测对比")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", U1, [
              e.createElementVNode("table", O1, [
                e.createElementVNode("thead", null, [
                  e.createElementVNode("tr", null, [
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(q.$t("模型")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      R1,
                      e.toDisplayString(q.$t("会议室录音")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      q1,
                      e.toDisplayString(q.$t("电话音质")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      K1,
                      e.toDisplayString(q.$t("吴语方言")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      H1,
                      e.toDisplayString(q.$t("1 小时耗时")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      W1,
                      e.toDisplayString(q.$t("体积")),
                      1
                      /* TEXT */
                    ),
                    x[18] || (x[18] = e.createElementVNode(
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
                    e.renderList(j.value, (P) => (e.openBlock(), e.createElementBlock("tr", {
                      key: P.key,
                      "data-test": `mm-asr-row-${P.key}`
                    }, [
                      e.createElementVNode("td", null, [
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(P.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(P.note),
                          1
                          /* TEXT */
                        )
                      ]),
                      e.createElementVNode(
                        "td",
                        Y1,
                        e.toDisplayString(P.room),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        J1,
                        e.toDisplayString(P.phone),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        Q1,
                        e.toDisplayString(P.wu),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        Z1,
                        e.toDisplayString(P.time),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        X1,
                        e.toDisplayString(P.size),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", x1, [
                        P.ready ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createElementVNode(
                              "span",
                              eN,
                              e.toDisplayString(q.$t("已下载")),
                              1
                              /* TEXT */
                            ),
                            P.installId ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "ss-btn sm",
                              disabled: !!V.value,
                              "data-test": `mm-asr-reinstall-${P.key}`,
                              onClick: (a) => re([P.installId], !0)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(V.value === P.installId ? "ri-loader-4-line spin" : "ri-refresh-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(q.$t("重新下载")),
                                1
                                /* TEXT */
                              )
                            ], 8, tN)) : e.createCommentVNode("v-if", !0)
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : P.installId ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "ss-btn sm",
                          disabled: !!V.value,
                          "data-test": `mm-asr-install-${P.key}`,
                          onClick: (a) => re([P.installId])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(V.value === P.installId ? "ri-loader-4-line spin" : "ri-download-2-line")
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createTextVNode(
                            e.toDisplayString(q.$t("下载")),
                            1
                            /* TEXT */
                          )
                        ], 8, lN)) : (e.openBlock(), e.createElementBlock(
                          "small",
                          nN,
                          e.toDisplayString(q.$t("在 设置 → 语音 下载")),
                          1
                          /* TEXT */
                        ))
                      ])
                    ], 8, G1))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode(
              "p",
              aN,
              e.toDisplayString(q.$t("表中是字错率（越低越准），用同一批带标准答案的录音在本机实测；耗时按这台电脑的配置估算。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("label", oN, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(q.$t("转写时用")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode(
                "select",
                {
                  "onUpdate:modelValue": x[4] || (x[4] = (P) => k.value = P),
                  "data-test": "mm-asr-pref",
                  onChange: x[5] || (x[5] = (P) => u())
                },
                [
                  e.createElementVNode(
                    "option",
                    sN,
                    e.toDisplayString(q.$t("自动（推荐）：装了 FireRedASR2 用它，否则 SenseVoice")),
                    1
                    /* TEXT */
                  ),
                  x[19] || (x[19] = e.createElementVNode(
                    "option",
                    { value: "firered" },
                    "FireRedASR2",
                    -1
                    /* CACHED */
                  )),
                  x[20] || (x[20] = e.createElementVNode(
                    "option",
                    { value: "sensevoice" },
                    "SenseVoice",
                    -1
                    /* CACHED */
                  )),
                  x[21] || (x[21] = e.createElementVNode(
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
                [e.vModelSelect, k.value]
              ])
            ])
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : r.value && _.value === "cloud" ? (e.openBlock(), e.createElementBlock("div", rN, [
        e.createElementVNode("label", iN, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(q.$t("服务商")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "select",
            {
              "onUpdate:modelValue": x[6] || (x[6] = (P) => i.provider = P),
              "data-test": "mm-asr-cloud-provider",
              onChange: h
            },
            [
              e.createElementVNode(
                "option",
                cN,
                e.toDisplayString(q.$t("阿里云百炼 · Qwen3-ASR-Flash（方言好）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "option",
                dN,
                e.toDisplayString(q.$t("硅基流动 · SenseVoice / TeleSpeech 方言")),
                1
                /* TEXT */
              ),
              x[22] || (x[22] = e.createElementVNode(
                "option",
                { value: "openai" },
                "OpenAI",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "option",
                mN,
                e.toDisplayString(q.$t("其他（OpenAI 兼容接口）")),
                1
                /* TEXT */
              )
            ],
            544
            /* NEED_HYDRATION, NEED_PATCH */
          ), [
            [e.vModelSelect, i.provider]
          ])
        ]),
        e.createElementVNode("label", uN, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(q.$t("接口地址")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": x[7] || (x[7] = (P) => i.baseUrl = P),
              type: "url",
              spellcheck: "false",
              placeholder: "https://…/v1",
              "data-test": "mm-asr-cloud-url"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelText, i.baseUrl]
          ])
        ]),
        e.createElementVNode("label", pN, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(q.$t("模型")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": x[8] || (x[8] = (P) => i.model = P),
              type: "text",
              spellcheck: "false",
              list: "mm-asr-models",
              "data-test": "mm-asr-cloud-model"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelText, i.model]
          ]),
          e.createElementVNode("datalist", vN, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(I.value, (P) => (e.openBlock(), e.createElementBlock("option", {
                key: P,
                value: P
              }, null, 8, kN))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ]),
        e.createElementVNode("label", yN, [
          e.createElementVNode("span", null, [
            x[23] || (x[23] = e.createTextVNode(
              "API Key ",
              -1
              /* CACHED */
            )),
            r.value.asr.cloud?.hasKey ? (e.openBlock(), e.createElementBlock(
              "em",
              gN,
              e.toDisplayString(q.$t("已保存")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("span", fN, [
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": x[9] || (x[9] = (P) => i.apiKey = P),
              type: b.value ? "text" : "password",
              autocomplete: "new-password",
              spellcheck: "false",
              placeholder: r.value.asr.cloud?.hasKey ? q.$t("已保存，点右边的眼睛查看") : q.$t("粘贴 API Key"),
              "data-test": "mm-asr-cloud-key"
            }, null, 8, NN), [
              [e.vModelDynamic, i.apiKey]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-asr__eye",
              title: b.value ? q.$t("隐藏") : q.$t("查看"),
              "data-test": "mm-asr-cloud-eye",
              onClick: oe
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(b.value ? "ri-eye-off-line" : "ri-eye-line")
                },
                null,
                2
                /* CLASS */
              )
            ], 8, VN)
          ]),
          W.value ? (e.openBlock(), e.createElementBlock(
            "a",
            {
              key: 0,
              class: "ss-link mm-asr__keylink",
              href: "#",
              onClick: e.withModifiers(Y, ["prevent"])
            },
            e.toDisplayString(q.$t("去哪拿 API Key")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode("p", EN, [
          x[24] || (x[24] = e.createElementVNode(
            "i",
            { class: "ri-information-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(q.$t("选在线接口后，会议录音会按片段（每段不超过 20 秒）上传到这个服务转写，按服务商的价格计费；认人（声纹）仍在本机。API Key 只加密保存在这台电脑。")),
            1
            /* TEXT */
          )
        ]),
        T.value ? (e.openBlock(), e.createElementBlock(
          "p",
          {
            key: 0,
            class: e.normalizeClass(["ss-note", U.value ? "ok" : "danger"]),
            "data-test": "mm-asr-cloud-test-msg"
          },
          [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(U.value ? "ri-checkbox-circle-line" : "ri-error-warning-line")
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
        e.createElementVNode("div", $N, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: o.value,
            "data-test": "mm-asr-cloud-test",
            onClick: D
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(c.value === "test" ? "ri-loader-4-line spin" : "ri-plug-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(q.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, bN),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !i.model.trim() || !(i.apiKey.trim() || r.value.asr.cloud?.hasKey),
            "data-test": "mm-asr-cloud-save",
            onClick: R
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(c.value === "save" ? "ri-loader-4-line spin" : "ri-save-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(q.$t("保存并使用")),
              1
              /* TEXT */
            )
          ], 8, hN),
          r.value.asr.cloud ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-link",
            disabled: o.value,
            "data-test": "mm-asr-cloud-clear",
            onClick: te
          }, e.toDisplayString(q.$t("清除在线接口")), 9, _N)) : e.createCommentVNode("v-if", !0)
        ])
      ])) : e.createCommentVNode("v-if", !0),
      V.value && d.value !== null ? (e.openBlock(), e.createElementBlock("div", BN, [
        e.createElementVNode(
          "i",
          {
            style: e.normalizeStyle({ width: `${d.value}%` })
          },
          null,
          4
          /* STYLE */
        )
      ])) : e.createCommentVNode("v-if", !0),
      g.value ? (e.openBlock(), e.createElementBlock(
        "p",
        SN,
        e.toDisplayString(g.value),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0),
      N.value ? (e.openBlock(), e.createElementBlock("p", DN, [
        x[25] || (x[25] = e.createElementVNode(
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
}), nl = /* @__PURE__ */ de(wN, [["__scopeId", "data-v-aa00b6e5"]]), CN = {
  class: "mm-sa",
  "data-test": "mm-ai"
}, TN = { class: "mm-sp__head" }, IN = {
  key: 0,
  class: "ss-note danger"
}, MN = { class: "mm-sa__block" }, AN = { class: "ss-muted" }, jN = { class: "mm-sa__block" }, zN = { class: "mm-sa__range" }, LN = { class: "ss-muted" }, FN = { class: "mm-sa__block" }, PN = { class: "ss-field" }, UN = ["placeholder"], ON = { class: "ss-field" }, RN = ["placeholder"], qN = { class: "ss-field" }, KN = ["placeholder"], HN = { class: "ss-actions" }, WN = ["disabled"], GN = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsAi",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(n, { emit: v }) {
    const l = n, p = v, E = ge.useNotificationStore(), r = e.ref(!1), s = e.ref(""), o = e.reactive({ voiceprintThreshold: 0.55, planPrompt: "", summaryPrompt: "", organizePrompt: "" });
    function c(d) {
      const $ = d.ai ?? { voiceprintThreshold: 0.55 };
      return {
        voiceprintThreshold: Number.isFinite($.voiceprintThreshold) ? $.voiceprintThreshold : 0.55,
        planPrompt: $.planPrompt ?? "",
        summaryPrompt: $.summaryPrompt ?? "",
        organizePrompt: $.organizePrompt ?? ""
      };
    }
    const N = e.computed(() => JSON.stringify(c(l.settings)) !== JSON.stringify({ ...o, voiceprintThreshold: Number(o.voiceprintThreshold) }));
    function V() {
      Object.assign(o, c(l.settings));
    }
    e.watch(() => l.settings, V, { immediate: !0 });
    async function g() {
      r.value = !0, s.value = "";
      try {
        const d = Math.max(0, Math.min(1, Number(o.voiceprintThreshold) || 0.55)), $ = {
          voiceprintThreshold: Math.round(d * 100) / 100,
          // 空串 = 用内置（不用 undefined：JSON 往返会丢字段，主进程深合并时清不掉旧提示词）
          planPrompt: o.planPrompt.trim(),
          summaryPrompt: o.summaryPrompt.trim(),
          organizePrompt: o.organizePrompt.trim()
        }, _ = await Z("settings.save", { patch: { ai: $ } });
        E.success(t.t("AI 能力配置已保存")), p("saved", _);
      } catch (d) {
        s.value = ee.errorMessage(d);
      } finally {
        r.value = !1;
      }
    }
    return (d, $) => (e.openBlock(), e.createElementBlock("div", CN, [
      e.createElementVNode("header", TN, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(d.$t("AI 能力配置")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(d.$t("转写、声纹识别、执行方案和总结报告用到的 AI。文字类 AI 用你在应用里选的模型；模型不可用时都有确定性兜底，流程不会断。报告里的数字由系统计算，模型只写叙述。")),
            1
            /* TEXT */
          )
        ])
      ]),
      s.value ? (e.openBlock(), e.createElementBlock("p", IN, [
        $[4] || ($[4] = e.createElementVNode(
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
      e.createElementVNode("section", MN, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(d.$t("转写")),
          1
          /* TEXT */
        ),
        e.createVNode(nl),
        e.createElementVNode(
          "p",
          AN,
          e.toDisplayString(d.$t("录音和录屏都按停顿切片后逐段转写；文字记录（txt / docx / srt / vtt 等）跳过转写。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", jN, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(d.$t("声纹识别")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", zN, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(d.$t("相似度下限")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": $[0] || ($[0] = (_) => o.voiceprintThreshold = _),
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
          LN,
          e.toDisplayString(d.$t("只和本场参会人的声纹比对；低于下限的发言人留给主持人试听后指认。调高更严（指认更多），调低更松（可能认错）。默认 0.55。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", FN, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(d.$t("提示词")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(d.$t("留空 = 用内置提示词")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", PN, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(d.$t("纪要整理（按议题 / 时间线整理、识别决议、3 行摘要）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": $[1] || ($[1] = (_) => o.organizePrompt = _),
            rows: "4",
            placeholder: d.$t("留空使用内置")
          }, null, 8, UN), [
            [e.vModelText, o.organizePrompt]
          ])
        ]),
        e.createElementVNode("label", ON, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(d.$t("执行方案（从决议拆任务：每项一个责任部门、执行事项、交付标准、建议完成时间）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": $[2] || ($[2] = (_) => o.planPrompt = _),
            rows: "4",
            placeholder: d.$t("留空使用内置")
          }, null, 8, RN), [
            [e.vModelText, o.planPrompt]
          ])
        ]),
        e.createElementVNode("label", qN, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(d.$t("项目总结（概况、关键决策、任务完成情况、变更与裁决记录）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": $[3] || ($[3] = (_) => o.summaryPrompt = _),
            rows: "4",
            placeholder: d.$t("留空使用内置")
          }, null, 8, KN), [
            [e.vModelText, o.summaryPrompt]
          ])
        ])
      ]),
      e.createElementVNode("div", HN, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: r.value || !N.value,
          "data-test": "mm-ai-save",
          onClick: g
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
            e.toDisplayString(d.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, WN),
        N.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: V
          },
          e.toDisplayString(d.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), YN = /* @__PURE__ */ de(GN, [["__scopeId", "data-v-4bd27b96"]]), JN = {
  class: "mm-pf",
  "data-test": "mm-push-failed"
}, QN = { class: "mm-pf__head" }, ZN = ["disabled", "title"], XN = { class: "ss-muted" }, xN = {
  key: 1,
  class: "ss-note danger"
}, eV = {
  key: 2,
  class: "mm-pf__empty"
}, tV = {
  key: 3,
  class: "ss-table-wrap"
}, lV = { class: "ss-table" }, nV = { class: "num" }, aV = ["data-test"], oV = { class: "nowrap" }, sV = { class: "nowrap" }, rV = { class: "mm-pf__err" }, iV = { class: "num" }, cV = ["disabled", "data-test", "onClick"], dV = {
  key: 4,
  class: "ss-muted"
}, mV = /* @__PURE__ */ e.defineComponent({
  __name: "PushFailedList",
  setup(n) {
    const v = e.ref([]), l = e.ref(0), p = e.ref(!1), E = e.ref(""), r = e.ref(""), s = e.ref(null), o = e.computed(() => !!ce.value?.pushChannel || !!ce.value?.wecomConnected);
    async function c() {
      try {
        const g = await Z("notice.push.failed");
        v.value = g?.items ?? [], l.value = g?.total ?? 0, r.value = "";
      } catch (g) {
        r.value = ee.errorMessage(g);
      } finally {
        p.value = !0;
      }
    }
    async function N(g) {
      E.value = g || "all", r.value = "", s.value = null;
      try {
        s.value = await Z("notice.push.retry", g ? { ids: [g] } : { all: !0 }), await Promise.all([c(), Ve().catch(() => null)]);
      } catch (d) {
        r.value = ee.errorMessage(d);
      } finally {
        E.value = "";
      }
    }
    let V = null;
    return e.onMounted(() => {
      c(), V = Ae((g) => {
        g.type === "changed" && g.scope === "notice" && !E.value && c();
      });
    }), e.onBeforeUnmount(() => V?.()), (g, d) => (e.openBlock(), e.createElementBlock("section", JN, [
      e.createElementVNode("div", QN, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(g.$t("推送失败记录")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(g.$t("{n} 条", { n: l.value })),
            1
            /* TEXT */
          )
        ]),
        d[1] || (d[1] = e.createElementVNode(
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
          disabled: !!E.value || !o.value,
          title: o.value ? "" : g.$t("先配置并连接企业微信"),
          "data-test": "mm-push-retry-all",
          onClick: d[0] || (d[0] = ($) => N())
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
            e.toDisplayString(g.$t("全部重发")),
            1
            /* TEXT */
          )
        ], 8, ZN)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createElementVNode(
        "p",
        XN,
        e.toDisplayString(g.$t("企微卡片没发出去的通知（系统内消息中心照常有）。常见原因：手机页服务没开、接收人不在企微应用可见范围。处理好原因后再重发。")),
        1
        /* TEXT */
      ),
      s.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 0,
          class: e.normalizeClass(["ss-note", s.value.failed ? "danger" : "ok"]),
          "data-test": "mm-push-result"
        },
        [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(s.value.failed ? "ri-error-warning-line" : "ri-checkbox-circle-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(g.$t("重发成功 {a} 条，仍失败 {b} 条", { a: s.value.sent, b: s.value.failed })),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      r.value ? (e.openBlock(), e.createElementBlock("p", xN, [
        d[2] || (d[2] = e.createElementVNode(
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
      !v.value.length && p.value ? (e.openBlock(), e.createElementBlock(
        "p",
        eV,
        e.toDisplayString(g.$t("没有发送失败的通知")),
        1
        /* TEXT */
      )) : v.value.length ? (e.openBlock(), e.createElementBlock("div", tV, [
        e.createElementVNode("table", lV, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(g.$t("时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(g.$t("接收人")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(g.$t("通知")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(g.$t("失败原因")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                nV,
                e.toDisplayString(g.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(v.value, ($) => (e.openBlock(), e.createElementBlock("tr", {
                key: $.id,
                "data-test": `mm-push-row-${$.id}`
              }, [
                e.createElementVNode(
                  "td",
                  oV,
                  e.toDisplayString(e.unref(we)($.at)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  sV,
                  e.toDisplayString($.toName),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString($.title),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  rV,
                  e.toDisplayString($.error),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", iV, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !!E.value || !o.value,
                    "data-test": `mm-push-retry-${$.id}`,
                    onClick: (_) => N($.id)
                  }, e.toDisplayString(E.value === $.id ? g.$t("发送中…") : g.$t("重发")), 9, cV)
                ])
              ], 8, aV))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ])) : e.createCommentVNode("v-if", !0),
      l.value > v.value.length ? (e.openBlock(), e.createElementBlock(
        "small",
        dV,
        e.toDisplayString(g.$t("只列出最近 {n} 条", { n: v.value.length })),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), uV = /* @__PURE__ */ de(mV, [["__scopeId", "data-v-f0a4a0e3"]]), pV = {
  class: "mm-sw",
  "data-test": "mm-wecom"
}, vV = { class: "mm-sp__head" }, kV = {
  key: 0,
  class: "ss-note danger"
}, yV = { class: "mm-sw__form" }, gV = { class: "ss-grid" }, fV = { class: "ss-field" }, NV = { class: "ss-field" }, VV = { class: "ss-field" }, EV = {
  key: 0,
  class: "mm-sw__set"
}, $V = { class: "mm-sw__secret" }, bV = ["type", "placeholder"], hV = ["title", "disabled"], _V = { class: "ss-field" }, BV = ["placeholder"], SV = { class: "ss-muted" }, DV = { class: "ss-actions" }, wV = ["disabled"], CV = ["disabled"], TV = {
  class: "mm-sw__form",
  "data-test": "mm-webhook"
}, IV = { class: "mm-sw__h" }, MV = { class: "mm-sw__steps" }, AV = { class: "ss-field" }, jV = {
  key: 0,
  class: "mm-sw__set",
  "data-test": "mm-webhook-set"
}, zV = ["placeholder"], LV = { class: "ss-muted" }, FV = { class: "ss-actions" }, PV = ["disabled"], UV = ["disabled"], OV = ["disabled"], RV = { class: "mm-sw__events" }, qV = { class: "ss-table-wrap" }, KV = { class: "ss-table" }, HV = { class: "num" }, WV = { class: "wrap" }, GV = { class: "wrap" }, YV = { class: "ss-muted" }, JV = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsWecom",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(n, { emit: v }) {
    const l = n, p = v, E = t.t("标题 + 摘要 + 按钮"), r = [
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
    ], s = De.useDialog(), o = ge.useNotificationStore(), c = e.ref(!1), N = e.ref(""), V = e.ref(""), g = e.ref(null), d = e.reactive({ corpId: "", agentId: "", secret: "", cardBaseUrl: "" }), $ = e.computed(() => !!ce.value?.wecomConnected), _ = e.computed(() => ce.value?.pushChannel ?? ($.value ? "app" : null)), k = e.ref(""), i = e.ref(!1);
    async function b() {
      if (!i.value && !d.secret && l.settings.wecom.hasSecret)
        try {
          const j = await Z("wecom.secret.reveal");
          d.secret = j?.secret || "";
        } catch (j) {
          V.value = ee.errorMessage(j);
          return;
        }
      i.value = !i.value;
    }
    const T = e.ref(null), U = e.computed(() => !d.corpId.trim() && !d.agentId.trim()), C = e.computed(() => U.value ? !!(l.settings.wecom.corpId || l.settings.wecom.agentId || l.settings.wecom.hasSecret) : !!d.corpId.trim() && !!d.agentId.trim() && (l.settings.wecom.hasSecret || !!d.secret));
    e.watch(() => l.settings.wecom, (j) => {
      Object.assign(d, { corpId: j?.corpId ?? "", agentId: j?.agentId ?? "", secret: d.secret, cardBaseUrl: j?.cardBaseUrl ?? "" });
    }, { immediate: !0 });
    async function L() {
      if (!(U.value && !await s.confirm({
        title: t.t("断开企微"),
        message: t.t("清空企微配置后，通讯录不再从企微同步，通知只进系统内消息中心。确定吗？"),
        danger: !0
      }))) {
        c.value = !0, N.value = "save", V.value = "", g.value = null;
        try {
          const j = { corpId: d.corpId.trim(), agentId: d.agentId.trim(), cardBaseUrl: d.cardBaseUrl.trim() };
          d.secret && (j.secret = d.secret), await Z("wecom.save", j), U.value && (d.secret = "", i.value = !1), o.success(U.value ? t.t("已断开企微") : t.t("企微配置已保存")), p("saved"), await Ve().catch(() => null);
        } catch (j) {
          V.value = ee.errorMessage(j);
        } finally {
          c.value = !1, N.value = "";
        }
      }
    }
    async function I(j, z) {
      c.value = !0, N.value = j, V.value = "", T.value = null;
      try {
        await z();
      } catch (Q) {
        T.value = { ok: !1, error: ee.errorMessage(Q) };
      } finally {
        c.value = !1, N.value = "";
      }
    }
    function W() {
      return I("hook", async () => {
        await Z("wecom.webhook.save", { url: k.value.trim() }), k.value = "", o.success(t.t("群机器人已保存")), p("saved"), await Ve().catch(() => null);
      });
    }
    function w() {
      return I("hookTest", async () => {
        const j = await Z("wecom.webhook.test");
        T.value = { ok: !!j?.ok, error: j?.error };
      });
    }
    async function F() {
      await s.confirm({ title: t.t("移除群机器人"), message: t.t("移除后通知不再发到企微群（自建应用照常）。确定吗？"), danger: !0 }) && await I("hook", async () => {
        await Z("wecom.webhook.save", { url: "" }), o.success(t.t("已移除群机器人")), p("saved"), await Ve().catch(() => null);
      });
    }
    async function B() {
      c.value = !0, N.value = "test", V.value = "", g.value = null;
      try {
        const j = await Z("wecom.test");
        g.value = { ok: !!j?.ok, error: j?.error }, await Ve().catch(() => null);
      } catch (j) {
        g.value = { ok: !1, error: ee.errorMessage(j) };
      } finally {
        c.value = !1, N.value = "";
      }
    }
    return (j, z) => (e.openBlock(), e.createElementBlock("div", pV, [
      e.createElementVNode("header", vV, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(j.$t("消息推送")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(j.$t("配置企业微信自建应用后，通讯录真实同步、14 类通知以卡片推到企微；没配置时用演示组织，通知只进系统内消息中心。卡片只放标题、摘要和按钮，长文在系统内看。")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(j.$t("配不了自建应用（要 CorpID、Secret 和企业可信 IP）时，可以只配一个「企微群机器人」：通知发到一个企微群里并点名提醒相关的人，见下方。")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode(
          "span",
          {
            class: e.normalizeClass(["ss-chip", _.value ? "ok" : "warn"]),
            "data-test": "mm-wecom-state"
          },
          e.toDisplayString(_.value === "app" ? j.$t("企微已连接") : _.value === "webhook" ? j.$t("群机器人已连接") : j.$t("未连接企微")),
          3
          /* TEXT, CLASS */
        )
      ]),
      V.value ? (e.openBlock(), e.createElementBlock("p", kV, [
        z[8] || (z[8] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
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
      g.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 1,
          class: e.normalizeClass(["ss-note", g.value.ok ? "ok" : "danger"]),
          "data-test": "mm-wecom-test-result"
        },
        [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(g.value.ok ? "ri-checkbox-circle-line" : "ri-error-warning-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(g.value.ok ? j.$t("连接正常") : g.value.error || j.$t("连接失败")),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", yV, [
        e.createElementVNode("div", gV, [
          e.createElementVNode("label", fV, [
            z[9] || (z[9] = e.createElementVNode(
              "span",
              null,
              "CorpID",
              -1
              /* CACHED */
            )),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": z[0] || (z[0] = (Q) => d.corpId = Q),
                type: "text",
                autocomplete: "off",
                spellcheck: "false",
                "data-test": "mm-wecom-corp"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, d.corpId]
            ])
          ]),
          e.createElementVNode("label", NV, [
            z[10] || (z[10] = e.createElementVNode(
              "span",
              null,
              "AgentID",
              -1
              /* CACHED */
            )),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": z[1] || (z[1] = (Q) => d.agentId = Q),
                type: "text",
                autocomplete: "off",
                spellcheck: "false",
                "data-test": "mm-wecom-agent"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, d.agentId]
            ])
          ]),
          e.createElementVNode("label", VV, [
            e.createElementVNode("span", null, [
              z[11] || (z[11] = e.createTextVNode(
                "Secret ",
                -1
                /* CACHED */
              )),
              n.settings.wecom.hasSecret ? (e.openBlock(), e.createElementBlock(
                "em",
                EV,
                e.toDisplayString(j.$t("已配置")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("span", $V, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": z[2] || (z[2] = (Q) => d.secret = Q),
                type: i.value ? "text" : "password",
                autocomplete: "new-password",
                spellcheck: "false",
                placeholder: n.settings.wecom.hasSecret ? j.$t("已保存，点右边的眼睛查看") : j.$t("应用的 Secret"),
                "data-test": "mm-wecom-secret"
              }, null, 8, bV), [
                [e.vModelDynamic, d.secret]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-sw__eye",
                title: i.value ? j.$t("隐藏") : j.$t("查看"),
                disabled: c.value,
                "data-test": "mm-wecom-secret-eye",
                onClick: b
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(i.value ? "ri-eye-off-line" : "ri-eye-line")
                  },
                  null,
                  2
                  /* CLASS */
                )
              ], 8, hV)
            ])
          ])
        ]),
        e.createElementVNode("label", _V, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(j.$t("卡片跳转地址前缀")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": z[3] || (z[3] = (Q) => d.cardBaseUrl = Q),
            type: "url",
            placeholder: j.$t("留空 = 用手机页服务的局域网地址，如 http://192.168.1.10:8260"),
            spellcheck: "false",
            "data-test": "mm-wecom-base"
          }, null, 8, BV), [
            [e.vModelText, d.cardBaseUrl]
          ])
        ]),
        e.createElementVNode(
          "p",
          SV,
          e.toDisplayString(j.$t("Secret 只保存在本机（系统加密存储），不会显示出来。卡片按钮会跳到「前缀 + 每人专属链接」，员工手机要能访问这个地址（同一局域网或可信域名）。CorpID 和 AgentID 都清空后保存 = 断开企微。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("div", DV, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: c.value || !C.value,
            "data-test": "mm-wecom-save",
            onClick: L
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(c.value && N.value === "save" ? "ri-loader-4-line spin" : "ri-save-line")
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
          ], 8, wV),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: c.value || !n.settings.wecom.hasSecret && !$.value,
            "data-test": "mm-wecom-test",
            onClick: B
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(c.value && N.value === "test" ? "ri-loader-4-line spin" : "ri-plug-line")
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
          ], 8, CV),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-profile",
            onClick: z[4] || (z[4] = (Q) => e.unref(be)(e.unref(Ce).profile))
          }, [
            e.createTextVNode(
              e.toDisplayString(j.$t("打开企微·我的企业")) + " ",
              1
              /* TEXT */
            ),
            z[12] || (z[12] = e.createElementVNode(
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
            onClick: z[5] || (z[5] = (Q) => e.unref(be)(e.unref(Ce).apps))
          }, [
            e.createTextVNode(
              e.toDisplayString(j.$t("打开企微·应用管理")) + " ",
              1
              /* TEXT */
            ),
            z[13] || (z[13] = e.createElementVNode(
              "i",
              { class: "ri-external-link-line" },
              null,
              -1
              /* CACHED */
            ))
          ])
        ])
      ]),
      e.createElementVNode("section", TV, [
        e.createElementVNode("h4", IV, [
          e.createTextVNode(
            e.toDisplayString(j.$t("企微群机器人")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(j.$t("没有自建应用时用：通知发到一个企微群里，并点名提醒要处理的人")),
            1
            /* TEXT */
          ),
          z[15] || (z[15] = e.createTextVNode()),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-webhook-doc",
            onClick: z[6] || (z[6] = (Q) => e.unref(be)(e.unref(Ce).webhookDoc))
          }, [
            e.createTextVNode(
              e.toDisplayString(j.$t("查看企微官方说明")) + " ",
              1
              /* TEXT */
            ),
            z[14] || (z[14] = e.createElementVNode(
              "i",
              { class: "ri-external-link-line" },
              null,
              -1
              /* CACHED */
            ))
          ])
        ]),
        e.createElementVNode("ol", MV, [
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
        e.createElementVNode("label", AV, [
          e.createElementVNode("span", null, [
            e.createTextVNode(
              e.toDisplayString(j.$t("Webhook 地址")) + " ",
              1
              /* TEXT */
            ),
            n.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock(
              "em",
              jV,
              e.toDisplayString(j.$t("已配置")) + " " + e.toDisplayString(n.settings.wecom.webhookMasked),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": z[7] || (z[7] = (Q) => k.value = Q),
            type: "password",
            autocomplete: "off",
            spellcheck: "false",
            placeholder: n.settings.wecom.hasWebhook ? j.$t("已配置，要换地址再粘贴") : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
            "data-test": "mm-webhook-url"
          }, null, 8, zV), [
            [e.vModelText, k.value]
          ])
        ]),
        e.createElementVNode(
          "p",
          LV,
          e.toDisplayString(j.$t("地址里的 key 等于发消息的凭据，只保存在本机（系统加密存储），不会显示出来。配了自建应用时通知发给个人，群机器人不再发。群消息里的按钮不带个人令牌：手机上打开过自己专属链接的人点了能直接进入。每个机器人每分钟最多发 20 条，同一事件的几个人合成一条。")),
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
              e.toDisplayString(T.value.ok ? j.$t("已发到群里，请到企微群里看一眼") : T.value.error || j.$t("发送失败")),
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
            class: "ss-btn primary",
            disabled: c.value || !k.value.trim(),
            "data-test": "mm-webhook-save",
            onClick: W
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(c.value && N.value === "hook" ? "ri-loader-4-line spin" : "ri-save-line")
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
          ], 8, PV),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: c.value || !n.settings.wecom.hasWebhook,
            "data-test": "mm-webhook-test",
            onClick: w
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(c.value && N.value === "hookTest" ? "ri-loader-4-line spin" : "ri-send-plane-line")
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
          ], 8, UV),
          n.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-btn",
            disabled: c.value,
            "data-test": "mm-webhook-remove",
            onClick: F
          }, [
            z[16] || (z[16] = e.createElementVNode(
              "i",
              { class: "ri-delete-bin-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(j.$t("移除")),
              1
              /* TEXT */
            )
          ], 8, OV)) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      e.createVNode(uV),
      e.createElementVNode("section", RV, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(j.$t("14 类通知")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(j.$t("只发提醒，不改任何状态")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", qV, [
          e.createElementVNode("table", KV, [
            e.createElementVNode("thead", null, [
              e.createElementVNode("tr", null, [
                z[17] || (z[17] = e.createElementVNode(
                  "th",
                  null,
                  "#",
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(j.$t("事件")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(j.$t("接收人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(j.$t("卡片内容")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode("tbody", null, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(r, (Q, O) => e.createElementVNode("tr", { key: O }, [
                  e.createElementVNode(
                    "td",
                    HV,
                    e.toDisplayString(O + 1),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(Q.event),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    WV,
                    e.toDisplayString(Q.to),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    GV,
                    e.toDisplayString(Q.card),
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
          YV,
          e.toDisplayString(j.$t("提醒周期（发言确认超时、到期提前、进度跟踪、周报）在「参数设置」里改。")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), QV = /* @__PURE__ */ de(JV, [["__scopeId", "data-v-c940056b"]]), ZV = {
  adminIds: [],
  projectCreatorIds: [],
  confirmTimeoutHours: 24,
  dueRemindDays: 1,
  trackCycleDays: 7,
  reportCycleDays: 7,
  wecom: { corpId: "", agentId: "", hasSecret: !1 },
  // 声纹认人门槛：2026-11-16 用真实 67 分钟会议录音实测，同一会议室不同人之间余弦最高 0.53、本人 0.67~0.77，取 0.55
  ai: { asr: "local", voiceprintThreshold: 0.55 }
}, XV = {
  class: "mm-spa",
  "data-test": "mm-params"
}, xV = { class: "mm-sp__head" }, eE = {
  key: 0,
  class: "ss-note danger"
}, tE = { class: "mm-spa__list" }, lE = { class: "mm-spa__num" }, nE = ["onUpdate:modelValue", "min", "max", "aria-label", "data-test"], aE = {
  key: 1,
  class: "ss-note warn"
}, oE = { class: "ss-actions" }, sE = ["disabled"], rE = /* @__PURE__ */ e.defineComponent({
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
    ], p = n, E = v, r = ge.useNotificationStore(), s = e.ref(!1), o = e.ref(""), c = e.reactive({ confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7 }), N = e.computed(() => l.some((_) => Number(c[_.key]) !== p.settings[_.key])), V = e.computed(() => {
      for (const _ of l) {
        const k = Number(c[_.key]);
        if (!Number.isInteger(k) || k < _.min || k > _.max) return t.t("「{t}」要填 {a}～{b} 之间的整数", { t: _.title, a: _.min, b: _.max });
      }
      return "";
    });
    function g() {
      for (const _ of l) c[_.key] = p.settings[_.key];
    }
    function d() {
      for (const _ of l) c[_.key] = ZV[_.key];
    }
    e.watch(() => p.settings, g, { immediate: !0 });
    async function $() {
      s.value = !0, o.value = "";
      try {
        const _ = Object.fromEntries(l.map((i) => [i.key, Number(c[i.key])])), k = await Z("settings.save", { patch: _ });
        r.success(t.t("参数已保存")), E("saved", k);
      } catch (_) {
        o.value = ee.errorMessage(_);
      } finally {
        s.value = !1;
      }
    }
    return (_, k) => (e.openBlock(), e.createElementBlock("div", XV, [
      e.createElementVNode("header", xV, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(_.$t("参数设置")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(_.$t("催办与提醒周期。提醒只推消息，不改任何状态；逾期是任务上的标记，不是状态。")),
            1
            /* TEXT */
          )
        ])
      ]),
      o.value ? (e.openBlock(), e.createElementBlock("p", eE, [
        k[0] || (k[0] = e.createElementVNode(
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
      e.createElementVNode("ul", tE, [
        (e.openBlock(), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(l, (i) => e.createElementVNode("li", {
            key: i.key
          }, [
            e.createElementVNode("div", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(i.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(i.hint),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("label", lE, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": (b) => c[i.key] = b,
                type: "number",
                min: i.min,
                max: i.max,
                step: "1",
                "aria-label": i.title,
                "data-test": `mm-param-${i.key}`
              }, null, 8, nE), [
                [
                  e.vModelText,
                  c[i.key],
                  void 0,
                  { number: !0 }
                ]
              ]),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(i.unit),
                1
                /* TEXT */
              )
            ])
          ])),
          64
          /* STABLE_FRAGMENT */
        ))
      ]),
      V.value ? (e.openBlock(), e.createElementBlock("p", aE, [
        k[1] || (k[1] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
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
      e.createElementVNode("div", oE, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: s.value || !N.value || !!V.value,
          "data-test": "mm-params-save",
          onClick: $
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
            e.toDisplayString(_.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, sE),
        N.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: g
          },
          e.toDisplayString(_.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-link",
            onClick: d
          },
          e.toDisplayString(_.$t("恢复默认")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), iE = /* @__PURE__ */ de(rE, [["__scopeId", "data-v-ae3507ae"]]), cE = {
  class: "mm-sm",
  "data-test": "mm-mobile-settings"
}, dE = { class: "mm-sp__head" }, mE = {
  key: 0,
  class: "ss-note danger"
}, uE = { class: "mm-sm__svc" }, pE = { class: "mm-sm__addr" }, vE = {
  key: 0,
  class: "mono"
}, kE = {
  key: 1,
  class: "muted"
}, yE = { class: "ss-muted" }, gE = { class: "mm-sm__tools" }, fE = { class: "mm-sm__qr" }, NE = { class: "mm-search" }, VE = ["placeholder", "aria-label"], EE = { class: "ss-table-wrap" }, $E = { class: "ss-table" }, bE = { class: "num" }, hE = { key: 0 }, _E = {
  colspan: "4",
  class: "mm-sm__empty"
}, BE = { class: "mm-sm__link" }, SE = { class: "mono" }, DE = ["src", "alt"], wE = {
  key: 1,
  class: "ss-muted"
}, CE = { class: "num" }, TE = ["disabled", "title", "data-test", "onClick"], IE = ["disabled", "data-test", "onClick"], ME = { class: "mm-sm__foot" }, AE = ["aria-label"], jE = ["disabled", "aria-label"], zE = ["onClick"], LE = ["disabled", "aria-label"], FE = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsMobile",
  props: {
    people: {},
    depts: {}
  },
  setup(n) {
    const v = n, l = De.useDialog(), p = ge.useNotificationStore(), E = e.ref({ running: !!ce.value?.mobile.running, url: ce.value?.mobile.url }), r = e.ref(""), s = e.ref(""), o = e.ref(""), c = e.ref(1), N = e.ref(!1), V = e.reactive({}), g = e.reactive({}), d = (C) => v.depts.find((L) => L.id === C)?.name || "", $ = e.computed(() => v.people.filter((C) => !C.left && Dt(C, d(C.deptId), o.value))), _ = e.computed(() => Qt($.value, c.value, 10));
    e.watch(o, () => {
      c.value = 1;
    });
    async function k() {
      try {
        const C = await Z("mobile.status");
        C && (E.value = { running: !!C.running, url: C.url });
      } catch (C) {
        s.value = ee.errorMessage(C);
      }
    }
    async function i(C) {
      !V[C] || g[C] || (g[C] = await Gt.toDataURL(V[C], { margin: 1, width: 240 }).catch(() => ""));
    }
    async function b(C) {
      r.value = C.id, s.value = "";
      try {
        if (!V[C.id]) {
          const L = rt(await Z("mobile.link", { personId: C.id }));
          if (!L) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          V[C.id] = L;
        }
        N.value && await i(C.id), await it(V[C.id]) && p.success(t.t("已复制 {name} 的专属链接", { name: C.name }));
      } catch (L) {
        s.value = ee.errorMessage(L);
      } finally {
        r.value = "";
      }
    }
    async function T(C) {
      if (await l.confirm({
        title: t.t("重置专属链接"),
        message: t.t("重置后 {name} 的旧链接立即失效（包括已发出的企微卡片按钮），需要把新链接重新发给本人。确定吗？", { name: C.name }),
        danger: !0,
        confirmLabel: t.t("重置")
      })) {
        r.value = C.id, s.value = "";
        try {
          const I = rt(await Z("mobile.link", { personId: C.id, reset: !0 }));
          if (!I) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          V[C.id] = I, delete g[C.id], N.value && await i(C.id), p.success(t.t("已重置 {name} 的专属链接", { name: C.name }));
        } catch (I) {
          s.value = ee.errorMessage(I);
        } finally {
          r.value = "";
        }
      }
    }
    e.watch(N, (C) => {
      C && Object.keys(V).forEach((L) => {
        i(L);
      });
    });
    let U = null;
    return e.onMounted(() => {
      k(), U = Ae((C) => {
        C.type === "mobile" && (E.value = { running: C.running, url: C.url }, C.running || (Object.keys(V).forEach((L) => delete V[L]), Object.keys(g).forEach((L) => delete g[L])));
      });
    }), e.onBeforeUnmount(() => U?.()), (C, L) => (e.openBlock(), e.createElementBlock("div", cE, [
      e.createElementVNode("header", dE, [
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
            class: e.normalizeClass(["ss-chip", E.value.running ? "ok" : ""]),
            "data-test": "mm-mobile-settings-state"
          },
          e.toDisplayString(E.value.running ? C.$t("运行中") : C.$t("未开启")),
          3
          /* TEXT, CLASS */
        )
      ]),
      s.value ? (e.openBlock(), e.createElementBlock("p", mE, [
        L[5] || (L[5] = e.createElementVNode(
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
      e.createElementVNode("section", uE, [
        e.createElementVNode("div", pE, [
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(C.$t("局域网地址")),
            1
            /* TEXT */
          ),
          E.value.running && E.value.url ? (e.openBlock(), e.createElementBlock(
            "b",
            vE,
            e.toDisplayString(E.value.url),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock(
            "b",
            kE,
            e.toDisplayString(C.$t("服务未开启")),
            1
            /* TEXT */
          ))
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn",
          "data-test": "mm-mobile-goto-home",
          onClick: L[0] || (L[0] = (I) => e.unref(he)("home"))
        }, [
          L[6] || (L[6] = e.createElementVNode(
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
        yE,
        e.toDisplayString(C.$t("专属链接只发给本人，泄露了可以让管理员重置。")),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", gE, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(C.$t("每人专属链接")),
          1
          /* TEXT */
        ),
        L[8] || (L[8] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", fE, [
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": L[1] || (L[1] = (I) => N.value = I),
              type: "checkbox",
              "data-test": "mm-mobile-qr"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelCheckbox, N.value]
          ]),
          e.createTextVNode(
            e.toDisplayString(C.$t("同时显示二维码")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", NE, [
          L[7] || (L[7] = e.createElementVNode(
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
            "onUpdate:modelValue": L[2] || (L[2] = (I) => o.value = I),
            type: "search",
            placeholder: C.$t("搜索员工"),
            "aria-label": C.$t("搜索员工")
          }, null, 8, VE), [
            [e.vModelText, o.value]
          ])
        ])
      ]),
      e.createElementVNode("div", EE, [
        e.createElementVNode("table", $E, [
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
                bE,
                e.toDisplayString(C.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            _.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", hE, [
              e.createElementVNode(
                "td",
                _E,
                e.toDisplayString(C.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(_.value.rows, (I) => (e.openBlock(), e.createElementBlock("tr", {
                key: I.id
              }, [
                e.createElementVNode("td", null, [
                  e.createVNode(We, {
                    name: I.name
                  }, null, 8, ["name"])
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(d(I.deptId) || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", BE, [
                  V[I.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode(
                        "span",
                        SE,
                        e.toDisplayString(V[I.id]),
                        1
                        /* TEXT */
                      ),
                      N.value && g[I.id] ? (e.openBlock(), e.createElementBlock("img", {
                        key: 0,
                        src: g[I.id],
                        alt: C.$t("{name} 的专属链接二维码", { name: I.name }),
                        width: "120",
                        height: "120"
                      }, null, 8, DE)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock("span", wE, "—"))
                ]),
                e.createElementVNode("td", CE, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !E.value.running || r.value === I.id,
                    title: E.value.running ? "" : C.$t("先开启手机页服务"),
                    "data-test": `mm-mobile-link-${I.id}`,
                    onClick: (W) => b(I)
                  }, e.toDisplayString(V[I.id] ? C.$t("复制链接") : C.$t("生成并复制")), 9, TE),
                  V[I.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      L[9] || (L[9] = e.createElementVNode(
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
                        onClick: (W) => T(I)
                      }, e.toDisplayString(C.$t("重置")), 9, IE)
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
      e.createElementVNode("footer", ME, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(C.$t("共 {n} 人", { n: $.value.length })),
          1
          /* TEXT */
        ),
        L[12] || (L[12] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        _.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": C.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: _.value.page <= 1,
            "aria-label": C.$t("上一页"),
            onClick: L[3] || (L[3] = (I) => c.value = _.value.page - 1)
          }, [...L[10] || (L[10] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, jE),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(_.value.pages, (I) => (e.openBlock(), e.createElementBlock("button", {
              key: I,
              type: "button",
              class: e.normalizeClass({ on: I === _.value.page }),
              onClick: (W) => c.value = I
            }, e.toDisplayString(I), 11, zE))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: _.value.page >= _.value.pages,
            "aria-label": C.$t("下一页"),
            onClick: L[4] || (L[4] = (I) => c.value = _.value.page + 1)
          }, [...L[11] || (L[11] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, LE)
        ], 8, AE)) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), PE = /* @__PURE__ */ de(FE, [["__scopeId", "data-v-d5d7ac31"]]), UE = {
  class: "mm-sd",
  "data-test": "mm-demo"
}, OE = { class: "mm-sp__head" }, RE = {
  key: 0,
  class: "ss-note danger"
}, qE = { class: "ss-note warn" }, KE = { class: "mm-sd__cards" }, HE = { class: "mm-sd__card" }, WE = ["disabled"], GE = { class: "mm-sd__card" }, YE = ["disabled"], JE = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsDemo",
  emits: ["changed"],
  setup(n, { emit: v }) {
    const l = v, p = De.useDialog(), E = ge.useNotificationStore(), r = e.ref(!1), s = e.ref(""), o = e.ref("");
    async function c(g, d) {
      r.value = !0, s.value = g, o.value = "";
      try {
        await Z(g === "load" ? "demo.load" : "demo.clear"), await Ve().catch(() => null), E.success(d), l("changed");
      } catch ($) {
        o.value = ee.errorMessage($);
      } finally {
        r.value = !1, s.value = "";
      }
    }
    async function N() {
      await p.confirm({
        title: t.t("载入演示数据"),
        message: t.t("载入演示组织和示例项目？工作台里已有正式数据时，请先确认不会和演示数据混在一起。"),
        confirmLabel: t.t("载入")
      }) && await c("load", t.t("演示数据已载入"));
    }
    async function V() {
      await p.confirm({
        title: t.t("清空数据"),
        message: t.t("删除全部项目、会议（含上传的文件）、任务和通知，不能撤销；组织、声纹与系统设置保留。确定清空吗？"),
        confirmLabel: t.t("清空"),
        danger: !0
      }) && await c("clear", t.t("数据已清空"));
    }
    return (g, d) => (e.openBlock(), e.createElementBlock("div", UE, [
      e.createElementVNode("header", OE, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(g.$t("演示数据")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(g.$t("一键载入演示组织（20 人、6 个部门）和 3 个项目，以及若干会议、任务、异议，与原型同名，用来演示完整闭环或培训；也可以一键清空。")),
            1
            /* TEXT */
          )
        ])
      ]),
      o.value ? (e.openBlock(), e.createElementBlock("p", RE, [
        d[0] || (d[0] = e.createElementVNode(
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
      e.createElementVNode("p", qE, [
        d[1] || (d[1] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(g.$t("演示数据和正式数据在同一个工作台里。正式使用前请先清空演示数据；清空不能撤销。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("div", KE, [
        e.createElementVNode("section", HE, [
          d[2] || (d[2] = e.createElementVNode(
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
              e.toDisplayString(g.$t("载入演示数据")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(g.$t("载入后右上角「当前身份」可以切到任意演示人员，看每个角色的按钮")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: r.value,
            "data-test": "mm-demo-load",
            onClick: N
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(r.value && s.value === "load" ? "ri-loader-4-line spin" : "ri-download-2-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(g.$t("载入")),
              1
              /* TEXT */
            )
          ], 8, WE)
        ]),
        e.createElementVNode("section", GE, [
          d[3] || (d[3] = e.createElementVNode(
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
              e.toDisplayString(g.$t("清空数据")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(g.$t("删除全部项目、会议（含上传的文件）、任务和通知；组织、声纹与系统设置保留")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn danger",
            disabled: r.value,
            "data-test": "mm-demo-clear",
            onClick: V
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(r.value && s.value === "clear" ? "ri-loader-4-line spin" : "ri-delete-bin-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(g.$t("清空")),
              1
              /* TEXT */
            )
          ], 8, YE)
        ])
      ])
    ]));
  }
}), QE = /* @__PURE__ */ de(JE, [["__scopeId", "data-v-2c906f2d"]]), ZE = {
  class: "mm-settings",
  "data-test": "mm-settings-tab"
}, XE = { class: "mm-pagehead" }, xE = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-settings-denied"
}, e$ = {
  key: 1,
  class: "mm-settings__grid"
}, t$ = ["aria-label"], l$ = ["aria-current", "data-test", "onClick"], n$ = { class: "mm-settings__panel" }, a$ = {
  key: 0,
  class: "ss-note danger"
}, o$ = {
  key: 1,
  class: "ss-muted"
}, s$ = /* @__PURE__ */ e.defineComponent({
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
    ], p = e.ref("voiceprint");
    e.watch(yt, (T) => {
      T && l.some((U) => U.key === T) && (p.value = T), T && (yt.value = "");
    }, { immediate: !0 });
    const E = e.ref(null), r = e.ref([]), s = e.ref([]), o = e.ref(0), c = e.ref(""), N = e.computed(() => !!ce.value?.me.isAdmin);
    async function V() {
      try {
        E.value = await Z("settings.get"), c.value = "";
      } catch (T) {
        c.value = ee.errorMessage(T);
      }
    }
    async function g() {
      try {
        const T = await Z("people.list");
        r.value = T?.people ?? [], s.value = T?.depts ?? [];
      } catch (T) {
        c.value = ee.errorMessage(T);
      }
    }
    let d = 0;
    async function $() {
      d = Date.now(), o.value += 1, await Promise.all([V(), g(), Ve().catch(() => null)]);
    }
    async function _(T) {
      T && typeof T == "object" && "adminIds" in T ? E.value = T : await V(), await Ve().catch(() => null);
    }
    let k = null, i = null;
    e.onMounted(() => {
      N.value && $(), i = Ae((T) => {
        T.type !== "changed" || !["all", "org", "settings"].includes(T.scope) || (k && clearTimeout(k), k = setTimeout(() => {
          k = null, N.value && $();
        }, 300));
      });
    }), e.watch(N, (T) => {
      T && !E.value && $();
    });
    function b() {
      k || !N.value || Date.now() - d < 800 || (k = setTimeout(() => {
        k = null, $();
      }, 300));
    }
    return v({ refresh: b }), e.onBeforeUnmount(() => {
      i?.(), k && clearTimeout(k);
    }), (T, U) => (e.openBlock(), e.createElementBlock("div", ZE, [
      e.createElementVNode("header", XE, [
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
      N.value ? (e.openBlock(), e.createElementBlock("div", e$, [
        e.createElementVNode("nav", {
          class: "mm-smenu",
          "aria-label": T.$t("设置项")
        }, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(l, (C) => e.createElementVNode("button", {
              key: C.key,
              type: "button",
              class: e.normalizeClass({ on: p.value === C.key }),
              "aria-current": p.value === C.key ? "page" : void 0,
              "data-test": `mm-settings-menu-${C.key}`,
              onClick: (L) => p.value = C.key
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
            ], 10, l$)),
            64
            /* STABLE_FRAGMENT */
          ))
        ], 8, t$),
        e.createElementVNode("section", n$, [
          c.value ? (e.openBlock(), e.createElementBlock("p", a$, [
            U[0] || (U[0] = e.createElementVNode(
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
          !E.value && !c.value ? (e.openBlock(), e.createElementBlock(
            "p",
            o$,
            e.toDisplayString(T.$t("加载中…")),
            1
            /* TEXT */
          )) : E.value ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 2 },
            [
              p.value === "voiceprint" ? (e.openBlock(), e.createBlock(Cf, {
                key: 0,
                people: r.value,
                depts: s.value,
                "refresh-seq": o.value
              }, null, 8, ["people", "depts", "refresh-seq"])) : p.value === "org" ? (e.openBlock(), e.createBlock(u1, {
                key: 1,
                people: r.value,
                depts: s.value,
                onChanged: $
              }, null, 8, ["people", "depts"])) : p.value === "roles" ? (e.openBlock(), e.createBlock(_1, {
                key: 2,
                settings: E.value,
                people: r.value,
                depts: s.value,
                onSaved: _
              }, null, 8, ["settings", "people", "depts"])) : p.value === "ai" ? (e.openBlock(), e.createBlock(YN, {
                key: 3,
                settings: E.value,
                onSaved: _
              }, null, 8, ["settings"])) : p.value === "wecom" ? (e.openBlock(), e.createBlock(QV, {
                key: 4,
                settings: E.value,
                onSaved: _
              }, null, 8, ["settings"])) : p.value === "params" ? (e.openBlock(), e.createBlock(iE, {
                key: 5,
                settings: E.value,
                onSaved: _
              }, null, 8, ["settings"])) : p.value === "mobile" ? (e.openBlock(), e.createBlock(PE, {
                key: 6,
                people: r.value,
                depts: s.value
              }, null, 8, ["people", "depts"])) : (e.openBlock(), e.createBlock(QE, {
                key: 7,
                onChanged: $
              }))
            ],
            64
            /* STABLE_FRAGMENT */
          )) : e.createCommentVNode("v-if", !0)
        ])
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        xE,
        e.toDisplayString(T.$t("只有管理员可以查看和修改系统设置。如需调整，请联系管理员。")),
        1
        /* TEXT */
      ))
    ]));
  }
}), r$ = /* @__PURE__ */ de(s$, [["__scopeId", "data-v-0fcda9a3"]]), i$ = ["aria-label"], c$ = { class: "mm-sw2" }, d$ = { class: "mm-sw2__head" }, m$ = { class: "mm-sw2__title" }, u$ = {
  class: "mm-sw2__progress",
  "data-test": "mm-setup-progress"
}, p$ = { class: "mm-bar" }, v$ = { class: "mm-sw2__body" }, k$ = ["aria-label"], y$ = ["data-test", "onClick"], g$ = { class: "mm-sw2__num" }, f$ = {
  key: 0,
  class: "ri-check-line"
}, N$ = { class: "mm-sw2__stxt" }, V$ = { class: "mm-sw2__panel" }, E$ = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-identity"
}, $$ = { class: "ss-muted" }, b$ = ["placeholder"], h$ = { class: "mm-sw2__people" }, _$ = ["disabled", "data-test", "onClick"], B$ = {
  key: 0,
  class: "ss-muted"
}, S$ = {
  key: 0,
  class: "ss-note danger"
}, D$ = {
  key: 0,
  class: "ss-note danger"
}, w$ = {
  key: 1,
  class: "ss-note"
}, C$ = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-models"
}, T$ = { class: "ss-muted" }, I$ = {
  class: "mm-sw2__hw",
  "data-test": "mm-setup-hw"
}, M$ = { class: "mm-sw2__items" }, A$ = {
  class: "ss-chip ok",
  "data-test": "mm-setup-spk-ok"
}, j$ = ["disabled"], z$ = ["disabled"], L$ = {
  class: "ss-chip ok",
  "data-test": "mm-setup-ovl-ok"
}, F$ = ["disabled"], P$ = ["disabled"], U$ = {
  key: 0,
  class: "ss-muted mono mm-sw2__log",
  "data-test": "mm-setup-install-log"
}, O$ = {
  key: 1,
  class: "ss-note danger"
}, R$ = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-org"
}, q$ = { class: "ss-muted" }, K$ = {
  class: "ss-note info",
  "data-test": "mm-setup-org-now"
}, H$ = { class: "mm-sw2__opts" }, W$ = ["disabled"], G$ = { class: "mm-sw2__row" }, Y$ = ["disabled"], J$ = { class: "mm-sw2__links" }, Q$ = { class: "mm-sw2__form" }, Z$ = { class: "mm-sw2__secret" }, X$ = ["type", "placeholder"], x$ = ["title", "disabled"], eb = ["disabled"], tb = {
  class: "mm-sw2__guide",
  "data-test": "mm-setup-app-guide"
}, lb = { class: "mm-sw2__ol" }, nb = {
  key: 0,
  class: "ss-note warn mm-sw2__ip",
  "data-test": "mm-setup-egress-ip"
}, ab = { class: "mono" }, ob = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-push"
}, sb = { class: "ss-muted" }, rb = { class: "mm-sw2__box" }, ib = { class: "mm-sw2__boxhead" }, cb = { class: "mm-sw2__ol" }, db = { class: "mm-sw2__row" }, mb = ["placeholder"], ub = ["disabled"], pb = ["disabled"], vb = { class: "mm-sw2__box" }, kb = {
  class: "ss-muted",
  "data-test": "mm-setup-mentionable"
}, yb = { class: "mm-sw2__row" }, gb = { class: "mm-sw2__who" }, fb = ["placeholder"], Nb = ["disabled"], Vb = { class: "ss-muted" }, Eb = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-mobile-step"
}, $b = { class: "ss-muted" }, bb = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-voice"
}, hb = { class: "ss-muted" }, _b = {
  key: 0,
  class: "ss-note warn"
}, Bb = { class: "mm-sw2__consent" }, Sb = { class: "mm-sw2__row" }, Db = ["disabled"], wb = ["disabled"], Cb = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-ai"
}, Tb = { class: "ss-muted" }, Ib = ["disabled"], Mb = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-finish"
}, Ab = { class: "mm-sw2__sum" }, jb = ["onClick"], zb = { class: "ss-muted" }, Lb = {
  key: 7,
  class: "ss-note danger",
  "data-test": "mm-setup-error"
}, Fb = { class: "mm-sw2__foot" }, Pb = ["disabled"], Ub = ["disabled"], Ob = /* @__PURE__ */ e.defineComponent({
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
    ], p = [...l.map((M) => M.key), "finish"], E = v, r = e.ref(null), s = e.ref("models"), o = e.computed(() => p.indexOf(s.value)), c = e.reactive(/* @__PURE__ */ new Set()), N = e.ref(""), V = e.ref(""), g = e.ref(!1), d = e.ref(""), $ = e.ref(""), _ = e.ref(""), k = e.ref(null), i = e.reactive({ corpId: "", agentId: "", secret: "" }), b = e.ref(""), T = e.ref(null), U = e.ref(""), C = e.ref(!1), L = e.ref(null), I = e.ref(null), W = e.ref(null), w = e.ref(!1), F = e.ref(!1), B = e.ref(!1), j = e.ref([]), z = e.ref([]), Q = e.ref(""), O = e.computed(() => {
      const M = Q.value.trim(), H = M ? j.value.filter((A) => A.name.includes(M)) : j.value, le = [];
      for (const A of z.value) {
        const X = H.filter((J) => J.deptId === A.id);
        X.length && le.push({ id: A.id, name: A.name, people: X });
      }
      const ke = H.filter((A) => !z.value.some((X) => X.id === A.deptId));
      return ke.length && le.push({ id: "_", name: t.t("其他"), people: ke }), le;
    }), S = e.computed(() => /60020|可信 IP|trusted IP/i.test(V.value) ? /(\d{1,3}(?:\.\d{1,3}){3})/.exec(V.value)?.[1] ?? "" : "");
    async function y() {
      try {
        await navigator.clipboard.writeText(S.value);
      } catch {
      }
    }
    const u = /当前身份无效|请先选择身份|identity is invalid|select an identity/i;
    async function h() {
      try {
        r.value = await Z("setup.status"), N.value = "", B.value = !1, U.value = r.value.me.mobile || "", !i.corpId && r.value.wecom?.corpId && (i.corpId = r.value.wecom.corpId), !i.agentId && r.value.wecom?.agentId && (i.agentId = r.value.wecom.agentId), Ne(r.value.modelDownload);
      } catch (M) {
        const H = ee.errorMessage(M);
        u.test(H) ? await K() : N.value = H;
      }
    }
    async function K() {
      try {
        const M = await Z("people.list");
        z.value = M?.depts ?? [], j.value = M?.people ?? [];
      } catch {
      }
      Q.value = "", B.value = !0;
    }
    function D(M) {
      return P("identity", async () => {
        await Z("identity.set", { personId: M }), nt(), await Ve().catch(() => null), B.value = !1, await h();
      });
    }
    async function R() {
      if (!F.value && !i.secret && r.value?.wecom?.hasSecret)
        try {
          const M = await Z("wecom.secret.reveal");
          i.secret = M?.secret || "";
        } catch (M) {
          V.value = ee.errorMessage(M);
          return;
        }
      F.value = !F.value;
    }
    function te(M) {
      const H = r.value;
      if (!H) return !1;
      switch (M) {
        case "models":
          return (H.models.asrReady || H.asr?.mode === "cloud" && !!H.asr.cloud?.hasKey) && H.models.speaker && H.models.python && H.models.ffmpeg;
        case "org":
          return H.org.people > 0 && (H.org.source !== "demo" || w.value);
        case "push":
          return !!H.push.channel;
        case "mobile":
          return H.mobile.running;
        case "voice":
          return H.me.voiceprint;
        case "ai":
          return !!W.value?.ok;
      }
    }
    function oe(M) {
      return M === "finish" ? "todo" : te(M) ? "done" : c.has(M) ? "skipped" : "todo";
    }
    const Y = e.computed(() => l.filter((M) => te(M.key)).length);
    function ne(M) {
      const H = r.value;
      if (!H) return "";
      switch (M) {
        case "models": {
          const le = H.asr?.mode === "cloud" ? t.t("在线接口") : H.recommend.engine === "firered" ? "FireRedASR2" : "SenseVoice";
          return te(M) ? t.t("{m} 和声纹模型已就绪", { m: le }) : t.t("推荐 {m}", { m: le });
        }
        case "org":
          return t.t("{src} · {n} 人", { src: re.value, n: H.org.people });
        case "push":
          return H.push.channel === "app" ? t.t("企微自建应用") : H.push.channel === "webhook" ? t.t("企微群机器人") : t.t("只进消息中心");
        case "mobile":
          return H.mobile.running ? t.t("运行中") : t.t("未开启");
        case "voice":
          return H.me.voiceprint ? t.t("已采集") : t.t("未采集");
        case "ai":
          return W.value ? W.value.ok ? t.t("可用") : t.t("没连上") : t.t("未测试");
      }
    }
    const re = e.computed(() => {
      const M = r.value?.org.source;
      return M === "wecom" ? t.t("企微通讯录") : M === "import" ? t.t("导入的通讯录") : M === "demo" ? t.t("演示组织") : t.t("还没有组织");
    }), ue = e.computed(() => ({ good: t.t("配置很好"), ok: t.t("够用"), weak: t.t("偏弱") })[r.value?.recommend.tier || "ok"]), ye = e.computed(() => ({ good: "ok", ok: "brand", weak: "warn" })[r.value?.recommend.tier || "ok"]), q = e.computed(() => t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
      dept: r.value?.me.deptName || "",
      name: r.value?.me.name || ""
    }));
    let x = 0;
    async function P(M, H) {
      x++, g.value = !0, d.value = M, V.value = "";
      try {
        await H();
      } catch (le) {
        V.value = ee.errorMessage(le);
      } finally {
        x = Math.max(0, x - 1), g.value = x > 0, x || (d.value = "");
      }
    }
    function a(M) {
      M && (s.value = M, V.value = "");
    }
    function m() {
      s.value !== "finish" && c.add(s.value), a(p[o.value + 1]);
    }
    e.watch(s, (M) => {
      M === "mobile" && r.value && !r.value.mobile.running && P("mobile", async () => {
        await Z("mobile.start"), await h(), await Ve().catch(() => null);
      });
    });
    const f = () => window.electronAPI?.pyExt;
    let ae = null, se = null;
    const ve = e.computed(() => r.value?.recommend.overlapInstallId || "speaker-overlap-seg3");
    function Ne(M) {
      if (!M) return;
      const H = [r.value?.recommend.speakerInstallId || "speaker-campplus", ve.value], le = H.find((A) => M.activeId === A) || H.find((A) => (M.queue || []).includes(A)) || "", ke = !!$.value;
      $.value = le, le ? (_.value = M.activeId === le ? M.line || t.t("正在下载…") : t.t("已排队，等待前一个模型完成…"), V.value = "") : ke && (M.error ? (V.value = M.error, _.value = "") : _.value = M.line || t.t("下载完成"));
    }
    async function ie(M, H = !1) {
      $.value = M, _.value = t.t("开始下载…"), V.value = "";
      try {
        const ke = await Z("model.download.start", { ids: [M], ...H ? { force: !0 } : {} });
        Ne(ke);
        return;
      } catch (ke) {
        const A = ee.errorMessage(ke);
        if (!/未知操作|unexpected action/i.test(A)) {
          $.value = "", V.value = A;
          return;
        }
      }
      const le = f();
      if (!le?.install) {
        $.value = "", V.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        H && le.remove && await le.remove(M);
        const ke = await le.install(M);
        ke?.ok ? _.value = t.t("下载完成") : V.value = ke?.error || t.t("下载失败"), await h();
      } catch (ke) {
        V.value = ee.errorMessage(ke);
      } finally {
        $.value = "";
      }
    }
    function fe() {
      return P("demo", async () => {
        const M = r.value?.org.source !== "demo" ? await Z("org.sync", { source: "demo" }) : null;
        if (M?.error) throw new Error(M.error);
        w.value = !0, await Ve().catch(() => null), M?.needIdentity ? await K() : await h();
      });
    }
    function $e() {
      return P("import", async () => {
        const M = await Z("org.importFile");
        M && (k.value = M, await Ve().catch(() => null), M.needIdentity ? await K() : await h());
      });
    }
    function je() {
      return P("app", async () => {
        const M = { corpId: i.corpId.trim(), agentId: i.agentId.trim() };
        i.secret && (M.secret = i.secret), await Z("wecom.save", M);
        const H = await Z("org.sync");
        if (H?.error) throw new Error(H.error);
        await Ve().catch(() => null), H?.needIdentity ? await K() : await h();
      });
    }
    function Ue() {
      return P("hook", async () => {
        T.value = null, await Z("wecom.webhook.save", { url: b.value.trim() }), b.value = "", await h(), await Ve().catch(() => null);
      });
    }
    function Oe() {
      return P("hookTest", async () => {
        const M = await Z("wecom.webhook.test");
        T.value = { ok: !!M?.ok, error: M?.error };
      });
    }
    function vt() {
      return P("mobileNo", async () => {
        r.value && (await Z("org.person.contact", { personId: r.value.me.id, mobile: U.value.trim() }), await h());
      });
    }
    function Xe() {
      return P("voice", async () => {
        if (!(!L.value || !r.value)) {
          I.value = null;
          try {
            const M = await Z("voiceprint.enrollData", { personId: r.value.me.id, consent: !0, data: L.value.data, ext: L.value.ext });
            I.value = { ok: !0, seconds: M?.seconds };
          } catch (M) {
            I.value = { ok: !1, error: ee.errorMessage(M) };
          }
          await h();
        }
      });
    }
    function xe() {
      return P("voice", async () => {
        if (r.value) {
          I.value = null;
          try {
            const M = await Z("voiceprint.import", { personId: r.value.me.id, consent: !0 });
            M && (I.value = { ok: !0, seconds: M.seconds });
          } catch (M) {
            I.value = { ok: !1, error: ee.errorMessage(M) };
          }
          await h();
        }
      });
    }
    function et() {
      return P("llm", async () => {
        W.value = await Z("setup.llmTest");
      });
    }
    function tt() {
      return P("finish", async () => {
        await Z("setup.finish"), await Ve().catch(() => null), E("done");
      });
    }
    return e.onMounted(() => {
      h(), se = Ae((H) => {
        if (H.type !== "model_download") return;
        const le = $.value;
        Ne(H.status), le && !$.value && h();
      });
      const M = f();
      M?.onInstallProgress && (ae = M.onInstallProgress((H) => {
        H?.id && H.id === $.value && H.line && (_.value = String(H.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        ae?.();
      } catch {
      }
      try {
        se?.();
      } catch {
      }
    }), (M, H) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-setup-overlay",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": M.$t("配置引导"),
      "data-test": "mm-setup"
    }, [
      e.createElementVNode("div", c$, [
        e.createElementVNode("header", d$, [
          e.createElementVNode("div", m$, [
            e.createElementVNode(
              "h2",
              null,
              e.toDisplayString(M.$t("配置引导")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(M.$t("把泰途会议智能管理要用到的配置一步步配好。每一步都可以先跳过，之后点右上角「配置引导」继续。")),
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
              onClick: H[0] || (H[0] = (le) => E("close"))
            },
            e.toDisplayString(M.$t("稍后再说")),
            1
            /* TEXT */
          )
        ]),
        e.createCommentVNode(" 进度条固定在顶部，内容区自己滚 "),
        e.createElementVNode("div", u$, [
          e.createElementVNode("i", p$, [
            e.createElementVNode(
              "b",
              {
                style: e.normalizeStyle({ width: `${Math.round(Y.value / l.length * 100)}%` })
              },
              null,
              4
              /* STYLE */
            )
          ]),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(M.$t("已完成 {a} / {b}", { a: Y.value, b: l.length })),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", v$, [
          e.createElementVNode("nav", {
            class: "mm-sw2__steps",
            "aria-label": M.$t("步骤")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(l, (le, ke) => e.createElementVNode("button", {
                key: le.key,
                type: "button",
                class: e.normalizeClass({ on: s.value === le.key, ok: oe(le.key) === "done", skip: oe(le.key) === "skipped" }),
                "data-test": `mm-setup-step-${le.key}`,
                onClick: (A) => a(le.key)
              }, [
                e.createElementVNode("span", g$, [
                  oe(le.key) === "done" ? (e.openBlock(), e.createElementBlock("i", f$)) : (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(ke + 1),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ]),
                e.createElementVNode("span", N$, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(le.title),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(ne(le.key)),
                    1
                    /* TEXT */
                  )
                ])
              ], 10, y$)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, k$),
          e.createElementVNode("section", V$, [
            e.createCommentVNode(" 通讯录换成新的（企微同步 / 导入）后，原来的身份不在里面了：直接在这里选「你是谁」，选中的人成为管理员 "),
            B.value ? (e.openBlock(), e.createElementBlock("div", E$, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(M.$t("通讯录已更新，你是哪一位？")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                $$,
                e.toDisplayString(M.$t("组织已经换成新的通讯录（{n} 人），原来的演示身份不在里面了。选你自己，之后按你的身份继续配置；你会成为泰途会议智能管理的管理员。", { n: j.value.length })),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": H[1] || (H[1] = (le) => Q.value = le),
                class: "mm-sw2__search",
                type: "search",
                placeholder: M.$t("搜索姓名"),
                "data-test": "mm-setup-identity-search"
              }, null, 8, b$), [
                [e.vModelText, Q.value]
              ]),
              e.createElementVNode("div", h$, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(O.value, (le) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    {
                      key: le.id
                    },
                    [
                      e.createElementVNode(
                        "h5",
                        null,
                        e.toDisplayString(le.name),
                        1
                        /* TEXT */
                      ),
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(le.people, (ke) => (e.openBlock(), e.createElementBlock("button", {
                          key: ke.id,
                          type: "button",
                          class: "mm-sw2__person",
                          disabled: g.value,
                          "data-test": `mm-setup-me-${ke.id}`,
                          onClick: (A) => D(ke.id)
                        }, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(ke.name),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(ke.title || ""),
                            1
                            /* TEXT */
                          )
                        ], 8, _$))),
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
                  B$,
                  e.toDisplayString(M.$t("没有找到这个人")),
                  1
                  /* TEXT */
                ))
              ]),
              V.value ? (e.openBlock(), e.createElementBlock("p", S$, [
                H[23] || (H[23] = e.createElementVNode(
                  "i",
                  { class: "ri-error-warning-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(V.value),
                  1
                  /* TEXT */
                )
              ])) : e.createCommentVNode("v-if", !0)
            ])) : (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                N.value ? (e.openBlock(), e.createElementBlock("p", D$, [
                  H[24] || (H[24] = e.createElementVNode(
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
                !r.value && !N.value ? (e.openBlock(), e.createElementBlock("p", w$, [
                  H[25] || (H[25] = e.createElementVNode(
                    "i",
                    { class: "ri-loader-4-line spin" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(M.$t("正在检测…")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                r.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 2 },
                  [
                    e.createCommentVNode(" 1 电脑配置与语音模型 "),
                    s.value === "models" ? (e.openBlock(), e.createElementBlock("div", C$, [
                      e.createElementVNode(
                        "h3",
                        null,
                        e.toDisplayString(M.$t("电脑配置与语音模型")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "p",
                        T$,
                        e.toDisplayString(M.$t("按这台电脑的配置推荐跑得动的最准的转写模型（录音不出电脑）；也可以改填自己的在线语音识别接口。认人（声纹）始终在本机。")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("div", I$, [
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(M.$t("处理器")),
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
                            e.toDisplayString(M.$t("{n} 核", { n: r.value.hardware.cores })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(M.$t("内存")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "b",
                            null,
                            e.toDisplayString(M.$t("{n} GB", { n: r.value.hardware.memGb })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(M.$t("模型所在磁盘剩余")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "b",
                            null,
                            e.toDisplayString(r.value.hardware.freeDiskGb === null ? "—" : M.$t("{n} GB", { n: r.value.hardware.freeDiskGb })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(M.$t("评级")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("b", null, [
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["ss-chip", ye.value])
                              },
                              e.toDisplayString(ue.value),
                              3
                              /* TEXT, CLASS */
                            )
                          ])
                        ])
                      ]),
                      e.createVNode(nl, {
                        "data-test": "mm-setup-asr",
                        onChanged: h
                      }),
                      e.createElementVNode("ul", M$, [
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(M.$t("声纹模型 CAM++")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(M.$t("用来按声音认出是谁在发言")),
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
                                A$,
                                e.toDisplayString(M.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!$.value,
                                "data-test": "mm-setup-spk-reinstall",
                                onClick: H[2] || (H[2] = (le) => ie(r.value.recommend.speakerInstallId, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass($.value === r.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-refresh-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(M.$t("重新下载")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, j$)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn primary sm",
                            disabled: !!$.value,
                            "data-test": "mm-setup-spk-install",
                            onClick: H[3] || (H[3] = (le) => ie(r.value.recommend.speakerInstallId))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass($.value === r.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-download-2-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(M.$t("下载")),
                              1
                              /* TEXT */
                            )
                          ], 8, z$))
                        ]),
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(M.$t("重叠说话检测模型")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(M.$t("可选，1.5 MB：两人同时说话时分开认人；不装也能正常处理")),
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
                                L$,
                                e.toDisplayString(M.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!$.value,
                                "data-test": "mm-setup-ovl-reinstall",
                                onClick: H[4] || (H[4] = (le) => ie(ve.value, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass($.value === ve.value ? "ri-loader-4-line spin" : "ri-refresh-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(M.$t("重新下载")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, F$)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn sm",
                            disabled: !!$.value,
                            "data-test": "mm-setup-ovl-install",
                            onClick: H[5] || (H[5] = (le) => ie(ve.value))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass($.value === ve.value ? "ri-loader-4-line spin" : "ri-download-2-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(M.$t("下载")),
                              1
                              /* TEXT */
                            )
                          ], 8, P$))
                        ]),
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(M.$t("本机语音运行组件")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(M.$t("随应用自带的 Python 和 ffmpeg")),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode(
                            "span",
                            {
                              class: e.normalizeClass(["ss-chip", r.value.models.python && r.value.models.ffmpeg ? "ok" : "bad"])
                            },
                            e.toDisplayString(r.value.models.python && r.value.models.ffmpeg ? M.$t("正常") : M.$t("缺失")),
                            3
                            /* TEXT, CLASS */
                          )
                        ])
                      ]),
                      _.value ? (e.openBlock(), e.createElementBlock(
                        "p",
                        U$,
                        e.toDisplayString(_.value),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      r.value.models.python && r.value.models.ffmpeg ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", O$, [
                        H[26] || (H[26] = e.createElementVNode(
                          "i",
                          { class: "ri-error-warning-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(M.$t("本机语音运行组件不完整，录音没法处理。请重新安装应用，或到应用的 设置 → 语音 里修复。")),
                          1
                          /* TEXT */
                        )
                      ]))
                    ])) : s.value === "org" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.createCommentVNode(" 2 组织架构 "),
                        e.createElementVNode("div", R$, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(M.$t("组织架构")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            q$,
                            e.toDisplayString(M.$t("任务按部门派给部门负责人，发言人只在本场参会人里认，都要先有组织架构。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("p", K$, [
                            H[27] || (H[27] = e.createElementVNode(
                              "i",
                              { class: "ri-team-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(M.$t("现在：{src} · {n} 人 · {d} 个部门", { src: re.value, n: r.value.org.people, d: r.value.org.depts })),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode("div", H$, [
                            e.createElementVNode("article", null, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(M.$t("先用演示组织")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(M.$t("20 人、6 个部门，和原型同名，适合演示和培训。右上角「当前身份」能切到任意人推进流程。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: g.value,
                                "data-test": "mm-setup-org-demo",
                                onClick: fe
                              }, e.toDisplayString(r.value.org.source === "demo" ? M.$t("就用演示组织") : M.$t("换回演示组织")), 9, W$)
                            ]),
                            e.createElementVNode("article", null, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(M.$t("导入通讯录表格（推荐）")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(M.$t("企业微信管理后台 → 通讯录 → 批量导入/导出 → 导出成员，把导出的表格直接导进来。自己整理的表格也行：至少要有「姓名」「部门」，「手机」「账号」「是否部门负责人」「直属上级」有就更好。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("div", G$, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-btn primary sm",
                                  disabled: g.value,
                                  "data-test": "mm-setup-org-import",
                                  onClick: $e
                                }, [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(d.value === "import" ? "ri-loader-4-line spin" : "ri-file-excel-2-line")
                                    },
                                    null,
                                    2
                                    /* CLASS */
                                  ),
                                  e.createTextVNode(
                                    e.toDisplayString(M.$t("选择表格导入")),
                                    1
                                    /* TEXT */
                                  )
                                ], 8, Y$),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-contacts",
                                  onClick: H[6] || (H[6] = (le) => e.unref(be)(e.unref(Ce).contacts))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(M.$t("去企微后台导出")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  H[28] || (H[28] = e.createElementVNode(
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
                                e.toDisplayString(M.$t("企业微信自建应用")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(M.$t("有自建应用（CorpID、AgentID、Secret，且本机出口 IP 在企业可信 IP 里）时，直接从企微同步通讯录，通知按人发卡片。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("div", J$, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-profile",
                                  onClick: H[7] || (H[7] = (le) => e.unref(be)(e.unref(Ce).profile))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(M.$t("打开企微·我的企业（查 CorpID）")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  H[29] || (H[29] = e.createElementVNode(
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
                                  onClick: H[8] || (H[8] = (le) => e.unref(be)(e.unref(Ce).apps))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(M.$t("打开企微·应用管理")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  H[30] || (H[30] = e.createElementVNode(
                                    "i",
                                    { class: "ri-external-link-line" },
                                    null,
                                    -1
                                    /* CACHED */
                                  ))
                                ])
                              ]),
                              e.createElementVNode("div", Q$, [
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": H[9] || (H[9] = (le) => i.corpId = le),
                                    type: "text",
                                    placeholder: "CorpID",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-corp"
                                  },
                                  null,
                                  512
                                  /* NEED_PATCH */
                                ), [
                                  [e.vModelText, i.corpId]
                                ]),
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": H[10] || (H[10] = (le) => i.agentId = le),
                                    type: "text",
                                    placeholder: "AgentID",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-agent"
                                  },
                                  null,
                                  512
                                  /* NEED_PATCH */
                                ), [
                                  [e.vModelText, i.agentId]
                                ]),
                                e.createElementVNode("span", Z$, [
                                  e.withDirectives(e.createElementVNode("input", {
                                    "onUpdate:modelValue": H[11] || (H[11] = (le) => i.secret = le),
                                    type: F.value ? "text" : "password",
                                    placeholder: r.value.wecom?.hasSecret ? M.$t("已保存，点右边的眼睛查看") : "Secret",
                                    autocomplete: "new-password",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-secret"
                                  }, null, 8, X$), [
                                    [e.vModelDynamic, i.secret]
                                  ]),
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "mm-sw2__eye",
                                    title: F.value ? M.$t("隐藏") : M.$t("查看"),
                                    disabled: g.value,
                                    "data-test": "mm-setup-secret-eye",
                                    onClick: R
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
                                  ], 8, x$)
                                ])
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: g.value || !i.corpId.trim() || !i.agentId.trim() || !i.secret && !r.value.push.appConfigured,
                                "data-test": "mm-setup-app-sync",
                                onClick: je
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(d.value === "app" ? "ri-loader-4-line spin" : "ri-refresh-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(M.$t("保存并同步通讯录")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, eb),
                              e.createElementVNode("details", tb, [
                                e.createElementVNode(
                                  "summary",
                                  null,
                                  e.toDisplayString(M.$t("第一次接入：在企业微信管理后台做这几步")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode("ol", lb, [
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(M.$t("应用管理 → 自建 → 创建应用；可见范围选全公司（应用只能读到可见范围里的部门和成员）")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: H[12] || (H[12] = (le) => e.unref(be)(e.unref(Ce).apps))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(M.$t("去打开")) + " ",
                                        1
                                        /* TEXT */
                                      ),
                                      H[31] || (H[31] = e.createElementVNode(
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
                                    e.toDisplayString(M.$t("应用详情 → 开发者接口 → 网页授权及 JS-SDK → 设置可信域名：填公司备案的域名，下载 WW_verify 开头的验证文件，放到网站根目录后点验证")),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "li",
                                    null,
                                    e.toDisplayString(M.$t("同一页「企业可信 IP」：填这台电脑所在网络的公网出口 IP。不知道就先点上面的「保存并同步通讯录」，失败时这里会显示要填的 IP")),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(M.$t("「我的企业」页面底部复制企业 ID（CorpID），应用详情里复制 AgentId 和 Secret，填到上面，再点「保存并同步通讯录」")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: H[13] || (H[13] = (le) => e.unref(be)(e.unref(Ce).profile))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(M.$t("去打开")) + " ",
                                        1
                                        /* TEXT */
                                      ),
                                      H[32] || (H[32] = e.createElementVNode(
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
                          S.value ? (e.openBlock(), e.createElementBlock("p", nb, [
                            H[34] || (H[34] = e.createElementVNode(
                              "i",
                              { class: "ri-global-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createElementVNode("span", null, [
                              e.createTextVNode(
                                e.toDisplayString(M.$t("企业微信要求把这个 IP 加进应用的「企业可信 IP」：")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "b",
                                ab,
                                e.toDisplayString(S.value),
                                1
                                /* TEXT */
                              )
                            ]),
                            e.createElementVNode(
                              "button",
                              {
                                type: "button",
                                class: "ss-btn sm",
                                onClick: y
                              },
                              e.toDisplayString(M.$t("复制")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              "data-test": "mm-setup-ip-open",
                              onClick: H[14] || (H[14] = (le) => e.unref(be)(e.unref(Ce).apps))
                            }, [
                              e.createTextVNode(
                                e.toDisplayString(M.$t("去应用管理填写")) + " ",
                                1
                                /* TEXT */
                              ),
                              H[33] || (H[33] = e.createElementVNode(
                                "i",
                                { class: "ri-external-link-line" },
                                null,
                                -1
                                /* CACHED */
                              ))
                            ])
                          ])) : e.createCommentVNode("v-if", !0),
                          k.value ? (e.openBlock(), e.createElementBlock(
                            "div",
                            {
                              key: 1,
                              class: e.normalizeClass(["ss-note", k.value.warnings?.length ? "warn" : "ok"]),
                              "data-test": "mm-setup-import-result"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(k.value.warnings?.length ? "ri-alert-line" : "ri-checkbox-circle-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createElementVNode("div", null, [
                                e.createElementVNode(
                                  "p",
                                  null,
                                  e.toDisplayString(M.$t("已导入 {n} 人、{d} 个部门（新增 {a}，变更 {c}，不在表里的 {l} 人标为离职）", { n: k.value.people, d: k.value.depts, a: k.value.added.length, c: k.value.changed.length, l: k.value.left.length })),
                                  1
                                  /* TEXT */
                                ),
                                (e.openBlock(!0), e.createElementBlock(
                                  e.Fragment,
                                  null,
                                  e.renderList(k.value.warnings || [], (le, ke) => (e.openBlock(), e.createElementBlock(
                                    "p",
                                    { key: ke },
                                    e.toDisplayString(le),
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
                    )) : s.value === "push" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 2 },
                      [
                        e.createCommentVNode(" 3 通知推送 "),
                        e.createElementVNode("div", ob, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(M.$t("通知推送")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            sb,
                            e.toDisplayString(M.$t("发言待确认、新任务、到期提醒这些通知发到哪里。不配也能用，通知只进系统内的消息中心。")),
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
                                " " + e.toDisplayString(r.value.push.channel === "app" ? M.$t("已连接企业微信自建应用：通知按人发卡片") : r.value.push.channel === "webhook" ? M.$t("已连接企微群机器人：通知发到群里") : M.$t("还没配置：通知只进消息中心")),
                                1
                                /* TEXT */
                              )
                            ],
                            2
                            /* CLASS */
                          ),
                          e.createElementVNode("article", rb, [
                            e.createElementVNode("div", ib, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(M.$t("企微群机器人（推荐，最省事）")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-link",
                                "data-test": "mm-setup-link-webhook-doc",
                                onClick: H[15] || (H[15] = (le) => e.unref(be)(e.unref(Ce).webhookDoc))
                              }, [
                                e.createTextVNode(
                                  e.toDisplayString(M.$t("查看企微官方说明")) + " ",
                                  1
                                  /* TEXT */
                                ),
                                H[35] || (H[35] = e.createElementVNode(
                                  "i",
                                  { class: "ri-external-link-line" },
                                  null,
                                  -1
                                  /* CACHED */
                                ))
                              ])
                            ]),
                            e.createElementVNode("ol", cb, [
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(M.$t("在企业微信里打开要接收通知的内部群，点右上角「…」")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(M.$t("选「消息推送」（旧版叫「群机器人」）→「添加」→ 新建一个，名字可以叫「会议助手」")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(M.$t("复制生成的 Webhook 地址，粘贴到下面保存，再点「测试发送」看群里有没有收到")),
                                1
                                /* TEXT */
                              )
                            ]),
                            e.createElementVNode("div", db, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": H[16] || (H[16] = (le) => b.value = le),
                                type: "password",
                                spellcheck: "false",
                                autocomplete: "off",
                                placeholder: r.value.push.hasWebhook ? M.$t("已配置 {m}，要换地址再粘贴", { m: r.value.push.webhookMasked }) : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
                                "data-test": "mm-setup-hook"
                              }, null, 8, mb), [
                                [e.vModelText, b.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn primary sm",
                                disabled: g.value || !b.value.trim(),
                                "data-test": "mm-setup-hook-save",
                                onClick: Ue
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(d.value === "hook" ? "ri-loader-4-line spin" : "ri-save-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(M.$t("保存")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, ub),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: g.value || !r.value.push.hasWebhook,
                                "data-test": "mm-setup-hook-test",
                                onClick: Oe
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(d.value === "hookTest" ? "ri-loader-4-line spin" : "ri-send-plane-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(M.$t("测试发送")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, pb)
                            ]),
                            T.value ? (e.openBlock(), e.createElementBlock(
                              "p",
                              {
                                key: 0,
                                class: e.normalizeClass(["ss-note", T.value.ok ? "ok" : "danger"]),
                                "data-test": "mm-setup-hook-result"
                              },
                              e.toDisplayString(T.value.ok ? M.$t("已发到群里，请到企微群里看一眼") : T.value.error),
                              3
                              /* TEXT, CLASS */
                            )) : e.createCommentVNode("v-if", !0)
                          ]),
                          e.createElementVNode("article", vb, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(M.$t("让群消息真正提醒到人")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(M.$t("群机器人按手机号或企微账号提醒本人（对方企微里会有提醒）。导入的通讯录里带了就不用管；演示时可以把你自己的手机号填上，群里就会提醒到你。")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "p",
                              kb,
                              e.toDisplayString(M.$t("现在能提醒到本人的：{a} / {b} 人", { a: r.value.org.mentionable, b: r.value.org.people })),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("div", yb, [
                              e.createElementVNode(
                                "span",
                                gb,
                                e.toDisplayString(r.value.me.name),
                                1
                                /* TEXT */
                              ),
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": H[17] || (H[17] = (le) => U.value = le),
                                type: "tel",
                                placeholder: M.$t("你的手机号"),
                                "data-test": "mm-setup-mobile"
                              }, null, 8, fb), [
                                [e.vModelText, U.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: g.value || U.value.trim() === (r.value.me.mobile || ""),
                                "data-test": "mm-setup-mobile-save",
                                onClick: vt
                              }, e.toDisplayString(M.$t("保存")), 9, Nb)
                            ]),
                            e.createElementVNode(
                              "p",
                              Vb,
                              e.toDisplayString(M.$t("其他人的手机号、企微账号在「系统设置 → 通讯录」里逐个填。")),
                              1
                              /* TEXT */
                            )
                          ])
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : s.value === "mobile" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 3 },
                      [
                        e.createCommentVNode(" 4 手机端 "),
                        e.createElementVNode("div", Eb, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(M.$t("手机端")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            $b,
                            e.toDisplayString(M.$t("同事用手机确认发言、接任务、录声纹，企微消息里的按钮也跳到这里。手机要和这台电脑在同一个网络。")),
                            1
                            /* TEXT */
                          ),
                          e.createVNode(Zt)
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : s.value === "voice" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 4 },
                      [
                        e.createCommentVNode(" 5 声纹 "),
                        e.createElementVNode("div", bb, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(M.$t("采集你的声纹")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            hb,
                            e.toDisplayString(M.$t("采集过声纹的人，上传会议录音后会被自动认出来。先录你自己的；其他同事可以扫码在手机上自己录，或管理员在「系统设置 → 声纹库」代为导入。")),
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
                                " " + e.toDisplayString(r.value.me.voiceprint ? M.$t("{name} 的声纹已采集（重新录会覆盖）", { name: r.value.me.name }) : M.$t("{name} 还没有采集声纹", { name: r.value.me.name })) + " · " + e.toDisplayString(M.$t("全公司已采集 {a} / {b} 人", { a: r.value.voiceprints.collected, b: r.value.voiceprints.total })),
                                1
                                /* TEXT */
                              )
                            ],
                            2
                            /* CLASS */
                          ),
                          r.value.models.speaker ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", _b, [
                            H[36] || (H[36] = e.createElementVNode(
                              "i",
                              { class: "ri-alert-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(M.$t("还没有下载声纹模型：请先在第 1 步下载。")),
                              1
                              /* TEXT */
                            )
                          ])),
                          e.createElementVNode("label", Bb, [
                            e.withDirectives(e.createElementVNode(
                              "input",
                              {
                                "onUpdate:modelValue": H[18] || (H[18] = (le) => C.value = le),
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
                              e.toDisplayString(M.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。")),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createVNode(ll, {
                            script: q.value,
                            disabled: g.value || !r.value.models.speaker,
                            onRecorded: H[19] || (H[19] = (le) => L.value = le),
                            onReset: H[20] || (H[20] = (le) => L.value = null)
                          }, null, 8, ["script", "disabled"]),
                          e.createElementVNode("div", Sb, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-btn primary",
                              disabled: g.value || !C.value || !L.value || !r.value.models.speaker,
                              "data-test": "mm-setup-voice-submit",
                              onClick: Xe
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(d.value === "voice" ? "ri-loader-4-line spin" : "ri-upload-2-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(M.$t("提交声纹")),
                                1
                                /* TEXT */
                              )
                            ], 8, Db),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              disabled: g.value || !C.value || !r.value.models.speaker,
                              "data-test": "mm-setup-voice-import",
                              onClick: xe
                            }, e.toDisplayString(M.$t("改用已有的录音文件")), 9, wb)
                          ]),
                          I.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 1,
                              class: e.normalizeClass(["ss-note", I.value.ok ? "ok" : "danger"]),
                              "data-test": "mm-setup-voice-result"
                            },
                            e.toDisplayString(I.value.ok ? M.$t("声纹已采集（{s} 秒）", { s: I.value.seconds }) : I.value.error),
                            3
                            /* TEXT, CLASS */
                          )) : e.createCommentVNode("v-if", !0)
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : s.value === "ai" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 5 },
                      [
                        e.createCommentVNode(" 6 大模型 "),
                        e.createElementVNode("div", Cb, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(M.$t("大模型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            Tb,
                            e.toDisplayString(M.$t("整理议题和决议、生成执行方案、写周报和项目总结，用的是应用里当前选的大模型（会议转写和声纹不用它，只在本机）。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn primary",
                            disabled: g.value,
                            "data-test": "mm-setup-llm-test",
                            onClick: et
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(d.value === "llm" ? "ri-loader-4-line spin" : "ri-flashlight-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(M.$t("测试连接")),
                              1
                              /* TEXT */
                            )
                          ], 8, Ib),
                          W.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 0,
                              class: e.normalizeClass(["ss-note", W.value.ok ? "ok" : "warn"]),
                              "data-test": "mm-setup-llm-result"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(W.value.ok ? "ri-checkbox-circle-line" : "ri-alert-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                " " + e.toDisplayString(W.value.ok ? M.$t("大模型可用：回复「{r}」，用时 {s} 秒", { r: W.value.reply, s: ((W.value.ms || 0) / 1e3).toFixed(1) }) : M.$t("没连上大模型：纪要整理和拆任务会按规则兜底，效果差很多。请到应用的「设置 → 模型」里选一个能用的模型，再回来测试。")),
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
                    )) : s.value === "finish" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 6 },
                      [
                        e.createCommentVNode(" 完成 "),
                        e.createElementVNode("div", Mb, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(M.$t("配置完成情况")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("ul", Ab, [
                            (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(l, (le) => e.createElementVNode(
                                "li",
                                {
                                  key: le.key,
                                  class: e.normalizeClass(oe(le.key))
                                },
                                [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(oe(le.key) === "done" ? "ri-checkbox-circle-fill" : "ri-error-warning-line")
                                    },
                                    null,
                                    2
                                    /* CLASS */
                                  ),
                                  e.createElementVNode(
                                    "strong",
                                    null,
                                    e.toDisplayString(le.title),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "span",
                                    null,
                                    e.toDisplayString(ne(le.key)),
                                    1
                                    /* TEXT */
                                  ),
                                  oe(le.key) !== "done" ? (e.openBlock(), e.createElementBlock("button", {
                                    key: 0,
                                    type: "button",
                                    class: "ss-link",
                                    onClick: (ke) => a(le.key)
                                  }, e.toDisplayString(M.$t("去配置")), 9, jb)) : e.createCommentVNode("v-if", !0)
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
                            zb,
                            e.toDisplayString(M.$t("没配好的也可以先用，之后点右上角「配置引导」继续。")),
                            1
                            /* TEXT */
                          )
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : e.createCommentVNode("v-if", !0),
                    V.value ? (e.openBlock(), e.createElementBlock("p", Lb, [
                      H[37] || (H[37] = e.createElementVNode(
                        "i",
                        { class: "ri-error-warning-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(V.value),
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
        e.createElementVNode("footer", Fb, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: o.value <= 0,
            "data-test": "mm-setup-prev",
            onClick: H[21] || (H[21] = (le) => a(p[o.value - 1]))
          }, e.toDisplayString(M.$t("上一步")), 9, Pb),
          H[38] || (H[38] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          s.value !== "finish" && oe(s.value) !== "done" ? (e.openBlock(), e.createElementBlock(
            "button",
            {
              key: 0,
              type: "button",
              class: "ss-link",
              "data-test": "mm-setup-skip",
              onClick: m
            },
            e.toDisplayString(M.$t("先跳过")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          s.value !== "finish" ? (e.openBlock(), e.createElementBlock(
            "button",
            {
              key: 1,
              type: "button",
              class: "ss-btn primary",
              "data-test": "mm-setup-next",
              onClick: H[22] || (H[22] = (le) => a(p[o.value + 1]))
            },
            e.toDisplayString(M.$t("下一步")),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn primary",
            disabled: g.value,
            "data-test": "mm-setup-done",
            onClick: tt
          }, e.toDisplayString(M.$t("完成")), 9, Ub))
        ])
      ])
    ], 8, i$));
  }
}), Rb = /* @__PURE__ */ de(Ob, [["__scopeId", "data-v-e9f14774"]]), qb = {
  class: "mm-wb",
  "data-test": "mm-workbench"
}, Kb = { class: "mm-head" }, Hb = { class: "mm-head__top" }, Wb = { class: "mm-head__sub" }, Gb = ["title"], Yb = ["disabled", "title"], Jb = {
  key: 2,
  class: "ri-arrow-down-s-line"
}, Qb = {
  key: 0,
  class: "mm-id__panel",
  "data-test": "mm-identity-panel"
}, Zb = { class: "mm-id__tip" }, Xb = ["placeholder"], xb = {
  key: 1,
  class: "mm-id__state"
}, eh = {
  key: 2,
  class: "mm-id__state danger"
}, th = {
  key: 3,
  class: "mm-id__list"
}, lh = ["disabled", "data-test", "onClick"], nh = { class: "mm-id__name" }, ah = {
  key: 0,
  class: "mm-id__tag"
}, oh = {
  key: 0,
  class: "mm-id__state"
}, sh = {
  class: "mm-tabs",
  role: "tablist"
}, rh = ["aria-selected", "data-test", "onClick"], ih = {
  key: 0,
  class: "mm-badge"
}, ch = {
  key: 0,
  class: "ss-note danger"
}, dh = {
  key: 1,
  class: "ss-note"
}, mh = {
  key: 0,
  class: "ss-note info mm-setup",
  "data-test": "mm-no-org"
}, uh = ["disabled"], ph = {
  key: 1,
  class: "ss-note warn"
}, Ut = "totalclaw:meeting-mgmt-tab:v1", vh = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingMgmtWorkbenchView",
  setup(n) {
    const v = [
      { key: "home", title: t.t("首页") },
      { key: "meetings", title: t.t("会议") },
      { key: "tasks", title: t.t("任务") },
      { key: "projects", title: t.t("项目") },
      { key: "settings", title: t.t("系统设置") }
    ], l = ge.useNotificationStore(), p = ce, E = e.computed(() => p.value?.me ?? null), r = e.computed(() => Se.value.tab), s = e.ref(""), o = e.ref(!1), c = e.ref(0), N = e.ref(null), V = e.reactive({}), g = e.ref(!1), d = e.computed(() => !!E.value?.isAdmin || (p.value?.settings.adminIds.length ?? 0) === 0), $ = e.computed(() => !!p.value && (p.value.canSwitchIdentity ?? (d.value || !!Re.value))), _ = e.computed(() => v.filter((Y) => Y.key !== "settings" || !!E.value?.isAdmin)), k = e.computed(() => `${E.value?.person?.id || "none"}:${c.value}`);
    function i(Y) {
      const ne = p.value?.badges;
      return ne ? Y === "home" ? ne.home : Y === "meetings" ? ne.meetings : Y === "tasks" ? ne.tasks : 0 : 0;
    }
    function b(Y, ne) {
      V[Y] = typeof ne == "string" ? ne : "";
    }
    const T = e.computed(() => {
      if (r.value === "settings") return t.t("管理员");
      const Y = V[r.value];
      return Y || (E.value?.isAdmin ? t.t("管理员") : t.t("项目成员"));
    }), U = e.ref(null), C = e.ref(!1), L = e.ref(""), I = e.ref(!1), W = e.ref(""), w = e.ref(!1), F = e.ref({ depts: [], people: [] }), B = e.computed(() => Kt(F.value, L.value)), j = e.computed(() => F.value.people.find((Y) => Y.id === Re.value)?.name || ""), z = (Y) => (p.value?.settings.adminIds || []).includes(Y);
    async function Q() {
      if ($.value) {
        C.value = !0, L.value = "", I.value = !0, W.value = "";
        try {
          F.value = await Le();
        } catch (Y) {
          W.value = ee.errorMessage(Y);
        } finally {
          I.value = !1;
        }
      }
    }
    function O() {
      if (C.value) {
        C.value = !1;
        return;
      }
      Q();
    }
    async function S(Y) {
      if (!w.value) {
        if (Y === E.value?.person?.id) {
          C.value = !1;
          return;
        }
        w.value = !0;
        try {
          await Z("identity.set", { personId: Y }), await Ve(), C.value = !1;
          const ne = E.value?.person?.name || "";
          l.success(t.t("当前身份已切换为 {name}", { name: ne }));
        } catch (ne) {
          W.value = ee.errorMessage(ne), l.error(ee.errorMessage(ne));
        } finally {
          w.value = !1;
        }
      }
    }
    function y(Y) {
      if (!C.value) return;
      const ne = U.value;
      ne && Y.target instanceof Node && ne.contains(Y.target) || (C.value = !1);
    }
    async function u() {
      s.value = "";
      try {
        await Ve();
      } catch (Y) {
        s.value = ee.errorMessage(Y);
      }
    }
    async function h() {
      if (!o.value) {
        o.value = !0;
        try {
          await Z("demo.load"), nt(), await Ve(), c.value += 1, l.success(t.t("演示数据已载入"));
        } catch (Y) {
          l.error(ee.errorMessage(Y));
        } finally {
          o.value = !1;
        }
      }
    }
    let K = null;
    function D() {
      K || (K = setTimeout(() => {
        K = null, Ve().catch(() => {
        });
        try {
          N.value?.refresh?.();
        } catch {
        }
      }, 300));
    }
    const R = e.computed(() => !!p.value && !E.value?.person && p.value.org.peopleCount > 0 && !!p.value.canSwitchIdentity);
    e.watch(() => p.value?.setupPending, (Y) => {
      Y && !Tt.value && (Tt.value = !0, g.value = !0);
    }, { immediate: !0 }), e.watch(R, (Y) => {
      Y && (g.value = !0);
    }, { immediate: !0 });
    function te() {
      g.value = !1, nt(), c.value += 1, l.success(t.t("配置已保存，可以开始使用了"));
    }
    e.watch(() => E.value, (Y) => {
      Y?.isAdmin && Y.person?.id && pl(Y.person.id);
    }, { immediate: !0 }), e.watch(() => E.value?.person?.id, () => {
      for (const Y of Object.keys(V)) delete V[Y];
    }), e.watch([r, () => E.value?.isAdmin, p], () => {
      p.value && r.value === "settings" && !E.value?.isAdmin && he("home");
    }), e.watch(r, (Y) => {
      try {
        localStorage.setItem(Ut, Y);
      } catch {
      }
    });
    let oe = null;
    return e.onMounted(() => {
      if (Se.value.seq === 0)
        try {
          const Y = localStorage.getItem(Ut);
          Y && v.some((ne) => ne.key === Y) && Y !== "home" && he(Y);
        } catch {
        }
      u(), oe = Ae((Y) => {
        Y && (Y.type === "changed" ? ((Y.scope === "org" || Y.scope === "all") && nt(), D()) : Y.type === "mobile" && p.value && (p.value = { ...p.value, mobile: { running: Y.running, url: Y.url } }));
      }), document.addEventListener("mousedown", y);
    }), e.onBeforeUnmount(() => {
      oe?.(), K && clearTimeout(K), document.removeEventListener("mousedown", y);
    }), (Y, ne) => (e.openBlock(), e.createElementBlock("div", qb, [
      e.createElementVNode("section", Kb, [
        e.createElementVNode("div", Hb, [
          e.createVNode(ol),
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
            e.toDisplayString(Y.$t("泰途会议智能管理")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            Wb,
            e.toDisplayString(Y.$t("会议 → 纪要 → 任务 → 跟进 → 归档，全流程闭环")),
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
          e.unref(p) ? (e.openBlock(), e.createElementBlock("span", {
            key: 0,
            class: e.normalizeClass(["mm-wecom", { on: e.unref(p).wecomConnected || e.unref(p).pushChannel === "webhook" }]),
            title: e.unref(p).wecomConnected ? Y.$t("通讯录与消息卡片走企业微信") : e.unref(p).pushChannel === "webhook" ? Y.$t("通知发到企微群（群机器人）") : Y.$t("没有配置企业微信：通知只进系统内消息中心"),
            "data-test": "mm-wecom"
          }, e.toDisplayString(e.unref(p).wecomConnected ? Y.$t("企微已连接") : e.unref(p).pushChannel === "webhook" ? Y.$t("群机器人已连接") : Y.$t("未连接企微")), 11, Gb)) : e.createCommentVNode("v-if", !0),
          e.unref(p) && (E.value?.isAdmin || R.value) ? (e.openBlock(), e.createElementBlock("button", {
            key: 1,
            type: "button",
            class: "ss-btn sm",
            "data-test": "mm-setup-open",
            onClick: ne[0] || (ne[0] = (re) => g.value = !0)
          }, [
            ne[8] || (ne[8] = e.createElementVNode(
              "i",
              { class: "ri-settings-4-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(Y.$t("配置引导")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createElementVNode(
            "div",
            {
              ref_key: "idRoot",
              ref: U,
              class: "mm-id"
            },
            [
              e.createElementVNode("button", {
                type: "button",
                class: e.normalizeClass(["mm-id__pill", { switchable: $.value }]),
                disabled: !e.unref(p),
                title: $.value ? Y.$t("切换当前身份") : Y.$t("只有管理员可以切换身份"),
                "data-test": "mm-identity",
                onClick: O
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
                      e.toDisplayString(Y.$t("选择身份")),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )),
                $.value ? (e.openBlock(), e.createElementBlock("i", Jb)) : e.createCommentVNode("v-if", !0)
              ], 10, Yb),
              C.value ? (e.openBlock(), e.createElementBlock("div", Qb, [
                e.createElementVNode(
                  "p",
                  Zb,
                  e.toDisplayString(Y.$t("切换后按这个人的角色显示按钮（管理员代办、演示用）")),
                  1
                  /* TEXT */
                ),
                e.unref(Re) && e.unref(Re) !== E.value?.person?.id && j.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "mm-id__back",
                  onClick: ne[1] || (ne[1] = (re) => S(e.unref(Re)))
                }, [
                  ne[9] || (ne[9] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-go-back-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(Y.$t("回到 {name}（管理员）", { name: j.value })),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": ne[2] || (ne[2] = (re) => L.value = re),
                  class: "mm-id__search",
                  type: "search",
                  placeholder: Y.$t("搜索姓名")
                }, null, 8, Xb), [
                  [e.vModelText, L.value]
                ]),
                I.value ? (e.openBlock(), e.createElementBlock("p", xb, [
                  ne[10] || (ne[10] = e.createElementVNode(
                    "i",
                    { class: "ri-loader-4-line spin" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(Y.$t("正在加载人员…")),
                    1
                    /* TEXT */
                  )
                ])) : W.value ? (e.openBlock(), e.createElementBlock(
                  "p",
                  eh,
                  e.toDisplayString(W.value),
                  1
                  /* TEXT */
                )) : (e.openBlock(), e.createElementBlock("div", th, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(B.value, (re) => (e.openBlock(), e.createElementBlock(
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
                          e.renderList(re.people, (ue) => (e.openBlock(), e.createElementBlock("button", {
                            key: ue.id,
                            type: "button",
                            class: e.normalizeClass(["mm-id__row", { on: ue.id === E.value?.person?.id }]),
                            disabled: w.value,
                            "data-test": `mm-identity-${ue.id}`,
                            onClick: (ye) => S(ue.id)
                          }, [
                            e.createElementVNode(
                              "span",
                              {
                                class: "mm-av",
                                style: e.normalizeStyle({ background: e.unref(pe)(ue.name).color })
                              },
                              e.toDisplayString(e.unref(pe)(ue.name).text),
                              5
                              /* TEXT, STYLE */
                            ),
                            e.createElementVNode(
                              "span",
                              nh,
                              e.toDisplayString(ue.name),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(ue.title || ""),
                              1
                              /* TEXT */
                            ),
                            z(ue.id) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              ah,
                              e.toDisplayString(Y.$t("管理员")),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0)
                          ], 10, lh))),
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
                  B.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                    "p",
                    oh,
                    e.toDisplayString(Y.$t("找不到人员请联系管理员同步通讯录")),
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
        e.createElementVNode("nav", sh, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(_.value, (re) => (e.openBlock(), e.createElementBlock("button", {
              key: re.key,
              type: "button",
              role: "tab",
              class: e.normalizeClass(["mm-tab", { active: r.value === re.key }]),
              "aria-selected": r.value === re.key,
              "data-test": `mm-tab-${re.key}`,
              onClick: (ue) => e.unref(he)(re.key)
            }, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(re.title),
                1
                /* TEXT */
              ),
              i(re.key) ? (e.openBlock(), e.createElementBlock(
                "em",
                ih,
                e.toDisplayString(i(re.key)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ], 10, rh))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      s.value && !e.unref(p) ? (e.openBlock(), e.createElementBlock("p", ch, [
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
          e.toDisplayString(s.value),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-link",
            onClick: u
          },
          e.toDisplayString(Y.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.unref(p) ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.unref(p).org.peopleCount === 0 ? (e.openBlock(), e.createElementBlock("p", mh, [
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
              e.toDisplayString(d.value ? Y.$t("还没有组织人员：可在「系统设置 → 通讯录同步」同步企业微信通讯录，也可以先载入演示数据走一遍全流程。") : Y.$t("还没有组织人员，请联系管理员同步通讯录。")),
              1
              /* TEXT */
            ),
            d.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn sm primary",
              disabled: o.value,
              "data-test": "mm-demo-load",
              onClick: h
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
                e.toDisplayString(Y.$t("载入演示数据")),
                1
                /* TEXT */
              )
            ], 8, uh)) : e.createCommentVNode("v-if", !0)
          ])) : E.value?.person ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", ph, [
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
              e.toDisplayString(Y.$t("还没有选择当前身份：点右上角选择你是谁，按钮按你的角色显示。")),
              1
              /* TEXT */
            ),
            $.value ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                onClick: Q
              },
              e.toDisplayString(Y.$t("选择身份")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])),
          (e.openBlock(), e.createElementBlock("div", {
            key: k.value,
            class: "mm-body"
          }, [
            E.value?.person ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                r.value === "home" ? (e.openBlock(), e.createBlock(
                  Ra,
                  {
                    key: 0,
                    ref_key: "tabRef",
                    ref: N,
                    onRole: ne[3] || (ne[3] = (re) => b("home", re))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : r.value === "meetings" ? (e.openBlock(), e.createBlock(
                  Om,
                  {
                    key: 1,
                    ref_key: "tabRef",
                    ref: N,
                    onRole: ne[4] || (ne[4] = (re) => b("meetings", re))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : r.value === "tasks" ? (e.openBlock(), e.createBlock(
                  pv,
                  {
                    key: 2,
                    ref_key: "tabRef",
                    ref: N,
                    onRole: ne[5] || (ne[5] = (re) => b("tasks", re))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : r.value === "projects" ? (e.openBlock(), e.createBlock(
                  og,
                  {
                    key: 3,
                    ref_key: "tabRef",
                    ref: N,
                    onRole: ne[6] || (ne[6] = (re) => b("projects", re))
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
              r$,
              {
                key: 1,
                ref_key: "tabRef",
                ref: N
              },
              null,
              512
              /* NEED_PATCH */
            )) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock("p", dh, [
        ne[14] || (ne[14] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(Y.$t("正在加载工作台…")),
          1
          /* TEXT */
        )
      ])),
      g.value ? (e.openBlock(), e.createBlock(Rb, {
        key: 3,
        onClose: ne[7] || (ne[7] = (re) => g.value = !1),
        onDone: te
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), yh = /* @__PURE__ */ de(vh, [["__scopeId", "data-v-8b277d9c"]]), wt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:pinyin-pro"];
if (!wt) throw new Error("宿主模块未就绪：npm:pinyin-pro");
wt.default;
const kh = /* @__PURE__ */ al({
  __proto__: null
}, [wt]);
export {
  yh as default
};
