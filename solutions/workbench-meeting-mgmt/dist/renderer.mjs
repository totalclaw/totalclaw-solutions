function rl(n, u) {
  for (var l = 0; l < u.length; l++) {
    const m = u[l];
    if (typeof m != "string" && !Array.isArray(m)) {
      for (const N in m)
        if (N !== "default" && !(N in n)) {
          const s = Object.getOwnPropertyDescriptor(m, N);
          s && Object.defineProperty(n, N, s.get ? s : {
            enumerable: !0,
            get: () => m[N]
          });
        }
    }
  }
  return Object.freeze(Object.defineProperty(n, Symbol.toStringTag, { value: "Module" }));
}
const e = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue"];
if (!e) throw new Error("宿主模块未就绪：npm:vue");
e.default;
const st = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue-router"];
if (!st) throw new Error("宿主模块未就绪：npm:vue-router");
st.default;
const t = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/i18n.ts"];
if (!t) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/i18n.ts");
t.default;
const Ve = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/stores/notification.ts"];
if (!Ve) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/stores/notification.ts");
Ve.default;
const qt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/PageBackButton.vue"];
if (!qt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/PageBackButton.vue");
const il = qt.default, ht = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/ipcPlain.ts"];
if (!ht) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/ipcPlain.ts");
ht.default;
const le = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts"];
if (!le) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts");
le.default;
async function X(n, u) {
  const l = window.electronAPI?.workbenches?.meetingMgmt;
  if (!l?.invoke) throw new Error(t.t("泰途会议智能管理接口不可用，请重启应用"));
  return l.invoke(n, ht.toPlain(u ?? {}));
}
function Ue(n) {
  const u = window.electronAPI?.workbenches?.meetingMgmt;
  return u?.onEvent ? u.onEvent(n) : () => {
  };
}
const je = {
  contacts: "https://work.weixin.qq.com/wework_admin/frame#contacts",
  apps: "https://work.weixin.qq.com/wework_admin/frame#apps",
  profile: "https://work.weixin.qq.com/wework_admin/frame#profile",
  webhookDoc: "https://developer.work.weixin.qq.com/document/path/91770"
};
function we(n) {
  if (!n) return;
  const u = window.electronAPI;
  typeof u?.openExternal == "function" ? u.openExternal(n) : typeof u?.shell?.openExternal == "function" ? u.shell.openExternal(n) : window.open(n, "_blank", "noopener");
}
const de = e.ref(null), It = e.ref(!1);
async function be() {
  const n = await X("boot");
  return de.value = n, n;
}
const rt = e.ref(""), Me = e.ref({ tab: "home", seq: 0 });
function Ce(n) {
  Me.value = { tab: n, seq: Me.value.seq + 1 };
}
const yt = e.ref("");
function cl(n) {
  yt.value = n, Ce("settings");
}
function Be(n) {
  const u = n.kind === "task" ? "tasks" : n.kind === "meeting" || n.kind === "meeting_plan" ? "meetings" : "projects";
  Me.value = { tab: u, link: n, seq: Me.value.seq + 1 };
}
function dl(n) {
  const u = Array.isArray(n) ? n[0] : n;
  if (typeof u != "string") return null;
  const l = /^(meeting|meeting_plan|task|project|project_summary|report):([A-Za-z0-9_-]{1,80})$/.exec(u.trim());
  return l ? { kind: l[1], id: l[2] } : null;
}
const pt = {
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
}, Kt = [
  { key: "upload", label: t.t("上传"), statuses: ["pending_upload"] },
  { key: "process", label: t.t("处理"), statuses: ["processing", "failed", "pending_assign"] },
  { key: "confirm", label: t.t("发言确认"), statuses: ["pending_confirm"] },
  { key: "review", label: t.t("终审"), statuses: ["pending_review"] },
  { key: "final", label: t.t("定稿"), statuses: ["finalized", "ended"] },
  { key: "plan", label: t.t("方案"), statuses: ["pending_owner", "plan_confirm"] },
  { key: "dispatched", label: t.t("已派发"), statuses: ["dispatched"] }
];
function ml(n) {
  const u = Kt.findIndex((l) => l.statuses.includes(n));
  return u < 0 ? 0 : u;
}
const ft = {
  offline: t.t("线下"),
  tencent: t.t("腾讯会议"),
  zoom: t.t("Zoom")
}, et = {
  to_accept: t.t("待接收"),
  not_started: t.t("未开始"),
  in_progress: t.t("进行中"),
  done: t.t("已完成"),
  cancelled: t.t("已取消")
};
function _t(n) {
  return n ? n.stage === "review" ? t.t("异议处理中 · 待复核") : n.stage === "dept_reply" ? t.t("异议处理中 · 待部门回应") : n.stage === "arbitration" ? t.t("异议处理中 · 待裁决") : "" : "";
}
const Nt = {
  content: t.t("任务内容"),
  time: t.t("时间节点"),
  requirement: t.t("执行要求")
}, it = {
  active: t.t("进行中"),
  closing: t.t("结项中"),
  archived: t.t("已归档")
}, ul = {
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
}, pl = {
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
}, vl = {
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
  speech_dispute: t.t("发言人说不是本人"),
  transcribe_done: t.t("转写完成"),
  transcribe_failed: t.t("转写失败")
}, Mt = ["#e05a8a", "#3b82f6", "#f59e0b", "#8b5cf6", "#ef4444", "#0ea5a4", "#16a34a", "#6366f1", "#d97706", "#0284c7"];
function ge(n) {
  const u = String(n || "?");
  let l = 0;
  for (const m of u) l = l * 31 + m.charCodeAt(0) >>> 0;
  return { text: u.slice(0, 1), color: Mt[l % Mt.length] };
}
const Bt = (n) => n && /^\d{4}-\d{2}-\d{2}$/.test(n) ? n.slice(5) : n || "-";
function Vt(n) {
  if (!n) return "-";
  const u = new Date(n), l = (m) => String(m).padStart(2, "0");
  return `${u.getFullYear()}-${l(u.getMonth() + 1)}-${l(u.getDate())}`;
}
function De(n) {
  const u = Math.max(0, Math.floor(n || 0)), l = Math.floor(u / 3600), m = Math.floor(u % 3600 / 60), N = u % 60, s = (a) => String(a).padStart(2, "0");
  return l ? `${l}:${s(m)}:${s(N)}` : `${s(m)}:${s(N)}`;
}
function kl(n, u = Date.now()) {
  if (!n) return "";
  const l = u - n;
  if (l < 6e4) return t.t("刚刚");
  if (l < 36e5) return t.t("{n} 分钟前", { n: Math.floor(l / 6e4) });
  const m = new Date(n), N = (c) => String(c).padStart(2, "0"), s = new Date(u), a = new Date(u - 864e5), o = `${N(m.getHours())}:${N(m.getMinutes())}`;
  return m.toDateString() === s.toDateString() ? t.t("今天 {t}", { t: o }) : m.toDateString() === a.toDateString() ? t.t("昨天 {t}", { t: o }) : `${N(m.getMonth() + 1)}-${N(m.getDate())} ${o}`;
}
const Et = e.ref(!1), gt = e.ref(""), Ht = "totalclaw:meeting-mgmt-operator:v1";
function gl() {
  try {
    return localStorage.getItem(Ht) || "";
  } catch {
    return "";
  }
}
const Ge = e.ref(gl());
function yl(n) {
  Ge.value = n;
  try {
    localStorage.setItem(Ht, n);
  } catch {
  }
}
let Ye = null;
function qe(n = !1) {
  if (!n && Ye && Date.now() - Ye.at < 3e4) return Ye.data;
  const u = X("people.list").then((l) => ({ depts: l?.depts ?? [], people: l?.people ?? [] }));
  return Ye = { at: Date.now(), data: u }, u.catch(() => {
    Ye = null;
  }), u;
}
function ot() {
  Ye = null;
}
function Wt(n, u = "", l) {
  const m = u.trim().toLowerCase(), N = n.people.filter((c) => !c.left && !0 && (!m || c.name.toLowerCase().includes(m) || (c.title || "").toLowerCase().includes(m))), s = [], a = /* @__PURE__ */ new Set();
  for (const c of n.depts) {
    const f = N.filter((y) => y.deptId === c.id);
    a.add(c.id), f.length && s.push({ id: c.id, name: c.name, people: f });
  }
  const o = N.filter((c) => !a.has(c.deptId));
  return o.length && s.push({ id: "", name: t.t("其他"), people: o }), s;
}
const Ie = (n) => String(n).padStart(2, "0");
function ze(n) {
  if (!n) return "-";
  const u = new Date(n);
  return `${u.getFullYear()}-${Ie(u.getMonth() + 1)}-${Ie(u.getDate())} ${Ie(u.getHours())}:${Ie(u.getMinutes())}`;
}
function Gt(n) {
  if (!n) return "-";
  const u = new Date(n);
  return `${Ie(u.getMonth() + 1)}-${Ie(u.getDate())}`;
}
function ct(n) {
  const u = new Date(n);
  return `${u.getFullYear()}-${Ie(u.getMonth() + 1)}-${Ie(u.getDate())}`;
}
function fl(n) {
  const u = new Date(n);
  return `${ct(n)}T${Ie(u.getHours())}:${Ie(u.getMinutes())}`;
}
function Nl(n) {
  const u = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(n || "");
  return u ? new Date(+u[1], +u[2] - 1, +u[3], +u[4], +u[5]).getTime() : NaN;
}
function Vl(n) {
  const u = Number(n) || 0;
  return u >= 1024 ** 3 ? `${(u / 1024 ** 3).toFixed(2)} GB` : u >= 1024 ** 2 ? `${(u / 1024 ** 2).toFixed(1)} MB` : u >= 1024 ? `${Math.round(u / 1024)} KB` : `${u} B`;
}
function El(n) {
  const u = Math.round(Number(n) || 0);
  if (!u) return "";
  const l = Math.max(1, Math.round(u / 60));
  return l < 60 ? t.t("{n} 分钟", { n: l }) : t.t("{h} 小时 {m} 分", { h: Math.floor(l / 60), m: Ie(l % 60) });
}
function $l(n) {
  const u = Math.max(0, Math.floor(n / 1e3));
  if (u < 60) return t.t("{n} 秒", { n: u });
  const l = Math.floor(u / 60);
  return l < 60 ? t.t("{m} 分 {s} 秒", { m: l, s: u % 60 }) : t.t("{h} 小时 {m} 分", { h: Math.floor(l / 60), m: Ie(l % 60) });
}
function bl(n) {
  return n >= 5 && n < 11 ? t.t("早上好") : n >= 11 && n < 13 ? t.t("中午好") : n >= 13 && n < 18 ? t.t("下午好") : t.t("晚上好");
}
const hl = () => [t.t("周日"), t.t("周一"), t.t("周二"), t.t("周三"), t.t("周四"), t.t("周五"), t.t("周六")];
function At(n, u = Date.now()) {
  const l = /^(\d{4})-(\d{2})-(\d{2})$/.exec(n || "");
  if (!l) return { day: "", md: n || "-" };
  const m = `${l[2]}-${l[3]}`;
  if (n === ct(u)) return { day: t.t("今天"), md: m };
  if (n === ct(u + 864e5)) return { day: t.t("明天"), md: m };
  const N = new Date(+l[1], +l[2] - 1, +l[3]).getDay();
  return { day: hl()[N], md: m };
}
const Xe = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
function _l(n) {
  const u = n + 1;
  let l = !1;
  try {
    l = String(t.i18n.global.locale.value || "zh-CN") === "zh-CN";
  } catch {
    l = !0;
  }
  if (!l) return String(u);
  const m = Xe[10];
  return u <= 10 ? Xe[u] : u < 20 ? m + Xe[u - 10] : u < 100 ? Xe[Math.floor(u / 10)] + m + (u % 10 ? Xe[u % 10] : "") : String(u);
}
const St = {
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
}, Je = {
  extract: t.t("提取音轨"),
  transcribe: t.t("转写"),
  diarize: t.t("识别发言人"),
  parse: t.t("解析文字记录"),
  organize: t.t("AI 整理纪要"),
  done: t.t("处理完成")
}, zt = {
  audio: t.t("录音"),
  video: t.t("录屏"),
  transcript: t.t("文字记录")
};
function jt(n, u) {
  const l = Array.isArray(n) ? n : [], m = {
    all: l.length,
    meeting: l.filter((a) => a.group === "meeting").length,
    task: l.filter((a) => a.group === "task").length,
    project: l.filter((a) => a.group === "project").length
  }, N = u === "all" ? l : l.filter((a) => a.group === u), s = (a) => N.filter((o) => o.urgency === a).sort((o, c) => (o.at || 0) - (c.at || 0));
  return { counts: m, urgent: s("urgent"), today: s("today"), week: s("week") };
}
function Bl(n) {
  if (!n) return "";
  const u = n.me?.person?.name;
  if (u && (n.projects || []).some((m) => m.ownerName === u)) return t.t("项目负责人");
  const l = new Set((n.todos || []).map((m) => m.type));
  return l.has("arbitrate") || l.has("review_report") ? t.t("项目负责人") : l.has("review_minutes") || l.has("assign_speaker") || l.has("decide_tasks") || l.has("assign_owner") || l.has("retry_process") || l.has("resolve_dispute") || l.has("proxy_confirm") ? t.t("主持人") : l.has("confirm_plan") || l.has("review_objection") ? t.t("任务负责人") : l.has("accept_task") || l.has("update_progress") || l.has("dept_reply") ? t.t("部门负责人") : l.has("confirm_speech") ? t.t("发言人") : n.me?.isAdmin ? t.t("管理员") : t.t("项目成员");
}
function Sl(n, u) {
  if (!n) return "";
  const l = n.meeting.status;
  return n.my.isPlanOwner && (l === "plan_confirm" || l === "dispatched") ? t.t("任务负责人") : n.my.isHost ? t.t("主持人") : n.my.isPlanOwner ? t.t("任务负责人") : n.my.isSpeaker ? t.t("发言人") : u && n.meeting.attendeeIds.includes(u) ? t.t("参会人") : t.t("项目成员");
}
function Qe(n, u) {
  return n.speakers.find((l) => l.label === u)?.personId;
}
function vt(n, u) {
  return n.speakers.find((l) => l.label === u);
}
function Dl(n, u) {
  return vt(n, u)?.kind === "ignored";
}
function tt(n, u) {
  const l = vt(n.meeting, u);
  if (l?.kind === "external") return l.externalName || u;
  if (l?.kind === "ignored") return t.t("无效 / 杂音");
  const m = l?.personId;
  return m && n.names[m] ? n.names[m].name : t.t("未识别 {label}", { label: u });
}
function wl(n, u) {
  const l = vt(n.meeting, u);
  return l?.kind === "external" ? t.t("外部") : l?.personId && n.names[l.personId]?.left ? t.t("已离职") : "";
}
function lt(n, u, l) {
  if (vt(n.meeting, u)?.kind) return !1;
  if (n.my.myLabels.includes(u)) return !0;
  const m = Qe(n.meeting, u);
  return !!l && m === l;
}
function Cl(n, u) {
  const l = n.meeting;
  return l.status !== "pending_confirm" || !l.segments.some((N) => lt(n, N.speakerLabel, u)) ? !1 : n.my.isHost ? (u ? l.confirmations.find((N) => N.personId === u) : void 0)?.status === "pending" : !0;
}
function Tl(n, u, l = 2) {
  const m = n.meeting.segments.map((s, a) => ({ s, idx: a })).sort((s, a) => s.s.start - a.s.start || s.idx - a.idx).map((s) => s.s), N = /* @__PURE__ */ new Map();
  for (let s = 0; s < m.length; s++) {
    const a = m[s];
    if (!lt(n, a.speakerLabel, u)) continue;
    const o = [];
    for (let c = s - 1; c >= 0 && o.length < l; c--) {
      const f = m[c];
      if (lt(n, f.speakerLabel, u)) break;
      o.unshift(f);
    }
    o.length && N.set(a.id, o);
  }
  return N;
}
function Il(n) {
  const u = n.meeting, l = new Map(u.segments.map((o) => [o.id, o])), m = /* @__PURE__ */ new Set(), N = [], s = (o) => {
    const c = [];
    for (const f of o) {
      const y = l.get(f);
      if (!y) continue;
      const v = tt(n, y.speakerLabel);
      c.includes(v) || c.push(v);
    }
    return c;
  };
  for (const o of u.topics || []) {
    const c = (o.segmentIds || []).filter((f) => l.has(f) && !m.has(f));
    c.forEach((f) => m.add(f)), N.push({ id: o.id, title: o.title, segmentIds: c, speakers: s(c) });
  }
  const a = u.segments.filter((o) => !m.has(o.id)).sort((o, c) => o.start - c.start).map((o) => o.id);
  return a.length && N.push({ id: "__rest", title: N.length ? t.t("其他发言") : t.t("全部发言"), segmentIds: a, speakers: s(a) }), N;
}
function Ml(n, u) {
  const l = n?.log?.length ? n.log[n.log.length - 1].at : void 0;
  return Math.max(u || 0, l || 0, n?.startedAt || 0) || void 0;
}
const Al = 10 * 6e4, Yt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:qrcode"];
if (!Yt) throw new Error("宿主模块未就绪：npm:qrcode");
const Jt = Yt.default;
function He(n) {
  return !!n.objection && n.objection.stage !== "resolved";
}
function zl(n) {
  if (He(n)) {
    const u = n.objection.stage;
    if (u === "review") return t.t("待复核");
    if (u === "dept_reply") return t.t("待部门回应");
    if (u === "arbitration") return t.t("待裁决");
  }
  return et[n.status] ?? n.status;
}
function jl(n) {
  return He(n) ? _t(n.objection) : et[n.status] ?? n.status;
}
function Qt(n) {
  if (He(n)) return "bad";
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
function Ll(n) {
  return n.status === "done" || n.status === "cancelled" ? "done" : n.status === "to_accept" || He(n) ? "action" : "doing";
}
function Lt(n) {
  const u = (l) => l.status === "done" || l.status === "cancelled" ? 1 : 0;
  return [...n].sort((l, m) => u(l) - u(m) || +!!m.overdue - +!!l.overdue || String(l.due || "9999").localeCompare(String(m.due || "9999")) || String(l.title).localeCompare(String(m.title)));
}
function Fl(n, u) {
  if (u === "status")
    return [
      { key: "action", title: t.t("需要处理") },
      { key: "doing", title: t.t("进行中") },
      { key: "done", title: t.t("已完成") }
    ].map((N) => ({ key: N.key, title: N.title, tasks: Lt(n.filter((s) => Ll(s) === N.key)), collapsedByDefault: N.key === "done" })).filter((N) => N.tasks.length > 0);
  const l = /* @__PURE__ */ new Map();
  for (const m of n) {
    const N = u === "project" ? m.projectId : m.deptId, s = (u === "project" ? m.projectName : m.deptName) || t.t("未分类"), a = l.get(N) ?? { title: s, tasks: [] };
    a.tasks.push(m), l.set(N, a);
  }
  return [...l.entries()].map(([m, N]) => ({ key: m, title: N.title, tasks: Lt(N.tasks), collapsedByDefault: !1 })).sort((m, N) => m.title.localeCompare(N.title, "zh-CN"));
}
function Pl(n, u) {
  const l = u.trim().toLowerCase();
  return l ? n.filter((m) => [m.title, m.meetingTitle, m.deptName, m.assigneeName, m.ownerName, m.projectName, m.standard].some((N) => String(N || "").toLowerCase().includes(l))) : n;
}
function Le(n) {
  const u = Number(n);
  return Number.isFinite(u) ? Math.max(0, Math.min(100, Math.round(u))) : 0;
}
function Dt(n, u) {
  return u > 0 ? Le(n / u * 100) : 0;
}
const Te = (n) => String(n).padStart(2, "0");
function Fe(n, u = !1) {
  if (!n) return "—";
  const l = new Date(n), m = `${l.getFullYear()}-${Te(l.getMonth() + 1)}-${Te(l.getDate())} ${Te(l.getHours())}:${Te(l.getMinutes())}`;
  return u ? `${m}:${Te(l.getSeconds())}` : m;
}
function xe(n) {
  if (!n) return "";
  const u = new Date(n);
  return `${Te(u.getMonth() + 1)}-${Te(u.getDate())} ${Te(u.getHours())}:${Te(u.getMinutes())}`;
}
function $t(n) {
  if (!n) return "";
  const u = new Date(n);
  return `${Te(u.getMonth() + 1)}-${Te(u.getDate())}`;
}
function Ul(n = Date.now()) {
  const u = new Date(n);
  return `${u.getFullYear()}-${Te(u.getMonth() + 1)}-${Te(u.getDate())}`;
}
function bt(n, u, l = "") {
  if (!u) return l;
  const m = n?.[u];
  return m ? typeof m == "string" ? m : m.name || l || u : l || u;
}
const Ol = /* @__PURE__ */ new Set([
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
function Rl(n) {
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
function ql(n) {
  return (n ?? []).filter((u) => Ol.has(u.action)).sort((u, l) => l.at - u.at);
}
function Kl(n) {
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
function Hl(n, u) {
  const l = {}, m = n.title.trim(), N = n.standard.trim(), s = n.due.trim();
  return m && m !== u.title && (l.title = m), N && N !== u.standard && (l.standard = N), s && s !== u.due && (l.due = s), Object.keys(l).length ? l : void 0;
}
function Wl(n) {
  return { title: n.title, standard: n.standard, due: n.objection?.suggestedDue || n.due };
}
function Gl(n, u) {
  return u?.review || u?.reply || u?.escalate || u?.arbitrate || He(n) ? "objection" : "detail";
}
function Yl(n, u, l, m = {}) {
  return u ? m.arbitrate ? t.t("项目负责人") : m.review ? t.t("任务负责人") : m.accept || m.object || m.progress || m.complete || m.change || m.reply || m.escalate || n.assigneeId === u ? t.t("部门负责人") : (n.ownerIds?.length ? n.ownerIds : [n.ownerId]).includes(u) ? t.t("任务负责人") : l && l === u ? t.t("项目负责人") : t.t("项目成员") : "";
}
function Jl(n, u) {
  return !n || !u ? "" : n.ownerId === u ? t.t("项目负责人") : n.memberIds.includes(u) ? t.t("项目成员") : "";
}
const Zt = ["active", "closing", "archived"];
function Ql(n) {
  const u = Zt.indexOf(n);
  return u < 0 ? 0 : u;
}
function Zl(n) {
  return n === "active" ? "brand" : n === "closing" ? "warn" : "muted";
}
function Re(n, u = [], l = {}) {
  if (n.kind === "objection") {
    const s = u.find((a) => a.id === n.id)?.objection?.stage === "arbitration" && l.canArbitrate ? t.t("去裁决") : t.t("去处理");
    return { chip: t.t("异议"), tone: "warn", action: s, link: { kind: "task", id: n.id } };
  }
  if (n.kind === "meeting") return { chip: t.t("会议"), tone: "brand", action: t.t("查看"), link: { kind: "meeting", id: n.id } };
  const m = u.find((N) => N.id === n.id)?.overdue;
  return { chip: m ? t.t("逾期") : t.t("未完成"), tone: m ? "bad" : "", action: t.t("查看"), link: { kind: "task", id: n.id } };
}
function Ft(n) {
  const u = n ?? [], l = new Set(u.filter((m) => m.kind === "objection").map((m) => m.id));
  return u.filter((m) => !(m.kind === "task" && l.has(m.id)));
}
function Xl(n) {
  return n ? n.kind === "project" ? { projectId: n.id, tab: "overview" } : n.kind === "project_summary" ? { projectId: n.id, tab: "summary" } : n.kind === "report" ? n.anchor ? { projectId: n.id, reportId: n.anchor, tab: "reports" } : { projectId: n.id, reportId: n.id, tab: "reports" } : null : null;
}
function Xt(n, u, l) {
  const m = Math.max(1, Math.ceil(n.length / l)), N = Math.min(Math.max(1, u), m);
  return { rows: n.slice((N - 1) * l, N * l), page: N, pages: m };
}
function dt(n) {
  if (typeof n == "string") return n;
  if (n && typeof n == "object") {
    const u = n;
    for (const l of ["url", "link", "href"]) if (typeof u[l] == "string") return u[l];
  }
  return "";
}
function wt(n, u, l) {
  const m = l.trim().toLowerCase();
  return m ? [n.name, n.title, u].some((N) => String(N || "").toLowerCase().includes(m)) : !0;
}
function xt(n, u) {
  if (!u.length) return "none";
  const l = u.filter((m) => n.has(m)).length;
  return l === 0 ? "none" : l === u.length ? "all" : "some";
}
function xl(n, u) {
  const l = new Set(n);
  if (xt(n, u) === "all") for (const m of u) l.delete(m);
  else for (const m of u) l.add(m);
  return l;
}
function Pt(n, u, l = {}) {
  const m = n.filter((s) => !s.left);
  if (u.size) {
    const s = m.filter((a) => u.has(a.person.id));
    return { mode: "picked", rows: s, collected: s.filter((a) => a.status === "collected").length };
  }
  const N = m.filter((s) => s.status === "missing");
  return !N.length && l.fallbackAll ? { mode: "all", rows: m, collected: m.length } : { mode: "missing", rows: N, collected: 0 };
}
function en(n, u) {
  const l = [];
  for (const m of n) {
    const N = u(m.speakerLabel), s = l.find((a) => a.name === N);
    s ? s.count += 1 : l.push({ name: N, count: 1 });
  }
  return l;
}
function tn(n, u, l) {
  return l ? n.filter((m) => u(m.speakerLabel) === l) : n;
}
function ln(n) {
  return n.reduce((u, l) => u + Math.max(0, l.end - l.start), 0);
}
async function mt(n) {
  const u = window.electronAPI;
  try {
    if (u?.writeClipboardText) {
      const l = await u.writeClipboardText(n);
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
function nn(n) {
  if (!n) return "";
  const u = window.electronAPI?.getPathForFile;
  try {
    return (u ? u(n) : n.path) || "";
  } catch {
    return "";
  }
}
const an = { class: "mm-mob__bar" }, on = { class: "mm-mob__visual" }, sn = ["title"], rn = ["src", "alt"], cn = {
  key: 1,
  class: "mm-mob__qr-ph"
}, dn = {
  key: 1,
  class: "mm-mob__idle-ico",
  "aria-hidden": "true"
}, mn = { class: "mm-mob__info" }, un = { class: "mm-mob__top" }, pn = { class: "mm-mob__title" }, vn = { class: "mm-mob__pill" }, kn = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, gn = {
  key: 1,
  class: "muted"
}, yn = {
  key: 0,
  class: "mm-mob__pill info",
  "data-test": "mm-mobile-public"
}, fn = {
  key: 0,
  class: "mm-mob__desc"
}, Nn = { class: "mm-mob__note" }, Vn = { class: "mm-mob__ops" }, En = ["disabled"], $n = ["disabled"], bn = {
  key: 0,
  class: "ss-note danger mm-mob__strip"
}, hn = {
  key: 1,
  class: "ss-note warn mm-mob__lan mm-mob__strip",
  "data-test": "mm-mobile-lan"
}, _n = { class: "mm-card__head" }, Bn = ["disabled"], Sn = ["disabled"], Dn = {
  key: 0,
  class: "ss-note danger"
}, wn = { class: "mm-mob__addr" }, Cn = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, Tn = {
  key: 1,
  class: "muted"
}, In = {
  key: 1,
  class: "mm-mob__qr"
}, Mn = ["src", "alt"], An = {
  key: 1,
  class: "mm-mob__qr-ph"
}, zn = { class: "mm-mob__qr-text" }, jn = { class: "mm-mob__qr-acts" }, Ln = {
  key: 2,
  class: "ss-note warn mm-mob__lan",
  "data-test": "mm-mobile-lan"
}, Fn = {
  key: 3,
  class: "ss-note info",
  "data-test": "mm-mobile-public"
}, Pn = { class: "mm-mob__note" }, Un = { class: "mm-mob-modal__box" }, On = { class: "mm-mob-modal__head" }, Rn = ["src", "alt"], qn = {
  key: 0,
  class: "mono"
}, Kn = /* @__PURE__ */ e.defineComponent({
  __name: "MobileAccessCard",
  props: {
    compact: { type: Boolean }
  },
  setup(n) {
    const u = Ve.useNotificationStore(), l = e.ref({ ...de.value?.mobile ?? {}, running: !!de.value?.mobile.running }), m = e.ref(!1), N = e.ref(""), s = e.ref(""), a = e.ref(""), o = e.ref(!1), c = e.computed(() => de.value?.me?.person ?? null), f = e.computed(() => !!de.value?.me?.isAdmin);
    async function y() {
      if (s.value = "", a.value = "", o.value = !1, !(!l.value.running || !c.value))
        try {
          const r = dt(await X("mobile.link", {}));
          if (!r) return;
          s.value = r, a.value = await Jt.toDataURL(r, { margin: 1, width: 264 }).catch(() => "");
        } catch (r) {
          N.value = le.errorMessage(r);
        }
    }
    async function v() {
      try {
        const r = await X("mobile.status");
        r && (l.value = { ...r, running: !!r.running });
      } catch (r) {
        N.value = le.errorMessage(r);
      }
    }
    async function i(r) {
      m.value = !0, N.value = "";
      try {
        const $ = await X(r ? "mobile.start" : "mobile.stop");
        $ && typeof $ == "object" && "running" in $ ? l.value = { ...$, running: !!$.running } : await v(), u.success(r ? t.t("手机页服务已开启") : t.t("手机页服务已停止"));
      } catch ($) {
        N.value = le.errorMessage($);
      } finally {
        m.value = !1;
      }
    }
    async function E() {
      s.value && await mt(s.value) && u.success(t.t("已复制专属链接"));
    }
    function _(r) {
      r.key === "Escape" && o.value && (o.value = !1);
    }
    e.watch(() => [l.value.running, l.value.url, c.value?.id], () => {
      y();
    });
    let k = null;
    return e.onMounted(() => {
      v().then(y), k = Ue((r) => {
        r.type === "mobile" && (l.value = { ...l.value, running: r.running, url: r.url }, de.value && (de.value.mobile = { ...de.value.mobile, running: r.running, url: r.url }), v());
      }), document.addEventListener("keydown", _);
    }), e.onBeforeUnmount(() => {
      k?.(), document.removeEventListener("keydown", _);
    }), (r, $) => (e.openBlock(), e.createElementBlock(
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
            e.createElementVNode("div", an, [
              e.createElementVNode("div", on, [
                l.value.running ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    a.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-mob__qr-btn",
                      title: r.$t("用手机扫码打开"),
                      onClick: $[0] || ($[0] = (I) => o.value = !0)
                    }, [
                      e.createElementVNode("img", {
                        src: a.value,
                        alt: r.$t("我的手机端专属链接二维码"),
                        width: "84",
                        height: "84",
                        "data-test": "mm-mobile-qr"
                      }, null, 8, rn),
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
                    ], 8, sn)) : (e.openBlock(), e.createElementBlock("span", cn, [...$[10] || ($[10] = [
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
                )) : (e.openBlock(), e.createElementBlock("span", dn, [...$[11] || ($[11] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-smartphone-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])]))
              ]),
              e.createElementVNode("div", mn, [
                e.createElementVNode("div", un, [
                  e.createElementVNode("span", pn, [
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
                      e.toDisplayString(r.$t("手机端")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", l.value.running ? "ok" : ""]),
                        "data-test": "mm-mobile-state"
                      },
                      e.toDisplayString(l.value.running ? r.$t("运行中") : r.$t("未开启")),
                      3
                      /* TEXT, CLASS */
                    )
                  ]),
                  e.createElementVNode("span", vn, [
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(r.$t("局域网地址")),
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
                      gn,
                      e.toDisplayString(f.value ? r.$t("服务未开启") : r.$t("服务未开启，请管理员在首页开启")),
                      1
                      /* TEXT */
                    ))
                  ]),
                  l.value.publicBase && !(l.value.running && l.value.lanOnly) ? (e.openBlock(), e.createElementBlock("span", yn, [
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
                      e.toDisplayString(r.$t("消息里的链接用外网地址：{url}", { url: l.value.publicBase })),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0)
                ]),
                l.value.running ? (e.openBlock(), e.createElementBlock("p", fn, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(r.$t("用手机扫码打开")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(c.value ? r.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: c.value.name }) : r.$t("当前身份无效，无法生成专属链接")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode(
                  "p",
                  Nn,
                  e.toDisplayString(r.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("div", Vn, [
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
                      $[14] || ($[14] = e.createElementVNode(
                        "i",
                        { class: "ri-file-copy-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(r.$t("复制链接")),
                        1
                        /* TEXT */
                      )
                    ]),
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      "data-test": "mm-mobile-open",
                      onClick: $[1] || ($[1] = (I) => e.unref(we)(s.value))
                    }, [
                      $[15] || ($[15] = e.createElementVNode(
                        "i",
                        { class: "ri-external-link-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(r.$t("在浏览器打开")),
                        1
                        /* TEXT */
                      )
                    ])
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0),
                f.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 1 },
                  [
                    l.value.running ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: m.value,
                      "data-test": "mm-mobile-stop",
                      onClick: $[3] || ($[3] = (I) => i(!1))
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
                        e.toDisplayString(r.$t("停止服务")),
                        1
                        /* TEXT */
                      )
                    ], 8, $n)) : (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn primary sm",
                      disabled: m.value,
                      "data-test": "mm-mobile-start",
                      onClick: $[2] || ($[2] = (I) => i(!0))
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
                        e.toDisplayString(r.$t("开启手机页服务")),
                        1
                        /* TEXT */
                      )
                    ], 8, En))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ]),
            N.value ? (e.openBlock(), e.createElementBlock("p", bn, [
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
            ])) : e.createCommentVNode("v-if", !0),
            l.value.running && l.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", hn, [
              $[17] || ($[17] = e.createElementVNode(
                "i",
                { class: "ri-wifi-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(r.$t("这是公司内网地址：手机要连公司 Wi-Fi（和这台电脑同一个网络）才能打开，用 4G 或在公司外面打不开。发到企业微信的消息里也会注明这一点。")) + " ",
                  1
                  /* TEXT */
                ),
                f.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(r.$t("要在外面也能打开，需要一个外网能访问到这台电脑的地址，填到 系统设置 → 企业微信 →「卡片跳转地址前缀」。")),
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
            e.createElementVNode("header", _n, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(r.$t("手机端")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", l.value.running ? "ok" : ""]),
                  "data-test": "mm-mobile-state"
                },
                e.toDisplayString(l.value.running ? r.$t("运行中") : r.$t("未开启")),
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
              f.value ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  l.value.running ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-btn sm",
                    disabled: m.value,
                    "data-test": "mm-mobile-stop",
                    onClick: $[5] || ($[5] = (I) => i(!1))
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
                      e.toDisplayString(r.$t("停止服务")),
                      1
                      /* TEXT */
                    )
                  ], 8, Sn)) : (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn primary sm",
                    disabled: m.value,
                    "data-test": "mm-mobile-start",
                    onClick: $[4] || ($[4] = (I) => i(!0))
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
                      e.toDisplayString(r.$t("开启手机页服务")),
                      1
                      /* TEXT */
                    )
                  ], 8, Bn))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            N.value ? (e.openBlock(), e.createElementBlock("p", Dn, [
              $[19] || ($[19] = e.createElementVNode(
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
            e.createElementVNode("div", wn, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(r.$t("局域网地址")),
                1
                /* TEXT */
              ),
              l.value.running && l.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                Cn,
                e.toDisplayString(l.value.url),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "b",
                Tn,
                e.toDisplayString(f.value ? r.$t("服务未开启") : r.$t("服务未开启，请管理员在首页开启")),
                1
                /* TEXT */
              ))
            ]),
            l.value.running ? (e.openBlock(), e.createElementBlock("div", In, [
              a.value ? (e.openBlock(), e.createElementBlock("img", {
                key: 0,
                src: a.value,
                alt: r.$t("我的手机端专属链接二维码"),
                width: "132",
                height: "132",
                "data-test": "mm-mobile-qr"
              }, null, 8, Mn)) : (e.openBlock(), e.createElementBlock("span", An, [...$[20] || ($[20] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-loader-4-line spin" },
                  null,
                  -1
                  /* CACHED */
                )
              ])])),
              e.createElementVNode("div", zn, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(r.$t("用手机扫码打开")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(c.value ? r.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: c.value.name }) : r.$t("当前身份无效，无法生成专属链接")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", jn, [
                  s.value ? (e.openBlock(), e.createElementBlock(
                    "button",
                    {
                      key: 0,
                      type: "button",
                      class: "ss-link",
                      "data-test": "mm-mobile-copy",
                      onClick: E
                    },
                    e.toDisplayString(r.$t("复制链接")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  s.value ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-link",
                    "data-test": "mm-mobile-open",
                    onClick: $[6] || ($[6] = (I) => e.unref(we)(s.value))
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(r.$t("在浏览器打开")) + " ",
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
            l.value.running && l.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", Ln, [
              $[22] || ($[22] = e.createElementVNode(
                "i",
                { class: "ri-wifi-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(r.$t("这是公司内网地址：手机要连公司 Wi-Fi（和这台电脑同一个网络）才能打开，用 4G 或在公司外面打不开。发到企业微信的消息里也会注明这一点。")) + " ",
                  1
                  /* TEXT */
                ),
                f.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(r.$t("要在外面也能打开，需要一个外网能访问到这台电脑的地址，填到 系统设置 → 企业微信 →「卡片跳转地址前缀」。")),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ])) : l.value.publicBase ? (e.openBlock(), e.createElementBlock("p", Fn, [
              $[23] || ($[23] = e.createElementVNode(
                "i",
                { class: "ri-global-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(r.$t("消息里的链接用外网地址：{url}", { url: l.value.publicBase })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "p",
              Pn,
              e.toDisplayString(r.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
              1
              /* TEXT */
            )
          ],
          64
          /* STABLE_FRAGMENT */
        )),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          o.value && a.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            class: "mm-mob-modal",
            role: "dialog",
            "aria-modal": "true",
            onClick: $[8] || ($[8] = e.withModifiers((I) => o.value = !1, ["self"]))
          }, [
            e.createElementVNode("div", Un, [
              e.createElementVNode("div", On, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(r.$t("用手机扫码打开")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("button", {
                  type: "button",
                  class: "mm-mob-modal__close",
                  onClick: $[7] || ($[7] = (I) => o.value = !1)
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
                src: a.value,
                alt: r.$t("我的手机端专属链接二维码"),
                width: "220",
                height: "220"
              }, null, 8, Rn),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(c.value ? r.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: c.value.name }) : ""),
                1
                /* TEXT */
              ),
              l.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                qn,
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
}), me = (n, u) => {
  const l = n.__vccOpts || n;
  for (const [m, N] of u)
    l[m] = N;
  return l;
}, el = /* @__PURE__ */ me(Kn, [["__scopeId", "data-v-7e7127bb"]]), Hn = {
  class: "mm-home",
  "data-test": "mm-home"
}, Wn = {
  key: 0,
  class: "ss-note danger"
}, Gn = {
  key: 1,
  class: "ss-note"
}, Yn = {
  key: 0,
  class: "ss-note danger mm-home__push",
  "data-test": "mm-home-push-failed"
}, Jn = { class: "mm-card mm-hello" }, Qn = { class: "mm-hello__text" }, Zn = { "data-test": "mm-home-brief" }, Xn = {
  key: 0,
  class: "bad"
}, xn = { class: "mm-hello__counts" }, ea = { class: "mm-home__primary" }, ta = {
  class: "mm-card mm-todos",
  "data-test": "mm-home-todos"
}, la = { class: "mm-card__head" }, na = { class: "mm-chips" }, aa = ["data-test", "onClick"], oa = {
  key: 0,
  class: "mm-empty"
}, sa = {
  key: 1,
  class: "mm-todos__list"
}, ra = { class: "mm-group__lbl" }, ia = { class: "mm-group__n" }, ca = ["data-test", "onClick"], da = { class: "mm-todo__tag" }, ma = { class: "mm-todo__main" }, ua = { key: 0 }, pa = ["onClick"], va = {
  class: "mm-card mm-card--notices",
  "data-test": "mm-home-notices"
}, ka = { class: "mm-card__head" }, ga = {
  key: 0,
  class: "mm-tag bad"
}, ya = ["disabled"], fa = {
  key: 0,
  class: "mm-empty"
}, Na = ["data-test", "onClick"], Va = { class: "mm-notices__body" }, Ea = { class: "mm-notices__top" }, $a = { key: 0 }, ba = { class: "mm-home__bento" }, ha = {
  class: "mm-card",
  "data-test": "mm-home-mytasks"
}, _a = { class: "mm-card__head" }, Ba = {
  key: 0,
  class: "mm-empty"
}, Sa = {
  key: 1,
  class: "mm-mytasks"
}, Da = ["data-test", "onClick"], wa = { class: "mm-mytasks__day" }, Ca = { class: "mm-mytasks__body" }, Ta = { class: "mm-mytasks__bar" }, Ia = { class: "mm-bar" }, Ma = { class: "mm-mytasks__pct" }, Aa = {
  key: 0,
  class: "mm-tag bad"
}, za = {
  key: 1,
  class: "mm-tag warn"
}, ja = {
  class: "mm-card",
  "data-test": "mm-home-projects"
}, La = { class: "mm-card__head" }, Fa = {
  key: 0,
  class: "mm-empty"
}, Pa = {
  key: 1,
  class: "mm-rows"
}, Ua = ["onClick"], Oa = {
  key: 0,
  class: "bad"
}, Ra = {
  class: "mm-card",
  "data-test": "mm-home-meetings"
}, qa = { class: "mm-card__head" }, Ka = {
  key: 0,
  class: "mm-empty mm-empty--row"
}, Ha = { class: "mm-empty__msg" }, Wa = {
  key: 1,
  class: "mm-rows"
}, Ga = ["onClick"], Ya = { class: "mm-row__main" }, at = "", Ja = /* @__PURE__ */ e.defineComponent({
  __name: "HomeTab",
  emits: ["role"],
  setup(n, { expose: u, emit: l }) {
    const m = l, N = [
      { key: "all", title: t.t("全部") },
      { key: "meeting", title: t.t("会议") },
      { key: "task", title: t.t("任务") },
      { key: "project", title: t.t("项目") }
    ], s = [
      { key: "urgent", title: t.t("紧急") },
      { key: "today", title: t.t("今天") },
      { key: "week", title: t.t("本周") }
    ], a = e.ref(null), o = e.ref(""), c = e.ref(!1), f = e.ref("all"), y = e.ref(!1), v = e.ref(!1), i = e.ref([]), E = e.computed(() => de.value?.me ?? a.value?.me ?? null), _ = e.computed(() => de.value?.me?.isAdmin && de.value?.pushFailed || 0), k = e.computed(() => bl((/* @__PURE__ */ new Date()).getHours())), r = e.computed(() => jt(a.value?.todos ?? [], "all")), $ = e.computed(() => jt(a.value?.todos ?? [], f.value)), I = e.computed(() => r.value.today.length), O = e.computed(() => {
      const K = r.value.urgent.length, B = I.value;
      let g;
      K && B ? g = t.t("今天有 {urgent}、{n} 件需在今天完成的事项", { urgent: at, n: B }) : K ? g = t.t("今天有 {urgent}的事项", { urgent: at }) : B ? g = t.t("今天有 {n} 件需在今天完成的事项", { n: B }) : g = t.t("今天没有紧急或需要今天完成的事项");
      const p = g.indexOf(at);
      return p < 0 ? { before: g, red: "", after: "" } : { before: g.slice(0, p), red: t.t("{n} 件紧急", { n: K }), after: g.slice(p + at.length) };
    }), T = e.computed(() => $.value.urgent.length + $.value.today.length + $.value.week.length), L = e.computed(() => v.value ? i.value : (a.value?.notices ?? []).slice(0, 5)), A = e.computed(() => (a.value?.projects ?? []).some((K) => K.status === "active"));
    function W(K) {
      return K.type === "update_progress" && K.urgency === "urgent" ? t.t("任务逾期") : ul[K.type] || K.type;
    }
    const C = (K) => Math.max(0, Math.min(100, Math.round(Number(K) || 0)));
    async function F() {
      try {
        a.value = await X("home.get"), o.value = "", v.value && (i.value = await X("notice.list", {}));
      } catch (K) {
        o.value = le.errorMessage(K);
      }
    }
    async function V() {
      if (v.value) {
        v.value = !1;
        return;
      }
      try {
        i.value = await X("notice.list", {}), v.value = !0;
      } catch (K) {
        o.value = le.errorMessage(K);
      }
    }
    async function h() {
      c.value = !0;
      try {
        await X("notice.read", { all: !0 }), await F();
      } catch (K) {
        o.value = le.errorMessage(K);
      } finally {
        c.value = !1;
      }
    }
    async function w(K) {
      if (!K.read)
        try {
          await X("notice.read", { ids: [K.id] });
        } catch {
        }
      Be(K.link);
    }
    function Z() {
      Et.value = !0, Ce("meetings");
    }
    return e.watch(() => Bl(a.value), (K) => {
      K && m("role", K);
    }, { immediate: !0 }), e.onMounted(() => {
      F();
    }), u({ refresh: F }), (K, B) => (e.openBlock(), e.createElementBlock("div", Hn, [
      o.value ? (e.openBlock(), e.createElementBlock("p", Wn, [
        B[9] || (B[9] = e.createElementVNode(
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
          e.toDisplayString(K.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      !a.value && !o.value ? (e.openBlock(), e.createElementBlock("p", Gn, [
        B[10] || (B[10] = e.createElementVNode(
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
      a.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          _.value ? (e.openBlock(), e.createElementBlock("p", Yn, [
            B[11] || (B[11] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(K.$t("有 {n} 条企微通知没发出去，相关的人可能没收到卡片（系统内消息照常有）", { n: _.value })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "button",
              {
                type: "button",
                class: "ss-link",
                onClick: B[0] || (B[0] = (g) => e.unref(cl)("wecom"))
              },
              e.toDisplayString(K.$t("查看并重发")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 问候与核心指标 "),
          e.createElementVNode("section", Jn, [
            e.createElementVNode("div", Qn, [
              e.createElementVNode(
                "h2",
                null,
                e.toDisplayString(K.$t("{greet}，{name}", { greet: k.value, name: a.value.greetingName || E.value?.person?.name || "" })),
                1
                /* TEXT */
              ),
              e.createElementVNode("p", Zn, [
                e.createTextVNode(
                  e.toDisplayString(O.value.before),
                  1
                  /* TEXT */
                ),
                O.value.red ? (e.openBlock(), e.createElementBlock(
                  "b",
                  Xn,
                  e.toDisplayString(O.value.red),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                e.createTextVNode(
                  e.toDisplayString(O.value.after),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode("div", xn, [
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
                    e.toDisplayString(K.$t("待处理")),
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
                  onClick: B[1] || (B[1] = (g) => e.unref(Ce)("tasks")),
                  onKeydown: B[2] || (B[2] = e.withKeys((g) => e.unref(Ce)("tasks"), ["enter"]))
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
                    e.toDisplayString(K.$t("今日到期")),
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
                  onClick: B[3] || (B[3] = (g) => e.unref(Ce)("tasks")),
                  onKeydown: B[4] || (B[4] = e.withKeys((g) => e.unref(Ce)("tasks"), ["enter"]))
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
                    e.toDisplayString(K.$t("逾期")),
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
                    e.toDisplayString(K.$t("未读通知")),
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
          e.createElementVNode("div", ea, [
            e.createCommentVNode(" 待我处理 "),
            e.createElementVNode("section", ta, [
              e.createElementVNode("header", la, [
                B[12] || (B[12] = e.createElementVNode(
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
                  e.toDisplayString(K.$t("待我处理")),
                  1
                  /* TEXT */
                ),
                B[13] || (B[13] = e.createElementVNode(
                  "span",
                  { class: "mm-grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode("div", na, [
                  (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(N, (g) => e.createElementVNode("button", {
                      key: g.key,
                      type: "button",
                      class: e.normalizeClass(["mm-chip", { on: f.value === g.key }]),
                      "data-test": `mm-todo-filter-${g.key}`,
                      onClick: (p) => f.value = g.key
                    }, [
                      e.createTextVNode(
                        e.toDisplayString(g.title) + " ",
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString($.value.counts[g.key]),
                        1
                        /* TEXT */
                      )
                    ], 10, aa)),
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ]),
              T.value ? (e.openBlock(), e.createElementBlock("div", sa, [
                (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(s, (g) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    {
                      key: g.key
                    },
                    [
                      $.value[g.key].length ? (e.openBlock(), e.createElementBlock(
                        "div",
                        {
                          key: 0,
                          class: e.normalizeClass(["mm-group", g.key])
                        },
                        [
                          e.createElementVNode(
                            "span",
                            ra,
                            e.toDisplayString(g.title),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "span",
                            ia,
                            e.toDisplayString($.value[g.key].length),
                            1
                            /* TEXT */
                          ),
                          B[15] || (B[15] = e.createElementVNode(
                            "i",
                            { class: "mm-group__line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          g.key === "week" ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: "ss-link",
                            "data-test": "mm-week-toggle",
                            onClick: B[5] || (B[5] = (p) => y.value = !y.value)
                          }, [
                            e.createTextVNode(
                              e.toDisplayString(y.value ? K.$t("收起") : K.$t("展开")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(y.value ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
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
                      g.key !== "week" || y.value ? (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        e.renderList($.value[g.key], (p) => (e.openBlock(), e.createElementBlock("article", {
                          key: p.id,
                          class: e.normalizeClass(["mm-todo", { urgent: p.urgency === "urgent" }]),
                          "data-test": `mm-todo-${p.id}`,
                          onClick: (b) => e.unref(Be)(p.link)
                        }, [
                          e.createElementVNode(
                            "span",
                            da,
                            e.toDisplayString(W(p)),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("div", ma, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(p.title),
                              1
                              /* TEXT */
                            ),
                            p.subtitle ? (e.openBlock(), e.createElementBlock(
                              "small",
                              ua,
                              e.toDisplayString(p.subtitle),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0)
                          ]),
                          p.hint ? (e.openBlock(), e.createElementBlock(
                            "span",
                            {
                              key: 0,
                              class: e.normalizeClass(["mm-todo__hint", p.urgency])
                            },
                            e.toDisplayString(p.hint),
                            3
                            /* TEXT, CLASS */
                          )) : e.createCommentVNode("v-if", !0),
                          e.createElementVNode("button", {
                            type: "button",
                            class: e.normalizeClass(["mm-btn", p.urgency === "urgent" ? "primary" : "soft"]),
                            onClick: e.withModifiers((b) => e.unref(Be)(p.link), ["stop"])
                          }, e.toDisplayString(e.unref(pl)[p.type]), 11, pa)
                        ], 10, ca))),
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
              ])) : (e.openBlock(), e.createElementBlock("p", oa, [
                B[14] || (B[14] = e.createElementVNode(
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
                  e.toDisplayString(K.$t("暂无待办")),
                  1
                  /* TEXT */
                )
              ]))
            ]),
            e.createCommentVNode(" 通知 "),
            e.createElementVNode("section", va, [
              e.createElementVNode("header", ka, [
                B[16] || (B[16] = e.createElementVNode(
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
                  e.toDisplayString(K.$t("通知")),
                  1
                  /* TEXT */
                ),
                a.value.counts.unread ? (e.openBlock(), e.createElementBlock(
                  "span",
                  ga,
                  e.toDisplayString(K.$t("{n} 未读", { n: a.value.counts.unread })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                B[17] || (B[17] = e.createElementVNode(
                  "span",
                  { class: "mm-grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                v.value && a.value.counts.unread ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "ss-link",
                  disabled: c.value,
                  "data-test": "mm-notice-readall",
                  onClick: h
                }, e.toDisplayString(K.$t("全部标为已读")), 9, ya)) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-link",
                  "data-test": "mm-notice-all",
                  onClick: V
                }, [
                  e.createTextVNode(
                    e.toDisplayString(v.value ? K.$t("收起") : K.$t("全部")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(v.value ? "ri-arrow-up-s-line" : "ri-arrow-right-s-line")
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
                  class: e.normalizeClass(["mm-notices", { all: v.value }])
                },
                [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(L.value, (g) => (e.openBlock(), e.createElementBlock("li", {
                      key: g.id,
                      class: e.normalizeClass({ unread: !g.read }),
                      "data-test": `mm-notice-${g.id}`,
                      onClick: (p) => w(g)
                    }, [
                      B[19] || (B[19] = e.createElementVNode(
                        "i",
                        {
                          class: "mm-dot",
                          "aria-hidden": "true"
                        },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createElementVNode("div", Va, [
                        e.createElementVNode("div", Ea, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(g.title || e.unref(vl)[g.type]),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "time",
                            null,
                            e.toDisplayString(e.unref(kl)(g.at)),
                            1
                            /* TEXT */
                          )
                        ]),
                        g.summary ? (e.openBlock(), e.createElementBlock(
                          "small",
                          $a,
                          e.toDisplayString(g.summary),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])
                    ], 10, Na))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ],
                2
                /* CLASS */
              )) : (e.openBlock(), e.createElementBlock("p", fa, [
                B[18] || (B[18] = e.createElementVNode(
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
                  e.toDisplayString(K.$t("暂无通知")),
                  1
                  /* TEXT */
                )
              ]))
            ])
          ]),
          e.createCommentVNode(" 第二工作区：三栏平铺（我的任务 / 我参与的项目 / 最近会议），拒绝向下堆叠 "),
          e.createElementVNode("div", ba, [
            e.createCommentVNode(" 我的任务 · 本周截止 "),
            e.createElementVNode("section", ha, [
              e.createElementVNode("header", _a, [
                B[21] || (B[21] = e.createElementVNode(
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
                  e.toDisplayString(K.$t("我的任务 · 本周截止")),
                  1
                  /* TEXT */
                ),
                B[22] || (B[22] = e.createElementVNode(
                  "span",
                  { class: "mm-grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-link",
                  onClick: B[6] || (B[6] = (g) => e.unref(Ce)("tasks"))
                }, [
                  e.createTextVNode(
                    e.toDisplayString(K.$t("全部任务")),
                    1
                    /* TEXT */
                  ),
                  B[20] || (B[20] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-right-s-line" },
                    null,
                    -1
                    /* CACHED */
                  ))
                ])
              ]),
              a.value.myTasksThisWeek.length ? (e.openBlock(), e.createElementBlock("ul", Sa, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(a.value.myTasksThisWeek, (g) => (e.openBlock(), e.createElementBlock("li", {
                    key: g.id,
                    "data-test": `mm-mytask-${g.id}`,
                    onClick: (p) => e.unref(Be)({ kind: "task", id: g.id })
                  }, [
                    e.createElementVNode("div", wa, [
                      e.createElementVNode(
                        "small",
                        null,
                        e.toDisplayString(e.unref(At)(g.due).day),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "b",
                        null,
                        e.toDisplayString(e.unref(At)(g.due).md),
                        1
                        /* TEXT */
                      )
                    ]),
                    e.createElementVNode("div", Ca, [
                      e.createElementVNode(
                        "strong",
                        null,
                        e.toDisplayString(g.title),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("div", Ta, [
                        e.createElementVNode("span", Ia, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass({ bad: g.overdue }),
                              style: e.normalizeStyle({ width: `${C(g.percent)}%` })
                            },
                            null,
                            6
                            /* CLASS, STYLE */
                          )
                        ]),
                        e.createElementVNode(
                          "span",
                          Ma,
                          e.toDisplayString(C(g.percent)) + "%",
                          1
                          /* TEXT */
                        ),
                        g.overdue ? (e.openBlock(), e.createElementBlock(
                          "span",
                          Aa,
                          e.toDisplayString(K.$t("逾期 {n} 天", { n: g.overdueDays })),
                          1
                          /* TEXT */
                        )) : g.objection ? (e.openBlock(), e.createElementBlock(
                          "span",
                          za,
                          e.toDisplayString(e.unref(_t)(g.objection)),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])
                    ])
                  ], 8, Da))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : (e.openBlock(), e.createElementBlock("p", Ba, [
                B[23] || (B[23] = e.createElementVNode(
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
                  e.toDisplayString(K.$t("没有即将到期或逾期的任务")),
                  1
                  /* TEXT */
                )
              ]))
            ]),
            e.createCommentVNode(" 我参与的项目 "),
            e.createElementVNode("section", ja, [
              e.createElementVNode("header", La, [
                B[25] || (B[25] = e.createElementVNode(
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
                  e.toDisplayString(K.$t("我参与的项目")),
                  1
                  /* TEXT */
                ),
                B[26] || (B[26] = e.createElementVNode(
                  "span",
                  { class: "mm-grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-link",
                  onClick: B[7] || (B[7] = (g) => e.unref(Ce)("projects"))
                }, [
                  e.createTextVNode(
                    e.toDisplayString(K.$t("全部项目")),
                    1
                    /* TEXT */
                  ),
                  B[24] || (B[24] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-right-s-line" },
                    null,
                    -1
                    /* CACHED */
                  ))
                ])
              ]),
              a.value.projects.length ? (e.openBlock(), e.createElementBlock("ul", Pa, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(a.value.projects, (g) => (e.openBlock(), e.createElementBlock("li", {
                    key: g.id,
                    onClick: (p) => e.unref(Be)({ kind: "project", id: g.id })
                  }, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(g.name),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", g.status === "active" ? "brand" : g.status === "closing" ? "warn" : ""])
                      },
                      e.toDisplayString(e.unref(it)[g.status]),
                      3
                      /* TEXT, CLASS */
                    ),
                    B[28] || (B[28] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(K.$t("任务 {a}/{b}", { a: g.done, b: g.total })),
                      1
                      /* TEXT */
                    ),
                    g.overdue ? (e.openBlock(), e.createElementBlock(
                      "small",
                      Oa,
                      e.toDisplayString(K.$t("逾期 {n}", { n: g.overdue })),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0)
                  ], 8, Ua))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : (e.openBlock(), e.createElementBlock("p", Fa, [
                B[27] || (B[27] = e.createElementVNode(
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
                  e.toDisplayString(K.$t("还没有参与的项目")),
                  1
                  /* TEXT */
                )
              ]))
            ]),
            e.createCommentVNode(" 最近会议 "),
            e.createElementVNode("section", Ra, [
              e.createElementVNode("header", qa, [
                B[30] || (B[30] = e.createElementVNode(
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
                  e.toDisplayString(K.$t("最近会议")),
                  1
                  /* TEXT */
                ),
                B[31] || (B[31] = e.createElementVNode(
                  "span",
                  { class: "mm-grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-link",
                  onClick: B[8] || (B[8] = (g) => e.unref(Ce)("meetings"))
                }, [
                  e.createTextVNode(
                    e.toDisplayString(K.$t("全部会议")),
                    1
                    /* TEXT */
                  ),
                  B[29] || (B[29] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-right-s-line" },
                    null,
                    -1
                    /* CACHED */
                  ))
                ])
              ]),
              a.value.recentMeetings.length ? (e.openBlock(), e.createElementBlock("ul", Wa, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(a.value.recentMeetings, (g) => (e.openBlock(), e.createElementBlock("li", {
                    key: g.id,
                    onClick: (p) => e.unref(Be)({ kind: "meeting", id: g.id })
                  }, [
                    e.createElementVNode("div", Ya, [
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
                        e.toDisplayString(g.projectName) + " · " + e.toDisplayString(e.unref(Gt)(g.time)),
                        1
                        /* TEXT */
                      )
                    ]),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", e.unref(St)[g.status]])
                      },
                      e.toDisplayString(e.unref(pt)[g.status]),
                      3
                      /* TEXT, CLASS */
                    )
                  ], 8, Ga))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : (e.openBlock(), e.createElementBlock("div", Ka, [
                e.createElementVNode("span", Ha, [
                  B[32] || (B[32] = e.createElementVNode(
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
                    e.toDisplayString(K.$t("还没有参加过会议")),
                    1
                    /* TEXT */
                  )
                ]),
                A.value ? (e.openBlock(), e.createElementBlock(
                  "button",
                  {
                    key: 0,
                    type: "button",
                    class: "mm-btn soft sm",
                    "data-test": "mm-home-new-meeting",
                    onClick: Z
                  },
                  e.toDisplayString(K.$t("新建会议")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]))
            ])
          ]),
          e.createCommentVNode(" 手机端紧凑横条：扫码 + 链接 + 启停，收成单行不占侧栏 "),
          e.createVNode(el, { compact: "" })
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Qa = /* @__PURE__ */ me(Ja, [["__scopeId", "data-v-ea93ab2f"]]), Ae = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/composables/useDialog.ts"];
if (!Ae) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/composables/useDialog.ts");
Ae.default;
const Za = {
  class: "mm-up",
  "data-test": "mm-upload-panel"
}, Xa = {
  key: 0,
  class: "mm-up__zone"
}, xa = ["disabled"], eo = { class: "mm-up__formats" }, to = { class: "ss-muted" }, lo = {
  key: 1,
  class: "ss-note"
}, no = {
  key: 0,
  class: "mm-up__proc",
  "data-test": "mm-process-queued"
}, ao = { class: "mm-up__line" }, oo = ["disabled"], so = { class: "ss-muted" }, ro = {
  key: 1,
  class: "mm-up__proc"
}, io = { class: "mm-up__stages" }, co = { class: "mm-up__bar" }, mo = { class: "mm-up__line" }, uo = {
  key: 0,
  class: "ss-muted"
}, po = {
  key: 1,
  class: "ss-muted"
}, vo = ["disabled"], ko = {
  key: 0,
  class: "ss-note warn",
  "data-test": "mm-process-stalled"
}, go = {
  key: 1,
  class: "ss-muted"
}, yo = {
  class: "ss-note danger",
  "data-test": "mm-process-failed"
}, fo = { key: 0 }, No = { key: 1 }, Vo = { class: "ss-actions" }, Eo = ["disabled"], $o = ["disabled"], bo = {
  key: 2,
  class: "ss-muted"
}, ho = {
  key: 3,
  class: "ss-note danger"
}, _o = /* @__PURE__ */ e.defineComponent({
  __name: "UploadPanel",
  props: {
    detail: {},
    live: {},
    now: {},
    waitFrom: {}
  },
  emits: ["changed", "log", "wait"],
  setup(n, { emit: u }) {
    const l = n, m = u, N = Ve.useNotificationStore(), s = e.ref(!1), a = e.ref(""), o = e.computed(() => l.detail.meeting), c = e.computed(() => l.detail.names[o.value.hostId]?.name || ""), f = e.computed(() => {
      const A = o.value.process;
      return l.live ? { stage: l.live.stage, progress: l.live.progress, text: l.live.text } : { stage: A?.stage || "extract", progress: A?.progress || 0, text: A?.log?.length ? A.log[A.log.length - 1].text : "" };
    }), y = e.computed(() => Math.max(0, Math.min(100, Math.round(f.value.progress || 0)))), v = e.computed(() => {
      const A = o.value.files || [];
      if (A.length && A.every((C) => C.kind === "transcript")) return ["parse", "organize"];
      const W = A.some((C) => C.kind === "video") ? ["extract", "transcribe", "diarize", "organize"] : ["transcribe", "diarize", "organize"];
      return W.includes(f.value.stage) ? W : ["extract", "transcribe", "diarize", "parse", "organize"];
    }), i = e.computed(() => Math.max(0, v.value.indexOf(f.value.stage))), E = e.computed(() => o.value.process?.startedAt || 0), _ = e.computed(() => Math.max(Ml(o.value.process, l.live?.at) || 0, l.waitFrom || 0)), k = e.computed(() => !!_.value && l.now - _.value > Al), r = e.computed(() => Math.floor((l.now - _.value) / 6e4)), $ = e.computed(() => !!o.value.process?.queued), I = e.computed(() => !!l.detail.my.isHost && !!l.detail.can?.cancel);
    async function O() {
      if (!s.value && window.confirm(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。"))) {
        s.value = !0, a.value = "";
        try {
          await X("meeting.process.cancel", { id: o.value.id }), N.success(t.t("已取消处理")), m("changed");
        } catch (A) {
          a.value = le.errorMessage(A);
        } finally {
          s.value = !1;
        }
      }
    }
    async function T() {
      if (!s.value) {
        s.value = !0, a.value = "";
        try {
          await X("meeting.pickFiles", { id: o.value.id }) && N.success(t.t("文件已上传，开始处理")), m("changed");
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
          await X("meeting.retry", { id: o.value.id }), m("changed");
        } catch (A) {
          a.value = le.errorMessage(A);
        } finally {
          s.value = !1;
        }
      }
    }
    return (A, W) => (e.openBlock(), e.createElementBlock("section", Za, [
      e.createCommentVNode(" 待上传 "),
      o.value.status === "pending_upload" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          n.detail.my.isHost ? (e.openBlock(), e.createElementBlock("div", Xa, [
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
              onClick: T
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
            ], 8, xa),
            e.createElementVNode("ul", eo, [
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
              to,
              e.toDisplayString(A.$t("扩展名不认识的文件会先探测，有音轨就当录音处理；可以一次选多个文件。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("p", lo, [
            W[4] || (W[4] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(A.$t("等待主持人 {name} 上传会议文件", { name: c.value })),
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
          $.value ? (e.openBlock(), e.createElementBlock("div", no, [
            e.createElementVNode("p", ao, [
              e.createElementVNode("b", null, [
                W[5] || (W[5] = e.createElementVNode(
                  "i",
                  { class: "ri-time-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  " " + e.toDisplayString(A.$t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, n.detail.queue?.ahead || 0) })),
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
              I.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                disabled: s.value,
                "data-test": "mm-process-cancel",
                onClick: O
              }, [
                W[6] || (W[6] = e.createElementVNode(
                  "i",
                  { class: "ri-close-circle-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(A.$t("取消处理")),
                  1
                  /* TEXT */
                )
              ], 8, oo)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode(
              "small",
              so,
              e.toDisplayString(A.$t("为了不把电脑拖慢，同一时间只处理一场会议；前面的处理完会自动开始这一场，不用守着。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("div", ro, [
            e.createElementVNode("ol", io, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(v.value, (C, F) => (e.openBlock(), e.createElementBlock(
                  "li",
                  {
                    key: C,
                    class: e.normalizeClass({ done: F < i.value, cur: F === i.value })
                  },
                  [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(F < i.value ? "ri-checkbox-circle-fill" : F === i.value ? "ri-loader-4-line spin" : "ri-checkbox-blank-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(e.unref(Je)[C]),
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
            e.createElementVNode("div", co, [
              e.createElementVNode(
                "i",
                {
                  style: e.normalizeStyle({ width: `${y.value}%` })
                },
                null,
                4
                /* STYLE */
              )
            ]),
            e.createElementVNode("p", mo, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(e.unref(Je)[f.value.stage]) + " · " + e.toDisplayString(y.value) + "%",
                1
                /* TEXT */
              ),
              f.value.text ? (e.openBlock(), e.createElementBlock(
                "span",
                uo,
                e.toDisplayString(f.value.text),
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
              E.value ? (e.openBlock(), e.createElementBlock(
                "span",
                po,
                e.toDisplayString(A.$t("已用时 {t}", { t: e.unref($l)(n.now - E.value) })),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0),
              I.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 2,
                type: "button",
                class: "ss-btn sm",
                disabled: s.value,
                "data-test": "mm-process-cancel",
                onClick: O
              }, [
                W[8] || (W[8] = e.createElementVNode(
                  "i",
                  { class: "ri-close-circle-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(A.$t("取消处理")),
                  1
                  /* TEXT */
                )
              ], 8, vo)) : e.createCommentVNode("v-if", !0)
            ]),
            k.value ? (e.openBlock(), e.createElementBlock("p", ko, [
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
                e.toDisplayString(A.$t("已经 {m} 分钟没有新进度。长录音转写较慢，可以继续等待；也可以看看处理日志。", { m: r.value })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: W[0] || (W[0] = (C) => m("wait"))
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
                  onClick: W[1] || (W[1] = (C) => m("log"))
                },
                e.toDisplayString(A.$t("查看日志")),
                1
                /* TEXT */
              )
            ])) : (e.openBlock(), e.createElementBlock(
              "small",
              go,
              e.toDisplayString(A.$t("处理在后台进行，可以先去做别的事；完成后发言人会收到确认通知。")),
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
          e.createElementVNode("p", yo, [
            W[11] || (W[11] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            o.value.process?.cancelled ? (e.openBlock(), e.createElementBlock(
              "span",
              fo,
              e.toDisplayString(A.$t("已取消处理，可以重试或换文件重新上传")),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock(
              "span",
              No,
              e.toDisplayString(A.$t("处理失败（{stage}）：{error}", { stage: e.unref(Je)[o.value.process?.stage || "extract"], error: o.value.process?.error || A.$t("未知原因") })),
              1
              /* TEXT */
            ))
          ]),
          e.createElementVNode("div", Vo, [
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
            ], 8, Eo)) : e.createCommentVNode("v-if", !0),
            n.detail.my.isHost ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: s.value,
              onClick: T
            }, [
              W[12] || (W[12] = e.createElementVNode(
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
            ], 8, $o)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn ghost",
              onClick: W[2] || (W[2] = (C) => m("log"))
            }, [
              W[13] || (W[13] = e.createElementVNode(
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
              bo,
              e.toDisplayString(A.$t("等待主持人 {name} 重试", { name: c.value })),
              1
              /* TEXT */
            ))
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      a.value ? (e.openBlock(), e.createElementBlock("p", ho, [
        W[14] || (W[14] = e.createElementVNode(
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
}), Bo = /* @__PURE__ */ me(_o, [["__scopeId", "data-v-0f0fa138"]]), So = ["data-test"], Do = ["aria-label", "data-test", "onClick"], wo = ["data-test"], Co = { class: "mm-pss__name" }, To = { key: 0 }, Io = ["aria-label", "aria-expanded", "aria-activedescendant", "placeholder", "disabled", "data-test"], Mo = ["aria-label", "data-test"], Ao = {
  key: 3,
  class: "ri-arrow-down-s-line mm-pss__caret",
  "aria-hidden": "true"
}, zo = ["aria-multiselectable", "data-test"], jo = { class: "mm-pss-pop__group" }, Lo = ["id", "aria-selected", "data-test", "onMouseenter", "onClick"], Fo = { class: "mm-pss-pop__name" }, Po = { key: 0 }, Uo = { key: 1 }, Oo = {
  key: 2,
  class: "ri-check-line mm-pss-pop__check",
  "aria-hidden": "true"
}, Ro = {
  key: 0,
  class: "mm-pss-pop__empty"
}, qo = /* @__PURE__ */ e.defineComponent({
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
  setup(n, { emit: u }) {
    const l = n, m = u, N = e.ref(null), s = e.ref(null), a = e.ref(null), o = e.ref(!1), c = e.ref(""), f = e.ref(0), y = e.ref(null), v = e.ref(!1), i = e.ref({}), E = `mm-pss-${Math.random().toString(36).slice(2, 9)}`, _ = `${E}-list`, k = e.computed(() => l.placeholder || t.t("搜索姓名、拼音或部门")), r = e.computed(() => l.people ?? y.value ?? { depts: [], people: [] }), $ = (d) => r.value.depts.find((D) => D.id === d)?.name || "";
    let I = null;
    const O = e.ref(!1);
    function T() {
      I || O.value || Promise.resolve().then(() => Hh).then((d) => {
        I = d.pinyin, O.value = !0;
      }).catch(() => {
      });
    }
    const L = /* @__PURE__ */ new Map();
    function A(d) {
      if (O.value, !I || !/[㐀-鿿]/.test(d)) return "";
      const D = L.get(d);
      if (D !== void 0) return D;
      let M = "";
      try {
        const ae = I(d, { toneType: "none", type: "array" }).map((ye) => String(ye).toLowerCase());
        M = `${ae.join("")} ${ae.map((ye) => ye[0] || "").join("")}`;
      } catch {
        M = "";
      }
      return L.set(d, M), M;
    }
    function W(d, D, M, ae, ye = "") {
      const ue = $(M) || ye, fe = ge(D), ke = l.hint?.(d) || "";
      return O.value, {
        value: d,
        label: D,
        sub: [ue, ae].filter(Boolean).join(" · "),
        hint: ke,
        initial: fe.text,
        color: fe.color,
        deptId: M,
        search: `${D} ${ue} ${ae || ""} ${A(D)}`.toLowerCase()
      };
    }
    const C = e.computed(() => {
      const d = l.only ? new Set(l.only) : null, D = new Set(l.exclude ?? []);
      return r.value.people.filter((M) => !M.left && (!d || d.has(M.id)) && !D.has(M.id)).map((M) => W(M.id, M.name, M.deptId, M.title));
    }), F = e.computed(() => (l.extras ?? []).map((d) => {
      const D = ge(d.label);
      return { value: d.value, label: d.label, sub: d.sub || "", hint: "", initial: D.text, color: D.color, deptId: "", search: `${d.label} ${d.sub || ""} ${A(d.label)}`.toLowerCase() };
    })), V = e.computed(() => {
      const d = new Set(l.exclude ?? []);
      return (l.pinned ?? []).filter((D) => !d.has(D)).map((D) => {
        const M = r.value.people.find((ye) => ye.id === D);
        if (M) return W(M.id, M.name, M.deptId, M.title);
        const ae = l.names?.[D];
        return W(D, ae?.name || D, "", void 0, ae?.deptName || "");
      });
    });
    function h(d, D) {
      return D ? D.split(/\s+/).filter(Boolean).every((M) => d.search.includes(M)) : !0;
    }
    const w = e.computed(() => {
      const d = c.value.trim().toLowerCase(), D = [], M = F.value.filter((ce) => h(ce, d));
      M.length && D.push({ key: "__extras", label: l.extrasLabel || t.t("本场发言人"), options: M });
      const ae = V.value.filter((ce) => h(ce, d));
      ae.length && D.push({ key: "__pinned", label: l.pinnedLabel || t.t("本场参会人"), options: ae });
      const ye = new Set(l.pinned ?? []), ue = C.value.filter((ce) => !ye.has(ce.value) && h(ce, d)), fe = /* @__PURE__ */ new Set();
      for (const ce of r.value.depts) {
        fe.add(ce.id);
        const he = ue.filter((Se) => Se.deptId === ce.id);
        he.length && D.push({ key: ce.id, label: ce.name, options: he });
      }
      const ke = ue.filter((ce) => !fe.has(ce.deptId));
      return ke.length && D.push({ key: "__other", label: t.t("其他"), options: ke }), D;
    }), Z = e.computed(() => w.value.flatMap((d) => d.options)), K = e.computed(() => l.multiple ? l.values.filter(Boolean) : l.modelValue ? [l.modelValue] : []), B = (d) => K.value.includes(d), g = e.computed(() => l.multiple ? null : b(l.modelValue)), p = e.computed(() => K.value.map(b).filter((d) => !!d));
    function b(d) {
      return d ? F.value.find((D) => D.value === d) ?? V.value.find((D) => D.value === d) ?? C.value.find((D) => D.value === d) ?? (() => {
        const D = r.value.people.find((ae) => ae.id === d), M = l.names?.[d];
        return D || M ? W(d, D?.name || M.name, D?.deptId || "", D?.title, M?.deptName || "") : null;
      })() : null;
    }
    const H = (d) => `${E}-${d.value.replace(/[^A-Za-z0-9_-]/g, "_")}`;
    function S() {
      const d = N.value;
      if (!d) return;
      const D = d.getBoundingClientRect(), M = window.innerHeight || 800, ae = M - D.bottom - 12, ye = D.top - 12, ue = ae < 220 && ye > ae, fe = Math.max(160, Math.min(340, ue ? ye : ae));
      i.value = {
        position: "fixed",
        left: `${Math.round(D.left)}px`,
        width: `${Math.round(Math.max(D.width, 260))}px`,
        maxHeight: `${Math.round(fe)}px`,
        ...ue ? { bottom: `${Math.round(M - D.top + 4)}px` } : { top: `${Math.round(D.bottom + 4)}px` }
      };
    }
    function q() {
      o.value && S();
    }
    function ne() {
      if (l.disabled || o.value) return;
      T(), !l.people && !y.value && !v.value && (v.value = !0, qe().then((D) => {
        y.value = D;
      }).catch(() => {
      }).finally(() => {
        v.value = !1;
      })), c.value = "", o.value = !0;
      const d = Z.value.findIndex((D) => B(D.value));
      f.value = d >= 0 ? d : 0, S(), window.addEventListener("scroll", q, !0), window.addEventListener("resize", q), e.nextTick(U);
    }
    function re() {
      o.value && (o.value = !1, c.value = "", window.removeEventListener("scroll", q, !0), window.removeEventListener("resize", q));
    }
    function ie(d) {
      if (!l.disabled) {
        if (d.target !== s.value && d.preventDefault(), o.value && d.target !== s.value) {
          re();
          return;
        }
        s.value?.focus(), ne();
      }
    }
    function _e() {
      re();
    }
    function Ee(d) {
      if (!d) return;
      const D = K.value;
      D.includes(d) ? m("update:values", D.filter((M) => M !== d)) : (!l.max || D.length < l.max) && m("update:values", [...D, d]), c.value = "";
    }
    function te() {
      if (l.multiple) {
        m("update:values", []);
        return;
      }
      oe("");
    }
    function oe(d) {
      if (l.multiple) {
        Ee(d);
        return;
      }
      d !== l.modelValue && (m("update:modelValue", d), m("change", d)), re(), s.value?.blur();
    }
    function U() {
      const d = Z.value[f.value];
      if (!d || !a.value) return;
      a.value.querySelector(`#${CSS.escape(H(d))}`)?.scrollIntoView?.({ block: "nearest" });
    }
    function x(d) {
      if (l.multiple && d.key === "Backspace" && !c.value && K.value.length) {
        Ee(K.value[K.value.length - 1]);
        return;
      }
      if (!o.value && (d.key === "ArrowDown" || d.key === "Enter")) {
        d.preventDefault(), ne();
        return;
      }
      if (!o.value) return;
      const D = Z.value.length;
      if (d.key === "ArrowDown")
        d.preventDefault(), D && (f.value = (f.value + 1) % D), e.nextTick(U);
      else if (d.key === "ArrowUp")
        d.preventDefault(), D && (f.value = (f.value - 1 + D) % D), e.nextTick(U);
      else if (d.key === "Enter") {
        d.preventDefault();
        const M = Z.value[f.value];
        M && oe(M.value);
      } else d.key === "Escape" ? (d.preventDefault(), d.stopPropagation(), re()) : d.key === "Tab" && re();
    }
    return e.watch(() => Z.value.length, (d) => {
      f.value >= d && (f.value = Math.max(0, d - 1));
    }), e.watch(() => l.disabled, (d) => {
      d && re();
    }), e.onMounted(() => {
      !l.people && K.value.length && (v.value = !0, qe().then((d) => {
        y.value = d;
      }).catch(() => {
      }).finally(() => {
        v.value = !1;
      }));
    }), e.onBeforeUnmount(re), (d, D) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        ref_key: "root",
        ref: N,
        class: e.normalizeClass(["mm-pss", { open: o.value, disabled: n.disabled, multi: n.multiple }]),
        onMousedown: ie
      },
      [
        D[7] || (D[7] = e.createElementVNode(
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
          e.renderList(p.value, (M) => (e.openBlock(), e.createElementBlock("span", {
            key: M.value,
            class: "mm-pss__chip",
            "data-test": n.dataTest ? `${n.dataTest}-chip-${M.value}` : void 0
          }, [
            e.createElementVNode(
              "span",
              {
                class: "mm-pss__av",
                style: e.normalizeStyle({ background: M.color })
              },
              e.toDisplayString(M.initial),
              5
              /* TEXT, STYLE */
            ),
            e.createTextVNode(
              e.toDisplayString(M.label) + " ",
              1
              /* TEXT */
            ),
            n.disabled ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "mm-pss__chip-x",
              "aria-label": d.$t("移除 {name}", { name: M.label }),
              "data-test": n.dataTest ? `${n.dataTest}-chip-x-${M.value}` : void 0,
              onMousedown: D[0] || (D[0] = e.withModifiers(() => {
              }, ["prevent", "stop"])),
              onClick: (ae) => Ee(M.value)
            }, [...D[5] || (D[5] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 40, Do))
          ], 8, So))),
          128
          /* KEYED_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0),
        !n.multiple && !o.value && g.value ? (e.openBlock(), e.createElementBlock("span", {
          key: 1,
          class: "mm-pss__value",
          "data-test": n.dataTest ? `${n.dataTest}-value` : void 0
        }, [
          e.createElementVNode(
            "span",
            {
              class: "mm-pss__av",
              style: e.normalizeStyle({ background: g.value.color })
            },
            e.toDisplayString(g.value.initial),
            5
            /* TEXT, STYLE */
          ),
          e.createElementVNode(
            "span",
            Co,
            e.toDisplayString(g.value.label),
            1
            /* TEXT */
          ),
          g.value.sub ? (e.openBlock(), e.createElementBlock(
            "small",
            To,
            e.toDisplayString(g.value.sub),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ], 8, wo)) : e.createCommentVNode("v-if", !0),
        e.withDirectives(e.createElementVNode("input", {
          ref_key: "inputEl",
          ref: s,
          "onUpdate:modelValue": D[1] || (D[1] = (M) => c.value = M),
          class: e.normalizeClass(["mm-pss__input", { ghost: !n.multiple && !o.value && !!g.value }]),
          type: "text",
          role: "combobox",
          autocomplete: "off",
          spellcheck: "false",
          "aria-label": n.ariaLabel || k.value,
          "aria-expanded": o.value,
          "aria-autocomplete": "list",
          "aria-controls": _,
          "aria-activedescendant": o.value && Z.value[f.value] ? H(Z.value[f.value]) : void 0,
          placeholder: n.multiple ? K.value.length ? "" : k.value : !o.value && g.value ? "" : k.value,
          disabled: n.disabled,
          "data-test": n.dataTest,
          onFocus: ne,
          onInput: D[2] || (D[2] = (M) => f.value = 0),
          onKeydown: x,
          onBlur: _e
        }, null, 42, Io), [
          [e.vModelText, c.value]
        ]),
        n.clearable && K.value.length && !n.disabled ? (e.openBlock(), e.createElementBlock("button", {
          key: 2,
          type: "button",
          class: "mm-pss__clear",
          "aria-label": d.$t("清除"),
          "data-test": n.dataTest ? `${n.dataTest}-clear` : void 0,
          onMousedown: D[3] || (D[3] = e.withModifiers(() => {
          }, ["prevent", "stop"])),
          onClick: te
        }, [...D[6] || (D[6] = [
          e.createElementVNode(
            "i",
            { class: "ri-close-circle-fill" },
            null,
            -1
            /* CACHED */
          )
        ])], 40, Mo)) : (e.openBlock(), e.createElementBlock("i", Ao)),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          o.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            id: _,
            ref_key: "popEl",
            ref: a,
            class: "mm-pss-pop",
            role: "listbox",
            "aria-multiselectable": n.multiple || void 0,
            style: e.normalizeStyle(i.value),
            "data-test": n.dataTest ? `${n.dataTest}-list` : void 0,
            onMousedown: D[4] || (D[4] = e.withModifiers(() => {
            }, ["prevent"]))
          }, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(w.value, (M) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: M.key
                },
                [
                  e.createElementVNode(
                    "div",
                    jo,
                    e.toDisplayString(M.label),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(M.options, (ae) => (e.openBlock(), e.createElementBlock("div", {
                      id: H(ae),
                      key: ae.value,
                      role: "option",
                      "aria-selected": B(ae.value),
                      class: e.normalizeClass(["mm-pss-pop__opt", { active: Z.value[f.value]?.value === ae.value, sel: B(ae.value) }]),
                      "data-test": n.dataTest ? `${n.dataTest}-opt-${ae.value}` : void 0,
                      onMouseenter: (ye) => f.value = Z.value.indexOf(ae),
                      onClick: (ye) => oe(ae.value)
                    }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: "mm-pss__av",
                          style: e.normalizeStyle({ background: ae.color })
                        },
                        e.toDisplayString(ae.initial),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode(
                        "span",
                        Fo,
                        e.toDisplayString(ae.label),
                        1
                        /* TEXT */
                      ),
                      ae.sub ? (e.openBlock(), e.createElementBlock(
                        "small",
                        Po,
                        e.toDisplayString(ae.sub),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      ae.hint ? (e.openBlock(), e.createElementBlock(
                        "em",
                        Uo,
                        e.toDisplayString(ae.hint),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      B(ae.value) ? (e.openBlock(), e.createElementBlock("i", Oo)) : e.createCommentVNode("v-if", !0)
                    ], 42, Lo))),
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
            Z.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "div",
              Ro,
              e.toDisplayString(v.value ? d.$t("正在加载人员…") : c.value.trim() ? d.$t("没有找到「{q}」", { q: c.value.trim() }) : d.$t("没有可选的人员")),
              1
              /* TEXT */
            ))
          ], 44, zo)) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      34
      /* CLASS, NEED_HYDRATION */
    ));
  }
}), nt = /* @__PURE__ */ me(qo, [["__scopeId", "data-v-93b193b5"]]), Ko = { class: "mm-sa__head" }, Ho = { class: "ss-muted" }, Wo = ["aria-expanded"], Go = {
  key: 0,
  class: "ss-note"
}, Yo = ["data-test"], Jo = { class: "mm-sa__who" }, Qo = { class: "mm-sa__label" }, Zo = { class: "mm-sa__sample" }, Xo = ["src"], xo = { class: "mm-sa__ops" }, es = ["disabled", "data-test", "onClick"], ts = ["data-test"], ls = ["data-test"], ns = {
  key: 2,
  class: "ss-chip ok"
}, as = {
  key: 3,
  class: "ss-chip warn"
}, os = ["data-test", "onClick"], ss = ["aria-label"], rs = ["aria-checked", "data-test", "onClick"], is = ["disabled", "data-test", "onClick"], cs = ["onUpdate:modelValue", "placeholder", "aria-label", "data-test", "onKeydown"], ds = ["disabled", "data-test", "onClick"], ms = { class: "ss-muted mm-sa__hint" }, us = ["disabled", "data-test", "onClick"], ps = {
  key: 2,
  class: "ss-chip warn"
}, vs = {
  key: 0,
  class: "ss-note danger"
}, ks = { class: "ss-muted" }, gs = /* @__PURE__ */ e.defineComponent({
  __name: "SpeakerAssignPanel",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(n, { emit: u }) {
    const l = n, m = u, N = e.ref(null), s = [
      { key: "person", title: t.t("员工") },
      { key: "external", title: t.t("外部人员") },
      { key: "ignored", title: t.t("无效 / 杂音") }
    ], a = e.reactive({}), o = e.reactive({}), c = e.reactive({}), f = e.reactive({}), y = e.reactive({}), v = e.reactive({}), i = e.ref(""), E = e.ref(""), _ = e.ref("");
    let k = !1;
    const r = e.computed(() => l.detail.meeting), $ = e.computed(() => r.value.status !== "pending_assign"), I = e.ref(!$.value), O = e.computed(() => l.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(r.value.status)), T = e.ref({ depts: [], people: [] });
    e.onMounted(async () => {
      try {
        T.value = await qe();
      } catch {
      }
    }), e.onBeforeUnmount(() => {
      k = !0, K();
    }), e.watch(() => r.value.id, () => {
      K();
      for (const b of [a, o, c, v, f, y]) Object.keys(b).forEach((H) => {
        delete b[H];
      });
      E.value = "", _.value = "";
    });
    function L(b) {
      return r.value.segments.filter((H) => H.speakerLabel === b).map((H) => H.id).join(",");
    }
    e.watch(() => r.value.speakers.map((b) => `${b.label}:${L(b.label)}`).join("|"), () => {
      for (const b of Object.keys(a)) o[b] !== L(b) && (delete a[b], delete o[b]);
    });
    const A = e.computed(() => l.detail.names[r.value.hostId]?.name || ""), W = (b) => l.detail.names[b]?.name || b;
    function C(b) {
      return !!b.personId || b.kind === "external" || b.kind === "ignored";
    }
    function F(b) {
      return f[b] || "person";
    }
    const V = e.computed(() => {
      const b = r.value.speakers.map((H) => {
        const S = r.value.segments.filter((re) => re.speakerLabel === H.label).sort((re, ie) => re.start - ie.start), q = S.filter((re) => re.text.trim()).slice(0, 2).map((re) => re.text.length > 60 ? `${re.text.slice(0, 60)}…` : re.text), ne = S.reduce((re, ie) => re + Math.max(0, ie.end - ie.start), 0);
        return { ...H, count: S.length, seconds: ne, samples: q };
      });
      return [...b.filter((H) => !C(H)), ...b.filter((H) => C(H))];
    }), h = e.computed(() => V.value.filter((b) => !C(b)));
    function w(b, H) {
      return r.value.speakers.find((S) => S.personId === b && S.label !== H)?.label || "";
    }
    function Z(b) {
      E.value = b.label, c[b.label] = b.personId || "", f[b.label] = b.kind === "external" ? "external" : b.kind === "ignored" ? "ignored" : "person", y[b.label] = b.externalName || "";
    }
    e.watch(() => r.value.speakers.map((b) => b.label).join("|"), () => {
      for (const b of r.value.speakers) y[b.label] === void 0 && !/^S\d+$/.test(b.label) && (y[b.label] = b.externalName || b.label);
    }, { immediate: !0 });
    function K(b) {
      N.value?.querySelectorAll("audio").forEach((H) => {
        H !== b && H.pause();
      });
    }
    async function B(b) {
      if (v[b]) return;
      K();
      const H = r.value.id;
      if (a[b] && o[b] !== L(b) && (delete a[b], delete o[b]), a[b]) {
        const S = a[b];
        a[b] = "", setTimeout(() => {
          !k && r.value.id === H && (a[b] = S);
        }, 0);
        return;
      }
      v[b] = !0, _.value = "";
      try {
        const S = await X("meeting.speaker.clip", { id: H, label: b });
        if (k || r.value.id !== H) return;
        if (!S?.dataUrl) throw new Error(t.t("这位发言人没有可试听的片段"));
        K(), a[b] = S.dataUrl, o[b] = L(b);
      } catch (S) {
        !k && r.value.id === H && (_.value = le.errorMessage(S));
      } finally {
        delete v[b];
      }
    }
    async function g(b, H) {
      const S = (y[b] || "").trim();
      if (!(H === "external" && !S)) {
        i.value = b, _.value = "";
        try {
          await X("meeting.speaker.mark", { id: r.value.id, label: b, kind: H, ...H === "external" ? { name: S } : {} }), E.value = "", m("changed");
        } catch (q) {
          _.value = le.errorMessage(q);
        } finally {
          i.value = "";
        }
      }
    }
    async function p(b) {
      const H = c[b];
      if (H) {
        i.value = b, _.value = "";
        try {
          await X("meeting.speaker.assign", { id: r.value.id, label: b, personId: H }), E.value = "", m("changed");
        } catch (S) {
          _.value = le.errorMessage(S);
        } finally {
          i.value = "";
        }
      }
    }
    return (b, H) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        ref_key: "rootEl",
        ref: N,
        class: e.normalizeClass(["mm-sa", { quiet: $.value }]),
        "data-test": "mm-speaker-assign"
      },
      [
        e.createElementVNode("header", Ko, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString($.value ? b.$t("更正发言人") : b.$t("指认发言人")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            Ho,
            e.toDisplayString($.value ? b.$t("声纹认错了：试听后整组改给正确的人；只是个别段认错，在下面的纪要里逐段改") : h.value.length ? b.$t("{n} 位没认出来 · 试听片段后选人；客户、嘉宾标「外部人员」，杂音标「无效」", { n: h.value.length }) : b.$t("发言人都已认出")),
            1
            /* TEXT */
          ),
          H[3] || (H[3] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          $.value ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-link",
            "aria-expanded": I.value,
            "data-test": "mm-speaker-toggle",
            onClick: H[0] || (H[0] = (S) => I.value = !I.value)
          }, [
            e.createTextVNode(
              e.toDisplayString(I.value ? b.$t("收起") : b.$t("展开")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(I.value ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
              },
              null,
              2
              /* CLASS */
            )
          ], 8, Wo)) : e.createCommentVNode("v-if", !0)
        ]),
        !n.detail.my.isHost && !$.value ? (e.openBlock(), e.createElementBlock("p", Go, [
          H[4] || (H[4] = e.createElementVNode(
            "i",
            { class: "ri-time-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(b.$t("等待主持人 {name} 指认发言人", { name: A.value })),
            1
            /* TEXT */
          )
        ])) : e.createCommentVNode("v-if", !0),
        I.value ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(V.value, (S) => (e.openBlock(), e.createElementBlock("article", {
                key: S.label,
                class: e.normalizeClass(["mm-sa__row", { unknown: !C(S), ignored: S.kind === "ignored" }]),
                "data-test": `mm-speaker-${S.label}`
              }, [
                e.createElementVNode("div", Jo, [
                  e.createElementVNode(
                    "span",
                    Qo,
                    e.toDisplayString(S.label),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(b.$t("{n} 段 · 约 {t}", { n: S.count, t: e.unref(De)(S.seconds) })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("div", Zo, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(S.samples, (q, ne) => (e.openBlock(), e.createElementBlock(
                      "p",
                      { key: ne },
                      e.toDisplayString(q),
                      1
                      /* TEXT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  a[S.label] ? (e.openBlock(), e.createElementBlock("audio", {
                    key: 0,
                    src: a[S.label],
                    controls: "",
                    autoplay: "",
                    preload: "auto",
                    class: "mm-sa__audio",
                    onPlay: H[1] || (H[1] = (q) => K(q.target))
                  }, null, 40, Xo)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", xo, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !!v[S.label],
                    "data-test": `mm-speaker-clip-${S.label}`,
                    onClick: (q) => B(S.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(v[S.label] ? "ri-loader-4-line spin" : "ri-play-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(b.$t("试听")),
                      1
                      /* TEXT */
                    )
                  ], 8, es),
                  C(S) && E.value !== S.label ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      S.kind === "external" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 0,
                        class: "ss-chip brand",
                        "data-test": `mm-speaker-ext-${S.label}`
                      }, e.toDisplayString(b.$t("外部人员 · {name}", { name: S.externalName || S.label })), 9, ts)) : S.kind === "ignored" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 1,
                        class: "ss-chip muted",
                        "data-test": `mm-speaker-ign-${S.label}`
                      }, e.toDisplayString(b.$t("无效 / 杂音")), 9, ls)) : (e.openBlock(), e.createElementBlock("span", ns, [
                        e.createTextVNode(
                          e.toDisplayString(W(S.personId)),
                          1
                          /* TEXT */
                        ),
                        S.matchedBy === "voiceprint" && S.score != null ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(b.$t("声纹 {p}", { p: S.score.toFixed(2) })),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : S.matchedBy === "nickname" ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 1 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(b.$t("昵称匹配")),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])),
                      S.personId && n.detail.names[S.personId]?.left ? (e.openBlock(), e.createElementBlock(
                        "span",
                        as,
                        e.toDisplayString(b.$t("已离职")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      n.detail.my.isHost && O.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 4,
                        type: "button",
                        class: "ss-link",
                        "data-test": `mm-speaker-edit-${S.label}`,
                        onClick: (q) => Z(S)
                      }, e.toDisplayString(b.$t("更正")), 9, os)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : n.detail.my.isHost && O.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createElementVNode("div", {
                        class: "mm-sa__modes",
                        role: "radiogroup",
                        "aria-label": b.$t("这位发言人是")
                      }, [
                        (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(s, (q) => e.createElementVNode("button", {
                            key: q.key,
                            type: "button",
                            role: "radio",
                            "aria-checked": F(S.label) === q.key,
                            class: e.normalizeClass({ on: F(S.label) === q.key }),
                            "data-test": `mm-speaker-mode-${q.key}-${S.label}`,
                            onClick: (ne) => f[S.label] = q.key
                          }, e.toDisplayString(q.title), 11, rs)),
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ], 8, ss),
                      F(S.label) === "person" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createVNode(nt, {
                            "model-value": c[S.label] || "",
                            "onUpdate:modelValue": (q) => c[S.label] = q,
                            class: "mm-sa__select",
                            people: T.value,
                            pinned: r.value.attendeeIds,
                            "pinned-label": b.$t("本场参会人"),
                            names: n.detail.names,
                            hint: (q) => w(q, S.label) ? b.$t("（已指认给 {l}）", { l: w(q, S.label) }) : "",
                            "aria-label": b.$t("选择发言人…"),
                            "data-test": `mm-speaker-pick-${S.label}`
                          }, null, 8, ["model-value", "onUpdate:modelValue", "people", "pinned", "pinned-label", "names", "hint", "aria-label", "data-test"]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !c[S.label] || i.value === S.label,
                            "data-test": `mm-speaker-save-${S.label}`,
                            onClick: (q) => p(S.label)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(i.value === S.label ? "ri-loader-4-line spin" : "ri-check-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(b.$t("确认")),
                              1
                              /* TEXT */
                            )
                          ], 8, is)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : F(S.label) === "external" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (q) => y[S.label] = q,
                            type: "text",
                            class: "mm-sa__ext",
                            maxlength: "40",
                            placeholder: b.$t("称呼，例如「客户 王总」"),
                            "aria-label": b.$t("外部人员的称呼"),
                            "data-test": `mm-speaker-ext-input-${S.label}`,
                            onKeydown: e.withKeys((q) => g(S.label, "external"), ["enter"])
                          }, null, 40, cs), [
                            [e.vModelText, y[S.label]]
                          ]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !(y[S.label] || "").trim() || i.value === S.label,
                            "data-test": `mm-speaker-ext-save-${S.label}`,
                            onClick: (q) => g(S.label, "external")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(i.value === S.label ? "ri-loader-4-line spin" : "ri-check-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(b.$t("确认")),
                              1
                              /* TEXT */
                            )
                          ], 8, ds)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode(
                            "span",
                            ms,
                            e.toDisplayString(b.$t("不进纪要正文、不用确认")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm",
                            disabled: i.value === S.label,
                            "data-test": `mm-speaker-ign-save-${S.label}`,
                            onClick: (q) => g(S.label, "ignored")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(i.value === S.label ? "ri-loader-4-line spin" : "ri-volume-mute-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(b.$t("标为无效")),
                              1
                              /* TEXT */
                            )
                          ], 8, us)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )),
                      E.value === S.label ? (e.openBlock(), e.createElementBlock(
                        "button",
                        {
                          key: 3,
                          type: "button",
                          class: "ss-link",
                          onClick: H[2] || (H[2] = (q) => E.value = "")
                        },
                        e.toDisplayString(b.$t("取消")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock(
                    "span",
                    ps,
                    e.toDisplayString(b.$t("未识别")),
                    1
                    /* TEXT */
                  ))
                ])
              ], 10, Yo))),
              128
              /* KEYED_FRAGMENT */
            )),
            _.value ? (e.openBlock(), e.createElementBlock("p", vs, [
              H[5] || (H[5] = e.createElementVNode(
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
              ks,
              e.toDisplayString($.value ? b.$t("改给别人后，新的发言人要重新确认，其他人的确认保留；外部人员和杂音不用确认，也不会拿来学声纹。") : b.$t("只和本场参会人比对声纹；没来得及加进参会人的人也能直接选。客户、嘉宾等外部人员填个称呼即可；杂音、空调声标「无效」。全部指认完自动进入发言确认，系统通知每位员工发言人核对本人发言。")),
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
}), ys = /* @__PURE__ */ me(gs, [["__scopeId", "data-v-6ededa69"]]), fs = {
  class: "mm-side",
  "data-test": "mm-decisions"
}, Ns = ["disabled"], Vs = ["disabled"], Es = {
  key: 0,
  class: "ss-note warn mm-stale",
  "data-test": "mm-minutes-stale"
}, $s = ["disabled"], bs = {
  key: 0,
  class: "ss-muted"
}, hs = {
  key: 1,
  class: "mm-decisions"
}, _s = { class: "mm-summary" }, Bs = {
  key: 3,
  class: "ss-muted"
}, Ss = {
  key: 4,
  class: "ss-muted"
}, Ds = {
  key: 5,
  class: "ss-muted"
}, ws = {
  key: 2,
  class: "mm-mde",
  "data-test": "mm-minutes-editor"
}, Cs = { class: "mm-mde__no" }, Ts = ["onUpdate:modelValue", "aria-label", "data-test"], Is = ["aria-label", "onClick"], Ms = ["onUpdate:modelValue", "aria-label", "data-test"], As = { class: "ss-actions" }, zs = ["disabled"], js = ["disabled"], Ls = {
  key: 3,
  class: "ss-note"
}, Fs = {
  key: 4,
  class: "ss-note danger"
}, Ps = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesDraftSide",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(n, { emit: u }) {
    const l = n, m = u, N = e.computed(() => l.detail.meeting), s = e.computed(() => !["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"].includes(N.value.status)), a = e.computed(() => l.detail.my.isHost && l.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(N.value.status)), o = e.computed(() => l.detail.my.isHost && !s.value && l.detail.projectStatus === "active"), c = e.ref(!1), f = e.ref(""), y = e.ref(""), v = e.ref("");
    let i = 0;
    const E = e.reactive({ decisions: [], summary: ["", "", ""] });
    function _() {
      E.decisions = N.value.decisions.map((I) => ({ key: ++i, id: I.id, text: I.text })), E.summary = [0, 1, 2].map((I) => N.value.summaryLines[I] || ""), y.value = "", v.value = "", c.value = !0;
    }
    function k() {
      E.decisions.push({ key: ++i, text: "" });
    }
    async function r() {
      f.value = "save", y.value = "";
      try {
        await X("meeting.minutes.save", {
          id: N.value.id,
          decisions: E.decisions.map((I) => ({ ...I.id ? { id: I.id } : {}, text: I.text })),
          summaryLines: E.summary.map((I) => I.trim()).filter(Boolean)
        }), c.value = !1, m("changed");
      } catch (I) {
        y.value = le.errorMessage(I);
      } finally {
        f.value = "";
      }
    }
    async function $() {
      if (window.confirm(t.t("按现在的发言人和文字重新整理议题、决议和摘要？会覆盖现在的内容（包括你手改过的）。"))) {
        f.value = "ai", y.value = "", v.value = "";
        try {
          const I = await X("meeting.minutes.reorganize", { id: N.value.id });
          v.value = I?.note || t.t("已重新整理"), m("changed");
        } catch (I) {
          y.value = le.errorMessage(I);
        } finally {
          f.value = "";
        }
      }
    }
    return (I, O) => (e.openBlock(), e.createElementBlock("section", fs, [
      e.createElementVNode("h5", null, [
        e.createTextVNode(
          e.toDisplayString(I.$t("AI 识别的决议事项")) + " ",
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(N.value.decisions.length),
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
        (a.value || o.value) && !c.value ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 0 },
          [
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link",
              disabled: !!f.value,
              "data-test": "mm-minutes-edit",
              onClick: _
            }, [
              O[1] || (O[1] = e.createElementVNode(
                "i",
                { class: "ri-pencil-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(I.$t("编辑")),
                1
                /* TEXT */
              )
            ], 8, Ns),
            a.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-link",
              disabled: !!f.value || !N.value.segments.length,
              "data-test": "mm-minutes-reorganize",
              onClick: $
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(f.value === "ai" ? "ri-loader-4-line spin" : "ri-sparkling-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(I.$t("AI 重新整理")),
                1
                /* TEXT */
              )
            ], 8, Vs)) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0)
      ]),
      a.value && N.value.minutesStale && !c.value ? (e.openBlock(), e.createElementBlock("p", Es, [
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
          e.toDisplayString(I.$t("发言人改过了，议题、决议和摘要里可能还写着原来的人，定稿前请 AI 重新整理或手动核对")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm primary",
          disabled: !!f.value || !N.value.segments.length,
          "data-test": "mm-minutes-stale-reorganize",
          onClick: $
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(f.value === "ai" ? "ri-loader-4-line spin" : "ri-sparkling-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(I.$t("AI 重新整理")),
            1
            /* TEXT */
          )
        ], 8, $s)
      ])) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("div", ws, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(E.decisions, (T, L) => (e.openBlock(), e.createElementBlock("div", {
            key: T.key,
            class: "mm-mde__row"
          }, [
            e.createElementVNode(
              "span",
              Cs,
              e.toDisplayString(L + 1),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("textarea", {
              "onUpdate:modelValue": (A) => T.text = A,
              rows: "2",
              "aria-label": I.$t("决议 {n}", { n: L + 1 }),
              "data-test": `mm-decision-input-${L}`
            }, null, 8, Ts), [
              [e.vModelText, T.text]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-mde__del",
              "aria-label": I.$t("删除这条决议"),
              onClick: (A) => E.decisions.splice(L, 1)
            }, [...O[4] || (O[4] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, Is)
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
          O[5] || (O[5] = e.createElementVNode(
            "i",
            { class: "ri-add-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(I.$t("加一条决议")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode(
          "h6",
          null,
          e.toDisplayString(I.$t("纪要摘要（最多 3 行）")),
          1
          /* TEXT */
        ),
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(E.summary, (T, L) => e.withDirectives((e.openBlock(), e.createElementBlock("input", {
            key: L,
            "onUpdate:modelValue": (A) => E.summary[L] = A,
            type: "text",
            maxlength: "200",
            "aria-label": I.$t("摘要第 {n} 行", { n: L + 1 }),
            "data-test": `mm-summary-input-${L}`
          }, null, 8, Ms)), [
            [e.vModelText, E.summary[L]]
          ])),
          128
          /* KEYED_FRAGMENT */
        )),
        e.createElementVNode("div", As, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn sm primary",
            disabled: !!f.value,
            "data-test": "mm-minutes-save",
            onClick: r
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(f.value === "save" ? "ri-loader-4-line spin" : "ri-check-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(I.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, zs),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            disabled: !!f.value,
            onClick: O[0] || (O[0] = (T) => c.value = !1)
          }, e.toDisplayString(I.$t("取消")), 9, js)
        ])
      ])) : (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          N.value.decisions.length ? (e.openBlock(), e.createElementBlock("ol", hs, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(N.value.decisions, (T, L) => (e.openBlock(), e.createElementBlock("li", {
                key: T.id
              }, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(L + 1),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(T.text),
                  1
                  /* TEXT */
                )
              ]))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])) : (e.openBlock(), e.createElementBlock(
            "p",
            bs,
            e.toDisplayString(s.value ? I.$t("处理完成后在这里列出会上形成的决议") : I.$t("没有识别到决议事项")),
            1
            /* TEXT */
          )),
          N.value.summaryLines.length && (!s.value || a.value) ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 2 },
            [
              e.createElementVNode(
                "h6",
                null,
                e.toDisplayString(s.value ? I.$t("纪要摘要（草稿）") : I.$t("纪要摘要")),
                1
                /* TEXT */
              ),
              e.createElementVNode("ul", _s, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(N.value.summaryLines, (T, L) => (e.openBlock(), e.createElementBlock(
                    "li",
                    { key: L },
                    e.toDisplayString(T),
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
            Bs,
            e.toDisplayString(I.$t("AI 初稿，定稿前请核对：决议会拆成任务，摘要会进纪要通知。发言人改过后可「AI 重新整理」。")),
            1
            /* TEXT */
          )) : s.value ? (e.openBlock(), e.createElementBlock(
            "small",
            Ss,
            e.toDisplayString(I.$t("终审通过后可选择「生成任务」或「无需生成任务」")),
            1
            /* TEXT */
          )) : o.value ? (e.openBlock(), e.createElementBlock(
            "small",
            Ds,
            e.toDisplayString(I.$t("纪要已定稿：发现错字可以编辑修正，已拆出的任务不跟着变。")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )),
      v.value ? (e.openBlock(), e.createElementBlock("p", Ls, [
        O[6] || (O[6] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(v.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      y.value ? (e.openBlock(), e.createElementBlock("p", Fs, [
        O[7] || (O[7] = e.createElementVNode(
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
}), Us = /* @__PURE__ */ me(Ps, [["__scopeId", "data-v-f9408fc6"]]), Os = ["data-test"], Rs = ["placeholder", "aria-label", "data-test"], qs = ["disabled", "data-test"], Ks = {
  key: 1,
  class: "ss-note danger"
}, Hs = /* @__PURE__ */ e.defineComponent({
  __name: "SegmentSpeakerPicker",
  props: {
    detail: {},
    segmentId: {}
  },
  emits: ["done"],
  setup(n, { emit: u }) {
    const l = n, m = u, N = e.computed(() => l.detail.meeting), s = e.computed(() => N.value.segments.find((r) => r.id === l.segmentId)?.speakerLabel || ""), a = e.ref(`label:${s.value}`), o = e.ref(""), c = e.ref(!1), f = e.ref(""), y = e.ref({ depts: [], people: [] }), v = e.computed(() => {
      const r = N.value.speakers.map(($) => ({
        value: `label:${$.label}`,
        label: $.kind === "external" ? t.t("{name}（外部人员）", { name: $.externalName || $.label }) : $.kind === "ignored" ? t.t("无效 / 杂音") : $.personId ? `${tt(l.detail, $.label)}（${$.label}）` : $.label,
        sub: $.personId && l.detail.names[$.personId]?.deptName || ""
      }));
      return r.push({ value: "external:", label: t.t("新的外部人员（客户 / 嘉宾）…"), sub: t.t("填称呼") }), N.value.speakers.some(($) => $.kind === "ignored") || r.push({ value: "ignored:", label: t.t("无效 / 杂音"), sub: t.t("不进纪要正文、不用确认") }), r;
    }), i = e.computed(() => N.value.speakers.filter((r) => !r.kind).map((r) => r.personId).filter(Boolean)), E = e.computed({
      get: () => a.value.startsWith("person:") ? a.value.slice(7) : a.value,
      set: (r) => {
        a.value = r ? /^(label|external|ignored):/.test(r) ? r : `person:${r}` : "";
      }
    }), _ = e.computed(() => !a.value || a.value === `label:${s.value}` ? !1 : a.value === "external:" ? !!o.value.trim() : !0);
    async function k() {
      if (!_.value || c.value) return;
      const r = a.value.indexOf(":"), [$, I] = [a.value.slice(0, r), a.value.slice(r + 1)], O = $ === "label" ? { label: I } : $ === "external" ? { external: o.value.trim() } : $ === "ignored" ? { ignored: !0 } : { personId: I };
      c.value = !0, f.value = "";
      try {
        await X("meeting.segment.speaker", { id: N.value.id, segmentId: l.segmentId, ...O }), m("done", !0);
      } catch (T) {
        f.value = le.errorMessage(T);
      } finally {
        c.value = !1;
      }
    }
    return e.onMounted(async () => {
      try {
        y.value = await qe();
      } catch (r) {
        f.value = le.errorMessage(r);
      }
    }), (r, $) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-ssp",
      "data-test": `mm-seg-speaker-${n.segmentId}`
    }, [
      e.createVNode(nt, {
        modelValue: E.value,
        "onUpdate:modelValue": $[0] || ($[0] = (I) => E.value = I),
        class: "mm-ssp__select",
        people: y.value,
        extras: v.value,
        "extras-label": r.$t("本场发言人 / 非员工"),
        exclude: i.value,
        "aria-label": r.$t("这段的发言人"),
        "data-test": `mm-seg-speaker-pick-${n.segmentId}`
      }, null, 8, ["modelValue", "people", "extras", "extras-label", "exclude", "aria-label", "data-test"]),
      a.value === "external:" ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
        key: 0,
        "onUpdate:modelValue": $[1] || ($[1] = (I) => o.value = I),
        type: "text",
        class: "mm-ssp__ext",
        maxlength: "40",
        placeholder: r.$t("称呼，例如「客户 王总」"),
        "aria-label": r.$t("外部人员的称呼"),
        "data-test": `mm-seg-speaker-ext-${n.segmentId}`,
        onKeydown: e.withKeys(k, ["enter"])
      }, null, 40, Rs)), [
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
          e.toDisplayString(r.$t("改给这个人")),
          1
          /* TEXT */
        )
      ], 8, qs),
      e.createElementVNode(
        "button",
        {
          type: "button",
          class: "ss-link",
          onClick: $[2] || ($[2] = (I) => m("done", !1))
        },
        e.toDisplayString(r.$t("取消")),
        1
        /* TEXT */
      ),
      f.value ? (e.openBlock(), e.createElementBlock("p", Ks, [
        $[3] || ($[3] = e.createElementVNode(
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
      ])) : e.createCommentVNode("v-if", !0)
    ], 8, Os));
  }
}), Ut = /* @__PURE__ */ me(Hs, [["__scopeId", "data-v-1a940a35"]]), Ws = {
  class: "mm-min",
  "data-test": "mm-minutes"
}, Gs = { class: "mm-min__bar" }, Ys = {
  class: "mm-seg-switch",
  role: "tablist"
}, Js = ["aria-selected"], Qs = ["aria-selected"], Zs = {
  key: 0,
  class: "mm-seg-switch",
  role: "tablist"
}, Xs = ["aria-selected"], xs = ["aria-selected"], er = { class: "ss-muted" }, tr = ["disabled"], lr = {
  key: 0,
  class: "mm-min__empty"
}, nr = ["data-test"], ar = ["aria-expanded", "onClick"], or = {
  key: 0,
  class: "mm-topic__body"
}, sr = ["data-test"], rr = ["aria-expanded", "data-test", "onClick"], ir = ["data-test"], cr = ["data-test"], dr = { class: "mm-ctx__body" }, mr = { class: "mm-seg__who" }, ur = { class: "mm-seg__name" }, pr = ["title", "data-test", "onClick"], vr = { key: 1 }, kr = { class: "mm-ctx__text" }, gr = { class: "mm-seg__body" }, yr = { class: "mm-seg__who" }, fr = { class: "mm-seg__name" }, Nr = {
  key: 0,
  class: "mm-mini"
}, Vr = ["title", "data-test", "onClick"], Er = { key: 2 }, $r = {
  key: 3,
  class: "mm-mini brand"
}, br = ["title"], hr = ["title"], _r = ["title", "data-test"], Br = ["data-test"], Sr = { class: "ss-actions" }, Dr = ["disabled", "data-test", "onClick"], wr = {
  key: 2,
  class: "mm-seg__text"
}, Cr = {
  key: 3,
  class: "mm-seg__return"
}, Tr = ["placeholder", "data-test"], Ir = ["disabled", "data-test", "onClick"], Mr = {
  key: 0,
  class: "mm-seg__ops"
}, Ar = ["data-test", "onClick"], zr = ["data-test", "onClick"], jr = ["data-test", "onClick"], Lr = ["data-test", "onClick"], Fr = ["data-test", "onClick"], Pr = { class: "mm-timeline" }, Ur = ["data-test"], Or = ["aria-expanded", "data-test", "onClick"], Rr = ["data-test"], qr = ["data-test"], Kr = { class: "mm-ctx__body" }, Hr = { class: "mm-seg__who" }, Wr = { class: "mm-seg__name" }, Gr = ["title", "data-test", "onClick"], Yr = { key: 1 }, Jr = { class: "mm-ctx__text" }, Qr = { class: "mm-seg__body" }, Zr = { class: "mm-seg__who" }, Xr = { class: "mm-seg__name" }, xr = {
  key: 0,
  class: "mm-mini"
}, ei = ["title", "data-test", "onClick"], ti = { key: 2 }, li = {
  key: 3,
  class: "mm-mini brand"
}, ni = ["title"], ai = ["title"], oi = ["title", "data-test"], si = ["data-test"], ri = { class: "ss-actions" }, ii = ["disabled", "data-test", "onClick"], ci = {
  key: 2,
  class: "mm-seg__text"
}, di = {
  key: 3,
  class: "mm-seg__return"
}, mi = ["placeholder", "data-test"], ui = ["disabled", "data-test", "onClick"], pi = {
  key: 0,
  class: "mm-seg__ops"
}, vi = ["data-test", "onClick"], ki = ["data-test", "onClick"], gi = ["data-test", "onClick"], yi = ["data-test", "onClick"], fi = ["data-test", "onClick"], Ni = {
  key: 3,
  class: "ss-note danger"
}, Vi = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesPanel",
  props: {
    detail: {},
    anchor: {},
    anchorSeq: {}
  },
  emits: ["changed"],
  setup(n, { emit: u }) {
    const l = n, m = u, N = Ve.useNotificationStore(), s = Ae.useDialog(), a = e.ref("topic"), o = e.ref("all"), c = e.ref(/* @__PURE__ */ new Set()), f = e.ref(/* @__PURE__ */ new Set()), y = e.ref(""), v = e.ref(""), i = e.ref(""), E = e.ref(""), _ = e.ref(""), k = e.ref(!1), r = e.ref(!1), $ = e.ref(""), I = e.computed(() => l.detail.meeting), O = e.computed(() => de.value?.me?.person?.id), T = e.computed(() => new Map(I.value.segments.map((j) => [j.id, j]))), L = e.computed(() => Il(l.detail)), A = e.computed(() => [...I.value.segments].sort((j, ee) => j.start - ee.start)), W = e.computed(() => I.value.confirmations.find((j) => j.personId === O.value)), C = e.computed(() => I.value.segments.filter((j) => lt(l.detail, j.speakerLabel, O.value)).length), F = e.computed(() => Tl(l.detail, O.value, 2)), V = e.computed(() => {
      const j = L.value.map((ee, Q) => ({ ...ee, origIndex: Q }));
      return o.value !== "mine" ? j : j.map((ee) => {
        const Q = ee.segmentIds.filter((J) => te(J));
        return { ...ee, segmentIds: Q, speakers: Q.length ? [S(Q[0])] : [] };
      }).filter((ee) => ee.segmentIds.length > 0);
    }), h = e.computed(() => o.value === "mine" ? A.value.filter((j) => te(j.id)) : A.value), w = e.computed(() => I.value.status === "pending_review" && l.detail.my.isHost && l.detail.projectStatus === "active"), Z = e.computed(() => l.detail.my.isHost && l.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(I.value.status)), K = ["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"], B = e.computed(() => K.includes(I.value.status)), g = e.computed(() => B.value && l.detail.my.isHost && l.detail.projectStatus === "active"), p = e.computed(() => I.value.files.some((j) => (j.kind === "audio" || j.kind === "video") && !!j.path)), b = e.computed(() => {
      if (o.value === "mine")
        return I.value.status === "pending_confirm" ? t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情，点「修改」编辑", { n: C.value }) : t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情", { n: C.value });
      const j = (I.value.topics || []).length, ee = j ? t.t("AI 整理 · {n} 个议题", { n: j }) : t.t("AI 整理");
      return w.value ? `${ee} · ${t.t("悬停段落可修改、退回或改发言人")}` : I.value.status === "pending_confirm" && l.detail.my.isHost ? `${ee} · ${t.t("悬停段落可补全文字或改发言人")}` : I.value.status === "pending_confirm" && W.value ? `${ee} · ${t.t("悬停本人发言可补全、修改，或标「这段不是我」")}` : Z.value ? `${ee} · ${t.t("发言人认错了：悬停段落可改发言人")}` : g.value ? `${ee} · ${t.t("纪要已定稿；发现错字可悬停段落修改")}` : B.value ? `${ee} · ${t.t("纪要已定稿")}` : ee;
    });
    function H(j) {
      return T.value.get(j)?.speakerLabel || "";
    }
    function S(j) {
      return tt(l.detail, H(j));
    }
    function q(j) {
      return wl(l.detail, H(j));
    }
    const ne = e.computed(() => l.detail.projectStatus === "active");
    function re(j) {
      return ne.value && I.value.status === "pending_confirm" && !!W.value && te(j);
    }
    function ie(j) {
      const ee = T.value.get(j)?.disputed;
      return !!ee && ee.by === O.value;
    }
    function _e(j) {
      return Z.value && !!T.value.get(j)?.disputed;
    }
    function Ee(j) {
      return d(j) || D(j) || Z.value || re(j) || _e(j);
    }
    function te(j) {
      return lt(l.detail, H(j), O.value);
    }
    function oe(j) {
      return F.value.get(j) || [];
    }
    function U(j) {
      return f.value.has(j);
    }
    function x(j) {
      const ee = new Set(f.value);
      ee.has(j) ? ee.delete(j) : ee.add(j), f.value = ee;
    }
    function d(j) {
      return w.value || g.value ? !0 : I.value.status !== "pending_confirm" || l.detail.projectStatus !== "active" ? !1 : l.detail.my.isHost || te(j);
    }
    function D(j) {
      if (!w.value) return !1;
      const ee = Qe(I.value, H(j));
      return !!ee && I.value.confirmations.some((Q) => Q.personId === ee);
    }
    function M(j) {
      return {
        class: ["mm-seg", {
          own: te(j),
          hoverable: Ee(j),
          hl: l.anchor === j,
          editing: y.value === j || i.value === j || _.value === j,
          ignored: Dl(I.value, H(j)),
          disputed: !!T.value.get(j)?.disputed
        }],
        "data-seg": j,
        "data-test": `mm-seg-${j}`
      };
    }
    function ae(j) {
      return c.value.has(j);
    }
    function ye(j) {
      const ee = new Set(c.value);
      ee.has(j) ? ee.delete(j) : ee.add(j), c.value = ee;
    }
    const ue = e.ref(""), fe = e.ref(""), ke = /* @__PURE__ */ new Map();
    let ce = null, he = 0, Se = !1;
    function Pe() {
      he++, ce?.pause(), ue.value = "", fe.value = "";
    }
    function Oe(j) {
      return fe.value === j ? "ri-loader-4-line spin" : ue.value === j ? "ri-pause-fill" : "ri-play-fill";
    }
    async function P(j) {
      if (ue.value === j && ce) {
        Pe();
        return;
      }
      Pe();
      const ee = he;
      fe.value = j, $.value = "";
      try {
        const Q = T.value.get(j), J = `${I.value.id}:${j}:${Q ? `${Q.start}:${Q.end}` : ""}`;
        let pe = ke.get(J);
        if (!pe) {
          const Tt = await X("meeting.segment.audio", { id: I.value.id, segmentId: j });
          if (Se || ee !== he) return;
          if (pe = Tt?.dataUrl || "", !pe) throw new Error(t.t("这段没有可播放的原声"));
          ke.size >= 30 && ke.delete(ke.keys().next().value), ke.set(J, pe);
        }
        if (Se || ee !== he) return;
        if (ce || (ce = new Audio(), ce.onended = () => {
          ue.value = "";
        }), ce.src = pe, await ce.play(), Se || ee !== he) {
          ce.pause();
          return;
        }
        ue.value = j;
      } catch (Q) {
        !Se && ee === he && ($.value = le.errorMessage(Q));
      } finally {
        !Se && ee === he && (fe.value = "");
      }
    }
    e.onBeforeUnmount(() => {
      Se = !0, Pe(), ce = null;
    }), e.watch(
      [() => I.value.id, () => I.value.status, () => O.value || "", () => l.detail.my.isHost, () => W.value?.status || "", () => C.value > 0],
      ([j, ee, Q], J) => {
        o.value = Cl(l.detail, O.value) ? "mine" : "all", !J || J[0] !== j || J[2] !== Q ? (f.value = /* @__PURE__ */ new Set(), y.value = "", i.value = "", _.value = "", J && J[0] !== j && Pe()) : J[1] !== ee && (y.value = "", i.value = "", _.value = "");
      },
      { immediate: !0 }
    ), e.watch([() => V.value.map((j) => j.id).join("|"), o], () => {
      if (o.value === "mine") {
        c.value = new Set(V.value.map((Q) => Q.id));
        return;
      }
      const j = V.value[0]?.id, ee = new Set([...c.value].filter((Q) => V.value.some((J) => J.id === Q)));
      !ee.size && j && ee.add(j), c.value = ee;
    }, { immediate: !0 }), e.watch([() => l.anchor, () => l.anchorSeq], async () => {
      const j = l.anchor;
      if (!j || !T.value.has(j)) return;
      o.value === "mine" && !te(j) && (o.value = "all");
      const ee = V.value.find((pe) => pe.segmentIds.includes(j));
      ee && !c.value.has(ee.id) && (c.value = /* @__PURE__ */ new Set([...c.value, ee.id])), await e.nextTick();
      const Q = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(j) : j.replace(/["\\]/g, "\\$&");
      document.querySelector(`[data-seg="${Q}"]`)?.scrollIntoView?.({ block: "center", behavior: "smooth" });
    }, { immediate: !0 });
    async function R() {
      if (!r.value) {
        r.value = !0, $.value = "";
        try {
          const j = await X("meeting.exportAudio", { id: I.value.id });
          j && N.success(t.t("已导出：{name}", { name: j.name }));
        } catch (j) {
          $.value = le.errorMessage(j), N.error(le.errorMessage(j));
        } finally {
          r.value = !1;
        }
      }
    }
    function Y(j) {
      y.value = "", i.value = "", _.value = j;
    }
    function ve(j) {
      _.value = "", j && m("changed");
    }
    function $e(j) {
      _.value = "", i.value = "", y.value = j, v.value = T.value.get(j)?.text || "";
    }
    function We(j) {
      y.value = "", _.value = "", i.value = j, E.value = "";
    }
    async function z(j) {
      const ee = v.value.trim();
      if (!(!ee || k.value)) {
        k.value = !0, $.value = "";
        try {
          await X("meeting.segment.edit", { id: I.value.id, segmentId: j, text: ee }), y.value = "", m("changed");
        } catch (Q) {
          $.value = le.errorMessage(Q);
        } finally {
          k.value = !1;
        }
      }
    }
    async function G(j) {
      if (k.value) return;
      const ee = ie(j);
      let Q = "";
      if (!ee) {
        const J = await s.prompt({
          title: t.t("这段不是我说的"),
          message: t.t("这段不是你说的？会退回给主持人改发言人，处理前不算进你的确认。可以写一句说明（可不填）："),
          confirmLabel: t.t("退回主持人")
        });
        if (J === null) return;
        Q = J.trim();
      }
      k.value = !0, $.value = "";
      try {
        await X("meeting.segment.dispute", { id: I.value.id, segmentId: j, ...ee ? { withdraw: !0 } : { note: Q } }), N.success(ee ? t.t("已撤回") : t.t("已退回主持人处理")), m("changed");
      } catch (J) {
        $.value = le.errorMessage(J);
      } finally {
        k.value = !1;
      }
    }
    async function se(j) {
      if (k.value) return;
      const ee = Qe(I.value, H(j)), Q = ee && l.detail.names[ee]?.name || "";
      if (window.confirm(t.t("核实过了，这段就是 {name} 说的？{name} 需要重新确认本人发言。", { name: Q }))) {
        k.value = !0, $.value = "";
        try {
          await X("meeting.segment.dispute.keep", { id: I.value.id, segmentId: j }), m("changed");
        } catch (J) {
          $.value = le.errorMessage(J);
        } finally {
          k.value = !1;
        }
      }
    }
    async function Ne(j) {
      const ee = Qe(I.value, H(j));
      if (!ee || k.value) return;
      const Q = l.detail.names[ee]?.name || "";
      if (window.confirm(t.t("把这段退回给 {name} 重新确认？只有 {name} 需要重新确认。", { name: Q }))) {
        k.value = !0, $.value = "";
        try {
          await X("meeting.review.return", { id: I.value.id, personId: ee, note: E.value.trim() }), i.value = "", m("changed");
        } catch (J) {
          $.value = le.errorMessage(J);
        } finally {
          k.value = !1;
        }
      }
    }
    return (j, ee) => (e.openBlock(), e.createElementBlock("section", Ws, [
      e.createElementVNode("div", Gs, [
        e.createElementVNode("div", Ys, [
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: a.value === "topic" }),
            "aria-selected": a.value === "topic",
            "data-test": "mm-minutes-topic",
            onClick: ee[0] || (ee[0] = (Q) => a.value = "topic")
          }, e.toDisplayString(j.$t("按议题")), 11, Js),
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: a.value === "timeline" }),
            "aria-selected": a.value === "timeline",
            "data-test": "mm-minutes-timeline",
            onClick: ee[1] || (ee[1] = (Q) => a.value = "timeline")
          }, e.toDisplayString(j.$t("按时间线")), 11, Qs)
        ]),
        C.value > 0 ? (e.openBlock(), e.createElementBlock("div", Zs, [
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: o.value === "mine" }),
            "aria-selected": o.value === "mine",
            "data-test": "mm-minutes-mine",
            onClick: ee[2] || (ee[2] = (Q) => o.value = "mine")
          }, e.toDisplayString(j.$t("我的发言 {n}", { n: C.value })), 11, Xs),
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: o.value === "all" }),
            "aria-selected": o.value === "all",
            "data-test": "mm-minutes-all",
            onClick: ee[3] || (ee[3] = (Q) => o.value = "all")
          }, e.toDisplayString(j.$t("全部发言")), 11, xs)
        ])) : e.createCommentVNode("v-if", !0),
        e.createElementVNode(
          "span",
          er,
          e.toDisplayString(b.value),
          1
          /* TEXT */
        ),
        ee[12] || (ee[12] = e.createElementVNode(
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
          disabled: r.value,
          "data-test": "mm-minutes-export-audio",
          onClick: R
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(r.value ? "ri-loader-4-line spin" : "ri-download-2-line")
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
        ], 8, tr)) : e.createCommentVNode("v-if", !0)
      ]),
      I.value.segments.length ? a.value === "topic" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createCommentVNode(" 按议题 "),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(V.value, (Q) => (e.openBlock(), e.createElementBlock("div", {
              key: Q.id,
              class: e.normalizeClass(["mm-topic", { open: ae(Q.id) }]),
              "data-test": `mm-topic-${Q.id}`
            }, [
              e.createElementVNode("button", {
                type: "button",
                class: "mm-topic__head",
                "aria-expanded": ae(Q.id),
                onClick: (J) => ye(Q.id)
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
                  "strong",
                  null,
                  e.toDisplayString(Q.id === "__rest" ? Q.title : j.$t("议题{n} · {title}", { n: e.unref(_l)(Q.origIndex), title: Q.title })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("small", null, [
                  e.createTextVNode(
                    e.toDisplayString(j.$t("{n} 段", { n: Q.segmentIds.length })),
                    1
                    /* TEXT */
                  ),
                  !ae(Q.id) && Q.speakers.length ? (e.openBlock(), e.createElementBlock(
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
              ], 8, ar),
              ae(Q.id) ? (e.openBlock(), e.createElementBlock("div", or, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(Q.segmentIds, (J) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: J },
                    [
                      o.value === "mine" && oe(J).length ? (e.openBlock(), e.createElementBlock("div", {
                        key: 0,
                        class: "mm-ctx",
                        "data-test": `mm-ctx-${J}`
                      }, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "mm-ctx__btn",
                          "aria-expanded": U(J),
                          "data-test": `mm-ctx-toggle-${J}`,
                          onClick: (pe) => x(J)
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(U(J) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(U(J) ? j.$t("收起前情（{n} 条上文）", { n: oe(J).length }) : j.$t("展开前情（{n} 条上文）", { n: oe(J).length })),
                            1
                            /* TEXT */
                          )
                        ], 8, rr),
                        U(J) ? (e.openBlock(), e.createElementBlock("div", {
                          key: 0,
                          class: "mm-ctx__list",
                          "data-test": `mm-ctx-list-${J}`
                        }, [
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(oe(J), (pe) => (e.openBlock(), e.createElementBlock("div", {
                              key: pe.id,
                              class: "mm-ctx__item",
                              "data-test": `mm-ctx-seg-${pe.id}`
                            }, [
                              e.createElementVNode(
                                "span",
                                {
                                  class: "mm-av xs",
                                  style: e.normalizeStyle({ background: e.unref(ge)(S(pe.id)).color })
                                },
                                e.toDisplayString(e.unref(ge)(S(pe.id)).text),
                                5
                                /* TEXT, STYLE */
                              ),
                              e.createElementVNode("div", dr, [
                                e.createElementVNode("div", mr, [
                                  e.createElementVNode(
                                    "span",
                                    ur,
                                    e.toDisplayString(S(pe.id)),
                                    1
                                    /* TEXT */
                                  ),
                                  p.value ? (e.openBlock(), e.createElementBlock("button", {
                                    key: 0,
                                    type: "button",
                                    class: e.normalizeClass(["mm-play", { on: ue.value === pe.id }]),
                                    title: ue.value === pe.id ? j.$t("暂停") : j.$t("播放这段原声"),
                                    "data-test": `mm-ctx-play-${pe.id}`,
                                    onClick: (Tt) => P(pe.id)
                                  }, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass(Oe(pe.id))
                                      },
                                      null,
                                      2
                                      /* CLASS */
                                    ),
                                    e.createElementVNode(
                                      "time",
                                      null,
                                      e.toDisplayString(e.unref(De)(pe.start)),
                                      1
                                      /* TEXT */
                                    )
                                  ], 10, pr)) : (e.openBlock(), e.createElementBlock(
                                    "time",
                                    vr,
                                    e.toDisplayString(e.unref(De)(pe.start)),
                                    1
                                    /* TEXT */
                                  ))
                                ]),
                                e.createElementVNode(
                                  "p",
                                  kr,
                                  e.toDisplayString(pe.text),
                                  1
                                  /* TEXT */
                                )
                              ])
                            ], 8, cr))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ], 8, ir)) : e.createCommentVNode("v-if", !0)
                      ], 8, sr)) : e.createCommentVNode("v-if", !0),
                      T.value.get(J) ? (e.openBlock(), e.createElementBlock(
                        "div",
                        e.mergeProps({
                          key: 1,
                          ref_for: !0
                        }, M(J)),
                        [
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(ge)(S(J)).color })
                            },
                            e.toDisplayString(e.unref(ge)(S(J)).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode("div", gr, [
                            e.createElementVNode("div", yr, [
                              e.createElementVNode(
                                "span",
                                fr,
                                e.toDisplayString(S(J)),
                                1
                                /* TEXT */
                              ),
                              q(J) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Nr,
                                e.toDisplayString(q(J)),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              p.value ? (e.openBlock(), e.createElementBlock("button", {
                                key: 1,
                                type: "button",
                                class: e.normalizeClass(["mm-play", { on: ue.value === J }]),
                                title: ue.value === J ? j.$t("暂停") : j.$t("播放这段原声"),
                                "data-test": `mm-seg-play-${J}`,
                                onClick: (pe) => P(J)
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(Oe(J))
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createElementVNode(
                                  "time",
                                  null,
                                  e.toDisplayString(e.unref(De)(T.value.get(J).start)),
                                  1
                                  /* TEXT */
                                )
                              ], 10, Vr)) : (e.openBlock(), e.createElementBlock(
                                "time",
                                Er,
                                e.toDisplayString(e.unref(De)(T.value.get(J).start)),
                                1
                                /* TEXT */
                              )),
                              te(J) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                $r,
                                e.toDisplayString(j.$t("本人")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              T.value.get(J).originalText !== void 0 && T.value.get(J).originalText !== T.value.get(J).text ? (e.openBlock(), e.createElementBlock("span", {
                                key: 4,
                                class: "mm-mini",
                                title: j.$t("原文：{t}", { t: T.value.get(J).originalText || "" })
                              }, e.toDisplayString(j.$t("已修改")), 9, br)) : e.createCommentVNode("v-if", !0),
                              T.value.get(J).originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                                key: 5,
                                class: "mm-mini",
                                title: j.$t("识别时是 {l}", { l: T.value.get(J).originalSpeakerLabel })
                              }, e.toDisplayString(j.$t("已改发言人")), 9, hr)) : e.createCommentVNode("v-if", !0),
                              T.value.get(J).disputed ? (e.openBlock(), e.createElementBlock("span", {
                                key: 6,
                                class: "mm-mini warn",
                                title: T.value.get(J).disputed.note || "",
                                "data-test": `mm-seg-disputed-${J}`
                              }, e.toDisplayString(j.$t("发言人说不是本人")), 9, _r)) : e.createCommentVNode("v-if", !0)
                            ]),
                            _.value === J && Z.value ? (e.openBlock(), e.createBlock(Ut, {
                              key: 0,
                              detail: n.detail,
                              "segment-id": J,
                              onDone: ve
                            }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                            y.value === J && d(J) ? (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              { key: 1 },
                              [
                                e.withDirectives(e.createElementVNode("textarea", {
                                  "onUpdate:modelValue": ee[4] || (ee[4] = (pe) => v.value = pe),
                                  class: "mm-seg__edit",
                                  rows: "3",
                                  "data-test": `mm-seg-edit-${J}`
                                }, null, 8, Br), [
                                  [e.vModelText, v.value]
                                ]),
                                e.createElementVNode("div", Sr, [
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "ss-btn sm primary",
                                    disabled: k.value || !v.value.trim(),
                                    "data-test": `mm-seg-save-${J}`,
                                    onClick: (pe) => z(J)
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
                                      e.toDisplayString(j.$t("保存")),
                                      1
                                      /* TEXT */
                                    )
                                  ], 8, Dr),
                                  e.createElementVNode(
                                    "button",
                                    {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: ee[5] || (ee[5] = (pe) => y.value = "")
                                    },
                                    e.toDisplayString(j.$t("取消")),
                                    1
                                    /* TEXT */
                                  )
                                ])
                              ],
                              64
                              /* STABLE_FRAGMENT */
                            )) : (e.openBlock(), e.createElementBlock(
                              "p",
                              wr,
                              e.toDisplayString(T.value.get(J).text),
                              1
                              /* TEXT */
                            )),
                            i.value === J && D(J) ? (e.openBlock(), e.createElementBlock("div", Cr, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": ee[6] || (ee[6] = (pe) => E.value = pe),
                                type: "text",
                                placeholder: j.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                                "data-test": `mm-seg-return-note-${J}`
                              }, null, 8, Tr), [
                                [e.vModelText, E.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm danger",
                                disabled: k.value,
                                "data-test": `mm-seg-return-ok-${J}`,
                                onClick: (pe) => Ne(J)
                              }, e.toDisplayString(j.$t("确认退回")), 9, Ir),
                              e.createElementVNode(
                                "button",
                                {
                                  type: "button",
                                  class: "ss-link",
                                  onClick: ee[7] || (ee[7] = (pe) => i.value = "")
                                },
                                e.toDisplayString(j.$t("取消")),
                                1
                                /* TEXT */
                              )
                            ])) : e.createCommentVNode("v-if", !0)
                          ]),
                          y.value !== J && i.value !== J && _.value !== J && Ee(J) ? (e.openBlock(), e.createElementBlock("div", Mr, [
                            _e(J) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-keep-${J}`,
                              onClick: (pe) => se(J)
                            }, [
                              ee[13] || (ee[13] = e.createElementVNode(
                                "i",
                                { class: "ri-user-follow-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(j.$t("确认就是本人")),
                                1
                                /* TEXT */
                              )
                            ], 8, Ar)) : e.createCommentVNode("v-if", !0),
                            Z.value ? (e.openBlock(), e.createElementBlock("button", {
                              key: 1,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-move-${J}`,
                              onClick: (pe) => Y(J)
                            }, [
                              ee[14] || (ee[14] = e.createElementVNode(
                                "i",
                                { class: "ri-user-shared-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(j.$t("改发言人")),
                                1
                                /* TEXT */
                              )
                            ], 8, zr)) : e.createCommentVNode("v-if", !0),
                            d(J) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 2,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-modify-${J}`,
                              onClick: (pe) => $e(J)
                            }, [
                              ee[15] || (ee[15] = e.createElementVNode(
                                "i",
                                { class: "ri-pencil-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(j.$t("修改")),
                                1
                                /* TEXT */
                              )
                            ], 8, jr)) : e.createCommentVNode("v-if", !0),
                            re(J) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 3,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-dispute-${J}`,
                              onClick: (pe) => G(J)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(ie(J) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(ie(J) ? j.$t("撤回「不是我」") : j.$t("这段不是我")),
                                1
                                /* TEXT */
                              )
                            ], 8, Lr)) : e.createCommentVNode("v-if", !0),
                            D(J) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 4,
                              type: "button",
                              class: "mm-op danger",
                              "data-test": `mm-seg-return-${J}`,
                              onClick: (pe) => We(J)
                            }, e.toDisplayString(j.$t("退回给发言人")), 9, Fr)) : e.createCommentVNode("v-if", !0)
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
            ], 10, nr))),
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
          e.createElementVNode("div", Pr, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(h.value, (Q) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: Q.id
                },
                [
                  o.value === "mine" && oe(Q.id).length ? (e.openBlock(), e.createElementBlock("div", {
                    key: 0,
                    class: "mm-ctx",
                    "data-test": `mm-ctx-${Q.id}`
                  }, [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "mm-ctx__btn",
                      "aria-expanded": U(Q.id),
                      "data-test": `mm-ctx-toggle-${Q.id}`,
                      onClick: (J) => x(Q.id)
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(U(Q.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(U(Q.id) ? j.$t("收起前情（{n} 条上文）", { n: oe(Q.id).length }) : j.$t("展开前情（{n} 条上文）", { n: oe(Q.id).length })),
                        1
                        /* TEXT */
                      )
                    ], 8, Or),
                    U(Q.id) ? (e.openBlock(), e.createElementBlock("div", {
                      key: 0,
                      class: "mm-ctx__list",
                      "data-test": `mm-ctx-list-${Q.id}`
                    }, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(oe(Q.id), (J) => (e.openBlock(), e.createElementBlock("div", {
                          key: J.id,
                          class: "mm-ctx__item",
                          "data-test": `mm-ctx-seg-${J.id}`
                        }, [
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av xs",
                              style: e.normalizeStyle({ background: e.unref(ge)(S(J.id)).color })
                            },
                            e.toDisplayString(e.unref(ge)(S(J.id)).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode("div", Kr, [
                            e.createElementVNode("div", Hr, [
                              e.createElementVNode(
                                "span",
                                Wr,
                                e.toDisplayString(S(J.id)),
                                1
                                /* TEXT */
                              ),
                              p.value ? (e.openBlock(), e.createElementBlock("button", {
                                key: 0,
                                type: "button",
                                class: e.normalizeClass(["mm-play", { on: ue.value === J.id }]),
                                title: ue.value === J.id ? j.$t("暂停") : j.$t("播放这段原声"),
                                "data-test": `mm-ctx-play-${J.id}`,
                                onClick: (pe) => P(J.id)
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(Oe(J.id))
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createElementVNode(
                                  "time",
                                  null,
                                  e.toDisplayString(e.unref(De)(J.start)),
                                  1
                                  /* TEXT */
                                )
                              ], 10, Gr)) : (e.openBlock(), e.createElementBlock(
                                "time",
                                Yr,
                                e.toDisplayString(e.unref(De)(J.start)),
                                1
                                /* TEXT */
                              ))
                            ]),
                            e.createElementVNode(
                              "p",
                              Jr,
                              e.toDisplayString(J.text),
                              1
                              /* TEXT */
                            )
                          ])
                        ], 8, qr))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ], 8, Rr)) : e.createCommentVNode("v-if", !0)
                  ], 8, Ur)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode(
                    "div",
                    e.mergeProps({ ref_for: !0 }, M(Q.id)),
                    [
                      e.createElementVNode(
                        "span",
                        {
                          class: "mm-av",
                          style: e.normalizeStyle({ background: e.unref(ge)(S(Q.id)).color })
                        },
                        e.toDisplayString(e.unref(ge)(S(Q.id)).text),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode("div", Qr, [
                        e.createElementVNode("div", Zr, [
                          e.createElementVNode(
                            "span",
                            Xr,
                            e.toDisplayString(S(Q.id)),
                            1
                            /* TEXT */
                          ),
                          q(Q.id) ? (e.openBlock(), e.createElementBlock(
                            "span",
                            xr,
                            e.toDisplayString(q(Q.id)),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          p.value ? (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: e.normalizeClass(["mm-play", { on: ue.value === Q.id }]),
                            title: ue.value === Q.id ? j.$t("暂停") : j.$t("播放这段原声"),
                            "data-test": `mm-seg-play-${Q.id}`,
                            onClick: (J) => P(Q.id)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(Oe(Q.id))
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
                          ], 10, ei)) : (e.openBlock(), e.createElementBlock(
                            "time",
                            ti,
                            e.toDisplayString(e.unref(De)(Q.start)),
                            1
                            /* TEXT */
                          )),
                          te(Q.id) ? (e.openBlock(), e.createElementBlock(
                            "span",
                            li,
                            e.toDisplayString(j.$t("本人")),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          Q.originalText !== void 0 && Q.originalText !== Q.text ? (e.openBlock(), e.createElementBlock("span", {
                            key: 4,
                            class: "mm-mini",
                            title: j.$t("原文：{t}", { t: Q.originalText || "" })
                          }, e.toDisplayString(j.$t("已修改")), 9, ni)) : e.createCommentVNode("v-if", !0),
                          Q.originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                            key: 5,
                            class: "mm-mini",
                            title: j.$t("识别时是 {l}", { l: Q.originalSpeakerLabel })
                          }, e.toDisplayString(j.$t("已改发言人")), 9, ai)) : e.createCommentVNode("v-if", !0),
                          Q.disputed ? (e.openBlock(), e.createElementBlock("span", {
                            key: 6,
                            class: "mm-mini warn",
                            title: Q.disputed.note || "",
                            "data-test": `mm-seg-disputed-${Q.id}`
                          }, e.toDisplayString(j.$t("发言人说不是本人")), 9, oi)) : e.createCommentVNode("v-if", !0)
                        ]),
                        _.value === Q.id && Z.value ? (e.openBlock(), e.createBlock(Ut, {
                          key: 0,
                          detail: n.detail,
                          "segment-id": Q.id,
                          onDone: ve
                        }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                        y.value === Q.id && d(Q.id) ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 1 },
                          [
                            e.withDirectives(e.createElementVNode("textarea", {
                              "onUpdate:modelValue": ee[8] || (ee[8] = (J) => v.value = J),
                              class: "mm-seg__edit",
                              rows: "3",
                              "data-test": `mm-seg-edit-${Q.id}`
                            }, null, 8, si), [
                              [e.vModelText, v.value]
                            ]),
                            e.createElementVNode("div", ri, [
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm primary",
                                disabled: k.value || !v.value.trim(),
                                "data-test": `mm-seg-save-${Q.id}`,
                                onClick: (J) => z(Q.id)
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
                                  e.toDisplayString(j.$t("保存")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, ii),
                              e.createElementVNode(
                                "button",
                                {
                                  type: "button",
                                  class: "ss-link",
                                  onClick: ee[9] || (ee[9] = (J) => y.value = "")
                                },
                                e.toDisplayString(j.$t("取消")),
                                1
                                /* TEXT */
                              )
                            ])
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : (e.openBlock(), e.createElementBlock(
                          "p",
                          ci,
                          e.toDisplayString(Q.text),
                          1
                          /* TEXT */
                        )),
                        i.value === Q.id && D(Q.id) ? (e.openBlock(), e.createElementBlock("div", di, [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": ee[10] || (ee[10] = (J) => E.value = J),
                            type: "text",
                            placeholder: j.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                            "data-test": `mm-seg-return-note-${Q.id}`
                          }, null, 8, mi), [
                            [e.vModelText, E.value]
                          ]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm danger",
                            disabled: k.value,
                            "data-test": `mm-seg-return-ok-${Q.id}`,
                            onClick: (J) => Ne(Q.id)
                          }, e.toDisplayString(j.$t("确认退回")), 9, ui),
                          e.createElementVNode(
                            "button",
                            {
                              type: "button",
                              class: "ss-link",
                              onClick: ee[11] || (ee[11] = (J) => i.value = "")
                            },
                            e.toDisplayString(j.$t("取消")),
                            1
                            /* TEXT */
                          )
                        ])) : e.createCommentVNode("v-if", !0)
                      ]),
                      y.value !== Q.id && i.value !== Q.id && _.value !== Q.id && Ee(Q.id) ? (e.openBlock(), e.createElementBlock("div", pi, [
                        _e(Q.id) ? (e.openBlock(), e.createElementBlock("button", {
                          key: 0,
                          type: "button",
                          class: "mm-op",
                          "data-test": `mm-seg-keep-${Q.id}`,
                          onClick: (J) => se(Q.id)
                        }, [
                          ee[16] || (ee[16] = e.createElementVNode(
                            "i",
                            { class: "ri-user-follow-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(j.$t("确认就是本人")),
                            1
                            /* TEXT */
                          )
                        ], 8, vi)) : e.createCommentVNode("v-if", !0),
                        Z.value ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "mm-op",
                          "data-test": `mm-seg-move-${Q.id}`,
                          onClick: (J) => Y(Q.id)
                        }, [
                          ee[17] || (ee[17] = e.createElementVNode(
                            "i",
                            { class: "ri-user-shared-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(j.$t("改发言人")),
                            1
                            /* TEXT */
                          )
                        ], 8, ki)) : e.createCommentVNode("v-if", !0),
                        d(Q.id) ? (e.openBlock(), e.createElementBlock("button", {
                          key: 2,
                          type: "button",
                          class: "mm-op",
                          "data-test": `mm-seg-modify-${Q.id}`,
                          onClick: (J) => $e(Q.id)
                        }, [
                          ee[18] || (ee[18] = e.createElementVNode(
                            "i",
                            { class: "ri-pencil-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(j.$t("修改")),
                            1
                            /* TEXT */
                          )
                        ], 8, gi)) : e.createCommentVNode("v-if", !0),
                        re(Q.id) ? (e.openBlock(), e.createElementBlock("button", {
                          key: 3,
                          type: "button",
                          class: "mm-op",
                          "data-test": `mm-seg-dispute-${Q.id}`,
                          onClick: (J) => G(Q.id)
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(ie(Q.id) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createTextVNode(
                            e.toDisplayString(ie(Q.id) ? j.$t("撤回「不是我」") : j.$t("这段不是我")),
                            1
                            /* TEXT */
                          )
                        ], 8, yi)) : e.createCommentVNode("v-if", !0),
                        D(Q.id) ? (e.openBlock(), e.createElementBlock("button", {
                          key: 4,
                          type: "button",
                          class: "mm-op danger",
                          "data-test": `mm-seg-return-${Q.id}`,
                          onClick: (J) => We(Q.id)
                        }, e.toDisplayString(j.$t("退回给发言人")), 9, fi)) : e.createCommentVNode("v-if", !0)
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
        lr,
        e.toDisplayString(j.$t("还没有纪要内容：上传会议文件、处理完成后在这里按议题整理")),
        1
        /* TEXT */
      )),
      $.value ? (e.openBlock(), e.createElementBlock("p", Ni, [
        ee[19] || (ee[19] = e.createElementVNode(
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
}), Ei = /* @__PURE__ */ me(Vi, [["__scopeId", "data-v-19373feb"]]), kt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/markdown.ts"];
if (!kt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/markdown.ts");
kt.default;
const $i = {
  class: "mm-plan",
  "data-test": "mm-plan"
}, bi = {
  key: 0,
  class: "mm-plan__empty"
}, hi = { class: "mm-plan__head" }, _i = { class: "ss-muted" }, Bi = {
  key: 0,
  class: "ss-chip ok"
}, Si = {
  key: 0,
  class: "mm-plan__owner",
  "data-test": "mm-plan-owner"
}, Di = ["disabled"], wi = {
  key: 1,
  class: "ss-note"
}, Ci = {
  key: 2,
  class: "ss-note"
}, Ti = { class: "mm-plan__summary" }, Ii = { class: "mm-plan__sumhead" }, Mi = ["innerHTML"], Ai = {
  key: 2,
  class: "ss-muted"
}, zi = { class: "mm-plan__sumhead" }, ji = { class: "ss-muted" }, Li = { class: "ss-table-wrap" }, Fi = {
  key: 0,
  class: "c-del"
}, Pi = { key: 0 }, Ui = ["data-test"], Oi = { class: "num" }, Ri = ["onUpdate:modelValue"], qi = { value: "" }, Ki = ["value"], Hi = { key: 1 }, Wi = { class: "wrap" }, Gi = ["onUpdate:modelValue", "placeholder"], Yi = { key: 1 }, Ji = {
  key: 2,
  class: "mm-plan__from"
}, Qi = { class: "wrap" }, Zi = ["onUpdate:modelValue", "placeholder"], Xi = { key: 1 }, xi = ["onUpdate:modelValue", "data-test"], ec = { key: 1 }, tc = {
  key: 2,
  class: "mm-plan__warn"
}, lc = { class: "mm-plan__to" }, nc = {
  key: 0,
  class: "mm-plan__warn"
}, ac = { key: 0 }, oc = ["title"], sc = { key: 2 }, rc = { key: 0 }, ic = ["title", "onClick"], cc = { key: 0 }, dc = ["colspan"], mc = {
  key: 3,
  class: "mm-plan__problems"
}, uc = {
  key: 4,
  class: "ss-actions"
}, pc = ["disabled"], vc = ["disabled"], kc = ["disabled"], gc = {
  key: 2,
  class: "ss-note danger"
}, yc = /* @__PURE__ */ e.defineComponent({
  __name: "PlanPanel",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(n, { emit: u }) {
    const l = n, m = u, N = Ve.useNotificationStore(), s = e.ref({ depts: [], people: [] }), a = e.ref([]), o = e.ref(""), c = e.ref(!1), f = e.ref(!1), y = e.ref(!1), v = e.ref([]), i = e.ref(""), E = e.ref(""), _ = ct(Date.now()), k = e.computed(() => l.detail.meeting), r = e.computed(() => k.value.plan), $ = e.computed(() => k.value.status === "plan_confirm" && l.detail.my.isPlanOwner), I = e.computed(() => l.detail.my.isHost && (k.value.status === "pending_owner" || k.value.status === "plan_confirm"));
    function O(S) {
      return l.detail.names[S]?.name || s.value.people.find((q) => q.id === S)?.name || S;
    }
    function T(S) {
      return s.value.depts.find((q) => q.id === S)?.name || S || "-";
    }
    function L(S) {
      const q = s.value.depts.find((re) => re.id === S)?.leaderIds?.[0], ne = q ? s.value.people.find((re) => re.id === q) : void 0;
      return ne && !ne.left ? ne.name : "";
    }
    function A(S) {
      return S ? s.value.people.filter((q) => q.deptId === S && !q.left).map((q) => q.id) : [];
    }
    function W(S) {
      return S.assigneeId ? O(S.assigneeId) : L(S.deptId);
    }
    function C(S, q) {
      q ? S.assigneeId = q : delete S.assigneeId, c.value = !0;
    }
    function F(S) {
      return S ? k.value.decisions.findIndex((q) => q.id === S) + 1 : 0;
    }
    function V() {
      a.value = (r.value?.items || []).map((S) => ({ ...S })), o.value = r.value?.summary || "", c.value = !1, f.value = !1, y.value = !1;
    }
    e.watch(r, () => {
      c.value || V();
    }, { immediate: !0, deep: !0 });
    const h = e.computed(() => {
      const S = r.value;
      return S ? S.ownerIds?.length ? S.ownerIds : S.ownerId ? [S.ownerId] : [] : [];
    }), w = e.computed(() => h.value.map((S) => O(S)).filter(Boolean).join(t.t("、"))), Z = e.computed(() => v.value.length === h.value.length && v.value.every((S) => h.value.includes(S)));
    e.watch(() => h.value.join(","), () => {
      v.value = [...h.value];
    }, { immediate: !0 });
    const K = e.computed(() => {
      const S = [];
      return a.value.length || S.push(t.t("至少保留一项任务")), a.value.forEach((q, ne) => {
        const re = ne + 1;
        q.deptId || S.push(t.t("第 {n} 项没有选责任部门", { n: re })), q.title.trim() || S.push(t.t("第 {n} 项没有填执行事项", { n: re })), /^\d{4}-\d{2}-\d{2}$/.test(q.due || "") || S.push(t.t("第 {n} 项没有设完成时间", { n: re })), q.deptId && !q.assigneeId && s.value.depts.length && !L(q.deptId) && S.push(t.t("第 {n} 项的部门没有负责人，请在「下发给」里选人", { n: re }));
      }), S;
    });
    function B() {
      a.value.push({ id: `new-${Date.now().toString(36)}-${a.value.length}`, deptId: "", title: "", standard: "", due: "" }), c.value = !0;
    }
    function g(S) {
      a.value.splice(S, 1), c.value = !0;
    }
    async function p() {
      if (!(!v.value.length || i.value)) {
        i.value = "owner", E.value = "";
        try {
          const S = [...v.value];
          await X("meeting.plan.owner", { id: k.value.id, ownerIds: S }), N.success(t.t("已指定 {name} 为任务负责人，已通知确认方案", { name: S.map((q) => O(q)).join(t.t("、")) })), m("changed");
        } catch (S) {
          E.value = le.errorMessage(S);
        } finally {
          i.value = "";
        }
      }
    }
    async function b(S = !1) {
      if (y.value = !0, K.value.length)
        return E.value = t.t("还有没填完的任务，先补齐再保存"), !1;
      i.value = "save", E.value = "";
      try {
        return await X("meeting.plan.save", { id: k.value.id, items: a.value.map((q) => ({ ...q, title: q.title.trim(), standard: q.standard.trim() })), summary: o.value }), c.value = !1, f.value = !1, S || N.success(t.t("方案已保存")), m("changed"), !0;
      } catch (q) {
        return E.value = le.errorMessage(q), !1;
      } finally {
        i.value = "";
      }
    }
    async function H() {
      if (y.value = !0, K.value.length) {
        E.value = t.t("还有没填完的任务，先补齐再确认");
        return;
      }
      if (window.confirm(t.t("确认后将生成 {n} 项任务，按「下发给」一栏下发，方案不能再改。确定？", { n: a.value.length })) && !(c.value && !await b(!0))) {
        i.value = "confirm", E.value = "";
        try {
          await X("meeting.plan.confirm", { id: k.value.id }), N.success(t.t("方案已确认，任务已下发")), m("changed");
        } catch (S) {
          E.value = le.errorMessage(S);
        } finally {
          i.value = "";
        }
      }
    }
    return e.onMounted(async () => {
      try {
        s.value = await qe();
      } catch (S) {
        E.value = le.errorMessage(S);
      }
    }), (S, q) => (e.openBlock(), e.createElementBlock("section", $i, [
      r.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("header", hi, [
            e.createElementVNode(
              "h4",
              null,
              e.toDisplayString(S.$t("AI 执行方案")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              _i,
              e.toDisplayString(S.$t("生成于 {t}", { t: e.unref(ze)(r.value.generatedAt) })),
              1
              /* TEXT */
            ),
            q[9] || (q[9] = e.createElementVNode(
              "span",
              { class: "mm-grow" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["ss-chip", h.value.length ? "brand" : "warn"]),
                "data-test": "mm-plan-owner-chip"
              },
              e.toDisplayString(h.value.length ? S.$t("任务负责人：{name}", { name: w.value }) : S.$t("还没有指定任务负责人")),
              3
              /* TEXT, CLASS */
            ),
            r.value.confirmedAt ? (e.openBlock(), e.createElementBlock(
              "span",
              Bi,
              e.toDisplayString(S.$t("{t} 已确认", { t: e.unref(ze)(r.value.confirmedAt) })),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createCommentVNode(" 主持人指定任务负责人 "),
          I.value ? (e.openBlock(), e.createElementBlock("div", Si, [
            q[10] || (q[10] = e.createElementVNode(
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
              e.toDisplayString(k.value.status === "pending_owner" ? S.$t("指定任务负责人（可多选）：其中任何一位都能确认方案，确认后按部门下发给各部门负责人") : S.$t("更换任务负责人（可多选）")),
              1
              /* TEXT */
            ),
            e.createVNode(nt, {
              values: v.value,
              "onUpdate:values": q[0] || (q[0] = (ne) => v.value = ne),
              multiple: "",
              max: 10,
              class: "mm-plan__owner-pick",
              people: s.value,
              "aria-label": S.$t("任务负责人"),
              "data-test": "mm-plan-owner-select"
            }, null, 8, ["values", "people", "aria-label"]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !v.value.length || Z.value || !!i.value,
              "data-test": "mm-plan-owner-save",
              onClick: p
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(i.value === "owner" ? "ri-loader-4-line spin" : "ri-check-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(S.$t("指定")),
                1
                /* TEXT */
              )
            ], 8, Di)
          ])) : k.value.status === "pending_owner" ? (e.openBlock(), e.createElementBlock("p", wi, [
            q[11] || (q[11] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(S.$t("等待主持人 {name} 指定任务负责人", { name: O(k.value.hostId) })),
              1
              /* TEXT */
            )
          ])) : k.value.status === "plan_confirm" && !n.detail.my.isPlanOwner ? (e.openBlock(), e.createElementBlock("p", Ci, [
            q[12] || (q[12] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(S.$t("等待任务负责人 {name} 确认方案", { name: w.value })),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 方案概述 "),
          e.createElementVNode("div", Ti, [
            e.createElementVNode("div", Ii, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(S.$t("方案概述")),
                1
                /* TEXT */
              ),
              $.value && !f.value ? (e.openBlock(), e.createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: "ss-link",
                  onClick: q[1] || (q[1] = (ne) => f.value = !0)
                },
                e.toDisplayString(S.$t("编辑")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            f.value ? e.withDirectives((e.openBlock(), e.createElementBlock(
              "textarea",
              {
                key: 0,
                "onUpdate:modelValue": q[2] || (q[2] = (ne) => o.value = ne),
                rows: "6",
                class: "mm-plan__textarea",
                onInput: q[3] || (q[3] = (ne) => c.value = !0)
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
                  innerHTML: e.unref(kt.renderMarkdown)(o.value)
                }, null, 8, Mi)
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              "p",
              Ai,
              e.toDisplayString(S.$t("（没有概述）")),
              1
              /* TEXT */
            ))
          ]),
          e.createCommentVNode(" 任务清单 "),
          e.createElementVNode("div", zi, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(S.$t("任务清单 · {n} 项", { n: a.value.length })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              ji,
              e.toDisplayString(S.$t("每项一个责任部门；「下发给」默认是该部门在通讯录里的第一位负责人，可以改成任何人")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", Li, [
            e.createElementVNode(
              "table",
              {
                class: e.normalizeClass(["ss-table mm-plan__table", { edit: $.value }])
              },
              [
                e.createElementVNode("colgroup", null, [
                  q[13] || (q[13] = e.createElementVNode(
                    "col",
                    { class: "c-no" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  q[14] || (q[14] = e.createElementVNode(
                    "col",
                    { class: "c-dept" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  q[15] || (q[15] = e.createElementVNode(
                    "col",
                    null,
                    null,
                    -1
                    /* CACHED */
                  )),
                  q[16] || (q[16] = e.createElementVNode(
                    "col",
                    null,
                    null,
                    -1
                    /* CACHED */
                  )),
                  q[17] || (q[17] = e.createElementVNode(
                    "col",
                    { class: "c-due" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  q[18] || (q[18] = e.createElementVNode(
                    "col",
                    { class: "c-to" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  $.value ? (e.openBlock(), e.createElementBlock("col", Fi)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("thead", null, [
                  e.createElementVNode("tr", null, [
                    q[19] || (q[19] = e.createElementVNode(
                      "th",
                      null,
                      "#",
                      -1
                      /* CACHED */
                    )),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(S.$t("责任部门")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(S.$t("执行事项")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(S.$t("交付标准")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(S.$t("完成时间")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(S.$t("下发给")),
                      1
                      /* TEXT */
                    ),
                    $.value ? (e.openBlock(), e.createElementBlock("th", Pi)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("tbody", null, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(a.value, (ne, re) => (e.openBlock(), e.createElementBlock("tr", {
                      key: ne.id,
                      "data-test": `mm-plan-item-${re}`
                    }, [
                      e.createElementVNode(
                        "td",
                        Oi,
                        e.toDisplayString(re + 1),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", null, [
                        $.value ? e.withDirectives((e.openBlock(), e.createElementBlock("select", {
                          key: 0,
                          "onUpdate:modelValue": (ie) => ne.deptId = ie,
                          onChange: q[4] || (q[4] = (ie) => c.value = !0)
                        }, [
                          e.createElementVNode(
                            "option",
                            qi,
                            e.toDisplayString(S.$t("选择部门")),
                            1
                            /* TEXT */
                          ),
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(s.value.depts, (ie) => (e.openBlock(), e.createElementBlock("option", {
                              key: ie.id,
                              value: ie.id
                            }, e.toDisplayString(ie.name), 9, Ki))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ], 40, Ri)), [
                          [e.vModelSelect, ne.deptId]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          Hi,
                          e.toDisplayString(T(ne.deptId)),
                          1
                          /* TEXT */
                        ))
                      ]),
                      e.createElementVNode("td", Wi, [
                        $.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (ie) => ne.title = ie,
                          type: "text",
                          class: "wide",
                          placeholder: S.$t("执行事项"),
                          onInput: q[5] || (q[5] = (ie) => c.value = !0)
                        }, null, 40, Gi)), [
                          [e.vModelText, ne.title]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          Yi,
                          e.toDisplayString(ne.title),
                          1
                          /* TEXT */
                        )),
                        F(ne.decisionId) ? (e.openBlock(), e.createElementBlock(
                          "small",
                          Ji,
                          e.toDisplayString(S.$t("来自决议 {n}", { n: F(ne.decisionId) })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("td", Qi, [
                        $.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (ie) => ne.standard = ie,
                          type: "text",
                          class: "wide",
                          placeholder: S.$t("交付标准"),
                          onInput: q[6] || (q[6] = (ie) => c.value = !0)
                        }, null, 40, Zi)), [
                          [e.vModelText, ne.standard]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          Xi,
                          e.toDisplayString(ne.standard || "-"),
                          1
                          /* TEXT */
                        ))
                      ]),
                      e.createElementVNode("td", null, [
                        $.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (ie) => ne.due = ie,
                          type: "date",
                          "data-test": `mm-plan-due-${re}`,
                          onChange: q[7] || (q[7] = (ie) => c.value = !0)
                        }, null, 40, xi)), [
                          [e.vModelText, ne.due]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          ec,
                          e.toDisplayString(ne.due || "-"),
                          1
                          /* TEXT */
                        )),
                        ne.due && ne.due < e.unref(_) ? (e.openBlock(), e.createElementBlock(
                          "small",
                          tc,
                          e.toDisplayString(S.$t("早于今天")),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("td", lc, [
                        $.value ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createCommentVNode(" 不选 = 部门第一负责人（显示在占位里）；部门没设负责人或要交给别人时直接选人 "),
                            e.createVNode(nt, {
                              "model-value": ne.assigneeId || "",
                              people: s.value,
                              pinned: A(ne.deptId),
                              "pinned-label": S.$t("本部门"),
                              placeholder: L(ne.deptId) ? S.$t("默认：{name}", { name: L(ne.deptId) }) : S.$t("选择下发给谁"),
                              "aria-label": S.$t("下发给"),
                              clearable: "",
                              "data-test": `mm-plan-to-${re}`,
                              "onUpdate:modelValue": (ie) => C(ne, ie)
                            }, null, 8, ["model-value", "people", "pinned", "pinned-label", "placeholder", "aria-label", "data-test", "onUpdate:modelValue"]),
                            ne.deptId && !ne.assigneeId && !L(ne.deptId) && s.value.depts.length ? (e.openBlock(), e.createElementBlock(
                              "small",
                              nc,
                              e.toDisplayString(S.$t("部门没有负责人，请选人")),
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
                            W(ne) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              ac,
                              e.toDisplayString(W(ne)),
                              1
                              /* TEXT */
                            )) : ne.deptId ? (e.openBlock(), e.createElementBlock("span", {
                              key: 1,
                              class: "mm-plan__warn",
                              title: S.$t("企微通讯录里这个部门没有设置负责人，确认后无法下发")
                            }, e.toDisplayString(S.$t("部门没有负责人")), 9, oc)) : (e.openBlock(), e.createElementBlock("span", sc, "-"))
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ]),
                      $.value ? (e.openBlock(), e.createElementBlock("td", rc, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link mm-plan__del",
                          title: S.$t("删除这项任务"),
                          onClick: (ie) => g(re)
                        }, [...q[20] || (q[20] = [
                          e.createElementVNode(
                            "i",
                            { class: "ri-delete-bin-line" },
                            null,
                            -1
                            /* CACHED */
                          )
                        ])], 8, ic)
                      ])) : e.createCommentVNode("v-if", !0)
                    ], 8, Ui))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  a.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", cc, [
                    e.createElementVNode("td", {
                      colspan: $.value ? 7 : 6,
                      class: "mm-plan__none"
                    }, e.toDisplayString(S.$t("AI 没有从决议里拆出任务")), 9, dc)
                  ]))
                ])
              ],
              2
              /* CLASS */
            )
          ]),
          $.value && K.value.length && y.value ? (e.openBlock(), e.createElementBlock("ul", mc, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(K.value, (ne) => (e.openBlock(), e.createElementBlock(
                "li",
                { key: ne },
                e.toDisplayString(ne),
                1
                /* TEXT */
              ))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])) : e.createCommentVNode("v-if", !0),
          $.value ? (e.openBlock(), e.createElementBlock("div", uc, [
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm",
              "data-test": "mm-plan-add",
              onClick: B
            }, [
              q[21] || (q[21] = e.createElementVNode(
                "i",
                { class: "ri-add-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(S.$t("添加任务")),
                1
                /* TEXT */
              )
            ]),
            q[22] || (q[22] = e.createElementVNode(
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
              disabled: !!i.value,
              "data-test": "mm-plan-save",
              onClick: q[8] || (q[8] = (ne) => b())
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(i.value === "save" ? "ri-loader-4-line spin" : "ri-save-3-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(S.$t("保存修改")),
                1
                /* TEXT */
              )
            ], 8, pc)) : e.createCommentVNode("v-if", !0),
            c.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-link",
              disabled: !!i.value,
              onClick: V
            }, e.toDisplayString(S.$t("放弃修改")), 9, vc)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: !!i.value,
              "data-test": "mm-plan-confirm",
              onClick: H
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(i.value === "confirm" ? "ri-loader-4-line spin" : "ri-send-plane-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(S.$t("确认方案并下发")),
                1
                /* TEXT */
              )
            ], 8, kc)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        bi,
        e.toDisplayString(S.$t("纪要定稿后，主持人选择「生成任务」，AI 会在这里按决议事项生成执行方案和任务清单。")),
        1
        /* TEXT */
      )),
      E.value ? (e.openBlock(), e.createElementBlock("p", gc, [
        q[23] || (q[23] = e.createElementVNode(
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
}), fc = /* @__PURE__ */ me(yc, [["__scopeId", "data-v-63ed3326"]]), Nc = {
  class: "mm-tc",
  "data-test": "mm-transcript-clips"
}, Vc = { class: "mm-tc__head" }, Ec = ["disabled"], $c = ["disabled", "title"], bc = ["disabled"], hc = {
  key: 0,
  class: "mm-tc__note",
  "data-test": "mm-clip-no-audio"
}, _c = {
  key: 1,
  class: "mm-tc__bar",
  "data-test": "mm-clip-bar"
}, Bc = ["aria-label"], Sc = { value: "" }, Dc = ["value"], wc = ["disabled"], Cc = {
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
}, zc = ["data-test"], jc = ["checked", "aria-label", "data-test", "onChange"], Lc = ["disabled", "title", "data-test", "onClick"], Fc = /* @__PURE__ */ e.defineComponent({
  __name: "TranscriptClips",
  props: {
    d: {},
    hasAudio: { type: Boolean },
    exportingAll: { type: Boolean }
  },
  emits: ["exportAudio"],
  setup(n, { emit: u }) {
    const l = n, m = u, N = Ve.useNotificationStore(), s = t.t("这场会议是文字记录导入的，没有录音可以导出"), a = e.ref(!1), o = e.ref(/* @__PURE__ */ new Set()), c = e.ref(""), f = e.ref(!1), y = e.ref(""), v = e.ref(""), i = e.ref(null), E = e.computed(() => [...l.d.meeting.segments].sort((V, h) => V.start - h.start)), _ = (V) => tt(l.d, V), k = e.computed(() => en(E.value, _)), r = e.computed(() => a.value ? tn(E.value, _, c.value) : E.value), $ = e.computed(() => E.value.filter((V) => o.value.has(V.id))), I = e.computed(() => ln($.value));
    e.watch(() => l.d.meeting.segments.map((V) => V.id).join(","), () => {
      const V = new Set(l.d.meeting.segments.map((w) => w.id)), h = new Set([...o.value].filter((w) => V.has(w)));
      h.size !== o.value.size && (o.value = h);
    }), e.watch(() => l.d.meeting.id, () => {
      o.value = /* @__PURE__ */ new Set(), c.value = "", a.value = !1, i.value = null, v.value = "";
    });
    function O() {
      a.value = !a.value, a.value || (c.value = "");
    }
    function T(V) {
      const h = new Set(o.value);
      h.has(V) ? h.delete(V) : h.add(V), o.value = h;
    }
    function L() {
      const V = new Set(o.value);
      for (const h of r.value) V.add(h.id);
      o.value = V;
    }
    function A() {
      o.value = /* @__PURE__ */ new Set();
    }
    async function W(V, h) {
      if (!(!l.hasAudio || y.value || !V.length)) {
        y.value = h, v.value = "";
        try {
          const w = await X("meeting.exportClips", {
            id: l.d.meeting.id,
            segmentIds: V,
            withText: f.value
          });
          if (!w) return;
          i.value = w, N.success(t.t("已导出：{name}", { name: w.name }));
        } catch (w) {
          v.value = le.errorMessage(w), N.error(v.value);
        } finally {
          y.value = "";
        }
      }
    }
    function C(V) {
      return W([V], V);
    }
    function F() {
      return W($.value.map((V) => V.id), "many");
    }
    return (V, h) => (e.openBlock(), e.createElementBlock("div", Nc, [
      e.createElementVNode("div", Vc, [
        e.createElementVNode(
          "b",
          null,
          e.toDisplayString(V.$t("转写原文")),
          1
          /* TEXT */
        ),
        h[4] || (h[4] = e.createElementVNode(
          "span",
          { class: "mm-tc__grow" },
          null,
          -1
          /* CACHED */
        )),
        E.value.length ? (e.openBlock(), e.createElementBlock(
          "label",
          {
            key: 0,
            class: e.normalizeClass(["mm-tc__text", { off: !n.hasAudio }])
          },
          [
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": h[0] || (h[0] = (w) => f.value = w),
              type: "checkbox",
              disabled: !n.hasAudio,
              "data-test": "mm-clip-with-text"
            }, null, 8, Ec), [
              [e.vModelCheckbox, f.value]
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
        E.value.length ? (e.openBlock(), e.createElementBlock("button", {
          key: 1,
          type: "button",
          class: e.normalizeClass(["ss-btn sm", { on: a.value }]),
          disabled: !n.hasAudio,
          title: n.hasAudio ? "" : e.unref(s),
          "data-test": "mm-clip-select-toggle",
          onClick: O
        }, [
          h[3] || (h[3] = e.createElementVNode(
            "i",
            { class: "ri-checkbox-multiple-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(a.value ? V.$t("退出选择") : V.$t("选择发言导出")),
            1
            /* TEXT */
          )
        ], 10, $c)) : e.createCommentVNode("v-if", !0),
        n.hasAudio ? (e.openBlock(), e.createElementBlock("button", {
          key: 2,
          type: "button",
          class: "ss-btn sm",
          disabled: n.exportingAll || !!y.value,
          "data-test": "mm-transcript-export-audio",
          onClick: h[1] || (h[1] = (w) => m("exportAudio"))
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
      E.value.length && !n.hasAudio ? (e.openBlock(), e.createElementBlock("p", hc, [
        h[5] || (h[5] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(e.unref(s)),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      a.value ? (e.openBlock(), e.createElementBlock("div", _c, [
        e.withDirectives(e.createElementVNode("select", {
          "onUpdate:modelValue": h[2] || (h[2] = (w) => c.value = w),
          class: "mm-tc__sel",
          "aria-label": V.$t("按发言人筛选"),
          "data-test": "mm-clip-speaker"
        }, [
          e.createElementVNode(
            "option",
            Sc,
            e.toDisplayString(V.$t("全部发言人（{n} 段）", { n: E.value.length })),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(k.value, (w) => (e.openBlock(), e.createElementBlock("option", {
              key: w.name,
              value: w.name
            }, e.toDisplayString(V.$t("{name}（{n} 段）", { name: w.name, n: w.count })), 9, Dc))),
            128
            /* KEYED_FRAGMENT */
          ))
        ], 8, Bc), [
          [e.vModelSelect, c.value]
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          disabled: !r.value.length,
          "data-test": "mm-clip-all",
          onClick: L
        }, e.toDisplayString(c.value ? V.$t("全选 {name} 的 {n} 段", { name: c.value, n: r.value.length }) : V.$t("全选 {n} 段", { n: r.value.length })), 9, wc),
        e.createElementVNode(
          "span",
          Cc,
          e.toDisplayString(V.$t("已选 {n} 段 · 共 {t}", { n: $.value.length, t: e.unref(De)(I.value) })),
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
            onClick: A
          },
          e.toDisplayString(V.$t("清空选择")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        h[6] || (h[6] = e.createElementVNode(
          "span",
          { class: "mm-tc__grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm primary",
          disabled: !$.value.length || !!y.value || !n.hasAudio,
          "data-test": "mm-clip-export",
          onClick: F
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(y.value === "many" ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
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
      i.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 2,
          class: e.normalizeClass(["ss-note", i.value.note ? "warn" : "ok"]),
          "data-test": "mm-clip-result"
        },
        [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(i.value.note ? "ri-alert-line" : "ri-checkbox-circle-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createElementVNode("span", null, [
            e.createTextVNode(
              e.toDisplayString(V.$t("已导出 {name}（{n} 段，时长 {t}）", { name: i.value.name, n: i.value.segments, t: e.unref(De)(i.value.durationSec) })),
              1
              /* TEXT */
            ),
            i.value.textName ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createTextVNode(
                  e.toDisplayString(V.$t("，文字：{name}", { name: i.value.textName })),
                  1
                  /* TEXT */
                )
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          i.value.note ? (e.openBlock(), e.createElementBlock(
            "small",
            Ic,
            e.toDisplayString(i.value.note),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      v.value ? (e.openBlock(), e.createElementBlock("p", Mc, [
        h[7] || (h[7] = e.createElementVNode(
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
      ])) : e.createCommentVNode("v-if", !0),
      E.value.length ? (e.openBlock(), e.createElementBlock(
        "ol",
        {
          key: 5,
          class: e.normalizeClass(["mm-raw", { picking: a.value }]),
          "data-test": "mm-transcript"
        },
        [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(r.value, (w) => (e.openBlock(), e.createElementBlock("li", {
              key: w.id,
              class: e.normalizeClass({ on: o.value.has(w.id) }),
              "data-test": `mm-clip-row-${w.id}`
            }, [
              a.value ? (e.openBlock(), e.createElementBlock("input", {
                key: 0,
                type: "checkbox",
                checked: o.value.has(w.id),
                "aria-label": V.$t("选择这段发言"),
                "data-test": `mm-clip-pick-${w.id}`,
                onChange: (Z) => T(w.id)
              }, null, 40, jc)) : e.createCommentVNode("v-if", !0),
              e.createElementVNode(
                "time",
                null,
                e.toDisplayString(e.unref(De)(w.start)),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(e.unref(tt)(n.d, w.speakerLabel)),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(w.originalText || w.text),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-link mm-tc__one",
                disabled: !n.hasAudio || !!y.value,
                title: n.hasAudio ? V.$t("导出这段时间的录音（{a} - {b}）", { a: e.unref(De)(w.start), b: e.unref(De)(w.end) }) : e.unref(s),
                "data-test": `mm-clip-one-${w.id}`,
                onClick: (Z) => C(w.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(y.value === w.id ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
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
            ], 10, zc))),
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
}), Pc = /* @__PURE__ */ me(Fc, [["__scopeId", "data-v-549f7d5c"]]), Uc = {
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
}, gd = { class: "num" }, yd = ["data-test"], fd = { class: "mm-person" }, Nd = {
  key: 0,
  class: "ss-chip warn mm-dt__left"
}, Vd = { class: "num" }, Ed = ["title"], $d = {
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
}, Dd = ["disabled", "data-test", "onClick"], wd = ["disabled", "data-test", "onClick"], Cd = { class: "ss-muted" }, Td = { class: "mm-dt__sub" }, Id = ["disabled"], Md = ["disabled"], Ad = ["disabled", "title"], zd = {
  key: 0,
  class: "mm-dt__empty"
}, jd = {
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
  setup(n, { expose: u, emit: l }) {
    const m = n, N = l, s = Ve.useNotificationStore(), a = Ae.useDialog(), o = e.ref(null), c = e.ref(""), f = e.ref(""), y = e.ref("minutes"), v = e.ref(""), i = e.ref(0), E = e.ref(null), _ = e.ref(Date.now()), k = e.ref(0), r = e.computed(() => o.value?.meeting), $ = e.computed(() => de.value?.me?.person?.id), I = e.computed(() => de.value?.settings?.confirmTimeoutHours ?? 24), O = e.computed(() => ml(r.value.status)), T = e.computed(() => St[r.value.status] || "muted"), L = e.computed(() => {
      const d = r.value.status;
      return d === "pending_confirm" && o.value?.confirm.total ? t.t("待确认 {a}/{b}", { a: o.value.confirm.done, b: o.value.confirm.total }) : pt[d];
    }), A = e.computed(() => E.value?.stage || r.value.process?.stage || "extract"), W = e.computed(() => Math.max(0, Math.min(100, Math.round(E.value?.progress ?? r.value.process?.progress ?? 0)))), C = e.computed(() => r.value.confirmations.find((d) => d.personId === $.value)), F = e.computed(() => r.value.files.some((d) => (d.kind === "audio" || d.kind === "video") && !!d.path)), V = e.computed(() => !!o.value?.my.isHost && o.value.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review", "failed"].includes(r.value.status) && F.value), h = (d) => d && o.value?.names[d]?.name || "", w = e.computed(() => {
      const d = [...new Set(r.value.files.map((D) => D.kind))].map((D) => zt[D]).join(" / ");
      return d ? `${ft[r.value.source]} ${d}` : ft[r.value.source];
    }), Z = e.computed(() => {
      const d = o.value?.confirm;
      return d?.total ? d.done >= d.total ? t.t("均已确认") : t.t("已确认 {a}/{b}", { a: d.done, b: d.total }) : "";
    });
    function K(d) {
      return !!o.value?.my.isHost && o.value.projectStatus === "active" && r.value.status === "pending_confirm" && d.status === "pending" && !!o.value.names[d.personId]?.left;
    }
    const B = e.computed(() => {
      const d = o.value;
      if (!d?.my.isHost || d.projectStatus !== "active" || d.meeting.status !== "pending_confirm") return "";
      const D = d.meeting.confirmations.filter((M) => M.status === "pending" && d.names[M.personId]?.left).map((M) => h(M.personId));
      return D.length ? t.t("{names} 已离职，确认不了本人发言：请在「发言确认」里代为确认或跳过", { names: D.join(t.t("、")) }) : "";
    }), g = e.computed(() => {
      const d = o.value, D = d?.disputes || 0;
      return !D || !d ? "" : d.my.isHost ? t.t("有 {n} 段被发言人标为「不是我」（纪要里标黄的段）：改发言人，或核实后点「确认就是本人」；处理完才能终审", { n: D }) : t.t("有 {n} 段被发言人标为「不是我」，等主持人处理", { n: D });
    }), p = e.computed(() => {
      const d = o.value?.meeting.process;
      return !d?.restoredAt || o.value?.meeting.status === "processing" ? "" : t.t("上次重新转写没有完成（{why}），已保留原来的结果", { why: d.error || t.t("未知原因") });
    });
    function b(d) {
      return r.value.segments.filter((D) => Qe(r.value, D.speakerLabel) === d).length;
    }
    function H(d) {
      return d.objection ? "warn" : d.status === "done" ? "ok" : d.status === "cancelled" ? "muted" : d.status === "to_accept" ? "brand" : "muted";
    }
    const S = e.computed(() => {
      if (!o.value) return [];
      const d = o.value.confirm, D = [
        { key: "minutes", title: t.t("纪要内容") },
        { key: "confirm", title: t.t("发言确认"), extra: d?.total ? `${d.done}/${d.total}` : "" },
        { key: "transcript", title: t.t("转写原文") },
        { key: "files", title: t.t("文件与处理记录") }
      ];
      return (r.value.plan || ["pending_owner", "plan_confirm", "dispatched"].includes(r.value.status)) && D.push({ key: "plan", title: t.t("执行方案") }), (r.value.status === "dispatched" || o.value?.tasks.length) && D.push({ key: "tasks", title: t.t("关联任务"), extra: o.value?.tasks.length ? String(o.value.tasks.length) : "" }), D;
    });
    e.watch(S, (d) => {
      d.length && !d.some((D) => D.key === y.value) && (y.value = "minutes");
    });
    const q = e.computed(() => {
      const d = o.value;
      if (!d) return null;
      const D = d.meeting, M = d.my, ae = h(D.hostId), ye = d.projectStatus !== "active", ue = (ke, ce, he = "primary") => ye ? [] : [{ key: ke, label: ce, kind: he }], fe = (ke, ce) => ({ tone: "muted", icon: "ri-time-line", title: ke, desc: ce, actions: [] });
      switch (D.status) {
        case "pending_upload":
          return M.isHost ? { tone: "warn", icon: "ri-upload-cloud-2-line", title: t.t("上传会议文件，开始转写和整理"), desc: t.t("录音、录屏、文字记录都支持；优先上传录音或录屏，能按声纹自动认出发言人"), actions: ue("pick", t.t("选择文件")) } : fe(t.t("等待主持人 {name} 上传会议文件", { name: ae }));
        case "processing": {
          const ke = d.queue?.ahead || 0, ce = M.isHost && d.can?.cancel ? ue("cancel", t.t("取消处理"), "plain") : [];
          return D.process?.queued || ke > 0 ? { tone: "muted", icon: "ri-time-line", title: t.t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, ke) }), desc: t.t("同一时间只处理一场会议，轮到了自动开始"), actions: ce } : { tone: "brand", icon: "ri-loader-4-line spin", title: t.t("正在处理：{stage}", { stage: Je[A.value] }), desc: t.t("完成后自动通知每位发言人确认本人发言"), actions: ce };
        }
        case "failed":
          return M.isHost ? { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败"), desc: D.process?.error || "", actions: ue("retry", t.t("重试")) } : { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败，等待主持人 {name} 重试", { name: ae }), desc: D.process?.error || "", actions: [] };
        case "pending_assign": {
          const ke = D.speakers.filter((ce) => !ce.personId && !ce.kind).length;
          return M.isHost ? { tone: "warn", icon: "ri-user-search-line", title: t.t("有 {n} 位发言人没认出来，请先指认", { n: ke }), desc: t.t("试听片段后从参会人里选人；客户、嘉宾标「外部人员」，杂音标「无效」；全部指认完自动进入发言确认"), actions: y.value === "minutes" ? [] : ue("goMinutes", t.t("去指认")) } : fe(t.t("等待主持人 {name} 指认发言人", { name: ae }));
        }
        case "pending_confirm": {
          const ke = d.confirm;
          if (C.value?.status === "pending") {
            const ce = D.segments.filter((Se) => M.myLabels.includes(Se.speakerLabel) || Qe(D, Se.speakerLabel) === $.value).length, he = C.value.returnedAt ? t.t("主持人退回了你的发言：{note}。改完后重新确认。", { note: C.value.returnNote || t.t("（没有写原因）") }) : "";
            return { tone: he ? "warn" : "brand", icon: "ri-chat-check-line", title: t.t("请核对你的 {n} 段发言", { n: ce }), desc: he || t.t("有误的直接在纪要里修改；没问题就点「确认我的发言」"), actions: ue("confirm", t.t("确认我的发言")) };
          }
          return C.value?.status === "confirmed" ? { tone: "ok", icon: "ri-check-double-line", title: t.t("你已确认本人发言"), desc: t.t("其他发言人确认中（{a}/{b}），全部确认后进入主持人终审", { a: ke.done, b: ke.total }), actions: [] } : { tone: "brand", icon: "ri-chat-check-line", title: t.t("发言人确认中 {a}/{b}", { a: ke.done, b: ke.total }), desc: M.isHost ? t.t("全部确认后自动进入你的终审；超时未确认的系统自动催办") : t.t("全部确认后进入主持人终审"), actions: y.value === "confirm" ? [] : [{ key: "goConfirm", label: t.t("查看确认进度"), kind: "soft" }] };
        }
        case "pending_review":
          return M.isHost ? { tone: "brand", icon: "ri-check-line", title: t.t("{n} 位发言人已全部确认，等你终审", { n: d.confirm.total }), desc: t.t("可直接修改任意段落，或把某段退回给指定发言人（只有被退回的人需要重新确认）"), actions: ue("approve", t.t("审核通过")) } : fe(t.t("发言人已全部确认，等待主持人 {name} 终审", { name: ae }));
        case "finalized":
          return M.isHost ? {
            tone: "ok",
            icon: "ri-file-shield-2-line",
            title: t.t("纪要已定稿，下一步：是否生成任务？"),
            desc: D.decisions.length ? t.t("AI 识别出 {n} 项决议事项；选「生成任务」由 AI 拆成执行方案，再由你指定任务负责人", { n: D.decisions.length }) : t.t("没有识别到决议事项，一般选「无需生成任务」结束会议"),
            actions: ye ? [] : [{ key: "generate", label: t.t("生成任务"), kind: "primary" }, { key: "none", label: t.t("无需生成任务"), kind: "plain" }]
          } : fe(t.t("纪要已定稿，等待主持人 {name} 选择是否生成任务", { name: ae }));
        case "ended":
          return { tone: "muted", icon: "ri-flag-line", title: t.t("会议已结束（无需生成任务）"), desc: D.finalizedAt ? t.t("纪要于 {t} 定稿", { t: ze(D.finalizedAt) }) : "", actions: [] };
        case "pending_owner":
          return M.isHost ? { tone: "brand", icon: "ri-user-star-line", title: t.t("执行方案已生成，请指定任务负责人"), desc: t.t("任务负责人负责确认方案；确认后自动下发给各部门负责人"), actions: y.value === "plan" ? [] : ue("goPlan", t.t("去指定")) } : fe(t.t("执行方案已生成，等待主持人 {name} 指定任务负责人", { name: ae }));
        case "plan_confirm":
          return M.isPlanOwner ? { tone: "brand", icon: "ri-file-list-3-line", title: t.t("请确认执行方案"), desc: t.t("可以编辑任务、增删、设完成时间；确认后按部门下发给第一负责人"), actions: y.value === "plan" ? [] : ue("goPlan", t.t("去确认方案")) } : fe(t.t("等待任务负责人 {name} 确认方案", { name: (D.plan?.ownerIds?.length ? D.plan.ownerIds : D.plan?.ownerId ? [D.plan.ownerId] : []).map((ke) => h(ke)).filter(Boolean).join(t.t("、")) }));
        case "dispatched":
          return { tone: "ok", icon: "ri-send-plane-line", title: t.t("已派发 {n} 项任务", { n: d.tasks.length || D.taskIds.length }), desc: t.t("各部门负责人接收后开始执行，进度在「任务」里跟进"), actions: y.value === "tasks" ? [] : [{ key: "goTasks", label: t.t("查看关联任务"), kind: "soft" }] };
        default:
          return null;
      }
    });
    async function ne() {
      const d = m.meetingId;
      try {
        const D = await X("meeting.get", { id: d });
        if (d !== m.meetingId) return;
        o.value = D, c.value = "", D?.meeting?.status !== "processing" && (E.value = null);
      } catch (D) {
        c.value = le.errorMessage(D);
      }
    }
    function re() {
      ne(), N("changed");
    }
    let ie = null;
    function _e() {
      ie && clearTimeout(ie), ie = setTimeout(() => {
        ie = null, ne();
      }, 300);
    }
    async function Ee(d) {
      if (!(!o.value || f.value)) {
        f.value = "exportAudio", c.value = "";
        try {
          const D = await X("meeting.exportAudio", { id: o.value.meeting.id, ...d ? { fileId: d } : {} });
          D && s.success(t.t("已导出：{name}", { name: D.name }));
        } catch (D) {
          c.value = le.errorMessage(D), s.error(le.errorMessage(D));
        } finally {
          f.value = "";
        }
      }
    }
    async function te(d) {
      if (d === "goPlan") {
        y.value = "plan";
        return;
      }
      if (d === "goTasks") {
        y.value = "tasks";
        return;
      }
      if (d === "goMinutes") {
        y.value = "minutes";
        return;
      }
      if (d === "goConfirm") {
        y.value = "confirm";
        return;
      }
      if (!o.value || f.value) return;
      const D = o.value.meeting.id, M = o.value.my.confirmRev;
      if (!(d === "approve" && !window.confirm(o.value.meeting.minutesStale ? t.t("发言人改过后还没有重新整理纪要，决议和摘要里可能还写着原来的人。仍然审核通过？通过后纪要锁定、不能再改，并通知全部参会人。") : t.t("审核通过后纪要锁定，不能再改，并通知全部参会人。确定通过？"))) && !(d === "none" && !window.confirm(t.t("确定无需生成任务？会议将直接结束。"))) && !(d === "reprocess" && !window.confirm(t.t("用当前的转写模型把这场会议重新转写一遍？成功后发言人识别、确认状态和对纪要的修改都会换成新结果、重新走确认；重转失败或取消会保留现在的结果。"))) && !(d === "cancel" && !window.confirm(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。")))) {
        f.value = d, c.value = "";
        try {
          d === "pick" ? await X("meeting.pickFiles", { id: D }) && s.success(t.t("文件已上传，开始处理")) : d === "retry" ? await X("meeting.retry", { id: D }) : d === "reprocess" ? (await X("meeting.reprocess", { id: D }), s.success(t.t("已开始重新转写"))) : d === "cancel" ? (await X("meeting.process.cancel", { id: D }), s.success(t.t("已取消处理"))) : d === "confirm" ? (await X("meeting.confirm", { id: D, ...typeof M == "number" ? { rev: M } : {} }), s.success(t.t("已确认你的发言"))) : d === "approve" ? (await X("meeting.review.approve", { id: D }), s.success(t.t("纪要已定稿，已通知参会人"))) : d === "generate" ? (await X("meeting.decide", { id: D, decision: "generate" }), s.success(t.t("执行方案已生成，下一步指定任务负责人")), y.value = "plan") : d === "none" && await X("meeting.decide", { id: D, decision: "none" }), await ne(), N("changed");
        } catch (ae) {
          if (c.value = le.errorMessage(ae), s.error(le.errorMessage(ae)), d === "confirm") {
            const ye = le.errorMessage(ae);
            ne().then(() => {
              c.value = ye;
            });
          }
        } finally {
          f.value = "";
        }
      }
    }
    async function oe(d, D) {
      if (!o.value || f.value) return;
      const M = h(d), ae = await a.prompt({
        title: D === "skip" ? t.t("跳过确认") : t.t("代为确认"),
        message: D === "skip" ? t.t("跳过 {name} 的确认（已离职）？可以写一句原因（可不填）：", { name: M }) : t.t("代 {name}（已离职）确认发言？请先核对过他的发言。可以写一句说明（可不填）：", { name: M }),
        confirmLabel: D === "skip" ? t.t("跳过") : t.t("代为确认")
      });
      if (ae !== null) {
        f.value = "proxy", c.value = "";
        try {
          await X("meeting.confirm.proxy", { id: o.value.meeting.id, personId: d, mode: D, note: ae.trim() }), s.success(D === "skip" ? t.t("已跳过 {name}", { name: M }) : t.t("已代 {name} 确认", { name: M })), await ne(), N("changed");
        } catch (ye) {
          c.value = le.errorMessage(ye);
        } finally {
          f.value = "";
        }
      }
    }
    e.watch(() => m.focus?.seq, () => {
      const d = m.focus;
      if (!d) return;
      const D = ["minutes", "confirm", "transcript", "files", "plan", "tasks"];
      d.tab && D.includes(d.tab) && (y.value = d.tab), d.anchor && (D.includes(d.anchor) ? y.value = d.anchor : (y.value = "minutes", v.value = d.anchor, i.value = d.seq));
    }, { immediate: !0 }), e.watch(() => Sl(o.value, $.value), (d) => {
      d && N("role", d);
    }, { immediate: !0 });
    let U = null;
    e.watch(() => o.value?.meeting.status === "processing", (d) => {
      d && !U && (U = setInterval(() => {
        _.value = Date.now();
      }, 1e3)), !d && U && (clearInterval(U), U = null);
    }, { immediate: !0 });
    let x = null;
    return e.onMounted(() => {
      ne(), x = Ue((d) => {
        if (d?.type === "changed") {
          (d.scope === "all" || d.scope === "meeting" && (!d.id || d.id === m.meetingId)) && _e();
          return;
        }
        d?.type !== "process" || d.meetingId !== m.meetingId || (E.value = { stage: d.stage, progress: d.progress, text: d.text, at: Date.now() }, _.value = Date.now(), (d.stage === "done" || o.value && o.value.meeting.status !== "processing") && ne());
      });
    }), e.onBeforeUnmount(() => {
      x?.(), ie && clearTimeout(ie), U && clearInterval(U);
    }), u({ refresh: ne }), (d, D) => (e.openBlock(), e.createElementBlock("section", Uc, [
      c.value && !o.value ? (e.openBlock(), e.createElementBlock("p", Oc, [
        D[8] || (D[8] = e.createElementVNode(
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
            onClick: ne
          },
          e.toDisplayString(d.$t("重试")),
          1
          /* TEXT */
        )
      ])) : o.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Rc, [
        D[9] || (D[9] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(d.$t("正在加载会议…")),
          1
          /* TEXT */
        )
      ])),
      o.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 顶部：标题 + 状态 + 环节进度（sticky：滚动时一直看得见） "),
          e.createElementVNode("div", qc, [
            e.createElementVNode("div", Kc, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(r.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["ss-chip", T.value]),
                  "data-test": "mm-meeting-status"
                },
                e.toDisplayString(L.value),
                3
                /* TEXT, CLASS */
              ),
              D[11] || (D[11] = e.createElementVNode(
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
                  e.renderList(e.unref(Kt), (M, ae) => (e.openBlock(), e.createElementBlock("li", {
                    key: M.key,
                    class: e.normalizeClass({ done: ae < O.value || r.value.status === "dispatched" && ae === O.value, cur: ae === O.value && r.value.status !== "dispatched", bad: ae === O.value && r.value.status === "failed" }),
                    "data-test": `mm-step-${M.key}`
                  }, [
                    D[10] || (D[10] = e.createElementVNode(
                      "i",
                      { class: "mm-steps__dot" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(M.label),
                      1
                      /* TEXT */
                    )
                  ], 10, Wc))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ]),
            r.value.status === "processing" ? (e.openBlock(), e.createElementBlock("div", Gc, [
              e.createElementVNode("span", Yc, [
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
                e.toDisplayString(d.$t("处理中 · {stage} {p}%", { stage: e.unref(Je)[A.value], p: W.value })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("p", Jc, [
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
              e.toDisplayString(e.unref(ze)(r.value.time)),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(d.$t("主持人 {name}", { name: h(r.value.hostId) })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(w.value),
              1
              /* TEXT */
            ),
            r.value.durationSec ? (e.openBlock(), e.createElementBlock(
              "span",
              Qc,
              e.toDisplayString(e.unref(El)(r.value.durationSec)),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          o.value.projectStatus !== "active" ? (e.openBlock(), e.createElementBlock("p", Zc, [
            D[12] || (D[12] = e.createElementVNode(
              "i",
              { class: "ri-lock-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(o.value.projectStatus === "archived" ? d.$t("项目已归档，会议只读") : d.$t("项目结项中，会议只读")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 当前环节的操作横幅 "),
          q.value ? (e.openBlock(), e.createElementBlock(
            "div",
            {
              key: 1,
              class: e.normalizeClass(["mm-banner", q.value.tone]),
              "data-test": "mm-meeting-banner"
            },
            [
              e.createElementVNode("span", Xc, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(q.value.icon)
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
                  e.toDisplayString(q.value.title),
                  1
                  /* TEXT */
                ),
                q.value.desc ? (e.openBlock(), e.createElementBlock(
                  "small",
                  ed,
                  e.toDisplayString(q.value.desc),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              q.value.actions.length ? (e.openBlock(), e.createElementBlock("div", td, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(q.value.actions, (M) => (e.openBlock(), e.createElementBlock("button", {
                    key: M.key,
                    type: "button",
                    class: e.normalizeClass(["mm-btn", M.kind]),
                    disabled: !!f.value,
                    "data-test": `mm-action-${M.key}`,
                    onClick: (ae) => te(M.key)
                  }, [
                    f.value === M.key ? (e.openBlock(), e.createElementBlock("i", nd)) : e.createCommentVNode("v-if", !0),
                    e.createTextVNode(
                      e.toDisplayString(M.label),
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
          p.value ? (e.openBlock(), e.createElementBlock("p", ad, [
            D[13] || (D[13] = e.createElementVNode(
              "i",
              { class: "ri-history-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(p.value),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          g.value ? (e.openBlock(), e.createElementBlock("p", od, [
            D[14] || (D[14] = e.createElementVNode(
              "i",
              { class: "ri-user-unfollow-line" },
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
          B.value ? (e.openBlock(), e.createElementBlock("p", sd, [
            D[15] || (D[15] = e.createElementVNode(
              "i",
              { class: "ri-user-shared-2-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(B.value),
              1
              /* TEXT */
            ),
            y.value !== "confirm" ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-link",
                onClick: D[0] || (D[0] = (M) => y.value = "confirm")
              },
              e.toDisplayString(d.$t("去处理")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0),
          c.value ? (e.openBlock(), e.createElementBlock("p", rd, [
            D[16] || (D[16] = e.createElementVNode(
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
          e.createElementVNode("nav", id, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(S.value, (M) => (e.openBlock(), e.createElementBlock("button", {
                key: M.key,
                type: "button",
                role: "tab",
                class: e.normalizeClass({ on: y.value === M.key }),
                "aria-selected": y.value === M.key,
                "data-test": `mm-dtab-${M.key}`,
                onClick: (ae) => y.value = M.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(M.title),
                  1
                  /* TEXT */
                ),
                M.extra ? (e.openBlock(), e.createElementBlock(
                  "span",
                  dd,
                  e.toDisplayString(M.extra),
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
              y.value === "minutes" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  r.value.status === "pending_upload" || r.value.status === "processing" || r.value.status === "failed" ? (e.openBlock(), e.createBlock(Bo, {
                    key: 0,
                    detail: o.value,
                    live: E.value,
                    now: _.value,
                    "wait-from": k.value,
                    onChanged: re,
                    onLog: D[1] || (D[1] = (M) => y.value = "files"),
                    onWait: D[2] || (D[2] = (M) => k.value = Date.now())
                  }, null, 8, ["detail", "live", "now", "wait-from"])) : e.createCommentVNode("v-if", !0),
                  r.value.status === "pending_assign" || o.value.my.isHost && (r.value.status === "pending_confirm" || r.value.status === "pending_review") ? (e.openBlock(), e.createBlock(ys, {
                    key: `sa-${r.value.status}`,
                    detail: o.value,
                    onChanged: re
                  }, null, 8, ["detail"])) : e.createCommentVNode("v-if", !0),
                  r.value.segments.length || !["pending_upload", "processing", "failed"].includes(r.value.status) ? (e.openBlock(), e.createBlock(Ei, {
                    key: 2,
                    detail: o.value,
                    anchor: v.value,
                    "anchor-seq": i.value,
                    onChanged: re
                  }, null, 8, ["detail", "anchor", "anchor-seq"])) : e.createCommentVNode("v-if", !0)
                ],
                64
                /* STABLE_FRAGMENT */
              )) : y.value === "confirm" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 1 },
                [
                  e.createCommentVNode(" 发言确认 "),
                  r.value.confirmations.length ? (e.openBlock(), e.createElementBlock("div", vd, [
                    e.createElementVNode("table", kd, [
                      e.createElementVNode("thead", null, [
                        e.createElementVNode("tr", null, [
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(d.$t("发言人")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(d.$t("部门")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            gd,
                            e.toDisplayString(d.$t("发言段数")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(d.$t("状态")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(d.$t("确认时间")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(d.$t("催办")),
                            1
                            /* TEXT */
                          )
                        ])
                      ]),
                      e.createElementVNode("tbody", null, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(r.value.confirmations, (M) => (e.openBlock(), e.createElementBlock("tr", {
                            key: M.personId,
                            "data-test": `mm-confirm-${M.personId}`
                          }, [
                            e.createElementVNode("td", null, [
                              e.createElementVNode("span", fd, [
                                e.createElementVNode(
                                  "span",
                                  {
                                    class: "mm-av sm",
                                    style: e.normalizeStyle({ background: e.unref(ge)(h(M.personId)).color })
                                  },
                                  e.toDisplayString(e.unref(ge)(h(M.personId)).text),
                                  5
                                  /* TEXT, STYLE */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(h(M.personId)),
                                  1
                                  /* TEXT */
                                )
                              ]),
                              o.value.names[M.personId]?.left ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Nd,
                                e.toDisplayString(d.$t("已离职")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0)
                            ]),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(o.value.names[M.personId]?.deptName || "-"),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              Vd,
                              e.toDisplayString(b(M.personId)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", null, [
                              M.status === "confirmed" && M.proxy ? (e.openBlock(), e.createElementBlock("span", {
                                key: 0,
                                class: "ss-chip ok",
                                title: d.$t("{name} 于 {t} 操作", { name: h(M.proxy.by), t: e.unref(ze)(M.proxy.at) })
                              }, e.toDisplayString(M.proxy.mode === "skip" ? d.$t("已跳过（离职）") : d.$t("主持人代确认")), 9, Ed)) : M.status === "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "span",
                                $d,
                                e.toDisplayString(d.$t("已确认")),
                                1
                                /* TEXT */
                              )) : M.returnedAt ? (e.openBlock(), e.createElementBlock("span", {
                                key: 2,
                                class: "ss-chip bad",
                                title: M.returnNote || ""
                              }, e.toDisplayString(d.$t("被退回")), 9, bd)) : (e.openBlock(), e.createElementBlock(
                                "span",
                                hd,
                                e.toDisplayString(d.$t("未确认")),
                                1
                                /* TEXT */
                              )),
                              M.returnedAt && M.returnNote && M.status !== "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "small",
                                _d,
                                e.toDisplayString(M.returnNote),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              M.proxy?.note ? (e.openBlock(), e.createElementBlock(
                                "small",
                                Bd,
                                e.toDisplayString(M.proxy.note),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              K(M) ? (e.openBlock(), e.createElementBlock("span", Sd, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!f.value,
                                  "data-test": `mm-proxy-confirm-${M.personId}`,
                                  onClick: (ae) => oe(M.personId, "confirm")
                                }, e.toDisplayString(d.$t("代为确认")), 9, Dd),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!f.value,
                                  "data-test": `mm-proxy-skip-${M.personId}`,
                                  onClick: (ae) => oe(M.personId, "skip")
                                }, e.toDisplayString(d.$t("跳过")), 9, wd)
                              ])) : e.createCommentVNode("v-if", !0)
                            ]),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(M.confirmedAt ? e.unref(ze)(M.confirmedAt) : "-"),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(M.remindedAt ? d.$t("已催办 {t}", { t: e.unref(ze)(M.remindedAt) }) : "-"),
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
                    e.toDisplayString(d.$t("转写和发言人识别完成后，这里显示每位发言人的确认状态")),
                    1
                    /* TEXT */
                  )),
                  e.createElementVNode(
                    "small",
                    Cd,
                    e.toDisplayString(d.$t("超过 {h} 小时未确认，系统自动催办（只提醒，不改状态）；全员确认后自动进入主持人终审。", { h: I.value })),
                    1
                    /* TEXT */
                  )
                ],
                64
                /* STABLE_FRAGMENT */
              )) : y.value === "transcript" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 2 },
                [
                  e.createCommentVNode(" 转写原文 "),
                  e.createCommentVNode(" 2.0.13：每段可导出这段录音；勾选多段（可按发言人全选）合成一个文件导出，可带同名文字稿 "),
                  e.createVNode(Pc, {
                    d: o.value,
                    "has-audio": F.value,
                    "exporting-all": f.value === "exportAudio",
                    onExportAudio: D[3] || (D[3] = (M) => Ee())
                  }, null, 8, ["d", "has-audio", "exporting-all"])
                ],
                64
                /* STABLE_FRAGMENT */
              )) : y.value === "files" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 3 },
                [
                  e.createCommentVNode(" 文件与处理记录 "),
                  e.createElementVNode("div", Td, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(d.$t("上传的文件")),
                      1
                      /* TEXT */
                    ),
                    D[17] || (D[17] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    o.value.my.isHost && o.value.projectStatus === "active" && (r.value.status === "pending_upload" || r.value.status === "failed") ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!f.value,
                      onClick: D[4] || (D[4] = (M) => te("pick"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(f.value === "pick" ? "ri-loader-4-line spin" : "ri-upload-2-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(d.$t("上传文件")),
                        1
                        /* TEXT */
                      )
                    ], 8, Id)) : e.createCommentVNode("v-if", !0),
                    F.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!f.value,
                      "data-test": "mm-files-export-audio",
                      onClick: D[5] || (D[5] = (M) => Ee())
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(f.value === "exportAudio" ? "ri-loader-4-line spin" : "ri-download-2-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(d.$t("导出录音")),
                        1
                        /* TEXT */
                      )
                    ], 8, Md)) : e.createCommentVNode("v-if", !0),
                    V.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 2,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!f.value,
                      "data-test": "mm-reprocess",
                      title: d.$t("换了更准的转写模型后，用现在的模型把这场会议重新转写一遍"),
                      onClick: D[6] || (D[6] = (M) => te("reprocess"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(f.value === "reprocess" ? "ri-loader-4-line spin" : "ri-refresh-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(d.$t("用当前模型重新转写")),
                        1
                        /* TEXT */
                      )
                    ], 8, Ad)) : e.createCommentVNode("v-if", !0)
                  ]),
                  r.value.files.length ? (e.openBlock(), e.createElementBlock("div", jd, [
                    e.createElementVNode("table", Ld, [
                      e.createElementVNode("thead", null, [
                        e.createElementVNode("tr", null, [
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(d.$t("文件")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(d.$t("类型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            Fd,
                            e.toDisplayString(d.$t("大小")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(d.$t("上传时间")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(d.$t("操作")),
                            1
                            /* TEXT */
                          )
                        ])
                      ]),
                      e.createElementVNode("tbody", null, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(r.value.files, (M) => (e.openBlock(), e.createElementBlock("tr", {
                            key: M.id
                          }, [
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(M.name),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(e.unref(zt)[M.kind] || M.kind),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              Pd,
                              e.toDisplayString(e.unref(Vl)(M.size)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(e.unref(ze)(M.uploadedAt)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", null, [
                              M.path ? (e.openBlock(), e.createElementBlock("button", {
                                key: 0,
                                type: "button",
                                class: "ss-link",
                                disabled: !!f.value,
                                "data-test": `mm-file-export-${M.id}`,
                                onClick: (ae) => Ee(M.id)
                              }, e.toDisplayString(d.$t("导出")), 9, Ud)) : (e.openBlock(), e.createElementBlock("span", Od, "-"))
                            ])
                          ]))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    zd,
                    e.toDisplayString(d.$t("还没有上传文件")),
                    1
                    /* TEXT */
                  )),
                  e.createElementVNode("div", Rd, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(d.$t("处理记录")),
                      1
                      /* TEXT */
                    ),
                    r.value.process ? (e.openBlock(), e.createElementBlock("span", qd, [
                      e.createTextVNode(
                        e.toDisplayString(d.$t("{stage} · {p}%", { stage: e.unref(Je)[r.value.process.stage], p: Math.round(r.value.process.progress || 0) })),
                        1
                        /* TEXT */
                      ),
                      r.value.process.finishedAt ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createTextVNode(
                            " · " + e.toDisplayString(d.$t("完成于 {t}", { t: e.unref(ze)(r.value.process.finishedAt) })),
                            1
                            /* TEXT */
                          )
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : e.createCommentVNode("v-if", !0)
                    ])) : e.createCommentVNode("v-if", !0),
                    D[18] || (D[18] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    o.value.my.isHost && o.value.projectStatus === "active" && r.value.status === "failed" ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm primary",
                      disabled: !!f.value,
                      "data-test": "mm-files-retry",
                      onClick: D[7] || (D[7] = (M) => te("retry"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(f.value === "retry" ? "ri-loader-4-line spin" : "ri-restart-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(d.$t("重试")),
                        1
                        /* TEXT */
                      )
                    ], 8, Kd)) : e.createCommentVNode("v-if", !0)
                  ]),
                  r.value.process?.error ? (e.openBlock(), e.createElementBlock("p", Hd, [
                    D[19] || (D[19] = e.createElementVNode(
                      "i",
                      { class: "ri-error-warning-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(r.value.process.error),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0),
                  r.value.process?.log?.length ? (e.openBlock(), e.createElementBlock("ol", Gd, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(r.value.process.log, (M, ae) => (e.openBlock(), e.createElementBlock("li", { key: ae }, [
                        e.createElementVNode(
                          "time",
                          null,
                          e.toDisplayString(e.unref(ze)(M.at)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(M.text),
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
                    e.toDisplayString(d.$t("还没有处理记录")),
                    1
                    /* TEXT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : y.value === "plan" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 4 },
                [
                  e.createCommentVNode(" 执行方案 "),
                  e.createVNode(fc, {
                    detail: o.value,
                    onChanged: re
                  }, null, 8, ["detail"])
                ],
                2112
                /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
              )) : y.value === "tasks" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 5 },
                [
                  e.createCommentVNode(" 关联任务 "),
                  o.value.tasks.length ? (e.openBlock(), e.createElementBlock("ul", Jd, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(o.value.tasks, (M) => (e.openBlock(), e.createElementBlock("li", {
                        key: M.id,
                        onClick: (ae) => e.unref(Be)({ kind: "task", id: M.id })
                      }, [
                        e.createElementVNode("div", Zd, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(M.title),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(M.deptName) + " · " + e.toDisplayString(M.assigneeName) + " · " + e.toDisplayString(d.$t("截止 {d}", { d: M.due })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("span", Xd, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass({ bad: M.overdue }),
                              style: e.normalizeStyle({ width: `${Math.max(0, Math.min(100, M.percent || 0))}%` })
                            },
                            null,
                            6
                            /* CLASS, STYLE */
                          )
                        ]),
                        e.createElementVNode(
                          "small",
                          xd,
                          e.toDisplayString(Math.round(M.percent || 0)) + "%",
                          1
                          /* TEXT */
                        ),
                        M.overdue ? (e.openBlock(), e.createElementBlock(
                          "span",
                          em,
                          e.toDisplayString(d.$t("逾期 {n} 天", { n: M.overdueDays })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode(
                          "span",
                          {
                            class: e.normalizeClass(["ss-chip", H(M)])
                          },
                          e.toDisplayString(e.unref(_t)(M.objection) || e.unref(et)[M.status]),
                          3
                          /* TEXT, CLASS */
                        ),
                        D[20] || (D[20] = e.createElementVNode(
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
                    e.toDisplayString(d.$t("这场会议还没有派发任务")),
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
              e.createVNode(Us, {
                detail: o.value,
                onChanged: re
              }, null, 8, ["detail"]),
              e.createElementVNode("section", lm, [
                e.createElementVNode("h5", null, [
                  e.createTextVNode(
                    e.toDisplayString(d.$t("参会人")) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(r.value.attendeeIds.length),
                    1
                    /* TEXT */
                  ),
                  Z.value ? (e.openBlock(), e.createElementBlock(
                    "small",
                    nm,
                    " · " + e.toDisplayString(Z.value),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", am, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(r.value.attendeeIds, (M) => (e.openBlock(), e.createElementBlock("span", {
                      key: M,
                      class: e.normalizeClass(["mm-av", { host: M === r.value.hostId }]),
                      style: e.normalizeStyle({ background: e.unref(ge)(h(M)).color }),
                      title: M === r.value.hostId ? d.$t("{name}（主持人）", { name: h(M) }) : h(M)
                    }, e.toDisplayString(e.unref(ge)(h(M)).text), 15, om))),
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
}), rm = /* @__PURE__ */ me(sm, [["__scopeId", "data-v-c389e52a"]]), im = ["aria-label"], cm = { class: "mm-cd" }, dm = { class: "mm-cd__head" }, mm = ["title"], um = { class: "mm-cd__body" }, pm = {
  key: 0,
  class: "ss-note danger"
}, vm = {
  key: 1,
  class: "ss-note warn"
}, km = { class: "ss-field" }, gm = { value: "" }, ym = ["value"], fm = { class: "ss-field" }, Nm = ["placeholder"], Vm = { class: "mm-cd__row" }, Em = { class: "ss-field" }, $m = { class: "ss-field" }, bm = {
  class: "mm-cd__seg",
  role: "radiogroup"
}, hm = ["aria-checked", "data-test", "onClick"], _m = { class: "ss-field" }, Bm = { class: "ss-muted" }, Sm = { class: "ss-field" }, Dm = { class: "ss-muted" }, wm = {
  key: 0,
  class: "mm-cd__chips"
}, Cm = ["title", "onClick"], Tm = { class: "mm-cd__picker" }, Im = { class: "mm-cd__search" }, Mm = ["placeholder"], Am = { class: "mm-cd__groups" }, zm = { class: "mm-cd__ghead" }, jm = ["onClick"], Lm = ["data-test"], Fm = ["checked", "disabled", "onChange"], Pm = {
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
  setup(n, { emit: u }) {
    const l = n, m = u, N = ["offline", "tencent", "zoom"], s = Ve.useNotificationStore(), a = e.ref([]), o = e.ref({ depts: [], people: [] }), c = e.ref(!1), f = e.ref(""), y = e.ref(""), v = e.ref(!1), i = e.ref(""), E = e.ref(/* @__PURE__ */ new Set());
    function _() {
      const C = /* @__PURE__ */ new Date();
      return C.setMinutes(0, 0, 0), C.setHours(C.getHours() + 1), C.getTime();
    }
    const k = e.reactive({
      projectId: l.projectId || "",
      title: "",
      time: fl(_()),
      source: "offline",
      hostId: de.value?.me?.person?.id || ""
    }), r = e.computed(() => Wt(o.value, i.value)), $ = e.computed(() => {
      const C = new Set(E.value);
      return k.hostId && C.add(k.hostId), o.value.people.filter((F) => C.has(F.id));
    }), I = e.computed(() => $.value.length);
    function O(C) {
      if (C === k.hostId) return;
      const F = new Set(E.value);
      F.has(C) ? F.delete(C) : F.add(C), E.value = F;
    }
    function T(C) {
      const F = new Set(E.value), V = C.every((h) => F.has(h.id));
      for (const h of C)
        h.id !== k.hostId && (V ? F.delete(h.id) : F.add(h.id));
      E.value = F;
    }
    function L() {
      v.value || m("close");
    }
    function A(C) {
      C.key === "Escape" && L();
    }
    async function W() {
      if (v.value) return;
      y.value = "";
      const C = Nl(k.time);
      if (!k.projectId) {
        y.value = t.t("请选择所属项目");
        return;
      }
      if (!k.title.trim()) {
        y.value = t.t("请填写会议主题");
        return;
      }
      if (!Number.isFinite(C)) {
        y.value = t.t("请填写会议时间");
        return;
      }
      if (!k.hostId) {
        y.value = t.t("请选择主持人");
        return;
      }
      const F = [.../* @__PURE__ */ new Set([k.hostId, ...E.value])];
      if (F.length < 2) {
        y.value = t.t("请至少再选一位参会人");
        return;
      }
      v.value = !0;
      try {
        const V = await X("meeting.create", {
          projectId: k.projectId,
          title: k.title.trim(),
          time: C,
          source: k.source,
          hostId: k.hostId,
          attendeeIds: F
        });
        s.success(t.t("会议已创建，下一步上传会议文件")), m("created", V.id);
      } catch (V) {
        y.value = le.errorMessage(V);
      } finally {
        v.value = !1;
      }
    }
    return e.onMounted(async () => {
      document.addEventListener("keydown", A);
      try {
        const [C, F] = await Promise.all([
          X("project.list", { status: "active" }),
          qe()
        ]);
        a.value = (Array.isArray(C) ? C : []).filter((V) => !V.status || V.status === "active"), o.value = F, !k.projectId && a.value.length === 1 && (k.projectId = a.value[0].id);
      } catch (C) {
        f.value = le.errorMessage(C);
      } finally {
        c.value = !0;
      }
    }), e.onBeforeUnmount(() => document.removeEventListener("keydown", A)), (C, F) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode("div", {
        class: "mm-dialog-overlay",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": C.$t("创建会议"),
        "data-test": "mm-create-dialog",
        onClick: e.withModifiers(L, ["self"])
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
              onClick: L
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
            f.value ? (e.openBlock(), e.createElementBlock("p", pm, [
              F[6] || (F[6] = e.createElementVNode(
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
            ])) : c.value && !a.value.length ? (e.openBlock(), e.createElementBlock("p", vm, [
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
                  "onUpdate:modelValue": F[0] || (F[0] = (V) => k.projectId = V),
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
                    e.renderList(a.value, (V) => (e.openBlock(), e.createElementBlock("option", {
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
                [e.vModelSelect, k.projectId]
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
                "onUpdate:modelValue": F[1] || (F[1] = (V) => k.title = V),
                type: "text",
                maxlength: "80",
                placeholder: C.$t("例如：A2 量产导入第 5 次周例会"),
                "data-test": "mm-create-title"
              }, null, 8, Nm), [
                [e.vModelText, k.title]
              ])
            ]),
            e.createElementVNode("div", Vm, [
              e.createElementVNode("label", Em, [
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
                    "onUpdate:modelValue": F[2] || (F[2] = (V) => k.time = V),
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
              e.createElementVNode("div", $m, [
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
                    e.renderList(N, (V) => e.createElementVNode("button", {
                      key: V,
                      type: "button",
                      role: "radio",
                      "aria-checked": k.source === V,
                      class: e.normalizeClass({ on: k.source === V }),
                      "data-test": `mm-create-source-${V}`,
                      onClick: (h) => k.source = V
                    }, e.toDisplayString(e.unref(ft)[V]), 11, hm)),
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
              e.createVNode(nt, {
                modelValue: k.hostId,
                "onUpdate:modelValue": F[3] || (F[3] = (V) => k.hostId = V),
                people: o.value,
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
                  Dm,
                  e.toDisplayString(C.$t("已选 {n} 人（主持人自动参会）", { n: I.value })),
                  1
                  /* TEXT */
                )
              ]),
              $.value.length ? (e.openBlock(), e.createElementBlock("div", wm, [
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
                    V.id !== k.hostId ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      title: C.$t("移除"),
                      onClick: (h) => O(V.id)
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
                    "onUpdate:modelValue": F[4] || (F[4] = (V) => i.value = V),
                    type: "search",
                    placeholder: C.$t("搜索姓名、职务"),
                    "data-test": "mm-create-search"
                  }, null, 8, Mm), [
                    [e.vModelText, i.value]
                  ])
                ]),
                e.createElementVNode("div", Am, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(r.value, (V) => (e.openBlock(), e.createElementBlock("div", {
                      key: V.id,
                      class: "mm-cd__group"
                    }, [
                      e.createElementVNode("div", zm, [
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
                          onClick: (h) => T(V.people)
                        }, e.toDisplayString(V.people.every((h) => E.value.has(h.id)) ? C.$t("取消全选") : C.$t("全选")), 9, jm)
                      ]),
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(V.people, (h) => (e.openBlock(), e.createElementBlock("label", {
                          key: h.id,
                          class: "mm-cd__person",
                          "data-test": `mm-create-person-${h.id}`
                        }, [
                          e.createElementVNode("input", {
                            type: "checkbox",
                            checked: E.value.has(h.id) || h.id === k.hostId,
                            disabled: h.id === k.hostId,
                            onChange: (w) => O(h.id)
                          }, null, 40, Fm),
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(ge)(h.name).color })
                            },
                            e.toDisplayString(e.unref(ge)(h.name).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(h.name),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(h.title || ""),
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
                  c.value && !r.value.length ? (e.openBlock(), e.createElementBlock(
                    "p",
                    Pm,
                    e.toDisplayString(i.value.trim() ? C.$t("没有找到这个人") : C.$t("组织里还没有人员")),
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
            y.value ? (e.openBlock(), e.createElementBlock("p", Om, [
              F[16] || (F[16] = e.createElementVNode(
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
                onClick: L
              },
              e.toDisplayString(C.$t("取消")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: v.value,
              "data-test": "mm-create-submit",
              onClick: W
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(v.value ? "ri-loader-4-line spin" : "ri-add-line")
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
}), tl = /* @__PURE__ */ me(Hm, [["__scopeId", "data-v-b8a4a4be"]]), Wm = {
  class: "mm-meetings",
  "data-test": "mm-meetings"
}, Gm = { class: "mm-meetings__head" }, Ym = { class: "mm-search" }, Jm = ["placeholder"], Qm = {
  key: 0,
  class: "ss-note danger"
}, Zm = { class: "mm-meetings__grid" }, Xm = { class: "mm-mlist" }, xm = { class: "mm-chips" }, eu = ["data-test", "onClick"], tu = {
  key: 0,
  class: "mm-mlist__state"
}, lu = {
  key: 1,
  class: "mm-mlist__empty"
}, nu = {
  key: 0,
  class: "mm-mlist__group"
}, au = ["data-test", "onClick", "onKeydown"], ou = { class: "mm-mcard__title" }, su = { class: "mm-mcard__name" }, ru = ["title"], iu = ["disabled", "title", "aria-label", "data-test", "onClick"], cu = { class: "mm-mcard__meta" }, du = {
  key: 1,
  class: "mm-placeholder"
}, mu = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingsTab",
  emits: ["role"],
  setup(n, { expose: u, emit: l }) {
    const m = [
      { key: "all", title: t.t("全部") },
      { key: "todo", title: t.t("待我处理") },
      { key: "processing", title: t.t("处理中") },
      { key: "final", title: t.t("已定稿") }
    ], N = l, s = Ve.useNotificationStore(), a = e.ref("all"), o = e.ref(""), c = e.ref(!1), f = e.ref(""), y = e.ref(""), v = e.ref(!1), i = e.ref(gt.value), E = e.ref(null), _ = e.ref(null), k = e.reactive({ all: [], todo: [], processing: [], final: [] }), r = e.computed(() => ({ all: k.all.length, todo: k.todo.length, processing: k.processing.length, final: k.final.length })), $ = e.computed(() => k[a.value]), I = e.computed(() => [
      { key: "mine", title: t.t("需要我处理"), items: $.value.filter((w) => w.needsMe) },
      { key: "other", title: t.t("其他"), items: $.value.filter((w) => !w.needsMe) }
    ]);
    let O = 0, T = "";
    async function L() {
      const w = ++O;
      c.value = !0;
      try {
        const Z = o.value.trim(), K = await Promise.all(m.map((g) => X("meeting.list", { filter: g.key, ...Z ? { q: Z } : {} })));
        if (w !== O) return;
        m.forEach((g, p) => {
          k[g.key] = Array.isArray(K[p]) ? K[p] : [];
        }), y.value = "";
        const B = !k.all.some((g) => g.id === i.value) && !Z && i.value !== T;
        if (!i.value || B) {
          const g = k.all.find((p) => p.needsMe) || k.all[0];
          g ? W(g.id) : i.value = "";
        }
      } catch (Z) {
        w === O && (y.value = le.errorMessage(Z));
      } finally {
        w === O && (c.value = !1);
      }
    }
    async function A() {
      await Promise.all([L(), _.value?.refresh?.()]);
    }
    function W(w) {
      w !== i.value && (E.value = null), i.value = w, gt.value = w;
    }
    e.watch(i, (w) => {
      w || N("role", "");
    });
    function C(w) {
      v.value = !1, a.value = "all", o.value = "", W(w), L();
    }
    async function F(w) {
      if (f.value) return;
      const Z = w.taskCount ? t.t("确定删除会议「{title}」？该会议的文件、纪要以及关联的 {n} 项任务和通知都会一并删除，无法恢复。", { title: w.title, n: w.taskCount }) : t.t("确定删除会议「{title}」？该会议的文件、纪要和相关通知都会一并删除，无法恢复。", { title: w.title });
      if (window.confirm(Z)) {
        f.value = w.id;
        try {
          await X("meeting.delete", { id: w.id }), i.value === w.id && (i.value = "", gt.value = ""), T === w.id && (T = ""), s.success(t.t("已删除会议")), await Promise.all([L(), be().catch(() => {
          })]);
        } catch (K) {
          const B = le.errorMessage(K);
          y.value = B, s.error(B);
        } finally {
          f.value = "";
        }
      }
    }
    function V() {
      const w = Me.value;
      w.tab !== "meetings" || !w.link || w.link.kind !== "meeting" && w.link.kind !== "meeting_plan" || (k.all.some((Z) => Z.id === w.link.id) || (a.value = "all", o.value = ""), T = w.link.id, W(w.link.id), E.value = { tab: w.link.kind === "meeting_plan" ? "plan" : void 0, anchor: w.link.anchor, seq: w.seq });
    }
    e.watch(() => Me.value.seq, V);
    let h = null;
    return e.watch(o, () => {
      h && clearTimeout(h), h = setTimeout(() => {
        h = null, L();
      }, 250);
    }), e.onMounted(() => {
      V(), Et.value && (Et.value = !1, v.value = !0), L();
    }), e.onBeforeUnmount(() => {
      h && clearTimeout(h);
    }), u({ refresh: A }), (w, Z) => (e.openBlock(), e.createElementBlock("div", Wm, [
      e.createElementVNode("header", Gm, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(w.$t("会议")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(w.$t("上传会议文件后自动转写、识别发言人、整理纪要")),
          1
          /* TEXT */
        ),
        Z[7] || (Z[7] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", Ym, [
          Z[5] || (Z[5] = e.createElementVNode(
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
            "onUpdate:modelValue": Z[0] || (Z[0] = (K) => o.value = K),
            type: "search",
            placeholder: w.$t("搜索会议、项目"),
            "data-test": "mm-meeting-search"
          }, null, 8, Jm), [
            [e.vModelText, o.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "mm-btn primary",
          "data-test": "mm-meeting-create",
          onClick: Z[1] || (Z[1] = (K) => v.value = !0)
        }, [
          Z[6] || (Z[6] = e.createElementVNode(
            "i",
            { class: "ri-add-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(w.$t("创建会议")),
            1
            /* TEXT */
          )
        ])
      ]),
      y.value ? (e.openBlock(), e.createElementBlock("p", Qm, [
        Z[8] || (Z[8] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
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
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-link",
            onClick: A
          },
          e.toDisplayString(w.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", Zm, [
        e.createElementVNode("aside", Xm, [
          e.createElementVNode("div", xm, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(m, (K) => e.createElementVNode("button", {
                key: K.key,
                type: "button",
                class: e.normalizeClass(["mm-chip", { on: a.value === K.key }]),
                "data-test": `mm-meeting-filter-${K.key}`,
                onClick: (B) => a.value = K.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(K.title) + " ",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(r.value[K.key]),
                  1
                  /* TEXT */
                )
              ], 10, eu)),
              64
              /* STABLE_FRAGMENT */
            ))
          ]),
          c.value && !k.all.length ? (e.openBlock(), e.createElementBlock("p", tu, [
            Z[9] || (Z[9] = e.createElementVNode(
              "i",
              { class: "ri-loader-4-line spin" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(w.$t("正在加载会议…")),
              1
              /* TEXT */
            )
          ])) : $.value.length ? (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            { key: 2 },
            e.renderList(I.value, (K) => (e.openBlock(), e.createElementBlock(
              e.Fragment,
              {
                key: K.key
              },
              [
                K.items.length ? (e.openBlock(), e.createElementBlock("div", nu, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(K.title),
                    1
                    /* TEXT */
                  ),
                  Z[10] || (Z[10] = e.createElementVNode(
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
                  e.renderList(K.items, (B) => (e.openBlock(), e.createElementBlock("div", {
                    key: B.id,
                    role: "button",
                    tabindex: "0",
                    class: e.normalizeClass(["mm-mcard", { on: B.id === i.value }]),
                    "data-test": `mm-meeting-${B.id}`,
                    onClick: (g) => W(B.id),
                    onKeydown: [
                      e.withKeys(e.withModifiers((g) => W(B.id), ["self"]), ["enter"]),
                      e.withKeys(e.withModifiers((g) => W(B.id), ["self", "prevent"]), ["space"])
                    ]
                  }, [
                    e.createElementVNode("span", ou, [
                      e.createElementVNode(
                        "span",
                        su,
                        e.toDisplayString(B.title),
                        1
                        /* TEXT */
                      ),
                      B.needsMe ? (e.openBlock(), e.createElementBlock("i", {
                        key: 0,
                        class: "mm-mcard__dot",
                        title: w.$t("需要我处理")
                      }, null, 8, ru)) : e.createCommentVNode("v-if", !0),
                      B.canDelete !== !1 ? (e.openBlock(), e.createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: "mm-mcard__del",
                        disabled: f.value === B.id,
                        title: w.$t("删除会议"),
                        "aria-label": w.$t("删除会议"),
                        "data-test": `mm-meeting-delete-${B.id}`,
                        onClick: e.withModifiers((g) => F(B), ["stop"])
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(f.value === B.id ? "ri-loader-4-line spin" : "ri-delete-bin-line"),
                            "aria-hidden": "true"
                          },
                          null,
                          2
                          /* CLASS */
                        )
                      ], 8, iu)) : e.createCommentVNode("v-if", !0)
                    ]),
                    e.createElementVNode("span", cu, [
                      e.createElementVNode(
                        "small",
                        null,
                        e.toDisplayString(B.projectName) + " · " + e.toDisplayString(e.unref(Gt)(B.time)),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "span",
                        {
                          class: e.normalizeClass(["mm-tag", e.unref(St)[B.status]])
                        },
                        e.toDisplayString(B.confirmText || e.unref(pt)[B.status]),
                        3
                        /* TEXT, CLASS */
                      )
                    ])
                  ], 42, au))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ],
              64
              /* STABLE_FRAGMENT */
            ))),
            128
            /* KEYED_FRAGMENT */
          )) : (e.openBlock(), e.createElementBlock("div", lu, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(o.value.trim() ? w.$t("没有找到匹配的会议") : a.value === "all" ? w.$t("还没有参加过会议") : w.$t("这个筛选下没有会议")),
              1
              /* TEXT */
            ),
            a.value === "all" && !o.value.trim() ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-link",
                onClick: Z[2] || (Z[2] = (K) => v.value = !0)
              },
              e.toDisplayString(w.$t("新建会议")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]))
        ]),
        i.value ? (e.openBlock(), e.createBlock(rm, {
          key: i.value,
          ref_key: "detailRef",
          ref: _,
          "meeting-id": i.value,
          focus: E.value,
          onChanged: L,
          onRole: Z[3] || (Z[3] = (K) => N("role", K))
        }, null, 8, ["meeting-id", "focus"])) : (e.openBlock(), e.createElementBlock("section", du, [
          Z[11] || (Z[11] = e.createElementVNode(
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
            e.toDisplayString(k.all.length ? w.$t("选择左侧的会议查看详情") : w.$t("新建一场会议，上传录音或文字记录后自动整理纪要")),
            1
            /* TEXT */
          )
        ]))
      ]),
      v.value ? (e.openBlock(), e.createBlock(tl, {
        key: 1,
        onClose: Z[4] || (Z[4] = (K) => v.value = !1),
        onCreated: C
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), uu = /* @__PURE__ */ me(mu, [["__scopeId", "data-v-505d9adc"]]), pu = ["title"], vu = { class: "mm-pc__name" }, ku = { class: "mm-pc__dept" }, gu = /* @__PURE__ */ e.defineComponent({
  __name: "PersonChip",
  props: {
    name: {},
    dept: {},
    plain: { type: Boolean }
  },
  setup(n) {
    const u = n, l = e.computed(() => ge(u.name));
    return (m, N) => (e.openBlock(), e.createElementBlock("span", {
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
          N[0] || (N[0] = e.createElementVNode(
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
}), Ze = /* @__PURE__ */ me(gu, [["__scopeId", "data-v-4f4c03f2"]]), yu = { class: "mm-tt" }, fu = {
  class: "mm-tt__head",
  "aria-hidden": "true"
}, Nu = {
  key: 0,
  class: "mm-tt__empty"
}, Vu = { class: "mm-tt__group" }, Eu = ["data-test", "onClick"], $u = ["data-test", "onClick"], bu = { class: "mm-tt__title" }, hu = { key: 0 }, _u = { class: "mm-tt__prog" }, Bu = /* @__PURE__ */ e.defineComponent({
  __name: "TaskTable",
  props: {
    tasks: {},
    groupBy: { default: "status" },
    selectedId: { default: "" },
    showProject: { type: Boolean, default: !1 },
    emptyText: { default: "" }
  },
  emits: ["select"],
  setup(n, { emit: u }) {
    const l = n, m = u, N = e.computed(() => Fl(l.tasks, l.groupBy)), s = e.reactive({}), a = (c) => (c.key in s ? s[c.key] : c.collapsedByDefault) && !(l.selectedId && c.tasks.some((f) => f.id === l.selectedId) && !(c.key in s));
    function o(c) {
      s[c.key] = !a(c);
    }
    return (c, f) => (e.openBlock(), e.createElementBlock("div", yu, [
      e.createElementVNode("div", fu, [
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
      N.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
        "p",
        Nu,
        e.toDisplayString(n.emptyText || c.$t("没有任务")),
        1
        /* TEXT */
      )),
      (e.openBlock(!0), e.createElementBlock(
        e.Fragment,
        null,
        e.renderList(N.value, (y) => (e.openBlock(), e.createElementBlock(
          e.Fragment,
          {
            key: y.key
          },
          [
            e.createElementVNode("div", Vu, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(y.title) + " · " + e.toDisplayString(y.tasks.length),
                1
                /* TEXT */
              ),
              y.collapsedByDefault || s[y.key] ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "mm-tt__fold",
                "data-test": `mm-tt-fold-${y.key}`,
                onClick: (v) => o(y)
              }, [
                e.createTextVNode(
                  e.toDisplayString(a(y) ? c.$t("展开") : c.$t("收起")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(a(y) ? "ri-arrow-down-s-line" : "ri-arrow-up-s-line"),
                    "aria-hidden": "true"
                  },
                  null,
                  2
                  /* CLASS */
                )
              ], 8, Eu)) : e.createCommentVNode("v-if", !0)
            ]),
            a(y) ? e.createCommentVNode("v-if", !0) : (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              e.renderList(y.tasks, (v) => (e.openBlock(), e.createElementBlock("button", {
                key: v.id,
                type: "button",
                class: e.normalizeClass(["mm-tt__row", { on: v.id === n.selectedId, ended: v.status === "done" || v.status === "cancelled" }]),
                "data-test": `mm-task-row-${v.id}`,
                onClick: (i) => m("select", v)
              }, [
                e.createElementVNode("span", bu, [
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
                    e.toDisplayString(n.showProject ? `${v.projectName} · ${v.meetingTitle}` : v.meetingTitle),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("span", null, [
                  e.createVNode(Ze, {
                    name: v.assigneeName,
                    dept: v.deptName
                  }, null, 8, ["name", "dept"])
                ]),
                e.createElementVNode(
                  "span",
                  {
                    class: e.normalizeClass(["mm-tt__due", { bad: v.overdue }])
                  },
                  [
                    e.createTextVNode(
                      e.toDisplayString(e.unref(Bt)(v.due)) + " ",
                      1
                      /* TEXT */
                    ),
                    v.overdue && v.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                      "small",
                      hu,
                      e.toDisplayString(c.$t("逾期 {n} 天", { n: v.overdueDays })),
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
                      class: e.normalizeClass(["mm-bar", { bad: v.overdue }])
                    },
                    [
                      e.createElementVNode(
                        "b",
                        {
                          style: e.normalizeStyle({ width: `${e.unref(Le)(v.percent)}%` })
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
                    e.toDisplayString(e.unref(Le)(v.percent)) + "%",
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("span", null, [
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["mm-tag", e.unref(Qt)(v)])
                    },
                    e.toDisplayString(e.unref(zl)(v)),
                    3
                    /* TEXT, CLASS */
                  )
                ])
              ], 10, $u))),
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
}), ll = /* @__PURE__ */ me(Bu, [["__scopeId", "data-v-f1ba1ed1"]]), Su = {
  class: "mm-ob",
  "data-test": "mm-objection-panel"
}, Du = {
  key: 0,
  class: "ss-note danger"
}, wu = { class: "mm-ob__title" }, Cu = { class: "ss-chip" }, Tu = { class: "mm-ob__sides" }, Iu = {
  class: "mm-ob__side raiser",
  "data-test": "mm-ob-raiser"
}, Mu = {
  key: 0,
  class: "strong"
}, Au = {
  class: "mm-ob__side owner",
  "data-test": "mm-ob-owner"
}, zu = {
  key: 0,
  class: "strong"
}, ju = {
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
  setup(n, { emit: u }) {
    const l = n, m = u, N = {
      review_adopt: t.t("采纳并调整"),
      review_reject: t.t("驳回并说明"),
      arb_keep: t.t("维持原方案"),
      arb_adjust: t.t("按异议调整")
    }, s = Ae.useDialog(), a = Ve.useNotificationStore(), o = e.ref(!1), c = e.ref(""), f = e.ref(""), y = e.ref(""), v = e.reactive({ title: "", standard: "", due: "" }), i = e.computed(() => He(l.task) ? l.task.objection : null), E = e.computed(() => bt(l.names, i.value?.raisedBy, l.task.assigneeName)), _ = e.computed(() => {
      const C = i.value?.review;
      return C ? C.decision === "adopt" ? t.t("已采纳") : t.t("已驳回") : t.t("待复核");
    }), k = e.computed(() => !!(l.can.review || l.can.reply || l.can.escalate || l.can.arbitrate)), r = e.computed(() => {
      const C = i.value?.stage;
      return C === "review" ? t.t("等待任务负责人 {name} 复核", { name: l.task.ownerName }) : C === "dept_reply" ? t.t("任务负责人已驳回，等待部门负责人 {name} 接受驳回或提交裁决", { name: E.value }) : C === "arbitration" ? t.t("已提交裁决，等待项目负责人裁决") : "";
    }), $ = e.computed(() => [...l.task.objectionHistory ?? []].sort((C, F) => (F.resolvedAt || F.raisedAt) - (C.resolvedAt || C.raisedAt))), I = e.computed(() => ql(l.task.events));
    e.watch(() => [l.task.id, i.value?.stage], () => {
      f.value = "", c.value = "";
    });
    function O(C) {
      Object.assign(v, Wl(l.task)), y.value = "", f.value = C;
    }
    async function T(C, F, V) {
      o.value = !0, c.value = "";
      try {
        return await X(C, F), a.success(V), f.value = "", m("changed"), !0;
      } catch (h) {
        return c.value = le.errorMessage(h), !1;
      } finally {
        o.value = !1;
      }
    }
    async function L() {
      const C = l.task.id, F = y.value.trim(), V = Hl(v, l.task);
      switch (f.value) {
        case "review_adopt":
          await T("task.objection.review", { id: C, decision: "adopt", note: F, changes: V }, t.t("已采纳，任务回到待接收，等待部门负责人重新确认"));
          break;
        case "review_reject":
          await T("task.objection.review", { id: C, decision: "reject", note: F }, t.t("已驳回，等待部门负责人回应"));
          break;
        case "arb_keep":
          await T("task.objection.arbitrate", { id: C, decision: "keep", note: F }, t.t("已裁决：维持原方案"));
          break;
        case "arb_adjust":
          await T("task.objection.arbitrate", { id: C, decision: "adjust", note: F, changes: V }, t.t("已裁决：按异议调整"));
          break;
      }
    }
    async function A(C) {
      await s.confirm(C === "accept" ? { title: t.t("接受驳回"), message: t.t("接受后异议结束，任务回到发起前的状态，按原方案执行。") } : { title: t.t("提交裁决"), message: t.t("提交后由项目负责人裁决，裁决结果为最终结果。") }) && await T("task.objection.reply", { id: l.task.id, decision: C }, C === "accept" ? t.t("已接受驳回") : t.t("已提交项目负责人裁决"));
    }
    async function W(C) {
      const F = await s.prompt({
        title: t.t("删除该任务"),
        message: t.t("删除后任务变为「已取消」（终态，结项时视同完成），并通知相关负责人。请写明原因："),
        placeholder: t.t("例如：该事项已并入其它任务"),
        confirmLabel: t.t("删除任务")
      });
      if (F === null) return;
      const V = F.trim() || t.t("删除该任务");
      C === "review" ? await T("task.objection.review", { id: l.task.id, decision: "adopt", note: V, changes: { cancel: !0 } }, t.t("任务已删除")) : await T("task.objection.arbitrate", { id: l.task.id, decision: "adjust", note: V, changes: { cancel: !0 } }, t.t("任务已删除"));
    }
    return (C, F) => (e.openBlock(), e.createElementBlock("div", Su, [
      c.value ? (e.openBlock(), e.createElementBlock("p", Du, [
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
      i.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("h4", wu, [
            e.createTextVNode(
              e.toDisplayString(C.$t("当前分歧：{t}", { t: e.unref(Nt)[i.value.target] })) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Cu,
              e.toDisplayString(i.value.kind === "change" ? C.$t("执行中申请变更") : C.$t("接收时提出异议")),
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
                    style: e.normalizeStyle({ background: e.unref(ge)(E.value).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(ge)(E.value).text),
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
                  e.toDisplayString(C.$t("部门负责人")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "p",
                null,
                e.toDisplayString(i.value.reason),
                1
                /* TEXT */
              ),
              i.value.suggestion || i.value.suggestedDue ? (e.openBlock(), e.createElementBlock("p", Mu, [
                e.createTextVNode(
                  e.toDisplayString(i.value.suggestion),
                  1
                  /* TEXT */
                ),
                i.value.suggestedDue ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(i.value.suggestion ? C.$t("，") : "") + e.toDisplayString(C.$t("建议截止调整为 {d}", { d: e.unref(Bt)(i.value.suggestedDue) })),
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
                e.toDisplayString(e.unref(xe)(i.value.raisedAt)),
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
                    style: e.normalizeStyle({ background: e.unref(ge)(n.task.ownerName).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(ge)(n.task.ownerName).text),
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
              i.value.review ? (e.openBlock(), e.createElementBlock(
                "p",
                zu,
                e.toDisplayString(i.value.review.note || "—"),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "p",
                ju,
                e.toDisplayString(C.$t("还没有复核意见")),
                1
                /* TEXT */
              )),
              i.value.review ? (e.openBlock(), e.createElementBlock(
                "time",
                Lu,
                e.toDisplayString(e.unref(xe)(i.value.review.at)),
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
                disabled: o.value,
                "data-test": "mm-ob-reject",
                onClick: F[0] || (F[0] = (V) => O("review_reject"))
              }, e.toDisplayString(C.$t("驳回并说明")), 9, Ou),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: o.value,
                "data-test": "mm-ob-adopt",
                onClick: F[1] || (F[1] = (V) => O("review_adopt"))
              }, e.toDisplayString(C.$t("采纳并调整")), 9, Ru)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: o.value,
              "data-test": "mm-ob-delete-review",
              onClick: F[2] || (F[2] = (V) => W("review"))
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
                disabled: o.value,
                "data-test": "mm-ob-accept-reject",
                onClick: F[3] || (F[3] = (V) => A("accept"))
              }, e.toDisplayString(C.$t("接受驳回")), 9, Gu)) : e.createCommentVNode("v-if", !0),
              n.can.escalate ? (e.openBlock(), e.createElementBlock("button", {
                key: 1,
                type: "button",
                class: "ss-btn primary",
                disabled: o.value,
                "data-test": "mm-ob-escalate",
                onClick: F[4] || (F[4] = (V) => A("escalate"))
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
                disabled: o.value,
                "data-test": "mm-ob-keep",
                onClick: F[5] || (F[5] = (V) => O("arb_keep"))
              }, e.toDisplayString(C.$t("维持原方案")), 9, Xu),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: o.value,
                "data-test": "mm-ob-adjust",
                onClick: F[6] || (F[6] = (V) => O("arb_adjust"))
              }, e.toDisplayString(C.$t("按异议调整")), 9, xu)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: o.value,
              "data-test": "mm-ob-delete-arbitrate",
              onClick: F[7] || (F[7] = (V) => W("arbitrate"))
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
          k.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", tp, [
            F[16] || (F[16] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(r.value),
              1
              /* TEXT */
            )
          ])),
          e.createCommentVNode(" 复核 / 裁决的说明与调整内容 "),
          f.value ? (e.openBlock(), e.createElementBlock("section", lp, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(N[f.value]),
              1
              /* TEXT */
            ),
            f.value === "review_adopt" || f.value === "arb_adjust" ? (e.openBlock(), e.createElementBlock(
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
                      "onUpdate:modelValue": F[8] || (F[8] = (V) => v.title = V),
                      type: "text",
                      "data-test": "mm-ob-title"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, v.title]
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
                      "onUpdate:modelValue": F[9] || (F[9] = (V) => v.standard = V),
                      rows: "2"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, v.standard]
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
                      "onUpdate:modelValue": F[10] || (F[10] = (V) => v.due = V),
                      type: "date",
                      "data-test": "mm-ob-due"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, v.due]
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
                e.toDisplayString(f.value === "review_reject" ? C.$t("驳回理由") : C.$t("说明（可选）")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": F[11] || (F[11] = (V) => y.value = V),
                rows: "3",
                placeholder: f.value === "review_reject" ? C.$t("写明为什么维持原方案，部门负责人会看到") : "",
                "data-test": "mm-ob-note"
              }, null, 8, ip), [
                [e.vModelText, y.value]
              ])
            ]),
            e.createElementVNode("div", cp, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary sm",
                disabled: o.value || f.value === "review_reject" && !y.value.trim(),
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
                  onClick: F[12] || (F[12] = (V) => f.value = "")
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
                e.toDisplayString(e.unref(Kl)(V.outcome)),
                3
                /* TEXT, CLASS */
              ),
              e.createElementVNode(
                "time",
                null,
                e.toDisplayString(e.unref(xe)(V.resolvedAt || V.raisedAt)),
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
        I.value.length ? (e.openBlock(), e.createElementBlock("ol", gp, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(I.value, (V, h) => (e.openBlock(), e.createElementBlock("li", { key: h }, [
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
                    " " + e.toDisplayString(e.unref(Rl)(V)),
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
                  e.toDisplayString(e.unref(xe)(V.at)),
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
}), fp = /* @__PURE__ */ me(yp, [["__scopeId", "data-v-16692f6c"]]), Np = ["aria-label"], Vp = ["aria-label"], Ep = {
  key: 0,
  class: "mm-td__loading"
}, $p = {
  key: 1,
  class: "ss-note danger"
}, bp = { class: "mm-td__head" }, hp = { class: "mm-td__meta" }, _p = {
  class: "mm-td__tabs",
  role: "tablist"
}, Bp = ["aria-selected", "data-test", "onClick"], Sp = ["aria-label"], Dp = { class: "mm-td__body" }, wp = {
  key: 0,
  class: "mm-td__dl"
}, Cp = { class: "pre" }, Tp = { class: "pre" }, Ip = { class: "mm-td__prog" }, Mp = { class: "mm-td__log" }, Ap = {
  key: 0,
  class: "ss-empty"
}, zp = {
  key: 1,
  class: "mm-tl"
}, jp = {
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
  setup(n, { emit: u }) {
    const l = n, m = u, N = [
      { key: "detail", title: t.t("详情") },
      { key: "progress", title: t.t("进度记录") },
      { key: "objection", title: t.t("异议与变更") }
    ], s = Ve.useNotificationStore(), a = e.ref(null), o = e.ref(!1), c = e.ref(!1), f = e.ref(""), y = e.ref("detail"), v = e.ref(""), i = e.reactive({ percent: 0, note: "" }), E = e.ref(""), _ = e.reactive({ target: "time", reason: "", suggestion: "", suggestedDue: "" }), k = e.computed(() => a.value?.task ?? null), r = e.computed(() => a.value?.can ?? {}), $ = e.computed(() => !!k.value && He(k.value)), I = e.computed(() => !!(r.value.accept || r.value.object || r.value.progress || r.value.complete || r.value.change)), O = e.computed(() => [...k.value?.progressLog ?? []].sort((g, p) => p.at - g.at)), T = e.computed(() => r.value.object ? t.t("提出异议") : t.t("申请变更")), L = (g) => g === "done" ? "ok" : g === "in_progress" ? "brand" : g === "to_accept" ? "warn" : "";
    let A = 0, W = !1;
    e.onBeforeUnmount(() => {
      W = !0;
    });
    async function C(g) {
      const p = l.taskId;
      if (!p) return;
      const b = ++A;
      o.value = !0, f.value = "";
      try {
        const H = await X("task.get", { id: p });
        if (W || b !== A || p !== l.taskId) return;
        a.value = H, m("role", Yl(H.task, de.value?.me.person?.id, H.project?.ownerId, H.can)), g && (y.value = Gl(H.task, H.can), v.value = "");
      } catch (H) {
        if (W || b !== A) return;
        f.value = le.errorMessage(H), g && (a.value = null);
      } finally {
        !W && b === A && (o.value = !1);
      }
    }
    e.watch(() => l.taskId, () => {
      a.value = null, v.value = "", f.value = "", C(!0);
    }, { immediate: !0 }), e.watch(() => l.refreshSeq, () => {
      C(!1);
    });
    function F(g) {
      const p = k.value;
      p && (g === "progress" && Object.assign(i, { percent: Le(p.percent), note: "" }), g === "complete" && (E.value = ""), g === "raise" && Object.assign(_, { target: "time", reason: "", suggestion: "", suggestedDue: "" }), v.value = g);
    }
    async function V(g, p, b) {
      if (c.value) return;
      const H = l.taskId;
      c.value = !0, f.value = "";
      try {
        if (await X(g, p), W) return;
        s.success(b), v.value = "", l.taskId === H ? await h() : m("changed");
      } catch (S) {
        !W && l.taskId === H && (f.value = le.errorMessage(S));
      } finally {
        W || (c.value = !1);
      }
    }
    async function h() {
      await C(!1), m("changed");
    }
    function w() {
      return V("task.accept", { id: l.taskId }, t.t("已接收任务"));
    }
    function Z() {
      const g = Math.max(0, Math.min(100, Math.round(Number(i.percent) || 0)));
      return V("task.progress", { id: l.taskId, percent: g, note: i.note.trim(), status: "in_progress" }, t.t("进度已更新"));
    }
    function K() {
      return V("task.complete", { id: l.taskId, note: E.value.trim() || void 0 }, t.t("已标记完成，已通知任务负责人"));
    }
    function B() {
      const g = {
        id: l.taskId,
        target: _.target,
        reason: _.reason.trim(),
        suggestion: _.suggestion.trim()
      };
      return _.target === "time" && _.suggestedDue && (g.suggestedDue = _.suggestedDue), V("task.objection.raise", g, t.t("已提交，等待任务负责人复核")).then(() => {
        f.value || (y.value = "objection");
      });
    }
    return (g, p) => (e.openBlock(), e.createElementBlock("aside", {
      class: "mm-td",
      "aria-label": g.$t("任务详情"),
      "data-test": "mm-task-detail"
    }, [
      e.createElementVNode("button", {
        type: "button",
        class: "mm-td__close",
        "aria-label": g.$t("关闭"),
        "data-test": "mm-task-detail-close",
        onClick: p[0] || (p[0] = (b) => m("close"))
      }, [...p[18] || (p[18] = [
        e.createElementVNode(
          "i",
          { class: "ri-close-line" },
          null,
          -1
          /* CACHED */
        )
      ])], 8, Vp),
      o.value && !a.value ? (e.openBlock(), e.createElementBlock("p", Ep, [
        p[19] || (p[19] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(g.$t("加载中…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      f.value ? (e.openBlock(), e.createElementBlock("p", $p, [
        p[20] || (p[20] = e.createElementVNode(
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
      a.value && k.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createElementVNode("header", bp, [
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["mm-tag", e.unref(Qt)(k.value)]),
                "data-test": "mm-task-status"
              },
              e.toDisplayString(e.unref(jl)(k.value)),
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
            e.createElementVNode("p", hp, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(k.value.deptName) + " · " + e.toDisplayString(k.value.assigneeName),
                1
                /* TEXT */
              ),
              p[21] || (p[21] = e.createElementVNode(
                "i",
                { "aria-hidden": "true" },
                "|",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(g.$t("任务负责人 {name}", { name: k.value.ownerName })),
                1
                /* TEXT */
              ),
              p[22] || (p[22] = e.createElementVNode(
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
                    e.toDisplayString(g.$t("截止 {d}", { d: e.unref(Bt)(k.value.due) })),
                    1
                    /* TEXT */
                  ),
                  $.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(g.$t("（处理期间照常计时）")),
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
                        " · " + e.toDisplayString(g.$t("逾期 {n} 天", { n: k.value.overdueDays })),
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
              e.renderList(N, (b) => e.createElementVNode("button", {
                key: b.key,
                type: "button",
                role: "tab",
                "aria-selected": y.value === b.key,
                class: e.normalizeClass({ on: y.value === b.key }),
                "data-test": `mm-td-tab-${b.key}`,
                onClick: (H) => y.value = b.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(b.title),
                  1
                  /* TEXT */
                ),
                b.key === "objection" && $.value ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  class: "mm-dot",
                  "aria-label": g.$t("有处理中的异议")
                }, null, 8, Sp)) : e.createCommentVNode("v-if", !0)
              ], 10, Bp)),
              64
              /* STABLE_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", Dp, [
            e.createCommentVNode(" 详情 "),
            y.value === "detail" ? (e.openBlock(), e.createElementBlock("dl", wp, [
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(g.$t("来源会议")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: p[1] || (p[1] = (b) => e.unref(Be)({ kind: "meeting", id: k.value.meetingId }))
                  },
                  e.toDisplayString(k.value.meetingTitle || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(g.$t("所属项目")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: p[2] || (p[2] = (b) => e.unref(Be)({ kind: "project", id: k.value.projectId }))
                  },
                  e.toDisplayString(k.value.projectName || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(g.$t("责任部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(Ze, {
                  name: k.value.assigneeName,
                  dept: k.value.deptName
                }, null, 8, ["name", "dept"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(g.$t("任务负责人")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(Ze, {
                  name: k.value.ownerName
                }, null, 8, ["name"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(g.$t("执行事项")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                Cp,
                e.toDisplayString(k.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(g.$t("交付标准")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                Tp,
                e.toDisplayString(k.value.standard || "—"),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(g.$t("完成时间")),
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
                        e.toDisplayString(g.$t("（逾期 {n} 天）", { n: k.value.overdueDays })),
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
                e.toDisplayString(g.$t("当前进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", Ip, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(["mm-bar", { bad: k.value.overdue }])
                  },
                  [
                    e.createElementVNode(
                      "b",
                      {
                        style: e.normalizeStyle({ width: `${e.unref(Le)(k.value.percent)}%` })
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
                  e.toDisplayString(e.unref(Le)(k.value.percent)) + "%",
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(g.$t("下发时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                null,
                e.toDisplayString(e.unref(Fe)(k.value.createdAt)),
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
                    e.toDisplayString(g.$t("接收时间")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(Fe)(k.value.acceptedAt)),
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
                    e.toDisplayString(g.$t("完成于")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(Fe)(k.value.doneAt)),
                    1
                    /* TEXT */
                  )
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ])) : y.value === "progress" ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createCommentVNode(" 进度记录 "),
                e.createElementVNode("div", Mp, [
                  O.value.length ? (e.openBlock(), e.createElementBlock("ol", zp, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(O.value, (b, H) => (e.openBlock(), e.createElementBlock("li", { key: H }, [
                        p[23] || (p[23] = e.createElementVNode(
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
                              e.toDisplayString(e.unref(bt)(a.value.names, b.by, b.by)),
                              1
                              /* TEXT */
                            ),
                            e.createTextVNode(
                              " " + e.toDisplayString(g.$t("更新进度到 {n}%", { n: e.unref(Le)(b.percent) })) + " · ",
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-tag sm", L(b.status)])
                              },
                              e.toDisplayString(e.unref(et)[b.status]),
                              3
                              /* TEXT, CLASS */
                            )
                          ]),
                          b.note ? (e.openBlock(), e.createElementBlock(
                            "p",
                            jp,
                            e.toDisplayString(b.note),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          e.createElementVNode(
                            "time",
                            null,
                            e.toDisplayString(e.unref(xe)(b.at)),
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
                    e.toDisplayString(g.$t("还没有进度记录")),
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
                  task: k.value,
                  can: a.value.can,
                  names: a.value.names,
                  onChanged: h
                }, null, 8, ["task", "can", "names"])
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )),
            e.createCommentVNode(" 动作表单 "),
            v.value === "progress" ? (e.openBlock(), e.createElementBlock("section", Lp, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(g.$t("更新进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", Fp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(g.$t("完成百分比")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": p[3] || (p[3] = (b) => i.percent = b),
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
                    i.percent,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": p[4] || (p[4] = (b) => i.percent = b),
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
                    i.percent,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                p[24] || (p[24] = e.createElementVNode(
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
                  e.toDisplayString(g.$t("状态")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  Up,
                  e.toDisplayString(e.unref(et).in_progress),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(k.value.status === "not_started" ? g.$t("第一次更新进度后，任务从「未开始」变为「进行中」；做完了用「标记完成」") : g.$t("做完了用「标记完成」")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("label", Op, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(g.$t("说明")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": p[5] || (p[5] = (b) => i.note = b),
                  rows: "3",
                  placeholder: g.$t("这周做了什么、遇到什么问题"),
                  "data-test": "mm-progress-note"
                }, null, 8, Rp), [
                  [e.vModelText, i.note]
                ])
              ]),
              e.createElementVNode("div", qp, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: c.value,
                  "data-test": "mm-progress-submit",
                  onClick: Z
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
                    e.toDisplayString(g.$t("提交进度")),
                    1
                    /* TEXT */
                  )
                ], 8, Kp),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: p[6] || (p[6] = (b) => v.value = "")
                  },
                  e.toDisplayString(g.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            v.value === "complete" ? (e.openBlock(), e.createElementBlock("section", Hp, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(g.$t("标记完成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                Wp,
                e.toDisplayString(g.$t("标记后通知任务负责人 {name}；完成后不能再改进度。", { name: k.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", Gp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(g.$t("完成说明（可选）")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": p[7] || (p[7] = (b) => E.value = b),
                  rows: "3",
                  placeholder: g.$t("交付物放在哪里、和交付标准的对照")
                }, null, 8, Yp), [
                  [e.vModelText, E.value]
                ])
              ]),
              e.createElementVNode("div", Jp, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: c.value,
                  "data-test": "mm-complete-submit",
                  onClick: K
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
                    e.toDisplayString(g.$t("确认完成")),
                    1
                    /* TEXT */
                  )
                ], 8, Qp),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: p[8] || (p[8] = (b) => v.value = "")
                  },
                  e.toDisplayString(g.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            v.value === "raise" ? (e.openBlock(), e.createElementBlock("section", Zp, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(T.value),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                Xp,
                e.toDisplayString(g.$t("提交后由任务负责人 {name} 复核；处理期间任务照常计时，原截止日有效。", { name: k.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("div", {
                class: "mm-td__radios",
                role: "radiogroup",
                "aria-label": g.$t("分歧点")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(Nt), (b, H) => (e.openBlock(), e.createElementBlock(
                    "label",
                    {
                      key: H,
                      class: e.normalizeClass({ on: _.target === H })
                    },
                    [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": p[9] || (p[9] = (S) => _.target = S),
                        type: "radio",
                        value: H
                      }, null, 8, ev), [
                        [e.vModelRadio, _.target]
                      ]),
                      e.createTextVNode(
                        e.toDisplayString(b),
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
                  e.toDisplayString(g.$t("原因")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": p[10] || (p[10] = (b) => _.reason = b),
                  rows: "3",
                  placeholder: g.$t("为什么按原方案做不了"),
                  "data-test": "mm-raise-reason"
                }, null, 8, lv), [
                  [e.vModelText, _.reason]
                ])
              ]),
              e.createElementVNode("label", nv, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(g.$t("建议")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": p[11] || (p[11] = (b) => _.suggestion = b),
                  rows: "2",
                  placeholder: g.$t("你建议怎么调整"),
                  "data-test": "mm-raise-suggestion"
                }, null, 8, av), [
                  [e.vModelText, _.suggestion]
                ])
              ]),
              _.target === "time" ? (e.openBlock(), e.createElementBlock("label", ov, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(g.$t("建议的新截止日")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": p[12] || (p[12] = (b) => _.suggestedDue = b),
                  type: "date",
                  min: e.unref(Ul)(),
                  "data-test": "mm-raise-due"
                }, null, 8, sv), [
                  [e.vModelText, _.suggestedDue]
                ])
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", rv, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: c.value || !_.reason.trim() || !_.suggestion.trim(),
                  "data-test": "mm-raise-submit",
                  onClick: B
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
                    e.toDisplayString(g.$t("提交")),
                    1
                    /* TEXT */
                  )
                ], 8, iv),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: p[13] || (p[13] = (b) => v.value = "")
                  },
                  e.toDisplayString(g.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          I.value && !v.value ? (e.openBlock(), e.createElementBlock("footer", cv, [
            r.value.accept ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              disabled: c.value,
              "data-test": "mm-task-accept",
              onClick: w
            }, [
              p[25] || (p[25] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-circle-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(g.$t("接收任务")),
                1
                /* TEXT */
              )
            ], 8, dv)) : e.createCommentVNode("v-if", !0),
            r.value.object ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: c.value,
              "data-test": "mm-task-object",
              onClick: p[14] || (p[14] = (b) => F("raise"))
            }, [
              p[26] || (p[26] = e.createElementVNode(
                "i",
                { class: "ri-question-answer-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(g.$t("提出异议")),
                1
                /* TEXT */
              )
            ], 8, mv)) : e.createCommentVNode("v-if", !0),
            r.value.progress ? (e.openBlock(), e.createElementBlock("button", {
              key: 2,
              type: "button",
              class: "ss-btn primary",
              disabled: c.value,
              "data-test": "mm-task-progress",
              onClick: p[15] || (p[15] = (b) => F("progress"))
            }, [
              p[27] || (p[27] = e.createElementVNode(
                "i",
                { class: "ri-line-chart-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(g.$t("更新进度")),
                1
                /* TEXT */
              )
            ], 8, uv)) : e.createCommentVNode("v-if", !0),
            r.value.complete ? (e.openBlock(), e.createElementBlock("button", {
              key: 3,
              type: "button",
              class: "ss-btn",
              disabled: c.value,
              "data-test": "mm-task-complete",
              onClick: p[16] || (p[16] = (b) => F("complete"))
            }, [
              p[28] || (p[28] = e.createElementVNode(
                "i",
                { class: "ri-check-double-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(g.$t("标记完成")),
                1
                /* TEXT */
              )
            ], 8, pv)) : e.createCommentVNode("v-if", !0),
            r.value.change ? (e.openBlock(), e.createElementBlock("button", {
              key: 4,
              type: "button",
              class: "ss-btn ghost",
              disabled: c.value,
              "data-test": "mm-task-change",
              onClick: p[17] || (p[17] = (b) => F("raise"))
            }, [
              p[29] || (p[29] = e.createElementVNode(
                "i",
                { class: "ri-edit-2-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(g.$t("申请变更")),
                1
                /* TEXT */
              )
            ], 8, vv)) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 8, Np));
  }
}), gv = /* @__PURE__ */ me(kv, [["__scopeId", "data-v-960b84a7"]]), yv = {
  class: "mm-tasks",
  "data-test": "mm-tasks-tab"
}, fv = { class: "mm-pagehead" }, Nv = { class: "mm-search" }, Vv = ["placeholder", "aria-label"], Ev = {
  key: 0,
  class: "mm-banner",
  "data-test": "mm-plan-banner"
}, $v = { class: "mm-banner__n" }, bv = { class: "mm-banner__text" }, hv = {
  key: 1,
  class: "ss-note danger"
}, _v = { class: "mm-tasks__main" }, Bv = { class: "mm-tasks__bar" }, Sv = ["aria-label"], Dv = ["aria-selected", "title", "data-test", "onClick"], wv = { class: "mm-select" }, Cv = { value: "status" }, Tv = { value: "project" }, Iv = { value: "dept" }, Mv = { class: "mm-select" }, Av = { value: "" }, zv = ["value"], jv = ["disabled", "aria-label", "title"], Lv = /* @__PURE__ */ e.defineComponent({
  __name: "TasksTab",
  emits: ["role"],
  setup(n, { expose: u, emit: l }) {
    const m = [
      { key: "received", title: t.t("我接收的"), hint: t.t("下发给我的部门、由我接收和执行的任务") },
      { key: "assigned", title: t.t("我分派的"), hint: t.t("我作为任务负责人确认下发的任务") },
      { key: "all", title: t.t("全部任务"), hint: t.t("我参与的项目里的全部任务") }
    ], N = {
      received: t.t("没有下发给你的任务"),
      all: t.t("你参与的项目里还没有任务"),
      assigned: t.t("你还没有下发过任务")
    }, s = e.ref("all"), a = e.ref("status"), o = e.ref(""), c = e.ref(""), f = e.ref([]), y = e.ref([]), v = e.ref([]), i = e.ref(""), E = e.ref(0), _ = e.ref(!1), k = e.ref(""), r = l, $ = e.computed(() => Pl(f.value, c.value)), I = e.computed(() => {
      const B = v.value[0];
      if (!B) return "";
      const g = [B.title, B.subtitle].filter(Boolean).join(" · ");
      return v.value.length > 1 ? t.t("{line} 等 {n} 份", { line: g, n: v.value.length }) : g;
    });
    let O = 0;
    async function T() {
      const B = ++O;
      _.value = !0;
      try {
        const g = await X("task.list", { view: s.value, projectId: o.value || void 0 });
        if (B !== O) return;
        f.value = Array.isArray(g) ? g : [], k.value = "";
      } catch (g) {
        B === O && (k.value = le.errorMessage(g));
      } finally {
        B === O && (_.value = !1);
      }
    }
    async function L() {
      const [B, g] = await Promise.allSettled([
        X("project.list", {}),
        X("home.get")
      ]);
      B.status === "fulfilled" && Array.isArray(B.value) && (y.value = B.value.map((p) => ({ id: p.id, name: p.name }))), g.status === "fulfilled" && (v.value = (g.value?.todos ?? []).filter((p) => p.type === "confirm_plan"));
    }
    async function A() {
      E.value += 1, await Promise.all([T(), L()]);
    }
    e.watch([s, o], () => {
      T();
    });
    function W(B) {
      rt.value = B, r("role", B);
    }
    e.watch(i, (B) => {
      B || W("");
    });
    function C() {
      const B = Me.value;
      if (B.tab !== "tasks" || B.link?.kind !== "task") return;
      const g = B.link.id;
      i.value = g, c.value = "", !f.value.some((p) => p.id === g) && (s.value !== "all" || o.value) && (s.value = "all", o.value = "");
    }
    e.watch(() => Me.value.seq, C);
    let F = null, V = null, h = 0;
    function w() {
      F && clearTimeout(F), F = setTimeout(() => {
        F = null, h = Date.now(), A();
      }, 250);
    }
    function Z() {
      F || Date.now() - h < 800 || w();
    }
    u({ refresh: Z });
    let K = !1;
    return e.onMounted(async () => {
      C(), h = Date.now(), await A(), !K && (C(), V = Ue((B) => {
        B.type !== "changed" || !["all", "task", "meeting", "project", "org"].includes(B.scope) || w();
      }));
    }), e.onBeforeUnmount(() => {
      K = !0, V?.(), V = null, F && clearTimeout(F), rt.value = "";
    }), (B, g) => (e.openBlock(), e.createElementBlock("div", yv, [
      e.createElementVNode("header", fv, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(B.$t("任务")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(B.$t("会议决议拆出的任务，在这里接收、跟进、处理异议")),
          1
          /* TEXT */
        ),
        g[7] || (g[7] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", Nv, [
          g[6] || (g[6] = e.createElementVNode(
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
            "onUpdate:modelValue": g[0] || (g[0] = (p) => c.value = p),
            type: "search",
            placeholder: B.$t("搜索任务"),
            "aria-label": B.$t("搜索任务"),
            "data-test": "mm-tasks-search"
          }, null, 8, Vv), [
            [e.vModelText, c.value]
          ])
        ])
      ]),
      v.value.length ? (e.openBlock(), e.createElementBlock("section", Ev, [
        e.createElementVNode(
          "span",
          $v,
          e.toDisplayString(v.value.length),
          1
          /* TEXT */
        ),
        e.createElementVNode("div", bv, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(B.$t("{n} 份执行方案待你确认", { n: v.value.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(I.value),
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
            onClick: g[1] || (g[1] = (p) => e.unref(Be)(v.value[0].link))
          },
          e.toDisplayString(B.$t("去确认方案")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      k.value ? (e.openBlock(), e.createElementBlock("p", hv, [
        g[8] || (g[8] = e.createElementVNode(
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
          class: e.normalizeClass(["mm-tasks__card", { split: !!i.value }])
        },
        [
          e.createElementVNode("div", _v, [
            e.createElementVNode("div", Bv, [
              e.createElementVNode("div", {
                class: "mm-seg",
                role: "tablist",
                "aria-label": B.$t("任务视图")
              }, [
                (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(m, (p) => e.createElementVNode("button", {
                    key: p.key,
                    type: "button",
                    role: "tab",
                    "aria-selected": s.value === p.key,
                    class: e.normalizeClass({ on: s.value === p.key }),
                    title: p.hint,
                    "data-test": `mm-tasks-view-${p.key}`,
                    onClick: (b) => s.value = p.key
                  }, e.toDisplayString(p.title), 11, Dv)),
                  64
                  /* STABLE_FRAGMENT */
                ))
              ], 8, Sv),
              e.createElementVNode("label", wv, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(B.$t("分组：")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "select",
                  {
                    "onUpdate:modelValue": g[2] || (g[2] = (p) => a.value = p),
                    "data-test": "mm-tasks-groupby"
                  },
                  [
                    e.createElementVNode(
                      "option",
                      Cv,
                      e.toDisplayString(B.$t("状态")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "option",
                      Tv,
                      e.toDisplayString(B.$t("项目")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "option",
                      Iv,
                      e.toDisplayString(B.$t("部门")),
                      1
                      /* TEXT */
                    )
                  ],
                  512
                  /* NEED_PATCH */
                ), [
                  [e.vModelSelect, a.value]
                ]),
                g[9] || (g[9] = e.createElementVNode(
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
                  e.toDisplayString(B.$t("项目：")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "select",
                  {
                    "onUpdate:modelValue": g[3] || (g[3] = (p) => o.value = p),
                    "data-test": "mm-tasks-project"
                  },
                  [
                    e.createElementVNode(
                      "option",
                      Av,
                      e.toDisplayString(B.$t("全部")),
                      1
                      /* TEXT */
                    ),
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(y.value, (p) => (e.openBlock(), e.createElementBlock("option", {
                        key: p.id,
                        value: p.id
                      }, e.toDisplayString(p.name), 9, zv))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ],
                  512
                  /* NEED_PATCH */
                ), [
                  [e.vModelSelect, o.value]
                ]),
                g[10] || (g[10] = e.createElementVNode(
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
              g[11] || (g[11] = e.createElementVNode(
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
                "aria-label": B.$t("刷新"),
                title: B.$t("刷新"),
                onClick: A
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
              ], 8, jv)
            ]),
            e.createVNode(ll, {
              tasks: $.value,
              "group-by": a.value,
              "selected-id": i.value,
              "empty-text": _.value ? B.$t("加载中…") : c.value ? B.$t("没有匹配「{q}」的任务", { q: c.value }) : N[s.value],
              onSelect: g[4] || (g[4] = (p) => i.value = p.id)
            }, null, 8, ["tasks", "group-by", "selected-id", "empty-text"])
          ]),
          i.value ? (e.openBlock(), e.createBlock(gv, {
            key: i.value,
            "task-id": i.value,
            "refresh-seq": E.value,
            onClose: g[5] || (g[5] = (p) => i.value = ""),
            onChanged: A,
            onRole: W
          }, null, 8, ["task-id", "refresh-seq"])) : e.createCommentVNode("v-if", !0)
        ],
        2
        /* CLASS */
      )
    ]));
  }
}), Fv = /* @__PURE__ */ me(Lv, [["__scopeId", "data-v-6a0cb0ba"]]), Pv = {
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
    const u = n, l = e.computed(() => u.report.stats ?? { total: 0, done: 0, cancelled: 0, overdue: 0, onTime: 0, late: 0, completionRate: 0 }), m = e.computed(() => kt.renderMarkdown(u.report.markdown || ""));
    return (N, s) => (e.openBlock(), e.createElementBlock("article", Pv, [
      e.createElementVNode("header", Uv, [
        e.createElementVNode("div", Ov, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(n.report.kind === "summary" ? N.$t("项目总结报告") : N.$t("进度汇总报告")),
            1
            /* TEXT */
          ),
          n.report.periodFrom && n.report.periodTo ? (e.openBlock(), e.createElementBlock(
            "span",
            Rv,
            e.toDisplayString(N.$t("统计区间 {a} ~ {b}", { a: e.unref(Vt)(n.report.periodFrom), b: e.unref(Vt)(n.report.periodTo) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(N.$t("生成于 {t}", { t: e.unref(Fe)(n.report.generatedAt) })),
            1
            /* TEXT */
          ),
          n.report.editedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            qv,
            e.toDisplayString(N.$t("修改于 {t}", { t: e.unref(Fe)(n.report.editedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          n.report.approvedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            Kv,
            e.toDisplayString(N.$t("{who} 于 {t} 审核通过", { who: n.approverName || "—", t: e.unref(Fe)(n.report.approvedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode("ul", {
          class: "mm-rv__stats",
          "aria-label": N.$t("统计（由系统计算）")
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
              e.toDisplayString(N.$t("已完成")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(e.unref(Le)(l.value.completionRate)) + "%",
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(N.$t("完成率")),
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
              e.toDisplayString(N.$t("按期")),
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
                e.toDisplayString(N.$t("延期")),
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
                e.toDisplayString(N.$t("逾期")),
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
              e.toDisplayString(N.$t("已取消")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ], 8, Hv),
        e.createElementVNode("p", Gv, [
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
            e.toDisplayString(N.$t("报告里的数字由系统按任务数据计算，模型只写叙述")),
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
}), nl = /* @__PURE__ */ me(Jv, [["__scopeId", "data-v-776da457"]]), Qv = {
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
  setup(n, { emit: u }) {
    const l = n, m = u, N = Ve.useNotificationStore(), s = e.ref(!1), a = e.ref(""), o = e.ref(0), c = e.ref(""), f = e.ref(null);
    let y = null;
    const v = e.computed(() => {
      const k = [...l.project.weeklyReports ?? []];
      return f.value && !k.some((r) => r.id === f.value.id) && k.push(f.value), k.sort((r, $) => $.generatedAt - r.generatedAt);
    }), i = e.computed(() => v.value.find((k) => k.id === c.value) ?? v.value[0] ?? null), E = e.computed(() => de.value?.settings.reportCycleDays ?? 7);
    e.watch(() => [l.project.id, l.focusReportId], () => {
      c.value = l.focusReportId && v.value.some((k) => k.id === l.focusReportId) ? l.focusReportId : "";
    }, { immediate: !0 }), e.watch(() => l.project.id, () => {
      f.value = null, a.value = "";
    });
    async function _() {
      s.value = !0, a.value = "", o.value = 0;
      const k = Date.now();
      y = setInterval(() => {
        o.value = Math.floor((Date.now() - k) / 1e3);
      }, 1e3);
      try {
        const r = await X("project.report.generate", { id: l.project.id });
        r?.id && (f.value = r, c.value = r.id), N.success(t.t("进度报告已生成")), m("changed");
      } catch (r) {
        a.value = le.errorMessage(r);
      } finally {
        s.value = !1, y && clearInterval(y), y = null;
      }
    }
    return e.onBeforeUnmount(() => {
      y && clearInterval(y);
    }), (k, r) => (e.openBlock(), e.createElementBlock("div", Qv, [
      e.createElementVNode("div", Zv, [
        e.createElementVNode(
          "p",
          Xv,
          e.toDisplayString(n.canGenerate ? k.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人；项目负责人也可以现在手动生成一份。", { n: E.value }) : k.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人。", { n: E.value })),
          1
          /* TEXT */
        ),
        r[0] || (r[0] = e.createElementVNode(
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
          onClick: _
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
            e.toDisplayString(s.value ? k.$t("生成中… {s} 秒", { s: o.value }) : k.$t("生成一份进度报告")),
            1
            /* TEXT */
          )
        ], 8, xv)) : e.createCommentVNode("v-if", !0)
      ]),
      s.value && o.value > 60 ? (e.openBlock(), e.createElementBlock("p", ek, [
        r[1] || (r[1] = e.createElementVNode(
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
      a.value ? (e.openBlock(), e.createElementBlock("p", tk, [
        r[2] || (r[2] = e.createElementVNode(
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
      v.value.length ? (e.openBlock(), e.createElementBlock("div", nk, [
        e.createElementVNode("ul", {
          class: "mm-prp__list",
          role: "listbox",
          "aria-label": k.$t("进度报告列表")
        }, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(v.value, ($) => (e.openBlock(), e.createElementBlock("li", {
              key: $.id
            }, [
              e.createElementVNode("button", {
                type: "button",
                role: "option",
                "aria-selected": $.id === c.value,
                class: e.normalizeClass({ on: $.id === c.value }),
                "data-test": `mm-report-${$.id}`,
                onClick: (I) => c.value = $.id
              }, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString($.periodFrom && $.periodTo ? `${e.unref($t)($.periodFrom)} ~ ${e.unref($t)($.periodTo)}` : e.unref(Fe)($.generatedAt)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(k.$t("完成率 {p}% · 逾期 {n}", { p: e.unref(Le)($.stats?.completionRate), n: $.stats?.overdue ?? 0 })),
                  1
                  /* TEXT */
                )
              ], 10, ok)
            ]))),
            128
            /* KEYED_FRAGMENT */
          ))
        ], 8, ak),
        i.value ? (e.openBlock(), e.createBlock(nl, {
          key: 0,
          report: i.value
        }, null, 8, ["report"])) : e.createCommentVNode("v-if", !0)
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        lk,
        e.toDisplayString(k.$t("还没有进度报告")),
        1
        /* TEXT */
      ))
    ]));
  }
}), rk = /* @__PURE__ */ me(sk, [["__scopeId", "data-v-27c1c06c"]]), ik = {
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
}, gk = { class: "ss-muted" }, yk = ["disabled"], fk = ["disabled"], Nk = ["disabled"], Vk = { class: "ss-muted" }, Ek = ["disabled"], $k = ["disabled"], bk = {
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
  setup(n, { emit: u }) {
    const l = n, m = u, N = Ae.useDialog(), s = Ve.useNotificationStore(), a = e.ref(!1), o = e.ref(""), c = e.ref(""), f = e.ref(!1), y = e.ref(""), v = e.ref(Date.now());
    let i = null;
    const E = e.computed(() => l.project.summary ?? null), _ = e.computed(() => l.members?.find((L) => L.id === E.value?.approvedBy)?.name || ""), k = e.computed(() => {
      const L = l.project.closeCheck?.at, A = L ? Math.max(0, Math.floor((v.value - L) / 1e3)) : 0;
      return L ? A > 300 ? t.t("已经 {m} 分钟了，比平时慢；可以点「重新生成」再试一次", { m: Math.floor(A / 60) }) : t.t("已用时 {s} 秒；生成完会自动显示在这里", { s: A }) : t.t("生成完会自动显示在这里");
    });
    e.watch(() => l.project.id, () => {
      f.value = !1, c.value = "";
    }), e.onMounted(() => {
      i = setInterval(() => {
        v.value = Date.now();
      }, 1e3);
    }), e.onBeforeUnmount(() => {
      i && clearInterval(i);
    });
    async function r(L, A, W, C) {
      a.value = !0, o.value = L, c.value = "";
      try {
        return await X(A, W), s.success(C), m("changed"), !0;
      } catch (F) {
        return c.value = le.errorMessage(F), !1;
      } finally {
        a.value = !1, o.value = "";
      }
    }
    function $() {
      y.value = E.value?.markdown ?? "", f.value = !0;
    }
    async function I() {
      await r("save", "project.summary.save", { id: l.project.id, markdown: y.value }, t.t("总结报告已保存")) && (f.value = !1);
    }
    async function O(L) {
      L && !await N.confirm({
        title: t.t("重新生成总结报告"),
        message: E.value?.editedAt ? t.t("重新生成会覆盖你在线修改过的内容，确定吗？") : t.t("按当前项目数据重新生成一份总结报告？"),
        danger: !!E.value?.editedAt
      }) || await r("regen", "project.summary.regenerate", { id: l.project.id }, t.t("总结报告已重新生成"));
    }
    async function T() {
      await N.confirm({
        title: t.t("审核通过并归档"),
        message: t.t("归档后项目全部只读、不能重新激活，并通知全部项目成员。确定审核通过吗？"),
        confirmLabel: t.t("通过并归档")
      }) && await r("approve", "project.summary.approve", { id: l.project.id }, t.t("项目已归档"));
    }
    return (L, A) => (e.openBlock(), e.createElementBlock("div", ik, [
      c.value ? (e.openBlock(), e.createElementBlock("p", ck, [
        A[4] || (A[4] = e.createElementVNode(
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
        dk,
        e.toDisplayString(L.$t("项目还在进行中。项目负责人「发起结项」且检查通过后，AI 会在这里生成项目总结报告（概况、关键决策、任务按期 / 延期完成情况、变更与裁决记录），审核通过后归档。")),
        1
        /* TEXT */
      )) : E.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          n.generating ? (e.openBlock(), e.createElementBlock("p", vk, [
            A[8] || (A[8] = e.createElementVNode(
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
          n.project.status === "closing" && n.can.reviewSummary ? (e.openBlock(), e.createElementBlock("div", kk, [
            f.value ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createElementVNode(
                  "p",
                  Vk,
                  e.toDisplayString(L.$t("直接改 Markdown 正文；统计数字以系统计算为准，不随正文修改。")),
                  1
                  /* TEXT */
                ),
                A[11] || (A[11] = e.createElementVNode(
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
                  onClick: A[2] || (A[2] = (W) => f.value = !1)
                }, e.toDisplayString(L.$t("取消")), 9, Ek),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: a.value || !y.value.trim(),
                  "data-test": "mm-summary-save",
                  onClick: I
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
                    e.toDisplayString(L.$t("保存修改")),
                    1
                    /* TEXT */
                  )
                ], 8, $k)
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
                  e.toDisplayString(L.$t("看一遍总结，需要的话在线修改；审核通过后项目归档，全部只读，并通知项目成员。")),
                  1
                  /* TEXT */
                ),
                A[10] || (A[10] = e.createElementVNode(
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
                  onClick: $
                }, [
                  A[9] || (A[9] = e.createElementVNode(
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
                ], 8, yk),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm",
                  disabled: a.value || n.generating,
                  "data-test": "mm-summary-regen",
                  onClick: A[1] || (A[1] = (W) => O(!0))
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(a.value && o.value === "regen" ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                ], 8, fk),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: a.value || n.generating,
                  "data-test": "mm-summary-approve",
                  onClick: T
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(a.value && o.value === "approve" ? "ri-loader-4-line spin" : "ri-checkbox-circle-line")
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
                ], 8, Nk)
              ],
              64
              /* STABLE_FRAGMENT */
            ))
          ])) : n.project.status === "closing" ? (e.openBlock(), e.createElementBlock("p", bk, [
            A[12] || (A[12] = e.createElementVNode(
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
          ])) : n.project.status === "archived" ? (e.openBlock(), e.createElementBlock("p", hk, [
            A[13] || (A[13] = e.createElementVNode(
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
          f.value ? e.withDirectives((e.openBlock(), e.createElementBlock("textarea", {
            key: 4,
            "onUpdate:modelValue": A[3] || (A[3] = (W) => y.value = W),
            class: "mm-psm__editor",
            rows: "24",
            "aria-label": L.$t("总结报告正文"),
            "data-test": "mm-summary-editor"
          }, null, 8, _k)), [
            [e.vModelText, y.value]
          ]) : (e.openBlock(), e.createBlock(nl, {
            key: 5,
            report: E.value,
            "approver-name": _.value
          }, null, 8, ["report", "approver-name"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          n.generating || a.value && o.value === "regen" ? (e.openBlock(), e.createElementBlock("div", mk, [
            A[5] || (A[5] = e.createElementVNode(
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
          ])) : (e.openBlock(), e.createElementBlock("div", uk, [
            A[7] || (A[7] = e.createElementVNode(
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
              disabled: a.value,
              "data-test": "mm-summary-regen-empty",
              onClick: A[0] || (A[0] = (W) => O(!1))
            }, [
              A[6] || (A[6] = e.createElementVNode(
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
            ], 8, pk)) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      ))
    ]));
  }
}), Sk = /* @__PURE__ */ me(Bk, [["__scopeId", "data-v-a7ff6e93"]]), al = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/TModal.vue"];
if (!al) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/TModal.vue");
const ut = al.default, Dk = { class: "mm-pp" }, wk = {
  key: 0,
  class: "mm-pp__chosen"
}, Ck = ["aria-label", "onClick"], Tk = { key: 1 }, Ik = { class: "mm-pp__search" }, Mk = ["placeholder"], Ak = ["aria-multiselectable"], zk = { class: "mm-pp__dept" }, jk = ["aria-selected", "disabled", "data-test", "onClick"], Lk = { key: 0 }, Fk = {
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
  setup(n, { emit: u }) {
    const l = n, m = u, N = e.ref(""), s = e.computed(() => {
      const i = l.modelValue;
      return Array.isArray(i) ? i : i ? [i] : [];
    }), a = (i) => s.value.includes(i), o = (i) => l.depts.find((E) => E.id === i)?.name || "", c = e.computed(() => l.people.filter((i) => !i.left)), f = e.computed(() => s.value.map((i) => l.people.find((E) => E.id === i)).filter((i) => !!i)), y = e.computed(() => {
      const i = [], E = /* @__PURE__ */ new Map();
      for (const _ of c.value) {
        if (!wt(_, o(_.deptId), N.value)) continue;
        const k = E.get(_.deptId) ?? [];
        k.push(_), E.set(_.deptId, k);
      }
      for (const _ of l.depts) {
        const k = E.get(_.id);
        k?.length && i.push({ id: _.id, name: _.name, people: k }), E.delete(_.id);
      }
      for (const [_, k] of E) i.push({ id: _, name: o(_) || "—", people: k });
      return i;
    });
    function v(i) {
      if (!l.multiple) {
        m("update:modelValue", i);
        return;
      }
      if (a(i)) {
        if (l.locked?.includes(i)) return;
        m("update:modelValue", s.value.filter((E) => E !== i));
      } else
        m("update:modelValue", [...s.value, i]);
    }
    return (i, E) => (e.openBlock(), e.createElementBlock("div", Dk, [
      n.multiple && f.value.length ? (e.openBlock(), e.createElementBlock("div", wk, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(f.value, (_) => (e.openBlock(), e.createElementBlock("span", {
            key: _.id,
            class: "mm-pp__chip"
          }, [
            e.createElementVNode(
              "i",
              {
                style: e.normalizeStyle({ background: e.unref(ge)(_.name).color }),
                "aria-hidden": "true"
              },
              e.toDisplayString(e.unref(ge)(_.name).text),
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
              Tk,
              e.toDisplayString(n.lockedHint || ""),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              "aria-label": i.$t("移除 {name}", { name: _.name }),
              onClick: (k) => v(_.id)
            }, [...E[1] || (E[1] = [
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
          "onUpdate:modelValue": E[0] || (E[0] = (_) => N.value = _),
          type: "search",
          placeholder: i.$t("搜索姓名、部门")
        }, null, 8, Mk), [
          [e.vModelText, N.value]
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
          e.renderList(y.value, (_) => (e.openBlock(), e.createElementBlock("li", {
            key: _.id
          }, [
            e.createElementVNode(
              "p",
              zk,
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
                class: e.normalizeClass(["mm-pp__opt", { on: a(k.id) }]),
                "aria-selected": a(k.id),
                disabled: n.locked?.includes(k.id) && a(k.id),
                "data-test": `mm-pp-${k.id}`,
                onClick: (r) => v(k.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    style: e.normalizeStyle({ background: e.unref(ge)(k.name).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(ge)(k.name).text),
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
                  Lk,
                  e.toDisplayString(k.title),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                a(k.id) ? (e.openBlock(), e.createElementBlock("b", Fk)) : e.createCommentVNode("v-if", !0)
              ], 10, jk))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]))),
          128
          /* KEYED_FRAGMENT */
        )),
        y.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "li",
          Pk,
          e.toDisplayString(i.$t("没有匹配的人员")),
          1
          /* TEXT */
        ))
      ], 12, Ak)
    ]));
  }
}), Ke = /* @__PURE__ */ me(Uk, [["__scopeId", "data-v-60f28bb6"]]), Ok = {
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
  setup(n, { emit: u }) {
    const l = n, m = u, N = e.ref([]), s = e.ref([]), a = e.ref([]), o = e.ref(!1), c = e.ref(""), f = e.computed(() => a.value.length !== l.memberIds.length || a.value.some((i) => !l.memberIds.includes(i))), y = e.computed(() => l.memberIds.filter((i) => !a.value.includes(i)).map((i) => N.value.find((E) => E.id === i)?.name || l.members?.find((E) => E.id === i)?.name || i));
    e.watch(() => l.open, async (i) => {
      if (i) {
        a.value = [...l.memberIds], c.value = "";
        try {
          const E = await X("people.list"), _ = (l.members ?? []).filter((k) => !(E?.people ?? []).some((r) => r.id === k.id)).map((k) => ({ ...k, left: !1 }));
          N.value = [...E?.people ?? [], ..._], s.value = E?.depts ?? [];
        } catch (E) {
          c.value = le.errorMessage(E);
        }
      }
    }, { immediate: !0 });
    async function v() {
      o.value = !0, c.value = "";
      try {
        const i = [.../* @__PURE__ */ new Set([l.ownerId, ...a.value])], E = await X("project.members", { id: l.projectId, memberIds: i });
        m("saved", E);
      } catch (i) {
        c.value = le.errorMessage(i);
      } finally {
        o.value = !1;
      }
    }
    return (i, E) => (e.openBlock(), e.createBlock(ut, {
      open: n.open,
      title: i.$t("编辑成员"),
      icon: "ri-team-line",
      size: "md",
      onClose: E[2] || (E[2] = (_) => m("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: E[1] || (E[1] = (_) => m("close"))
          },
          e.toDisplayString(i.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: o.value || !f.value,
          "data-test": "mm-pm-save",
          onClick: v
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
            e.toDisplayString(i.$t("保存")),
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
            e.toDisplayString(i.$t("项目负责人不能移除；成员还有未完成的待办或任务时也不能移除。")),
            1
            /* TEXT */
          ),
          e.createVNode(Ke, {
            modelValue: a.value,
            "onUpdate:modelValue": E[0] || (E[0] = (_) => a.value = _),
            people: N.value,
            depts: s.value,
            locked: [n.ownerId],
            "locked-hint": i.$t("负责人"),
            "max-height": 300
          }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"]),
          y.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            qk,
            e.toDisplayString(i.$t("将移除：{names}", { names: y.value.join(i.$t("、")) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          c.value ? (e.openBlock(), e.createElementBlock("p", Kk, [
            E[3] || (E[3] = e.createElementVNode(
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
}), Gk = /* @__PURE__ */ me(Wk, [["__scopeId", "data-v-a1802897"]]), Yk = {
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
}, Ng = { class: "mm-pd__ovl" }, Vg = {
  key: 0,
  class: "mm-pd__blockers",
  "data-test": "mm-close-blockers"
}, Eg = { class: "mm-block-list" }, $g = ["title"], bg = { key: 0 }, hg = ["data-test", "onClick"], _g = {
  key: 1,
  class: "ss-note ok"
}, Bg = { class: "mm-pd__depts" }, Sg = {
  key: 0,
  class: "ss-muted"
}, Dg = { key: 1 }, wg = { class: "n" }, Cg = { class: "mm-bar wide" }, Tg = { class: "v" }, Ig = { class: "mm-pd__ovr" }, Mg = { class: "mm-pd__decisions" }, Ag = {
  key: 0,
  class: "ss-muted"
}, zg = {
  key: 1,
  class: "mm-tl"
}, jg = ["onClick"], Lg = { class: "mm-pd__members" }, Fg = { class: "mm-avs" }, Pg = ["title", "aria-label"], Ug = { class: "mm-pd__list" }, Og = { class: "mm-pd__listbar" }, Rg = { class: "ss-muted" }, qg = {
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
  setup(n, { emit: u }) {
    const l = n, m = u, N = Ae.useDialog(), s = Ve.useNotificationStore(), a = e.ref(null), o = e.ref(!1), c = e.ref(!1), f = e.ref(""), y = e.ref("overview"), v = e.ref(""), i = e.ref(null), E = e.ref(!1), _ = e.ref(!1), k = e.ref(!1), r = e.ref(null), $ = e.computed(() => a.value?.project ?? null), I = e.computed(() => $.value ? Ql($.value.status) : 0), O = e.computed(() => Ft(a.value?.closeBlockers)), T = e.computed(() => !!$.value && $.value.ownerId === de.value?.me.person?.id), L = e.computed(() => [
      { key: "overview", title: t.t("概览"), count: void 0 },
      { key: "meetings", title: t.t("会议"), count: a.value?.meetings.length ?? 0 },
      { key: "tasks", title: t.t("任务"), count: a.value?.tasks.length ?? 0 },
      { key: "reports", title: t.t("进度报告"), count: $.value?.weeklyReports?.length ?? 0 },
      { key: "summary", title: t.t("总结报告"), count: void 0 }
    ]);
    function A(B) {
      return B === "failed" ? "bad" : B === "dispatched" || B === "ended" ? "ok" : B === "processing" ? "brand" : "warn";
    }
    let W = 0, C = !1;
    async function F() {
      const B = l.projectId;
      if (!B) return;
      const g = ++W;
      o.value = !0;
      try {
        const p = await X("project.get", { id: B });
        if (C || g !== W || B !== l.projectId) return;
        a.value = p, m("role", Jl(p.project, de.value?.me.person?.id)), f.value = "";
      } catch (p) {
        !C && g === W && (f.value = le.errorMessage(p));
      } finally {
        !C && g === W && (o.value = !1);
      }
    }
    e.watch(() => l.projectId, () => {
      a.value = null, i.value = null, E.value = !1, _.value = !1, k.value = !1, v.value = "", y.value = "overview", F();
    }, { immediate: !0 }), e.watch(() => l.refreshSeq, () => {
      F();
    }), e.watch(() => l.focus?.seq, () => {
      l.focus && (y.value = l.focus.tab, v.value = l.focus.reportId || "");
    }, { immediate: !0 });
    async function V() {
      if (!$.value || c.value) return;
      const B = $.value.id;
      if (!(!await N.confirm({
        title: t.t("发起结项"),
        message: t.t("先检查：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。通过后项目进入「结项中」，不能再新建会议和任务，也不能撤回；AI 随后生成总结报告交你审核。"),
        confirmLabel: t.t("检查并结项")
      }) || C || l.projectId !== B)) {
        c.value = !0, f.value = "";
        try {
          const p = await X("project.close", { id: B });
          if (C) return;
          if (l.projectId !== B) {
            m("changed");
            return;
          }
          p?.ok ? (i.value = null, s.success(t.t("结项检查通过，项目进入结项中，AI 正在生成总结报告")), y.value = "summary") : i.value = Ft(p?.items), await F(), m("changed");
        } catch (p) {
          !C && l.projectId === B && (f.value = le.errorMessage(p));
        } finally {
          C || (c.value = !1);
        }
      }
    }
    async function h() {
      await F(), m("changed");
    }
    async function w() {
      _.value = !1, s.success(t.t("成员已更新")), await F(), m("changed");
    }
    function Z(B) {
      k.value = !1, m("changed"), B && Be({ kind: "meeting", id: B });
    }
    function K(B) {
      E.value && r.value && !r.value.contains(B.target) && (E.value = !1);
    }
    return e.onMounted(() => document.addEventListener("click", K)), e.onBeforeUnmount(() => {
      C = !0, document.removeEventListener("click", K);
    }), (B, g) => (e.openBlock(), e.createElementBlock("section", Yk, [
      o.value && !a.value ? (e.openBlock(), e.createElementBlock("p", Jk, [
        g[8] || (g[8] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(B.$t("加载中…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      f.value ? (e.openBlock(), e.createElementBlock("p", Qk, [
        g[9] || (g[9] = e.createElementVNode(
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
      a.value && $.value ? (e.openBlock(), e.createElementBlock(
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
                  class: e.normalizeClass(["mm-tag", e.unref(Zl)($.value.status)]),
                  "data-test": "mm-project-status"
                },
                e.toDisplayString(e.unref(it)[$.value.status]),
                3
                /* TEXT, CLASS */
              ),
              g[14] || (g[14] = e.createElementVNode(
                "span",
                { class: "grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ol", {
                class: "mm-steps",
                "aria-label": B.$t("项目状态")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(Zt), (p, b) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: p },
                    [
                      b > 0 ? (e.openBlock(), e.createElementBlock(
                        "li",
                        {
                          key: 0,
                          class: e.normalizeClass(["mm-steps__line", { done: b <= I.value }]),
                          "aria-hidden": "true"
                        },
                        null,
                        2
                        /* CLASS */
                      )) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("li", {
                        class: e.normalizeClass(["mm-steps__step", { done: b < I.value, on: b === I.value }]),
                        "aria-current": b === I.value ? "step" : void 0
                      }, [
                        g[10] || (g[10] = e.createElementVNode(
                          "i",
                          { "aria-hidden": "true" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(e.unref(it)[p]),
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
                  ref: r,
                  class: "mm-more"
                },
                [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "mm-more__btn",
                    "aria-label": B.$t("更多"),
                    "aria-expanded": E.value,
                    "data-test": "mm-project-more",
                    onClick: g[0] || (g[0] = e.withModifiers((p) => E.value = !E.value, ["stop"]))
                  }, [...g[11] || (g[11] = [
                    e.createElementVNode(
                      "i",
                      { class: "ri-more-fill" },
                      null,
                      -1
                      /* CACHED */
                    )
                  ])], 8, tg),
                  E.value ? (e.openBlock(), e.createElementBlock("div", lg, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      disabled: !a.value.can.editMembers,
                      "data-test": "mm-project-edit-members",
                      onClick: g[1] || (g[1] = (p) => {
                        E.value = !1, _.value = !0;
                      })
                    }, [
                      g[12] || (g[12] = e.createElementVNode(
                        "i",
                        { class: "ri-team-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(B.$t("编辑成员")),
                        1
                        /* TEXT */
                      )
                    ], 8, ng),
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      onClick: g[2] || (g[2] = (p) => {
                        E.value = !1, F();
                      })
                    }, [
                      g[13] || (g[13] = e.createElementVNode(
                        "i",
                        { class: "ri-refresh-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(B.$t("刷新")),
                        1
                        /* TEXT */
                      )
                    ])
                  ])) : e.createCommentVNode("v-if", !0)
                ],
                512
                /* NEED_PATCH */
              ),
              a.value.can.close && $.value.status === "active" ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn primary",
                disabled: c.value,
                "data-test": "mm-project-close",
                onClick: V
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
                  e.toDisplayString(B.$t("发起结项")),
                  1
                  /* TEXT */
                )
              ], 8, ag)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode(
              "p",
              og,
              e.toDisplayString(B.$t("负责人 {owner} · {n} 位成员 · {date} 创建", { owner: a.value.ownerName, n: a.value.members.length, date: e.unref(Vt)($.value.createdAt) })),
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
          i.value ? (e.openBlock(), e.createElementBlock("section", rg, [
            e.createElementVNode("header", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(B.$t("结项检查未通过，还有 {n} 项未完成", { n: i.value.length })),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-x",
                "aria-label": B.$t("关闭"),
                onClick: g[3] || (g[3] = (p) => i.value = null)
              }, [...g[15] || (g[15] = [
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
              e.toDisplayString(B.$t("结项要求：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("ul", dg, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(i.value, (p) => (e.openBlock(), e.createElementBlock("li", {
                  key: `${p.kind}-${p.id}`
                }, [
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["mm-tag", e.unref(Re)(p, a.value.tasks, { canArbitrate: !!a.value.can.close }).tone])
                    },
                    e.toDisplayString(e.unref(Re)(p, a.value.tasks, { canArbitrate: !!a.value.can.close }).chip),
                    3
                    /* TEXT, CLASS */
                  ),
                  e.createElementVNode("span", mg, [
                    e.createTextVNode(
                      e.toDisplayString(p.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "small",
                      null,
                      " · " + e.toDisplayString(p.reason),
                      1
                      /* TEXT */
                    )
                  ]),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    onClick: (b) => e.unref(Be)(e.unref(Re)(p, a.value.tasks, { canArbitrate: !!a.value.can.close }).link)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(e.unref(Re)(p, a.value.tasks, { canArbitrate: !!a.value.can.close }).action) + " ",
                      1
                      /* TEXT */
                    ),
                    g[16] || (g[16] = e.createElementVNode(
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
                e.toDisplayString(B.$t("{n} 场", { n: a.value.stats.meetings })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(B.$t("会议")),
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
                e.toDisplayString(B.$t("任务完成")),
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
                  e.toDisplayString(B.$t("逾期任务")),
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
                  e.toDisplayString(B.$t("处理中异议")),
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
                e.toDisplayString(e.unref(Le)(a.value.stats.weekRate)) + "%",
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(B.$t("本周完成率")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("nav", kg, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(L.value, (p) => (e.openBlock(), e.createElementBlock("button", {
                key: p.key,
                type: "button",
                role: "tab",
                "aria-selected": y.value === p.key,
                class: e.normalizeClass({ on: y.value === p.key }),
                "data-test": `mm-pd-tab-${p.key}`,
                onClick: (b) => y.value = p.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(p.title),
                  1
                  /* TEXT */
                ),
                p.count !== void 0 ? (e.openBlock(), e.createElementBlock(
                  "em",
                  yg,
                  e.toDisplayString(p.count),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, gg))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          e.createCommentVNode(" 概览 "),
          y.value === "overview" ? (e.openBlock(), e.createElementBlock("div", fg, [
            e.createElementVNode("div", Ng, [
              $.value.status === "active" && O.value.length ? (e.openBlock(), e.createElementBlock("section", Vg, [
                e.createElementVNode(
                  "h4",
                  null,
                  e.toDisplayString(B.$t("结项前需处理 · {n} 项", { n: O.value.length })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("ul", Eg, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(O.value, (p) => (e.openBlock(), e.createElementBlock("li", {
                      key: `${p.kind}-${p.id}`
                    }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: e.normalizeClass(["mm-tag", e.unref(Re)(p, a.value.tasks, { canArbitrate: !!a.value.can.close }).tone])
                        },
                        e.toDisplayString(e.unref(Re)(p, a.value.tasks, { canArbitrate: !!a.value.can.close }).chip),
                        3
                        /* TEXT, CLASS */
                      ),
                      e.createElementVNode("span", {
                        class: "t",
                        title: p.reason ? `${p.title} · ${p.reason}` : p.title
                      }, [
                        e.createTextVNode(
                          e.toDisplayString(p.title),
                          1
                          /* TEXT */
                        ),
                        p.reason ? (e.openBlock(), e.createElementBlock(
                          "small",
                          bg,
                          " · " + e.toDisplayString(p.reason),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ], 8, $g),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-link",
                        "data-test": `mm-blocker-${p.id}`,
                        onClick: (b) => e.unref(Be)(e.unref(Re)(p, a.value.tasks, { canArbitrate: !!a.value.can.close }).link)
                      }, [
                        e.createTextVNode(
                          e.toDisplayString(e.unref(Re)(p, a.value.tasks, { canArbitrate: !!a.value.can.close }).action) + " ",
                          1
                          /* TEXT */
                        ),
                        g[17] || (g[17] = e.createElementVNode(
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
                g[18] || (g[18] = e.createElementVNode(
                  "i",
                  { class: "ri-checkbox-circle-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(B.$t("会议、任务都已收尾，没有处理中的异议，可以发起结项。")),
                  1
                  /* TEXT */
                )
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("section", Bg, [
                e.createElementVNode(
                  "h4",
                  null,
                  e.toDisplayString(B.$t("各部门任务进度")),
                  1
                  /* TEXT */
                ),
                a.value.deptProgress.length ? (e.openBlock(), e.createElementBlock("ul", Dg, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(a.value.deptProgress, (p) => (e.openBlock(), e.createElementBlock("li", {
                      key: p.deptId
                    }, [
                      e.createElementVNode(
                        "span",
                        wg,
                        e.toDisplayString(p.name),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("i", Cg, [
                        e.createElementVNode(
                          "b",
                          {
                            style: e.normalizeStyle({ width: `${e.unref(Dt)(p.done, p.total)}%` })
                          },
                          null,
                          4
                          /* STYLE */
                        )
                      ]),
                      e.createElementVNode(
                        "span",
                        Tg,
                        e.toDisplayString(p.done) + "/" + e.toDisplayString(p.total),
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
                  e.toDisplayString(B.$t("还没有任务")),
                  1
                  /* TEXT */
                ))
              ])
            ]),
            e.createElementVNode("div", Ig, [
              e.createElementVNode("section", Mg, [
                e.createElementVNode("h4", null, [
                  e.createTextVNode(
                    e.toDisplayString(B.$t("关键决策")) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(B.$t("来自会议纪要")),
                    1
                    /* TEXT */
                  )
                ]),
                a.value.decisions.length ? (e.openBlock(), e.createElementBlock("ol", zg, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(a.value.decisions, (p, b) => (e.openBlock(), e.createElementBlock("li", { key: b }, [
                      g[20] || (g[20] = e.createElementVNode(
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
                          e.toDisplayString(p.text),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode("time", null, [
                          e.createTextVNode(
                            e.toDisplayString(e.unref($t)(p.at)),
                            1
                            /* TEXT */
                          ),
                          p.meetingTitle ? (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            { key: 0 },
                            [
                              g[19] || (g[19] = e.createTextVNode(
                                " · ",
                                -1
                                /* CACHED */
                              )),
                              p.meetingId ? (e.openBlock(), e.createElementBlock("button", {
                                key: 0,
                                type: "button",
                                class: "mm-linkish",
                                onClick: (H) => e.unref(Be)({ kind: "meeting", id: p.meetingId })
                              }, e.toDisplayString(p.meetingTitle), 9, jg)) : (e.openBlock(), e.createElementBlock(
                                e.Fragment,
                                { key: 1 },
                                [
                                  e.createTextVNode(
                                    e.toDisplayString(p.meetingTitle),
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
                  e.toDisplayString(B.$t("还没有定稿的决议")),
                  1
                  /* TEXT */
                ))
              ]),
              e.createElementVNode("section", Lg, [
                e.createElementVNode("h4", null, [
                  e.createTextVNode(
                    e.toDisplayString(B.$t("成员")) + " ",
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
                e.createElementVNode("div", Fg, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(a.value.members, (p) => (e.openBlock(), e.createElementBlock("i", {
                      key: p.id,
                      style: e.normalizeStyle({ background: e.unref(ge)(p.name).color }),
                      title: p.name,
                      "aria-label": p.name
                    }, e.toDisplayString(e.unref(ge)(p.name).text), 13, Pg))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])
            ])
          ])) : y.value === "meetings" ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 3 },
            [
              e.createCommentVNode(" 会议 "),
              e.createElementVNode("div", Ug, [
                e.createElementVNode("div", Og, [
                  e.createElementVNode(
                    "p",
                    Rg,
                    e.toDisplayString($.value.status === "active" ? B.$t("项目进行中才能新建会议。") : B.$t("项目已结项，不能再新建会议。")),
                    1
                    /* TEXT */
                  ),
                  g[22] || (g[22] = e.createElementVNode(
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
                    onClick: g[4] || (g[4] = (p) => k.value = !0)
                  }, [
                    g[21] || (g[21] = e.createElementVNode(
                      "i",
                      { class: "ri-add-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(B.$t("新建会议")),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0)
                ]),
                a.value.meetings.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                  "p",
                  qg,
                  e.toDisplayString(B.$t("这个项目还没有会议")),
                  1
                  /* TEXT */
                )),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(a.value.meetings, (p) => (e.openBlock(), e.createElementBlock("button", {
                    key: p.id,
                    type: "button",
                    class: "mm-mrow",
                    "data-test": `mm-pd-meeting-${p.id}`,
                    onClick: (b) => e.unref(Be)({ kind: "meeting", id: p.id })
                  }, [
                    e.createElementVNode("span", Hg, [
                      e.createElementVNode(
                        "strong",
                        null,
                        e.toDisplayString(p.title),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("small", null, [
                        e.createTextVNode(
                          e.toDisplayString(e.unref(Fe)(p.time)),
                          1
                          /* TEXT */
                        ),
                        p.confirmText ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(p.confirmText),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])
                    ]),
                    p.needsMe ? (e.openBlock(), e.createElementBlock(
                      "span",
                      Wg,
                      e.toDisplayString(B.$t("待你处理")),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", A(p.status)])
                      },
                      e.toDisplayString(e.unref(pt)[p.status] || p.status),
                      3
                      /* TEXT, CLASS */
                    ),
                    g[23] || (g[23] = e.createElementVNode(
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
          )) : y.value === "tasks" ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 4 },
            [
              e.createCommentVNode(" 任务 "),
              e.createElementVNode("div", Gg, [
                e.createVNode(ll, {
                  tasks: a.value.tasks,
                  "group-by": "status",
                  "empty-text": B.$t("这个项目还没有任务"),
                  onSelect: g[5] || (g[5] = (p) => e.unref(Be)({ kind: "task", id: p.id }))
                }, null, 8, ["tasks", "empty-text"])
              ])
            ],
            2112
            /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
          )) : y.value === "reports" ? (e.openBlock(), e.createBlock(rk, {
            key: 5,
            project: $.value,
            "focus-report-id": v.value,
            "can-generate": a.value.can.generateReport ?? $.value.status !== "archived",
            onChanged: h
          }, null, 8, ["project", "focus-report-id", "can-generate"])) : (e.openBlock(), e.createBlock(Sk, {
            key: 6,
            project: $.value,
            can: a.value.can,
            members: a.value.members,
            generating: !!a.value.summaryGenerating,
            "is-owner": T.value,
            onChanged: h
          }, null, 8, ["project", "can", "members", "generating", "is-owner"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      a.value && $.value ? (e.openBlock(), e.createBlock(Gk, {
        key: 3,
        open: _.value,
        "project-id": $.value.id,
        "owner-id": $.value.ownerId,
        "member-ids": $.value.memberIds,
        members: a.value.members,
        onClose: g[6] || (g[6] = (p) => _.value = !1),
        onSaved: w
      }, null, 8, ["open", "project-id", "owner-id", "member-ids", "members"])) : e.createCommentVNode("v-if", !0),
      a.value && $.value && k.value ? (e.openBlock(), e.createBlock(tl, {
        key: 4,
        "project-id": $.value.id,
        onClose: g[7] || (g[7] = (p) => k.value = !1),
        onCreated: Z
      }, null, 8, ["project-id"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Jg = /* @__PURE__ */ me(Yg, [["__scopeId", "data-v-1cad72dc"]]), Qg = {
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
  setup(n, { emit: u }) {
    const l = n, m = u, N = e.ref([]), s = e.ref([]), a = e.ref(!1), o = e.ref(""), c = e.reactive({ name: "", desc: "", ownerId: "", memberIds: [] }), f = e.computed(() => [.../* @__PURE__ */ new Set([...c.ownerId ? [c.ownerId] : [], ...c.memberIds])]);
    e.watch(() => l.open, async (v) => {
      if (!v) return;
      const i = de.value?.me.person?.id || "";
      Object.assign(c, { name: "", desc: "", ownerId: i, memberIds: i ? [i] : [] }), o.value = "";
      try {
        const E = await X("people.list");
        N.value = E?.people ?? [], s.value = E?.depts ?? [];
      } catch (E) {
        o.value = le.errorMessage(E);
      }
    }, { immediate: !0 }), e.watch(() => c.ownerId, (v) => {
      v && !c.memberIds.includes(v) && (c.memberIds = [v, ...c.memberIds]);
    });
    async function y() {
      a.value = !0, o.value = "";
      try {
        const v = await X("project.create", { name: c.name.trim(), desc: c.desc.trim(), ownerId: c.ownerId, memberIds: f.value });
        m("created", v);
      } catch (v) {
        o.value = le.errorMessage(v);
      } finally {
        a.value = !1;
      }
    }
    return (v, i) => (e.openBlock(), e.createBlock(ut, {
      open: n.open,
      title: v.$t("新建项目"),
      icon: "ri-folder-add-line",
      size: "lg",
      onClose: i[5] || (i[5] = (E) => m("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: i[4] || (i[4] = (E) => m("close"))
          },
          e.toDisplayString(v.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: a.value || !c.name.trim() || !c.ownerId,
          "data-test": "mm-pc-submit",
          onClick: y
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
            e.toDisplayString(v.$t("创建项目")),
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
              e.toDisplayString(v.$t("项目名称")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": i[0] || (i[0] = (E) => c.name = E),
              type: "text",
              maxlength: "60",
              placeholder: v.$t("如：A2 量产导入项目"),
              "data-test": "mm-pc-name"
            }, null, 8, Xg), [
              [e.vModelText, c.name]
            ])
          ]),
          e.createElementVNode("label", xg, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(v.$t("项目说明")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("textarea", {
              "onUpdate:modelValue": i[1] || (i[1] = (E) => c.desc = E),
              rows: "3",
              placeholder: v.$t("项目目标、范围、关键节点"),
              "data-test": "mm-pc-desc"
            }, null, 8, ey), [
              [e.vModelText, c.desc]
            ])
          ]),
          e.createElementVNode("div", ty, [
            e.createElementVNode("div", ly, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(v.$t("项目负责人")),
                1
                /* TEXT */
              ),
              e.createVNode(Ke, {
                modelValue: c.ownerId,
                "onUpdate:modelValue": i[2] || (i[2] = (E) => c.ownerId = E),
                people: N.value,
                depts: s.value,
                multiple: !1,
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("div", ny, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(v.$t("项目成员（{n} 人）", { n: f.value.length })),
                1
                /* TEXT */
              ),
              e.createVNode(Ke, {
                modelValue: c.memberIds,
                "onUpdate:modelValue": i[3] || (i[3] = (E) => c.memberIds = E),
                people: N.value,
                depts: s.value,
                locked: c.ownerId ? [c.ownerId] : [],
                "locked-hint": v.$t("负责人"),
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"])
            ])
          ]),
          e.createElementVNode(
            "p",
            ay,
            e.toDisplayString(v.$t("项目负责人自动成为成员；之后会议的主持人、参会人、任务负责人和接收任务的部门负责人也会自动加入。")),
            1
            /* TEXT */
          ),
          o.value ? (e.openBlock(), e.createElementBlock("p", oy, [
            i[6] || (i[6] = e.createElementVNode(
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
}), iy = /* @__PURE__ */ me(ry, [["__scopeId", "data-v-ed67c1d7"]]), cy = {
  class: "mm-projects",
  "data-test": "mm-projects-tab"
}, dy = { class: "mm-pagehead" }, my = {
  key: 0,
  class: "ss-note danger"
}, uy = { class: "mm-projects__grid" }, py = { class: "mm-plist" }, vy = { class: "mm-search" }, ky = ["placeholder", "aria-label"], gy = ["aria-label"], yy = ["aria-selected", "data-test", "onClick"], fy = {
  key: 0,
  class: "mm-plist__empty"
}, Ny = {
  key: 1,
  class: "mm-plist__empty"
}, Vy = ["data-test", "onClick"], Ey = { class: "mm-pcard__top" }, $y = {
  key: 0,
  class: "mm-pcard__over"
}, by = { class: "mm-pcard__bot" }, hy = { class: "mm-bar" }, _y = { class: "owner" }, By = { class: "mm-plist__foot" }, Sy = { class: "mm-projects__detail" }, Dy = {
  key: 1,
  class: "mm-projects__none"
}, wy = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectsTab",
  emits: ["role"],
  setup(n, { expose: u, emit: l }) {
    const m = ["active", "closing", "archived"], N = {
      active: t.t("没有进行中的项目"),
      closing: t.t("没有结项中的项目"),
      archived: t.t("没有已归档的项目")
    }, s = Ve.useNotificationStore(), a = e.ref([]), o = e.ref("active"), c = e.ref(""), f = e.ref(""), y = e.ref(0), v = e.ref(null), i = e.ref(!1), E = e.ref(!1), _ = e.ref(""), k = l;
    function r(p) {
      rt.value = p, k("role", p);
    }
    e.watch(f, (p) => {
      p || r("");
    });
    const $ = e.computed(() => Object.fromEntries(m.map((p) => [p, a.value.filter((b) => b.status === p).length]))), I = e.computed(() => {
      const p = c.value.trim().toLowerCase();
      return a.value.filter((b) => b.status === o.value && (!p || `${b.name} ${b.ownerName}`.toLowerCase().includes(p)));
    }), O = (p) => typeof p.rate == "number" && Number.isFinite(p.rate) ? Le(p.rate) : Dt(p.done, p.total);
    async function T() {
      E.value = !0;
      try {
        const p = await X("project.list", {});
        a.value = Array.isArray(p) ? p : [], _.value = "", A();
      } catch (p) {
        _.value = le.errorMessage(p);
      } finally {
        E.value = !1;
      }
    }
    let L = !0;
    function A() {
      const p = a.value.find((b) => b.id === f.value);
      if (p) {
        p.status !== o.value && (o.value = p.status);
        return;
      }
      if (!(f.value && v.value)) {
        if (L && !$.value[o.value]) {
          const b = m.find((H) => $.value[H] > 0);
          b && (o.value = b);
        }
        L = !1, f.value = I.value[0]?.id ?? "";
      }
    }
    e.watch(o, () => {
      I.value.some((p) => p.id === f.value) || (f.value = I.value[0]?.id ?? "");
    });
    function W(p) {
      f.value = p, v.value = null;
    }
    async function C(p) {
      if (a.value.some((b) => b.id === p)) return p;
      for (const b of a.value)
        try {
          const H = await X("project.get", { id: b.id });
          if (H?.project?.weeklyReports?.some((S) => S.id === p) || H?.project?.summary?.id === p) return b.id;
        } catch {
        }
      return "";
    }
    async function F() {
      const p = Me.value;
      if (p.tab !== "projects") return;
      const b = Xl(p.link);
      if (!b) return;
      let H = b.projectId || "", S = b.reportId;
      if (p.link?.kind === "report" && !p.link.anchor && (H = await C(p.link.id), H === p.link.id && (S = void 0)), !H) {
        s.warn(t.t("没找到要打开的项目或报告"));
        return;
      }
      const q = a.value.find((ne) => ne.id === H);
      q && (o.value = q.status), c.value = "", f.value = H, v.value = { tab: b.tab, reportId: S, seq: p.seq };
    }
    e.watch(() => Me.value.seq, () => {
      F();
    });
    async function V(p) {
      i.value = !1, s.success(t.t("项目已创建")), o.value = "active", c.value = "", await T(), p?.id && W(p.id);
    }
    let h = null, w = null, Z = 0;
    function K() {
      h && clearTimeout(h), h = setTimeout(() => {
        h = null, Z = Date.now(), T(), y.value += 1;
      }, 250);
    }
    function B() {
      h || Date.now() - Z < 800 || K();
    }
    u({ refresh: B });
    let g = !1;
    return e.onMounted(async () => {
      Z = Date.now(), await T(), !g && (await F(), !g && (w = Ue((p) => {
        p.type !== "changed" || !["all", "project", "task", "meeting", "org"].includes(p.scope) || K();
      })));
    }), e.onBeforeUnmount(() => {
      g = !0, w?.(), w = null, h && clearTimeout(h), rt.value = "";
    }), (p, b) => (e.openBlock(), e.createElementBlock("div", cy, [
      e.createElementVNode("header", dy, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(p.$t("项目")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(p.$t("汇总查看项目下的会议、任务和报告")),
          1
          /* TEXT */
        ),
        b[5] || (b[5] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.unref(de)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: "ss-btn",
          "data-test": "mm-project-new",
          onClick: b[0] || (b[0] = (H) => i.value = !0)
        }, [
          b[4] || (b[4] = e.createElementVNode(
            "i",
            { class: "ri-add-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(p.$t("新建项目")),
            1
            /* TEXT */
          )
        ])) : e.createCommentVNode("v-if", !0)
      ]),
      _.value ? (e.openBlock(), e.createElementBlock("p", my, [
        b[6] || (b[6] = e.createElementVNode(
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
      e.createElementVNode("div", uy, [
        e.createElementVNode("aside", py, [
          e.createElementVNode("label", vy, [
            b[7] || (b[7] = e.createElementVNode(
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
              "onUpdate:modelValue": b[1] || (b[1] = (H) => c.value = H),
              type: "search",
              placeholder: p.$t("搜索项目"),
              "aria-label": p.$t("搜索项目"),
              "data-test": "mm-projects-search"
            }, null, 8, ky), [
              [e.vModelText, c.value]
            ])
          ]),
          e.createElementVNode("div", {
            class: "mm-plist__filters",
            role: "tablist",
            "aria-label": p.$t("项目状态")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(m, (H) => e.createElementVNode("button", {
                key: H,
                type: "button",
                role: "tab",
                "aria-selected": o.value === H,
                class: e.normalizeClass({ on: o.value === H }),
                "data-test": `mm-projects-filter-${H}`,
                onClick: (S) => o.value = H
              }, [
                e.createTextVNode(
                  e.toDisplayString(e.unref(it)[H]) + " ",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString($.value[H]),
                  1
                  /* TEXT */
                )
              ], 10, yy)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, gy),
          E.value && !a.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            fy,
            e.toDisplayString(p.$t("加载中…")),
            1
            /* TEXT */
          )) : I.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            Ny,
            e.toDisplayString(c.value ? p.$t("没有匹配的项目") : N[o.value]),
            1
            /* TEXT */
          )),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(I.value, (H) => (e.openBlock(), e.createElementBlock("button", {
              key: H.id,
              type: "button",
              class: e.normalizeClass(["mm-pcard", { on: H.id === f.value }]),
              "data-test": `mm-project-card-${H.id}`,
              onClick: (S) => W(H.id)
            }, [
              e.createElementVNode("span", Ey, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(H.name),
                  1
                  /* TEXT */
                ),
                H.overdue > 0 ? (e.openBlock(), e.createElementBlock(
                  "span",
                  $y,
                  e.toDisplayString(p.$t("逾期 {n}", { n: H.overdue })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("span", by, [
                e.createElementVNode("i", hy, [
                  e.createElementVNode(
                    "b",
                    {
                      style: e.normalizeStyle({ width: `${O(H)}%` })
                    },
                    null,
                    4
                    /* STYLE */
                  )
                ]),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(O(H)) + "%",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  _y,
                  e.toDisplayString(H.ownerName),
                  1
                  /* TEXT */
                )
              ])
            ], 10, Vy))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode(
            "p",
            By,
            e.toDisplayString(p.$t("只显示你参与的项目")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", Sy, [
          f.value ? (e.openBlock(), e.createBlock(Jg, {
            key: 0,
            "project-id": f.value,
            "refresh-seq": y.value,
            focus: v.value,
            onChanged: T,
            onRole: r
          }, null, 8, ["project-id", "refresh-seq", "focus"])) : (e.openBlock(), e.createElementBlock("div", Dy, [
            b[9] || (b[9] = e.createElementVNode(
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
              e.toDisplayString(a.value.length ? p.$t("选择左侧的一个项目查看详情") : p.$t("还没有你参与的项目")),
              1
              /* TEXT */
            ),
            !a.value.length && e.unref(de)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              onClick: b[2] || (b[2] = (H) => i.value = !0)
            }, [
              b[8] || (b[8] = e.createElementVNode(
                "i",
                { class: "ri-add-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(p.$t("新建项目")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]))
        ])
      ]),
      e.createVNode(iy, {
        open: i.value,
        onClose: b[3] || (b[3] = (H) => i.value = !1),
        onCreated: V
      }, null, 8, ["open"])
    ]));
  }
}), Cy = /* @__PURE__ */ me(wy, [["__scopeId", "data-v-0f0a7b72"]]), Ty = {
  class: "mm-rec",
  "data-test": "mm-rec"
}, Iy = { class: "mm-rec__tip" }, My = {
  class: "mm-rec__script",
  "data-test": "mm-rec-script"
}, Ay = { class: "mm-rec__bar" }, zy = ["disabled"], jy = {
  key: 0,
  class: "mm-rec__dot"
}, Ly = { class: "mm-rec__meter" }, Fy = {
  key: 0,
  class: "ss-note warn"
}, Py = ["src"], Uy = {
  key: 2,
  class: "ss-note danger",
  "data-test": "mm-rec-error"
}, Ot = 10, Oy = 15, Ry = /* @__PURE__ */ e.defineComponent({
  __name: "VoiceRecorder",
  props: {
    script: {},
    disabled: { type: Boolean }
  },
  emits: ["recorded", "reset"],
  setup(n, { emit: u }) {
    const l = u, m = e.ref("idle"), N = e.ref(0), s = e.ref(0), a = e.ref(""), o = e.ref("");
    let c = null, f = null, y = [], v = null, i = 0, E = null, _ = 0;
    function k() {
      v && (clearInterval(v), v = null), i && (cancelAnimationFrame(i), i = 0);
      try {
        c?.getTracks().forEach((T) => T.stop());
      } catch {
      }
      c = null;
      try {
        E?.close();
      } catch {
      }
      E = null, s.value = 0;
    }
    function r() {
      for (const T of ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"])
        try {
          if (typeof MediaRecorder < "u" && MediaRecorder.isTypeSupported(T)) return T;
        } catch {
        }
      return "";
    }
    async function $() {
      a.value = "", o.value && (URL.revokeObjectURL(o.value), o.value = ""), l("reset");
      try {
        c = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !0, noiseSuppression: !1, autoGainControl: !0 } });
      } catch (L) {
        a.value = L?.name === "NotAllowedError" ? t.t("没有麦克风权限：请在系统设置 → 隐私与安全性 → 麦克风里允许本应用，或改用「导入录音文件」") : t.t("打不开麦克风：{p0}", { p0: L?.message || "-" }), k();
        return;
      }
      const T = r();
      try {
        f = T ? new MediaRecorder(c, { mimeType: T }) : new MediaRecorder(c);
      } catch (L) {
        a.value = t.t("这台电脑不支持录音：{p0}", { p0: L?.message || "-" }), k();
        return;
      }
      y = [], f.ondataavailable = (L) => {
        L.data && L.data.size && y.push(L.data);
      }, f.onstop = () => void O(f?.mimeType || T);
      try {
        E = new AudioContext();
        const L = E.createAnalyser();
        L.fftSize = 1024, E.createMediaStreamSource(c).connect(L);
        const A = new Uint8Array(L.fftSize), W = () => {
          L.getByteTimeDomainData(A);
          let C = 0;
          for (const F of A) C = Math.max(C, Math.abs(F - 128));
          s.value = Math.min(100, Math.round(C / 128 * 140)), i = requestAnimationFrame(W);
        };
        W();
      } catch {
      }
      _ = Date.now(), N.value = 0, m.value = "recording", f.start(250), v = setInterval(() => {
        N.value = Math.floor((Date.now() - _) / 1e3), N.value >= Oy && I();
      }, 200);
    }
    function I() {
      f && f.state !== "inactive" && f.stop(), v && (clearInterval(v), v = null);
    }
    async function O(T) {
      const L = Math.round((Date.now() - _) / 100) / 10;
      k(), m.value = "done", N.value = Math.round(L);
      const A = new Blob(y, { type: T || "audio/webm" });
      if (!A.size) {
        a.value = t.t("没有录到声音，请重录");
        return;
      }
      o.value = URL.createObjectURL(A);
      const W = new Uint8Array(await A.arrayBuffer());
      let C = "";
      for (let V = 0; V < W.length; V += 32768) C += String.fromCharCode(...W.subarray(V, V + 32768));
      const F = /ogg/.test(T) ? "ogg" : /mp4/.test(T) ? "m4a" : "webm";
      l("recorded", { data: btoa(C), ext: F, seconds: L });
    }
    return e.onBeforeUnmount(() => {
      try {
        f && f.state !== "inactive" && f.stop();
      } catch {
      }
      k(), o.value && URL.revokeObjectURL(o.value);
    }), (T, L) => (e.openBlock(), e.createElementBlock("div", Ty, [
      e.createElementVNode(
        "p",
        Iy,
        e.toDisplayString(T.$t("请在安静的地方，用平时开会说话的音量和语速，朗读下面这段话：")),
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
          L[0] || (L[0] = e.createElementVNode(
            "i",
            { class: "ri-mic-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(m.value === "idle" ? T.$t("开始录音") : T.$t("重录")),
            1
            /* TEXT */
          )
        ], 10, zy)) : (e.openBlock(), e.createElementBlock("button", {
          key: 1,
          type: "button",
          class: "ss-btn danger",
          "data-test": "mm-rec-stop",
          onClick: I
        }, [
          L[1] || (L[1] = e.createElementVNode(
            "i",
            { class: "ri-stop-circle-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(T.$t("停止录音")),
            1
            /* TEXT */
          )
        ])),
        e.createElementVNode(
          "span",
          {
            class: e.normalizeClass(["mm-rec__time", { live: m.value === "recording", short: N.value > 0 && N.value < Ot && m.value !== "recording" }])
          },
          [
            m.value === "recording" ? (e.openBlock(), e.createElementBlock("i", jy)) : e.createCommentVNode("v-if", !0),
            e.createTextVNode(
              e.toDisplayString(T.$t("{s} 秒", { s: N.value })),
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
              style: e.normalizeStyle({ width: `${s.value}%` })
            },
            null,
            4
            /* STYLE */
          )
        ])
      ]),
      m.value === "done" && N.value < Ot ? (e.openBlock(), e.createElementBlock("p", Fy, [
        L[2] || (L[2] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(T.$t("录音不足 10 秒，建议重录")),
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
      }, null, 8, Py)) : e.createCommentVNode("v-if", !0),
      a.value ? (e.openBlock(), e.createElementBlock("p", Uy, [
        L[3] || (L[3] = e.createElementVNode(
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
}), ol = /* @__PURE__ */ me(Ry, [["__scopeId", "data-v-f9d93abd"]]), qy = {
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
}, kf = ["data-test"], gf = { class: "mm-sv__ck" }, yf = ["checked", "disabled", "aria-label", "title", "data-test", "onChange"], ff = ["data-test"], Nf = { class: "mm-sv__st" }, Vf = ["title"], Ef = ["title", "data-test"], $f = ["title", "data-test"], bf = { class: "mono" }, hf = ["data-test"], _f = { class: "mono" }, Bf = { class: "num" }, Sf = ["disabled", "data-test", "onClick"], Df = ["disabled", "onClick"], wf = ["disabled", "data-test", "onClick"], Cf = ["disabled", "data-test", "title", "onClick"], Tf = ["disabled", "data-test", "onClick"], If = ["disabled", "data-test", "onClick"], Mf = ["disabled", "data-test", "onClick"], Af = ["disabled", "data-test", "onClick"], zf = ["disabled", "data-test", "onClick"], jf = ["onClick"], Lf = { class: "mm-sv__foot" }, Ff = ["aria-label"], Pf = ["disabled", "aria-label"], Uf = ["aria-current", "onClick"], Of = ["disabled", "aria-label"], Rf = {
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
    const u = [
      { key: "all", title: t.t("全部人员") },
      { key: "missing", title: t.t("未采集") },
      { key: "collected", title: t.t("已采集") }
    ], l = n, m = Ae.useDialog(), N = Ve.useNotificationStore(), s = e.ref([]), a = e.ref(!1), o = e.ref(!1), c = e.ref(""), f = e.ref({}), y = e.ref(null), v = e.ref("all"), i = e.ref(""), E = e.ref(1), _ = e.ref(!1), k = e.reactive({ personId: "", path: "", consent: !1 }), r = e.ref(""), $ = e.ref(null), I = e.ref(!1), O = e.reactive({ personId: "", consent: !1, recorded: null }), T = e.ref(""), L = e.computed(() => !!de.value?.pushChannel || !!de.value?.wecomConnected), A = e.computed(() => de.value?.me.person?.id || ""), W = e.computed(() => !!de.value?.me.isAdmin);
    function C(P) {
      const R = P.collectedBy && P.collectedBy !== P.person.id ? t.t("{name} 代为采集", { name: P.collectedByName || P.collectedBy }) : t.t("本人采集");
      return t.t("{who}授权 · {by}", { who: P.consentBy && P.consentBy !== P.person.id ? P.consentByName || P.consentBy : t.t("本人"), by: R });
    }
    function F(P) {
      const R = P.quality;
      return R ? t.t("有效语音 {s} 秒 · 信噪比 {snr} dB · 音量 {lv} dB", { s: R.speechSec, snr: R.snrDb, lv: R.levelDb }) : "";
    }
    function V(P) {
      return (P.samples || []).map((R) => t.t("{title}（{s} 秒）", { title: R.meetingTitle || R.meetingId, s: R.seconds })).join(`
`);
    }
    const h = e.computed(() => de.value?.pushChannel === "webhook"), w = e.computed(() => s.value.filter((P) => P.status === "collected").length), Z = e.computed(() => Dt(w.value, s.value.length)), K = (P) => P === "all" ? s.value.length : s.value.filter((R) => R.status === P).length, B = e.computed(() => s.value.filter((P) => v.value === "all" || P.status === v.value).filter((P) => wt(P.person, P.deptName, i.value)).sort((P, R) => P.status === R.status ? (R.enrolledAt || 0) - (P.enrolledAt || 0) : P.status === "missing" ? -1 : 1)), g = e.computed(() => Xt(B.value, E.value, a1)), p = e.ref(/* @__PURE__ */ new Set()), b = e.ref(null), H = e.computed(() => p.value.size > 0), S = e.computed(() => B.value.filter((P) => !P.left).map((P) => P.person.id)), q = e.computed(() => xt(p.value, S.value));
    e.watch([q, b], ([P, R]) => {
      R && (R.indeterminate = P === "some");
    }, { immediate: !0 });
    const ne = e.computed(() => Pt(s.value, p.value)), re = e.computed(() => s.value.filter((P) => !P.left && P.status === "missing").length), ie = e.computed(() => H.value ? t.t("复制所选 {n} 人的链接", { n: ne.value.rows.length }) : re.value ? t.t("复制采集链接（未采集 {n} 人）", { n: re.value }) : t.t("复制采集链接")), _e = e.computed(() => H.value ? h.value ? t.t("发到企微群（所选 {n} 人）", { n: ne.value.rows.length }) : t.t("推送给所选 {n} 人", { n: ne.value.rows.length }) : h.value ? t.t("发送到企微群（未采集 {n} 人）", { n: re.value }) : t.t("推送到企微（未采集 {n} 人）", { n: re.value }));
    function Ee(P) {
      if (P.left) return;
      const R = new Set(p.value);
      R.has(P.person.id) ? R.delete(P.person.id) : R.add(P.person.id), p.value = R;
    }
    function te() {
      p.value = xl(p.value, S.value);
    }
    function oe() {
      p.value = /* @__PURE__ */ new Set();
    }
    async function U() {
      a.value = !0;
      try {
        const P = await X("voiceprint.list");
        if (s.value = Array.isArray(P) ? P : [], p.value.size) {
          const R = new Set(s.value.filter((ve) => !ve.left).map((ve) => ve.person.id)), Y = new Set([...p.value].filter((ve) => R.has(ve)));
          Y.size !== p.value.size && (p.value = Y);
        }
        c.value = "";
      } catch (P) {
        c.value = le.errorMessage(P);
      } finally {
        a.value = !1;
      }
    }
    e.watch(() => l.refreshSeq, () => {
      U();
    }, { immediate: !0 }), e.watch(() => O.personId, () => {
      O.consent = !1;
    });
    const x = (P) => s.value.find((R) => R.person.id === P)?.person.name || l.people.find((R) => R.id === P)?.name || P, d = e.computed(() => {
      const P = s.value.find((ve) => ve.person.id === O.personId), R = P?.person || l.people.find((ve) => ve.id === O.personId), Y = P?.deptName || l.depts.find((ve) => ve.id === R?.deptId)?.name || "";
      return t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
        dept: Y,
        name: R?.name || ""
      });
    });
    async function D() {
      const P = await X("voiceprint.link"), R = {};
      if (P && typeof P == "object" && Array.isArray(P.links))
        for (const $e of P.links) $e?.personId && $e.url && (R[$e.personId] = $e.url);
      const Y = de.value?.me.person?.id, ve = dt(P);
      if (Y && ve && !R[Y] && (R[Y] = ve), !Object.keys(R).length) throw new Error(t.t("没拿到采集链接，请先在「手机端」开启手机页服务"));
      return f.value = R, R;
    }
    async function M() {
      o.value = !0, c.value = "";
      try {
        const P = await D(), R = Pt(s.value, p.value, { fallbackAll: !0 }), Y = R.rows.filter(($e) => P[$e.person.id]);
        if (!Y.length) throw new Error(t.t("没拿到所选员工的采集链接"));
        const ve = Y.map(($e) => `${$e.person.name}${$e.deptName ? ` · ${$e.deptName}` : ""}${t.t("：")}${P[$e.person.id]}`).join(`
`);
        await mt(ve) ? N.success(R.mode === "picked" ? t.t("已复制所选 {n} 人的采集链接（每人一条，请分别发给本人）", { n: Y.length }) : R.mode === "missing" ? t.t("已复制 {n} 位未采集员工的采集链接（每人一条，请分别发给本人）", { n: Y.length }) : t.t("已复制 {n} 人的采集链接", { n: Y.length })) : c.value = t.t("复制失败，请重试");
      } catch (P) {
        c.value = le.errorMessage(P);
      } finally {
        o.value = !1;
      }
    }
    async function ae(P) {
      o.value = !0, c.value = "";
      try {
        const Y = (f.value[P.person.id] ? f.value : await D())[P.person.id];
        if (!Y) throw new Error(t.t("没拿到 {name} 的采集链接", { name: P.person.name }));
        await mt(Y) && N.success(t.t("已复制 {name} 的采集链接", { name: P.person.name }));
      } catch (R) {
        c.value = le.errorMessage(R);
      } finally {
        o.value = !1;
      }
    }
    async function ye() {
      const P = ne.value, R = P.mode === "picked", Y = R && P.collected ? t.t("其中 {k} 人已采集过声纹，会收到重新采集邀请。", { k: P.collected }) : "";
      if (await m.confirm({
        title: h.value ? t.t("发送到企微群") : t.t("推送到企微"),
        message: R ? (h.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒所选的 {n} 人？", { n: P.rows.length }) : t.t("给所选的 {n} 人逐个推送声纹采集卡片？", { n: P.rows.length })) + Y : h.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒还没采集的人（已采集的不打扰）？") : t.t("给还没采集的人逐个推送声纹采集卡片（已采集的不打扰）？")
      })) {
        o.value = !0, c.value = "", y.value = null;
        try {
          const $e = await X(
            "voiceprint.send",
            R ? { personIds: P.rows.map((We) => We.person.id) } : void 0
          );
          y.value = { sent: Number($e?.sent) || 0, failed: Array.isArray($e?.failed) ? $e.failed : [] }, $e?.skipped ? N.success(t.t("所有人都已采集过声纹，不用再发")) : y.value.failed.length || N.success($e?.group ? t.t("采集邀请已发到企微群") : t.t("采集卡片已推送到企微"));
        } catch ($e) {
          c.value = le.errorMessage($e);
        } finally {
          o.value = !1;
        }
      }
    }
    async function ue(P) {
      if (await m.confirm({
        title: t.t("删除声纹（撤回授权）"),
        message: t.t("删除 {name} 的声纹样本和授权记录？之后的会议里不再能自动识别 TA，需要重新授权采集。", { name: P.person.name }),
        danger: !0,
        confirmLabel: t.t("删除")
      })) {
        o.value = !0, c.value = "";
        try {
          await X("voiceprint.delete", { personId: P.person.id }), N.success(t.t("已删除并撤回授权")), await U();
        } catch (Y) {
          c.value = le.errorMessage(Y);
        } finally {
          o.value = !1;
        }
      }
    }
    async function fe(P) {
      if (await m.confirm({
        title: t.t("删除补充样本"),
        message: t.t("删除 {name} 从会议里补充的 {n} 条声纹样本？注册时录的声纹不受影响。", { name: P.person.name, n: P.extraCount || 0 }),
        confirmLabel: t.t("删除"),
        danger: !0
      })) {
        o.value = !0, c.value = "";
        try {
          await X("voiceprint.samples.clear", { personId: P.person.id }), N.success(t.t("已删除补充样本")), await U();
        } catch (Y) {
          c.value = le.errorMessage(Y);
        } finally {
          o.value = !1;
        }
      }
    }
    async function ke(P) {
      const R = !P.autoLearn;
      if (!(!R && !await m.confirm({
        title: t.t("关闭会议补充"),
        message: t.t("关闭后不再从会议里补充样本，已补充的 {n} 条样本会一并删除；注册时录的声纹不受影响。", { n: P.extraCount || 0 }),
        confirmLabel: t.t("关闭并删除样本"),
        danger: !0
      }))) {
        o.value = !0, c.value = "";
        try {
          await X("voiceprint.autoLearn.set", { enabled: R, ...P.person.id !== A.value ? { personId: P.person.id } : {} }), N.success(R ? t.t("已开启：之后确认会议发言时会自动补充声纹") : t.t("已关闭并删除会议补充样本")), await U();
        } catch (Y) {
          c.value = le.errorMessage(Y);
        } finally {
          o.value = !1;
        }
      }
    }
    function ce(P) {
      Object.assign(k, { personId: P, path: "", consent: !1 }), r.value = "", $.value && ($.value.value = ""), _.value = !0;
    }
    function he(P) {
      const R = P.target.files?.[0];
      k.path = nn(R), r.value = R && !k.path ? t.t("读不到这个文件的本机路径，请选择电脑上的录音文件") : "";
    }
    async function Se() {
      o.value = !0, r.value = "";
      try {
        await X("voiceprint.enroll", { personId: k.personId, path: k.path, consent: !0 }), _.value = !1, N.success(t.t("声纹已采集")), await U();
      } catch (P) {
        r.value = le.errorMessage(P);
      } finally {
        o.value = !1;
      }
    }
    function Pe(P) {
      Object.assign(O, { personId: P, consent: !1, recorded: null }), T.value = "", I.value = !0;
    }
    async function Oe() {
      if (!(!O.recorded || !O.personId)) {
        o.value = !0, T.value = "";
        try {
          const P = await X("voiceprint.enrollData", {
            personId: O.personId,
            consent: !0,
            data: O.recorded.data,
            ext: O.recorded.ext
          });
          I.value = !1, N.success(P?.seconds ? t.t("声纹已采集（{s} 秒）", { s: P.seconds }) : t.t("声纹已采集")), await U();
        } catch (P) {
          T.value = le.errorMessage(P);
        } finally {
          o.value = !1;
        }
      }
    }
    return (P, R) => (e.openBlock(), e.createElementBlock("div", qy, [
      e.createElementVNode("header", Ky, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(P.$t("声纹库")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(P.$t("员工在企微里打开采集链接，授权同意后录 10～15 秒，用于会议发言人识别（只在本场参会人中比对）")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", Hy, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: o.value || H.value && !ne.value.rows.length,
            "data-test": "mm-vp-copy",
            onClick: M
          }, [
            R[16] || (R[16] = e.createElementVNode(
              "i",
              { class: "ri-link" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(ie.value),
              1
              /* TEXT */
            )
          ], 8, Wy),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !L.value || H.value && !ne.value.rows.length,
            title: L.value ? "" : P.$t("未连接企微"),
            "data-test": "mm-vp-send",
            onClick: ye
          }, [
            R[17] || (R[17] = e.createElementVNode(
              "i",
              { class: "ri-send-plane-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(_e.value),
              1
              /* TEXT */
            )
          ], 8, Gy)
        ])
      ]),
      L.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Yy, [
        R[18] || (R[18] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(P.$t("未连接企微：先在「消息推送」里配置企微自建应用或群机器人才能推送；也可以复制采集链接自己发。采集链接要先在「手机端」开启手机页服务。")),
          1
          /* TEXT */
        )
      ])),
      e.createElementVNode(
        "p",
        Jy,
        e.toDisplayString(P.$t("每人的采集链接都带本人令牌（等同免登），只能本人打开录自己的声纹；复制时按人一条一行。")),
        1
        /* TEXT */
      ),
      y.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 1,
          class: e.normalizeClass(["ss-note", y.value.failed.length ? "warn" : "ok"]),
          "data-test": "mm-vp-send-result"
        },
        [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(y.value.failed.length ? "ri-alert-line" : "ri-checkbox-circle-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            " " + e.toDisplayString(P.$t("已推送 {a} 人", { a: y.value.sent })),
            1
            /* TEXT */
          ),
          y.value.failed.length ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(P.$t("，{b} 人失败：{names}", { b: y.value.failed.length, names: y.value.failed.slice(0, 6).map((Y) => P.$t("{p0}（{p1}）", { p0: x(Y.personId), p1: Y.error })).join(P.$t("；")) })),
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
      c.value ? (e.openBlock(), e.createElementBlock("p", Qy, [
        R[19] || (R[19] = e.createElementVNode(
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
      H.value ? (e.openBlock(), e.createElementBlock("div", Zy, [
        R[20] || (R[20] = e.createElementVNode(
          "i",
          { class: "ri-checkbox-multiple-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("span", null, [
          e.createTextVNode(
            e.toDisplayString(P.$t("已选 {n} 人", { n: ne.value.rows.length })),
            1
            /* TEXT */
          ),
          ne.value.collected ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(P.$t("（其中 {k} 人已采集，会收到重新采集邀请）", { k: ne.value.collected })),
                1
                /* TEXT */
              )
            ],
            64
            /* STABLE_FRAGMENT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        R[21] || (R[21] = e.createElementVNode(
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
            onClick: oe
          },
          e.toDisplayString(P.$t("清空选择")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", Xy, [
        e.createElementVNode("div", xy, [
          e.createElementVNode(
            "b",
            null,
            e.toDisplayString(w.value),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            "/ " + e.toDisplayString(P.$t("{n} 人", { n: s.value.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(P.$t("已采集")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", ef, [
          e.createElementVNode("i", tf, [
            e.createElementVNode(
              "b",
              {
                style: e.normalizeStyle({ width: `${Z.value}%` })
              },
              null,
              4
              /* STYLE */
            )
          ]),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(P.$t("覆盖率 {p}% · 还有 {n} 人未采集", { p: Z.value, n: s.value.length - w.value })),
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
            e.renderList(u, (Y) => e.createElementVNode("button", {
              key: Y.key,
              type: "button",
              role: "tab",
              "aria-selected": v.value === Y.key,
              class: e.normalizeClass({ on: v.value === Y.key }),
              "data-test": `mm-vp-filter-${Y.key}`,
              onClick: (ve) => {
                v.value = Y.key, E.value = 1;
              }
            }, [
              e.createTextVNode(
                e.toDisplayString(Y.title) + " ",
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "em",
                null,
                e.toDisplayString(K(Y.key)),
                1
                /* TEXT */
              )
            ], 10, af)),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        R[25] || (R[25] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", of, [
          R[22] || (R[22] = e.createElementVNode(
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
            "onUpdate:modelValue": R[0] || (R[0] = (Y) => i.value = Y),
            type: "search",
            placeholder: P.$t("搜索员工"),
            "aria-label": P.$t("搜索员工"),
            onInput: R[1] || (R[1] = (Y) => E.value = 1)
          }, null, 40, sf), [
            [e.vModelText, i.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-record",
          onClick: R[2] || (R[2] = (Y) => Pe(""))
        }, [
          R[23] || (R[23] = e.createElementVNode(
            "i",
            { class: "ri-mic-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(P.$t("现场录音")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-import",
          onClick: R[3] || (R[3] = (Y) => ce(""))
        }, [
          R[24] || (R[24] = e.createElementVNode(
            "i",
            { class: "ri-upload-2-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(P.$t("导入录音代为采集")),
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
                  ref: b,
                  type: "checkbox",
                  checked: q.value === "all",
                  disabled: !S.value.length,
                  "aria-label": P.$t("全选当前筛选结果"),
                  title: P.$t("全选当前筛选结果（共 {n} 人，跨分页）", { n: S.value.length }),
                  "data-test": "mm-vp-pick-all",
                  onChange: te
                }, null, 40, mf)
              ]),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(P.$t("员工")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(P.$t("部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(P.$t("状态")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(P.$t("授权时间（个保法单独同意）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(P.$t("采集时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                uf,
                e.toDisplayString(P.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            g.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", pf, [
              e.createElementVNode(
                "td",
                vf,
                e.toDisplayString(a.value ? P.$t("加载中…") : P.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(g.value.rows, (Y) => (e.openBlock(), e.createElementBlock("tr", {
                key: Y.person.id,
                class: e.normalizeClass({ picked: p.value.has(Y.person.id) }),
                "data-test": `mm-vp-row-${Y.person.id}`
              }, [
                e.createElementVNode("td", gf, [
                  e.createElementVNode("input", {
                    type: "checkbox",
                    checked: p.value.has(Y.person.id),
                    disabled: !!Y.left,
                    "aria-label": P.$t("选择 {name}", { name: Y.person.name }),
                    title: Y.left ? P.$t("已离职，不能发送") : "",
                    "data-test": `mm-vp-pick-${Y.person.id}`,
                    onChange: (ve) => Ee(Y)
                  }, null, 40, yf)
                ]),
                e.createElementVNode("td", null, [
                  e.createVNode(Ze, {
                    name: Y.person.name
                  }, null, 8, ["name"]),
                  Y.left ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sv__left",
                    "data-test": `mm-vp-left-${Y.person.id}`
                  }, e.toDisplayString(P.$t("已离职")), 9, ff)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(Y.deptName || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", null, [
                  e.createElementVNode("span", Nf, [
                    e.createElementVNode("span", {
                      class: e.normalizeClass(["ss-chip", Y.status === "collected" ? "ok" : "warn"]),
                      title: F(Y)
                    }, e.toDisplayString(Y.status === "collected" ? P.$t("已采集") : P.$t("未采集")), 11, Vf),
                    Y.needsUpdate ? (e.openBlock(), e.createElementBlock("span", {
                      key: 0,
                      class: "ss-chip warn",
                      title: P.$t("这份声纹是旧模型采的。本机已装更准的声纹模型，请本人用采集链接重录一次（只要有一位参会人还是旧声纹，整场就只能用旧模型认人）"),
                      "data-test": `mm-vp-old-${Y.person.id}`
                    }, e.toDisplayString(P.$t("建议重录")), 9, Ef)) : e.createCommentVNode("v-if", !0),
                    Y.autoLearn ? (e.openBlock(), e.createElementBlock("span", {
                      key: 1,
                      class: "mm-sv__learn",
                      title: P.$t("确认会议发言后，用本人的发言自动补充声纹"),
                      "data-test": `mm-vp-learn-${Y.person.id}`
                    }, [
                      R[26] || (R[26] = e.createElementVNode(
                        "i",
                        { class: "ri-loop-right-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(Y.extraCount ? P.$t("会议补充 {n} 条", { n: Y.extraCount }) : P.$t("会议补充已开")),
                        1
                        /* TEXT */
                      )
                    ], 8, $f)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("td", bf, [
                  e.createTextVNode(
                    e.toDisplayString(Y.consentAt ? e.unref(Fe)(Y.consentAt, !0) : "—") + " ",
                    1
                    /* TEXT */
                  ),
                  Y.consentAt ? (e.openBlock(), e.createElementBlock("small", {
                    key: 0,
                    class: "mm-sv__who",
                    "data-test": `mm-vp-who-${Y.person.id}`
                  }, e.toDisplayString(C(Y)), 9, hf)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  _f,
                  e.toDisplayString(Y.enrolledAt ? e.unref(Fe)(Y.enrolledAt) : "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", Bf, [
                  Y.status === "collected" && Y.left ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link danger",
                    disabled: o.value,
                    "data-test": `mm-vp-del-${Y.person.id}`,
                    onClick: (ve) => ue(Y)
                  }, e.toDisplayString(P.$t("删除（已离职）")), 9, Sf)) : Y.status === "collected" ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      Y.person.id === A.value ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": "mm-vp-learn-toggle",
                            onClick: (ve) => ke(Y)
                          }, e.toDisplayString(Y.autoLearn ? P.$t("关闭会议补充") : P.$t("开启会议补充")), 9, Df),
                          R[27] || (R[27] = e.createElementVNode(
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
                      )) : W.value && Y.autoLearn ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": `mm-vp-learn-off-${Y.person.id}`,
                            onClick: (ve) => ke(Y)
                          }, e.toDisplayString(P.$t("关闭会议补充")), 9, wf),
                          R[28] || (R[28] = e.createElementVNode(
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
                      Y.extraCount && (Y.person.id === A.value || W.value) ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": `mm-vp-samples-clear-${Y.person.id}`,
                            title: V(Y),
                            onClick: (ve) => fe(Y)
                          }, e.toDisplayString(P.$t("删除补充样本")), 9, Cf),
                          R[29] || (R[29] = e.createElementVNode(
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
                      Y.needsUpdate ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 3 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": `mm-vp-copy-${Y.person.id}`,
                            onClick: (ve) => ae(Y)
                          }, e.toDisplayString(P.$t("复制重录链接")), 9, Tf),
                          R[30] || (R[30] = e.createElementVNode(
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
                        "data-test": `mm-vp-rec-${Y.person.id}`,
                        onClick: (ve) => Pe(Y.person.id)
                      }, e.toDisplayString(P.$t("现场重录")), 9, If),
                      R[31] || (R[31] = e.createElementVNode(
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
                        "data-test": `mm-vp-del-${Y.person.id}`,
                        onClick: (ve) => ue(Y)
                      }, e.toDisplayString(P.$t("删除（撤回授权）")), 9, Mf)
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
                        "data-test": `mm-vp-rec-${Y.person.id}`,
                        onClick: (ve) => Pe(Y.person.id)
                      }, e.toDisplayString(P.$t("现场录音")), 9, Af),
                      R[32] || (R[32] = e.createElementVNode(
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
                        "data-test": `mm-vp-copy-${Y.person.id}`,
                        onClick: (ve) => ae(Y)
                      }, e.toDisplayString(P.$t("复制链接")), 9, zf),
                      R[33] || (R[33] = e.createElementVNode(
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
                        onClick: (ve) => ce(Y.person.id)
                      }, e.toDisplayString(P.$t("代为采集")), 9, jf)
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
          e.toDisplayString(P.$t("共 {n} 人", { n: B.value.length })),
          1
          /* TEXT */
        ),
        R[36] || (R[36] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        g.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": P.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: g.value.page <= 1,
            "aria-label": P.$t("上一页"),
            onClick: R[4] || (R[4] = (Y) => E.value = g.value.page - 1)
          }, [...R[34] || (R[34] = [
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
            e.renderList(g.value.pages, (Y) => (e.openBlock(), e.createElementBlock("button", {
              key: Y,
              type: "button",
              class: e.normalizeClass({ on: Y === g.value.page }),
              "aria-current": Y === g.value.page ? "page" : void 0,
              onClick: (ve) => E.value = Y
            }, e.toDisplayString(Y), 11, Uf))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: g.value.page >= g.value.pages,
            "aria-label": P.$t("下一页"),
            onClick: R[5] || (R[5] = (Y) => E.value = g.value.page + 1)
          }, [...R[35] || (R[35] = [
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
      e.createVNode(ut, {
        open: _.value,
        title: P.$t("导入录音代为采集"),
        icon: "ri-mic-line",
        size: "md",
        description: P.$t("管理员代员工导入一段 10～15 秒、只有本人说话的清晰录音。必须先取得本人对采集声纹的单独同意。"),
        onClose: R[9] || (R[9] = (Y) => _.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: R[8] || (R[8] = (Y) => _.value = !1)
            },
            e.toDisplayString(P.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !k.personId || !k.path || !k.consent,
            "data-test": "mm-vp-import-submit",
            onClick: Se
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
              e.toDisplayString(P.$t("校验并采集")),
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
                e.toDisplayString(P.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(Ke, {
                modelValue: k.personId,
                "onUpdate:modelValue": R[6] || (R[6] = (Y) => k.personId = Y),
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
                e.toDisplayString(P.$t("录音文件")),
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
                  onChange: he
                },
                null,
                544
                /* NEED_HYDRATION, NEED_PATCH */
              ),
              k.path ? (e.openBlock(), e.createElementBlock(
                "small",
                Hf,
                e.toDisplayString(k.path),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("label", Wf, [
              e.withDirectives(e.createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": R[7] || (R[7] = (Y) => k.consent = Y),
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
                e.toDisplayString(P.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )
            ]),
            r.value ? (e.openBlock(), e.createElementBlock("p", Gf, [
              R[37] || (R[37] = e.createElementVNode(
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
          ])
        ]),
        _: 1
        /* STABLE */
      }, 8, ["open", "title", "description"]),
      e.createVNode(ut, {
        open: I.value,
        title: P.$t("现场录音采集声纹"),
        icon: "ri-mic-line",
        size: "md",
        description: P.$t("直接用本机麦克风录 10～15 秒声音；请由被采集人本人朗读并授权同意。"),
        onClose: R[15] || (R[15] = (Y) => I.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: R[14] || (R[14] = (Y) => I.value = !1)
            },
            e.toDisplayString(P.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !O.personId || !O.recorded || !O.consent,
            "data-test": "mm-vp-rec-submit",
            onClick: Oe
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
              e.toDisplayString(P.$t("提交声纹")),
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
                e.toDisplayString(P.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(Ke, {
                modelValue: O.personId,
                "onUpdate:modelValue": R[10] || (R[10] = (Y) => O.personId = Y),
                people: n.people,
                depts: n.depts,
                multiple: !1,
                "max-height": 180
              }, null, 8, ["modelValue", "people", "depts"]),
              O.personId ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                "small",
                Zf,
                e.toDisplayString(P.$t("先选被采集的是谁：不会默认成你自己，免得把别人的声音记到你名下")),
                1
                /* TEXT */
              ))
            ]),
            I.value ? (e.openBlock(), e.createBlock(ol, {
              key: 0,
              script: d.value,
              disabled: o.value,
              onRecorded: R[11] || (R[11] = (Y) => O.recorded = Y),
              onReset: R[12] || (R[12] = (Y) => O.recorded = null)
            }, null, 8, ["script", "disabled"])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", Xf, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": R[13] || (R[13] = (Y) => O.consent = Y),
                type: "checkbox",
                disabled: !O.personId,
                "data-test": "mm-vp-rec-consent"
              }, null, 8, xf), [
                [e.vModelCheckbox, O.consent]
              ]),
              O.personId ? (e.openBlock(), e.createElementBlock(
                "span",
                t1,
                e.toDisplayString(O.personId === A.value ? P.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。") : P.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "span",
                e1,
                e.toDisplayString(P.$t("选好员工后在这里确认授权")),
                1
                /* TEXT */
              ))
            ]),
            T.value ? (e.openBlock(), e.createElementBlock("p", l1, [
              R[38] || (R[38] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(T.value),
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
}), s1 = /* @__PURE__ */ me(o1, [["__scopeId", "data-v-de34ed81"]]), r1 = {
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
}, N1 = { class: "mm-so__diff" }, V1 = ["disabled", "aria-expanded", "onClick"], E1 = {
  key: 1,
  class: "mm-so__names"
}, $1 = {
  key: 4,
  class: "ss-muted"
}, b1 = { class: "mm-so__cols" }, h1 = ["aria-label"], _1 = { class: "mm-so__cap" }, B1 = ["data-test", "onClick"], S1 = {
  key: 0,
  class: "ss-muted"
}, D1 = { class: "ss-table-wrap" }, w1 = { class: "ss-table" }, C1 = { key: 0 }, T1 = {
  colspan: "7",
  class: "mm-so__empty"
}, I1 = ["data-test"], M1 = ["placeholder"], A1 = ["placeholder"], z1 = { class: "mm-so__ops" }, j1 = ["disabled", "onClick"], L1 = ["title"], F1 = { class: "mono" }, P1 = { class: "mm-so__ops" }, U1 = ["data-test", "onClick"], O1 = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsOrg",
  props: {
    people: {},
    depts: {}
  },
  emits: ["changed"],
  setup(n, { emit: u }) {
    const l = [
      { key: "added", title: t.t("新增") },
      { key: "changed", title: t.t("变更") },
      { key: "left", title: t.t("离职") }
    ], m = n, N = u, s = Ve.useNotificationStore(), a = e.ref(!1), o = e.ref(""), c = e.ref(null), f = e.ref(""), y = e.ref(""), v = e.computed(() => !!de.value?.wecomConnected), i = (V) => de.value?.org.source !== "demo" || !!V.wecomIdManual, E = (V) => V.mobile || V.wecomUserId && i(V) ? t.t("群消息能提醒到本人") : t.t("没有手机号和企微账号：群消息里只写姓名"), _ = e.ref(""), k = e.reactive({ mobile: "", wecomUserId: "" });
    function r(V) {
      _.value = V.id, k.mobile = V.mobile || "", k.wecomUserId = V.wecomUserId && i(V) ? V.wecomUserId : "";
    }
    async function $(V) {
      a.value = !0, o.value = "";
      try {
        const h = { personId: V.id, mobile: k.mobile.trim() };
        (k.wecomUserId.trim() || i(V)) && (h.wecomUserId = k.wecomUserId.trim()), await X("org.person.contact", h), _.value = "", s.success(t.t("已保存")), N("changed");
      } catch (h) {
        o.value = le.errorMessage(h);
      } finally {
        a.value = !1;
      }
    }
    async function I() {
      a.value = !0, o.value = "";
      try {
        const V = await X("org.importFile");
        if (!V) return;
        c.value = V, s.success(t.t("导入完成：新增 {a}、变更 {b}、离职 {c}", { a: V.added.length, b: V.changed.length, c: V.left.length })), N("changed");
      } catch (V) {
        o.value = le.errorMessage(V);
      } finally {
        a.value = !1;
      }
    }
    const O = e.computed(() => c.value ?? de.value?.org.lastSync ?? null), T = e.computed(() => m.people.filter((V) => V.deptId === y.value && !V.left)), L = (V) => m.people.find((h) => h.id === V)?.name || V, A = (V) => m.people.filter((h) => h.deptId === V && !h.left).length, W = (V) => V.leaderIds.map(L).join(t.t("、")), C = (V) => {
      const h = m.depts.find((w) => w.id === y.value);
      return h ? h.leaderIds.indexOf(V) + 1 : 0;
    };
    e.watch(() => m.depts, (V) => {
      V.some((h) => h.id === y.value) || (y.value = V[0]?.id ?? "");
    }, { immediate: !0 });
    async function F() {
      a.value = !0, o.value = "";
      try {
        const V = await X("org.sync");
        c.value = V, V?.error ? o.value = V.error : s.success(t.t("同步完成：新增 {a}、变更 {b}、离职 {c}", { a: V?.added?.length ?? 0, b: V?.changed?.length ?? 0, c: V?.left?.length ?? 0 })), N("changed");
      } catch (V) {
        o.value = le.errorMessage(V);
      } finally {
        a.value = !1;
      }
    }
    return (V, h) => (e.openBlock(), e.createElementBlock("div", r1, [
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
              onClick: h[0] || (h[0] = (w) => e.unref(we)(e.unref(je).contacts))
            }, [
              e.createTextVNode(
                e.toDisplayString(V.$t("去企微后台导出")) + " ",
                1
                /* TEXT */
              ),
              h[4] || (h[4] = e.createElementVNode(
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
            disabled: a.value,
            "data-test": "mm-org-import",
            onClick: I
          }, [
            h[5] || (h[5] = e.createElementVNode(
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
            disabled: a.value,
            "data-test": "mm-org-sync",
            onClick: F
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
              e.toDisplayString(V.$t("立即同步")),
              1
              /* TEXT */
            )
          ], 8, m1)
        ])
      ]),
      v.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", u1, [
        h[6] || (h[6] = e.createElementVNode(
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
        h[7] || (h[7] = e.createElementVNode(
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
            e.renderList(O.value.warnings, (w, Z) => (e.openBlock(), e.createElementBlock(
              "p",
              { key: Z },
              e.toDisplayString(w),
              1
              /* TEXT */
            ))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      o.value ? (e.openBlock(), e.createElementBlock("p", v1, [
        h[8] || (h[8] = e.createElementVNode(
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
            e.toDisplayString(e.unref(Fe)(O.value.at)),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(V.$t("操作人 {name}", { name: L(O.value.by) })),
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
        e.createElementVNode("ul", N1, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(l, (w) => e.createElementVNode(
              "li",
              {
                key: w.key,
                class: e.normalizeClass(w.key)
              },
              [
                e.createElementVNode("button", {
                  type: "button",
                  disabled: !O.value[w.key].length,
                  "aria-expanded": f.value === w.key,
                  onClick: (Z) => f.value = f.value === w.key ? "" : w.key
                }, [
                  e.createElementVNode(
                    "b",
                    null,
                    e.toDisplayString(O.value[w.key].length),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(w.title),
                    1
                    /* TEXT */
                  )
                ], 8, V1)
              ],
              2
              /* CLASS */
            )),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        f.value && O.value[f.value].length ? (e.openBlock(), e.createElementBlock(
          "p",
          E1,
          e.toDisplayString(O.value[f.value].map(L).join(V.$t("、"))),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        $1,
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
            e.renderList(n.depts, (w) => (e.openBlock(), e.createElementBlock("button", {
              key: w.id,
              type: "button",
              class: e.normalizeClass({ on: y.value === w.id }),
              "data-test": `mm-org-dept-${w.id}`,
              onClick: (Z) => y.value = w.id
            }, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(w.name),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(V.$t("{n} 人", { n: A(w.id) })) + " · " + e.toDisplayString(V.$t("负责人 {names}", { names: W(w) || "—" })),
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
        e.createElementVNode("div", D1, [
          e.createElementVNode("table", w1, [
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
                h[9] || (h[9] = e.createElementVNode(
                  "th",
                  null,
                  null,
                  -1
                  /* CACHED */
                ))
              ])
            ]),
            e.createElementVNode("tbody", null, [
              T.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", C1, [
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
                e.renderList(T.value, (w) => (e.openBlock(), e.createElementBlock("tr", {
                  key: w.id,
                  "data-test": `mm-org-row-${w.id}`
                }, [
                  e.createElementVNode("td", null, [
                    e.createVNode(Ze, {
                      name: w.name
                    }, null, 8, ["name"])
                  ]),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(w.title || "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(w.leaderId ? L(w.leaderId) : "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("td", null, [
                    C(w.id) > 0 ? (e.openBlock(), e.createElementBlock(
                      "span",
                      {
                        key: 0,
                        class: e.normalizeClass(["ss-chip", C(w.id) === 1 ? "brand" : ""])
                      },
                      e.toDisplayString(C(w.id) === 1 ? V.$t("第一负责人") : V.$t("负责人 {n}", { n: C(w.id) })),
                      3
                      /* TEXT, CLASS */
                    )) : e.createCommentVNode("v-if", !0)
                  ]),
                  _.value === w.id ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": h[1] || (h[1] = (Z) => k.wecomUserId = Z),
                          class: "mm-so__in mono",
                          placeholder: V.$t("企微账号"),
                          spellcheck: "false",
                          "data-test": "mm-org-edit-uid"
                        }, null, 8, M1), [
                          [e.vModelText, k.wecomUserId]
                        ])
                      ]),
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": h[2] || (h[2] = (Z) => k.mobile = Z),
                          class: "mm-so__in mono",
                          type: "tel",
                          placeholder: V.$t("手机号"),
                          "data-test": "mm-org-edit-mobile"
                        }, null, 8, A1), [
                          [e.vModelText, k.mobile]
                        ])
                      ]),
                      e.createElementVNode("td", z1, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          disabled: a.value,
                          "data-test": "mm-org-edit-save",
                          onClick: (Z) => $(w)
                        }, e.toDisplayString(V.$t("保存")), 9, j1),
                        e.createElementVNode(
                          "button",
                          {
                            type: "button",
                            class: "ss-link",
                            onClick: h[3] || (h[3] = (Z) => _.value = "")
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
                        title: E(w)
                      }, e.toDisplayString(w.wecomUserId && i(w) ? w.wecomUserId : "—"), 9, L1),
                      e.createElementVNode(
                        "td",
                        F1,
                        e.toDisplayString(w.mobile || "—"),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", P1, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          "data-test": `mm-org-edit-${w.id}`,
                          onClick: (Z) => r(w)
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
}), R1 = /* @__PURE__ */ me(O1, [["__scopeId", "data-v-8cd11796"]]), q1 = {
  class: "mm-sr",
  "data-test": "mm-roles"
}, K1 = { class: "mm-sp__head" }, H1 = {
  key: 0,
  class: "ss-note danger"
}, W1 = { class: "mm-sr__cols" }, G1 = { class: "mm-sr__card" }, Y1 = { class: "ss-muted" }, J1 = { class: "mm-sr__card" }, Q1 = { class: "ss-muted" }, Z1 = {
  key: 1,
  class: "ss-note warn"
}, X1 = { class: "ss-actions" }, x1 = ["disabled"], eN = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsRoles",
  props: {
    settings: {},
    people: {},
    depts: {}
  },
  emits: ["saved"],
  setup(n, { emit: u }) {
    const l = n, m = u, N = Ae.useDialog(), s = Ve.useNotificationStore(), a = e.ref(!1), o = e.ref(""), c = e.reactive({ adminIds: [], projectCreatorIds: [] }), f = (k, r) => k.length === r.length && k.every(($) => r.includes($)), y = e.computed(() => !f(c.adminIds, l.settings.adminIds) || !f(c.projectCreatorIds, l.settings.projectCreatorIds)), v = e.computed(() => de.value?.me.person?.id || ""), i = e.computed(() => !!v.value && l.settings.adminIds.includes(v.value) && !c.adminIds.includes(v.value));
    function E() {
      c.adminIds = [...l.settings.adminIds], c.projectCreatorIds = [...l.settings.projectCreatorIds];
    }
    e.watch(() => l.settings, E, { immediate: !0 });
    async function _() {
      if (!(i.value && !await N.confirm({ title: t.t("去掉自己的管理员"), message: t.t("保存后你将无法再进入系统设置，确定吗？"), danger: !0 }))) {
        a.value = !0, o.value = "";
        try {
          const k = await X("settings.save", { patch: { adminIds: c.adminIds, projectCreatorIds: c.projectCreatorIds } });
          s.success(t.t("角色权限已保存")), m("saved", k);
        } catch (k) {
          o.value = le.errorMessage(k);
        } finally {
          a.value = !1;
        }
      }
    }
    return (k, r) => (e.openBlock(), e.createElementBlock("div", q1, [
      e.createElementVNode("header", K1, [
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
      o.value ? (e.openBlock(), e.createElementBlock("p", H1, [
        r[2] || (r[2] = e.createElementVNode(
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
      e.createElementVNode("div", W1, [
        e.createElementVNode("section", G1, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(k.$t("管理员（{n}）", { n: c.adminIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            Y1,
            e.toDisplayString(k.$t("管理员可以进入系统设置、代办与演示时切换当前身份，也可以新建项目。至少保留一位。")),
            1
            /* TEXT */
          ),
          e.createVNode(Ke, {
            modelValue: c.adminIds,
            "onUpdate:modelValue": r[0] || (r[0] = ($) => c.adminIds = $),
            people: n.people,
            depts: n.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ]),
        e.createElementVNode("section", J1, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(k.$t("可新建项目的人（{n}）", { n: c.projectCreatorIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            Q1,
            e.toDisplayString(k.$t("除管理员外，还有谁可以新建项目；建项目时指定的项目负责人不需要在这里。")),
            1
            /* TEXT */
          ),
          e.createVNode(Ke, {
            modelValue: c.projectCreatorIds,
            "onUpdate:modelValue": r[1] || (r[1] = ($) => c.projectCreatorIds = $),
            people: n.people,
            depts: n.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ])
      ]),
      i.value ? (e.openBlock(), e.createElementBlock("p", Z1, [
        r[3] || (r[3] = e.createElementVNode(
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
      e.createElementVNode("div", X1, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: a.value || !y.value || !c.adminIds.length,
          "data-test": "mm-roles-save",
          onClick: _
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
            e.toDisplayString(k.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, x1),
        y.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: E
          },
          e.toDisplayString(k.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), tN = /* @__PURE__ */ me(eN, [["__scopeId", "data-v-cae13c9f"]]), lN = {
  class: "mm-asr",
  "data-test": "mm-asr"
}, nN = ["aria-label"], aN = ["aria-checked"], oN = ["aria-checked"], sN = {
  key: 0,
  class: "ss-muted"
}, rN = { class: "mm-asr__tag" }, iN = {
  key: 0,
  class: "ss-chip ok",
  "data-test": "mm-asr-best-ready"
}, cN = { class: "mm-asr__facts" }, dN = {
  key: 0,
  class: "ss-note warn mm-asr__why"
}, mN = { class: "mm-asr__act" }, uN = ["disabled"], pN = { key: 0 }, vN = ["disabled"], kN = {
  class: "mm-asr__more",
  "data-test": "mm-asr-more"
}, gN = { class: "ss-table-wrap" }, yN = { class: "ss-table mm-asr__table" }, fN = { class: "num" }, NN = { class: "num" }, VN = { class: "num" }, EN = { class: "num" }, $N = { class: "num" }, bN = ["data-test"], hN = { class: "num" }, _N = { class: "num" }, BN = { class: "num" }, SN = { class: "num" }, DN = { class: "num" }, wN = { class: "mm-asr__cell-act" }, CN = { class: "ss-chip ok" }, TN = ["disabled", "data-test", "onClick"], IN = ["disabled", "data-test", "onClick"], MN = {
  key: 2,
  class: "ss-muted"
}, AN = { class: "ss-muted mm-asr__src" }, zN = { class: "ss-field mm-asr__pref" }, jN = { value: "auto" }, LN = {
  key: 2,
  class: "mm-asr__cloud",
  "data-test": "mm-asr-cloud"
}, FN = { class: "ss-field" }, PN = { value: "dashscope" }, UN = { value: "siliconflow" }, ON = { value: "custom" }, RN = { class: "ss-field" }, qN = { class: "ss-field" }, KN = { id: "mm-asr-models" }, HN = ["value"], WN = { class: "ss-field" }, GN = {
  key: 0,
  class: "mm-asr__set"
}, YN = { class: "mm-asr__secret" }, JN = ["type", "placeholder"], QN = ["title"], ZN = { class: "ss-note info" }, XN = { class: "mm-asr__act" }, xN = ["disabled"], eV = ["disabled"], tV = ["disabled"], lV = {
  key: 3,
  class: "mm-asr__bar",
  "data-test": "mm-asr-bar"
}, nV = {
  key: 4,
  class: "ss-muted mono mm-asr__log",
  "data-test": "mm-asr-log"
}, aV = {
  key: 5,
  class: "ss-note danger",
  "data-test": "mm-asr-error"
}, oV = /* @__PURE__ */ e.defineComponent({
  __name: "AsrModelPicker",
  emits: ["changed"],
  setup(n, { expose: u, emit: l }) {
    const m = l, N = Ve.useNotificationStore(), s = e.ref(null), a = e.ref(!1), o = e.ref(!1), c = e.ref(""), f = e.ref(""), y = e.ref(""), v = e.ref(""), i = e.ref(null), E = /* @__PURE__ */ new Set(["asr-meeting-sensevoice", "asr-meeting-firered2"]), _ = e.ref("local"), k = e.ref("auto"), r = e.reactive({ provider: "dashscope", baseUrl: "", model: "", apiKey: "" }), $ = e.ref(!1), I = e.ref(""), O = e.ref(!1), T = e.computed(() => s.value?.asr.presets ?? []), L = e.computed(() => T.value.find((U) => U.id === r.provider)), A = e.computed(() => L.value?.models ?? []), W = e.computed(() => L.value?.keyUrl || ""), C = e.computed(() => !!s.value?.models.asrReady), F = e.computed(() => s.value?.recommend.engine === "firered" ? { title: t.t("FireRedASR2（最准）+ SenseVoice 兜底"), desc: t.t("实测最准的本机模型：普通话、各地口音、吴语 / 上海话 / 闽南语 / 粤语和专业名词都明显好于以前的 Whisper。嘈杂片段自动换 SenseVoice 的结果，不会出乱码。") } : { title: t.t("SenseVoice（快速）"), desc: t.t("又快又小：普通话、口音和粤语都认，带标点，比以前的 Whisper 准一倍，1 小时录音一两分钟转完。") }), V = e.computed(() => {
      const U = s.value?.recommend, x = s.value?.hardware;
      if (!U?.downgradeReason || !x) return "";
      const d = U.downgradeReason === "memory" ? t.t("内存 {n} GB", { n: x.memGb }) : U.downgradeReason === "cores" ? t.t("处理器 {n} 核", { n: x.cores }) : t.t("磁盘只剩 {n} GB", { n: x.freeDiskGb ?? 0 });
      return t.t("最准的 FireRedASR2 需要 16 GB 以上内存、8 核以上处理器和约 1.5 GB 磁盘，这台电脑{why}，所以推荐 SenseVoice。", { why: d });
    }), h = e.computed(() => {
      const U = s.value;
      if (!U) return [];
      const x = U.estimates;
      return [
        { key: "firered", name: "FireRedASR2", note: t.t("最准，含方言"), room: "12.5%", phone: "10.6%", wu: "18.5%", time: x ? t.t("约 {n} 分钟", { n: x.firered }) : "—", size: "1.2 GB", ready: !!U.models.fireRed, installId: "asr-meeting-firered2" },
        { key: "sensevoice", name: "SenseVoice", note: t.t("快、小，也做兜底"), room: "14.3%", phone: "20.3%", wu: "34.5%", time: x ? t.t("约 {n} 分钟", { n: x.sensevoice }) : "—", size: "228 MB", ready: !!U.models.senseVoice, installId: "asr-meeting-sensevoice" },
        { key: "whisper", name: "Whisper large-v3", note: t.t("只在阿拉伯语等其他语种时用"), room: "31.7%", phone: "34.5%", wu: "77.7%", time: t.t("约 16 分钟"), size: "2.9 GB", ready: U.models.asrModel === "large-v3", installId: "" }
      ];
    });
    function w(U) {
      _.value = U.asr.mode, k.value = U.asr.localModel;
      const x = U.asr.cloud, d = x?.provider ?? "dashscope", D = U.asr.presets.find((M) => M.id === d);
      Object.assign(r, { provider: d, baseUrl: x?.baseUrl ?? D?.baseUrl ?? "", model: x?.model ?? D?.models[0] ?? "", apiKey: "" });
    }
    function Z(U) {
      if (!U) return;
      const x = U.activeId && E.has(U.activeId) ? U.activeId : (U.queue || []).find((D) => E.has(D)) || "", d = !!y.value;
      y.value = x, x ? (v.value = U.line || t.t("正在下载…"), i.value = typeof U.percent == "number" ? U.percent : null, f.value = "") : (i.value = null, U.error ? (f.value = U.error, v.value = "") : d && (v.value = U.line || t.t("下载完成")));
    }
    async function K() {
      a.value = !0;
      try {
        const U = await X("setup.status");
        s.value = U, U && (w(U), Z(U.modelDownload)), U?.modelDownload?.error || (f.value = "");
      } catch (U) {
        f.value = le.errorMessage(U);
      } finally {
        a.value = !1;
      }
    }
    async function B(U, x) {
      o.value = !0, c.value = U, f.value = "";
      try {
        await x();
      } catch (d) {
        f.value = le.errorMessage(d);
      } finally {
        o.value = !1, c.value = "";
      }
    }
    function g(U) {
      if (I.value = "", U === "cloud") {
        _.value = "cloud";
        return;
      }
      _.value = "local", s.value?.asr.mode !== "local" && p();
    }
    function p() {
      return B("mode", async () => {
        const U = await X("asr.mode.save", { mode: _.value === "cloud" ? "cloud" : "local", localModel: k.value });
        s.value && U && (s.value.asr = U), m("changed");
      });
    }
    function b() {
      const U = L.value;
      r.baseUrl = U?.baseUrl ?? "", r.model = U?.models[0] ?? "", I.value = "";
    }
    function H() {
      return { provider: r.provider, baseUrl: r.baseUrl.trim(), model: r.model.trim(), apiKey: r.apiKey.trim() };
    }
    function S() {
      return I.value = "", B("test", async () => {
        const U = await X("asr.cloud.test", H());
        O.value = !!U?.ok, I.value = U?.ok ? t.t("连接正常（{n} 毫秒），地址、模型和 API Key 都对", { n: U.ms ?? 0 }) : U?.error || t.t("连接失败");
      });
    }
    function q() {
      return B("save", async () => {
        await X("asr.cloud.save", H());
        const U = await X("asr.mode.save", { mode: "cloud", localModel: k.value });
        s.value && U && (s.value.asr = U), r.apiKey = "", $.value = !1, N.success(t.t("已改为在线接口转写")), m("changed");
      });
    }
    function ne() {
      return window.confirm(t.t("清除在线接口和保存的 API Key？会议转写会改回本机模型。")) ? B("clear", async () => {
        const U = await X("asr.cloud.save", { clear: !0 });
        s.value && U && (s.value.asr = U, w(s.value)), m("changed");
      }) : Promise.resolve();
    }
    async function re() {
      if ($.value) {
        $.value = !1;
        return;
      }
      if (!r.apiKey && s.value?.asr.cloud?.hasKey)
        try {
          r.apiKey = (await X("asr.cloud.reveal"))?.apiKey || "";
        } catch (U) {
          f.value = le.errorMessage(U);
          return;
        }
      $.value = !0;
    }
    function ie() {
      we(W.value);
    }
    const _e = () => window.electronAPI?.pyExt;
    async function Ee(U, x = !1) {
      const d = x ? [...U] : U.filter((M) => !(M === "asr-meeting-firered2" && s.value?.models.fireRed) && !(M === "asr-meeting-sensevoice" && s.value?.models.senseVoice));
      if (!d.length) {
        v.value = t.t("下载完成"), m("changed");
        return;
      }
      f.value = "", y.value = d[0], i.value = 0, v.value = t.t("开始下载…");
      try {
        const M = await X("model.download.start", { ids: d, ...x ? { force: !0 } : {} });
        Z(M);
        return;
      } catch (M) {
        const ae = le.errorMessage(M);
        if (!/未知操作|unexpected action/i.test(ae)) {
          y.value = "", i.value = null, f.value = ae;
          return;
        }
      }
      const D = _e();
      if (!D?.install) {
        y.value = "", i.value = null, f.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        for (const M of d) {
          y.value = M, v.value = t.t("开始下载…"), x && D.remove && await D.remove(M);
          const ae = await D.install(M);
          if (!ae?.ok) {
            f.value = ae?.error || t.t("下载失败");
            break;
          }
          await K();
        }
        f.value || (v.value = t.t("下载完成")), m("changed");
      } catch (M) {
        f.value = le.errorMessage(M);
      } finally {
        y.value = "", i.value = null;
      }
    }
    let te = null, oe = null;
    return e.onMounted(() => {
      K(), oe = Ue((x) => {
        if (x.type !== "model_download") return;
        const d = y.value;
        Z(x.status), d && !y.value && K().then(() => m("changed"));
      });
      const U = _e();
      U?.onInstallProgress && (te = U.onInstallProgress((x) => {
        x?.id && x.id === y.value && x.line && (v.value = String(x.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        te?.();
      } catch {
      }
      try {
        oe?.();
      } catch {
      }
    }), u({ reload: K }), (U, x) => (e.openBlock(), e.createElementBlock("section", lN, [
      e.createElementVNode("div", {
        class: "mm-asr__modes",
        role: "radiogroup",
        "aria-label": U.$t("转写方式")
      }, [
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": _.value !== "cloud",
          class: e.normalizeClass({ on: _.value !== "cloud" }),
          "data-test": "mm-asr-mode-local",
          onClick: x[0] || (x[0] = (d) => g("local"))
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
              e.toDisplayString(U.$t("本机模型")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(U.$t("推荐 · 录音不出这台电脑")),
              1
              /* TEXT */
            )
          ])
        ], 10, aN),
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": _.value === "cloud",
          class: e.normalizeClass({ on: _.value === "cloud" }),
          "data-test": "mm-asr-mode-cloud",
          onClick: x[1] || (x[1] = (d) => g("cloud"))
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
              e.toDisplayString(U.$t("在线接口")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(U.$t("填自己的语音识别 API")),
              1
              /* TEXT */
            )
          ])
        ], 10, oN)
      ], 8, nN),
      a.value && !s.value ? (e.openBlock(), e.createElementBlock("p", sN, [
        x[12] || (x[12] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          " " + e.toDisplayString(U.$t("正在检测这台电脑…")),
          1
          /* TEXT */
        )
      ])) : s.value && _.value !== "cloud" ? (e.openBlock(), e.createElementBlock(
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
                e.createElementVNode("span", rN, [
                  x[13] || (x[13] = e.createElementVNode(
                    "i",
                    { class: "ri-medal-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(U.$t("为这台电脑推荐")),
                    1
                    /* TEXT */
                  )
                ]),
                C.value ? (e.openBlock(), e.createElementBlock(
                  "span",
                  iN,
                  e.toDisplayString(U.$t("已就绪")),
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
              e.createElementVNode("ul", cN, [
                e.createElementVNode("li", null, [
                  x[14] || (x[14] = e.createElementVNode(
                    "i",
                    { class: "ri-hard-drive-2-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(U.$t("约 {n} MB", { n: s.value.recommend.sizeMb })),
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
                    e.toDisplayString(U.$t("1 小时录音约 {n} 分钟", { n: s.value.recommend.estMinPerHour })),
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
                    e.toDisplayString(U.$t("全程在本机")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              s.value.recommend.downgradeReason ? (e.openBlock(), e.createElementBlock("p", dN, [
                x[17] || (x[17] = e.createElementVNode(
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
              e.createElementVNode("div", mN, [
                C.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "ss-btn sm",
                  disabled: !!y.value,
                  "data-test": "mm-asr-best-reinstall",
                  onClick: x[3] || (x[3] = (d) => Ee(s.value.recommend.installIds, !0))
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(y.value ? "ri-loader-4-line spin" : "ri-refresh-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(U.$t("重新下载")),
                    1
                    /* TEXT */
                  )
                ], 8, vN)) : (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn primary",
                      disabled: !!y.value,
                      "data-test": "mm-asr-best-install",
                      onClick: x[2] || (x[2] = (d) => Ee(s.value.recommend.installIds))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(y.value ? "ri-loader-4-line spin" : "ri-download-2-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(U.$t("一键下载")),
                        1
                        /* TEXT */
                      )
                    ], 8, uN),
                    s.value.recommend.installIds.length > 1 ? (e.openBlock(), e.createElementBlock(
                      "small",
                      pN,
                      e.toDisplayString(U.$t("会依次下载 SenseVoice（嘈杂片段的兜底）和 FireRedASR2")),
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
          e.createElementVNode("details", kN, [
            e.createElementVNode(
              "summary",
              null,
              e.toDisplayString(U.$t("全部本机模型与实测对比")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", gN, [
              e.createElementVNode("table", yN, [
                e.createElementVNode("thead", null, [
                  e.createElementVNode("tr", null, [
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(U.$t("模型")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      fN,
                      e.toDisplayString(U.$t("会议室录音")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      NN,
                      e.toDisplayString(U.$t("电话音质")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      VN,
                      e.toDisplayString(U.$t("吴语方言")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      EN,
                      e.toDisplayString(U.$t("1 小时耗时")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      $N,
                      e.toDisplayString(U.$t("体积")),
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
                    e.renderList(h.value, (d) => (e.openBlock(), e.createElementBlock("tr", {
                      key: d.key,
                      "data-test": `mm-asr-row-${d.key}`
                    }, [
                      e.createElementVNode("td", null, [
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(d.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(d.note),
                          1
                          /* TEXT */
                        )
                      ]),
                      e.createElementVNode(
                        "td",
                        hN,
                        e.toDisplayString(d.room),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        _N,
                        e.toDisplayString(d.phone),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        BN,
                        e.toDisplayString(d.wu),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        SN,
                        e.toDisplayString(d.time),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        DN,
                        e.toDisplayString(d.size),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", wN, [
                        d.ready ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createElementVNode(
                              "span",
                              CN,
                              e.toDisplayString(U.$t("已下载")),
                              1
                              /* TEXT */
                            ),
                            d.installId ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "ss-btn sm",
                              disabled: !!y.value,
                              "data-test": `mm-asr-reinstall-${d.key}`,
                              onClick: (D) => Ee([d.installId], !0)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(y.value === d.installId ? "ri-loader-4-line spin" : "ri-refresh-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(U.$t("重新下载")),
                                1
                                /* TEXT */
                              )
                            ], 8, TN)) : e.createCommentVNode("v-if", !0)
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : d.installId ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "ss-btn sm",
                          disabled: !!y.value,
                          "data-test": `mm-asr-install-${d.key}`,
                          onClick: (D) => Ee([d.installId])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(y.value === d.installId ? "ri-loader-4-line spin" : "ri-download-2-line")
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createTextVNode(
                            e.toDisplayString(U.$t("下载")),
                            1
                            /* TEXT */
                          )
                        ], 8, IN)) : (e.openBlock(), e.createElementBlock(
                          "small",
                          MN,
                          e.toDisplayString(U.$t("在 设置 → 语音 下载")),
                          1
                          /* TEXT */
                        ))
                      ])
                    ], 8, bN))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode(
              "p",
              AN,
              e.toDisplayString(U.$t("表中是字错率（越低越准），用同一批带标准答案的录音在本机实测；耗时按这台电脑的配置估算。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("label", zN, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(U.$t("转写时用")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode(
                "select",
                {
                  "onUpdate:modelValue": x[4] || (x[4] = (d) => k.value = d),
                  "data-test": "mm-asr-pref",
                  onChange: x[5] || (x[5] = (d) => p())
                },
                [
                  e.createElementVNode(
                    "option",
                    jN,
                    e.toDisplayString(U.$t("自动（推荐）：装了 FireRedASR2 用它，否则 SenseVoice")),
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
      )) : s.value && _.value === "cloud" ? (e.openBlock(), e.createElementBlock("div", LN, [
        e.createElementVNode("label", FN, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(U.$t("服务商")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "select",
            {
              "onUpdate:modelValue": x[6] || (x[6] = (d) => r.provider = d),
              "data-test": "mm-asr-cloud-provider",
              onChange: b
            },
            [
              e.createElementVNode(
                "option",
                PN,
                e.toDisplayString(U.$t("阿里云百炼 · Qwen3-ASR-Flash（方言好）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "option",
                UN,
                e.toDisplayString(U.$t("硅基流动 · SenseVoice / TeleSpeech 方言")),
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
                ON,
                e.toDisplayString(U.$t("其他（OpenAI 兼容接口）")),
                1
                /* TEXT */
              )
            ],
            544
            /* NEED_HYDRATION, NEED_PATCH */
          ), [
            [e.vModelSelect, r.provider]
          ])
        ]),
        e.createElementVNode("label", RN, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(U.$t("接口地址")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": x[7] || (x[7] = (d) => r.baseUrl = d),
              type: "url",
              spellcheck: "false",
              placeholder: "https://…/v1",
              "data-test": "mm-asr-cloud-url"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelText, r.baseUrl]
          ])
        ]),
        e.createElementVNode("label", qN, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(U.$t("模型")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": x[8] || (x[8] = (d) => r.model = d),
              type: "text",
              spellcheck: "false",
              list: "mm-asr-models",
              "data-test": "mm-asr-cloud-model"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelText, r.model]
          ]),
          e.createElementVNode("datalist", KN, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(A.value, (d) => (e.openBlock(), e.createElementBlock("option", {
                key: d,
                value: d
              }, null, 8, HN))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ]),
        e.createElementVNode("label", WN, [
          e.createElementVNode("span", null, [
            x[23] || (x[23] = e.createTextVNode(
              "API Key ",
              -1
              /* CACHED */
            )),
            s.value.asr.cloud?.hasKey ? (e.openBlock(), e.createElementBlock(
              "em",
              GN,
              e.toDisplayString(U.$t("已保存")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("span", YN, [
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": x[9] || (x[9] = (d) => r.apiKey = d),
              type: $.value ? "text" : "password",
              autocomplete: "new-password",
              spellcheck: "false",
              placeholder: s.value.asr.cloud?.hasKey ? U.$t("已保存，点右边的眼睛查看") : U.$t("粘贴 API Key"),
              "data-test": "mm-asr-cloud-key"
            }, null, 8, JN), [
              [e.vModelDynamic, r.apiKey]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-asr__eye",
              title: $.value ? U.$t("隐藏") : U.$t("查看"),
              "data-test": "mm-asr-cloud-eye",
              onClick: re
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
            ], 8, QN)
          ]),
          W.value ? (e.openBlock(), e.createElementBlock(
            "a",
            {
              key: 0,
              class: "ss-link mm-asr__keylink",
              href: "#",
              onClick: e.withModifiers(ie, ["prevent"])
            },
            e.toDisplayString(U.$t("去哪拿 API Key")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode("p", ZN, [
          x[24] || (x[24] = e.createElementVNode(
            "i",
            { class: "ri-information-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(U.$t("选在线接口后，会议录音会按片段（每段不超过 20 秒）上传到这个服务转写，按服务商的价格计费；认人（声纹）仍在本机。API Key 只加密保存在这台电脑。")),
            1
            /* TEXT */
          )
        ]),
        I.value ? (e.openBlock(), e.createElementBlock(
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
              e.toDisplayString(I.value),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", XN, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: o.value,
            "data-test": "mm-asr-cloud-test",
            onClick: S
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
              e.toDisplayString(U.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, xN),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !r.model.trim() || !(r.apiKey.trim() || s.value.asr.cloud?.hasKey),
            "data-test": "mm-asr-cloud-save",
            onClick: q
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
              e.toDisplayString(U.$t("保存并使用")),
              1
              /* TEXT */
            )
          ], 8, eV),
          s.value.asr.cloud ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-link",
            disabled: o.value,
            "data-test": "mm-asr-cloud-clear",
            onClick: ne
          }, e.toDisplayString(U.$t("清除在线接口")), 9, tV)) : e.createCommentVNode("v-if", !0)
        ])
      ])) : e.createCommentVNode("v-if", !0),
      y.value && i.value !== null ? (e.openBlock(), e.createElementBlock("div", lV, [
        e.createElementVNode(
          "i",
          {
            style: e.normalizeStyle({ width: `${i.value}%` })
          },
          null,
          4
          /* STYLE */
        )
      ])) : e.createCommentVNode("v-if", !0),
      v.value ? (e.openBlock(), e.createElementBlock(
        "p",
        nV,
        e.toDisplayString(v.value),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0),
      f.value ? (e.openBlock(), e.createElementBlock("p", aV, [
        x[25] || (x[25] = e.createElementVNode(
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
      ])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), sl = /* @__PURE__ */ me(oV, [["__scopeId", "data-v-aa00b6e5"]]), sV = {
  class: "mm-sa",
  "data-test": "mm-ai"
}, rV = { class: "mm-sp__head" }, iV = {
  key: 0,
  class: "ss-note danger"
}, cV = { class: "mm-sa__block" }, dV = { class: "ss-muted" }, mV = { class: "mm-sa__block" }, uV = { class: "mm-sa__range" }, pV = { class: "ss-muted" }, vV = { class: "mm-sa__block" }, kV = { class: "ss-field" }, gV = ["placeholder"], yV = { class: "ss-field" }, fV = ["placeholder"], NV = { class: "ss-field" }, VV = ["placeholder"], EV = { class: "ss-actions" }, $V = ["disabled"], bV = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsAi",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(n, { emit: u }) {
    const l = n, m = u, N = Ve.useNotificationStore(), s = e.ref(!1), a = e.ref(""), o = e.reactive({ voiceprintThreshold: 0.55, planPrompt: "", summaryPrompt: "", organizePrompt: "" });
    function c(i) {
      const E = i.ai ?? { voiceprintThreshold: 0.55 };
      return {
        voiceprintThreshold: Number.isFinite(E.voiceprintThreshold) ? E.voiceprintThreshold : 0.55,
        planPrompt: E.planPrompt ?? "",
        summaryPrompt: E.summaryPrompt ?? "",
        organizePrompt: E.organizePrompt ?? ""
      };
    }
    const f = e.computed(() => JSON.stringify(c(l.settings)) !== JSON.stringify({ ...o, voiceprintThreshold: Number(o.voiceprintThreshold) }));
    function y() {
      Object.assign(o, c(l.settings));
    }
    e.watch(() => l.settings, y, { immediate: !0 });
    async function v() {
      s.value = !0, a.value = "";
      try {
        const i = Math.max(0, Math.min(1, Number(o.voiceprintThreshold) || 0.55)), E = {
          voiceprintThreshold: Math.round(i * 100) / 100,
          // 空串 = 用内置（不用 undefined：JSON 往返会丢字段，主进程深合并时清不掉旧提示词）
          planPrompt: o.planPrompt.trim(),
          summaryPrompt: o.summaryPrompt.trim(),
          organizePrompt: o.organizePrompt.trim()
        }, _ = await X("settings.save", { patch: { ai: E } });
        N.success(t.t("AI 能力配置已保存")), m("saved", _);
      } catch (i) {
        a.value = le.errorMessage(i);
      } finally {
        s.value = !1;
      }
    }
    return (i, E) => (e.openBlock(), e.createElementBlock("div", sV, [
      e.createElementVNode("header", rV, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(i.$t("AI 能力配置")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(i.$t("转写、声纹识别、执行方案和总结报告用到的 AI。文字类 AI 用你在应用里选的模型；模型不可用时都有确定性兜底，流程不会断。报告里的数字由系统计算，模型只写叙述。")),
            1
            /* TEXT */
          )
        ])
      ]),
      a.value ? (e.openBlock(), e.createElementBlock("p", iV, [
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
      e.createElementVNode("section", cV, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(i.$t("转写")),
          1
          /* TEXT */
        ),
        e.createVNode(sl),
        e.createElementVNode(
          "p",
          dV,
          e.toDisplayString(i.$t("录音和录屏都按停顿切片后逐段转写；文字记录（txt / docx / srt / vtt 等）跳过转写。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", mV, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(i.$t("声纹识别")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", uV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(i.$t("相似度下限")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": E[0] || (E[0] = (_) => o.voiceprintThreshold = _),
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
          pV,
          e.toDisplayString(i.$t("只和本场参会人的声纹比对；低于下限的发言人留给主持人试听后指认。调高更严（指认更多），调低更松（可能认错）。默认 0.55。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", vV, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(i.$t("提示词")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(i.$t("留空 = 用内置提示词")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", kV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(i.$t("纪要整理（按议题 / 时间线整理、识别决议、3 行摘要）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": E[1] || (E[1] = (_) => o.organizePrompt = _),
            rows: "4",
            placeholder: i.$t("留空使用内置")
          }, null, 8, gV), [
            [e.vModelText, o.organizePrompt]
          ])
        ]),
        e.createElementVNode("label", yV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(i.$t("执行方案（从决议拆任务：每项一个责任部门、执行事项、交付标准、建议完成时间）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": E[2] || (E[2] = (_) => o.planPrompt = _),
            rows: "4",
            placeholder: i.$t("留空使用内置")
          }, null, 8, fV), [
            [e.vModelText, o.planPrompt]
          ])
        ]),
        e.createElementVNode("label", NV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(i.$t("项目总结（概况、关键决策、任务完成情况、变更与裁决记录）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": E[3] || (E[3] = (_) => o.summaryPrompt = _),
            rows: "4",
            placeholder: i.$t("留空使用内置")
          }, null, 8, VV), [
            [e.vModelText, o.summaryPrompt]
          ])
        ])
      ]),
      e.createElementVNode("div", EV, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: s.value || !f.value,
          "data-test": "mm-ai-save",
          onClick: v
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
            e.toDisplayString(i.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, $V),
        f.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: y
          },
          e.toDisplayString(i.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), hV = /* @__PURE__ */ me(bV, [["__scopeId", "data-v-4bd27b96"]]), _V = {
  class: "mm-pf",
  "data-test": "mm-push-failed"
}, BV = { class: "mm-pf__head" }, SV = ["disabled", "title"], DV = { class: "ss-muted" }, wV = {
  key: 1,
  class: "ss-note danger"
}, CV = {
  key: 2,
  class: "mm-pf__empty"
}, TV = {
  key: 3,
  class: "ss-table-wrap"
}, IV = { class: "ss-table" }, MV = { class: "num" }, AV = ["data-test"], zV = { class: "nowrap" }, jV = { class: "nowrap" }, LV = { class: "mm-pf__err" }, FV = { class: "num" }, PV = ["disabled", "data-test", "onClick"], UV = {
  key: 4,
  class: "ss-muted"
}, OV = /* @__PURE__ */ e.defineComponent({
  __name: "PushFailedList",
  setup(n) {
    const u = e.ref([]), l = e.ref(0), m = e.ref(!1), N = e.ref(""), s = e.ref(""), a = e.ref(null), o = e.computed(() => !!de.value?.pushChannel || !!de.value?.wecomConnected);
    async function c() {
      try {
        const v = await X("notice.push.failed");
        u.value = v?.items ?? [], l.value = v?.total ?? 0, s.value = "";
      } catch (v) {
        s.value = le.errorMessage(v);
      } finally {
        m.value = !0;
      }
    }
    async function f(v) {
      N.value = v || "all", s.value = "", a.value = null;
      try {
        a.value = await X("notice.push.retry", v ? { ids: [v] } : { all: !0 }), await Promise.all([c(), be().catch(() => null)]);
      } catch (i) {
        s.value = le.errorMessage(i);
      } finally {
        N.value = "";
      }
    }
    let y = null;
    return e.onMounted(() => {
      c(), y = Ue((v) => {
        v.type === "changed" && v.scope === "notice" && !N.value && c();
      });
    }), e.onBeforeUnmount(() => y?.()), (v, i) => (e.openBlock(), e.createElementBlock("section", _V, [
      e.createElementVNode("div", BV, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(v.$t("推送失败记录")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(v.$t("{n} 条", { n: l.value })),
            1
            /* TEXT */
          )
        ]),
        i[1] || (i[1] = e.createElementVNode(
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
          disabled: !!N.value || !o.value,
          title: o.value ? "" : v.$t("先配置并连接企业微信"),
          "data-test": "mm-push-retry-all",
          onClick: i[0] || (i[0] = (E) => f())
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(N.value === "all" ? "ri-loader-4-line spin" : "ri-send-plane-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(v.$t("全部重发")),
            1
            /* TEXT */
          )
        ], 8, SV)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createElementVNode(
        "p",
        DV,
        e.toDisplayString(v.$t("企微卡片没发出去的通知（系统内消息中心照常有）。常见原因：手机页服务没开、接收人不在企微应用可见范围。处理好原因后再重发。")),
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
            e.toDisplayString(v.$t("重发成功 {a} 条，仍失败 {b} 条", { a: a.value.sent, b: a.value.failed })),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      s.value ? (e.openBlock(), e.createElementBlock("p", wV, [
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
      !u.value.length && m.value ? (e.openBlock(), e.createElementBlock(
        "p",
        CV,
        e.toDisplayString(v.$t("没有发送失败的通知")),
        1
        /* TEXT */
      )) : u.value.length ? (e.openBlock(), e.createElementBlock("div", TV, [
        e.createElementVNode("table", IV, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(v.$t("时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(v.$t("接收人")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(v.$t("通知")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(v.$t("失败原因")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                MV,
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
              e.renderList(u.value, (E) => (e.openBlock(), e.createElementBlock("tr", {
                key: E.id,
                "data-test": `mm-push-row-${E.id}`
              }, [
                e.createElementVNode(
                  "td",
                  zV,
                  e.toDisplayString(e.unref(ze)(E.at)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  jV,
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
                  LV,
                  e.toDisplayString(E.error),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", FV, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !!N.value || !o.value,
                    "data-test": `mm-push-retry-${E.id}`,
                    onClick: (_) => f(E.id)
                  }, e.toDisplayString(N.value === E.id ? v.$t("发送中…") : v.$t("重发")), 9, PV)
                ])
              ], 8, AV))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ])) : e.createCommentVNode("v-if", !0),
      l.value > u.value.length ? (e.openBlock(), e.createElementBlock(
        "small",
        UV,
        e.toDisplayString(v.$t("只列出最近 {n} 条", { n: u.value.length })),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), RV = /* @__PURE__ */ me(OV, [["__scopeId", "data-v-f0a4a0e3"]]), qV = {
  class: "mm-sw",
  "data-test": "mm-wecom"
}, KV = { class: "mm-sp__head" }, HV = {
  key: 0,
  class: "ss-note danger"
}, WV = { class: "mm-sw__form" }, GV = { class: "ss-grid" }, YV = { class: "ss-field" }, JV = { class: "ss-field" }, QV = { class: "ss-field" }, ZV = {
  key: 0,
  class: "mm-sw__set"
}, XV = { class: "mm-sw__secret" }, xV = ["type", "placeholder"], eE = ["title", "disabled"], tE = { class: "ss-field" }, lE = ["placeholder"], nE = { class: "ss-muted" }, aE = { class: "ss-actions" }, oE = ["disabled"], sE = ["disabled"], rE = {
  class: "mm-sw__form",
  "data-test": "mm-webhook"
}, iE = { class: "mm-sw__h" }, cE = { class: "mm-sw__steps" }, dE = { class: "ss-field" }, mE = {
  key: 0,
  class: "mm-sw__set",
  "data-test": "mm-webhook-set"
}, uE = ["placeholder"], pE = { class: "ss-muted" }, vE = { class: "ss-actions" }, kE = ["disabled"], gE = ["disabled"], yE = ["disabled"], fE = { class: "mm-sw__events" }, NE = { class: "ss-table-wrap" }, VE = { class: "ss-table" }, EE = { class: "num" }, $E = { class: "wrap" }, bE = { class: "wrap" }, hE = { class: "ss-muted" }, _E = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsWecom",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(n, { emit: u }) {
    const l = n, m = u, N = t.t("标题 + 摘要 + 按钮"), s = [
      { event: t.t("发言待确认 / 未确认催办"), to: t.t("发言人"), card: N },
      { event: t.t("纪要待终审"), to: t.t("主持人"), card: N },
      { event: t.t("正式纪要已生成"), to: t.t("参会人"), card: t.t("会议主题 + 3 行摘要") },
      { event: t.t("执行方案待确认"), to: t.t("任务负责人"), card: t.t("任务名 + 截止") },
      { event: t.t("新任务待接收"), to: t.t("部门负责人"), card: t.t("任务名 + 截止") },
      { event: t.t("进度更新 / 到期 / 逾期提醒"), to: t.t("部门负责人（逾期同时通知任务负责人）"), card: N },
      { event: t.t("任务进度有更新 / 任务已完成"), to: t.t("任务负责人（可多位，每位都发）"), card: t.t("任务名 + 进度 / 说明") },
      { event: t.t("异议待复核"), to: t.t("任务负责人"), card: N },
      { event: t.t("调整后方案待确认"), to: t.t("部门负责人"), card: t.t("任务名 + 截止") },
      { event: t.t("待裁决"), to: t.t("项目负责人"), card: N },
      { event: t.t("裁决结果"), to: t.t("任务负责人、部门负责人"), card: N },
      { event: t.t("进度汇总报告"), to: t.t("任务负责人、项目负责人"), card: t.t("完成率 + 逾期数") },
      { event: t.t("总结报告待审核"), to: t.t("项目负责人"), card: N },
      { event: t.t("项目已归档"), to: t.t("项目成员"), card: t.t("项目已归档") }
    ], a = Ae.useDialog(), o = Ve.useNotificationStore(), c = e.ref(!1), f = e.ref(""), y = e.ref(""), v = e.ref(null), i = e.reactive({ corpId: "", agentId: "", secret: "", cardBaseUrl: "" }), E = e.computed(() => !!de.value?.wecomConnected), _ = e.computed(() => de.value?.pushChannel ?? (E.value ? "app" : null)), k = e.ref(""), r = e.ref(!1);
    async function $() {
      if (!r.value && !i.secret && l.settings.wecom.hasSecret)
        try {
          const h = await X("wecom.secret.reveal");
          i.secret = h?.secret || "";
        } catch (h) {
          y.value = le.errorMessage(h);
          return;
        }
      r.value = !r.value;
    }
    const I = e.ref(null), O = e.computed(() => !i.corpId.trim() && !i.agentId.trim()), T = e.computed(() => O.value ? !!(l.settings.wecom.corpId || l.settings.wecom.agentId || l.settings.wecom.hasSecret) : !!i.corpId.trim() && !!i.agentId.trim() && (l.settings.wecom.hasSecret || !!i.secret));
    e.watch(() => l.settings.wecom, (h) => {
      Object.assign(i, { corpId: h?.corpId ?? "", agentId: h?.agentId ?? "", secret: i.secret, cardBaseUrl: h?.cardBaseUrl ?? "" });
    }, { immediate: !0 });
    async function L() {
      if (!(O.value && !await a.confirm({
        title: t.t("断开企微"),
        message: t.t("清空企微配置后，通讯录不再从企微同步，通知只进系统内消息中心。确定吗？"),
        danger: !0
      }))) {
        c.value = !0, f.value = "save", y.value = "", v.value = null;
        try {
          const h = { corpId: i.corpId.trim(), agentId: i.agentId.trim(), cardBaseUrl: i.cardBaseUrl.trim() };
          i.secret && (h.secret = i.secret), await X("wecom.save", h), O.value && (i.secret = "", r.value = !1), o.success(O.value ? t.t("已断开企微") : t.t("企微配置已保存")), m("saved"), await be().catch(() => null);
        } catch (h) {
          y.value = le.errorMessage(h);
        } finally {
          c.value = !1, f.value = "";
        }
      }
    }
    async function A(h, w) {
      c.value = !0, f.value = h, y.value = "", I.value = null;
      try {
        await w();
      } catch (Z) {
        I.value = { ok: !1, error: le.errorMessage(Z) };
      } finally {
        c.value = !1, f.value = "";
      }
    }
    function W() {
      return A("hook", async () => {
        await X("wecom.webhook.save", { url: k.value.trim() }), k.value = "", o.success(t.t("群机器人已保存")), m("saved"), await be().catch(() => null);
      });
    }
    function C() {
      return A("hookTest", async () => {
        const h = await X("wecom.webhook.test");
        I.value = { ok: !!h?.ok, error: h?.error };
      });
    }
    async function F() {
      await a.confirm({ title: t.t("移除群机器人"), message: t.t("移除后通知不再发到企微群（自建应用照常）。确定吗？"), danger: !0 }) && await A("hook", async () => {
        await X("wecom.webhook.save", { url: "" }), o.success(t.t("已移除群机器人")), m("saved"), await be().catch(() => null);
      });
    }
    async function V() {
      c.value = !0, f.value = "test", y.value = "", v.value = null;
      try {
        const h = await X("wecom.test");
        v.value = { ok: !!h?.ok, error: h?.error }, await be().catch(() => null);
      } catch (h) {
        v.value = { ok: !1, error: le.errorMessage(h) };
      } finally {
        c.value = !1, f.value = "";
      }
    }
    return (h, w) => (e.openBlock(), e.createElementBlock("div", qV, [
      e.createElementVNode("header", KV, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(h.$t("消息推送")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(h.$t("配置企业微信自建应用后，通讯录真实同步、14 类通知以卡片推到企微；没配置时用演示组织，通知只进系统内消息中心。卡片只放标题、摘要和按钮，长文在系统内看。")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(h.$t("配不了自建应用（要 CorpID、Secret 和企业可信 IP）时，可以只配一个「企微群机器人」：通知发到一个企微群里并点名提醒相关的人，见下方。")),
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
          e.toDisplayString(_.value === "app" ? h.$t("企微已连接") : _.value === "webhook" ? h.$t("群机器人已连接") : h.$t("未连接企微")),
          3
          /* TEXT, CLASS */
        )
      ]),
      y.value ? (e.openBlock(), e.createElementBlock("p", HV, [
        w[8] || (w[8] = e.createElementVNode(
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
      v.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 1,
          class: e.normalizeClass(["ss-note", v.value.ok ? "ok" : "danger"]),
          "data-test": "mm-wecom-test-result"
        },
        [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(v.value.ok ? "ri-checkbox-circle-line" : "ri-error-warning-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(v.value.ok ? h.$t("连接正常") : v.value.error || h.$t("连接失败")),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", WV, [
        e.createElementVNode("div", GV, [
          e.createElementVNode("label", YV, [
            w[9] || (w[9] = e.createElementVNode(
              "span",
              null,
              "CorpID",
              -1
              /* CACHED */
            )),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": w[0] || (w[0] = (Z) => i.corpId = Z),
                type: "text",
                autocomplete: "off",
                spellcheck: "false",
                "data-test": "mm-wecom-corp"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, i.corpId]
            ])
          ]),
          e.createElementVNode("label", JV, [
            w[10] || (w[10] = e.createElementVNode(
              "span",
              null,
              "AgentID",
              -1
              /* CACHED */
            )),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": w[1] || (w[1] = (Z) => i.agentId = Z),
                type: "text",
                autocomplete: "off",
                spellcheck: "false",
                "data-test": "mm-wecom-agent"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, i.agentId]
            ])
          ]),
          e.createElementVNode("label", QV, [
            e.createElementVNode("span", null, [
              w[11] || (w[11] = e.createTextVNode(
                "Secret ",
                -1
                /* CACHED */
              )),
              n.settings.wecom.hasSecret ? (e.openBlock(), e.createElementBlock(
                "em",
                ZV,
                e.toDisplayString(h.$t("已配置")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("span", XV, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": w[2] || (w[2] = (Z) => i.secret = Z),
                type: r.value ? "text" : "password",
                autocomplete: "new-password",
                spellcheck: "false",
                placeholder: n.settings.wecom.hasSecret ? h.$t("已保存，点右边的眼睛查看") : h.$t("应用的 Secret"),
                "data-test": "mm-wecom-secret"
              }, null, 8, xV), [
                [e.vModelDynamic, i.secret]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-sw__eye",
                title: r.value ? h.$t("隐藏") : h.$t("查看"),
                disabled: c.value,
                "data-test": "mm-wecom-secret-eye",
                onClick: $
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(r.value ? "ri-eye-off-line" : "ri-eye-line")
                  },
                  null,
                  2
                  /* CLASS */
                )
              ], 8, eE)
            ])
          ])
        ]),
        e.createElementVNode("label", tE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(h.$t("卡片跳转地址前缀")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": w[3] || (w[3] = (Z) => i.cardBaseUrl = Z),
            type: "url",
            placeholder: h.$t("留空 = 用手机页服务的局域网地址，如 http://192.168.1.10:8260"),
            spellcheck: "false",
            "data-test": "mm-wecom-base"
          }, null, 8, lE), [
            [e.vModelText, i.cardBaseUrl]
          ])
        ]),
        e.createElementVNode(
          "p",
          nE,
          e.toDisplayString(h.$t("Secret 只保存在本机（系统加密存储），不会显示出来。卡片按钮会跳到「前缀 + 每人专属链接」，员工手机要能访问这个地址（同一局域网或可信域名）。CorpID 和 AgentID 都清空后保存 = 断开企微。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("div", aE, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: c.value || !T.value,
            "data-test": "mm-wecom-save",
            onClick: L
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(c.value && f.value === "save" ? "ri-loader-4-line spin" : "ri-save-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(h.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, oE),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: c.value || !n.settings.wecom.hasSecret && !E.value,
            "data-test": "mm-wecom-test",
            onClick: V
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(c.value && f.value === "test" ? "ri-loader-4-line spin" : "ri-plug-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(h.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, sE),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-profile",
            onClick: w[4] || (w[4] = (Z) => e.unref(we)(e.unref(je).profile))
          }, [
            e.createTextVNode(
              e.toDisplayString(h.$t("打开企微·我的企业")) + " ",
              1
              /* TEXT */
            ),
            w[12] || (w[12] = e.createElementVNode(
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
            onClick: w[5] || (w[5] = (Z) => e.unref(we)(e.unref(je).apps))
          }, [
            e.createTextVNode(
              e.toDisplayString(h.$t("打开企微·应用管理")) + " ",
              1
              /* TEXT */
            ),
            w[13] || (w[13] = e.createElementVNode(
              "i",
              { class: "ri-external-link-line" },
              null,
              -1
              /* CACHED */
            ))
          ])
        ])
      ]),
      e.createElementVNode("section", rE, [
        e.createElementVNode("h4", iE, [
          e.createTextVNode(
            e.toDisplayString(h.$t("企微群机器人")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(h.$t("没有自建应用时用：通知发到一个企微群里，并点名提醒要处理的人")),
            1
            /* TEXT */
          ),
          w[15] || (w[15] = e.createTextVNode()),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-webhook-doc",
            onClick: w[6] || (w[6] = (Z) => e.unref(we)(e.unref(je).webhookDoc))
          }, [
            e.createTextVNode(
              e.toDisplayString(h.$t("查看企微官方说明")) + " ",
              1
              /* TEXT */
            ),
            w[14] || (w[14] = e.createElementVNode(
              "i",
              { class: "ri-external-link-line" },
              null,
              -1
              /* CACHED */
            ))
          ])
        ]),
        e.createElementVNode("ol", cE, [
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(h.$t("在企业微信里打开要接收通知的内部群，点右上角「…」")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(h.$t("选「消息推送」（旧版叫「群机器人」）→「添加」→ 新建一个，名字可以叫「会议助手」")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(h.$t("复制生成的 Webhook 地址，粘贴到下面保存，再点「测试发送」看群里有没有收到")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", dE, [
          e.createElementVNode("span", null, [
            e.createTextVNode(
              e.toDisplayString(h.$t("Webhook 地址")) + " ",
              1
              /* TEXT */
            ),
            n.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock(
              "em",
              mE,
              e.toDisplayString(h.$t("已配置")) + " " + e.toDisplayString(n.settings.wecom.webhookMasked),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": w[7] || (w[7] = (Z) => k.value = Z),
            type: "password",
            autocomplete: "off",
            spellcheck: "false",
            placeholder: n.settings.wecom.hasWebhook ? h.$t("已配置，要换地址再粘贴") : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
            "data-test": "mm-webhook-url"
          }, null, 8, uE), [
            [e.vModelText, k.value]
          ])
        ]),
        e.createElementVNode(
          "p",
          pE,
          e.toDisplayString(h.$t("地址里的 key 等于发消息的凭据，只保存在本机（系统加密存储），不会显示出来。配了自建应用时通知发给个人，群机器人不再发。群消息里的按钮不带个人令牌：手机上打开过自己专属链接的人点了能直接进入。每个机器人每分钟最多发 20 条，同一事件的几个人合成一条。")),
          1
          /* TEXT */
        ),
        I.value ? (e.openBlock(), e.createElementBlock(
          "p",
          {
            key: 0,
            class: e.normalizeClass(["ss-note", I.value.ok ? "ok" : "danger"]),
            "data-test": "mm-webhook-result"
          },
          [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(I.value.ok ? "ri-checkbox-circle-line" : "ri-error-warning-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(I.value.ok ? h.$t("已发到群里，请到企微群里看一眼") : I.value.error || h.$t("发送失败")),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", vE, [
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
                class: e.normalizeClass(c.value && f.value === "hook" ? "ri-loader-4-line spin" : "ri-save-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(h.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, kE),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: c.value || !n.settings.wecom.hasWebhook,
            "data-test": "mm-webhook-test",
            onClick: C
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(c.value && f.value === "hookTest" ? "ri-loader-4-line spin" : "ri-send-plane-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(h.$t("测试发送")),
              1
              /* TEXT */
            )
          ], 8, gE),
          n.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-btn",
            disabled: c.value,
            "data-test": "mm-webhook-remove",
            onClick: F
          }, [
            w[16] || (w[16] = e.createElementVNode(
              "i",
              { class: "ri-delete-bin-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(h.$t("移除")),
              1
              /* TEXT */
            )
          ], 8, yE)) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      e.createVNode(RV),
      e.createElementVNode("section", fE, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(h.$t("14 类通知")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(h.$t("只发提醒，不改任何状态")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", NE, [
          e.createElementVNode("table", VE, [
            e.createElementVNode("thead", null, [
              e.createElementVNode("tr", null, [
                w[17] || (w[17] = e.createElementVNode(
                  "th",
                  null,
                  "#",
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(h.$t("事件")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(h.$t("接收人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(h.$t("卡片内容")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode("tbody", null, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(s, (Z, K) => e.createElementVNode("tr", { key: K }, [
                  e.createElementVNode(
                    "td",
                    EE,
                    e.toDisplayString(K + 1),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(Z.event),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    $E,
                    e.toDisplayString(Z.to),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    bE,
                    e.toDisplayString(Z.card),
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
          hE,
          e.toDisplayString(h.$t("提醒周期（发言确认超时、到期提前、进度跟踪、周报）在「参数设置」里改。")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), BE = /* @__PURE__ */ me(_E, [["__scopeId", "data-v-c940056b"]]), SE = {
  adminIds: [],
  projectCreatorIds: [],
  confirmTimeoutHours: 24,
  dueRemindDays: 1,
  trackCycleDays: 7,
  reportCycleDays: 7,
  wecom: { corpId: "", agentId: "", hasSecret: !1 },
  // 声纹认人门槛：2026-11-16 用真实 67 分钟会议录音实测，同一会议室不同人之间余弦最高 0.53、本人 0.67~0.77，取 0.55
  ai: { asr: "local", voiceprintThreshold: 0.55 }
}, DE = {
  class: "mm-spa",
  "data-test": "mm-params"
}, wE = { class: "mm-sp__head" }, CE = {
  key: 0,
  class: "ss-note danger"
}, TE = { class: "mm-spa__list" }, IE = { class: "mm-spa__num" }, ME = ["onUpdate:modelValue", "min", "max", "aria-label", "data-test"], AE = {
  key: 1,
  class: "ss-note warn"
}, zE = { class: "ss-actions" }, jE = ["disabled"], LE = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsParams",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(n, { emit: u }) {
    const l = [
      { key: "confirmTimeoutHours", title: t.t("发言确认超时"), hint: t.t("发言人超过这么久没确认，就催办一次（不改状态）"), unit: t.t("小时"), min: 1, max: 720 },
      { key: "dueRemindDays", title: t.t("到期提前提醒"), hint: t.t("任务截止前几天提醒部门负责人"), unit: t.t("天"), min: 0, max: 30 },
      { key: "trackCycleDays", title: t.t("进度跟踪周期"), hint: t.t("多久提醒部门负责人更新一次进度"), unit: t.t("天"), min: 1, max: 90 },
      { key: "reportCycleDays", title: t.t("周报周期"), hint: t.t("多久给任务负责人和项目负责人发一份进度汇总报告"), unit: t.t("天"), min: 1, max: 90 }
    ], m = n, N = u, s = Ve.useNotificationStore(), a = e.ref(!1), o = e.ref(""), c = e.reactive({ confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7 }), f = e.computed(() => l.some((_) => Number(c[_.key]) !== m.settings[_.key])), y = e.computed(() => {
      for (const _ of l) {
        const k = Number(c[_.key]);
        if (!Number.isInteger(k) || k < _.min || k > _.max) return t.t("「{t}」要填 {a}～{b} 之间的整数", { t: _.title, a: _.min, b: _.max });
      }
      return "";
    });
    function v() {
      for (const _ of l) c[_.key] = m.settings[_.key];
    }
    function i() {
      for (const _ of l) c[_.key] = SE[_.key];
    }
    e.watch(() => m.settings, v, { immediate: !0 });
    async function E() {
      a.value = !0, o.value = "";
      try {
        const _ = Object.fromEntries(l.map((r) => [r.key, Number(c[r.key])])), k = await X("settings.save", { patch: _ });
        s.success(t.t("参数已保存")), N("saved", k);
      } catch (_) {
        o.value = le.errorMessage(_);
      } finally {
        a.value = !1;
      }
    }
    return (_, k) => (e.openBlock(), e.createElementBlock("div", DE, [
      e.createElementVNode("header", wE, [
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
      o.value ? (e.openBlock(), e.createElementBlock("p", CE, [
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
      e.createElementVNode("ul", TE, [
        (e.openBlock(), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(l, (r) => e.createElementVNode("li", {
            key: r.key
          }, [
            e.createElementVNode("div", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(r.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(r.hint),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("label", IE, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": ($) => c[r.key] = $,
                type: "number",
                min: r.min,
                max: r.max,
                step: "1",
                "aria-label": r.title,
                "data-test": `mm-param-${r.key}`
              }, null, 8, ME), [
                [
                  e.vModelText,
                  c[r.key],
                  void 0,
                  { number: !0 }
                ]
              ]),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(r.unit),
                1
                /* TEXT */
              )
            ])
          ])),
          64
          /* STABLE_FRAGMENT */
        ))
      ]),
      y.value ? (e.openBlock(), e.createElementBlock("p", AE, [
        k[1] || (k[1] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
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
      e.createElementVNode("div", zE, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: a.value || !f.value || !!y.value,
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
            e.toDisplayString(_.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, jE),
        f.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: v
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
            onClick: i
          },
          e.toDisplayString(_.$t("恢复默认")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), FE = /* @__PURE__ */ me(LE, [["__scopeId", "data-v-ae3507ae"]]), PE = {
  class: "mm-sm",
  "data-test": "mm-mobile-settings"
}, UE = { class: "mm-sp__head" }, OE = {
  key: 0,
  class: "ss-note danger"
}, RE = { class: "mm-sm__svc" }, qE = { class: "mm-sm__addr" }, KE = {
  key: 0,
  class: "mono"
}, HE = {
  key: 1,
  class: "muted"
}, WE = { class: "ss-muted" }, GE = { class: "mm-sm__tools" }, YE = { class: "mm-sm__qr" }, JE = { class: "mm-search" }, QE = ["placeholder", "aria-label"], ZE = { class: "ss-table-wrap" }, XE = { class: "ss-table" }, xE = { class: "num" }, e$ = { key: 0 }, t$ = {
  colspan: "4",
  class: "mm-sm__empty"
}, l$ = { class: "mm-sm__link" }, n$ = { class: "mono" }, a$ = ["src", "alt"], o$ = {
  key: 1,
  class: "ss-muted"
}, s$ = { class: "num" }, r$ = ["disabled", "title", "data-test", "onClick"], i$ = ["disabled", "data-test", "onClick"], c$ = { class: "mm-sm__foot" }, d$ = ["aria-label"], m$ = ["disabled", "aria-label"], u$ = ["onClick"], p$ = ["disabled", "aria-label"], v$ = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsMobile",
  props: {
    people: {},
    depts: {}
  },
  setup(n) {
    const u = n, l = Ae.useDialog(), m = Ve.useNotificationStore(), N = e.ref({ running: !!de.value?.mobile.running, url: de.value?.mobile.url }), s = e.ref(""), a = e.ref(""), o = e.ref(""), c = e.ref(1), f = e.ref(!1), y = e.reactive({}), v = e.reactive({}), i = (T) => u.depts.find((L) => L.id === T)?.name || "", E = e.computed(() => u.people.filter((T) => !T.left && wt(T, i(T.deptId), o.value))), _ = e.computed(() => Xt(E.value, c.value, 10));
    e.watch(o, () => {
      c.value = 1;
    });
    async function k() {
      try {
        const T = await X("mobile.status");
        T && (N.value = { running: !!T.running, url: T.url });
      } catch (T) {
        a.value = le.errorMessage(T);
      }
    }
    async function r(T) {
      !y[T] || v[T] || (v[T] = await Jt.toDataURL(y[T], { margin: 1, width: 240 }).catch(() => ""));
    }
    async function $(T) {
      s.value = T.id, a.value = "";
      try {
        if (!y[T.id]) {
          const L = dt(await X("mobile.link", { personId: T.id }));
          if (!L) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          y[T.id] = L;
        }
        f.value && await r(T.id), await mt(y[T.id]) && m.success(t.t("已复制 {name} 的专属链接", { name: T.name }));
      } catch (L) {
        a.value = le.errorMessage(L);
      } finally {
        s.value = "";
      }
    }
    async function I(T) {
      if (await l.confirm({
        title: t.t("重置专属链接"),
        message: t.t("重置后 {name} 的旧链接立即失效（包括已发出的企微卡片按钮），需要把新链接重新发给本人。确定吗？", { name: T.name }),
        danger: !0,
        confirmLabel: t.t("重置")
      })) {
        s.value = T.id, a.value = "";
        try {
          const A = dt(await X("mobile.link", { personId: T.id, reset: !0 }));
          if (!A) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          y[T.id] = A, delete v[T.id], f.value && await r(T.id), m.success(t.t("已重置 {name} 的专属链接", { name: T.name }));
        } catch (A) {
          a.value = le.errorMessage(A);
        } finally {
          s.value = "";
        }
      }
    }
    e.watch(f, (T) => {
      T && Object.keys(y).forEach((L) => {
        r(L);
      });
    });
    let O = null;
    return e.onMounted(() => {
      k(), O = Ue((T) => {
        T.type === "mobile" && (N.value = { running: T.running, url: T.url }, T.running || (Object.keys(y).forEach((L) => delete y[L]), Object.keys(v).forEach((L) => delete v[L])));
      });
    }), e.onBeforeUnmount(() => O?.()), (T, L) => (e.openBlock(), e.createElementBlock("div", PE, [
      e.createElementVNode("header", UE, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(T.$t("手机端")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(T.$t("在本机开一个手机页服务，同一局域网里的手机用浏览器打开。每个人一个带令牌的专属链接（等同企微免登），功能与电脑端一致，另有声纹采集页；企微卡片的按钮也跳到这里。")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode(
          "span",
          {
            class: e.normalizeClass(["ss-chip", N.value.running ? "ok" : ""]),
            "data-test": "mm-mobile-settings-state"
          },
          e.toDisplayString(N.value.running ? T.$t("运行中") : T.$t("未开启")),
          3
          /* TEXT, CLASS */
        )
      ]),
      a.value ? (e.openBlock(), e.createElementBlock("p", OE, [
        L[5] || (L[5] = e.createElementVNode(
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
      e.createElementVNode("section", RE, [
        e.createElementVNode("div", qE, [
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(T.$t("局域网地址")),
            1
            /* TEXT */
          ),
          N.value.running && N.value.url ? (e.openBlock(), e.createElementBlock(
            "b",
            KE,
            e.toDisplayString(N.value.url),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock(
            "b",
            HE,
            e.toDisplayString(T.$t("服务未开启")),
            1
            /* TEXT */
          ))
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn",
          "data-test": "mm-mobile-goto-home",
          onClick: L[0] || (L[0] = (A) => e.unref(Ce)("home"))
        }, [
          L[6] || (L[6] = e.createElementVNode(
            "i",
            { class: "ri-home-4-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(T.$t("到首页开关服务、扫码")),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode(
        "p",
        WE,
        e.toDisplayString(T.$t("专属链接只发给本人，泄露了可以让管理员重置。")),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", GE, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(T.$t("每人专属链接")),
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
        e.createElementVNode("label", YE, [
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": L[1] || (L[1] = (A) => f.value = A),
              type: "checkbox",
              "data-test": "mm-mobile-qr"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelCheckbox, f.value]
          ]),
          e.createTextVNode(
            e.toDisplayString(T.$t("同时显示二维码")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", JE, [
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
            "onUpdate:modelValue": L[2] || (L[2] = (A) => o.value = A),
            type: "search",
            placeholder: T.$t("搜索员工"),
            "aria-label": T.$t("搜索员工")
          }, null, 8, QE), [
            [e.vModelText, o.value]
          ])
        ])
      ]),
      e.createElementVNode("div", ZE, [
        e.createElementVNode("table", XE, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(T.$t("员工")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(T.$t("部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(T.$t("专属链接")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                xE,
                e.toDisplayString(T.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            _.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", e$, [
              e.createElementVNode(
                "td",
                t$,
                e.toDisplayString(T.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(_.value.rows, (A) => (e.openBlock(), e.createElementBlock("tr", {
                key: A.id
              }, [
                e.createElementVNode("td", null, [
                  e.createVNode(Ze, {
                    name: A.name
                  }, null, 8, ["name"])
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(i(A.deptId) || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", l$, [
                  y[A.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode(
                        "span",
                        n$,
                        e.toDisplayString(y[A.id]),
                        1
                        /* TEXT */
                      ),
                      f.value && v[A.id] ? (e.openBlock(), e.createElementBlock("img", {
                        key: 0,
                        src: v[A.id],
                        alt: T.$t("{name} 的专属链接二维码", { name: A.name }),
                        width: "120",
                        height: "120"
                      }, null, 8, a$)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock("span", o$, "—"))
                ]),
                e.createElementVNode("td", s$, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !N.value.running || s.value === A.id,
                    title: N.value.running ? "" : T.$t("先开启手机页服务"),
                    "data-test": `mm-mobile-link-${A.id}`,
                    onClick: (W) => $(A)
                  }, e.toDisplayString(y[A.id] ? T.$t("复制链接") : T.$t("生成并复制")), 9, r$),
                  y[A.id] ? (e.openBlock(), e.createElementBlock(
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
                        disabled: s.value === A.id,
                        "data-test": `mm-mobile-reset-${A.id}`,
                        onClick: (W) => I(A)
                      }, e.toDisplayString(T.$t("重置")), 9, i$)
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
      e.createElementVNode("footer", c$, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(T.$t("共 {n} 人", { n: E.value.length })),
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
          "aria-label": T.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: _.value.page <= 1,
            "aria-label": T.$t("上一页"),
            onClick: L[3] || (L[3] = (A) => c.value = _.value.page - 1)
          }, [...L[10] || (L[10] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, m$),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(_.value.pages, (A) => (e.openBlock(), e.createElementBlock("button", {
              key: A,
              type: "button",
              class: e.normalizeClass({ on: A === _.value.page }),
              onClick: (W) => c.value = A
            }, e.toDisplayString(A), 11, u$))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: _.value.page >= _.value.pages,
            "aria-label": T.$t("下一页"),
            onClick: L[4] || (L[4] = (A) => c.value = _.value.page + 1)
          }, [...L[11] || (L[11] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, p$)
        ], 8, d$)) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), k$ = /* @__PURE__ */ me(v$, [["__scopeId", "data-v-d5d7ac31"]]), g$ = {
  class: "mm-sd",
  "data-test": "mm-demo"
}, y$ = { class: "mm-sp__head" }, f$ = {
  key: 0,
  class: "ss-note danger"
}, N$ = { class: "ss-note warn" }, V$ = { class: "mm-sd__cards" }, E$ = { class: "mm-sd__card" }, $$ = ["disabled"], b$ = { class: "mm-sd__card" }, h$ = ["disabled"], _$ = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsDemo",
  emits: ["changed"],
  setup(n, { emit: u }) {
    const l = u, m = Ae.useDialog(), N = Ve.useNotificationStore(), s = e.ref(!1), a = e.ref(""), o = e.ref("");
    async function c(v, i) {
      s.value = !0, a.value = v, o.value = "";
      try {
        await X(v === "load" ? "demo.load" : "demo.clear"), await be().catch(() => null), N.success(i), l("changed");
      } catch (E) {
        o.value = le.errorMessage(E);
      } finally {
        s.value = !1, a.value = "";
      }
    }
    async function f() {
      await m.confirm({
        title: t.t("载入演示数据"),
        message: t.t("载入演示组织和示例项目？工作台里已有正式数据时，请先确认不会和演示数据混在一起。"),
        confirmLabel: t.t("载入")
      }) && await c("load", t.t("演示数据已载入"));
    }
    async function y() {
      await m.confirm({
        title: t.t("清空数据"),
        message: t.t("删除全部项目、会议（含上传的文件）、任务和通知，不能撤销；组织、声纹与系统设置保留。确定清空吗？"),
        confirmLabel: t.t("清空"),
        danger: !0
      }) && await c("clear", t.t("数据已清空"));
    }
    return (v, i) => (e.openBlock(), e.createElementBlock("div", g$, [
      e.createElementVNode("header", y$, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(v.$t("演示数据")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(v.$t("一键载入演示组织（20 人、6 个部门）和 3 个项目，以及若干会议、任务、异议，与原型同名，用来演示完整闭环或培训；也可以一键清空。")),
            1
            /* TEXT */
          )
        ])
      ]),
      o.value ? (e.openBlock(), e.createElementBlock("p", f$, [
        i[0] || (i[0] = e.createElementVNode(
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
      e.createElementVNode("p", N$, [
        i[1] || (i[1] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(v.$t("演示数据和正式数据在同一个工作台里。正式使用前请先清空演示数据；清空不能撤销。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("div", V$, [
        e.createElementVNode("section", E$, [
          i[2] || (i[2] = e.createElementVNode(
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
              e.toDisplayString(v.$t("载入演示数据")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(v.$t("载入后右上角「当前身份」可以切到任意演示人员，看每个角色的按钮")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: s.value,
            "data-test": "mm-demo-load",
            onClick: f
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
              e.toDisplayString(v.$t("载入")),
              1
              /* TEXT */
            )
          ], 8, $$)
        ]),
        e.createElementVNode("section", b$, [
          i[3] || (i[3] = e.createElementVNode(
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
              e.toDisplayString(v.$t("清空数据")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(v.$t("删除全部项目、会议（含上传的文件）、任务和通知；组织、声纹与系统设置保留")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn danger",
            disabled: s.value,
            "data-test": "mm-demo-clear",
            onClick: y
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
              e.toDisplayString(v.$t("清空")),
              1
              /* TEXT */
            )
          ], 8, h$)
        ])
      ])
    ]));
  }
}), B$ = /* @__PURE__ */ me(_$, [["__scopeId", "data-v-2c906f2d"]]), S$ = {
  class: "mm-settings",
  "data-test": "mm-settings-tab"
}, D$ = { class: "mm-pagehead" }, w$ = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-settings-denied"
}, C$ = {
  key: 1,
  class: "mm-settings__grid"
}, T$ = ["aria-label"], I$ = ["aria-current", "data-test", "onClick"], M$ = { class: "mm-settings__panel" }, A$ = {
  key: 0,
  class: "ss-note danger"
}, z$ = {
  key: 1,
  class: "ss-muted"
}, j$ = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsTab",
  setup(n, { expose: u }) {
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
    e.watch(yt, (I) => {
      I && l.some((O) => O.key === I) && (m.value = I), I && (yt.value = "");
    }, { immediate: !0 });
    const N = e.ref(null), s = e.ref([]), a = e.ref([]), o = e.ref(0), c = e.ref(""), f = e.computed(() => !!de.value?.me.isAdmin);
    async function y() {
      try {
        N.value = await X("settings.get"), c.value = "";
      } catch (I) {
        c.value = le.errorMessage(I);
      }
    }
    async function v() {
      try {
        const I = await X("people.list");
        s.value = I?.people ?? [], a.value = I?.depts ?? [];
      } catch (I) {
        c.value = le.errorMessage(I);
      }
    }
    let i = 0;
    async function E() {
      i = Date.now(), o.value += 1, await Promise.all([y(), v(), be().catch(() => null)]);
    }
    async function _(I) {
      I && typeof I == "object" && "adminIds" in I ? N.value = I : await y(), await be().catch(() => null);
    }
    let k = null, r = null;
    e.onMounted(() => {
      f.value && E(), r = Ue((I) => {
        I.type !== "changed" || !["all", "org", "settings"].includes(I.scope) || (k && clearTimeout(k), k = setTimeout(() => {
          k = null, f.value && E();
        }, 300));
      });
    }), e.watch(f, (I) => {
      I && !N.value && E();
    });
    function $() {
      k || !f.value || Date.now() - i < 800 || (k = setTimeout(() => {
        k = null, E();
      }, 300));
    }
    return u({ refresh: $ }), e.onBeforeUnmount(() => {
      r?.(), k && clearTimeout(k);
    }), (I, O) => (e.openBlock(), e.createElementBlock("div", S$, [
      e.createElementVNode("header", D$, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(I.$t("系统设置")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(I.$t("仅管理员可见")),
          1
          /* TEXT */
        )
      ]),
      f.value ? (e.openBlock(), e.createElementBlock("div", C$, [
        e.createElementVNode("nav", {
          class: "mm-smenu",
          "aria-label": I.$t("设置项")
        }, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(l, (T) => e.createElementVNode("button", {
              key: T.key,
              type: "button",
              class: e.normalizeClass({ on: m.value === T.key }),
              "aria-current": m.value === T.key ? "page" : void 0,
              "data-test": `mm-settings-menu-${T.key}`,
              onClick: (L) => m.value = T.key
            }, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(T.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(T.sub),
                1
                /* TEXT */
              )
            ], 10, I$)),
            64
            /* STABLE_FRAGMENT */
          ))
        ], 8, T$),
        e.createElementVNode("section", M$, [
          c.value ? (e.openBlock(), e.createElementBlock("p", A$, [
            O[0] || (O[0] = e.createElementVNode(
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
          !N.value && !c.value ? (e.openBlock(), e.createElementBlock(
            "p",
            z$,
            e.toDisplayString(I.$t("加载中…")),
            1
            /* TEXT */
          )) : N.value ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 2 },
            [
              m.value === "voiceprint" ? (e.openBlock(), e.createBlock(s1, {
                key: 0,
                people: s.value,
                depts: a.value,
                "refresh-seq": o.value
              }, null, 8, ["people", "depts", "refresh-seq"])) : m.value === "org" ? (e.openBlock(), e.createBlock(R1, {
                key: 1,
                people: s.value,
                depts: a.value,
                onChanged: E
              }, null, 8, ["people", "depts"])) : m.value === "roles" ? (e.openBlock(), e.createBlock(tN, {
                key: 2,
                settings: N.value,
                people: s.value,
                depts: a.value,
                onSaved: _
              }, null, 8, ["settings", "people", "depts"])) : m.value === "ai" ? (e.openBlock(), e.createBlock(hV, {
                key: 3,
                settings: N.value,
                onSaved: _
              }, null, 8, ["settings"])) : m.value === "wecom" ? (e.openBlock(), e.createBlock(BE, {
                key: 4,
                settings: N.value,
                onSaved: _
              }, null, 8, ["settings"])) : m.value === "params" ? (e.openBlock(), e.createBlock(FE, {
                key: 5,
                settings: N.value,
                onSaved: _
              }, null, 8, ["settings"])) : m.value === "mobile" ? (e.openBlock(), e.createBlock(k$, {
                key: 6,
                people: s.value,
                depts: a.value
              }, null, 8, ["people", "depts"])) : (e.openBlock(), e.createBlock(B$, {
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
        w$,
        e.toDisplayString(I.$t("只有管理员可以查看和修改系统设置。如需调整，请联系管理员。")),
        1
        /* TEXT */
      ))
    ]));
  }
}), L$ = /* @__PURE__ */ me(j$, [["__scopeId", "data-v-0fcda9a3"]]), F$ = ["aria-label"], P$ = { class: "mm-sw2" }, U$ = { class: "mm-sw2__head" }, O$ = { class: "mm-sw2__title" }, R$ = {
  class: "mm-sw2__progress",
  "data-test": "mm-setup-progress"
}, q$ = { class: "mm-bar" }, K$ = { class: "mm-sw2__body" }, H$ = ["aria-label"], W$ = ["data-test", "onClick"], G$ = { class: "mm-sw2__num" }, Y$ = {
  key: 0,
  class: "ri-check-line"
}, J$ = { class: "mm-sw2__stxt" }, Q$ = { class: "mm-sw2__panel" }, Z$ = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-identity"
}, X$ = { class: "ss-muted" }, x$ = ["placeholder"], eb = { class: "mm-sw2__people" }, tb = ["disabled", "data-test", "onClick"], lb = {
  key: 0,
  class: "ss-muted"
}, nb = {
  key: 0,
  class: "ss-note danger"
}, ab = {
  key: 0,
  class: "ss-note danger"
}, ob = {
  key: 1,
  class: "ss-note"
}, sb = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-models"
}, rb = { class: "ss-muted" }, ib = {
  class: "mm-sw2__hw",
  "data-test": "mm-setup-hw"
}, cb = { class: "mm-sw2__items" }, db = {
  class: "ss-chip ok",
  "data-test": "mm-setup-spk-ok"
}, mb = ["disabled"], ub = ["disabled"], pb = {
  class: "ss-chip ok",
  "data-test": "mm-setup-ovl-ok"
}, vb = ["disabled"], kb = ["disabled"], gb = {
  key: 0,
  class: "ss-muted mono mm-sw2__log",
  "data-test": "mm-setup-install-log"
}, yb = {
  key: 1,
  class: "ss-note danger"
}, fb = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-org"
}, Nb = { class: "ss-muted" }, Vb = {
  class: "ss-note info",
  "data-test": "mm-setup-org-now"
}, Eb = { class: "mm-sw2__opts" }, $b = ["disabled"], bb = { class: "mm-sw2__row" }, hb = ["disabled"], _b = { class: "mm-sw2__links" }, Bb = { class: "mm-sw2__form" }, Sb = { class: "mm-sw2__secret" }, Db = ["type", "placeholder"], wb = ["title", "disabled"], Cb = ["disabled"], Tb = {
  class: "mm-sw2__guide",
  "data-test": "mm-setup-app-guide"
}, Ib = { class: "mm-sw2__ol" }, Mb = {
  key: 0,
  class: "ss-note warn mm-sw2__ip",
  "data-test": "mm-setup-egress-ip"
}, Ab = { class: "mono" }, zb = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-push"
}, jb = { class: "ss-muted" }, Lb = { class: "mm-sw2__box" }, Fb = { class: "mm-sw2__boxhead" }, Pb = { class: "mm-sw2__ol" }, Ub = { class: "mm-sw2__row" }, Ob = ["placeholder"], Rb = ["disabled"], qb = ["disabled"], Kb = { class: "mm-sw2__box" }, Hb = {
  class: "ss-muted",
  "data-test": "mm-setup-mentionable"
}, Wb = { class: "mm-sw2__row" }, Gb = { class: "mm-sw2__who" }, Yb = ["placeholder"], Jb = ["disabled"], Qb = { class: "ss-muted" }, Zb = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-mobile-step"
}, Xb = { class: "ss-muted" }, xb = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-voice"
}, eh = { class: "ss-muted" }, th = {
  key: 0,
  class: "ss-note warn"
}, lh = { class: "mm-sw2__consent" }, nh = { class: "mm-sw2__row" }, ah = ["disabled"], oh = ["disabled"], sh = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-ai"
}, rh = { class: "ss-muted" }, ih = ["disabled"], ch = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-finish"
}, dh = { class: "mm-sw2__sum" }, mh = ["onClick"], uh = { class: "ss-muted" }, ph = {
  key: 7,
  class: "ss-note danger",
  "data-test": "mm-setup-error"
}, vh = { class: "mm-sw2__foot" }, kh = ["disabled"], gh = ["disabled"], yh = /* @__PURE__ */ e.defineComponent({
  __name: "SetupWizard",
  emits: ["close", "done"],
  setup(n, { emit: u }) {
    const l = [
      { key: "models", title: t.t("电脑配置与语音模型") },
      { key: "org", title: t.t("组织架构") },
      { key: "push", title: t.t("通知推送") },
      { key: "mobile", title: t.t("手机端") },
      { key: "voice", title: t.t("采集你的声纹") },
      { key: "ai", title: t.t("大模型") }
    ], m = [...l.map((z) => z.key), "finish"], N = u, s = e.ref(null), a = e.ref("models"), o = e.computed(() => m.indexOf(a.value)), c = e.reactive(/* @__PURE__ */ new Set()), f = e.ref(""), y = e.ref(""), v = e.ref(!1), i = e.ref(""), E = e.ref(""), _ = e.ref(""), k = e.ref(null), r = e.reactive({ corpId: "", agentId: "", secret: "" }), $ = e.ref(""), I = e.ref(null), O = e.ref(""), T = e.ref(!1), L = e.ref(null), A = e.ref(null), W = e.ref(null), C = e.ref(!1), F = e.ref(!1), V = e.ref(!1), h = e.ref([]), w = e.ref([]), Z = e.ref(""), K = e.computed(() => {
      const z = Z.value.trim(), G = z ? h.value.filter((j) => j.name.includes(z)) : h.value, se = [];
      for (const j of w.value) {
        const ee = G.filter((Q) => Q.deptId === j.id);
        ee.length && se.push({ id: j.id, name: j.name, people: ee });
      }
      const Ne = G.filter((j) => !w.value.some((ee) => ee.id === j.deptId));
      return Ne.length && se.push({ id: "_", name: t.t("其他"), people: Ne }), se;
    }), B = e.computed(() => /60020|可信 IP|trusted IP/i.test(y.value) ? /(\d{1,3}(?:\.\d{1,3}){3})/.exec(y.value)?.[1] ?? "" : "");
    async function g() {
      try {
        await navigator.clipboard.writeText(B.value);
      } catch {
      }
    }
    const p = /当前身份无效|请先选择身份|identity is invalid|select an identity/i;
    async function b() {
      try {
        s.value = await X("setup.status"), f.value = "", V.value = !1, O.value = s.value.me.mobile || "", !r.corpId && s.value.wecom?.corpId && (r.corpId = s.value.wecom.corpId), !r.agentId && s.value.wecom?.agentId && (r.agentId = s.value.wecom.agentId), ke(s.value.modelDownload);
      } catch (z) {
        const G = le.errorMessage(z);
        p.test(G) ? await H() : f.value = G;
      }
    }
    async function H() {
      try {
        const z = await X("people.list");
        w.value = z?.depts ?? [], h.value = z?.people ?? [];
      } catch {
      }
      Z.value = "", V.value = !0;
    }
    function S(z) {
      return d("identity", async () => {
        await X("identity.set", { personId: z }), ot(), await be().catch(() => null), V.value = !1, await b();
      });
    }
    async function q() {
      if (!F.value && !r.secret && s.value?.wecom?.hasSecret)
        try {
          const z = await X("wecom.secret.reveal");
          r.secret = z?.secret || "";
        } catch (z) {
          y.value = le.errorMessage(z);
          return;
        }
      F.value = !F.value;
    }
    function ne(z) {
      const G = s.value;
      if (!G) return !1;
      switch (z) {
        case "models":
          return (G.models.asrReady || G.asr?.mode === "cloud" && !!G.asr.cloud?.hasKey) && G.models.speaker && G.models.python && G.models.ffmpeg;
        case "org":
          return G.org.people > 0 && (G.org.source !== "demo" || C.value);
        case "push":
          return !!G.push.channel;
        case "mobile":
          return G.mobile.running;
        case "voice":
          return G.me.voiceprint;
        case "ai":
          return !!W.value?.ok;
      }
    }
    function re(z) {
      return z === "finish" ? "todo" : ne(z) ? "done" : c.has(z) ? "skipped" : "todo";
    }
    const ie = e.computed(() => l.filter((z) => ne(z.key)).length);
    function _e(z) {
      const G = s.value;
      if (!G) return "";
      switch (z) {
        case "models": {
          const se = G.asr?.mode === "cloud" ? t.t("在线接口") : G.recommend.engine === "firered" ? "FireRedASR2" : "SenseVoice";
          return ne(z) ? t.t("{m} 和声纹模型已就绪", { m: se }) : t.t("推荐 {m}", { m: se });
        }
        case "org":
          return t.t("{src} · {n} 人", { src: Ee.value, n: G.org.people });
        case "push":
          return G.push.channel === "app" ? t.t("企微自建应用") : G.push.channel === "webhook" ? t.t("企微群机器人") : t.t("只进消息中心");
        case "mobile":
          return G.mobile.running ? t.t("运行中") : t.t("未开启");
        case "voice":
          return G.me.voiceprint ? t.t("已采集") : t.t("未采集");
        case "ai":
          return W.value ? W.value.ok ? t.t("可用") : t.t("没连上") : t.t("未测试");
      }
    }
    const Ee = e.computed(() => {
      const z = s.value?.org.source;
      return z === "wecom" ? t.t("企微通讯录") : z === "import" ? t.t("导入的通讯录") : z === "demo" ? t.t("演示组织") : t.t("还没有组织");
    }), te = e.computed(() => ({ good: t.t("配置很好"), ok: t.t("够用"), weak: t.t("偏弱") })[s.value?.recommend.tier || "ok"]), oe = e.computed(() => ({ good: "ok", ok: "brand", weak: "warn" })[s.value?.recommend.tier || "ok"]), U = e.computed(() => t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
      dept: s.value?.me.deptName || "",
      name: s.value?.me.name || ""
    }));
    let x = 0;
    async function d(z, G) {
      x++, v.value = !0, i.value = z, y.value = "";
      try {
        await G();
      } catch (se) {
        y.value = le.errorMessage(se);
      } finally {
        x = Math.max(0, x - 1), v.value = x > 0, x || (i.value = "");
      }
    }
    function D(z) {
      z && (a.value = z, y.value = "");
    }
    function M() {
      a.value !== "finish" && c.add(a.value), D(m[o.value + 1]);
    }
    e.watch(a, (z) => {
      z === "mobile" && s.value && !s.value.mobile.running && d("mobile", async () => {
        await X("mobile.start"), await b(), await be().catch(() => null);
      });
    });
    const ae = () => window.electronAPI?.pyExt;
    let ye = null, ue = null;
    const fe = e.computed(() => s.value?.recommend.overlapInstallId || "speaker-overlap-seg3");
    function ke(z) {
      if (!z) return;
      const G = [s.value?.recommend.speakerInstallId || "speaker-campplus", fe.value], se = G.find((j) => z.activeId === j) || G.find((j) => (z.queue || []).includes(j)) || "", Ne = !!E.value;
      E.value = se, se ? (_.value = z.activeId === se ? z.line || t.t("正在下载…") : t.t("已排队，等待前一个模型完成…"), y.value = "") : Ne && (z.error ? (y.value = z.error, _.value = "") : _.value = z.line || t.t("下载完成"));
    }
    async function ce(z, G = !1) {
      E.value = z, _.value = t.t("开始下载…"), y.value = "";
      try {
        const Ne = await X("model.download.start", { ids: [z], ...G ? { force: !0 } : {} });
        ke(Ne);
        return;
      } catch (Ne) {
        const j = le.errorMessage(Ne);
        if (!/未知操作|unexpected action/i.test(j)) {
          E.value = "", y.value = j;
          return;
        }
      }
      const se = ae();
      if (!se?.install) {
        E.value = "", y.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        G && se.remove && await se.remove(z);
        const Ne = await se.install(z);
        Ne?.ok ? _.value = t.t("下载完成") : y.value = Ne?.error || t.t("下载失败"), await b();
      } catch (Ne) {
        y.value = le.errorMessage(Ne);
      } finally {
        E.value = "";
      }
    }
    function he() {
      return d("demo", async () => {
        const z = s.value?.org.source !== "demo" ? await X("org.sync", { source: "demo" }) : null;
        if (z?.error) throw new Error(z.error);
        C.value = !0, await be().catch(() => null), z?.needIdentity ? await H() : await b();
      });
    }
    function Se() {
      return d("import", async () => {
        const z = await X("org.importFile");
        z && (k.value = z, await be().catch(() => null), z.needIdentity ? await H() : await b());
      });
    }
    function Pe() {
      return d("app", async () => {
        const z = { corpId: r.corpId.trim(), agentId: r.agentId.trim() };
        r.secret && (z.secret = r.secret), await X("wecom.save", z);
        const G = await X("org.sync");
        if (G?.error) throw new Error(G.error);
        await be().catch(() => null), G?.needIdentity ? await H() : await b();
      });
    }
    function Oe() {
      return d("hook", async () => {
        I.value = null, await X("wecom.webhook.save", { url: $.value.trim() }), $.value = "", await b(), await be().catch(() => null);
      });
    }
    function P() {
      return d("hookTest", async () => {
        const z = await X("wecom.webhook.test");
        I.value = { ok: !!z?.ok, error: z?.error };
      });
    }
    function R() {
      return d("mobileNo", async () => {
        s.value && (await X("org.person.contact", { personId: s.value.me.id, mobile: O.value.trim() }), await b());
      });
    }
    function Y() {
      return d("voice", async () => {
        if (!(!L.value || !s.value)) {
          A.value = null;
          try {
            const z = await X("voiceprint.enrollData", { personId: s.value.me.id, consent: !0, data: L.value.data, ext: L.value.ext });
            A.value = { ok: !0, seconds: z?.seconds };
          } catch (z) {
            A.value = { ok: !1, error: le.errorMessage(z) };
          }
          await b();
        }
      });
    }
    function ve() {
      return d("voice", async () => {
        if (s.value) {
          A.value = null;
          try {
            const z = await X("voiceprint.import", { personId: s.value.me.id, consent: !0 });
            z && (A.value = { ok: !0, seconds: z.seconds });
          } catch (z) {
            A.value = { ok: !1, error: le.errorMessage(z) };
          }
          await b();
        }
      });
    }
    function $e() {
      return d("llm", async () => {
        W.value = await X("setup.llmTest");
      });
    }
    function We() {
      return d("finish", async () => {
        await X("setup.finish"), await be().catch(() => null), N("done");
      });
    }
    return e.onMounted(() => {
      b(), ue = Ue((G) => {
        if (G.type !== "model_download") return;
        const se = E.value;
        ke(G.status), se && !E.value && b();
      });
      const z = ae();
      z?.onInstallProgress && (ye = z.onInstallProgress((G) => {
        G?.id && G.id === E.value && G.line && (_.value = String(G.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        ye?.();
      } catch {
      }
      try {
        ue?.();
      } catch {
      }
    }), (z, G) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-setup-overlay",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": z.$t("配置引导"),
      "data-test": "mm-setup"
    }, [
      e.createElementVNode("div", P$, [
        e.createElementVNode("header", U$, [
          e.createElementVNode("div", O$, [
            e.createElementVNode(
              "h2",
              null,
              e.toDisplayString(z.$t("配置引导")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(z.$t("把泰途会议智能管理要用到的配置一步步配好。每一步都可以先跳过，之后点右上角「配置引导」继续。")),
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
              onClick: G[0] || (G[0] = (se) => N("close"))
            },
            e.toDisplayString(z.$t("稍后再说")),
            1
            /* TEXT */
          )
        ]),
        e.createCommentVNode(" 进度条固定在顶部，内容区自己滚 "),
        e.createElementVNode("div", R$, [
          e.createElementVNode("i", q$, [
            e.createElementVNode(
              "b",
              {
                style: e.normalizeStyle({ width: `${Math.round(ie.value / l.length * 100)}%` })
              },
              null,
              4
              /* STYLE */
            )
          ]),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(z.$t("已完成 {a} / {b}", { a: ie.value, b: l.length })),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", K$, [
          e.createElementVNode("nav", {
            class: "mm-sw2__steps",
            "aria-label": z.$t("步骤")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(l, (se, Ne) => e.createElementVNode("button", {
                key: se.key,
                type: "button",
                class: e.normalizeClass({ on: a.value === se.key, ok: re(se.key) === "done", skip: re(se.key) === "skipped" }),
                "data-test": `mm-setup-step-${se.key}`,
                onClick: (j) => D(se.key)
              }, [
                e.createElementVNode("span", G$, [
                  re(se.key) === "done" ? (e.openBlock(), e.createElementBlock("i", Y$)) : (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(Ne + 1),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ]),
                e.createElementVNode("span", J$, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(se.title),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(_e(se.key)),
                    1
                    /* TEXT */
                  )
                ])
              ], 10, W$)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, H$),
          e.createElementVNode("section", Q$, [
            e.createCommentVNode(" 通讯录换成新的（企微同步 / 导入）后，原来的身份不在里面了：直接在这里选「你是谁」，选中的人成为管理员 "),
            V.value ? (e.openBlock(), e.createElementBlock("div", Z$, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(z.$t("通讯录已更新，你是哪一位？")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                X$,
                e.toDisplayString(z.$t("组织已经换成新的通讯录（{n} 人），原来的演示身份不在里面了。选你自己，之后按你的身份继续配置；你会成为泰途会议智能管理的管理员。", { n: h.value.length })),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": G[1] || (G[1] = (se) => Z.value = se),
                class: "mm-sw2__search",
                type: "search",
                placeholder: z.$t("搜索姓名"),
                "data-test": "mm-setup-identity-search"
              }, null, 8, x$), [
                [e.vModelText, Z.value]
              ]),
              e.createElementVNode("div", eb, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(K.value, (se) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    {
                      key: se.id
                    },
                    [
                      e.createElementVNode(
                        "h5",
                        null,
                        e.toDisplayString(se.name),
                        1
                        /* TEXT */
                      ),
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(se.people, (Ne) => (e.openBlock(), e.createElementBlock("button", {
                          key: Ne.id,
                          type: "button",
                          class: "mm-sw2__person",
                          disabled: v.value,
                          "data-test": `mm-setup-me-${Ne.id}`,
                          onClick: (j) => S(Ne.id)
                        }, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(Ne.name),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(Ne.title || ""),
                            1
                            /* TEXT */
                          )
                        ], 8, tb))),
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
                  "p",
                  lb,
                  e.toDisplayString(z.$t("没有找到这个人")),
                  1
                  /* TEXT */
                ))
              ]),
              y.value ? (e.openBlock(), e.createElementBlock("p", nb, [
                G[23] || (G[23] = e.createElementVNode(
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
            ])) : (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                f.value ? (e.openBlock(), e.createElementBlock("p", ab, [
                  G[24] || (G[24] = e.createElementVNode(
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
                !s.value && !f.value ? (e.openBlock(), e.createElementBlock("p", ob, [
                  G[25] || (G[25] = e.createElementVNode(
                    "i",
                    { class: "ri-loader-4-line spin" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(z.$t("正在检测…")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                s.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 2 },
                  [
                    e.createCommentVNode(" 1 电脑配置与语音模型 "),
                    a.value === "models" ? (e.openBlock(), e.createElementBlock("div", sb, [
                      e.createElementVNode(
                        "h3",
                        null,
                        e.toDisplayString(z.$t("电脑配置与语音模型")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "p",
                        rb,
                        e.toDisplayString(z.$t("按这台电脑的配置推荐跑得动的最准的转写模型（录音不出电脑）；也可以改填自己的在线语音识别接口。认人（声纹）始终在本机。")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("div", ib, [
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(z.$t("处理器")),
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
                            e.toDisplayString(z.$t("{n} 核", { n: s.value.hardware.cores })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(z.$t("内存")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "b",
                            null,
                            e.toDisplayString(z.$t("{n} GB", { n: s.value.hardware.memGb })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(z.$t("模型所在磁盘剩余")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "b",
                            null,
                            e.toDisplayString(s.value.hardware.freeDiskGb === null ? "—" : z.$t("{n} GB", { n: s.value.hardware.freeDiskGb })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(z.$t("评级")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("b", null, [
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["ss-chip", oe.value])
                              },
                              e.toDisplayString(te.value),
                              3
                              /* TEXT, CLASS */
                            )
                          ])
                        ])
                      ]),
                      e.createVNode(sl, {
                        "data-test": "mm-setup-asr",
                        onChanged: b
                      }),
                      e.createElementVNode("ul", cb, [
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(z.$t("声纹模型 CAM++")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(z.$t("用来按声音认出是谁在发言")),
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
                                db,
                                e.toDisplayString(z.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!E.value,
                                "data-test": "mm-setup-spk-reinstall",
                                onClick: G[2] || (G[2] = (se) => ce(s.value.recommend.speakerInstallId, !0))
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
                                  e.toDisplayString(z.$t("重新下载")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, mb)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn primary sm",
                            disabled: !!E.value,
                            "data-test": "mm-setup-spk-install",
                            onClick: G[3] || (G[3] = (se) => ce(s.value.recommend.speakerInstallId))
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
                              e.toDisplayString(z.$t("下载")),
                              1
                              /* TEXT */
                            )
                          ], 8, ub))
                        ]),
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(z.$t("重叠说话检测模型")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(z.$t("可选，1.5 MB：两人同时说话时分开认人；不装也能正常处理")),
                              1
                              /* TEXT */
                            )
                          ]),
                          s.value.models.overlap ? (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            { key: 0 },
                            [
                              e.createElementVNode(
                                "span",
                                pb,
                                e.toDisplayString(z.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!E.value,
                                "data-test": "mm-setup-ovl-reinstall",
                                onClick: G[4] || (G[4] = (se) => ce(fe.value, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(E.value === fe.value ? "ri-loader-4-line spin" : "ri-refresh-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(z.$t("重新下载")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, vb)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn sm",
                            disabled: !!E.value,
                            "data-test": "mm-setup-ovl-install",
                            onClick: G[5] || (G[5] = (se) => ce(fe.value))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(E.value === fe.value ? "ri-loader-4-line spin" : "ri-download-2-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(z.$t("下载")),
                              1
                              /* TEXT */
                            )
                          ], 8, kb))
                        ]),
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(z.$t("本机语音运行组件")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(z.$t("随应用自带的 Python 和 ffmpeg")),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode(
                            "span",
                            {
                              class: e.normalizeClass(["ss-chip", s.value.models.python && s.value.models.ffmpeg ? "ok" : "bad"])
                            },
                            e.toDisplayString(s.value.models.python && s.value.models.ffmpeg ? z.$t("正常") : z.$t("缺失")),
                            3
                            /* TEXT, CLASS */
                          )
                        ])
                      ]),
                      _.value ? (e.openBlock(), e.createElementBlock(
                        "p",
                        gb,
                        e.toDisplayString(_.value),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      s.value.models.python && s.value.models.ffmpeg ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", yb, [
                        G[26] || (G[26] = e.createElementVNode(
                          "i",
                          { class: "ri-error-warning-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(z.$t("本机语音运行组件不完整，录音没法处理。请重新安装应用，或到应用的 设置 → 语音 里修复。")),
                          1
                          /* TEXT */
                        )
                      ]))
                    ])) : a.value === "org" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.createCommentVNode(" 2 组织架构 "),
                        e.createElementVNode("div", fb, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(z.$t("组织架构")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            Nb,
                            e.toDisplayString(z.$t("任务按部门派给部门负责人，发言人只在本场参会人里认，都要先有组织架构。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("p", Vb, [
                            G[27] || (G[27] = e.createElementVNode(
                              "i",
                              { class: "ri-team-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(z.$t("现在：{src} · {n} 人 · {d} 个部门", { src: Ee.value, n: s.value.org.people, d: s.value.org.depts })),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode("div", Eb, [
                            e.createElementVNode("article", null, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(z.$t("先用演示组织")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(z.$t("20 人、6 个部门，和原型同名，适合演示和培训。右上角「当前身份」能切到任意人推进流程。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: v.value,
                                "data-test": "mm-setup-org-demo",
                                onClick: he
                              }, e.toDisplayString(s.value.org.source === "demo" ? z.$t("就用演示组织") : z.$t("换回演示组织")), 9, $b)
                            ]),
                            e.createElementVNode("article", null, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(z.$t("导入通讯录表格（推荐）")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(z.$t("企业微信管理后台 → 通讯录 → 批量导入/导出 → 导出成员，把导出的表格直接导进来。自己整理的表格也行：至少要有「姓名」「部门」，「手机」「账号」「是否部门负责人」「直属上级」有就更好。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("div", bb, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-btn primary sm",
                                  disabled: v.value,
                                  "data-test": "mm-setup-org-import",
                                  onClick: Se
                                }, [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(i.value === "import" ? "ri-loader-4-line spin" : "ri-file-excel-2-line")
                                    },
                                    null,
                                    2
                                    /* CLASS */
                                  ),
                                  e.createTextVNode(
                                    e.toDisplayString(z.$t("选择表格导入")),
                                    1
                                    /* TEXT */
                                  )
                                ], 8, hb),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-contacts",
                                  onClick: G[6] || (G[6] = (se) => e.unref(we)(e.unref(je).contacts))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(z.$t("去企微后台导出")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  G[28] || (G[28] = e.createElementVNode(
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
                                e.toDisplayString(z.$t("企业微信自建应用")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(z.$t("有自建应用（CorpID、AgentID、Secret，且本机出口 IP 在企业可信 IP 里）时，直接从企微同步通讯录，通知按人发卡片。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("div", _b, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-profile",
                                  onClick: G[7] || (G[7] = (se) => e.unref(we)(e.unref(je).profile))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(z.$t("打开企微·我的企业（查 CorpID）")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  G[29] || (G[29] = e.createElementVNode(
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
                                  onClick: G[8] || (G[8] = (se) => e.unref(we)(e.unref(je).apps))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(z.$t("打开企微·应用管理")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  G[30] || (G[30] = e.createElementVNode(
                                    "i",
                                    { class: "ri-external-link-line" },
                                    null,
                                    -1
                                    /* CACHED */
                                  ))
                                ])
                              ]),
                              e.createElementVNode("div", Bb, [
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": G[9] || (G[9] = (se) => r.corpId = se),
                                    type: "text",
                                    placeholder: "CorpID",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-corp"
                                  },
                                  null,
                                  512
                                  /* NEED_PATCH */
                                ), [
                                  [e.vModelText, r.corpId]
                                ]),
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": G[10] || (G[10] = (se) => r.agentId = se),
                                    type: "text",
                                    placeholder: "AgentID",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-agent"
                                  },
                                  null,
                                  512
                                  /* NEED_PATCH */
                                ), [
                                  [e.vModelText, r.agentId]
                                ]),
                                e.createElementVNode("span", Sb, [
                                  e.withDirectives(e.createElementVNode("input", {
                                    "onUpdate:modelValue": G[11] || (G[11] = (se) => r.secret = se),
                                    type: F.value ? "text" : "password",
                                    placeholder: s.value.wecom?.hasSecret ? z.$t("已保存，点右边的眼睛查看") : "Secret",
                                    autocomplete: "new-password",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-secret"
                                  }, null, 8, Db), [
                                    [e.vModelDynamic, r.secret]
                                  ]),
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "mm-sw2__eye",
                                    title: F.value ? z.$t("隐藏") : z.$t("查看"),
                                    disabled: v.value,
                                    "data-test": "mm-setup-secret-eye",
                                    onClick: q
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
                                  ], 8, wb)
                                ])
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: v.value || !r.corpId.trim() || !r.agentId.trim() || !r.secret && !s.value.push.appConfigured,
                                "data-test": "mm-setup-app-sync",
                                onClick: Pe
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(i.value === "app" ? "ri-loader-4-line spin" : "ri-refresh-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(z.$t("保存并同步通讯录")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, Cb),
                              e.createElementVNode("details", Tb, [
                                e.createElementVNode(
                                  "summary",
                                  null,
                                  e.toDisplayString(z.$t("第一次接入：在企业微信管理后台做这几步")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode("ol", Ib, [
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(z.$t("应用管理 → 自建 → 创建应用；可见范围选全公司（应用只能读到可见范围里的部门和成员）")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: G[12] || (G[12] = (se) => e.unref(we)(e.unref(je).apps))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(z.$t("去打开")) + " ",
                                        1
                                        /* TEXT */
                                      ),
                                      G[31] || (G[31] = e.createElementVNode(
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
                                    e.toDisplayString(z.$t("应用详情 → 开发者接口 → 网页授权及 JS-SDK → 设置可信域名：填公司备案的域名，下载 WW_verify 开头的验证文件，放到网站根目录后点验证")),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "li",
                                    null,
                                    e.toDisplayString(z.$t("同一页「企业可信 IP」：填这台电脑所在网络的公网出口 IP。不知道就先点上面的「保存并同步通讯录」，失败时这里会显示要填的 IP")),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(z.$t("「我的企业」页面底部复制企业 ID（CorpID），应用详情里复制 AgentId 和 Secret，填到上面，再点「保存并同步通讯录」")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: G[13] || (G[13] = (se) => e.unref(we)(e.unref(je).profile))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(z.$t("去打开")) + " ",
                                        1
                                        /* TEXT */
                                      ),
                                      G[32] || (G[32] = e.createElementVNode(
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
                          B.value ? (e.openBlock(), e.createElementBlock("p", Mb, [
                            G[34] || (G[34] = e.createElementVNode(
                              "i",
                              { class: "ri-global-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createElementVNode("span", null, [
                              e.createTextVNode(
                                e.toDisplayString(z.$t("企业微信要求把这个 IP 加进应用的「企业可信 IP」：")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "b",
                                Ab,
                                e.toDisplayString(B.value),
                                1
                                /* TEXT */
                              )
                            ]),
                            e.createElementVNode(
                              "button",
                              {
                                type: "button",
                                class: "ss-btn sm",
                                onClick: g
                              },
                              e.toDisplayString(z.$t("复制")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              "data-test": "mm-setup-ip-open",
                              onClick: G[14] || (G[14] = (se) => e.unref(we)(e.unref(je).apps))
                            }, [
                              e.createTextVNode(
                                e.toDisplayString(z.$t("去应用管理填写")) + " ",
                                1
                                /* TEXT */
                              ),
                              G[33] || (G[33] = e.createElementVNode(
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
                                  e.toDisplayString(z.$t("已导入 {n} 人、{d} 个部门（新增 {a}，变更 {c}，不在表里的 {l} 人标为离职）", { n: k.value.people, d: k.value.depts, a: k.value.added.length, c: k.value.changed.length, l: k.value.left.length })),
                                  1
                                  /* TEXT */
                                ),
                                (e.openBlock(!0), e.createElementBlock(
                                  e.Fragment,
                                  null,
                                  e.renderList(k.value.warnings || [], (se, Ne) => (e.openBlock(), e.createElementBlock(
                                    "p",
                                    { key: Ne },
                                    e.toDisplayString(se),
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
                        e.createElementVNode("div", zb, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(z.$t("通知推送")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            jb,
                            e.toDisplayString(z.$t("发言待确认、新任务、到期提醒这些通知发到哪里。不配也能用，通知只进系统内的消息中心。")),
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
                                " " + e.toDisplayString(s.value.push.channel === "app" ? z.$t("已连接企业微信自建应用：通知按人发卡片") : s.value.push.channel === "webhook" ? z.$t("已连接企微群机器人：通知发到群里") : z.$t("还没配置：通知只进消息中心")),
                                1
                                /* TEXT */
                              )
                            ],
                            2
                            /* CLASS */
                          ),
                          e.createElementVNode("article", Lb, [
                            e.createElementVNode("div", Fb, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(z.$t("企微群机器人（推荐，最省事）")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-link",
                                "data-test": "mm-setup-link-webhook-doc",
                                onClick: G[15] || (G[15] = (se) => e.unref(we)(e.unref(je).webhookDoc))
                              }, [
                                e.createTextVNode(
                                  e.toDisplayString(z.$t("查看企微官方说明")) + " ",
                                  1
                                  /* TEXT */
                                ),
                                G[35] || (G[35] = e.createElementVNode(
                                  "i",
                                  { class: "ri-external-link-line" },
                                  null,
                                  -1
                                  /* CACHED */
                                ))
                              ])
                            ]),
                            e.createElementVNode("ol", Pb, [
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(z.$t("在企业微信里打开要接收通知的内部群，点右上角「…」")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(z.$t("选「消息推送」（旧版叫「群机器人」）→「添加」→ 新建一个，名字可以叫「会议助手」")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(z.$t("复制生成的 Webhook 地址，粘贴到下面保存，再点「测试发送」看群里有没有收到")),
                                1
                                /* TEXT */
                              )
                            ]),
                            e.createElementVNode("div", Ub, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": G[16] || (G[16] = (se) => $.value = se),
                                type: "password",
                                spellcheck: "false",
                                autocomplete: "off",
                                placeholder: s.value.push.hasWebhook ? z.$t("已配置 {m}，要换地址再粘贴", { m: s.value.push.webhookMasked }) : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
                                "data-test": "mm-setup-hook"
                              }, null, 8, Ob), [
                                [e.vModelText, $.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn primary sm",
                                disabled: v.value || !$.value.trim(),
                                "data-test": "mm-setup-hook-save",
                                onClick: Oe
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(i.value === "hook" ? "ri-loader-4-line spin" : "ri-save-line")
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
                              ], 8, Rb),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: v.value || !s.value.push.hasWebhook,
                                "data-test": "mm-setup-hook-test",
                                onClick: P
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(i.value === "hookTest" ? "ri-loader-4-line spin" : "ri-send-plane-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(z.$t("测试发送")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, qb)
                            ]),
                            I.value ? (e.openBlock(), e.createElementBlock(
                              "p",
                              {
                                key: 0,
                                class: e.normalizeClass(["ss-note", I.value.ok ? "ok" : "danger"]),
                                "data-test": "mm-setup-hook-result"
                              },
                              e.toDisplayString(I.value.ok ? z.$t("已发到群里，请到企微群里看一眼") : I.value.error),
                              3
                              /* TEXT, CLASS */
                            )) : e.createCommentVNode("v-if", !0)
                          ]),
                          e.createElementVNode("article", Kb, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(z.$t("让群消息真正提醒到人")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(z.$t("群机器人按手机号或企微账号提醒本人（对方企微里会有提醒）。导入的通讯录里带了就不用管；演示时可以把你自己的手机号填上，群里就会提醒到你。")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "p",
                              Hb,
                              e.toDisplayString(z.$t("现在能提醒到本人的：{a} / {b} 人", { a: s.value.org.mentionable, b: s.value.org.people })),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("div", Wb, [
                              e.createElementVNode(
                                "span",
                                Gb,
                                e.toDisplayString(s.value.me.name),
                                1
                                /* TEXT */
                              ),
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": G[17] || (G[17] = (se) => O.value = se),
                                type: "tel",
                                placeholder: z.$t("你的手机号"),
                                "data-test": "mm-setup-mobile"
                              }, null, 8, Yb), [
                                [e.vModelText, O.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: v.value || O.value.trim() === (s.value.me.mobile || ""),
                                "data-test": "mm-setup-mobile-save",
                                onClick: R
                              }, e.toDisplayString(z.$t("保存")), 9, Jb)
                            ]),
                            e.createElementVNode(
                              "p",
                              Qb,
                              e.toDisplayString(z.$t("其他人的手机号、企微账号在「系统设置 → 通讯录」里逐个填。")),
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
                        e.createElementVNode("div", Zb, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(z.$t("手机端")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            Xb,
                            e.toDisplayString(z.$t("同事用手机确认发言、接任务、录声纹，企微消息里的按钮也跳到这里。手机要和这台电脑在同一个网络。")),
                            1
                            /* TEXT */
                          ),
                          e.createVNode(el)
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : a.value === "voice" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 4 },
                      [
                        e.createCommentVNode(" 5 声纹 "),
                        e.createElementVNode("div", xb, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(z.$t("采集你的声纹")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            eh,
                            e.toDisplayString(z.$t("采集过声纹的人，上传会议录音后会被自动认出来。先录你自己的；其他同事可以扫码在手机上自己录，或管理员在「系统设置 → 声纹库」代为导入。")),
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
                                " " + e.toDisplayString(s.value.me.voiceprint ? z.$t("{name} 的声纹已采集（重新录会覆盖）", { name: s.value.me.name }) : z.$t("{name} 还没有采集声纹", { name: s.value.me.name })) + " · " + e.toDisplayString(z.$t("全公司已采集 {a} / {b} 人", { a: s.value.voiceprints.collected, b: s.value.voiceprints.total })),
                                1
                                /* TEXT */
                              )
                            ],
                            2
                            /* CLASS */
                          ),
                          s.value.models.speaker ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", th, [
                            G[36] || (G[36] = e.createElementVNode(
                              "i",
                              { class: "ri-alert-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(z.$t("还没有下载声纹模型：请先在第 1 步下载。")),
                              1
                              /* TEXT */
                            )
                          ])),
                          e.createElementVNode("label", lh, [
                            e.withDirectives(e.createElementVNode(
                              "input",
                              {
                                "onUpdate:modelValue": G[18] || (G[18] = (se) => T.value = se),
                                type: "checkbox",
                                "data-test": "mm-setup-consent"
                              },
                              null,
                              512
                              /* NEED_PATCH */
                            ), [
                              [e.vModelCheckbox, T.value]
                            ]),
                            e.createElementVNode(
                              "span",
                              null,
                              e.toDisplayString(z.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。")),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createVNode(ol, {
                            script: U.value,
                            disabled: v.value || !s.value.models.speaker,
                            onRecorded: G[19] || (G[19] = (se) => L.value = se),
                            onReset: G[20] || (G[20] = (se) => L.value = null)
                          }, null, 8, ["script", "disabled"]),
                          e.createElementVNode("div", nh, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-btn primary",
                              disabled: v.value || !T.value || !L.value || !s.value.models.speaker,
                              "data-test": "mm-setup-voice-submit",
                              onClick: Y
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(i.value === "voice" ? "ri-loader-4-line spin" : "ri-upload-2-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(z.$t("提交声纹")),
                                1
                                /* TEXT */
                              )
                            ], 8, ah),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              disabled: v.value || !T.value || !s.value.models.speaker,
                              "data-test": "mm-setup-voice-import",
                              onClick: ve
                            }, e.toDisplayString(z.$t("改用已有的录音文件")), 9, oh)
                          ]),
                          A.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 1,
                              class: e.normalizeClass(["ss-note", A.value.ok ? "ok" : "danger"]),
                              "data-test": "mm-setup-voice-result"
                            },
                            e.toDisplayString(A.value.ok ? z.$t("声纹已采集（{s} 秒）", { s: A.value.seconds }) : A.value.error),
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
                        e.createElementVNode("div", sh, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(z.$t("大模型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            rh,
                            e.toDisplayString(z.$t("整理议题和决议、生成执行方案、写周报和项目总结，用的是应用里当前选的大模型（会议转写和声纹不用它，只在本机）。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn primary",
                            disabled: v.value,
                            "data-test": "mm-setup-llm-test",
                            onClick: $e
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(i.value === "llm" ? "ri-loader-4-line spin" : "ri-flashlight-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(z.$t("测试连接")),
                              1
                              /* TEXT */
                            )
                          ], 8, ih),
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
                                " " + e.toDisplayString(W.value.ok ? z.$t("大模型可用：回复「{r}」，用时 {s} 秒", { r: W.value.reply, s: ((W.value.ms || 0) / 1e3).toFixed(1) }) : z.$t("没连上大模型：纪要整理和拆任务会按规则兜底，效果差很多。请到应用的「设置 → 模型」里选一个能用的模型，再回来测试。")),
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
                        e.createElementVNode("div", ch, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(z.$t("配置完成情况")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("ul", dh, [
                            (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(l, (se) => e.createElementVNode(
                                "li",
                                {
                                  key: se.key,
                                  class: e.normalizeClass(re(se.key))
                                },
                                [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(re(se.key) === "done" ? "ri-checkbox-circle-fill" : "ri-error-warning-line")
                                    },
                                    null,
                                    2
                                    /* CLASS */
                                  ),
                                  e.createElementVNode(
                                    "strong",
                                    null,
                                    e.toDisplayString(se.title),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "span",
                                    null,
                                    e.toDisplayString(_e(se.key)),
                                    1
                                    /* TEXT */
                                  ),
                                  re(se.key) !== "done" ? (e.openBlock(), e.createElementBlock("button", {
                                    key: 0,
                                    type: "button",
                                    class: "ss-link",
                                    onClick: (Ne) => D(se.key)
                                  }, e.toDisplayString(z.$t("去配置")), 9, mh)) : e.createCommentVNode("v-if", !0)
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
                            uh,
                            e.toDisplayString(z.$t("没配好的也可以先用，之后点右上角「配置引导」继续。")),
                            1
                            /* TEXT */
                          )
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : e.createCommentVNode("v-if", !0),
                    y.value ? (e.openBlock(), e.createElementBlock("p", ph, [
                      G[37] || (G[37] = e.createElementVNode(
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
        e.createElementVNode("footer", vh, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: o.value <= 0,
            "data-test": "mm-setup-prev",
            onClick: G[21] || (G[21] = (se) => D(m[o.value - 1]))
          }, e.toDisplayString(z.$t("上一步")), 9, kh),
          G[38] || (G[38] = e.createElementVNode(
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
              onClick: M
            },
            e.toDisplayString(z.$t("先跳过")),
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
              onClick: G[22] || (G[22] = (se) => D(m[o.value + 1]))
            },
            e.toDisplayString(z.$t("下一步")),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn primary",
            disabled: v.value,
            "data-test": "mm-setup-done",
            onClick: We
          }, e.toDisplayString(z.$t("完成")), 9, gh))
        ])
      ])
    ], 8, F$));
  }
}), fh = /* @__PURE__ */ me(yh, [["__scopeId", "data-v-e9f14774"]]), Nh = {
  class: "mm-wb",
  "data-test": "mm-workbench"
}, Vh = { class: "mm-head" }, Eh = { class: "mm-head__top" }, $h = { class: "mm-head__sub" }, bh = ["title"], hh = ["disabled", "title"], _h = {
  key: 2,
  class: "ri-arrow-down-s-line"
}, Bh = {
  key: 0,
  class: "mm-id__panel",
  "data-test": "mm-identity-panel"
}, Sh = { class: "mm-id__tip" }, Dh = ["placeholder"], wh = {
  key: 1,
  class: "mm-id__state"
}, Ch = {
  key: 2,
  class: "mm-id__state danger"
}, Th = {
  key: 3,
  class: "mm-id__list"
}, Ih = ["disabled", "data-test", "onClick"], Mh = { class: "mm-id__name" }, Ah = {
  key: 0,
  class: "mm-id__tag"
}, zh = {
  key: 0,
  class: "mm-id__state"
}, jh = {
  class: "mm-tabs",
  role: "tablist"
}, Lh = ["aria-selected", "data-test", "onClick"], Fh = {
  key: 0,
  class: "mm-badge"
}, Ph = {
  key: 0,
  class: "ss-note danger"
}, Uh = {
  key: 1,
  class: "ss-note"
}, Oh = {
  key: 0,
  class: "ss-note info mm-setup",
  "data-test": "mm-no-org"
}, Rh = ["disabled"], qh = {
  key: 1,
  class: "ss-note warn"
}, Rt = "totalclaw:meeting-mgmt-tab:v1", Kh = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingMgmtWorkbenchView",
  setup(n) {
    const u = [
      { key: "home", title: t.t("首页") },
      { key: "meetings", title: t.t("会议") },
      { key: "tasks", title: t.t("任务") },
      { key: "projects", title: t.t("项目") },
      { key: "settings", title: t.t("系统设置") }
    ], l = Ve.useNotificationStore(), m = de, N = e.computed(() => m.value?.me ?? null), s = e.computed(() => Me.value.tab), a = e.ref(""), o = e.ref(!1), c = e.ref(0), f = e.ref(null), y = e.reactive({}), v = e.ref(!1), i = e.computed(() => !!N.value?.isAdmin || (m.value?.settings.adminIds.length ?? 0) === 0), E = e.computed(() => !!m.value && (m.value.canSwitchIdentity ?? (i.value || !!Ge.value))), _ = e.computed(() => u.filter((te) => te.key !== "settings" || !!N.value?.isAdmin)), k = e.computed(() => `${N.value?.person?.id || "none"}:${c.value}`);
    function r(te) {
      const oe = m.value?.badges;
      return oe ? te === "home" ? oe.home : te === "meetings" ? oe.meetings : te === "tasks" ? oe.tasks : 0 : 0;
    }
    function $(te, oe) {
      y[te] = typeof oe == "string" ? oe : "";
    }
    const I = e.computed(() => {
      if (s.value === "settings") return t.t("管理员");
      const te = y[s.value];
      return te || (N.value?.isAdmin ? t.t("管理员") : t.t("项目成员"));
    }), O = e.ref(null), T = e.ref(!1), L = e.ref(""), A = e.ref(!1), W = e.ref(""), C = e.ref(!1), F = e.ref({ depts: [], people: [] }), V = e.computed(() => Wt(F.value, L.value)), h = e.computed(() => F.value.people.find((te) => te.id === Ge.value)?.name || ""), w = (te) => (m.value?.settings.adminIds || []).includes(te);
    async function Z() {
      if (E.value) {
        T.value = !0, L.value = "", A.value = !0, W.value = "";
        try {
          F.value = await qe();
        } catch (te) {
          W.value = le.errorMessage(te);
        } finally {
          A.value = !1;
        }
      }
    }
    function K() {
      if (T.value) {
        T.value = !1;
        return;
      }
      Z();
    }
    async function B(te) {
      if (!C.value) {
        if (te === N.value?.person?.id) {
          T.value = !1;
          return;
        }
        C.value = !0;
        try {
          await X("identity.set", { personId: te }), await be(), T.value = !1;
          const oe = N.value?.person?.name || "";
          l.success(t.t("当前身份已切换为 {name}", { name: oe }));
        } catch (oe) {
          W.value = le.errorMessage(oe), l.error(le.errorMessage(oe));
        } finally {
          C.value = !1;
        }
      }
    }
    function g(te) {
      if (!T.value) return;
      const oe = O.value;
      oe && te.target instanceof Node && oe.contains(te.target) || (T.value = !1);
    }
    async function p() {
      a.value = "";
      try {
        await be();
      } catch (te) {
        a.value = le.errorMessage(te);
      }
    }
    async function b() {
      if (!o.value) {
        o.value = !0;
        try {
          await X("demo.load"), ot(), await be(), c.value += 1, l.success(t.t("演示数据已载入"));
        } catch (te) {
          l.error(le.errorMessage(te));
        } finally {
          o.value = !1;
        }
      }
    }
    let H = null;
    function S() {
      H || (H = setTimeout(() => {
        H = null, be().catch(() => {
        });
        try {
          f.value?.refresh?.();
        } catch {
        }
      }, 300));
    }
    const q = e.computed(() => !!m.value && !N.value?.person && m.value.org.peopleCount > 0 && !!m.value.canSwitchIdentity);
    e.watch(() => m.value?.setupPending, (te) => {
      te && !It.value && (It.value = !0, v.value = !0);
    }, { immediate: !0 }), e.watch(q, (te) => {
      te && (v.value = !0);
    }, { immediate: !0 });
    function ne() {
      v.value = !1, ot(), c.value += 1, l.success(t.t("配置已保存，可以开始使用了"));
    }
    e.watch(() => N.value, (te) => {
      te?.isAdmin && te.person?.id && yl(te.person.id);
    }, { immediate: !0 }), e.watch(() => N.value?.person?.id, () => {
      for (const te of Object.keys(y)) delete y[te];
    }), e.watch([s, () => N.value?.isAdmin, m], () => {
      m.value && s.value === "settings" && !N.value?.isAdmin && Ce("home");
    }), e.watch(s, (te) => {
      try {
        localStorage.setItem(Rt, te);
      } catch {
      }
    });
    const re = st.useRoute(), ie = st.useRouter();
    function _e() {
      const te = re?.query || {}, oe = dl(te.mmOpen);
      if (!oe) return;
      Be(oe);
      const U = {};
      for (const [x, d] of Object.entries(te)) x !== "mmOpen" && x !== "mmN" && (U[x] = d);
      try {
        Promise.resolve(ie?.replace?.({ path: re.path, query: U })).catch(() => {
        });
      } catch {
      }
    }
    e.watch(() => [re?.query?.mmOpen, re?.query?.mmN], _e, { immediate: !0 });
    let Ee = null;
    return e.onMounted(() => {
      if (Me.value.seq === 0)
        try {
          const te = localStorage.getItem(Rt);
          te && u.some((oe) => oe.key === te) && te !== "home" && Ce(te);
        } catch {
        }
      p(), Ee = Ue((te) => {
        te && (te.type === "changed" ? ((te.scope === "org" || te.scope === "all") && ot(), S()) : te.type === "mobile" && m.value && (m.value = { ...m.value, mobile: { running: te.running, url: te.url } }));
      }), document.addEventListener("mousedown", g);
    }), e.onBeforeUnmount(() => {
      Ee?.(), H && clearTimeout(H), document.removeEventListener("mousedown", g);
    }), (te, oe) => (e.openBlock(), e.createElementBlock("div", Nh, [
      e.createElementVNode("section", Vh, [
        e.createElementVNode("div", Eh, [
          e.createVNode(il),
          oe[11] || (oe[11] = e.createElementVNode(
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
            e.toDisplayString(te.$t("泰途会议智能管理")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            $h,
            e.toDisplayString(te.$t("会议 → 纪要 → 任务 → 跟进 → 归档，全流程闭环")),
            1
            /* TEXT */
          ),
          oe[12] || (oe[12] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          e.unref(m) ? (e.openBlock(), e.createElementBlock("span", {
            key: 0,
            class: e.normalizeClass(["mm-wecom", { on: e.unref(m).wecomConnected || e.unref(m).pushChannel === "webhook" }]),
            title: e.unref(m).wecomConnected ? te.$t("通讯录与消息卡片走企业微信") : e.unref(m).pushChannel === "webhook" ? te.$t("通知发到企微群（群机器人）") : te.$t("没有配置企业微信：通知只进系统内消息中心"),
            "data-test": "mm-wecom"
          }, e.toDisplayString(e.unref(m).wecomConnected ? te.$t("企微已连接") : e.unref(m).pushChannel === "webhook" ? te.$t("群机器人已连接") : te.$t("未连接企微")), 11, bh)) : e.createCommentVNode("v-if", !0),
          e.unref(m) && (N.value?.isAdmin || q.value) ? (e.openBlock(), e.createElementBlock("button", {
            key: 1,
            type: "button",
            class: "ss-btn sm",
            "data-test": "mm-setup-open",
            onClick: oe[0] || (oe[0] = (U) => v.value = !0)
          }, [
            oe[8] || (oe[8] = e.createElementVNode(
              "i",
              { class: "ri-settings-4-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(te.$t("配置引导")),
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
                class: e.normalizeClass(["mm-id__pill", { switchable: E.value }]),
                disabled: !e.unref(m),
                title: E.value ? te.$t("切换当前身份") : te.$t("只有管理员可以切换身份"),
                "data-test": "mm-identity",
                onClick: K
              }, [
                N.value?.person ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(I.value) + " · " + e.toDisplayString(N.value.person.name),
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
                      e.toDisplayString(te.$t("选择身份")),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )),
                E.value ? (e.openBlock(), e.createElementBlock("i", _h)) : e.createCommentVNode("v-if", !0)
              ], 10, hh),
              T.value ? (e.openBlock(), e.createElementBlock("div", Bh, [
                e.createElementVNode(
                  "p",
                  Sh,
                  e.toDisplayString(te.$t("切换后按这个人的角色显示按钮（管理员代办、演示用）")),
                  1
                  /* TEXT */
                ),
                e.unref(Ge) && e.unref(Ge) !== N.value?.person?.id && h.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "mm-id__back",
                  onClick: oe[1] || (oe[1] = (U) => B(e.unref(Ge)))
                }, [
                  oe[9] || (oe[9] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-go-back-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(te.$t("回到 {name}（管理员）", { name: h.value })),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": oe[2] || (oe[2] = (U) => L.value = U),
                  class: "mm-id__search",
                  type: "search",
                  placeholder: te.$t("搜索姓名")
                }, null, 8, Dh), [
                  [e.vModelText, L.value]
                ]),
                A.value ? (e.openBlock(), e.createElementBlock("p", wh, [
                  oe[10] || (oe[10] = e.createElementVNode(
                    "i",
                    { class: "ri-loader-4-line spin" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(te.$t("正在加载人员…")),
                    1
                    /* TEXT */
                  )
                ])) : W.value ? (e.openBlock(), e.createElementBlock(
                  "p",
                  Ch,
                  e.toDisplayString(W.value),
                  1
                  /* TEXT */
                )) : (e.openBlock(), e.createElementBlock("div", Th, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(V.value, (U) => (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      {
                        key: U.id
                      },
                      [
                        e.createElementVNode(
                          "h5",
                          null,
                          e.toDisplayString(U.name),
                          1
                          /* TEXT */
                        ),
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(U.people, (x) => (e.openBlock(), e.createElementBlock("button", {
                            key: x.id,
                            type: "button",
                            class: e.normalizeClass(["mm-id__row", { on: x.id === N.value?.person?.id }]),
                            disabled: C.value,
                            "data-test": `mm-identity-${x.id}`,
                            onClick: (d) => B(x.id)
                          }, [
                            e.createElementVNode(
                              "span",
                              {
                                class: "mm-av",
                                style: e.normalizeStyle({ background: e.unref(ge)(x.name).color })
                              },
                              e.toDisplayString(e.unref(ge)(x.name).text),
                              5
                              /* TEXT, STYLE */
                            ),
                            e.createElementVNode(
                              "span",
                              Mh,
                              e.toDisplayString(x.name),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(x.title || ""),
                              1
                              /* TEXT */
                            ),
                            w(x.id) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              Ah,
                              e.toDisplayString(te.$t("管理员")),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0)
                          ], 10, Ih))),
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
                    zh,
                    e.toDisplayString(te.$t("找不到人员请联系管理员同步通讯录")),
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
        e.createElementVNode("nav", jh, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(_.value, (U) => (e.openBlock(), e.createElementBlock("button", {
              key: U.key,
              type: "button",
              role: "tab",
              class: e.normalizeClass(["mm-tab", { active: s.value === U.key }]),
              "aria-selected": s.value === U.key,
              "data-test": `mm-tab-${U.key}`,
              onClick: (x) => e.unref(Ce)(U.key)
            }, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(U.title),
                1
                /* TEXT */
              ),
              r(U.key) ? (e.openBlock(), e.createElementBlock(
                "em",
                Fh,
                e.toDisplayString(r(U.key)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ], 10, Lh))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      a.value && !e.unref(m) ? (e.openBlock(), e.createElementBlock("p", Ph, [
        oe[13] || (oe[13] = e.createElementVNode(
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
            onClick: p
          },
          e.toDisplayString(te.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.unref(m) ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.unref(m).org.peopleCount === 0 ? (e.openBlock(), e.createElementBlock("p", Oh, [
            oe[15] || (oe[15] = e.createElementVNode(
              "i",
              { class: "ri-team-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(i.value ? te.$t("还没有组织人员：可在「系统设置 → 通讯录同步」同步企业微信通讯录，也可以先载入演示数据走一遍全流程。") : te.$t("还没有组织人员，请联系管理员同步通讯录。")),
              1
              /* TEXT */
            ),
            i.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn sm primary",
              disabled: o.value,
              "data-test": "mm-demo-load",
              onClick: b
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
                e.toDisplayString(te.$t("载入演示数据")),
                1
                /* TEXT */
              )
            ], 8, Rh)) : e.createCommentVNode("v-if", !0)
          ])) : N.value?.person ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", qh, [
            oe[16] || (oe[16] = e.createElementVNode(
              "i",
              { class: "ri-user-search-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(te.$t("还没有选择当前身份：点右上角选择你是谁，按钮按你的角色显示。")),
              1
              /* TEXT */
            ),
            E.value ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                onClick: Z
              },
              e.toDisplayString(te.$t("选择身份")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])),
          (e.openBlock(), e.createElementBlock("div", {
            key: k.value,
            class: "mm-body"
          }, [
            N.value?.person ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                s.value === "home" ? (e.openBlock(), e.createBlock(
                  Qa,
                  {
                    key: 0,
                    ref_key: "tabRef",
                    ref: f,
                    onRole: oe[3] || (oe[3] = (U) => $("home", U))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : s.value === "meetings" ? (e.openBlock(), e.createBlock(
                  uu,
                  {
                    key: 1,
                    ref_key: "tabRef",
                    ref: f,
                    onRole: oe[4] || (oe[4] = (U) => $("meetings", U))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : s.value === "tasks" ? (e.openBlock(), e.createBlock(
                  Fv,
                  {
                    key: 2,
                    ref_key: "tabRef",
                    ref: f,
                    onRole: oe[5] || (oe[5] = (U) => $("tasks", U))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : s.value === "projects" ? (e.openBlock(), e.createBlock(
                  Cy,
                  {
                    key: 3,
                    ref_key: "tabRef",
                    ref: f,
                    onRole: oe[6] || (oe[6] = (U) => $("projects", U))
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
              L$,
              {
                key: 1,
                ref_key: "tabRef",
                ref: f
              },
              null,
              512
              /* NEED_PATCH */
            )) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock("p", Uh, [
        oe[14] || (oe[14] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(te.$t("正在加载工作台…")),
          1
          /* TEXT */
        )
      ])),
      v.value ? (e.openBlock(), e.createBlock(fh, {
        key: 3,
        onClose: oe[7] || (oe[7] = (U) => v.value = !1),
        onDone: ne
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Wh = /* @__PURE__ */ me(Kh, [["__scopeId", "data-v-e8a1687f"]]), Ct = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:pinyin-pro"];
if (!Ct) throw new Error("宿主模块未就绪：npm:pinyin-pro");
Ct.default;
const Hh = /* @__PURE__ */ rl({
  __proto__: null
}, [Ct]);
export {
  Wh as default
};
