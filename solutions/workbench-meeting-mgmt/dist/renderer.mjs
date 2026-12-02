function rl(n, u) {
  for (var l = 0; l < u.length; l++) {
    const d = u[l];
    if (typeof d != "string" && !Array.isArray(d)) {
      for (const N in d)
        if (N !== "default" && !(N in n)) {
          const s = Object.getOwnPropertyDescriptor(d, N);
          s && Object.defineProperty(n, N, s.get ? s : {
            enumerable: !0,
            get: () => d[N]
          });
        }
    }
  }
  return Object.freeze(Object.defineProperty(n, Symbol.toStringTag, { value: "Module" }));
}
const e = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue"];
if (!e) throw new Error("宿主模块未就绪：npm:vue");
e.default;
const ot = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue-router"];
if (!ot) throw new Error("宿主模块未就绪：npm:vue-router");
ot.default;
const t = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/i18n.ts"];
if (!t) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/i18n.ts");
t.default;
const Ee = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/stores/notification.ts"];
if (!Ee) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/stores/notification.ts");
Ee.default;
const qt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/PageBackButton.vue"];
if (!qt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/PageBackButton.vue");
const il = qt.default, ht = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/ipcPlain.ts"];
if (!ht) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/ipcPlain.ts");
ht.default;
const ne = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts"];
if (!ne) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts");
ne.default;
async function ee(n, u) {
  const l = window.electronAPI?.workbenches?.meetingMgmt;
  if (!l?.invoke) throw new Error(t.t("泰途会议智能管理接口不可用，请重启应用"));
  return l.invoke(n, ht.toPlain(u ?? {}));
}
function Ue(n) {
  const u = window.electronAPI?.workbenches?.meetingMgmt;
  return u?.onEvent ? u.onEvent(n) : () => {
  };
}
const ze = {
  contacts: "https://work.weixin.qq.com/wework_admin/frame#contacts",
  apps: "https://work.weixin.qq.com/wework_admin/frame#apps",
  profile: "https://work.weixin.qq.com/wework_admin/frame#profile",
  webhookDoc: "https://developer.work.weixin.qq.com/document/path/91770"
};
function De(n) {
  if (!n) return;
  const u = window.electronAPI;
  typeof u?.openExternal == "function" ? u.openExternal(n) : typeof u?.shell?.openExternal == "function" ? u.shell.openExternal(n) : window.open(n, "_blank", "noopener");
}
const me = e.ref(null), It = e.ref(!1);
async function _e() {
  const n = await ee("boot");
  return me.value = n, n;
}
const st = e.ref(""), Me = e.ref({ tab: "home", seq: 0 });
function Ce(n) {
  Me.value = { tab: n, seq: Me.value.seq + 1 };
}
const gt = e.ref("");
function cl(n) {
  gt.value = n, Ce("settings");
}
function Se(n) {
  const u = n.kind === "task" ? "tasks" : n.kind === "meeting" || n.kind === "meeting_plan" ? "meetings" : "projects";
  Me.value = { tab: u, link: n, seq: Me.value.seq + 1 };
}
function dl(n) {
  const u = Array.isArray(n) ? n[0] : n;
  if (typeof u != "string") return null;
  const l = /^(meeting|meeting_plan|task|project|project_summary|report):([A-Za-z0-9_-]{1,80})$/.exec(u.trim());
  return l ? { kind: l[1], id: l[2] } : null;
}
const ut = {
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
}, rt = {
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
  for (const d of u) l = l * 31 + d.charCodeAt(0) >>> 0;
  return { text: u.slice(0, 1), color: Mt[l % Mt.length] };
}
const Bt = (n) => n && /^\d{4}-\d{2}-\d{2}$/.test(n) ? n.slice(5) : n || "-";
function Et(n) {
  if (!n) return "-";
  const u = new Date(n), l = (d) => String(d).padStart(2, "0");
  return `${u.getFullYear()}-${l(u.getMonth() + 1)}-${l(u.getDate())}`;
}
function Pe(n) {
  const u = Math.max(0, Math.floor(n || 0)), l = Math.floor(u / 3600), d = Math.floor(u % 3600 / 60), N = u % 60, s = (a) => String(a).padStart(2, "0");
  return l ? `${l}:${s(d)}:${s(N)}` : `${s(d)}:${s(N)}`;
}
function kl(n, u = Date.now()) {
  if (!n) return "";
  const l = u - n;
  if (l < 6e4) return t.t("刚刚");
  if (l < 36e5) return t.t("{n} 分钟前", { n: Math.floor(l / 6e4) });
  const d = new Date(n), N = (i) => String(i).padStart(2, "0"), s = new Date(u), a = new Date(u - 864e5), o = `${N(d.getHours())}:${N(d.getMinutes())}`;
  return d.toDateString() === s.toDateString() ? t.t("今天 {t}", { t: o }) : d.toDateString() === a.toDateString() ? t.t("昨天 {t}", { t: o }) : `${N(d.getMonth() + 1)}-${N(d.getDate())} ${o}`;
}
const Vt = e.ref(!1), yt = e.ref(""), Ht = "totalclaw:meeting-mgmt-operator:v1";
function yl() {
  try {
    return localStorage.getItem(Ht) || "";
  } catch {
    return "";
  }
}
const Ge = e.ref(yl());
function gl(n) {
  Ge.value = n;
  try {
    localStorage.setItem(Ht, n);
  } catch {
  }
}
let Ye = null;
function qe(n = !1) {
  if (!n && Ye && Date.now() - Ye.at < 3e4) return Ye.data;
  const u = ee("people.list").then((l) => ({ depts: l?.depts ?? [], people: l?.people ?? [] }));
  return Ye = { at: Date.now(), data: u }, u.catch(() => {
    Ye = null;
  }), u;
}
function at() {
  Ye = null;
}
function Wt(n, u = "", l) {
  const d = u.trim().toLowerCase(), N = n.people.filter((i) => !i.left && !0 && (!d || i.name.toLowerCase().includes(d) || (i.title || "").toLowerCase().includes(d))), s = [], a = /* @__PURE__ */ new Set();
  for (const i of n.depts) {
    const g = N.filter((f) => f.deptId === i.id);
    a.add(i.id), g.length && s.push({ id: i.id, name: i.name, people: g });
  }
  const o = N.filter((i) => !a.has(i.deptId));
  return o.length && s.push({ id: "", name: t.t("其他"), people: o }), s;
}
const Ie = (n) => String(n).padStart(2, "0");
function je(n) {
  if (!n) return "-";
  const u = new Date(n);
  return `${u.getFullYear()}-${Ie(u.getMonth() + 1)}-${Ie(u.getDate())} ${Ie(u.getHours())}:${Ie(u.getMinutes())}`;
}
function Gt(n) {
  if (!n) return "-";
  const u = new Date(n);
  return `${Ie(u.getMonth() + 1)}-${Ie(u.getDate())}`;
}
function it(n) {
  const u = new Date(n);
  return `${u.getFullYear()}-${Ie(u.getMonth() + 1)}-${Ie(u.getDate())}`;
}
function fl(n) {
  const u = new Date(n);
  return `${it(n)}T${Ie(u.getHours())}:${Ie(u.getMinutes())}`;
}
function Nl(n) {
  const u = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(n || "");
  return u ? new Date(+u[1], +u[2] - 1, +u[3], +u[4], +u[5]).getTime() : NaN;
}
function El(n) {
  const u = Number(n) || 0;
  return u >= 1024 ** 3 ? `${(u / 1024 ** 3).toFixed(2)} GB` : u >= 1024 ** 2 ? `${(u / 1024 ** 2).toFixed(1)} MB` : u >= 1024 ? `${Math.round(u / 1024)} KB` : `${u} B`;
}
function Vl(n) {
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
  const d = `${l[2]}-${l[3]}`;
  if (n === it(u)) return { day: t.t("今天"), md: d };
  if (n === it(u + 864e5)) return { day: t.t("明天"), md: d };
  const N = new Date(+l[1], +l[2] - 1, +l[3]).getDay();
  return { day: hl()[N], md: d };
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
  const d = Xe[10];
  return u <= 10 ? Xe[u] : u < 20 ? d + Xe[u - 10] : u < 100 ? Xe[Math.floor(u / 10)] + d + (u % 10 ? Xe[u % 10] : "") : String(u);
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
}, jt = {
  audio: t.t("录音"),
  video: t.t("录屏"),
  transcript: t.t("文字记录")
};
function zt(n, u) {
  const l = Array.isArray(n) ? n : [], d = {
    all: l.length,
    meeting: l.filter((a) => a.group === "meeting").length,
    task: l.filter((a) => a.group === "task").length,
    project: l.filter((a) => a.group === "project").length
  }, N = u === "all" ? l : l.filter((a) => a.group === u), s = (a) => N.filter((o) => o.urgency === a).sort((o, i) => (o.at || 0) - (i.at || 0));
  return { counts: d, urgent: s("urgent"), today: s("today"), week: s("week") };
}
function Bl(n) {
  if (!n) return "";
  const u = n.me?.person?.name;
  if (u && (n.projects || []).some((d) => d.ownerName === u)) return t.t("项目负责人");
  const l = new Set((n.todos || []).map((d) => d.type));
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
function pt(n, u) {
  return n.speakers.find((l) => l.label === u);
}
function Dl(n, u) {
  return pt(n, u)?.kind === "ignored";
}
function vt(n, u) {
  const l = pt(n.meeting, u);
  if (l?.kind === "external") return l.externalName || u;
  if (l?.kind === "ignored") return t.t("无效 / 杂音");
  const d = l?.personId;
  return d && n.names[d] ? n.names[d].name : t.t("未识别 {label}", { label: u });
}
function wl(n, u) {
  const l = pt(n.meeting, u);
  return l?.kind === "external" ? t.t("外部") : l?.personId && n.names[l.personId]?.left ? t.t("已离职") : "";
}
function tt(n, u, l) {
  if (pt(n.meeting, u)?.kind) return !1;
  if (n.my.myLabels.includes(u)) return !0;
  const d = Qe(n.meeting, u);
  return !!l && d === l;
}
function Cl(n, u) {
  const l = n.meeting;
  return l.status !== "pending_confirm" || !l.segments.some((N) => tt(n, N.speakerLabel, u)) ? !1 : n.my.isHost ? (u ? l.confirmations.find((N) => N.personId === u) : void 0)?.status === "pending" : !0;
}
function Tl(n, u, l = 2) {
  const d = n.meeting.segments.map((s, a) => ({ s, idx: a })).sort((s, a) => s.s.start - a.s.start || s.idx - a.idx).map((s) => s.s), N = /* @__PURE__ */ new Map();
  for (let s = 0; s < d.length; s++) {
    const a = d[s];
    if (!tt(n, a.speakerLabel, u)) continue;
    const o = [];
    for (let i = s - 1; i >= 0 && o.length < l; i--) {
      const g = d[i];
      if (tt(n, g.speakerLabel, u)) break;
      o.unshift(g);
    }
    o.length && N.set(a.id, o);
  }
  return N;
}
function Il(n) {
  const u = n.meeting, l = new Map(u.segments.map((o) => [o.id, o])), d = /* @__PURE__ */ new Set(), N = [], s = (o) => {
    const i = [];
    for (const g of o) {
      const f = l.get(g);
      if (!f) continue;
      const k = vt(n, f.speakerLabel);
      i.includes(k) || i.push(k);
    }
    return i;
  };
  for (const o of u.topics || []) {
    const i = (o.segmentIds || []).filter((g) => l.has(g) && !d.has(g));
    i.forEach((g) => d.add(g)), N.push({ id: o.id, title: o.title, segmentIds: i, speakers: s(i) });
  }
  const a = u.segments.filter((o) => !d.has(o.id)).sort((o, i) => o.start - i.start).map((o) => o.id);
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
function jl(n) {
  if (He(n)) {
    const u = n.objection.stage;
    if (u === "review") return t.t("待复核");
    if (u === "dept_reply") return t.t("待部门回应");
    if (u === "arbitration") return t.t("待裁决");
  }
  return et[n.status] ?? n.status;
}
function zl(n) {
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
  return [...n].sort((l, d) => u(l) - u(d) || +!!d.overdue - +!!l.overdue || String(l.due || "9999").localeCompare(String(d.due || "9999")) || String(l.title).localeCompare(String(d.title)));
}
function Fl(n, u) {
  if (u === "status")
    return [
      { key: "action", title: t.t("需要处理") },
      { key: "doing", title: t.t("进行中") },
      { key: "done", title: t.t("已完成") }
    ].map((N) => ({ key: N.key, title: N.title, tasks: Lt(n.filter((s) => Ll(s) === N.key)), collapsedByDefault: N.key === "done" })).filter((N) => N.tasks.length > 0);
  const l = /* @__PURE__ */ new Map();
  for (const d of n) {
    const N = u === "project" ? d.projectId : d.deptId, s = (u === "project" ? d.projectName : d.deptName) || t.t("未分类"), a = l.get(N) ?? { title: s, tasks: [] };
    a.tasks.push(d), l.set(N, a);
  }
  return [...l.entries()].map(([d, N]) => ({ key: d, title: N.title, tasks: Lt(N.tasks), collapsedByDefault: !1 })).sort((d, N) => d.title.localeCompare(N.title, "zh-CN"));
}
function Pl(n, u) {
  const l = u.trim().toLowerCase();
  return l ? n.filter((d) => [d.title, d.meetingTitle, d.deptName, d.assigneeName, d.ownerName, d.projectName, d.standard].some((N) => String(N || "").toLowerCase().includes(l))) : n;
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
  const l = new Date(n), d = `${l.getFullYear()}-${Te(l.getMonth() + 1)}-${Te(l.getDate())} ${Te(l.getHours())}:${Te(l.getMinutes())}`;
  return u ? `${d}:${Te(l.getSeconds())}` : d;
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
  const d = n?.[u];
  return d ? typeof d == "string" ? d : d.name || l || u : l || u;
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
  const l = {}, d = n.title.trim(), N = n.standard.trim(), s = n.due.trim();
  return d && d !== u.title && (l.title = d), N && N !== u.standard && (l.standard = N), s && s !== u.due && (l.due = s), Object.keys(l).length ? l : void 0;
}
function Wl(n) {
  return { title: n.title, standard: n.standard, due: n.objection?.suggestedDue || n.due };
}
function Gl(n, u) {
  return u?.review || u?.reply || u?.escalate || u?.arbitrate || He(n) ? "objection" : "detail";
}
function Yl(n, u, l, d = {}) {
  return u ? d.arbitrate ? t.t("项目负责人") : d.review ? t.t("任务负责人") : d.accept || d.object || d.progress || d.complete || d.change || d.reply || d.escalate || n.assigneeId === u ? t.t("部门负责人") : (n.ownerIds?.length ? n.ownerIds : [n.ownerId]).includes(u) ? t.t("任务负责人") : l && l === u ? t.t("项目负责人") : t.t("项目成员") : "";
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
  const d = u.find((N) => N.id === n.id)?.overdue;
  return { chip: d ? t.t("逾期") : t.t("未完成"), tone: d ? "bad" : "", action: t.t("查看"), link: { kind: "task", id: n.id } };
}
function Ft(n) {
  const u = n ?? [], l = new Set(u.filter((d) => d.kind === "objection").map((d) => d.id));
  return u.filter((d) => !(d.kind === "task" && l.has(d.id)));
}
function Xl(n) {
  return n ? n.kind === "project" ? { projectId: n.id, tab: "overview" } : n.kind === "project_summary" ? { projectId: n.id, tab: "summary" } : n.kind === "report" ? n.anchor ? { projectId: n.id, reportId: n.anchor, tab: "reports" } : { projectId: n.id, reportId: n.id, tab: "reports" } : null : null;
}
function Xt(n, u, l) {
  const d = Math.max(1, Math.ceil(n.length / l)), N = Math.min(Math.max(1, u), d);
  return { rows: n.slice((N - 1) * l, N * l), page: N, pages: d };
}
function ct(n) {
  if (typeof n == "string") return n;
  if (n && typeof n == "object") {
    const u = n;
    for (const l of ["url", "link", "href"]) if (typeof u[l] == "string") return u[l];
  }
  return "";
}
function wt(n, u, l) {
  const d = l.trim().toLowerCase();
  return d ? [n.name, n.title, u].some((N) => String(N || "").toLowerCase().includes(d)) : !0;
}
function xt(n, u) {
  if (!u.length) return "none";
  const l = u.filter((d) => n.has(d)).length;
  return l === 0 ? "none" : l === u.length ? "all" : "some";
}
function xl(n, u) {
  const l = new Set(n);
  if (xt(n, u) === "all") for (const d of u) l.delete(d);
  else for (const d of u) l.add(d);
  return l;
}
function Pt(n, u, l = {}) {
  const d = n.filter((s) => !s.left);
  if (u.size) {
    const s = d.filter((a) => u.has(a.person.id));
    return { mode: "picked", rows: s, collected: s.filter((a) => a.status === "collected").length };
  }
  const N = d.filter((s) => s.status === "missing");
  return !N.length && l.fallbackAll ? { mode: "all", rows: d, collected: d.length } : { mode: "missing", rows: N, collected: 0 };
}
async function dt(n) {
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
function en(n) {
  if (!n) return "";
  const u = window.electronAPI?.getPathForFile;
  try {
    return (u ? u(n) : n.path) || "";
  } catch {
    return "";
  }
}
const tn = { class: "mm-mob__bar" }, ln = { class: "mm-mob__visual" }, nn = ["title"], an = ["src", "alt"], on = {
  key: 1,
  class: "mm-mob__qr-ph"
}, sn = {
  key: 1,
  class: "mm-mob__idle-ico",
  "aria-hidden": "true"
}, rn = { class: "mm-mob__info" }, cn = { class: "mm-mob__top" }, dn = { class: "mm-mob__title" }, mn = { class: "mm-mob__pill" }, un = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, pn = {
  key: 1,
  class: "muted"
}, vn = {
  key: 0,
  class: "mm-mob__pill info",
  "data-test": "mm-mobile-public"
}, kn = {
  key: 0,
  class: "mm-mob__desc"
}, yn = { class: "mm-mob__note" }, gn = { class: "mm-mob__ops" }, fn = ["disabled"], Nn = ["disabled"], En = {
  key: 0,
  class: "ss-note danger mm-mob__strip"
}, Vn = {
  key: 1,
  class: "ss-note warn mm-mob__lan mm-mob__strip",
  "data-test": "mm-mobile-lan"
}, $n = { class: "mm-card__head" }, bn = ["disabled"], hn = ["disabled"], _n = {
  key: 0,
  class: "ss-note danger"
}, Bn = { class: "mm-mob__addr" }, Sn = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, Dn = {
  key: 1,
  class: "muted"
}, wn = {
  key: 1,
  class: "mm-mob__qr"
}, Cn = ["src", "alt"], Tn = {
  key: 1,
  class: "mm-mob__qr-ph"
}, In = { class: "mm-mob__qr-text" }, Mn = { class: "mm-mob__qr-acts" }, An = {
  key: 2,
  class: "ss-note warn mm-mob__lan",
  "data-test": "mm-mobile-lan"
}, jn = {
  key: 3,
  class: "ss-note info",
  "data-test": "mm-mobile-public"
}, zn = { class: "mm-mob__note" }, Ln = { class: "mm-mob-modal__box" }, Fn = { class: "mm-mob-modal__head" }, Pn = ["src", "alt"], Un = {
  key: 0,
  class: "mono"
}, On = /* @__PURE__ */ e.defineComponent({
  __name: "MobileAccessCard",
  props: {
    compact: { type: Boolean }
  },
  setup(n) {
    const u = Ee.useNotificationStore(), l = e.ref({ ...me.value?.mobile ?? {}, running: !!me.value?.mobile.running }), d = e.ref(!1), N = e.ref(""), s = e.ref(""), a = e.ref(""), o = e.ref(!1), i = e.computed(() => me.value?.me?.person ?? null), g = e.computed(() => !!me.value?.me?.isAdmin);
    async function f() {
      if (s.value = "", a.value = "", o.value = !1, !(!l.value.running || !i.value))
        try {
          const r = ct(await ee("mobile.link", {}));
          if (!r) return;
          s.value = r, a.value = await Jt.toDataURL(r, { margin: 1, width: 264 }).catch(() => "");
        } catch (r) {
          N.value = ne.errorMessage(r);
        }
    }
    async function k() {
      try {
        const r = await ee("mobile.status");
        r && (l.value = { ...r, running: !!r.running });
      } catch (r) {
        N.value = ne.errorMessage(r);
      }
    }
    async function c(r) {
      d.value = !0, N.value = "";
      try {
        const V = await ee(r ? "mobile.start" : "mobile.stop");
        V && typeof V == "object" && "running" in V ? l.value = { ...V, running: !!V.running } : await k(), u.success(r ? t.t("手机页服务已开启") : t.t("手机页服务已停止"));
      } catch (V) {
        N.value = ne.errorMessage(V);
      } finally {
        d.value = !1;
      }
    }
    async function E() {
      s.value && await dt(s.value) && u.success(t.t("已复制专属链接"));
    }
    function b(r) {
      r.key === "Escape" && o.value && (o.value = !1);
    }
    e.watch(() => [l.value.running, l.value.url, i.value?.id], () => {
      f();
    });
    let p = null;
    return e.onMounted(() => {
      k().then(f), p = Ue((r) => {
        r.type === "mobile" && (l.value = { ...l.value, running: r.running, url: r.url }, me.value && (me.value.mobile = { ...me.value.mobile, running: r.running, url: r.url }), k());
      }), document.addEventListener("keydown", b);
    }), e.onBeforeUnmount(() => {
      p?.(), document.removeEventListener("keydown", b);
    }), (r, V) => (e.openBlock(), e.createElementBlock(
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
            e.createElementVNode("div", tn, [
              e.createElementVNode("div", ln, [
                l.value.running ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    a.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-mob__qr-btn",
                      title: r.$t("用手机扫码打开"),
                      onClick: V[0] || (V[0] = (w) => o.value = !0)
                    }, [
                      e.createElementVNode("img", {
                        src: a.value,
                        alt: r.$t("我的手机端专属链接二维码"),
                        width: "84",
                        height: "84",
                        "data-test": "mm-mobile-qr"
                      }, null, 8, an),
                      V[9] || (V[9] = e.createElementVNode(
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
                    ], 8, nn)) : (e.openBlock(), e.createElementBlock("span", on, [...V[10] || (V[10] = [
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
                )) : (e.openBlock(), e.createElementBlock("span", sn, [...V[11] || (V[11] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-smartphone-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])]))
              ]),
              e.createElementVNode("div", rn, [
                e.createElementVNode("div", cn, [
                  e.createElementVNode("span", dn, [
                    V[12] || (V[12] = e.createElementVNode(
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
                  e.createElementVNode("span", mn, [
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(r.$t("局域网地址")),
                      1
                      /* TEXT */
                    ),
                    l.value.running && l.value.url ? (e.openBlock(), e.createElementBlock(
                      "b",
                      un,
                      e.toDisplayString(l.value.url),
                      1
                      /* TEXT */
                    )) : (e.openBlock(), e.createElementBlock(
                      "b",
                      pn,
                      e.toDisplayString(g.value ? r.$t("服务未开启") : r.$t("服务未开启，请管理员在首页开启")),
                      1
                      /* TEXT */
                    ))
                  ]),
                  l.value.publicBase && !(l.value.running && l.value.lanOnly) ? (e.openBlock(), e.createElementBlock("span", vn, [
                    V[13] || (V[13] = e.createElementVNode(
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
                l.value.running ? (e.openBlock(), e.createElementBlock("p", kn, [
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
                    e.toDisplayString(i.value ? r.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: i.value.name }) : r.$t("当前身份无效，无法生成专属链接")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode(
                  "p",
                  yn,
                  e.toDisplayString(r.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("div", gn, [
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
                      V[14] || (V[14] = e.createElementVNode(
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
                      onClick: V[1] || (V[1] = (w) => e.unref(De)(s.value))
                    }, [
                      V[15] || (V[15] = e.createElementVNode(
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
                g.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 1 },
                  [
                    l.value.running ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: d.value,
                      "data-test": "mm-mobile-stop",
                      onClick: V[3] || (V[3] = (w) => c(!1))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(d.value ? "ri-loader-4-line spin" : "ri-stop-circle-line")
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
                    ], 8, Nn)) : (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn primary sm",
                      disabled: d.value,
                      "data-test": "mm-mobile-start",
                      onClick: V[2] || (V[2] = (w) => c(!0))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(d.value ? "ri-loader-4-line spin" : "ri-play-circle-line")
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
                    ], 8, fn))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ]),
            N.value ? (e.openBlock(), e.createElementBlock("p", En, [
              V[16] || (V[16] = e.createElementVNode(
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
            l.value.running && l.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", Vn, [
              V[17] || (V[17] = e.createElementVNode(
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
                g.value ? (e.openBlock(), e.createElementBlock(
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
            e.createElementVNode("header", $n, [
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
              V[18] || (V[18] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              g.value ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  l.value.running ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-btn sm",
                    disabled: d.value,
                    "data-test": "mm-mobile-stop",
                    onClick: V[5] || (V[5] = (w) => c(!1))
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(d.value ? "ri-loader-4-line spin" : "ri-stop-circle-line")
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
                  ], 8, hn)) : (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn primary sm",
                    disabled: d.value,
                    "data-test": "mm-mobile-start",
                    onClick: V[4] || (V[4] = (w) => c(!0))
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(d.value ? "ri-loader-4-line spin" : "ri-play-circle-line")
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
                  ], 8, bn))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            N.value ? (e.openBlock(), e.createElementBlock("p", _n, [
              V[19] || (V[19] = e.createElementVNode(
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
            e.createElementVNode("div", Bn, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(r.$t("局域网地址")),
                1
                /* TEXT */
              ),
              l.value.running && l.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                Sn,
                e.toDisplayString(l.value.url),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "b",
                Dn,
                e.toDisplayString(g.value ? r.$t("服务未开启") : r.$t("服务未开启，请管理员在首页开启")),
                1
                /* TEXT */
              ))
            ]),
            l.value.running ? (e.openBlock(), e.createElementBlock("div", wn, [
              a.value ? (e.openBlock(), e.createElementBlock("img", {
                key: 0,
                src: a.value,
                alt: r.$t("我的手机端专属链接二维码"),
                width: "132",
                height: "132",
                "data-test": "mm-mobile-qr"
              }, null, 8, Cn)) : (e.openBlock(), e.createElementBlock("span", Tn, [...V[20] || (V[20] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-loader-4-line spin" },
                  null,
                  -1
                  /* CACHED */
                )
              ])])),
              e.createElementVNode("div", In, [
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
                  e.toDisplayString(i.value ? r.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: i.value.name }) : r.$t("当前身份无效，无法生成专属链接")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", Mn, [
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
                    onClick: V[6] || (V[6] = (w) => e.unref(De)(s.value))
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(r.$t("在浏览器打开")) + " ",
                      1
                      /* TEXT */
                    ),
                    V[21] || (V[21] = e.createElementVNode(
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
            l.value.running && l.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", An, [
              V[22] || (V[22] = e.createElementVNode(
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
                g.value ? (e.openBlock(), e.createElementBlock(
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
            ])) : l.value.publicBase ? (e.openBlock(), e.createElementBlock("p", jn, [
              V[23] || (V[23] = e.createElementVNode(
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
              zn,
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
            onClick: V[8] || (V[8] = e.withModifiers((w) => o.value = !1, ["self"]))
          }, [
            e.createElementVNode("div", Ln, [
              e.createElementVNode("div", Fn, [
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
                  onClick: V[7] || (V[7] = (w) => o.value = !1)
                }, [...V[24] || (V[24] = [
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
              }, null, 8, Pn),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(i.value ? r.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: i.value.name }) : ""),
                1
                /* TEXT */
              ),
              l.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                Un,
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
}), ue = (n, u) => {
  const l = n.__vccOpts || n;
  for (const [d, N] of u)
    l[d] = N;
  return l;
}, el = /* @__PURE__ */ ue(On, [["__scopeId", "data-v-7e7127bb"]]), Rn = {
  class: "mm-home",
  "data-test": "mm-home"
}, qn = {
  key: 0,
  class: "ss-note danger"
}, Kn = {
  key: 1,
  class: "ss-note"
}, Hn = {
  key: 0,
  class: "ss-note danger mm-home__push",
  "data-test": "mm-home-push-failed"
}, Wn = { class: "mm-card mm-hello" }, Gn = { class: "mm-hello__text" }, Yn = { "data-test": "mm-home-brief" }, Jn = {
  key: 0,
  class: "bad"
}, Qn = { class: "mm-hello__counts" }, Zn = { class: "mm-home__primary" }, Xn = {
  class: "mm-card mm-todos",
  "data-test": "mm-home-todos"
}, xn = { class: "mm-card__head" }, ea = { class: "mm-chips" }, ta = ["data-test", "onClick"], la = {
  key: 0,
  class: "mm-empty"
}, na = {
  key: 1,
  class: "mm-todos__list"
}, aa = { class: "mm-group__lbl" }, oa = { class: "mm-group__n" }, sa = ["data-test", "onClick"], ra = { class: "mm-todo__tag" }, ia = { class: "mm-todo__main" }, ca = { key: 0 }, da = ["onClick"], ma = {
  class: "mm-card mm-card--notices",
  "data-test": "mm-home-notices"
}, ua = { class: "mm-card__head" }, pa = {
  key: 0,
  class: "mm-tag bad"
}, va = ["disabled"], ka = {
  key: 0,
  class: "mm-empty"
}, ya = ["data-test", "onClick"], ga = { class: "mm-notices__body" }, fa = { class: "mm-notices__top" }, Na = { key: 0 }, Ea = { class: "mm-home__bento" }, Va = {
  class: "mm-card",
  "data-test": "mm-home-mytasks"
}, $a = { class: "mm-card__head" }, ba = {
  key: 0,
  class: "mm-empty"
}, ha = {
  key: 1,
  class: "mm-mytasks"
}, _a = ["data-test", "onClick"], Ba = { class: "mm-mytasks__day" }, Sa = { class: "mm-mytasks__body" }, Da = { class: "mm-mytasks__bar" }, wa = { class: "mm-bar" }, Ca = { class: "mm-mytasks__pct" }, Ta = {
  key: 0,
  class: "mm-tag bad"
}, Ia = {
  key: 1,
  class: "mm-tag warn"
}, Ma = {
  class: "mm-card",
  "data-test": "mm-home-projects"
}, Aa = { class: "mm-card__head" }, ja = {
  key: 0,
  class: "mm-empty"
}, za = {
  key: 1,
  class: "mm-rows"
}, La = ["onClick"], Fa = {
  key: 0,
  class: "bad"
}, Pa = {
  class: "mm-card",
  "data-test": "mm-home-meetings"
}, Ua = { class: "mm-card__head" }, Oa = {
  key: 0,
  class: "mm-empty mm-empty--row"
}, Ra = { class: "mm-empty__msg" }, qa = {
  key: 1,
  class: "mm-rows"
}, Ka = ["onClick"], Ha = { class: "mm-row__main" }, nt = "", Wa = /* @__PURE__ */ e.defineComponent({
  __name: "HomeTab",
  emits: ["role"],
  setup(n, { expose: u, emit: l }) {
    const d = l, N = [
      { key: "all", title: t.t("全部") },
      { key: "meeting", title: t.t("会议") },
      { key: "task", title: t.t("任务") },
      { key: "project", title: t.t("项目") }
    ], s = [
      { key: "urgent", title: t.t("紧急") },
      { key: "today", title: t.t("今天") },
      { key: "week", title: t.t("本周") }
    ], a = e.ref(null), o = e.ref(""), i = e.ref(!1), g = e.ref("all"), f = e.ref(!1), k = e.ref(!1), c = e.ref([]), E = e.computed(() => me.value?.me ?? a.value?.me ?? null), b = e.computed(() => me.value?.me?.isAdmin && me.value?.pushFailed || 0), p = e.computed(() => bl((/* @__PURE__ */ new Date()).getHours())), r = e.computed(() => zt(a.value?.todos ?? [], "all")), V = e.computed(() => zt(a.value?.todos ?? [], g.value)), w = e.computed(() => r.value.today.length), R = e.computed(() => {
      const H = r.value.urgent.length, _ = w.value;
      let v;
      H && _ ? v = t.t("今天有 {urgent}、{n} 件需在今天完成的事项", { urgent: nt, n: _ }) : H ? v = t.t("今天有 {urgent}的事项", { urgent: nt }) : _ ? v = t.t("今天有 {n} 件需在今天完成的事项", { n: _ }) : v = t.t("今天没有紧急或需要今天完成的事项");
      const m = v.indexOf(nt);
      return m < 0 ? { before: v, red: "", after: "" } : { before: v.slice(0, m), red: t.t("{n} 件紧急", { n: H }), after: v.slice(m + nt.length) };
    }), D = e.computed(() => V.value.urgent.length + V.value.today.length + V.value.week.length), z = e.computed(() => k.value ? c.value : (a.value?.notices ?? []).slice(0, 5)), C = e.computed(() => (a.value?.projects ?? []).some((H) => H.status === "active"));
    function J(H) {
      return H.type === "update_progress" && H.urgency === "urgent" ? t.t("任务逾期") : ul[H.type] || H.type;
    }
    const S = (H) => Math.max(0, Math.min(100, Math.round(Number(H) || 0)));
    async function L() {
      try {
        a.value = await ee("home.get"), o.value = "", k.value && (c.value = await ee("notice.list", {}));
      } catch (H) {
        o.value = ne.errorMessage(H);
      }
    }
    async function h() {
      if (k.value) {
        k.value = !1;
        return;
      }
      try {
        c.value = await ee("notice.list", {}), k.value = !0;
      } catch (H) {
        o.value = ne.errorMessage(H);
      }
    }
    async function A() {
      i.value = !0;
      try {
        await ee("notice.read", { all: !0 }), await L();
      } catch (H) {
        o.value = ne.errorMessage(H);
      } finally {
        i.value = !1;
      }
    }
    async function j(H) {
      if (!H.read)
        try {
          await ee("notice.read", { ids: [H.id] });
        } catch {
        }
      Se(H.link);
    }
    function x() {
      Vt.value = !0, Ce("meetings");
    }
    return e.watch(() => Bl(a.value), (H) => {
      H && d("role", H);
    }, { immediate: !0 }), e.onMounted(() => {
      L();
    }), u({ refresh: L }), (H, _) => (e.openBlock(), e.createElementBlock("div", Rn, [
      o.value ? (e.openBlock(), e.createElementBlock("p", qn, [
        _[9] || (_[9] = e.createElementVNode(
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
            onClick: L
          },
          e.toDisplayString(H.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      !a.value && !o.value ? (e.openBlock(), e.createElementBlock("p", Kn, [
        _[10] || (_[10] = e.createElementVNode(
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
      a.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          b.value ? (e.openBlock(), e.createElementBlock("p", Hn, [
            _[11] || (_[11] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(H.$t("有 {n} 条企微通知没发出去，相关的人可能没收到卡片（系统内消息照常有）", { n: b.value })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "button",
              {
                type: "button",
                class: "ss-link",
                onClick: _[0] || (_[0] = (v) => e.unref(cl)("wecom"))
              },
              e.toDisplayString(H.$t("查看并重发")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 问候与核心指标 "),
          e.createElementVNode("section", Wn, [
            e.createElementVNode("div", Gn, [
              e.createElementVNode(
                "h2",
                null,
                e.toDisplayString(H.$t("{greet}，{name}", { greet: p.value, name: a.value.greetingName || E.value?.person?.name || "" })),
                1
                /* TEXT */
              ),
              e.createElementVNode("p", Yn, [
                e.createTextVNode(
                  e.toDisplayString(R.value.before),
                  1
                  /* TEXT */
                ),
                R.value.red ? (e.openBlock(), e.createElementBlock(
                  "b",
                  Jn,
                  e.toDisplayString(R.value.red),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                e.createTextVNode(
                  e.toDisplayString(R.value.after),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode("div", Qn, [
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
                    e.toDisplayString(H.$t("待处理")),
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
                  onClick: _[1] || (_[1] = (v) => e.unref(Ce)("tasks")),
                  onKeydown: _[2] || (_[2] = e.withKeys((v) => e.unref(Ce)("tasks"), ["enter"]))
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
                    e.toDisplayString(H.$t("今日到期")),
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
                  onClick: _[3] || (_[3] = (v) => e.unref(Ce)("tasks")),
                  onKeydown: _[4] || (_[4] = e.withKeys((v) => e.unref(Ce)("tasks"), ["enter"]))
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
                    e.toDisplayString(H.$t("逾期")),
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
                    e.toDisplayString(H.$t("未读通知")),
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
          e.createElementVNode("div", Zn, [
            e.createCommentVNode(" 待我处理 "),
            e.createElementVNode("section", Xn, [
              e.createElementVNode("header", xn, [
                _[12] || (_[12] = e.createElementVNode(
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
                  e.toDisplayString(H.$t("待我处理")),
                  1
                  /* TEXT */
                ),
                _[13] || (_[13] = e.createElementVNode(
                  "span",
                  { class: "mm-grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode("div", ea, [
                  (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(N, (v) => e.createElementVNode("button", {
                      key: v.key,
                      type: "button",
                      class: e.normalizeClass(["mm-chip", { on: g.value === v.key }]),
                      "data-test": `mm-todo-filter-${v.key}`,
                      onClick: (m) => g.value = v.key
                    }, [
                      e.createTextVNode(
                        e.toDisplayString(v.title) + " ",
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(V.value.counts[v.key]),
                        1
                        /* TEXT */
                      )
                    ], 10, ta)),
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ]),
              D.value ? (e.openBlock(), e.createElementBlock("div", na, [
                (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(s, (v) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    {
                      key: v.key
                    },
                    [
                      V.value[v.key].length ? (e.openBlock(), e.createElementBlock(
                        "div",
                        {
                          key: 0,
                          class: e.normalizeClass(["mm-group", v.key])
                        },
                        [
                          e.createElementVNode(
                            "span",
                            aa,
                            e.toDisplayString(v.title),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "span",
                            oa,
                            e.toDisplayString(V.value[v.key].length),
                            1
                            /* TEXT */
                          ),
                          _[15] || (_[15] = e.createElementVNode(
                            "i",
                            { class: "mm-group__line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          v.key === "week" ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: "ss-link",
                            "data-test": "mm-week-toggle",
                            onClick: _[5] || (_[5] = (m) => f.value = !f.value)
                          }, [
                            e.createTextVNode(
                              e.toDisplayString(f.value ? H.$t("收起") : H.$t("展开")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(f.value ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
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
                      v.key !== "week" || f.value ? (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        e.renderList(V.value[v.key], (m) => (e.openBlock(), e.createElementBlock("article", {
                          key: m.id,
                          class: e.normalizeClass(["mm-todo", { urgent: m.urgency === "urgent" }]),
                          "data-test": `mm-todo-${m.id}`,
                          onClick: ($) => e.unref(Se)(m.link)
                        }, [
                          e.createElementVNode(
                            "span",
                            ra,
                            e.toDisplayString(J(m)),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("div", ia, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(m.title),
                              1
                              /* TEXT */
                            ),
                            m.subtitle ? (e.openBlock(), e.createElementBlock(
                              "small",
                              ca,
                              e.toDisplayString(m.subtitle),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0)
                          ]),
                          m.hint ? (e.openBlock(), e.createElementBlock(
                            "span",
                            {
                              key: 0,
                              class: e.normalizeClass(["mm-todo__hint", m.urgency])
                            },
                            e.toDisplayString(m.hint),
                            3
                            /* TEXT, CLASS */
                          )) : e.createCommentVNode("v-if", !0),
                          e.createElementVNode("button", {
                            type: "button",
                            class: e.normalizeClass(["mm-btn", m.urgency === "urgent" ? "primary" : "soft"]),
                            onClick: e.withModifiers(($) => e.unref(Se)(m.link), ["stop"])
                          }, e.toDisplayString(e.unref(pl)[m.type]), 11, da)
                        ], 10, sa))),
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
              ])) : (e.openBlock(), e.createElementBlock("p", la, [
                _[14] || (_[14] = e.createElementVNode(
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
                  e.toDisplayString(H.$t("暂无待办")),
                  1
                  /* TEXT */
                )
              ]))
            ]),
            e.createCommentVNode(" 通知 "),
            e.createElementVNode("section", ma, [
              e.createElementVNode("header", ua, [
                _[16] || (_[16] = e.createElementVNode(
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
                  e.toDisplayString(H.$t("通知")),
                  1
                  /* TEXT */
                ),
                a.value.counts.unread ? (e.openBlock(), e.createElementBlock(
                  "span",
                  pa,
                  e.toDisplayString(H.$t("{n} 未读", { n: a.value.counts.unread })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                _[17] || (_[17] = e.createElementVNode(
                  "span",
                  { class: "mm-grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                k.value && a.value.counts.unread ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "ss-link",
                  disabled: i.value,
                  "data-test": "mm-notice-readall",
                  onClick: A
                }, e.toDisplayString(H.$t("全部标为已读")), 9, va)) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-link",
                  "data-test": "mm-notice-all",
                  onClick: h
                }, [
                  e.createTextVNode(
                    e.toDisplayString(k.value ? H.$t("收起") : H.$t("全部")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(k.value ? "ri-arrow-up-s-line" : "ri-arrow-right-s-line")
                    },
                    null,
                    2
                    /* CLASS */
                  )
                ])
              ]),
              z.value.length ? (e.openBlock(), e.createElementBlock(
                "ul",
                {
                  key: 1,
                  class: e.normalizeClass(["mm-notices", { all: k.value }])
                },
                [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(z.value, (v) => (e.openBlock(), e.createElementBlock("li", {
                      key: v.id,
                      class: e.normalizeClass({ unread: !v.read }),
                      "data-test": `mm-notice-${v.id}`,
                      onClick: (m) => j(v)
                    }, [
                      _[19] || (_[19] = e.createElementVNode(
                        "i",
                        {
                          class: "mm-dot",
                          "aria-hidden": "true"
                        },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createElementVNode("div", ga, [
                        e.createElementVNode("div", fa, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(v.title || e.unref(vl)[v.type]),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "time",
                            null,
                            e.toDisplayString(e.unref(kl)(v.at)),
                            1
                            /* TEXT */
                          )
                        ]),
                        v.summary ? (e.openBlock(), e.createElementBlock(
                          "small",
                          Na,
                          e.toDisplayString(v.summary),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])
                    ], 10, ya))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ],
                2
                /* CLASS */
              )) : (e.openBlock(), e.createElementBlock("p", ka, [
                _[18] || (_[18] = e.createElementVNode(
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
                  e.toDisplayString(H.$t("暂无通知")),
                  1
                  /* TEXT */
                )
              ]))
            ])
          ]),
          e.createCommentVNode(" 第二工作区：三栏平铺（我的任务 / 我参与的项目 / 最近会议），拒绝向下堆叠 "),
          e.createElementVNode("div", Ea, [
            e.createCommentVNode(" 我的任务 · 本周截止 "),
            e.createElementVNode("section", Va, [
              e.createElementVNode("header", $a, [
                _[21] || (_[21] = e.createElementVNode(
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
                  e.toDisplayString(H.$t("我的任务 · 本周截止")),
                  1
                  /* TEXT */
                ),
                _[22] || (_[22] = e.createElementVNode(
                  "span",
                  { class: "mm-grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-link",
                  onClick: _[6] || (_[6] = (v) => e.unref(Ce)("tasks"))
                }, [
                  e.createTextVNode(
                    e.toDisplayString(H.$t("全部任务")),
                    1
                    /* TEXT */
                  ),
                  _[20] || (_[20] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-right-s-line" },
                    null,
                    -1
                    /* CACHED */
                  ))
                ])
              ]),
              a.value.myTasksThisWeek.length ? (e.openBlock(), e.createElementBlock("ul", ha, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(a.value.myTasksThisWeek, (v) => (e.openBlock(), e.createElementBlock("li", {
                    key: v.id,
                    "data-test": `mm-mytask-${v.id}`,
                    onClick: (m) => e.unref(Se)({ kind: "task", id: v.id })
                  }, [
                    e.createElementVNode("div", Ba, [
                      e.createElementVNode(
                        "small",
                        null,
                        e.toDisplayString(e.unref(At)(v.due).day),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "b",
                        null,
                        e.toDisplayString(e.unref(At)(v.due).md),
                        1
                        /* TEXT */
                      )
                    ]),
                    e.createElementVNode("div", Sa, [
                      e.createElementVNode(
                        "strong",
                        null,
                        e.toDisplayString(v.title),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("div", Da, [
                        e.createElementVNode("span", wa, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass({ bad: v.overdue }),
                              style: e.normalizeStyle({ width: `${S(v.percent)}%` })
                            },
                            null,
                            6
                            /* CLASS, STYLE */
                          )
                        ]),
                        e.createElementVNode(
                          "span",
                          Ca,
                          e.toDisplayString(S(v.percent)) + "%",
                          1
                          /* TEXT */
                        ),
                        v.overdue ? (e.openBlock(), e.createElementBlock(
                          "span",
                          Ta,
                          e.toDisplayString(H.$t("逾期 {n} 天", { n: v.overdueDays })),
                          1
                          /* TEXT */
                        )) : v.objection ? (e.openBlock(), e.createElementBlock(
                          "span",
                          Ia,
                          e.toDisplayString(e.unref(_t)(v.objection)),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])
                    ])
                  ], 8, _a))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : (e.openBlock(), e.createElementBlock("p", ba, [
                _[23] || (_[23] = e.createElementVNode(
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
                  e.toDisplayString(H.$t("没有即将到期或逾期的任务")),
                  1
                  /* TEXT */
                )
              ]))
            ]),
            e.createCommentVNode(" 我参与的项目 "),
            e.createElementVNode("section", Ma, [
              e.createElementVNode("header", Aa, [
                _[25] || (_[25] = e.createElementVNode(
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
                  e.toDisplayString(H.$t("我参与的项目")),
                  1
                  /* TEXT */
                ),
                _[26] || (_[26] = e.createElementVNode(
                  "span",
                  { class: "mm-grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-link",
                  onClick: _[7] || (_[7] = (v) => e.unref(Ce)("projects"))
                }, [
                  e.createTextVNode(
                    e.toDisplayString(H.$t("全部项目")),
                    1
                    /* TEXT */
                  ),
                  _[24] || (_[24] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-right-s-line" },
                    null,
                    -1
                    /* CACHED */
                  ))
                ])
              ]),
              a.value.projects.length ? (e.openBlock(), e.createElementBlock("ul", za, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(a.value.projects, (v) => (e.openBlock(), e.createElementBlock("li", {
                    key: v.id,
                    onClick: (m) => e.unref(Se)({ kind: "project", id: v.id })
                  }, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(v.name),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", v.status === "active" ? "brand" : v.status === "closing" ? "warn" : ""])
                      },
                      e.toDisplayString(e.unref(rt)[v.status]),
                      3
                      /* TEXT, CLASS */
                    ),
                    _[28] || (_[28] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(H.$t("任务 {a}/{b}", { a: v.done, b: v.total })),
                      1
                      /* TEXT */
                    ),
                    v.overdue ? (e.openBlock(), e.createElementBlock(
                      "small",
                      Fa,
                      e.toDisplayString(H.$t("逾期 {n}", { n: v.overdue })),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0)
                  ], 8, La))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : (e.openBlock(), e.createElementBlock("p", ja, [
                _[27] || (_[27] = e.createElementVNode(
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
                  e.toDisplayString(H.$t("还没有参与的项目")),
                  1
                  /* TEXT */
                )
              ]))
            ]),
            e.createCommentVNode(" 最近会议 "),
            e.createElementVNode("section", Pa, [
              e.createElementVNode("header", Ua, [
                _[30] || (_[30] = e.createElementVNode(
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
                  e.toDisplayString(H.$t("最近会议")),
                  1
                  /* TEXT */
                ),
                _[31] || (_[31] = e.createElementVNode(
                  "span",
                  { class: "mm-grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-link",
                  onClick: _[8] || (_[8] = (v) => e.unref(Ce)("meetings"))
                }, [
                  e.createTextVNode(
                    e.toDisplayString(H.$t("全部会议")),
                    1
                    /* TEXT */
                  ),
                  _[29] || (_[29] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-right-s-line" },
                    null,
                    -1
                    /* CACHED */
                  ))
                ])
              ]),
              a.value.recentMeetings.length ? (e.openBlock(), e.createElementBlock("ul", qa, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(a.value.recentMeetings, (v) => (e.openBlock(), e.createElementBlock("li", {
                    key: v.id,
                    onClick: (m) => e.unref(Se)({ kind: "meeting", id: v.id })
                  }, [
                    e.createElementVNode("div", Ha, [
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
                        e.toDisplayString(v.projectName) + " · " + e.toDisplayString(e.unref(Gt)(v.time)),
                        1
                        /* TEXT */
                      )
                    ]),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", e.unref(St)[v.status]])
                      },
                      e.toDisplayString(e.unref(ut)[v.status]),
                      3
                      /* TEXT, CLASS */
                    )
                  ], 8, Ka))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : (e.openBlock(), e.createElementBlock("div", Oa, [
                e.createElementVNode("span", Ra, [
                  _[32] || (_[32] = e.createElementVNode(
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
                    e.toDisplayString(H.$t("还没有参加过会议")),
                    1
                    /* TEXT */
                  )
                ]),
                C.value ? (e.openBlock(), e.createElementBlock(
                  "button",
                  {
                    key: 0,
                    type: "button",
                    class: "mm-btn soft sm",
                    "data-test": "mm-home-new-meeting",
                    onClick: x
                  },
                  e.toDisplayString(H.$t("新建会议")),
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
}), Ga = /* @__PURE__ */ ue(Wa, [["__scopeId", "data-v-ea93ab2f"]]), Ae = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/composables/useDialog.ts"];
if (!Ae) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/composables/useDialog.ts");
Ae.default;
const Ya = {
  class: "mm-up",
  "data-test": "mm-upload-panel"
}, Ja = {
  key: 0,
  class: "mm-up__zone"
}, Qa = ["disabled"], Za = { class: "mm-up__formats" }, Xa = { class: "ss-muted" }, xa = {
  key: 1,
  class: "ss-note"
}, eo = {
  key: 0,
  class: "mm-up__proc",
  "data-test": "mm-process-queued"
}, to = { class: "mm-up__line" }, lo = ["disabled"], no = { class: "ss-muted" }, ao = {
  key: 1,
  class: "mm-up__proc"
}, oo = { class: "mm-up__stages" }, so = { class: "mm-up__bar" }, ro = { class: "mm-up__line" }, io = {
  key: 0,
  class: "ss-muted"
}, co = {
  key: 1,
  class: "ss-muted"
}, mo = ["disabled"], uo = {
  key: 0,
  class: "ss-note warn",
  "data-test": "mm-process-stalled"
}, po = {
  key: 1,
  class: "ss-muted"
}, vo = {
  class: "ss-note danger",
  "data-test": "mm-process-failed"
}, ko = { key: 0 }, yo = { key: 1 }, go = { class: "ss-actions" }, fo = ["disabled"], No = ["disabled"], Eo = {
  key: 2,
  class: "ss-muted"
}, Vo = {
  key: 3,
  class: "ss-note danger"
}, $o = /* @__PURE__ */ e.defineComponent({
  __name: "UploadPanel",
  props: {
    detail: {},
    live: {},
    now: {},
    waitFrom: {}
  },
  emits: ["changed", "log", "wait"],
  setup(n, { emit: u }) {
    const l = n, d = u, N = Ee.useNotificationStore(), s = e.ref(!1), a = e.ref(""), o = e.computed(() => l.detail.meeting), i = e.computed(() => l.detail.names[o.value.hostId]?.name || ""), g = e.computed(() => {
      const C = o.value.process;
      return l.live ? { stage: l.live.stage, progress: l.live.progress, text: l.live.text } : { stage: C?.stage || "extract", progress: C?.progress || 0, text: C?.log?.length ? C.log[C.log.length - 1].text : "" };
    }), f = e.computed(() => Math.max(0, Math.min(100, Math.round(g.value.progress || 0)))), k = e.computed(() => {
      const C = o.value.files || [];
      if (C.length && C.every((S) => S.kind === "transcript")) return ["parse", "organize"];
      const J = C.some((S) => S.kind === "video") ? ["extract", "transcribe", "diarize", "organize"] : ["transcribe", "diarize", "organize"];
      return J.includes(g.value.stage) ? J : ["extract", "transcribe", "diarize", "parse", "organize"];
    }), c = e.computed(() => Math.max(0, k.value.indexOf(g.value.stage))), E = e.computed(() => o.value.process?.startedAt || 0), b = e.computed(() => Math.max(Ml(o.value.process, l.live?.at) || 0, l.waitFrom || 0)), p = e.computed(() => !!b.value && l.now - b.value > Al), r = e.computed(() => Math.floor((l.now - b.value) / 6e4)), V = e.computed(() => !!o.value.process?.queued), w = e.computed(() => !!l.detail.my.isHost && !!l.detail.can?.cancel);
    async function R() {
      if (!s.value && window.confirm(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。"))) {
        s.value = !0, a.value = "";
        try {
          await ee("meeting.process.cancel", { id: o.value.id }), N.success(t.t("已取消处理")), d("changed");
        } catch (C) {
          a.value = ne.errorMessage(C);
        } finally {
          s.value = !1;
        }
      }
    }
    async function D() {
      if (!s.value) {
        s.value = !0, a.value = "";
        try {
          await ee("meeting.pickFiles", { id: o.value.id }) && N.success(t.t("文件已上传，开始处理")), d("changed");
        } catch (C) {
          a.value = ne.errorMessage(C);
        } finally {
          s.value = !1;
        }
      }
    }
    async function z() {
      if (!s.value) {
        s.value = !0, a.value = "";
        try {
          await ee("meeting.retry", { id: o.value.id }), d("changed");
        } catch (C) {
          a.value = ne.errorMessage(C);
        } finally {
          s.value = !1;
        }
      }
    }
    return (C, J) => (e.openBlock(), e.createElementBlock("section", Ya, [
      e.createCommentVNode(" 待上传 "),
      o.value.status === "pending_upload" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          n.detail.my.isHost ? (e.openBlock(), e.createElementBlock("div", Ja, [
            J[3] || (J[3] = e.createElementVNode(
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
              e.toDisplayString(C.$t("上传会议录音、录屏或文字记录")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(C.$t("优先上传录音或录屏：系统按停顿切段转写，再和本场参会人的声纹比对，自动认出谁在说话。只有文字记录时，没有发言人标注的段落要你手动分配。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: s.value,
              "data-test": "mm-pick-files",
              onClick: D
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
                e.toDisplayString(s.value ? C.$t("正在拷入文件…") : C.$t("选择文件")),
                1
                /* TEXT */
              )
            ], 8, Qa),
            e.createElementVNode("ul", Za, [
              e.createElementVNode("li", null, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(C.$t("录音")),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(C.$t("mp3、m4a、wav、aac、amr、flac、ogg、opus、wma 等")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("li", null, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(C.$t("录屏")),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(C.$t("mp4、mov、mkv、avi、flv、wmv、webm 等，自动提取音轨")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("li", null, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(C.$t("文字记录")),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(C.$t("txt、md、docx、srt、vtt、json，跳过转写，按参会昵称匹配员工")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode(
              "small",
              Xa,
              e.toDisplayString(C.$t("扩展名不认识的文件会先探测，有音轨就当录音处理；可以一次选多个文件。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("p", xa, [
            J[4] || (J[4] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(C.$t("等待主持人 {name} 上传会议文件", { name: i.value })),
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
          V.value ? (e.openBlock(), e.createElementBlock("div", eo, [
            e.createElementVNode("p", to, [
              e.createElementVNode("b", null, [
                J[5] || (J[5] = e.createElementVNode(
                  "i",
                  { class: "ri-time-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  " " + e.toDisplayString(C.$t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, n.detail.queue?.ahead || 0) })),
                  1
                  /* TEXT */
                )
              ]),
              J[7] || (J[7] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              w.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                disabled: s.value,
                "data-test": "mm-process-cancel",
                onClick: R
              }, [
                J[6] || (J[6] = e.createElementVNode(
                  "i",
                  { class: "ri-close-circle-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(C.$t("取消处理")),
                  1
                  /* TEXT */
                )
              ], 8, lo)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode(
              "small",
              no,
              e.toDisplayString(C.$t("为了不把电脑拖慢，同一时间只处理一场会议；前面的处理完会自动开始这一场，不用守着。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("div", ao, [
            e.createElementVNode("ol", oo, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(k.value, (S, L) => (e.openBlock(), e.createElementBlock(
                  "li",
                  {
                    key: S,
                    class: e.normalizeClass({ done: L < c.value, cur: L === c.value })
                  },
                  [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(L < c.value ? "ri-checkbox-circle-fill" : L === c.value ? "ri-loader-4-line spin" : "ri-checkbox-blank-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(e.unref(Je)[S]),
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
            e.createElementVNode("div", so, [
              e.createElementVNode(
                "i",
                {
                  style: e.normalizeStyle({ width: `${f.value}%` })
                },
                null,
                4
                /* STYLE */
              )
            ]),
            e.createElementVNode("p", ro, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(e.unref(Je)[g.value.stage]) + " · " + e.toDisplayString(f.value) + "%",
                1
                /* TEXT */
              ),
              g.value.text ? (e.openBlock(), e.createElementBlock(
                "span",
                io,
                e.toDisplayString(g.value.text),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0),
              J[9] || (J[9] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              E.value ? (e.openBlock(), e.createElementBlock(
                "span",
                co,
                e.toDisplayString(C.$t("已用时 {t}", { t: e.unref($l)(n.now - E.value) })),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0),
              w.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 2,
                type: "button",
                class: "ss-btn sm",
                disabled: s.value,
                "data-test": "mm-process-cancel",
                onClick: R
              }, [
                J[8] || (J[8] = e.createElementVNode(
                  "i",
                  { class: "ri-close-circle-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(C.$t("取消处理")),
                  1
                  /* TEXT */
                )
              ], 8, mo)) : e.createCommentVNode("v-if", !0)
            ]),
            p.value ? (e.openBlock(), e.createElementBlock("p", uo, [
              J[10] || (J[10] = e.createElementVNode(
                "i",
                { class: "ri-hourglass-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(C.$t("已经 {m} 分钟没有新进度。长录音转写较慢，可以继续等待；也可以看看处理日志。", { m: r.value })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: J[0] || (J[0] = (S) => d("wait"))
                },
                e.toDisplayString(C.$t("继续等待")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: J[1] || (J[1] = (S) => d("log"))
                },
                e.toDisplayString(C.$t("查看日志")),
                1
                /* TEXT */
              )
            ])) : (e.openBlock(), e.createElementBlock(
              "small",
              po,
              e.toDisplayString(C.$t("处理在后台进行，可以先去做别的事；完成后发言人会收到确认通知。")),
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
          e.createElementVNode("p", vo, [
            J[11] || (J[11] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            o.value.process?.cancelled ? (e.openBlock(), e.createElementBlock(
              "span",
              ko,
              e.toDisplayString(C.$t("已取消处理，可以重试或换文件重新上传")),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock(
              "span",
              yo,
              e.toDisplayString(C.$t("处理失败（{stage}）：{error}", { stage: e.unref(Je)[o.value.process?.stage || "extract"], error: o.value.process?.error || C.$t("未知原因") })),
              1
              /* TEXT */
            ))
          ]),
          e.createElementVNode("div", go, [
            n.detail.my.isHost ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              disabled: s.value,
              "data-test": "mm-retry",
              onClick: z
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
                e.toDisplayString(C.$t("重试")),
                1
                /* TEXT */
              )
            ], 8, fo)) : e.createCommentVNode("v-if", !0),
            n.detail.my.isHost ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: s.value,
              onClick: D
            }, [
              J[12] || (J[12] = e.createElementVNode(
                "i",
                { class: "ri-folder-open-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(C.$t("换文件重新上传")),
                1
                /* TEXT */
              )
            ], 8, No)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn ghost",
              onClick: J[2] || (J[2] = (S) => d("log"))
            }, [
              J[13] || (J[13] = e.createElementVNode(
                "i",
                { class: "ri-file-list-3-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(C.$t("查看处理日志")),
                1
                /* TEXT */
              )
            ]),
            n.detail.my.isHost ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "span",
              Eo,
              e.toDisplayString(C.$t("等待主持人 {name} 重试", { name: i.value })),
              1
              /* TEXT */
            ))
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      a.value ? (e.openBlock(), e.createElementBlock("p", Vo, [
        J[14] || (J[14] = e.createElementVNode(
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
}), bo = /* @__PURE__ */ ue($o, [["__scopeId", "data-v-0f0fa138"]]), ho = ["data-test"], _o = ["aria-label", "data-test", "onClick"], Bo = ["data-test"], So = { class: "mm-pss__name" }, Do = { key: 0 }, wo = ["aria-label", "aria-expanded", "aria-activedescendant", "placeholder", "disabled", "data-test"], Co = ["aria-label", "data-test"], To = {
  key: 3,
  class: "ri-arrow-down-s-line mm-pss__caret",
  "aria-hidden": "true"
}, Io = ["aria-multiselectable", "data-test"], Mo = { class: "mm-pss-pop__group" }, Ao = ["id", "aria-selected", "data-test", "onMouseenter", "onClick"], jo = { class: "mm-pss-pop__name" }, zo = { key: 0 }, Lo = { key: 1 }, Fo = {
  key: 2,
  class: "ri-check-line mm-pss-pop__check",
  "aria-hidden": "true"
}, Po = {
  key: 0,
  class: "mm-pss-pop__empty"
}, Uo = /* @__PURE__ */ e.defineComponent({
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
    const l = n, d = u, N = e.ref(null), s = e.ref(null), a = e.ref(null), o = e.ref(!1), i = e.ref(""), g = e.ref(0), f = e.ref(null), k = e.ref(!1), c = e.ref({}), E = `mm-pss-${Math.random().toString(36).slice(2, 9)}`, b = `${E}-list`, p = e.computed(() => l.placeholder || t.t("搜索姓名、拼音或部门")), r = e.computed(() => l.people ?? f.value ?? { depts: [], people: [] }), V = (U) => r.value.depts.find((y) => y.id === U)?.name || "";
    let w = null;
    const R = e.ref(!1);
    function D() {
      w || R.value || Promise.resolve().then(() => _h).then((U) => {
        w = U.pinyin, R.value = !0;
      }).catch(() => {
      });
    }
    const z = /* @__PURE__ */ new Map();
    function C(U) {
      if (R.value, !w || !/[㐀-鿿]/.test(U)) return "";
      const y = z.get(U);
      if (y !== void 0) return y;
      let T = "";
      try {
        const P = w(U, { toneType: "none", type: "array" }).map((ie) => String(ie).toLowerCase());
        T = `${P.join("")} ${P.map((ie) => ie[0] || "").join("")}`;
      } catch {
        T = "";
      }
      return z.set(U, T), T;
    }
    function J(U, y, T, P, ie = "") {
      const ve = V(T) || ie, ye = ge(y), Ve = l.hint?.(U) || "";
      return R.value, {
        value: U,
        label: y,
        sub: [ve, P].filter(Boolean).join(" · "),
        hint: Ve,
        initial: ye.text,
        color: ye.color,
        deptId: T,
        search: `${y} ${ve} ${P || ""} ${C(y)}`.toLowerCase()
      };
    }
    const S = e.computed(() => {
      const U = l.only ? new Set(l.only) : null, y = new Set(l.exclude ?? []);
      return r.value.people.filter((T) => !T.left && (!U || U.has(T.id)) && !y.has(T.id)).map((T) => J(T.id, T.name, T.deptId, T.title));
    }), L = e.computed(() => (l.extras ?? []).map((U) => {
      const y = ge(U.label);
      return { value: U.value, label: U.label, sub: U.sub || "", hint: "", initial: y.text, color: y.color, deptId: "", search: `${U.label} ${U.sub || ""} ${C(U.label)}`.toLowerCase() };
    })), h = e.computed(() => {
      const U = new Set(l.exclude ?? []);
      return (l.pinned ?? []).filter((y) => !U.has(y)).map((y) => {
        const T = r.value.people.find((ie) => ie.id === y);
        if (T) return J(T.id, T.name, T.deptId, T.title);
        const P = l.names?.[y];
        return J(y, P?.name || y, "", void 0, P?.deptName || "");
      });
    });
    function A(U, y) {
      return y ? y.split(/\s+/).filter(Boolean).every((T) => U.search.includes(T)) : !0;
    }
    const j = e.computed(() => {
      const U = i.value.trim().toLowerCase(), y = [], T = L.value.filter((ce) => A(ce, U));
      T.length && y.push({ key: "__extras", label: l.extrasLabel || t.t("本场发言人"), options: T });
      const P = h.value.filter((ce) => A(ce, U));
      P.length && y.push({ key: "__pinned", label: l.pinnedLabel || t.t("本场参会人"), options: P });
      const ie = new Set(l.pinned ?? []), ve = S.value.filter((ce) => !ie.has(ce.value) && A(ce, U)), ye = /* @__PURE__ */ new Set();
      for (const ce of r.value.depts) {
        ye.add(ce.id);
        const Ne = ve.filter((Be) => Be.deptId === ce.id);
        Ne.length && y.push({ key: ce.id, label: ce.name, options: Ne });
      }
      const Ve = ve.filter((ce) => !ye.has(ce.deptId));
      return Ve.length && y.push({ key: "__other", label: t.t("其他"), options: Ve }), y;
    }), x = e.computed(() => j.value.flatMap((U) => U.options)), H = e.computed(() => l.multiple ? l.values.filter(Boolean) : l.modelValue ? [l.modelValue] : []), _ = (U) => H.value.includes(U), v = e.computed(() => l.multiple ? null : $(l.modelValue)), m = e.computed(() => H.value.map($).filter((U) => !!U));
    function $(U) {
      return U ? L.value.find((y) => y.value === U) ?? h.value.find((y) => y.value === U) ?? S.value.find((y) => y.value === U) ?? (() => {
        const y = r.value.people.find((P) => P.id === U), T = l.names?.[U];
        return y || T ? J(U, y?.name || T.name, y?.deptId || "", y?.title, T?.deptName || "") : null;
      })() : null;
    }
    const W = (U) => `${E}-${U.value.replace(/[^A-Za-z0-9_-]/g, "_")}`;
    function B() {
      const U = N.value;
      if (!U) return;
      const y = U.getBoundingClientRect(), T = window.innerHeight || 800, P = T - y.bottom - 12, ie = y.top - 12, ve = P < 220 && ie > P, ye = Math.max(160, Math.min(340, ve ? ie : P));
      c.value = {
        position: "fixed",
        left: `${Math.round(y.left)}px`,
        width: `${Math.round(Math.max(y.width, 260))}px`,
        maxHeight: `${Math.round(ye)}px`,
        ...ve ? { bottom: `${Math.round(T - y.top + 4)}px` } : { top: `${Math.round(y.bottom + 4)}px` }
      };
    }
    function K() {
      o.value && B();
    }
    function ae() {
      if (l.disabled || o.value) return;
      D(), !l.people && !f.value && !k.value && (k.value = !0, qe().then((y) => {
        f.value = y;
      }).catch(() => {
      }).finally(() => {
        k.value = !1;
      })), i.value = "", o.value = !0;
      const U = x.value.findIndex((y) => _(y.value));
      g.value = U >= 0 ? U : 0, B(), window.addEventListener("scroll", K, !0), window.addEventListener("resize", K), e.nextTick(O);
    }
    function re() {
      o.value && (o.value = !1, i.value = "", window.removeEventListener("scroll", K, !0), window.removeEventListener("resize", K));
    }
    function de(U) {
      if (!l.disabled) {
        if (U.target !== s.value && U.preventDefault(), o.value && U.target !== s.value) {
          re();
          return;
        }
        s.value?.focus(), ae();
      }
    }
    function be() {
      re();
    }
    function he(U) {
      if (!U) return;
      const y = H.value;
      y.includes(U) ? d("update:values", y.filter((T) => T !== U)) : (!l.max || y.length < l.max) && d("update:values", [...y, U]), i.value = "";
    }
    function le() {
      if (l.multiple) {
        d("update:values", []);
        return;
      }
      oe("");
    }
    function oe(U) {
      if (l.multiple) {
        he(U);
        return;
      }
      U !== l.modelValue && (d("update:modelValue", U), d("change", U)), re(), s.value?.blur();
    }
    function O() {
      const U = x.value[g.value];
      if (!U || !a.value) return;
      a.value.querySelector(`#${CSS.escape(W(U))}`)?.scrollIntoView?.({ block: "nearest" });
    }
    function X(U) {
      if (l.multiple && U.key === "Backspace" && !i.value && H.value.length) {
        he(H.value[H.value.length - 1]);
        return;
      }
      if (!o.value && (U.key === "ArrowDown" || U.key === "Enter")) {
        U.preventDefault(), ae();
        return;
      }
      if (!o.value) return;
      const y = x.value.length;
      if (U.key === "ArrowDown")
        U.preventDefault(), y && (g.value = (g.value + 1) % y), e.nextTick(O);
      else if (U.key === "ArrowUp")
        U.preventDefault(), y && (g.value = (g.value - 1 + y) % y), e.nextTick(O);
      else if (U.key === "Enter") {
        U.preventDefault();
        const T = x.value[g.value];
        T && oe(T.value);
      } else U.key === "Escape" ? (U.preventDefault(), U.stopPropagation(), re()) : U.key === "Tab" && re();
    }
    return e.watch(() => x.value.length, (U) => {
      g.value >= U && (g.value = Math.max(0, U - 1));
    }), e.watch(() => l.disabled, (U) => {
      U && re();
    }), e.onMounted(() => {
      !l.people && H.value.length && (k.value = !0, qe().then((U) => {
        f.value = U;
      }).catch(() => {
      }).finally(() => {
        k.value = !1;
      }));
    }), e.onBeforeUnmount(re), (U, y) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        ref_key: "root",
        ref: N,
        class: e.normalizeClass(["mm-pss", { open: o.value, disabled: n.disabled, multi: n.multiple }]),
        onMousedown: de
      },
      [
        y[7] || (y[7] = e.createElementVNode(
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
          e.renderList(m.value, (T) => (e.openBlock(), e.createElementBlock("span", {
            key: T.value,
            class: "mm-pss__chip",
            "data-test": n.dataTest ? `${n.dataTest}-chip-${T.value}` : void 0
          }, [
            e.createElementVNode(
              "span",
              {
                class: "mm-pss__av",
                style: e.normalizeStyle({ background: T.color })
              },
              e.toDisplayString(T.initial),
              5
              /* TEXT, STYLE */
            ),
            e.createTextVNode(
              e.toDisplayString(T.label) + " ",
              1
              /* TEXT */
            ),
            n.disabled ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "mm-pss__chip-x",
              "aria-label": U.$t("移除 {name}", { name: T.label }),
              "data-test": n.dataTest ? `${n.dataTest}-chip-x-${T.value}` : void 0,
              onMousedown: y[0] || (y[0] = e.withModifiers(() => {
              }, ["prevent", "stop"])),
              onClick: (P) => he(T.value)
            }, [...y[5] || (y[5] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 40, _o))
          ], 8, ho))),
          128
          /* KEYED_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0),
        !n.multiple && !o.value && v.value ? (e.openBlock(), e.createElementBlock("span", {
          key: 1,
          class: "mm-pss__value",
          "data-test": n.dataTest ? `${n.dataTest}-value` : void 0
        }, [
          e.createElementVNode(
            "span",
            {
              class: "mm-pss__av",
              style: e.normalizeStyle({ background: v.value.color })
            },
            e.toDisplayString(v.value.initial),
            5
            /* TEXT, STYLE */
          ),
          e.createElementVNode(
            "span",
            So,
            e.toDisplayString(v.value.label),
            1
            /* TEXT */
          ),
          v.value.sub ? (e.openBlock(), e.createElementBlock(
            "small",
            Do,
            e.toDisplayString(v.value.sub),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ], 8, Bo)) : e.createCommentVNode("v-if", !0),
        e.withDirectives(e.createElementVNode("input", {
          ref_key: "inputEl",
          ref: s,
          "onUpdate:modelValue": y[1] || (y[1] = (T) => i.value = T),
          class: e.normalizeClass(["mm-pss__input", { ghost: !n.multiple && !o.value && !!v.value }]),
          type: "text",
          role: "combobox",
          autocomplete: "off",
          spellcheck: "false",
          "aria-label": n.ariaLabel || p.value,
          "aria-expanded": o.value,
          "aria-autocomplete": "list",
          "aria-controls": b,
          "aria-activedescendant": o.value && x.value[g.value] ? W(x.value[g.value]) : void 0,
          placeholder: n.multiple ? H.value.length ? "" : p.value : !o.value && v.value ? "" : p.value,
          disabled: n.disabled,
          "data-test": n.dataTest,
          onFocus: ae,
          onInput: y[2] || (y[2] = (T) => g.value = 0),
          onKeydown: X,
          onBlur: be
        }, null, 42, wo), [
          [e.vModelText, i.value]
        ]),
        n.clearable && H.value.length && !n.disabled ? (e.openBlock(), e.createElementBlock("button", {
          key: 2,
          type: "button",
          class: "mm-pss__clear",
          "aria-label": U.$t("清除"),
          "data-test": n.dataTest ? `${n.dataTest}-clear` : void 0,
          onMousedown: y[3] || (y[3] = e.withModifiers(() => {
          }, ["prevent", "stop"])),
          onClick: le
        }, [...y[6] || (y[6] = [
          e.createElementVNode(
            "i",
            { class: "ri-close-circle-fill" },
            null,
            -1
            /* CACHED */
          )
        ])], 40, Co)) : (e.openBlock(), e.createElementBlock("i", To)),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          o.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            id: b,
            ref_key: "popEl",
            ref: a,
            class: "mm-pss-pop",
            role: "listbox",
            "aria-multiselectable": n.multiple || void 0,
            style: e.normalizeStyle(c.value),
            "data-test": n.dataTest ? `${n.dataTest}-list` : void 0,
            onMousedown: y[4] || (y[4] = e.withModifiers(() => {
            }, ["prevent"]))
          }, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(j.value, (T) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: T.key
                },
                [
                  e.createElementVNode(
                    "div",
                    Mo,
                    e.toDisplayString(T.label),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(T.options, (P) => (e.openBlock(), e.createElementBlock("div", {
                      id: W(P),
                      key: P.value,
                      role: "option",
                      "aria-selected": _(P.value),
                      class: e.normalizeClass(["mm-pss-pop__opt", { active: x.value[g.value]?.value === P.value, sel: _(P.value) }]),
                      "data-test": n.dataTest ? `${n.dataTest}-opt-${P.value}` : void 0,
                      onMouseenter: (ie) => g.value = x.value.indexOf(P),
                      onClick: (ie) => oe(P.value)
                    }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: "mm-pss__av",
                          style: e.normalizeStyle({ background: P.color })
                        },
                        e.toDisplayString(P.initial),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode(
                        "span",
                        jo,
                        e.toDisplayString(P.label),
                        1
                        /* TEXT */
                      ),
                      P.sub ? (e.openBlock(), e.createElementBlock(
                        "small",
                        zo,
                        e.toDisplayString(P.sub),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      P.hint ? (e.openBlock(), e.createElementBlock(
                        "em",
                        Lo,
                        e.toDisplayString(P.hint),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      _(P.value) ? (e.openBlock(), e.createElementBlock("i", Fo)) : e.createCommentVNode("v-if", !0)
                    ], 42, Ao))),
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
            x.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "div",
              Po,
              e.toDisplayString(k.value ? U.$t("正在加载人员…") : i.value.trim() ? U.$t("没有找到「{q}」", { q: i.value.trim() }) : U.$t("没有可选的人员")),
              1
              /* TEXT */
            ))
          ], 44, Io)) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      34
      /* CLASS, NEED_HYDRATION */
    ));
  }
}), lt = /* @__PURE__ */ ue(Uo, [["__scopeId", "data-v-93b193b5"]]), Oo = { class: "mm-sa__head" }, Ro = { class: "ss-muted" }, qo = ["aria-expanded"], Ko = {
  key: 0,
  class: "ss-note"
}, Ho = ["data-test"], Wo = { class: "mm-sa__who" }, Go = { class: "mm-sa__label" }, Yo = { class: "mm-sa__sample" }, Jo = ["src"], Qo = { class: "mm-sa__ops" }, Zo = ["disabled", "data-test", "onClick"], Xo = ["data-test"], xo = ["data-test"], es = {
  key: 2,
  class: "ss-chip ok"
}, ts = {
  key: 3,
  class: "ss-chip warn"
}, ls = ["data-test", "onClick"], ns = ["aria-label"], as = ["aria-checked", "data-test", "onClick"], os = ["disabled", "data-test", "onClick"], ss = ["onUpdate:modelValue", "placeholder", "aria-label", "data-test", "onKeydown"], rs = ["disabled", "data-test", "onClick"], is = { class: "ss-muted mm-sa__hint" }, cs = ["disabled", "data-test", "onClick"], ds = {
  key: 2,
  class: "ss-chip warn"
}, ms = {
  key: 0,
  class: "ss-note danger"
}, us = { class: "ss-muted" }, ps = /* @__PURE__ */ e.defineComponent({
  __name: "SpeakerAssignPanel",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(n, { emit: u }) {
    const l = n, d = u, N = e.ref(null), s = [
      { key: "person", title: t.t("员工") },
      { key: "external", title: t.t("外部人员") },
      { key: "ignored", title: t.t("无效 / 杂音") }
    ], a = e.reactive({}), o = e.reactive({}), i = e.reactive({}), g = e.reactive({}), f = e.reactive({}), k = e.reactive({}), c = e.ref(""), E = e.ref(""), b = e.ref("");
    let p = !1;
    const r = e.computed(() => l.detail.meeting), V = e.computed(() => r.value.status !== "pending_assign"), w = e.ref(!V.value), R = e.computed(() => l.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(r.value.status)), D = e.ref({ depts: [], people: [] });
    e.onMounted(async () => {
      try {
        D.value = await qe();
      } catch {
      }
    }), e.onBeforeUnmount(() => {
      p = !0, H();
    }), e.watch(() => r.value.id, () => {
      H();
      for (const $ of [a, o, i, k, g, f]) Object.keys($).forEach((W) => {
        delete $[W];
      });
      E.value = "", b.value = "";
    });
    function z($) {
      return r.value.segments.filter((W) => W.speakerLabel === $).map((W) => W.id).join(",");
    }
    e.watch(() => r.value.speakers.map(($) => `${$.label}:${z($.label)}`).join("|"), () => {
      for (const $ of Object.keys(a)) o[$] !== z($) && (delete a[$], delete o[$]);
    });
    const C = e.computed(() => l.detail.names[r.value.hostId]?.name || ""), J = ($) => l.detail.names[$]?.name || $;
    function S($) {
      return !!$.personId || $.kind === "external" || $.kind === "ignored";
    }
    function L($) {
      return g[$] || "person";
    }
    const h = e.computed(() => {
      const $ = r.value.speakers.map((W) => {
        const B = r.value.segments.filter((re) => re.speakerLabel === W.label).sort((re, de) => re.start - de.start), K = B.filter((re) => re.text.trim()).slice(0, 2).map((re) => re.text.length > 60 ? `${re.text.slice(0, 60)}…` : re.text), ae = B.reduce((re, de) => re + Math.max(0, de.end - de.start), 0);
        return { ...W, count: B.length, seconds: ae, samples: K };
      });
      return [...$.filter((W) => !S(W)), ...$.filter((W) => S(W))];
    }), A = e.computed(() => h.value.filter(($) => !S($)));
    function j($, W) {
      return r.value.speakers.find((B) => B.personId === $ && B.label !== W)?.label || "";
    }
    function x($) {
      E.value = $.label, i[$.label] = $.personId || "", g[$.label] = $.kind === "external" ? "external" : $.kind === "ignored" ? "ignored" : "person", f[$.label] = $.externalName || "";
    }
    e.watch(() => r.value.speakers.map(($) => $.label).join("|"), () => {
      for (const $ of r.value.speakers) f[$.label] === void 0 && !/^S\d+$/.test($.label) && (f[$.label] = $.externalName || $.label);
    }, { immediate: !0 });
    function H($) {
      N.value?.querySelectorAll("audio").forEach((W) => {
        W !== $ && W.pause();
      });
    }
    async function _($) {
      if (k[$]) return;
      H();
      const W = r.value.id;
      if (a[$] && o[$] !== z($) && (delete a[$], delete o[$]), a[$]) {
        const B = a[$];
        a[$] = "", setTimeout(() => {
          !p && r.value.id === W && (a[$] = B);
        }, 0);
        return;
      }
      k[$] = !0, b.value = "";
      try {
        const B = await ee("meeting.speaker.clip", { id: W, label: $ });
        if (p || r.value.id !== W) return;
        if (!B?.dataUrl) throw new Error(t.t("这位发言人没有可试听的片段"));
        H(), a[$] = B.dataUrl, o[$] = z($);
      } catch (B) {
        !p && r.value.id === W && (b.value = ne.errorMessage(B));
      } finally {
        delete k[$];
      }
    }
    async function v($, W) {
      const B = (f[$] || "").trim();
      if (!(W === "external" && !B)) {
        c.value = $, b.value = "";
        try {
          await ee("meeting.speaker.mark", { id: r.value.id, label: $, kind: W, ...W === "external" ? { name: B } : {} }), E.value = "", d("changed");
        } catch (K) {
          b.value = ne.errorMessage(K);
        } finally {
          c.value = "";
        }
      }
    }
    async function m($) {
      const W = i[$];
      if (W) {
        c.value = $, b.value = "";
        try {
          await ee("meeting.speaker.assign", { id: r.value.id, label: $, personId: W }), E.value = "", d("changed");
        } catch (B) {
          b.value = ne.errorMessage(B);
        } finally {
          c.value = "";
        }
      }
    }
    return ($, W) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        ref_key: "rootEl",
        ref: N,
        class: e.normalizeClass(["mm-sa", { quiet: V.value }]),
        "data-test": "mm-speaker-assign"
      },
      [
        e.createElementVNode("header", Oo, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(V.value ? $.$t("更正发言人") : $.$t("指认发言人")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            Ro,
            e.toDisplayString(V.value ? $.$t("声纹认错了：试听后整组改给正确的人；只是个别段认错，在下面的纪要里逐段改") : A.value.length ? $.$t("{n} 位没认出来 · 试听片段后选人；客户、嘉宾标「外部人员」，杂音标「无效」", { n: A.value.length }) : $.$t("发言人都已认出")),
            1
            /* TEXT */
          ),
          W[3] || (W[3] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          V.value ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-link",
            "aria-expanded": w.value,
            "data-test": "mm-speaker-toggle",
            onClick: W[0] || (W[0] = (B) => w.value = !w.value)
          }, [
            e.createTextVNode(
              e.toDisplayString(w.value ? $.$t("收起") : $.$t("展开")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(w.value ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
              },
              null,
              2
              /* CLASS */
            )
          ], 8, qo)) : e.createCommentVNode("v-if", !0)
        ]),
        !n.detail.my.isHost && !V.value ? (e.openBlock(), e.createElementBlock("p", Ko, [
          W[4] || (W[4] = e.createElementVNode(
            "i",
            { class: "ri-time-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString($.$t("等待主持人 {name} 指认发言人", { name: C.value })),
            1
            /* TEXT */
          )
        ])) : e.createCommentVNode("v-if", !0),
        w.value ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(h.value, (B) => (e.openBlock(), e.createElementBlock("article", {
                key: B.label,
                class: e.normalizeClass(["mm-sa__row", { unknown: !S(B), ignored: B.kind === "ignored" }]),
                "data-test": `mm-speaker-${B.label}`
              }, [
                e.createElementVNode("div", Wo, [
                  e.createElementVNode(
                    "span",
                    Go,
                    e.toDisplayString(B.label),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString($.$t("{n} 段 · 约 {t}", { n: B.count, t: e.unref(Pe)(B.seconds) })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("div", Yo, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(B.samples, (K, ae) => (e.openBlock(), e.createElementBlock(
                      "p",
                      { key: ae },
                      e.toDisplayString(K),
                      1
                      /* TEXT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  a[B.label] ? (e.openBlock(), e.createElementBlock("audio", {
                    key: 0,
                    src: a[B.label],
                    controls: "",
                    autoplay: "",
                    preload: "auto",
                    class: "mm-sa__audio",
                    onPlay: W[1] || (W[1] = (K) => H(K.target))
                  }, null, 40, Jo)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", Qo, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !!k[B.label],
                    "data-test": `mm-speaker-clip-${B.label}`,
                    onClick: (K) => _(B.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(k[B.label] ? "ri-loader-4-line spin" : "ri-play-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString($.$t("试听")),
                      1
                      /* TEXT */
                    )
                  ], 8, Zo),
                  S(B) && E.value !== B.label ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      B.kind === "external" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 0,
                        class: "ss-chip brand",
                        "data-test": `mm-speaker-ext-${B.label}`
                      }, e.toDisplayString($.$t("外部人员 · {name}", { name: B.externalName || B.label })), 9, Xo)) : B.kind === "ignored" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 1,
                        class: "ss-chip muted",
                        "data-test": `mm-speaker-ign-${B.label}`
                      }, e.toDisplayString($.$t("无效 / 杂音")), 9, xo)) : (e.openBlock(), e.createElementBlock("span", es, [
                        e.createTextVNode(
                          e.toDisplayString(J(B.personId)),
                          1
                          /* TEXT */
                        ),
                        B.matchedBy === "voiceprint" && B.score != null ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString($.$t("声纹 {p}", { p: B.score.toFixed(2) })),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : B.matchedBy === "nickname" ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 1 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString($.$t("昵称匹配")),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])),
                      B.personId && n.detail.names[B.personId]?.left ? (e.openBlock(), e.createElementBlock(
                        "span",
                        ts,
                        e.toDisplayString($.$t("已离职")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      n.detail.my.isHost && R.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 4,
                        type: "button",
                        class: "ss-link",
                        "data-test": `mm-speaker-edit-${B.label}`,
                        onClick: (K) => x(B)
                      }, e.toDisplayString($.$t("更正")), 9, ls)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : n.detail.my.isHost && R.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createElementVNode("div", {
                        class: "mm-sa__modes",
                        role: "radiogroup",
                        "aria-label": $.$t("这位发言人是")
                      }, [
                        (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(s, (K) => e.createElementVNode("button", {
                            key: K.key,
                            type: "button",
                            role: "radio",
                            "aria-checked": L(B.label) === K.key,
                            class: e.normalizeClass({ on: L(B.label) === K.key }),
                            "data-test": `mm-speaker-mode-${K.key}-${B.label}`,
                            onClick: (ae) => g[B.label] = K.key
                          }, e.toDisplayString(K.title), 11, as)),
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ], 8, ns),
                      L(B.label) === "person" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createVNode(lt, {
                            "model-value": i[B.label] || "",
                            "onUpdate:modelValue": (K) => i[B.label] = K,
                            class: "mm-sa__select",
                            people: D.value,
                            pinned: r.value.attendeeIds,
                            "pinned-label": $.$t("本场参会人"),
                            names: n.detail.names,
                            hint: (K) => j(K, B.label) ? $.$t("（已指认给 {l}）", { l: j(K, B.label) }) : "",
                            "aria-label": $.$t("选择发言人…"),
                            "data-test": `mm-speaker-pick-${B.label}`
                          }, null, 8, ["model-value", "onUpdate:modelValue", "people", "pinned", "pinned-label", "names", "hint", "aria-label", "data-test"]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !i[B.label] || c.value === B.label,
                            "data-test": `mm-speaker-save-${B.label}`,
                            onClick: (K) => m(B.label)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(c.value === B.label ? "ri-loader-4-line spin" : "ri-check-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString($.$t("确认")),
                              1
                              /* TEXT */
                            )
                          ], 8, os)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : L(B.label) === "external" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (K) => f[B.label] = K,
                            type: "text",
                            class: "mm-sa__ext",
                            maxlength: "40",
                            placeholder: $.$t("称呼，例如「客户 王总」"),
                            "aria-label": $.$t("外部人员的称呼"),
                            "data-test": `mm-speaker-ext-input-${B.label}`,
                            onKeydown: e.withKeys((K) => v(B.label, "external"), ["enter"])
                          }, null, 40, ss), [
                            [e.vModelText, f[B.label]]
                          ]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !(f[B.label] || "").trim() || c.value === B.label,
                            "data-test": `mm-speaker-ext-save-${B.label}`,
                            onClick: (K) => v(B.label, "external")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(c.value === B.label ? "ri-loader-4-line spin" : "ri-check-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString($.$t("确认")),
                              1
                              /* TEXT */
                            )
                          ], 8, rs)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode(
                            "span",
                            is,
                            e.toDisplayString($.$t("不进纪要正文、不用确认")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm",
                            disabled: c.value === B.label,
                            "data-test": `mm-speaker-ign-save-${B.label}`,
                            onClick: (K) => v(B.label, "ignored")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(c.value === B.label ? "ri-loader-4-line spin" : "ri-volume-mute-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString($.$t("标为无效")),
                              1
                              /* TEXT */
                            )
                          ], 8, cs)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )),
                      E.value === B.label ? (e.openBlock(), e.createElementBlock(
                        "button",
                        {
                          key: 3,
                          type: "button",
                          class: "ss-link",
                          onClick: W[2] || (W[2] = (K) => E.value = "")
                        },
                        e.toDisplayString($.$t("取消")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock(
                    "span",
                    ds,
                    e.toDisplayString($.$t("未识别")),
                    1
                    /* TEXT */
                  ))
                ])
              ], 10, Ho))),
              128
              /* KEYED_FRAGMENT */
            )),
            b.value ? (e.openBlock(), e.createElementBlock("p", ms, [
              W[5] || (W[5] = e.createElementVNode(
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
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "small",
              us,
              e.toDisplayString(V.value ? $.$t("改给别人后，新的发言人要重新确认，其他人的确认保留；外部人员和杂音不用确认，也不会拿来学声纹。") : $.$t("只和本场参会人比对声纹；没来得及加进参会人的人也能直接选。客户、嘉宾等外部人员填个称呼即可；杂音、空调声标「无效」。全部指认完自动进入发言确认，系统通知每位员工发言人核对本人发言。")),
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
}), vs = /* @__PURE__ */ ue(ps, [["__scopeId", "data-v-6ededa69"]]), ks = {
  class: "mm-side",
  "data-test": "mm-decisions"
}, ys = ["disabled"], gs = ["disabled"], fs = {
  key: 0,
  class: "ss-note warn mm-stale",
  "data-test": "mm-minutes-stale"
}, Ns = ["disabled"], Es = {
  key: 0,
  class: "ss-muted"
}, Vs = {
  key: 1,
  class: "mm-decisions"
}, $s = { class: "mm-summary" }, bs = {
  key: 3,
  class: "ss-muted"
}, hs = {
  key: 4,
  class: "ss-muted"
}, _s = {
  key: 5,
  class: "ss-muted"
}, Bs = {
  key: 2,
  class: "mm-mde",
  "data-test": "mm-minutes-editor"
}, Ss = { class: "mm-mde__no" }, Ds = ["onUpdate:modelValue", "aria-label", "data-test"], ws = ["aria-label", "onClick"], Cs = ["onUpdate:modelValue", "aria-label", "data-test"], Ts = { class: "ss-actions" }, Is = ["disabled"], Ms = ["disabled"], As = {
  key: 3,
  class: "ss-note"
}, js = {
  key: 4,
  class: "ss-note danger"
}, zs = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesDraftSide",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(n, { emit: u }) {
    const l = n, d = u, N = e.computed(() => l.detail.meeting), s = e.computed(() => !["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"].includes(N.value.status)), a = e.computed(() => l.detail.my.isHost && l.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(N.value.status)), o = e.computed(() => l.detail.my.isHost && !s.value && l.detail.projectStatus === "active"), i = e.ref(!1), g = e.ref(""), f = e.ref(""), k = e.ref("");
    let c = 0;
    const E = e.reactive({ decisions: [], summary: ["", "", ""] });
    function b() {
      E.decisions = N.value.decisions.map((w) => ({ key: ++c, id: w.id, text: w.text })), E.summary = [0, 1, 2].map((w) => N.value.summaryLines[w] || ""), f.value = "", k.value = "", i.value = !0;
    }
    function p() {
      E.decisions.push({ key: ++c, text: "" });
    }
    async function r() {
      g.value = "save", f.value = "";
      try {
        await ee("meeting.minutes.save", {
          id: N.value.id,
          decisions: E.decisions.map((w) => ({ ...w.id ? { id: w.id } : {}, text: w.text })),
          summaryLines: E.summary.map((w) => w.trim()).filter(Boolean)
        }), i.value = !1, d("changed");
      } catch (w) {
        f.value = ne.errorMessage(w);
      } finally {
        g.value = "";
      }
    }
    async function V() {
      if (window.confirm(t.t("按现在的发言人和文字重新整理议题、决议和摘要？会覆盖现在的内容（包括你手改过的）。"))) {
        g.value = "ai", f.value = "", k.value = "";
        try {
          const w = await ee("meeting.minutes.reorganize", { id: N.value.id });
          k.value = w?.note || t.t("已重新整理"), d("changed");
        } catch (w) {
          f.value = ne.errorMessage(w);
        } finally {
          g.value = "";
        }
      }
    }
    return (w, R) => (e.openBlock(), e.createElementBlock("section", ks, [
      e.createElementVNode("h5", null, [
        e.createTextVNode(
          e.toDisplayString(w.$t("AI 识别的决议事项")) + " ",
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
        R[2] || (R[2] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        (a.value || o.value) && !i.value ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 0 },
          [
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link",
              disabled: !!g.value,
              "data-test": "mm-minutes-edit",
              onClick: b
            }, [
              R[1] || (R[1] = e.createElementVNode(
                "i",
                { class: "ri-pencil-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(w.$t("编辑")),
                1
                /* TEXT */
              )
            ], 8, ys),
            a.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-link",
              disabled: !!g.value || !N.value.segments.length,
              "data-test": "mm-minutes-reorganize",
              onClick: V
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(g.value === "ai" ? "ri-loader-4-line spin" : "ri-sparkling-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(w.$t("AI 重新整理")),
                1
                /* TEXT */
              )
            ], 8, gs)) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0)
      ]),
      a.value && N.value.minutesStale && !i.value ? (e.openBlock(), e.createElementBlock("p", fs, [
        R[3] || (R[3] = e.createElementVNode(
          "i",
          { class: "ri-refresh-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(w.$t("发言人改过了，议题、决议和摘要里可能还写着原来的人，定稿前请 AI 重新整理或手动核对")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm primary",
          disabled: !!g.value || !N.value.segments.length,
          "data-test": "mm-minutes-stale-reorganize",
          onClick: V
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(g.value === "ai" ? "ri-loader-4-line spin" : "ri-sparkling-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(w.$t("AI 重新整理")),
            1
            /* TEXT */
          )
        ], 8, Ns)
      ])) : e.createCommentVNode("v-if", !0),
      i.value ? (e.openBlock(), e.createElementBlock("div", Bs, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(E.decisions, (D, z) => (e.openBlock(), e.createElementBlock("div", {
            key: D.key,
            class: "mm-mde__row"
          }, [
            e.createElementVNode(
              "span",
              Ss,
              e.toDisplayString(z + 1),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("textarea", {
              "onUpdate:modelValue": (C) => D.text = C,
              rows: "2",
              "aria-label": w.$t("决议 {n}", { n: z + 1 }),
              "data-test": `mm-decision-input-${z}`
            }, null, 8, Ds), [
              [e.vModelText, D.text]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-mde__del",
              "aria-label": w.$t("删除这条决议"),
              onClick: (C) => E.decisions.splice(z, 1)
            }, [...R[4] || (R[4] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, ws)
          ]))),
          128
          /* KEYED_FRAGMENT */
        )),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-link",
          "data-test": "mm-decision-add",
          onClick: p
        }, [
          R[5] || (R[5] = e.createElementVNode(
            "i",
            { class: "ri-add-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(w.$t("加一条决议")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode(
          "h6",
          null,
          e.toDisplayString(w.$t("纪要摘要（最多 3 行）")),
          1
          /* TEXT */
        ),
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(E.summary, (D, z) => e.withDirectives((e.openBlock(), e.createElementBlock("input", {
            key: z,
            "onUpdate:modelValue": (C) => E.summary[z] = C,
            type: "text",
            maxlength: "200",
            "aria-label": w.$t("摘要第 {n} 行", { n: z + 1 }),
            "data-test": `mm-summary-input-${z}`
          }, null, 8, Cs)), [
            [e.vModelText, E.summary[z]]
          ])),
          128
          /* KEYED_FRAGMENT */
        )),
        e.createElementVNode("div", Ts, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn sm primary",
            disabled: !!g.value,
            "data-test": "mm-minutes-save",
            onClick: r
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(g.value === "save" ? "ri-loader-4-line spin" : "ri-check-line")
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
          ], 8, Is),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            disabled: !!g.value,
            onClick: R[0] || (R[0] = (D) => i.value = !1)
          }, e.toDisplayString(w.$t("取消")), 9, Ms)
        ])
      ])) : (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          N.value.decisions.length ? (e.openBlock(), e.createElementBlock("ol", Vs, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(N.value.decisions, (D, z) => (e.openBlock(), e.createElementBlock("li", {
                key: D.id
              }, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(z + 1),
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
            Es,
            e.toDisplayString(s.value ? w.$t("处理完成后在这里列出会上形成的决议") : w.$t("没有识别到决议事项")),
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
                e.toDisplayString(s.value ? w.$t("纪要摘要（草稿）") : w.$t("纪要摘要")),
                1
                /* TEXT */
              ),
              e.createElementVNode("ul", $s, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(N.value.summaryLines, (D, z) => (e.openBlock(), e.createElementBlock(
                    "li",
                    { key: z },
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
          a.value ? (e.openBlock(), e.createElementBlock(
            "small",
            bs,
            e.toDisplayString(w.$t("AI 初稿，定稿前请核对：决议会拆成任务，摘要会进纪要通知。发言人改过后可「AI 重新整理」。")),
            1
            /* TEXT */
          )) : s.value ? (e.openBlock(), e.createElementBlock(
            "small",
            hs,
            e.toDisplayString(w.$t("终审通过后可选择「生成任务」或「无需生成任务」")),
            1
            /* TEXT */
          )) : o.value ? (e.openBlock(), e.createElementBlock(
            "small",
            _s,
            e.toDisplayString(w.$t("纪要已定稿：发现错字可以编辑修正，已拆出的任务不跟着变。")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )),
      k.value ? (e.openBlock(), e.createElementBlock("p", As, [
        R[6] || (R[6] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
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
      f.value ? (e.openBlock(), e.createElementBlock("p", js, [
        R[7] || (R[7] = e.createElementVNode(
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
}), Ls = /* @__PURE__ */ ue(zs, [["__scopeId", "data-v-f9408fc6"]]), Fs = ["data-test"], Ps = ["placeholder", "aria-label", "data-test"], Us = ["disabled", "data-test"], Os = {
  key: 1,
  class: "ss-note danger"
}, Rs = /* @__PURE__ */ e.defineComponent({
  __name: "SegmentSpeakerPicker",
  props: {
    detail: {},
    segmentId: {}
  },
  emits: ["done"],
  setup(n, { emit: u }) {
    const l = n, d = u, N = e.computed(() => l.detail.meeting), s = e.computed(() => N.value.segments.find((r) => r.id === l.segmentId)?.speakerLabel || ""), a = e.ref(`label:${s.value}`), o = e.ref(""), i = e.ref(!1), g = e.ref(""), f = e.ref({ depts: [], people: [] }), k = e.computed(() => {
      const r = N.value.speakers.map((V) => ({
        value: `label:${V.label}`,
        label: V.kind === "external" ? t.t("{name}（外部人员）", { name: V.externalName || V.label }) : V.kind === "ignored" ? t.t("无效 / 杂音") : V.personId ? `${vt(l.detail, V.label)}（${V.label}）` : V.label,
        sub: V.personId && l.detail.names[V.personId]?.deptName || ""
      }));
      return r.push({ value: "external:", label: t.t("新的外部人员（客户 / 嘉宾）…"), sub: t.t("填称呼") }), N.value.speakers.some((V) => V.kind === "ignored") || r.push({ value: "ignored:", label: t.t("无效 / 杂音"), sub: t.t("不进纪要正文、不用确认") }), r;
    }), c = e.computed(() => N.value.speakers.filter((r) => !r.kind).map((r) => r.personId).filter(Boolean)), E = e.computed({
      get: () => a.value.startsWith("person:") ? a.value.slice(7) : a.value,
      set: (r) => {
        a.value = r ? /^(label|external|ignored):/.test(r) ? r : `person:${r}` : "";
      }
    }), b = e.computed(() => !a.value || a.value === `label:${s.value}` ? !1 : a.value === "external:" ? !!o.value.trim() : !0);
    async function p() {
      if (!b.value || i.value) return;
      const r = a.value.indexOf(":"), [V, w] = [a.value.slice(0, r), a.value.slice(r + 1)], R = V === "label" ? { label: w } : V === "external" ? { external: o.value.trim() } : V === "ignored" ? { ignored: !0 } : { personId: w };
      i.value = !0, g.value = "";
      try {
        await ee("meeting.segment.speaker", { id: N.value.id, segmentId: l.segmentId, ...R }), d("done", !0);
      } catch (D) {
        g.value = ne.errorMessage(D);
      } finally {
        i.value = !1;
      }
    }
    return e.onMounted(async () => {
      try {
        f.value = await qe();
      } catch (r) {
        g.value = ne.errorMessage(r);
      }
    }), (r, V) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-ssp",
      "data-test": `mm-seg-speaker-${n.segmentId}`
    }, [
      e.createVNode(lt, {
        modelValue: E.value,
        "onUpdate:modelValue": V[0] || (V[0] = (w) => E.value = w),
        class: "mm-ssp__select",
        people: f.value,
        extras: k.value,
        "extras-label": r.$t("本场发言人 / 非员工"),
        exclude: c.value,
        "aria-label": r.$t("这段的发言人"),
        "data-test": `mm-seg-speaker-pick-${n.segmentId}`
      }, null, 8, ["modelValue", "people", "extras", "extras-label", "exclude", "aria-label", "data-test"]),
      a.value === "external:" ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
        key: 0,
        "onUpdate:modelValue": V[1] || (V[1] = (w) => o.value = w),
        type: "text",
        class: "mm-ssp__ext",
        maxlength: "40",
        placeholder: r.$t("称呼，例如「客户 王总」"),
        "aria-label": r.$t("外部人员的称呼"),
        "data-test": `mm-seg-speaker-ext-${n.segmentId}`,
        onKeydown: e.withKeys(p, ["enter"])
      }, null, 40, Ps)), [
        [e.vModelText, o.value]
      ]) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("button", {
        type: "button",
        class: "ss-btn sm primary",
        disabled: i.value || !b.value,
        "data-test": `mm-seg-speaker-save-${n.segmentId}`,
        onClick: p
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
          e.toDisplayString(r.$t("改给这个人")),
          1
          /* TEXT */
        )
      ], 8, Us),
      e.createElementVNode(
        "button",
        {
          type: "button",
          class: "ss-link",
          onClick: V[2] || (V[2] = (w) => d("done", !1))
        },
        e.toDisplayString(r.$t("取消")),
        1
        /* TEXT */
      ),
      g.value ? (e.openBlock(), e.createElementBlock("p", Os, [
        V[3] || (V[3] = e.createElementVNode(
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
    ], 8, Fs));
  }
}), Ut = /* @__PURE__ */ ue(Rs, [["__scopeId", "data-v-1a940a35"]]), qs = {
  class: "mm-min",
  "data-test": "mm-minutes"
}, Ks = { class: "mm-min__bar" }, Hs = {
  class: "mm-seg-switch",
  role: "tablist"
}, Ws = ["aria-selected"], Gs = ["aria-selected"], Ys = {
  key: 0,
  class: "mm-seg-switch",
  role: "tablist"
}, Js = ["aria-selected"], Qs = ["aria-selected"], Zs = { class: "ss-muted" }, Xs = ["disabled"], xs = {
  key: 0,
  class: "mm-min__empty"
}, er = ["data-test"], tr = ["aria-expanded", "onClick"], lr = {
  key: 0,
  class: "mm-topic__body"
}, nr = ["data-test"], ar = ["aria-expanded", "data-test", "onClick"], or = ["data-test"], sr = ["data-test"], rr = { class: "mm-ctx__body" }, ir = { class: "mm-seg__who" }, cr = { class: "mm-seg__name" }, dr = ["title", "data-test", "onClick"], mr = { key: 1 }, ur = { class: "mm-ctx__text" }, pr = { class: "mm-seg__body" }, vr = { class: "mm-seg__who" }, kr = { class: "mm-seg__name" }, yr = {
  key: 0,
  class: "mm-mini"
}, gr = ["title", "data-test", "onClick"], fr = { key: 2 }, Nr = {
  key: 3,
  class: "mm-mini brand"
}, Er = ["title"], Vr = ["title"], $r = ["title", "data-test"], br = ["data-test"], hr = { class: "ss-actions" }, _r = ["disabled", "data-test", "onClick"], Br = {
  key: 2,
  class: "mm-seg__text"
}, Sr = {
  key: 3,
  class: "mm-seg__return"
}, Dr = ["placeholder", "data-test"], wr = ["disabled", "data-test", "onClick"], Cr = {
  key: 0,
  class: "mm-seg__ops"
}, Tr = ["data-test", "onClick"], Ir = ["data-test", "onClick"], Mr = ["data-test", "onClick"], Ar = ["data-test", "onClick"], jr = ["data-test", "onClick"], zr = { class: "mm-timeline" }, Lr = ["data-test"], Fr = ["aria-expanded", "data-test", "onClick"], Pr = ["data-test"], Ur = ["data-test"], Or = { class: "mm-ctx__body" }, Rr = { class: "mm-seg__who" }, qr = { class: "mm-seg__name" }, Kr = ["title", "data-test", "onClick"], Hr = { key: 1 }, Wr = { class: "mm-ctx__text" }, Gr = { class: "mm-seg__body" }, Yr = { class: "mm-seg__who" }, Jr = { class: "mm-seg__name" }, Qr = {
  key: 0,
  class: "mm-mini"
}, Zr = ["title", "data-test", "onClick"], Xr = { key: 2 }, xr = {
  key: 3,
  class: "mm-mini brand"
}, ei = ["title"], ti = ["title"], li = ["title", "data-test"], ni = ["data-test"], ai = { class: "ss-actions" }, oi = ["disabled", "data-test", "onClick"], si = {
  key: 2,
  class: "mm-seg__text"
}, ri = {
  key: 3,
  class: "mm-seg__return"
}, ii = ["placeholder", "data-test"], ci = ["disabled", "data-test", "onClick"], di = {
  key: 0,
  class: "mm-seg__ops"
}, mi = ["data-test", "onClick"], ui = ["data-test", "onClick"], pi = ["data-test", "onClick"], vi = ["data-test", "onClick"], ki = ["data-test", "onClick"], yi = {
  key: 3,
  class: "ss-note danger"
}, gi = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesPanel",
  props: {
    detail: {},
    anchor: {},
    anchorSeq: {}
  },
  emits: ["changed"],
  setup(n, { emit: u }) {
    const l = n, d = u, N = Ee.useNotificationStore(), s = Ae.useDialog(), a = e.ref("topic"), o = e.ref("all"), i = e.ref(/* @__PURE__ */ new Set()), g = e.ref(/* @__PURE__ */ new Set()), f = e.ref(""), k = e.ref(""), c = e.ref(""), E = e.ref(""), b = e.ref(""), p = e.ref(!1), r = e.ref(!1), V = e.ref(""), w = e.computed(() => l.detail.meeting), R = e.computed(() => me.value?.me?.person?.id), D = e.computed(() => new Map(w.value.segments.map((M) => [M.id, M]))), z = e.computed(() => Il(l.detail)), C = e.computed(() => [...w.value.segments].sort((M, te) => M.start - te.start)), J = e.computed(() => w.value.confirmations.find((M) => M.personId === R.value)), S = e.computed(() => w.value.segments.filter((M) => tt(l.detail, M.speakerLabel, R.value)).length), L = e.computed(() => Tl(l.detail, R.value, 2)), h = e.computed(() => {
      const M = z.value.map((te, Z) => ({ ...te, origIndex: Z }));
      return o.value !== "mine" ? M : M.map((te) => {
        const Z = te.segmentIds.filter((Q) => le(Q));
        return { ...te, segmentIds: Z, speakers: Z.length ? [B(Z[0])] : [] };
      }).filter((te) => te.segmentIds.length > 0);
    }), A = e.computed(() => o.value === "mine" ? C.value.filter((M) => le(M.id)) : C.value), j = e.computed(() => w.value.status === "pending_review" && l.detail.my.isHost && l.detail.projectStatus === "active"), x = e.computed(() => l.detail.my.isHost && l.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(w.value.status)), H = ["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"], _ = e.computed(() => H.includes(w.value.status)), v = e.computed(() => _.value && l.detail.my.isHost && l.detail.projectStatus === "active"), m = e.computed(() => w.value.files.some((M) => (M.kind === "audio" || M.kind === "video") && !!M.path)), $ = e.computed(() => {
      if (o.value === "mine")
        return w.value.status === "pending_confirm" ? t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情，点「修改」编辑", { n: S.value }) : t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情", { n: S.value });
      const M = (w.value.topics || []).length, te = M ? t.t("AI 整理 · {n} 个议题", { n: M }) : t.t("AI 整理");
      return j.value ? `${te} · ${t.t("悬停段落可修改、退回或改发言人")}` : w.value.status === "pending_confirm" && l.detail.my.isHost ? `${te} · ${t.t("悬停段落可补全文字或改发言人")}` : w.value.status === "pending_confirm" && J.value ? `${te} · ${t.t("悬停本人发言可补全、修改，或标「这段不是我」")}` : x.value ? `${te} · ${t.t("发言人认错了：悬停段落可改发言人")}` : v.value ? `${te} · ${t.t("纪要已定稿；发现错字可悬停段落修改")}` : _.value ? `${te} · ${t.t("纪要已定稿")}` : te;
    });
    function W(M) {
      return D.value.get(M)?.speakerLabel || "";
    }
    function B(M) {
      return vt(l.detail, W(M));
    }
    function K(M) {
      return wl(l.detail, W(M));
    }
    const ae = e.computed(() => l.detail.projectStatus === "active");
    function re(M) {
      return ae.value && w.value.status === "pending_confirm" && !!J.value && le(M);
    }
    function de(M) {
      const te = D.value.get(M)?.disputed;
      return !!te && te.by === R.value;
    }
    function be(M) {
      return x.value && !!D.value.get(M)?.disputed;
    }
    function he(M) {
      return U(M) || y(M) || x.value || re(M) || be(M);
    }
    function le(M) {
      return tt(l.detail, W(M), R.value);
    }
    function oe(M) {
      return L.value.get(M) || [];
    }
    function O(M) {
      return g.value.has(M);
    }
    function X(M) {
      const te = new Set(g.value);
      te.has(M) ? te.delete(M) : te.add(M), g.value = te;
    }
    function U(M) {
      return j.value || v.value ? !0 : w.value.status !== "pending_confirm" || l.detail.projectStatus !== "active" ? !1 : l.detail.my.isHost || le(M);
    }
    function y(M) {
      if (!j.value) return !1;
      const te = Qe(w.value, W(M));
      return !!te && w.value.confirmations.some((Z) => Z.personId === te);
    }
    function T(M) {
      return {
        class: ["mm-seg", {
          own: le(M),
          hoverable: he(M),
          hl: l.anchor === M,
          editing: f.value === M || c.value === M || b.value === M,
          ignored: Dl(w.value, W(M)),
          disputed: !!D.value.get(M)?.disputed
        }],
        "data-seg": M,
        "data-test": `mm-seg-${M}`
      };
    }
    function P(M) {
      return i.value.has(M);
    }
    function ie(M) {
      const te = new Set(i.value);
      te.has(M) ? te.delete(M) : te.add(M), i.value = te;
    }
    const ve = e.ref(""), ye = e.ref(""), Ve = /* @__PURE__ */ new Map();
    let ce = null, Ne = 0, Be = !1;
    function we() {
      Ne++, ce?.pause(), ve.value = "", ye.value = "";
    }
    function Oe(M) {
      return ye.value === M ? "ri-loader-4-line spin" : ve.value === M ? "ri-pause-fill" : "ri-play-fill";
    }
    async function F(M) {
      if (ve.value === M && ce) {
        we();
        return;
      }
      we();
      const te = Ne;
      ye.value = M, V.value = "";
      try {
        const Z = D.value.get(M), Q = `${w.value.id}:${M}:${Z ? `${Z.start}:${Z.end}` : ""}`;
        let pe = Ve.get(Q);
        if (!pe) {
          const Tt = await ee("meeting.segment.audio", { id: w.value.id, segmentId: M });
          if (Be || te !== Ne) return;
          if (pe = Tt?.dataUrl || "", !pe) throw new Error(t.t("这段没有可播放的原声"));
          Ve.size >= 30 && Ve.delete(Ve.keys().next().value), Ve.set(Q, pe);
        }
        if (Be || te !== Ne) return;
        if (ce || (ce = new Audio(), ce.onended = () => {
          ve.value = "";
        }), ce.src = pe, await ce.play(), Be || te !== Ne) {
          ce.pause();
          return;
        }
        ve.value = M;
      } catch (Z) {
        !Be && te === Ne && (V.value = ne.errorMessage(Z));
      } finally {
        !Be && te === Ne && (ye.value = "");
      }
    }
    e.onBeforeUnmount(() => {
      Be = !0, we(), ce = null;
    }), e.watch(
      [() => w.value.id, () => w.value.status, () => R.value || "", () => l.detail.my.isHost, () => J.value?.status || "", () => S.value > 0],
      ([M, te, Z], Q) => {
        o.value = Cl(l.detail, R.value) ? "mine" : "all", !Q || Q[0] !== M || Q[2] !== Z ? (g.value = /* @__PURE__ */ new Set(), f.value = "", c.value = "", b.value = "", Q && Q[0] !== M && we()) : Q[1] !== te && (f.value = "", c.value = "", b.value = "");
      },
      { immediate: !0 }
    ), e.watch([() => h.value.map((M) => M.id).join("|"), o], () => {
      if (o.value === "mine") {
        i.value = new Set(h.value.map((Z) => Z.id));
        return;
      }
      const M = h.value[0]?.id, te = new Set([...i.value].filter((Z) => h.value.some((Q) => Q.id === Z)));
      !te.size && M && te.add(M), i.value = te;
    }, { immediate: !0 }), e.watch([() => l.anchor, () => l.anchorSeq], async () => {
      const M = l.anchor;
      if (!M || !D.value.has(M)) return;
      o.value === "mine" && !le(M) && (o.value = "all");
      const te = h.value.find((pe) => pe.segmentIds.includes(M));
      te && !i.value.has(te.id) && (i.value = /* @__PURE__ */ new Set([...i.value, te.id])), await e.nextTick();
      const Z = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(M) : M.replace(/["\\]/g, "\\$&");
      document.querySelector(`[data-seg="${Z}"]`)?.scrollIntoView?.({ block: "center", behavior: "smooth" });
    }, { immediate: !0 });
    async function q() {
      if (!r.value) {
        r.value = !0, V.value = "";
        try {
          const M = await ee("meeting.exportAudio", { id: w.value.id });
          M && N.success(t.t("已导出：{name}", { name: M.name }));
        } catch (M) {
          V.value = ne.errorMessage(M), N.error(ne.errorMessage(M));
        } finally {
          r.value = !1;
        }
      }
    }
    function Y(M) {
      f.value = "", c.value = "", b.value = M;
    }
    function ke(M) {
      b.value = "", M && d("changed");
    }
    function $e(M) {
      b.value = "", c.value = "", f.value = M, k.value = D.value.get(M)?.text || "";
    }
    function We(M) {
      f.value = "", b.value = "", c.value = M, E.value = "";
    }
    async function I(M) {
      const te = k.value.trim();
      if (!(!te || p.value)) {
        p.value = !0, V.value = "";
        try {
          await ee("meeting.segment.edit", { id: w.value.id, segmentId: M, text: te }), f.value = "", d("changed");
        } catch (Z) {
          V.value = ne.errorMessage(Z);
        } finally {
          p.value = !1;
        }
      }
    }
    async function G(M) {
      if (p.value) return;
      const te = de(M);
      let Z = "";
      if (!te) {
        const Q = await s.prompt({
          title: t.t("这段不是我说的"),
          message: t.t("这段不是你说的？会退回给主持人改发言人，处理前不算进你的确认。可以写一句说明（可不填）："),
          confirmLabel: t.t("退回主持人")
        });
        if (Q === null) return;
        Z = Q.trim();
      }
      p.value = !0, V.value = "";
      try {
        await ee("meeting.segment.dispute", { id: w.value.id, segmentId: M, ...te ? { withdraw: !0 } : { note: Z } }), N.success(te ? t.t("已撤回") : t.t("已退回主持人处理")), d("changed");
      } catch (Q) {
        V.value = ne.errorMessage(Q);
      } finally {
        p.value = !1;
      }
    }
    async function se(M) {
      if (p.value) return;
      const te = Qe(w.value, W(M)), Z = te && l.detail.names[te]?.name || "";
      if (window.confirm(t.t("核实过了，这段就是 {name} 说的？{name} 需要重新确认本人发言。", { name: Z }))) {
        p.value = !0, V.value = "";
        try {
          await ee("meeting.segment.dispute.keep", { id: w.value.id, segmentId: M }), d("changed");
        } catch (Q) {
          V.value = ne.errorMessage(Q);
        } finally {
          p.value = !1;
        }
      }
    }
    async function fe(M) {
      const te = Qe(w.value, W(M));
      if (!te || p.value) return;
      const Z = l.detail.names[te]?.name || "";
      if (window.confirm(t.t("把这段退回给 {name} 重新确认？只有 {name} 需要重新确认。", { name: Z }))) {
        p.value = !0, V.value = "";
        try {
          await ee("meeting.review.return", { id: w.value.id, personId: te, note: E.value.trim() }), c.value = "", d("changed");
        } catch (Q) {
          V.value = ne.errorMessage(Q);
        } finally {
          p.value = !1;
        }
      }
    }
    return (M, te) => (e.openBlock(), e.createElementBlock("section", qs, [
      e.createElementVNode("div", Ks, [
        e.createElementVNode("div", Hs, [
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: a.value === "topic" }),
            "aria-selected": a.value === "topic",
            "data-test": "mm-minutes-topic",
            onClick: te[0] || (te[0] = (Z) => a.value = "topic")
          }, e.toDisplayString(M.$t("按议题")), 11, Ws),
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: a.value === "timeline" }),
            "aria-selected": a.value === "timeline",
            "data-test": "mm-minutes-timeline",
            onClick: te[1] || (te[1] = (Z) => a.value = "timeline")
          }, e.toDisplayString(M.$t("按时间线")), 11, Gs)
        ]),
        S.value > 0 ? (e.openBlock(), e.createElementBlock("div", Ys, [
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: o.value === "mine" }),
            "aria-selected": o.value === "mine",
            "data-test": "mm-minutes-mine",
            onClick: te[2] || (te[2] = (Z) => o.value = "mine")
          }, e.toDisplayString(M.$t("我的发言 {n}", { n: S.value })), 11, Js),
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: o.value === "all" }),
            "aria-selected": o.value === "all",
            "data-test": "mm-minutes-all",
            onClick: te[3] || (te[3] = (Z) => o.value = "all")
          }, e.toDisplayString(M.$t("全部发言")), 11, Qs)
        ])) : e.createCommentVNode("v-if", !0),
        e.createElementVNode(
          "span",
          Zs,
          e.toDisplayString($.value),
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
        m.value ? (e.openBlock(), e.createElementBlock("button", {
          key: 1,
          type: "button",
          class: "ss-btn sm",
          disabled: r.value,
          "data-test": "mm-minutes-export-audio",
          onClick: q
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
            e.toDisplayString(M.$t("导出录音")),
            1
            /* TEXT */
          )
        ], 8, Xs)) : e.createCommentVNode("v-if", !0)
      ]),
      w.value.segments.length ? a.value === "topic" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createCommentVNode(" 按议题 "),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(h.value, (Z) => (e.openBlock(), e.createElementBlock("div", {
              key: Z.id,
              class: e.normalizeClass(["mm-topic", { open: P(Z.id) }]),
              "data-test": `mm-topic-${Z.id}`
            }, [
              e.createElementVNode("button", {
                type: "button",
                class: "mm-topic__head",
                "aria-expanded": P(Z.id),
                onClick: (Q) => ie(Z.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(P(Z.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(Z.id === "__rest" ? Z.title : M.$t("议题{n} · {title}", { n: e.unref(_l)(Z.origIndex), title: Z.title })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("small", null, [
                  e.createTextVNode(
                    e.toDisplayString(M.$t("{n} 段", { n: Z.segmentIds.length })),
                    1
                    /* TEXT */
                  ),
                  !P(Z.id) && Z.speakers.length ? (e.openBlock(), e.createElementBlock(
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
              ], 8, tr),
              P(Z.id) ? (e.openBlock(), e.createElementBlock("div", lr, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(Z.segmentIds, (Q) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: Q },
                    [
                      o.value === "mine" && oe(Q).length ? (e.openBlock(), e.createElementBlock("div", {
                        key: 0,
                        class: "mm-ctx",
                        "data-test": `mm-ctx-${Q}`
                      }, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "mm-ctx__btn",
                          "aria-expanded": O(Q),
                          "data-test": `mm-ctx-toggle-${Q}`,
                          onClick: (pe) => X(Q)
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(O(Q) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(O(Q) ? M.$t("收起前情（{n} 条上文）", { n: oe(Q).length }) : M.$t("展开前情（{n} 条上文）", { n: oe(Q).length })),
                            1
                            /* TEXT */
                          )
                        ], 8, ar),
                        O(Q) ? (e.openBlock(), e.createElementBlock("div", {
                          key: 0,
                          class: "mm-ctx__list",
                          "data-test": `mm-ctx-list-${Q}`
                        }, [
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(oe(Q), (pe) => (e.openBlock(), e.createElementBlock("div", {
                              key: pe.id,
                              class: "mm-ctx__item",
                              "data-test": `mm-ctx-seg-${pe.id}`
                            }, [
                              e.createElementVNode(
                                "span",
                                {
                                  class: "mm-av xs",
                                  style: e.normalizeStyle({ background: e.unref(ge)(B(pe.id)).color })
                                },
                                e.toDisplayString(e.unref(ge)(B(pe.id)).text),
                                5
                                /* TEXT, STYLE */
                              ),
                              e.createElementVNode("div", rr, [
                                e.createElementVNode("div", ir, [
                                  e.createElementVNode(
                                    "span",
                                    cr,
                                    e.toDisplayString(B(pe.id)),
                                    1
                                    /* TEXT */
                                  ),
                                  m.value ? (e.openBlock(), e.createElementBlock("button", {
                                    key: 0,
                                    type: "button",
                                    class: e.normalizeClass(["mm-play", { on: ve.value === pe.id }]),
                                    title: ve.value === pe.id ? M.$t("暂停") : M.$t("播放这段原声"),
                                    "data-test": `mm-ctx-play-${pe.id}`,
                                    onClick: (Tt) => F(pe.id)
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
                                      e.toDisplayString(e.unref(Pe)(pe.start)),
                                      1
                                      /* TEXT */
                                    )
                                  ], 10, dr)) : (e.openBlock(), e.createElementBlock(
                                    "time",
                                    mr,
                                    e.toDisplayString(e.unref(Pe)(pe.start)),
                                    1
                                    /* TEXT */
                                  ))
                                ]),
                                e.createElementVNode(
                                  "p",
                                  ur,
                                  e.toDisplayString(pe.text),
                                  1
                                  /* TEXT */
                                )
                              ])
                            ], 8, sr))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ], 8, or)) : e.createCommentVNode("v-if", !0)
                      ], 8, nr)) : e.createCommentVNode("v-if", !0),
                      D.value.get(Q) ? (e.openBlock(), e.createElementBlock(
                        "div",
                        e.mergeProps({
                          key: 1,
                          ref_for: !0
                        }, T(Q)),
                        [
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(ge)(B(Q)).color })
                            },
                            e.toDisplayString(e.unref(ge)(B(Q)).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode("div", pr, [
                            e.createElementVNode("div", vr, [
                              e.createElementVNode(
                                "span",
                                kr,
                                e.toDisplayString(B(Q)),
                                1
                                /* TEXT */
                              ),
                              K(Q) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                yr,
                                e.toDisplayString(K(Q)),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              m.value ? (e.openBlock(), e.createElementBlock("button", {
                                key: 1,
                                type: "button",
                                class: e.normalizeClass(["mm-play", { on: ve.value === Q }]),
                                title: ve.value === Q ? M.$t("暂停") : M.$t("播放这段原声"),
                                "data-test": `mm-seg-play-${Q}`,
                                onClick: (pe) => F(Q)
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(Oe(Q))
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createElementVNode(
                                  "time",
                                  null,
                                  e.toDisplayString(e.unref(Pe)(D.value.get(Q).start)),
                                  1
                                  /* TEXT */
                                )
                              ], 10, gr)) : (e.openBlock(), e.createElementBlock(
                                "time",
                                fr,
                                e.toDisplayString(e.unref(Pe)(D.value.get(Q).start)),
                                1
                                /* TEXT */
                              )),
                              le(Q) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Nr,
                                e.toDisplayString(M.$t("本人")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              D.value.get(Q).originalText !== void 0 && D.value.get(Q).originalText !== D.value.get(Q).text ? (e.openBlock(), e.createElementBlock("span", {
                                key: 4,
                                class: "mm-mini",
                                title: M.$t("原文：{t}", { t: D.value.get(Q).originalText || "" })
                              }, e.toDisplayString(M.$t("已修改")), 9, Er)) : e.createCommentVNode("v-if", !0),
                              D.value.get(Q).originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                                key: 5,
                                class: "mm-mini",
                                title: M.$t("识别时是 {l}", { l: D.value.get(Q).originalSpeakerLabel })
                              }, e.toDisplayString(M.$t("已改发言人")), 9, Vr)) : e.createCommentVNode("v-if", !0),
                              D.value.get(Q).disputed ? (e.openBlock(), e.createElementBlock("span", {
                                key: 6,
                                class: "mm-mini warn",
                                title: D.value.get(Q).disputed.note || "",
                                "data-test": `mm-seg-disputed-${Q}`
                              }, e.toDisplayString(M.$t("发言人说不是本人")), 9, $r)) : e.createCommentVNode("v-if", !0)
                            ]),
                            b.value === Q && x.value ? (e.openBlock(), e.createBlock(Ut, {
                              key: 0,
                              detail: n.detail,
                              "segment-id": Q,
                              onDone: ke
                            }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                            f.value === Q && U(Q) ? (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              { key: 1 },
                              [
                                e.withDirectives(e.createElementVNode("textarea", {
                                  "onUpdate:modelValue": te[4] || (te[4] = (pe) => k.value = pe),
                                  class: "mm-seg__edit",
                                  rows: "3",
                                  "data-test": `mm-seg-edit-${Q}`
                                }, null, 8, br), [
                                  [e.vModelText, k.value]
                                ]),
                                e.createElementVNode("div", hr, [
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "ss-btn sm primary",
                                    disabled: p.value || !k.value.trim(),
                                    "data-test": `mm-seg-save-${Q}`,
                                    onClick: (pe) => I(Q)
                                  }, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass(p.value ? "ri-loader-4-line spin" : "ri-check-line")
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
                                  ], 8, _r),
                                  e.createElementVNode(
                                    "button",
                                    {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: te[5] || (te[5] = (pe) => f.value = "")
                                    },
                                    e.toDisplayString(M.$t("取消")),
                                    1
                                    /* TEXT */
                                  )
                                ])
                              ],
                              64
                              /* STABLE_FRAGMENT */
                            )) : (e.openBlock(), e.createElementBlock(
                              "p",
                              Br,
                              e.toDisplayString(D.value.get(Q).text),
                              1
                              /* TEXT */
                            )),
                            c.value === Q && y(Q) ? (e.openBlock(), e.createElementBlock("div", Sr, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": te[6] || (te[6] = (pe) => E.value = pe),
                                type: "text",
                                placeholder: M.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                                "data-test": `mm-seg-return-note-${Q}`
                              }, null, 8, Dr), [
                                [e.vModelText, E.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm danger",
                                disabled: p.value,
                                "data-test": `mm-seg-return-ok-${Q}`,
                                onClick: (pe) => fe(Q)
                              }, e.toDisplayString(M.$t("确认退回")), 9, wr),
                              e.createElementVNode(
                                "button",
                                {
                                  type: "button",
                                  class: "ss-link",
                                  onClick: te[7] || (te[7] = (pe) => c.value = "")
                                },
                                e.toDisplayString(M.$t("取消")),
                                1
                                /* TEXT */
                              )
                            ])) : e.createCommentVNode("v-if", !0)
                          ]),
                          f.value !== Q && c.value !== Q && b.value !== Q && he(Q) ? (e.openBlock(), e.createElementBlock("div", Cr, [
                            be(Q) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-keep-${Q}`,
                              onClick: (pe) => se(Q)
                            }, [
                              te[13] || (te[13] = e.createElementVNode(
                                "i",
                                { class: "ri-user-follow-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(M.$t("确认就是本人")),
                                1
                                /* TEXT */
                              )
                            ], 8, Tr)) : e.createCommentVNode("v-if", !0),
                            x.value ? (e.openBlock(), e.createElementBlock("button", {
                              key: 1,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-move-${Q}`,
                              onClick: (pe) => Y(Q)
                            }, [
                              te[14] || (te[14] = e.createElementVNode(
                                "i",
                                { class: "ri-user-shared-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(M.$t("改发言人")),
                                1
                                /* TEXT */
                              )
                            ], 8, Ir)) : e.createCommentVNode("v-if", !0),
                            U(Q) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 2,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-modify-${Q}`,
                              onClick: (pe) => $e(Q)
                            }, [
                              te[15] || (te[15] = e.createElementVNode(
                                "i",
                                { class: "ri-pencil-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(M.$t("修改")),
                                1
                                /* TEXT */
                              )
                            ], 8, Mr)) : e.createCommentVNode("v-if", !0),
                            re(Q) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 3,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-dispute-${Q}`,
                              onClick: (pe) => G(Q)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(de(Q) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(de(Q) ? M.$t("撤回「不是我」") : M.$t("这段不是我")),
                                1
                                /* TEXT */
                              )
                            ], 8, Ar)) : e.createCommentVNode("v-if", !0),
                            y(Q) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 4,
                              type: "button",
                              class: "mm-op danger",
                              "data-test": `mm-seg-return-${Q}`,
                              onClick: (pe) => We(Q)
                            }, e.toDisplayString(M.$t("退回给发言人")), 9, jr)) : e.createCommentVNode("v-if", !0)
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
            ], 10, er))),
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
          e.createElementVNode("div", zr, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(A.value, (Z) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: Z.id
                },
                [
                  o.value === "mine" && oe(Z.id).length ? (e.openBlock(), e.createElementBlock("div", {
                    key: 0,
                    class: "mm-ctx",
                    "data-test": `mm-ctx-${Z.id}`
                  }, [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "mm-ctx__btn",
                      "aria-expanded": O(Z.id),
                      "data-test": `mm-ctx-toggle-${Z.id}`,
                      onClick: (Q) => X(Z.id)
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(O(Z.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(O(Z.id) ? M.$t("收起前情（{n} 条上文）", { n: oe(Z.id).length }) : M.$t("展开前情（{n} 条上文）", { n: oe(Z.id).length })),
                        1
                        /* TEXT */
                      )
                    ], 8, Fr),
                    O(Z.id) ? (e.openBlock(), e.createElementBlock("div", {
                      key: 0,
                      class: "mm-ctx__list",
                      "data-test": `mm-ctx-list-${Z.id}`
                    }, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(oe(Z.id), (Q) => (e.openBlock(), e.createElementBlock("div", {
                          key: Q.id,
                          class: "mm-ctx__item",
                          "data-test": `mm-ctx-seg-${Q.id}`
                        }, [
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av xs",
                              style: e.normalizeStyle({ background: e.unref(ge)(B(Q.id)).color })
                            },
                            e.toDisplayString(e.unref(ge)(B(Q.id)).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode("div", Or, [
                            e.createElementVNode("div", Rr, [
                              e.createElementVNode(
                                "span",
                                qr,
                                e.toDisplayString(B(Q.id)),
                                1
                                /* TEXT */
                              ),
                              m.value ? (e.openBlock(), e.createElementBlock("button", {
                                key: 0,
                                type: "button",
                                class: e.normalizeClass(["mm-play", { on: ve.value === Q.id }]),
                                title: ve.value === Q.id ? M.$t("暂停") : M.$t("播放这段原声"),
                                "data-test": `mm-ctx-play-${Q.id}`,
                                onClick: (pe) => F(Q.id)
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
                                  e.toDisplayString(e.unref(Pe)(Q.start)),
                                  1
                                  /* TEXT */
                                )
                              ], 10, Kr)) : (e.openBlock(), e.createElementBlock(
                                "time",
                                Hr,
                                e.toDisplayString(e.unref(Pe)(Q.start)),
                                1
                                /* TEXT */
                              ))
                            ]),
                            e.createElementVNode(
                              "p",
                              Wr,
                              e.toDisplayString(Q.text),
                              1
                              /* TEXT */
                            )
                          ])
                        ], 8, Ur))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ], 8, Pr)) : e.createCommentVNode("v-if", !0)
                  ], 8, Lr)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode(
                    "div",
                    e.mergeProps({ ref_for: !0 }, T(Z.id)),
                    [
                      e.createElementVNode(
                        "span",
                        {
                          class: "mm-av",
                          style: e.normalizeStyle({ background: e.unref(ge)(B(Z.id)).color })
                        },
                        e.toDisplayString(e.unref(ge)(B(Z.id)).text),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode("div", Gr, [
                        e.createElementVNode("div", Yr, [
                          e.createElementVNode(
                            "span",
                            Jr,
                            e.toDisplayString(B(Z.id)),
                            1
                            /* TEXT */
                          ),
                          K(Z.id) ? (e.openBlock(), e.createElementBlock(
                            "span",
                            Qr,
                            e.toDisplayString(K(Z.id)),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          m.value ? (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: e.normalizeClass(["mm-play", { on: ve.value === Z.id }]),
                            title: ve.value === Z.id ? M.$t("暂停") : M.$t("播放这段原声"),
                            "data-test": `mm-seg-play-${Z.id}`,
                            onClick: (Q) => F(Z.id)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(Oe(Z.id))
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createElementVNode(
                              "time",
                              null,
                              e.toDisplayString(e.unref(Pe)(Z.start)),
                              1
                              /* TEXT */
                            )
                          ], 10, Zr)) : (e.openBlock(), e.createElementBlock(
                            "time",
                            Xr,
                            e.toDisplayString(e.unref(Pe)(Z.start)),
                            1
                            /* TEXT */
                          )),
                          le(Z.id) ? (e.openBlock(), e.createElementBlock(
                            "span",
                            xr,
                            e.toDisplayString(M.$t("本人")),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          Z.originalText !== void 0 && Z.originalText !== Z.text ? (e.openBlock(), e.createElementBlock("span", {
                            key: 4,
                            class: "mm-mini",
                            title: M.$t("原文：{t}", { t: Z.originalText || "" })
                          }, e.toDisplayString(M.$t("已修改")), 9, ei)) : e.createCommentVNode("v-if", !0),
                          Z.originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                            key: 5,
                            class: "mm-mini",
                            title: M.$t("识别时是 {l}", { l: Z.originalSpeakerLabel })
                          }, e.toDisplayString(M.$t("已改发言人")), 9, ti)) : e.createCommentVNode("v-if", !0),
                          Z.disputed ? (e.openBlock(), e.createElementBlock("span", {
                            key: 6,
                            class: "mm-mini warn",
                            title: Z.disputed.note || "",
                            "data-test": `mm-seg-disputed-${Z.id}`
                          }, e.toDisplayString(M.$t("发言人说不是本人")), 9, li)) : e.createCommentVNode("v-if", !0)
                        ]),
                        b.value === Z.id && x.value ? (e.openBlock(), e.createBlock(Ut, {
                          key: 0,
                          detail: n.detail,
                          "segment-id": Z.id,
                          onDone: ke
                        }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                        f.value === Z.id && U(Z.id) ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 1 },
                          [
                            e.withDirectives(e.createElementVNode("textarea", {
                              "onUpdate:modelValue": te[8] || (te[8] = (Q) => k.value = Q),
                              class: "mm-seg__edit",
                              rows: "3",
                              "data-test": `mm-seg-edit-${Z.id}`
                            }, null, 8, ni), [
                              [e.vModelText, k.value]
                            ]),
                            e.createElementVNode("div", ai, [
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm primary",
                                disabled: p.value || !k.value.trim(),
                                "data-test": `mm-seg-save-${Z.id}`,
                                onClick: (Q) => I(Z.id)
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(p.value ? "ri-loader-4-line spin" : "ri-check-line")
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
                              ], 8, oi),
                              e.createElementVNode(
                                "button",
                                {
                                  type: "button",
                                  class: "ss-link",
                                  onClick: te[9] || (te[9] = (Q) => f.value = "")
                                },
                                e.toDisplayString(M.$t("取消")),
                                1
                                /* TEXT */
                              )
                            ])
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : (e.openBlock(), e.createElementBlock(
                          "p",
                          si,
                          e.toDisplayString(Z.text),
                          1
                          /* TEXT */
                        )),
                        c.value === Z.id && y(Z.id) ? (e.openBlock(), e.createElementBlock("div", ri, [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": te[10] || (te[10] = (Q) => E.value = Q),
                            type: "text",
                            placeholder: M.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                            "data-test": `mm-seg-return-note-${Z.id}`
                          }, null, 8, ii), [
                            [e.vModelText, E.value]
                          ]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm danger",
                            disabled: p.value,
                            "data-test": `mm-seg-return-ok-${Z.id}`,
                            onClick: (Q) => fe(Z.id)
                          }, e.toDisplayString(M.$t("确认退回")), 9, ci),
                          e.createElementVNode(
                            "button",
                            {
                              type: "button",
                              class: "ss-link",
                              onClick: te[11] || (te[11] = (Q) => c.value = "")
                            },
                            e.toDisplayString(M.$t("取消")),
                            1
                            /* TEXT */
                          )
                        ])) : e.createCommentVNode("v-if", !0)
                      ]),
                      f.value !== Z.id && c.value !== Z.id && b.value !== Z.id && he(Z.id) ? (e.openBlock(), e.createElementBlock("div", di, [
                        be(Z.id) ? (e.openBlock(), e.createElementBlock("button", {
                          key: 0,
                          type: "button",
                          class: "mm-op",
                          "data-test": `mm-seg-keep-${Z.id}`,
                          onClick: (Q) => se(Z.id)
                        }, [
                          te[16] || (te[16] = e.createElementVNode(
                            "i",
                            { class: "ri-user-follow-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(M.$t("确认就是本人")),
                            1
                            /* TEXT */
                          )
                        ], 8, mi)) : e.createCommentVNode("v-if", !0),
                        x.value ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "mm-op",
                          "data-test": `mm-seg-move-${Z.id}`,
                          onClick: (Q) => Y(Z.id)
                        }, [
                          te[17] || (te[17] = e.createElementVNode(
                            "i",
                            { class: "ri-user-shared-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(M.$t("改发言人")),
                            1
                            /* TEXT */
                          )
                        ], 8, ui)) : e.createCommentVNode("v-if", !0),
                        U(Z.id) ? (e.openBlock(), e.createElementBlock("button", {
                          key: 2,
                          type: "button",
                          class: "mm-op",
                          "data-test": `mm-seg-modify-${Z.id}`,
                          onClick: (Q) => $e(Z.id)
                        }, [
                          te[18] || (te[18] = e.createElementVNode(
                            "i",
                            { class: "ri-pencil-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(M.$t("修改")),
                            1
                            /* TEXT */
                          )
                        ], 8, pi)) : e.createCommentVNode("v-if", !0),
                        re(Z.id) ? (e.openBlock(), e.createElementBlock("button", {
                          key: 3,
                          type: "button",
                          class: "mm-op",
                          "data-test": `mm-seg-dispute-${Z.id}`,
                          onClick: (Q) => G(Z.id)
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(de(Z.id) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createTextVNode(
                            e.toDisplayString(de(Z.id) ? M.$t("撤回「不是我」") : M.$t("这段不是我")),
                            1
                            /* TEXT */
                          )
                        ], 8, vi)) : e.createCommentVNode("v-if", !0),
                        y(Z.id) ? (e.openBlock(), e.createElementBlock("button", {
                          key: 4,
                          type: "button",
                          class: "mm-op danger",
                          "data-test": `mm-seg-return-${Z.id}`,
                          onClick: (Q) => We(Z.id)
                        }, e.toDisplayString(M.$t("退回给发言人")), 9, ki)) : e.createCommentVNode("v-if", !0)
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
        xs,
        e.toDisplayString(M.$t("还没有纪要内容：上传会议文件、处理完成后在这里按议题整理")),
        1
        /* TEXT */
      )),
      V.value ? (e.openBlock(), e.createElementBlock("p", yi, [
        te[19] || (te[19] = e.createElementVNode(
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
}), fi = /* @__PURE__ */ ue(gi, [["__scopeId", "data-v-19373feb"]]), kt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/markdown.ts"];
if (!kt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/markdown.ts");
kt.default;
const Ni = {
  class: "mm-plan",
  "data-test": "mm-plan"
}, Ei = {
  key: 0,
  class: "mm-plan__empty"
}, Vi = { class: "mm-plan__head" }, $i = { class: "ss-muted" }, bi = {
  key: 0,
  class: "ss-chip ok"
}, hi = {
  key: 0,
  class: "mm-plan__owner",
  "data-test": "mm-plan-owner"
}, _i = ["disabled"], Bi = {
  key: 1,
  class: "ss-note"
}, Si = {
  key: 2,
  class: "ss-note"
}, Di = { class: "mm-plan__summary" }, wi = { class: "mm-plan__sumhead" }, Ci = ["innerHTML"], Ti = {
  key: 2,
  class: "ss-muted"
}, Ii = { class: "mm-plan__sumhead" }, Mi = { class: "ss-muted" }, Ai = { class: "ss-table-wrap" }, ji = {
  key: 0,
  class: "c-del"
}, zi = { key: 0 }, Li = ["data-test"], Fi = { class: "num" }, Pi = ["onUpdate:modelValue"], Ui = { value: "" }, Oi = ["value"], Ri = { key: 1 }, qi = { class: "wrap" }, Ki = ["onUpdate:modelValue", "placeholder"], Hi = { key: 1 }, Wi = {
  key: 2,
  class: "mm-plan__from"
}, Gi = { class: "wrap" }, Yi = ["onUpdate:modelValue", "placeholder"], Ji = { key: 1 }, Qi = ["onUpdate:modelValue", "data-test"], Zi = { key: 1 }, Xi = {
  key: 2,
  class: "mm-plan__warn"
}, xi = { class: "mm-plan__to" }, ec = {
  key: 0,
  class: "mm-plan__warn"
}, tc = { key: 0 }, lc = ["title"], nc = { key: 2 }, ac = { key: 0 }, oc = ["title", "onClick"], sc = { key: 0 }, rc = ["colspan"], ic = {
  key: 3,
  class: "mm-plan__problems"
}, cc = {
  key: 4,
  class: "ss-actions"
}, dc = ["disabled"], mc = ["disabled"], uc = ["disabled"], pc = {
  key: 2,
  class: "ss-note danger"
}, vc = /* @__PURE__ */ e.defineComponent({
  __name: "PlanPanel",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(n, { emit: u }) {
    const l = n, d = u, N = Ee.useNotificationStore(), s = e.ref({ depts: [], people: [] }), a = e.ref([]), o = e.ref(""), i = e.ref(!1), g = e.ref(!1), f = e.ref(!1), k = e.ref([]), c = e.ref(""), E = e.ref(""), b = it(Date.now()), p = e.computed(() => l.detail.meeting), r = e.computed(() => p.value.plan), V = e.computed(() => p.value.status === "plan_confirm" && l.detail.my.isPlanOwner), w = e.computed(() => l.detail.my.isHost && (p.value.status === "pending_owner" || p.value.status === "plan_confirm"));
    function R(B) {
      return l.detail.names[B]?.name || s.value.people.find((K) => K.id === B)?.name || B;
    }
    function D(B) {
      return s.value.depts.find((K) => K.id === B)?.name || B || "-";
    }
    function z(B) {
      const K = s.value.depts.find((re) => re.id === B)?.leaderIds?.[0], ae = K ? s.value.people.find((re) => re.id === K) : void 0;
      return ae && !ae.left ? ae.name : "";
    }
    function C(B) {
      return B ? s.value.people.filter((K) => K.deptId === B && !K.left).map((K) => K.id) : [];
    }
    function J(B) {
      return B.assigneeId ? R(B.assigneeId) : z(B.deptId);
    }
    function S(B, K) {
      K ? B.assigneeId = K : delete B.assigneeId, i.value = !0;
    }
    function L(B) {
      return B ? p.value.decisions.findIndex((K) => K.id === B) + 1 : 0;
    }
    function h() {
      a.value = (r.value?.items || []).map((B) => ({ ...B })), o.value = r.value?.summary || "", i.value = !1, g.value = !1, f.value = !1;
    }
    e.watch(r, () => {
      i.value || h();
    }, { immediate: !0, deep: !0 });
    const A = e.computed(() => {
      const B = r.value;
      return B ? B.ownerIds?.length ? B.ownerIds : B.ownerId ? [B.ownerId] : [] : [];
    }), j = e.computed(() => A.value.map((B) => R(B)).filter(Boolean).join(t.t("、"))), x = e.computed(() => k.value.length === A.value.length && k.value.every((B) => A.value.includes(B)));
    e.watch(() => A.value.join(","), () => {
      k.value = [...A.value];
    }, { immediate: !0 });
    const H = e.computed(() => {
      const B = [];
      return a.value.length || B.push(t.t("至少保留一项任务")), a.value.forEach((K, ae) => {
        const re = ae + 1;
        K.deptId || B.push(t.t("第 {n} 项没有选责任部门", { n: re })), K.title.trim() || B.push(t.t("第 {n} 项没有填执行事项", { n: re })), /^\d{4}-\d{2}-\d{2}$/.test(K.due || "") || B.push(t.t("第 {n} 项没有设完成时间", { n: re })), K.deptId && !K.assigneeId && s.value.depts.length && !z(K.deptId) && B.push(t.t("第 {n} 项的部门没有负责人，请在「下发给」里选人", { n: re }));
      }), B;
    });
    function _() {
      a.value.push({ id: `new-${Date.now().toString(36)}-${a.value.length}`, deptId: "", title: "", standard: "", due: "" }), i.value = !0;
    }
    function v(B) {
      a.value.splice(B, 1), i.value = !0;
    }
    async function m() {
      if (!(!k.value.length || c.value)) {
        c.value = "owner", E.value = "";
        try {
          const B = [...k.value];
          await ee("meeting.plan.owner", { id: p.value.id, ownerIds: B }), N.success(t.t("已指定 {name} 为任务负责人，已通知确认方案", { name: B.map((K) => R(K)).join(t.t("、")) })), d("changed");
        } catch (B) {
          E.value = ne.errorMessage(B);
        } finally {
          c.value = "";
        }
      }
    }
    async function $(B = !1) {
      if (f.value = !0, H.value.length)
        return E.value = t.t("还有没填完的任务，先补齐再保存"), !1;
      c.value = "save", E.value = "";
      try {
        return await ee("meeting.plan.save", { id: p.value.id, items: a.value.map((K) => ({ ...K, title: K.title.trim(), standard: K.standard.trim() })), summary: o.value }), i.value = !1, g.value = !1, B || N.success(t.t("方案已保存")), d("changed"), !0;
      } catch (K) {
        return E.value = ne.errorMessage(K), !1;
      } finally {
        c.value = "";
      }
    }
    async function W() {
      if (f.value = !0, H.value.length) {
        E.value = t.t("还有没填完的任务，先补齐再确认");
        return;
      }
      if (window.confirm(t.t("确认后将生成 {n} 项任务，按「下发给」一栏下发，方案不能再改。确定？", { n: a.value.length })) && !(i.value && !await $(!0))) {
        c.value = "confirm", E.value = "";
        try {
          await ee("meeting.plan.confirm", { id: p.value.id }), N.success(t.t("方案已确认，任务已下发")), d("changed");
        } catch (B) {
          E.value = ne.errorMessage(B);
        } finally {
          c.value = "";
        }
      }
    }
    return e.onMounted(async () => {
      try {
        s.value = await qe();
      } catch (B) {
        E.value = ne.errorMessage(B);
      }
    }), (B, K) => (e.openBlock(), e.createElementBlock("section", Ni, [
      r.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("header", Vi, [
            e.createElementVNode(
              "h4",
              null,
              e.toDisplayString(B.$t("AI 执行方案")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              $i,
              e.toDisplayString(B.$t("生成于 {t}", { t: e.unref(je)(r.value.generatedAt) })),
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
                class: e.normalizeClass(["ss-chip", A.value.length ? "brand" : "warn"]),
                "data-test": "mm-plan-owner-chip"
              },
              e.toDisplayString(A.value.length ? B.$t("任务负责人：{name}", { name: j.value }) : B.$t("还没有指定任务负责人")),
              3
              /* TEXT, CLASS */
            ),
            r.value.confirmedAt ? (e.openBlock(), e.createElementBlock(
              "span",
              bi,
              e.toDisplayString(B.$t("{t} 已确认", { t: e.unref(je)(r.value.confirmedAt) })),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createCommentVNode(" 主持人指定任务负责人 "),
          w.value ? (e.openBlock(), e.createElementBlock("div", hi, [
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
              e.toDisplayString(p.value.status === "pending_owner" ? B.$t("指定任务负责人（可多选）：其中任何一位都能确认方案，确认后按部门下发给各部门负责人") : B.$t("更换任务负责人（可多选）")),
              1
              /* TEXT */
            ),
            e.createVNode(lt, {
              values: k.value,
              "onUpdate:values": K[0] || (K[0] = (ae) => k.value = ae),
              multiple: "",
              max: 10,
              class: "mm-plan__owner-pick",
              people: s.value,
              "aria-label": B.$t("任务负责人"),
              "data-test": "mm-plan-owner-select"
            }, null, 8, ["values", "people", "aria-label"]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !k.value.length || x.value || !!c.value,
              "data-test": "mm-plan-owner-save",
              onClick: m
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(c.value === "owner" ? "ri-loader-4-line spin" : "ri-check-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(B.$t("指定")),
                1
                /* TEXT */
              )
            ], 8, _i)
          ])) : p.value.status === "pending_owner" ? (e.openBlock(), e.createElementBlock("p", Bi, [
            K[11] || (K[11] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(B.$t("等待主持人 {name} 指定任务负责人", { name: R(p.value.hostId) })),
              1
              /* TEXT */
            )
          ])) : p.value.status === "plan_confirm" && !n.detail.my.isPlanOwner ? (e.openBlock(), e.createElementBlock("p", Si, [
            K[12] || (K[12] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(B.$t("等待任务负责人 {name} 确认方案", { name: j.value })),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 方案概述 "),
          e.createElementVNode("div", Di, [
            e.createElementVNode("div", wi, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(B.$t("方案概述")),
                1
                /* TEXT */
              ),
              V.value && !g.value ? (e.openBlock(), e.createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: "ss-link",
                  onClick: K[1] || (K[1] = (ae) => g.value = !0)
                },
                e.toDisplayString(B.$t("编辑")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            g.value ? e.withDirectives((e.openBlock(), e.createElementBlock(
              "textarea",
              {
                key: 0,
                "onUpdate:modelValue": K[2] || (K[2] = (ae) => o.value = ae),
                rows: "6",
                class: "mm-plan__textarea",
                onInput: K[3] || (K[3] = (ae) => i.value = !0)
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
                }, null, 8, Ci)
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              "p",
              Ti,
              e.toDisplayString(B.$t("（没有概述）")),
              1
              /* TEXT */
            ))
          ]),
          e.createCommentVNode(" 任务清单 "),
          e.createElementVNode("div", Ii, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(B.$t("任务清单 · {n} 项", { n: a.value.length })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Mi,
              e.toDisplayString(B.$t("每项一个责任部门；「下发给」默认是该部门在通讯录里的第一位负责人，可以改成任何人")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", Ai, [
            e.createElementVNode(
              "table",
              {
                class: e.normalizeClass(["ss-table mm-plan__table", { edit: V.value }])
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
                  V.value ? (e.openBlock(), e.createElementBlock("col", ji)) : e.createCommentVNode("v-if", !0)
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
                      e.toDisplayString(B.$t("责任部门")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(B.$t("执行事项")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(B.$t("交付标准")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(B.$t("完成时间")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(B.$t("下发给")),
                      1
                      /* TEXT */
                    ),
                    V.value ? (e.openBlock(), e.createElementBlock("th", zi)) : e.createCommentVNode("v-if", !0)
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
                        Fi,
                        e.toDisplayString(re + 1),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", null, [
                        V.value ? e.withDirectives((e.openBlock(), e.createElementBlock("select", {
                          key: 0,
                          "onUpdate:modelValue": (de) => ae.deptId = de,
                          onChange: K[4] || (K[4] = (de) => i.value = !0)
                        }, [
                          e.createElementVNode(
                            "option",
                            Ui,
                            e.toDisplayString(B.$t("选择部门")),
                            1
                            /* TEXT */
                          ),
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(s.value.depts, (de) => (e.openBlock(), e.createElementBlock("option", {
                              key: de.id,
                              value: de.id
                            }, e.toDisplayString(de.name), 9, Oi))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ], 40, Pi)), [
                          [e.vModelSelect, ae.deptId]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          Ri,
                          e.toDisplayString(D(ae.deptId)),
                          1
                          /* TEXT */
                        ))
                      ]),
                      e.createElementVNode("td", qi, [
                        V.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (de) => ae.title = de,
                          type: "text",
                          class: "wide",
                          placeholder: B.$t("执行事项"),
                          onInput: K[5] || (K[5] = (de) => i.value = !0)
                        }, null, 40, Ki)), [
                          [e.vModelText, ae.title]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          Hi,
                          e.toDisplayString(ae.title),
                          1
                          /* TEXT */
                        )),
                        L(ae.decisionId) ? (e.openBlock(), e.createElementBlock(
                          "small",
                          Wi,
                          e.toDisplayString(B.$t("来自决议 {n}", { n: L(ae.decisionId) })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("td", Gi, [
                        V.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (de) => ae.standard = de,
                          type: "text",
                          class: "wide",
                          placeholder: B.$t("交付标准"),
                          onInput: K[6] || (K[6] = (de) => i.value = !0)
                        }, null, 40, Yi)), [
                          [e.vModelText, ae.standard]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          Ji,
                          e.toDisplayString(ae.standard || "-"),
                          1
                          /* TEXT */
                        ))
                      ]),
                      e.createElementVNode("td", null, [
                        V.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (de) => ae.due = de,
                          type: "date",
                          "data-test": `mm-plan-due-${re}`,
                          onChange: K[7] || (K[7] = (de) => i.value = !0)
                        }, null, 40, Qi)), [
                          [e.vModelText, ae.due]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          Zi,
                          e.toDisplayString(ae.due || "-"),
                          1
                          /* TEXT */
                        )),
                        ae.due && ae.due < e.unref(b) ? (e.openBlock(), e.createElementBlock(
                          "small",
                          Xi,
                          e.toDisplayString(B.$t("早于今天")),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("td", xi, [
                        V.value ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createCommentVNode(" 不选 = 部门第一负责人（显示在占位里）；部门没设负责人或要交给别人时直接选人 "),
                            e.createVNode(lt, {
                              "model-value": ae.assigneeId || "",
                              people: s.value,
                              pinned: C(ae.deptId),
                              "pinned-label": B.$t("本部门"),
                              placeholder: z(ae.deptId) ? B.$t("默认：{name}", { name: z(ae.deptId) }) : B.$t("选择下发给谁"),
                              "aria-label": B.$t("下发给"),
                              clearable: "",
                              "data-test": `mm-plan-to-${re}`,
                              "onUpdate:modelValue": (de) => S(ae, de)
                            }, null, 8, ["model-value", "people", "pinned", "pinned-label", "placeholder", "aria-label", "data-test", "onUpdate:modelValue"]),
                            ae.deptId && !ae.assigneeId && !z(ae.deptId) && s.value.depts.length ? (e.openBlock(), e.createElementBlock(
                              "small",
                              ec,
                              e.toDisplayString(B.$t("部门没有负责人，请选人")),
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
                            J(ae) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              tc,
                              e.toDisplayString(J(ae)),
                              1
                              /* TEXT */
                            )) : ae.deptId ? (e.openBlock(), e.createElementBlock("span", {
                              key: 1,
                              class: "mm-plan__warn",
                              title: B.$t("企微通讯录里这个部门没有设置负责人，确认后无法下发")
                            }, e.toDisplayString(B.$t("部门没有负责人")), 9, lc)) : (e.openBlock(), e.createElementBlock("span", nc, "-"))
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ]),
                      V.value ? (e.openBlock(), e.createElementBlock("td", ac, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link mm-plan__del",
                          title: B.$t("删除这项任务"),
                          onClick: (de) => v(re)
                        }, [...K[20] || (K[20] = [
                          e.createElementVNode(
                            "i",
                            { class: "ri-delete-bin-line" },
                            null,
                            -1
                            /* CACHED */
                          )
                        ])], 8, oc)
                      ])) : e.createCommentVNode("v-if", !0)
                    ], 8, Li))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  a.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", sc, [
                    e.createElementVNode("td", {
                      colspan: V.value ? 7 : 6,
                      class: "mm-plan__none"
                    }, e.toDisplayString(B.$t("AI 没有从决议里拆出任务")), 9, rc)
                  ]))
                ])
              ],
              2
              /* CLASS */
            )
          ]),
          V.value && H.value.length && f.value ? (e.openBlock(), e.createElementBlock("ul", ic, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(H.value, (ae) => (e.openBlock(), e.createElementBlock(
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
          V.value ? (e.openBlock(), e.createElementBlock("div", cc, [
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm",
              "data-test": "mm-plan-add",
              onClick: _
            }, [
              K[21] || (K[21] = e.createElementVNode(
                "i",
                { class: "ri-add-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(B.$t("添加任务")),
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
            i.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn sm",
              disabled: !!c.value,
              "data-test": "mm-plan-save",
              onClick: K[8] || (K[8] = (ae) => $())
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(c.value === "save" ? "ri-loader-4-line spin" : "ri-save-3-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(B.$t("保存修改")),
                1
                /* TEXT */
              )
            ], 8, dc)) : e.createCommentVNode("v-if", !0),
            i.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-link",
              disabled: !!c.value,
              onClick: h
            }, e.toDisplayString(B.$t("放弃修改")), 9, mc)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: !!c.value,
              "data-test": "mm-plan-confirm",
              onClick: W
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(c.value === "confirm" ? "ri-loader-4-line spin" : "ri-send-plane-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(B.$t("确认方案并下发")),
                1
                /* TEXT */
              )
            ], 8, uc)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        Ei,
        e.toDisplayString(B.$t("纪要定稿后，主持人选择「生成任务」，AI 会在这里按决议事项生成执行方案和任务清单。")),
        1
        /* TEXT */
      )),
      E.value ? (e.openBlock(), e.createElementBlock("p", pc, [
        K[23] || (K[23] = e.createElementVNode(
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
}), kc = /* @__PURE__ */ ue(vc, [["__scopeId", "data-v-63ed3326"]]), yc = {
  class: "mm-dt",
  "data-test": "mm-meeting-detail"
}, gc = {
  key: 0,
  class: "ss-note danger"
}, fc = {
  key: 1,
  class: "ss-note"
}, Nc = {
  class: "mm-dt__sticky",
  "data-test": "mm-meeting-steps"
}, Ec = { class: "mm-dt__titlerow" }, Vc = { class: "mm-steps" }, $c = ["data-test"], bc = {
  key: 0,
  class: "mm-dt__procline"
}, hc = { class: "mm-dt__procbar" }, _c = { class: "mm-dt__info" }, Bc = { key: 0 }, Sc = {
  key: 0,
  class: "ss-note warn"
}, Dc = { class: "mm-banner__icon" }, wc = { class: "mm-banner__text" }, Cc = { key: 0 }, Tc = {
  key: 0,
  class: "mm-banner__ops"
}, Ic = ["disabled", "data-test", "onClick"], Mc = {
  key: 0,
  class: "ri-loader-4-line spin"
}, Ac = {
  key: 2,
  class: "ss-note warn",
  "data-test": "mm-reprocess-restored"
}, jc = {
  key: 3,
  class: "ss-note warn",
  "data-test": "mm-dispute-note"
}, zc = {
  key: 4,
  class: "ss-note warn",
  "data-test": "mm-proxy-note"
}, Lc = {
  key: 5,
  class: "ss-note danger"
}, Fc = {
  class: "mm-dt__tabs",
  role: "tablist"
}, Pc = ["aria-selected", "data-test", "onClick"], Uc = {
  key: 0,
  class: "mm-dt__extra"
}, Oc = { class: "mm-dt__grid" }, Rc = { class: "mm-dt__main" }, qc = {
  key: 0,
  class: "mm-dt__empty"
}, Kc = {
  key: 1,
  class: "ss-table-wrap"
}, Hc = {
  class: "ss-table",
  "data-test": "mm-confirm-table"
}, Wc = { class: "num" }, Gc = ["data-test"], Yc = { class: "mm-person" }, Jc = {
  key: 0,
  class: "ss-chip warn mm-dt__left"
}, Qc = { class: "num" }, Zc = ["title"], Xc = {
  key: 1,
  class: "ss-chip ok"
}, xc = ["title"], ed = {
  key: 3,
  class: "ss-chip warn"
}, td = {
  key: 4,
  class: "mm-dt__note"
}, ld = {
  key: 5,
  class: "mm-dt__note"
}, nd = {
  key: 6,
  class: "mm-dt__proxy"
}, ad = ["disabled", "data-test", "onClick"], od = ["disabled", "data-test", "onClick"], sd = { class: "ss-muted" }, rd = {
  key: 0,
  class: "mm-dt__sub"
}, id = ["disabled"], cd = {
  key: 1,
  class: "mm-dt__empty"
}, dd = {
  key: 2,
  class: "mm-raw",
  "data-test": "mm-transcript"
}, md = { class: "mm-dt__sub" }, ud = ["disabled"], pd = ["disabled"], vd = ["disabled", "title"], kd = {
  key: 0,
  class: "mm-dt__empty"
}, yd = {
  key: 1,
  class: "ss-table-wrap"
}, gd = { class: "ss-table" }, fd = { class: "num" }, Nd = { class: "num" }, Ed = ["disabled", "data-test", "onClick"], Vd = {
  key: 1,
  class: "ss-muted"
}, $d = { class: "mm-dt__sub" }, bd = {
  key: 0,
  class: "ss-muted"
}, hd = ["disabled"], _d = {
  key: 2,
  class: "ss-note danger"
}, Bd = {
  key: 3,
  class: "mm-dt__empty"
}, Sd = {
  key: 4,
  class: "mm-log"
}, Dd = {
  key: 0,
  class: "mm-dt__empty"
}, wd = {
  key: 1,
  class: "mm-tasks",
  "data-test": "mm-meeting-tasks"
}, Cd = ["onClick"], Td = { class: "mm-tasks__main" }, Id = { class: "mm-tasks__bar" }, Md = { class: "mm-tasks__pct" }, Ad = {
  key: 0,
  class: "ss-chip bad"
}, jd = { class: "mm-dt__side" }, zd = { class: "mm-side" }, Ld = { key: 0 }, Fd = { class: "mm-avatars" }, Pd = ["title"], Ud = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingDetail",
  props: {
    meetingId: {},
    focus: {}
  },
  emits: ["changed", "role"],
  setup(n, { expose: u, emit: l }) {
    const d = n, N = l, s = Ee.useNotificationStore(), a = Ae.useDialog(), o = e.ref(null), i = e.ref(""), g = e.ref(""), f = e.ref("minutes"), k = e.ref(""), c = e.ref(0), E = e.ref(null), b = e.ref(Date.now()), p = e.ref(0), r = e.computed(() => o.value?.meeting), V = e.computed(() => me.value?.me?.person?.id), w = e.computed(() => me.value?.settings?.confirmTimeoutHours ?? 24), R = e.computed(() => ml(r.value.status)), D = e.computed(() => St[r.value.status] || "muted"), z = e.computed(() => {
      const y = r.value.status;
      return y === "pending_confirm" && o.value?.confirm.total ? t.t("待确认 {a}/{b}", { a: o.value.confirm.done, b: o.value.confirm.total }) : ut[y];
    }), C = e.computed(() => E.value?.stage || r.value.process?.stage || "extract"), J = e.computed(() => Math.max(0, Math.min(100, Math.round(E.value?.progress ?? r.value.process?.progress ?? 0)))), S = e.computed(() => [...r.value.segments].sort((y, T) => y.start - T.start)), L = e.computed(() => r.value.confirmations.find((y) => y.personId === V.value)), h = e.computed(() => r.value.files.some((y) => (y.kind === "audio" || y.kind === "video") && !!y.path)), A = e.computed(() => !!o.value?.my.isHost && o.value.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review", "failed"].includes(r.value.status) && h.value), j = (y) => y && o.value?.names[y]?.name || "", x = e.computed(() => {
      const y = [...new Set(r.value.files.map((T) => T.kind))].map((T) => jt[T]).join(" / ");
      return y ? `${ft[r.value.source]} ${y}` : ft[r.value.source];
    }), H = e.computed(() => {
      const y = o.value?.confirm;
      return y?.total ? y.done >= y.total ? t.t("均已确认") : t.t("已确认 {a}/{b}", { a: y.done, b: y.total }) : "";
    });
    function _(y) {
      return !!o.value?.my.isHost && o.value.projectStatus === "active" && r.value.status === "pending_confirm" && y.status === "pending" && !!o.value.names[y.personId]?.left;
    }
    const v = e.computed(() => {
      const y = o.value;
      if (!y?.my.isHost || y.projectStatus !== "active" || y.meeting.status !== "pending_confirm") return "";
      const T = y.meeting.confirmations.filter((P) => P.status === "pending" && y.names[P.personId]?.left).map((P) => j(P.personId));
      return T.length ? t.t("{names} 已离职，确认不了本人发言：请在「发言确认」里代为确认或跳过", { names: T.join(t.t("、")) }) : "";
    }), m = e.computed(() => {
      const y = o.value, T = y?.disputes || 0;
      return !T || !y ? "" : y.my.isHost ? t.t("有 {n} 段被发言人标为「不是我」（纪要里标黄的段）：改发言人，或核实后点「确认就是本人」；处理完才能终审", { n: T }) : t.t("有 {n} 段被发言人标为「不是我」，等主持人处理", { n: T });
    }), $ = e.computed(() => {
      const y = o.value?.meeting.process;
      return !y?.restoredAt || o.value?.meeting.status === "processing" ? "" : t.t("上次重新转写没有完成（{why}），已保留原来的结果", { why: y.error || t.t("未知原因") });
    });
    function W(y) {
      return r.value.segments.filter((T) => Qe(r.value, T.speakerLabel) === y).length;
    }
    function B(y) {
      return y.objection ? "warn" : y.status === "done" ? "ok" : y.status === "cancelled" ? "muted" : y.status === "to_accept" ? "brand" : "muted";
    }
    const K = e.computed(() => {
      if (!o.value) return [];
      const y = o.value.confirm, T = [
        { key: "minutes", title: t.t("纪要内容") },
        { key: "confirm", title: t.t("发言确认"), extra: y?.total ? `${y.done}/${y.total}` : "" },
        { key: "transcript", title: t.t("转写原文") },
        { key: "files", title: t.t("文件与处理记录") }
      ];
      return (r.value.plan || ["pending_owner", "plan_confirm", "dispatched"].includes(r.value.status)) && T.push({ key: "plan", title: t.t("执行方案") }), (r.value.status === "dispatched" || o.value?.tasks.length) && T.push({ key: "tasks", title: t.t("关联任务"), extra: o.value?.tasks.length ? String(o.value.tasks.length) : "" }), T;
    });
    e.watch(K, (y) => {
      y.length && !y.some((T) => T.key === f.value) && (f.value = "minutes");
    });
    const ae = e.computed(() => {
      const y = o.value;
      if (!y) return null;
      const T = y.meeting, P = y.my, ie = j(T.hostId), ve = y.projectStatus !== "active", ye = (ce, Ne, Be = "primary") => ve ? [] : [{ key: ce, label: Ne, kind: Be }], Ve = (ce, Ne) => ({ tone: "muted", icon: "ri-time-line", title: ce, desc: Ne, actions: [] });
      switch (T.status) {
        case "pending_upload":
          return P.isHost ? { tone: "warn", icon: "ri-upload-cloud-2-line", title: t.t("上传会议文件，开始转写和整理"), desc: t.t("录音、录屏、文字记录都支持；优先上传录音或录屏，能按声纹自动认出发言人"), actions: ye("pick", t.t("选择文件")) } : Ve(t.t("等待主持人 {name} 上传会议文件", { name: ie }));
        case "processing": {
          const ce = y.queue?.ahead || 0, Ne = P.isHost && y.can?.cancel ? ye("cancel", t.t("取消处理"), "plain") : [];
          return T.process?.queued || ce > 0 ? { tone: "muted", icon: "ri-time-line", title: t.t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, ce) }), desc: t.t("同一时间只处理一场会议，轮到了自动开始"), actions: Ne } : { tone: "brand", icon: "ri-loader-4-line spin", title: t.t("正在处理：{stage}", { stage: Je[C.value] }), desc: t.t("完成后自动通知每位发言人确认本人发言"), actions: Ne };
        }
        case "failed":
          return P.isHost ? { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败"), desc: T.process?.error || "", actions: ye("retry", t.t("重试")) } : { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败，等待主持人 {name} 重试", { name: ie }), desc: T.process?.error || "", actions: [] };
        case "pending_assign": {
          const ce = T.speakers.filter((Ne) => !Ne.personId && !Ne.kind).length;
          return P.isHost ? { tone: "warn", icon: "ri-user-search-line", title: t.t("有 {n} 位发言人没认出来，请先指认", { n: ce }), desc: t.t("试听片段后从参会人里选人；客户、嘉宾标「外部人员」，杂音标「无效」；全部指认完自动进入发言确认"), actions: f.value === "minutes" ? [] : ye("goMinutes", t.t("去指认")) } : Ve(t.t("等待主持人 {name} 指认发言人", { name: ie }));
        }
        case "pending_confirm": {
          const ce = y.confirm;
          if (L.value?.status === "pending") {
            const Ne = T.segments.filter((we) => P.myLabels.includes(we.speakerLabel) || Qe(T, we.speakerLabel) === V.value).length, Be = L.value.returnedAt ? t.t("主持人退回了你的发言：{note}。改完后重新确认。", { note: L.value.returnNote || t.t("（没有写原因）") }) : "";
            return { tone: Be ? "warn" : "brand", icon: "ri-chat-check-line", title: t.t("请核对你的 {n} 段发言", { n: Ne }), desc: Be || t.t("有误的直接在纪要里修改；没问题就点「确认我的发言」"), actions: ye("confirm", t.t("确认我的发言")) };
          }
          return L.value?.status === "confirmed" ? { tone: "ok", icon: "ri-check-double-line", title: t.t("你已确认本人发言"), desc: t.t("其他发言人确认中（{a}/{b}），全部确认后进入主持人终审", { a: ce.done, b: ce.total }), actions: [] } : { tone: "brand", icon: "ri-chat-check-line", title: t.t("发言人确认中 {a}/{b}", { a: ce.done, b: ce.total }), desc: P.isHost ? t.t("全部确认后自动进入你的终审；超时未确认的系统自动催办") : t.t("全部确认后进入主持人终审"), actions: f.value === "confirm" ? [] : [{ key: "goConfirm", label: t.t("查看确认进度"), kind: "soft" }] };
        }
        case "pending_review":
          return P.isHost ? { tone: "brand", icon: "ri-check-line", title: t.t("{n} 位发言人已全部确认，等你终审", { n: y.confirm.total }), desc: t.t("可直接修改任意段落，或把某段退回给指定发言人（只有被退回的人需要重新确认）"), actions: ye("approve", t.t("审核通过")) } : Ve(t.t("发言人已全部确认，等待主持人 {name} 终审", { name: ie }));
        case "finalized":
          return P.isHost ? {
            tone: "ok",
            icon: "ri-file-shield-2-line",
            title: t.t("纪要已定稿，下一步：是否生成任务？"),
            desc: T.decisions.length ? t.t("AI 识别出 {n} 项决议事项；选「生成任务」由 AI 拆成执行方案，再由你指定任务负责人", { n: T.decisions.length }) : t.t("没有识别到决议事项，一般选「无需生成任务」结束会议"),
            actions: ve ? [] : [{ key: "generate", label: t.t("生成任务"), kind: "primary" }, { key: "none", label: t.t("无需生成任务"), kind: "plain" }]
          } : Ve(t.t("纪要已定稿，等待主持人 {name} 选择是否生成任务", { name: ie }));
        case "ended":
          return { tone: "muted", icon: "ri-flag-line", title: t.t("会议已结束（无需生成任务）"), desc: T.finalizedAt ? t.t("纪要于 {t} 定稿", { t: je(T.finalizedAt) }) : "", actions: [] };
        case "pending_owner":
          return P.isHost ? { tone: "brand", icon: "ri-user-star-line", title: t.t("执行方案已生成，请指定任务负责人"), desc: t.t("任务负责人负责确认方案；确认后自动下发给各部门负责人"), actions: f.value === "plan" ? [] : ye("goPlan", t.t("去指定")) } : Ve(t.t("执行方案已生成，等待主持人 {name} 指定任务负责人", { name: ie }));
        case "plan_confirm":
          return P.isPlanOwner ? { tone: "brand", icon: "ri-file-list-3-line", title: t.t("请确认执行方案"), desc: t.t("可以编辑任务、增删、设完成时间；确认后按部门下发给第一负责人"), actions: f.value === "plan" ? [] : ye("goPlan", t.t("去确认方案")) } : Ve(t.t("等待任务负责人 {name} 确认方案", { name: (T.plan?.ownerIds?.length ? T.plan.ownerIds : T.plan?.ownerId ? [T.plan.ownerId] : []).map((ce) => j(ce)).filter(Boolean).join(t.t("、")) }));
        case "dispatched":
          return { tone: "ok", icon: "ri-send-plane-line", title: t.t("已派发 {n} 项任务", { n: y.tasks.length || T.taskIds.length }), desc: t.t("各部门负责人接收后开始执行，进度在「任务」里跟进"), actions: f.value === "tasks" ? [] : [{ key: "goTasks", label: t.t("查看关联任务"), kind: "soft" }] };
        default:
          return null;
      }
    });
    async function re() {
      const y = d.meetingId;
      try {
        const T = await ee("meeting.get", { id: y });
        if (y !== d.meetingId) return;
        o.value = T, i.value = "", T?.meeting?.status !== "processing" && (E.value = null);
      } catch (T) {
        i.value = ne.errorMessage(T);
      }
    }
    function de() {
      re(), N("changed");
    }
    let be = null;
    function he() {
      be && clearTimeout(be), be = setTimeout(() => {
        be = null, re();
      }, 300);
    }
    async function le(y) {
      if (!(!o.value || g.value)) {
        g.value = "exportAudio", i.value = "";
        try {
          const T = await ee("meeting.exportAudio", { id: o.value.meeting.id, ...y ? { fileId: y } : {} });
          T && s.success(t.t("已导出：{name}", { name: T.name }));
        } catch (T) {
          i.value = ne.errorMessage(T), s.error(ne.errorMessage(T));
        } finally {
          g.value = "";
        }
      }
    }
    async function oe(y) {
      if (y === "goPlan") {
        f.value = "plan";
        return;
      }
      if (y === "goTasks") {
        f.value = "tasks";
        return;
      }
      if (y === "goMinutes") {
        f.value = "minutes";
        return;
      }
      if (y === "goConfirm") {
        f.value = "confirm";
        return;
      }
      if (!o.value || g.value) return;
      const T = o.value.meeting.id, P = o.value.my.confirmRev;
      if (!(y === "approve" && !window.confirm(o.value.meeting.minutesStale ? t.t("发言人改过后还没有重新整理纪要，决议和摘要里可能还写着原来的人。仍然审核通过？通过后纪要锁定、不能再改，并通知全部参会人。") : t.t("审核通过后纪要锁定，不能再改，并通知全部参会人。确定通过？"))) && !(y === "none" && !window.confirm(t.t("确定无需生成任务？会议将直接结束。"))) && !(y === "reprocess" && !window.confirm(t.t("用当前的转写模型把这场会议重新转写一遍？成功后发言人识别、确认状态和对纪要的修改都会换成新结果、重新走确认；重转失败或取消会保留现在的结果。"))) && !(y === "cancel" && !window.confirm(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。")))) {
        g.value = y, i.value = "";
        try {
          y === "pick" ? await ee("meeting.pickFiles", { id: T }) && s.success(t.t("文件已上传，开始处理")) : y === "retry" ? await ee("meeting.retry", { id: T }) : y === "reprocess" ? (await ee("meeting.reprocess", { id: T }), s.success(t.t("已开始重新转写"))) : y === "cancel" ? (await ee("meeting.process.cancel", { id: T }), s.success(t.t("已取消处理"))) : y === "confirm" ? (await ee("meeting.confirm", { id: T, ...typeof P == "number" ? { rev: P } : {} }), s.success(t.t("已确认你的发言"))) : y === "approve" ? (await ee("meeting.review.approve", { id: T }), s.success(t.t("纪要已定稿，已通知参会人"))) : y === "generate" ? (await ee("meeting.decide", { id: T, decision: "generate" }), s.success(t.t("执行方案已生成，下一步指定任务负责人")), f.value = "plan") : y === "none" && await ee("meeting.decide", { id: T, decision: "none" }), await re(), N("changed");
        } catch (ie) {
          if (i.value = ne.errorMessage(ie), s.error(ne.errorMessage(ie)), y === "confirm") {
            const ve = ne.errorMessage(ie);
            re().then(() => {
              i.value = ve;
            });
          }
        } finally {
          g.value = "";
        }
      }
    }
    async function O(y, T) {
      if (!o.value || g.value) return;
      const P = j(y), ie = await a.prompt({
        title: T === "skip" ? t.t("跳过确认") : t.t("代为确认"),
        message: T === "skip" ? t.t("跳过 {name} 的确认（已离职）？可以写一句原因（可不填）：", { name: P }) : t.t("代 {name}（已离职）确认发言？请先核对过他的发言。可以写一句说明（可不填）：", { name: P }),
        confirmLabel: T === "skip" ? t.t("跳过") : t.t("代为确认")
      });
      if (ie !== null) {
        g.value = "proxy", i.value = "";
        try {
          await ee("meeting.confirm.proxy", { id: o.value.meeting.id, personId: y, mode: T, note: ie.trim() }), s.success(T === "skip" ? t.t("已跳过 {name}", { name: P }) : t.t("已代 {name} 确认", { name: P })), await re(), N("changed");
        } catch (ve) {
          i.value = ne.errorMessage(ve);
        } finally {
          g.value = "";
        }
      }
    }
    e.watch(() => d.focus?.seq, () => {
      const y = d.focus;
      if (!y) return;
      const T = ["minutes", "confirm", "transcript", "files", "plan", "tasks"];
      y.tab && T.includes(y.tab) && (f.value = y.tab), y.anchor && (T.includes(y.anchor) ? f.value = y.anchor : (f.value = "minutes", k.value = y.anchor, c.value = y.seq));
    }, { immediate: !0 }), e.watch(() => Sl(o.value, V.value), (y) => {
      y && N("role", y);
    }, { immediate: !0 });
    let X = null;
    e.watch(() => o.value?.meeting.status === "processing", (y) => {
      y && !X && (X = setInterval(() => {
        b.value = Date.now();
      }, 1e3)), !y && X && (clearInterval(X), X = null);
    }, { immediate: !0 });
    let U = null;
    return e.onMounted(() => {
      re(), U = Ue((y) => {
        if (y?.type === "changed") {
          (y.scope === "all" || y.scope === "meeting" && (!y.id || y.id === d.meetingId)) && he();
          return;
        }
        y?.type !== "process" || y.meetingId !== d.meetingId || (E.value = { stage: y.stage, progress: y.progress, text: y.text, at: Date.now() }, b.value = Date.now(), (y.stage === "done" || o.value && o.value.meeting.status !== "processing") && re());
      });
    }), e.onBeforeUnmount(() => {
      U?.(), be && clearTimeout(be), X && clearInterval(X);
    }), u({ refresh: re }), (y, T) => (e.openBlock(), e.createElementBlock("section", yc, [
      i.value && !o.value ? (e.openBlock(), e.createElementBlock("p", gc, [
        T[8] || (T[8] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(i.value),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-link",
            onClick: re
          },
          e.toDisplayString(y.$t("重试")),
          1
          /* TEXT */
        )
      ])) : o.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", fc, [
        T[9] || (T[9] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(y.$t("正在加载会议…")),
          1
          /* TEXT */
        )
      ])),
      o.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 顶部：标题 + 状态 + 环节进度（sticky：滚动时一直看得见） "),
          e.createElementVNode("div", Nc, [
            e.createElementVNode("div", Ec, [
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
                  class: e.normalizeClass(["ss-chip", D.value]),
                  "data-test": "mm-meeting-status"
                },
                e.toDisplayString(z.value),
                3
                /* TEXT, CLASS */
              ),
              T[11] || (T[11] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ol", Vc, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(Kt), (P, ie) => (e.openBlock(), e.createElementBlock("li", {
                    key: P.key,
                    class: e.normalizeClass({ done: ie < R.value || r.value.status === "dispatched" && ie === R.value, cur: ie === R.value && r.value.status !== "dispatched", bad: ie === R.value && r.value.status === "failed" }),
                    "data-test": `mm-step-${P.key}`
                  }, [
                    T[10] || (T[10] = e.createElementVNode(
                      "i",
                      { class: "mm-steps__dot" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(P.label),
                      1
                      /* TEXT */
                    )
                  ], 10, $c))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ]),
            r.value.status === "processing" ? (e.openBlock(), e.createElementBlock("div", bc, [
              e.createElementVNode("span", hc, [
                e.createElementVNode(
                  "i",
                  {
                    style: e.normalizeStyle({ width: `${J.value}%` })
                  },
                  null,
                  4
                  /* STYLE */
                )
              ]),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(y.$t("处理中 · {stage} {p}%", { stage: e.unref(Je)[C.value], p: J.value })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("p", _c, [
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
              e.toDisplayString(e.unref(je)(r.value.time)),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(y.$t("主持人 {name}", { name: j(r.value.hostId) })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(x.value),
              1
              /* TEXT */
            ),
            r.value.durationSec ? (e.openBlock(), e.createElementBlock(
              "span",
              Bc,
              e.toDisplayString(e.unref(Vl)(r.value.durationSec)),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          o.value.projectStatus !== "active" ? (e.openBlock(), e.createElementBlock("p", Sc, [
            T[12] || (T[12] = e.createElementVNode(
              "i",
              { class: "ri-lock-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(o.value.projectStatus === "archived" ? y.$t("项目已归档，会议只读") : y.$t("项目结项中，会议只读")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 当前环节的操作横幅 "),
          ae.value ? (e.openBlock(), e.createElementBlock(
            "div",
            {
              key: 1,
              class: e.normalizeClass(["mm-banner", ae.value.tone]),
              "data-test": "mm-meeting-banner"
            },
            [
              e.createElementVNode("span", Dc, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(ae.value.icon)
                  },
                  null,
                  2
                  /* CLASS */
                )
              ]),
              e.createElementVNode("div", wc, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(ae.value.title),
                  1
                  /* TEXT */
                ),
                ae.value.desc ? (e.openBlock(), e.createElementBlock(
                  "small",
                  Cc,
                  e.toDisplayString(ae.value.desc),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              ae.value.actions.length ? (e.openBlock(), e.createElementBlock("div", Tc, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(ae.value.actions, (P) => (e.openBlock(), e.createElementBlock("button", {
                    key: P.key,
                    type: "button",
                    class: e.normalizeClass(["mm-btn", P.kind]),
                    disabled: !!g.value,
                    "data-test": `mm-action-${P.key}`,
                    onClick: (ie) => oe(P.key)
                  }, [
                    g.value === P.key ? (e.openBlock(), e.createElementBlock("i", Mc)) : e.createCommentVNode("v-if", !0),
                    e.createTextVNode(
                      e.toDisplayString(P.label),
                      1
                      /* TEXT */
                    )
                  ], 10, Ic))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0)
            ],
            2
            /* CLASS */
          )) : e.createCommentVNode("v-if", !0),
          $.value ? (e.openBlock(), e.createElementBlock("p", Ac, [
            T[13] || (T[13] = e.createElementVNode(
              "i",
              { class: "ri-history-line" },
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
          m.value ? (e.openBlock(), e.createElementBlock("p", jc, [
            T[14] || (T[14] = e.createElementVNode(
              "i",
              { class: "ri-user-unfollow-line" },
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
          v.value ? (e.openBlock(), e.createElementBlock("p", zc, [
            T[15] || (T[15] = e.createElementVNode(
              "i",
              { class: "ri-user-shared-2-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(v.value),
              1
              /* TEXT */
            ),
            f.value !== "confirm" ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-link",
                onClick: T[0] || (T[0] = (P) => f.value = "confirm")
              },
              e.toDisplayString(y.$t("去处理")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0),
          i.value ? (e.openBlock(), e.createElementBlock("p", Lc, [
            T[16] || (T[16] = e.createElementVNode(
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
          e.createCommentVNode(" 内容页签 "),
          e.createElementVNode("nav", Fc, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(K.value, (P) => (e.openBlock(), e.createElementBlock("button", {
                key: P.key,
                type: "button",
                role: "tab",
                class: e.normalizeClass({ on: f.value === P.key }),
                "aria-selected": f.value === P.key,
                "data-test": `mm-dtab-${P.key}`,
                onClick: (ie) => f.value = P.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(P.title),
                  1
                  /* TEXT */
                ),
                P.extra ? (e.openBlock(), e.createElementBlock(
                  "span",
                  Uc,
                  e.toDisplayString(P.extra),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, Pc))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", Oc, [
            e.createElementVNode("div", Rc, [
              e.createCommentVNode(" 纪要内容 "),
              f.value === "minutes" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  r.value.status === "pending_upload" || r.value.status === "processing" || r.value.status === "failed" ? (e.openBlock(), e.createBlock(bo, {
                    key: 0,
                    detail: o.value,
                    live: E.value,
                    now: b.value,
                    "wait-from": p.value,
                    onChanged: de,
                    onLog: T[1] || (T[1] = (P) => f.value = "files"),
                    onWait: T[2] || (T[2] = (P) => p.value = Date.now())
                  }, null, 8, ["detail", "live", "now", "wait-from"])) : e.createCommentVNode("v-if", !0),
                  r.value.status === "pending_assign" || o.value.my.isHost && (r.value.status === "pending_confirm" || r.value.status === "pending_review") ? (e.openBlock(), e.createBlock(vs, {
                    key: `sa-${r.value.status}`,
                    detail: o.value,
                    onChanged: de
                  }, null, 8, ["detail"])) : e.createCommentVNode("v-if", !0),
                  r.value.segments.length || !["pending_upload", "processing", "failed"].includes(r.value.status) ? (e.openBlock(), e.createBlock(fi, {
                    key: 2,
                    detail: o.value,
                    anchor: k.value,
                    "anchor-seq": c.value,
                    onChanged: de
                  }, null, 8, ["detail", "anchor", "anchor-seq"])) : e.createCommentVNode("v-if", !0)
                ],
                64
                /* STABLE_FRAGMENT */
              )) : f.value === "confirm" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 1 },
                [
                  e.createCommentVNode(" 发言确认 "),
                  r.value.confirmations.length ? (e.openBlock(), e.createElementBlock("div", Kc, [
                    e.createElementVNode("table", Hc, [
                      e.createElementVNode("thead", null, [
                        e.createElementVNode("tr", null, [
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(y.$t("发言人")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(y.$t("部门")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            Wc,
                            e.toDisplayString(y.$t("发言段数")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(y.$t("状态")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(y.$t("确认时间")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(y.$t("催办")),
                            1
                            /* TEXT */
                          )
                        ])
                      ]),
                      e.createElementVNode("tbody", null, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(r.value.confirmations, (P) => (e.openBlock(), e.createElementBlock("tr", {
                            key: P.personId,
                            "data-test": `mm-confirm-${P.personId}`
                          }, [
                            e.createElementVNode("td", null, [
                              e.createElementVNode("span", Yc, [
                                e.createElementVNode(
                                  "span",
                                  {
                                    class: "mm-av sm",
                                    style: e.normalizeStyle({ background: e.unref(ge)(j(P.personId)).color })
                                  },
                                  e.toDisplayString(e.unref(ge)(j(P.personId)).text),
                                  5
                                  /* TEXT, STYLE */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(j(P.personId)),
                                  1
                                  /* TEXT */
                                )
                              ]),
                              o.value.names[P.personId]?.left ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Jc,
                                e.toDisplayString(y.$t("已离职")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0)
                            ]),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(o.value.names[P.personId]?.deptName || "-"),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              Qc,
                              e.toDisplayString(W(P.personId)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", null, [
                              P.status === "confirmed" && P.proxy ? (e.openBlock(), e.createElementBlock("span", {
                                key: 0,
                                class: "ss-chip ok",
                                title: y.$t("{name} 于 {t} 操作", { name: j(P.proxy.by), t: e.unref(je)(P.proxy.at) })
                              }, e.toDisplayString(P.proxy.mode === "skip" ? y.$t("已跳过（离职）") : y.$t("主持人代确认")), 9, Zc)) : P.status === "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Xc,
                                e.toDisplayString(y.$t("已确认")),
                                1
                                /* TEXT */
                              )) : P.returnedAt ? (e.openBlock(), e.createElementBlock("span", {
                                key: 2,
                                class: "ss-chip bad",
                                title: P.returnNote || ""
                              }, e.toDisplayString(y.$t("被退回")), 9, xc)) : (e.openBlock(), e.createElementBlock(
                                "span",
                                ed,
                                e.toDisplayString(y.$t("未确认")),
                                1
                                /* TEXT */
                              )),
                              P.returnedAt && P.returnNote && P.status !== "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "small",
                                td,
                                e.toDisplayString(P.returnNote),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              P.proxy?.note ? (e.openBlock(), e.createElementBlock(
                                "small",
                                ld,
                                e.toDisplayString(P.proxy.note),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              _(P) ? (e.openBlock(), e.createElementBlock("span", nd, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!g.value,
                                  "data-test": `mm-proxy-confirm-${P.personId}`,
                                  onClick: (ie) => O(P.personId, "confirm")
                                }, e.toDisplayString(y.$t("代为确认")), 9, ad),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!g.value,
                                  "data-test": `mm-proxy-skip-${P.personId}`,
                                  onClick: (ie) => O(P.personId, "skip")
                                }, e.toDisplayString(y.$t("跳过")), 9, od)
                              ])) : e.createCommentVNode("v-if", !0)
                            ]),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(P.confirmedAt ? e.unref(je)(P.confirmedAt) : "-"),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(P.remindedAt ? y.$t("已催办 {t}", { t: e.unref(je)(P.remindedAt) }) : "-"),
                              1
                              /* TEXT */
                            )
                          ], 8, Gc))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    qc,
                    e.toDisplayString(y.$t("转写和发言人识别完成后，这里显示每位发言人的确认状态")),
                    1
                    /* TEXT */
                  )),
                  e.createElementVNode(
                    "small",
                    sd,
                    e.toDisplayString(y.$t("超过 {h} 小时未确认，系统自动催办（只提醒，不改状态）；全员确认后自动进入主持人终审。", { h: w.value })),
                    1
                    /* TEXT */
                  )
                ],
                64
                /* STABLE_FRAGMENT */
              )) : f.value === "transcript" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 2 },
                [
                  e.createCommentVNode(" 转写原文 "),
                  h.value ? (e.openBlock(), e.createElementBlock("div", rd, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(y.$t("转写原文")),
                      1
                      /* TEXT */
                    ),
                    T[17] || (T[17] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!g.value,
                      "data-test": "mm-transcript-export-audio",
                      onClick: T[3] || (T[3] = (P) => le())
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(g.value === "exportAudio" ? "ri-loader-4-line spin" : "ri-download-2-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(y.$t("导出录音")),
                        1
                        /* TEXT */
                      )
                    ], 8, id)
                  ])) : e.createCommentVNode("v-if", !0),
                  S.value.length ? (e.openBlock(), e.createElementBlock("ol", dd, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(S.value, (P) => (e.openBlock(), e.createElementBlock("li", {
                        key: P.id
                      }, [
                        e.createElementVNode(
                          "time",
                          null,
                          e.toDisplayString(e.unref(Pe)(P.start)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "b",
                          null,
                          e.toDisplayString(e.unref(vt)(o.value, P.speakerLabel)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(P.originalText || P.text),
                          1
                          /* TEXT */
                        )
                      ]))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    cd,
                    e.toDisplayString(y.$t("还没有转写内容")),
                    1
                    /* TEXT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : f.value === "files" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 3 },
                [
                  e.createCommentVNode(" 文件与处理记录 "),
                  e.createElementVNode("div", md, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(y.$t("上传的文件")),
                      1
                      /* TEXT */
                    ),
                    T[18] || (T[18] = e.createElementVNode(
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
                      disabled: !!g.value,
                      onClick: T[4] || (T[4] = (P) => oe("pick"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(g.value === "pick" ? "ri-loader-4-line spin" : "ri-upload-2-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(y.$t("上传文件")),
                        1
                        /* TEXT */
                      )
                    ], 8, ud)) : e.createCommentVNode("v-if", !0),
                    h.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!g.value,
                      "data-test": "mm-files-export-audio",
                      onClick: T[5] || (T[5] = (P) => le())
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(g.value === "exportAudio" ? "ri-loader-4-line spin" : "ri-download-2-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(y.$t("导出录音")),
                        1
                        /* TEXT */
                      )
                    ], 8, pd)) : e.createCommentVNode("v-if", !0),
                    A.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 2,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!g.value,
                      "data-test": "mm-reprocess",
                      title: y.$t("换了更准的转写模型后，用现在的模型把这场会议重新转写一遍"),
                      onClick: T[6] || (T[6] = (P) => oe("reprocess"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(g.value === "reprocess" ? "ri-loader-4-line spin" : "ri-refresh-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(y.$t("用当前模型重新转写")),
                        1
                        /* TEXT */
                      )
                    ], 8, vd)) : e.createCommentVNode("v-if", !0)
                  ]),
                  r.value.files.length ? (e.openBlock(), e.createElementBlock("div", yd, [
                    e.createElementVNode("table", gd, [
                      e.createElementVNode("thead", null, [
                        e.createElementVNode("tr", null, [
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(y.$t("文件")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(y.$t("类型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            fd,
                            e.toDisplayString(y.$t("大小")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(y.$t("上传时间")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(y.$t("操作")),
                            1
                            /* TEXT */
                          )
                        ])
                      ]),
                      e.createElementVNode("tbody", null, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(r.value.files, (P) => (e.openBlock(), e.createElementBlock("tr", {
                            key: P.id
                          }, [
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(P.name),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(e.unref(jt)[P.kind] || P.kind),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              Nd,
                              e.toDisplayString(e.unref(El)(P.size)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(e.unref(je)(P.uploadedAt)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", null, [
                              P.path ? (e.openBlock(), e.createElementBlock("button", {
                                key: 0,
                                type: "button",
                                class: "ss-link",
                                disabled: !!g.value,
                                "data-test": `mm-file-export-${P.id}`,
                                onClick: (ie) => le(P.id)
                              }, e.toDisplayString(y.$t("导出")), 9, Ed)) : (e.openBlock(), e.createElementBlock("span", Vd, "-"))
                            ])
                          ]))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    kd,
                    e.toDisplayString(y.$t("还没有上传文件")),
                    1
                    /* TEXT */
                  )),
                  e.createElementVNode("div", $d, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(y.$t("处理记录")),
                      1
                      /* TEXT */
                    ),
                    r.value.process ? (e.openBlock(), e.createElementBlock("span", bd, [
                      e.createTextVNode(
                        e.toDisplayString(y.$t("{stage} · {p}%", { stage: e.unref(Je)[r.value.process.stage], p: Math.round(r.value.process.progress || 0) })),
                        1
                        /* TEXT */
                      ),
                      r.value.process.finishedAt ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createTextVNode(
                            " · " + e.toDisplayString(y.$t("完成于 {t}", { t: e.unref(je)(r.value.process.finishedAt) })),
                            1
                            /* TEXT */
                          )
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : e.createCommentVNode("v-if", !0)
                    ])) : e.createCommentVNode("v-if", !0),
                    T[19] || (T[19] = e.createElementVNode(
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
                      disabled: !!g.value,
                      "data-test": "mm-files-retry",
                      onClick: T[7] || (T[7] = (P) => oe("retry"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(g.value === "retry" ? "ri-loader-4-line spin" : "ri-restart-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(y.$t("重试")),
                        1
                        /* TEXT */
                      )
                    ], 8, hd)) : e.createCommentVNode("v-if", !0)
                  ]),
                  r.value.process?.error ? (e.openBlock(), e.createElementBlock("p", _d, [
                    T[20] || (T[20] = e.createElementVNode(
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
                  r.value.process?.log?.length ? (e.openBlock(), e.createElementBlock("ol", Sd, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(r.value.process.log, (P, ie) => (e.openBlock(), e.createElementBlock("li", { key: ie }, [
                        e.createElementVNode(
                          "time",
                          null,
                          e.toDisplayString(e.unref(je)(P.at)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(P.text),
                          1
                          /* TEXT */
                        )
                      ]))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Bd,
                    e.toDisplayString(y.$t("还没有处理记录")),
                    1
                    /* TEXT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : f.value === "plan" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 4 },
                [
                  e.createCommentVNode(" 执行方案 "),
                  e.createVNode(kc, {
                    detail: o.value,
                    onChanged: de
                  }, null, 8, ["detail"])
                ],
                2112
                /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
              )) : f.value === "tasks" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 5 },
                [
                  e.createCommentVNode(" 关联任务 "),
                  o.value.tasks.length ? (e.openBlock(), e.createElementBlock("ul", wd, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(o.value.tasks, (P) => (e.openBlock(), e.createElementBlock("li", {
                        key: P.id,
                        onClick: (ie) => e.unref(Se)({ kind: "task", id: P.id })
                      }, [
                        e.createElementVNode("div", Td, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(P.title),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(P.deptName) + " · " + e.toDisplayString(P.assigneeName) + " · " + e.toDisplayString(y.$t("截止 {d}", { d: P.due })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("span", Id, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass({ bad: P.overdue }),
                              style: e.normalizeStyle({ width: `${Math.max(0, Math.min(100, P.percent || 0))}%` })
                            },
                            null,
                            6
                            /* CLASS, STYLE */
                          )
                        ]),
                        e.createElementVNode(
                          "small",
                          Md,
                          e.toDisplayString(Math.round(P.percent || 0)) + "%",
                          1
                          /* TEXT */
                        ),
                        P.overdue ? (e.openBlock(), e.createElementBlock(
                          "span",
                          Ad,
                          e.toDisplayString(y.$t("逾期 {n} 天", { n: P.overdueDays })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode(
                          "span",
                          {
                            class: e.normalizeClass(["ss-chip", B(P)])
                          },
                          e.toDisplayString(e.unref(_t)(P.objection) || e.unref(et)[P.status]),
                          3
                          /* TEXT, CLASS */
                        ),
                        T[21] || (T[21] = e.createElementVNode(
                          "i",
                          {
                            class: "ri-arrow-right-s-line",
                            "aria-hidden": "true"
                          },
                          null,
                          -1
                          /* CACHED */
                        ))
                      ], 8, Cd))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Dd,
                    e.toDisplayString(y.$t("这场会议还没有派发任务")),
                    1
                    /* TEXT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createCommentVNode(" 右侧栏：决议事项 + 参会人 "),
            e.createElementVNode("aside", jd, [
              e.createVNode(Ls, {
                detail: o.value,
                onChanged: de
              }, null, 8, ["detail"]),
              e.createElementVNode("section", zd, [
                e.createElementVNode("h5", null, [
                  e.createTextVNode(
                    e.toDisplayString(y.$t("参会人")) + " ",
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
                  H.value ? (e.openBlock(), e.createElementBlock(
                    "small",
                    Ld,
                    " · " + e.toDisplayString(H.value),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", Fd, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(r.value.attendeeIds, (P) => (e.openBlock(), e.createElementBlock("span", {
                      key: P,
                      class: e.normalizeClass(["mm-av", { host: P === r.value.hostId }]),
                      style: e.normalizeStyle({ background: e.unref(ge)(j(P)).color }),
                      title: P === r.value.hostId ? y.$t("{name}（主持人）", { name: j(P) }) : j(P)
                    }, e.toDisplayString(e.unref(ge)(j(P)).text), 15, Pd))),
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
}), Od = /* @__PURE__ */ ue(Ud, [["__scopeId", "data-v-5bcae0d9"]]), Rd = ["aria-label"], qd = { class: "mm-cd" }, Kd = { class: "mm-cd__head" }, Hd = ["title"], Wd = { class: "mm-cd__body" }, Gd = {
  key: 0,
  class: "ss-note danger"
}, Yd = {
  key: 1,
  class: "ss-note warn"
}, Jd = { class: "ss-field" }, Qd = { value: "" }, Zd = ["value"], Xd = { class: "ss-field" }, xd = ["placeholder"], em = { class: "mm-cd__row" }, tm = { class: "ss-field" }, lm = { class: "ss-field" }, nm = {
  class: "mm-cd__seg",
  role: "radiogroup"
}, am = ["aria-checked", "data-test", "onClick"], om = { class: "ss-field" }, sm = { class: "ss-muted" }, rm = { class: "ss-field" }, im = { class: "ss-muted" }, cm = {
  key: 0,
  class: "mm-cd__chips"
}, dm = ["title", "onClick"], mm = { class: "mm-cd__picker" }, um = { class: "mm-cd__search" }, pm = ["placeholder"], vm = { class: "mm-cd__groups" }, km = { class: "mm-cd__ghead" }, ym = ["onClick"], gm = ["data-test"], fm = ["checked", "disabled", "onChange"], Nm = {
  key: 0,
  class: "mm-cd__none"
}, Em = { class: "ss-muted" }, Vm = {
  key: 2,
  class: "ss-note danger"
}, $m = { class: "mm-cd__foot" }, bm = { class: "ss-muted" }, hm = ["disabled"], _m = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingCreateDialog",
  props: {
    projectId: {}
  },
  emits: ["close", "created"],
  setup(n, { emit: u }) {
    const l = n, d = u, N = ["offline", "tencent", "zoom"], s = Ee.useNotificationStore(), a = e.ref([]), o = e.ref({ depts: [], people: [] }), i = e.ref(!1), g = e.ref(""), f = e.ref(""), k = e.ref(!1), c = e.ref(""), E = e.ref(/* @__PURE__ */ new Set());
    function b() {
      const S = /* @__PURE__ */ new Date();
      return S.setMinutes(0, 0, 0), S.setHours(S.getHours() + 1), S.getTime();
    }
    const p = e.reactive({
      projectId: l.projectId || "",
      title: "",
      time: fl(b()),
      source: "offline",
      hostId: me.value?.me?.person?.id || ""
    }), r = e.computed(() => Wt(o.value, c.value)), V = e.computed(() => {
      const S = new Set(E.value);
      return p.hostId && S.add(p.hostId), o.value.people.filter((L) => S.has(L.id));
    }), w = e.computed(() => V.value.length);
    function R(S) {
      if (S === p.hostId) return;
      const L = new Set(E.value);
      L.has(S) ? L.delete(S) : L.add(S), E.value = L;
    }
    function D(S) {
      const L = new Set(E.value), h = S.every((A) => L.has(A.id));
      for (const A of S)
        A.id !== p.hostId && (h ? L.delete(A.id) : L.add(A.id));
      E.value = L;
    }
    function z() {
      k.value || d("close");
    }
    function C(S) {
      S.key === "Escape" && z();
    }
    async function J() {
      if (k.value) return;
      f.value = "";
      const S = Nl(p.time);
      if (!p.projectId) {
        f.value = t.t("请选择所属项目");
        return;
      }
      if (!p.title.trim()) {
        f.value = t.t("请填写会议主题");
        return;
      }
      if (!Number.isFinite(S)) {
        f.value = t.t("请填写会议时间");
        return;
      }
      if (!p.hostId) {
        f.value = t.t("请选择主持人");
        return;
      }
      const L = [.../* @__PURE__ */ new Set([p.hostId, ...E.value])];
      if (L.length < 2) {
        f.value = t.t("请至少再选一位参会人");
        return;
      }
      k.value = !0;
      try {
        const h = await ee("meeting.create", {
          projectId: p.projectId,
          title: p.title.trim(),
          time: S,
          source: p.source,
          hostId: p.hostId,
          attendeeIds: L
        });
        s.success(t.t("会议已创建，下一步上传会议文件")), d("created", h.id);
      } catch (h) {
        f.value = ne.errorMessage(h);
      } finally {
        k.value = !1;
      }
    }
    return e.onMounted(async () => {
      document.addEventListener("keydown", C);
      try {
        const [S, L] = await Promise.all([
          ee("project.list", { status: "active" }),
          qe()
        ]);
        a.value = (Array.isArray(S) ? S : []).filter((h) => !h.status || h.status === "active"), o.value = L, !p.projectId && a.value.length === 1 && (p.projectId = a.value[0].id);
      } catch (S) {
        g.value = ne.errorMessage(S);
      } finally {
        i.value = !0;
      }
    }), e.onBeforeUnmount(() => document.removeEventListener("keydown", C)), (S, L) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode("div", {
        class: "mm-dialog-overlay",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": S.$t("创建会议"),
        "data-test": "mm-create-dialog",
        onClick: e.withModifiers(z, ["self"])
      }, [
        e.createElementVNode("section", qd, [
          e.createElementVNode("header", Kd, [
            e.createElementVNode(
              "h3",
              null,
              e.toDisplayString(S.$t("创建会议")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-cd__x",
              title: S.$t("关闭"),
              onClick: z
            }, [...L[5] || (L[5] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, Hd)
          ]),
          e.createElementVNode("div", Wd, [
            g.value ? (e.openBlock(), e.createElementBlock("p", Gd, [
              L[6] || (L[6] = e.createElementVNode(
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
            ])) : i.value && !a.value.length ? (e.openBlock(), e.createElementBlock("p", Yd, [
              L[7] || (L[7] = e.createElementVNode(
                "i",
                { class: "ri-information-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(S.$t("没有进行中的项目：先在「项目」里新建项目（结项中、已归档的项目不能新建会议）。")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", Jd, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(S.$t("所属项目")) + " ",
                  1
                  /* TEXT */
                ),
                L[8] || (L[8] = e.createElementVNode(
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
                  "onUpdate:modelValue": L[0] || (L[0] = (h) => p.projectId = h),
                  "data-test": "mm-create-project"
                },
                [
                  e.createElementVNode(
                    "option",
                    Qd,
                    e.toDisplayString(S.$t("选择项目")),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(a.value, (h) => (e.openBlock(), e.createElementBlock("option", {
                      key: h.id,
                      value: h.id
                    }, e.toDisplayString(h.name), 9, Zd))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ],
                512
                /* NEED_PATCH */
              ), [
                [e.vModelSelect, p.projectId]
              ])
            ]),
            e.createElementVNode("label", Xd, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(S.$t("会议主题")) + " ",
                  1
                  /* TEXT */
                ),
                L[9] || (L[9] = e.createElementVNode(
                  "b",
                  { class: "req" },
                  "*",
                  -1
                  /* CACHED */
                ))
              ]),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": L[1] || (L[1] = (h) => p.title = h),
                type: "text",
                maxlength: "80",
                placeholder: S.$t("例如：A2 量产导入第 5 次周例会"),
                "data-test": "mm-create-title"
              }, null, 8, xd), [
                [e.vModelText, p.title]
              ])
            ]),
            e.createElementVNode("div", em, [
              e.createElementVNode("label", tm, [
                e.createElementVNode("span", null, [
                  e.createTextVNode(
                    e.toDisplayString(S.$t("会议时间")) + " ",
                    1
                    /* TEXT */
                  ),
                  L[10] || (L[10] = e.createElementVNode(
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
                    "onUpdate:modelValue": L[2] || (L[2] = (h) => p.time = h),
                    type: "datetime-local",
                    "data-test": "mm-create-time"
                  },
                  null,
                  512
                  /* NEED_PATCH */
                ), [
                  [e.vModelText, p.time]
                ])
              ]),
              e.createElementVNode("div", lm, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(S.$t("来源")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", nm, [
                  (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(N, (h) => e.createElementVNode("button", {
                      key: h,
                      type: "button",
                      role: "radio",
                      "aria-checked": p.source === h,
                      class: e.normalizeClass({ on: p.source === h }),
                      "data-test": `mm-create-source-${h}`,
                      onClick: (A) => p.source = h
                    }, e.toDisplayString(e.unref(ft)[h]), 11, am)),
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode("div", om, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(S.$t("主持人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  sm,
                  e.toDisplayString(S.$t("（默认是你，可以改；主持人负责上传、指认、终审）")),
                  1
                  /* TEXT */
                )
              ]),
              e.createVNode(lt, {
                modelValue: p.hostId,
                "onUpdate:modelValue": L[3] || (L[3] = (h) => p.hostId = h),
                people: o.value,
                "aria-label": S.$t("主持人"),
                "data-test": "mm-create-host"
              }, null, 8, ["modelValue", "people", "aria-label"])
            ]),
            e.createElementVNode("div", rm, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(S.$t("参会人")) + " ",
                  1
                  /* TEXT */
                ),
                L[11] || (L[11] = e.createElementVNode(
                  "b",
                  { class: "req" },
                  "*",
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "small",
                  im,
                  e.toDisplayString(S.$t("已选 {n} 人（主持人自动参会）", { n: w.value })),
                  1
                  /* TEXT */
                )
              ]),
              V.value.length ? (e.openBlock(), e.createElementBlock("div", cm, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(V.value, (h) => (e.openBlock(), e.createElementBlock("span", {
                    key: h.id,
                    class: "mm-cd__chip"
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(h.name) + " ",
                      1
                      /* TEXT */
                    ),
                    h.id !== p.hostId ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      title: S.$t("移除"),
                      onClick: (A) => R(h.id)
                    }, [...L[12] || (L[12] = [
                      e.createElementVNode(
                        "i",
                        { class: "ri-close-line" },
                        null,
                        -1
                        /* CACHED */
                      )
                    ])], 8, dm)) : e.createCommentVNode("v-if", !0)
                  ]))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", mm, [
                e.createElementVNode("label", um, [
                  L[13] || (L[13] = e.createElementVNode(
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
                    "onUpdate:modelValue": L[4] || (L[4] = (h) => c.value = h),
                    type: "search",
                    placeholder: S.$t("搜索姓名、职务"),
                    "data-test": "mm-create-search"
                  }, null, 8, pm), [
                    [e.vModelText, c.value]
                  ])
                ]),
                e.createElementVNode("div", vm, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(r.value, (h) => (e.openBlock(), e.createElementBlock("div", {
                      key: h.id,
                      class: "mm-cd__group"
                    }, [
                      e.createElementVNode("div", km, [
                        e.createElementVNode(
                          "b",
                          null,
                          e.toDisplayString(h.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(h.people.length),
                          1
                          /* TEXT */
                        ),
                        L[14] || (L[14] = e.createElementVNode(
                          "span",
                          { class: "mm-grow" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          onClick: (A) => D(h.people)
                        }, e.toDisplayString(h.people.every((A) => E.value.has(A.id)) ? S.$t("取消全选") : S.$t("全选")), 9, ym)
                      ]),
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(h.people, (A) => (e.openBlock(), e.createElementBlock("label", {
                          key: A.id,
                          class: "mm-cd__person",
                          "data-test": `mm-create-person-${A.id}`
                        }, [
                          e.createElementVNode("input", {
                            type: "checkbox",
                            checked: E.value.has(A.id) || A.id === p.hostId,
                            disabled: A.id === p.hostId,
                            onChange: (j) => R(A.id)
                          }, null, 40, fm),
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(ge)(A.name).color })
                            },
                            e.toDisplayString(e.unref(ge)(A.name).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(A.name),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(A.title || ""),
                            1
                            /* TEXT */
                          )
                        ], 8, gm))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  i.value && !r.value.length ? (e.openBlock(), e.createElementBlock(
                    "p",
                    Nm,
                    e.toDisplayString(c.value.trim() ? S.$t("没有找到这个人") : S.$t("组织里还没有人员")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ]),
              e.createElementVNode("small", Em, [
                L[15] || (L[15] = e.createElementVNode(
                  "i",
                  { class: "ri-information-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  " " + e.toDisplayString(S.$t("找不到人员请联系管理员同步通讯录")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            f.value ? (e.openBlock(), e.createElementBlock("p", Vm, [
              L[16] || (L[16] = e.createElementVNode(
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
          ]),
          e.createElementVNode("footer", $m, [
            e.createElementVNode(
              "span",
              bm,
              e.toDisplayString(S.$t("创建后在会议详情里上传录音、录屏或文字记录")),
              1
              /* TEXT */
            ),
            L[17] || (L[17] = e.createElementVNode(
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
                onClick: z
              },
              e.toDisplayString(S.$t("取消")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: k.value,
              "data-test": "mm-create-submit",
              onClick: J
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(k.value ? "ri-loader-4-line spin" : "ri-add-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(S.$t("创建会议")),
                1
                /* TEXT */
              )
            ], 8, hm)
          ])
        ])
      ], 8, Rd)
    ]));
  }
}), tl = /* @__PURE__ */ ue(_m, [["__scopeId", "data-v-b8a4a4be"]]), Bm = {
  class: "mm-meetings",
  "data-test": "mm-meetings"
}, Sm = { class: "mm-meetings__head" }, Dm = { class: "mm-search" }, wm = ["placeholder"], Cm = {
  key: 0,
  class: "ss-note danger"
}, Tm = { class: "mm-meetings__grid" }, Im = { class: "mm-mlist" }, Mm = { class: "mm-chips" }, Am = ["data-test", "onClick"], jm = {
  key: 0,
  class: "mm-mlist__state"
}, zm = {
  key: 1,
  class: "mm-mlist__empty"
}, Lm = {
  key: 0,
  class: "mm-mlist__group"
}, Fm = ["data-test", "onClick", "onKeydown"], Pm = { class: "mm-mcard__title" }, Um = { class: "mm-mcard__name" }, Om = ["title"], Rm = ["disabled", "title", "aria-label", "data-test", "onClick"], qm = { class: "mm-mcard__meta" }, Km = {
  key: 1,
  class: "mm-placeholder"
}, Hm = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingsTab",
  emits: ["role"],
  setup(n, { expose: u, emit: l }) {
    const d = [
      { key: "all", title: t.t("全部") },
      { key: "todo", title: t.t("待我处理") },
      { key: "processing", title: t.t("处理中") },
      { key: "final", title: t.t("已定稿") }
    ], N = l, s = Ee.useNotificationStore(), a = e.ref("all"), o = e.ref(""), i = e.ref(!1), g = e.ref(""), f = e.ref(""), k = e.ref(!1), c = e.ref(yt.value), E = e.ref(null), b = e.ref(null), p = e.reactive({ all: [], todo: [], processing: [], final: [] }), r = e.computed(() => ({ all: p.all.length, todo: p.todo.length, processing: p.processing.length, final: p.final.length })), V = e.computed(() => p[a.value]), w = e.computed(() => [
      { key: "mine", title: t.t("需要我处理"), items: V.value.filter((j) => j.needsMe) },
      { key: "other", title: t.t("其他"), items: V.value.filter((j) => !j.needsMe) }
    ]);
    let R = 0, D = "";
    async function z() {
      const j = ++R;
      i.value = !0;
      try {
        const x = o.value.trim(), H = await Promise.all(d.map((v) => ee("meeting.list", { filter: v.key, ...x ? { q: x } : {} })));
        if (j !== R) return;
        d.forEach((v, m) => {
          p[v.key] = Array.isArray(H[m]) ? H[m] : [];
        }), f.value = "";
        const _ = !p.all.some((v) => v.id === c.value) && !x && c.value !== D;
        if (!c.value || _) {
          const v = p.all.find((m) => m.needsMe) || p.all[0];
          v ? J(v.id) : c.value = "";
        }
      } catch (x) {
        j === R && (f.value = ne.errorMessage(x));
      } finally {
        j === R && (i.value = !1);
      }
    }
    async function C() {
      await Promise.all([z(), b.value?.refresh?.()]);
    }
    function J(j) {
      j !== c.value && (E.value = null), c.value = j, yt.value = j;
    }
    e.watch(c, (j) => {
      j || N("role", "");
    });
    function S(j) {
      k.value = !1, a.value = "all", o.value = "", J(j), z();
    }
    async function L(j) {
      if (g.value) return;
      const x = j.taskCount ? t.t("确定删除会议「{title}」？该会议的文件、纪要以及关联的 {n} 项任务和通知都会一并删除，无法恢复。", { title: j.title, n: j.taskCount }) : t.t("确定删除会议「{title}」？该会议的文件、纪要和相关通知都会一并删除，无法恢复。", { title: j.title });
      if (window.confirm(x)) {
        g.value = j.id;
        try {
          await ee("meeting.delete", { id: j.id }), c.value === j.id && (c.value = "", yt.value = ""), D === j.id && (D = ""), s.success(t.t("已删除会议")), await Promise.all([z(), _e().catch(() => {
          })]);
        } catch (H) {
          const _ = ne.errorMessage(H);
          f.value = _, s.error(_);
        } finally {
          g.value = "";
        }
      }
    }
    function h() {
      const j = Me.value;
      j.tab !== "meetings" || !j.link || j.link.kind !== "meeting" && j.link.kind !== "meeting_plan" || (p.all.some((x) => x.id === j.link.id) || (a.value = "all", o.value = ""), D = j.link.id, J(j.link.id), E.value = { tab: j.link.kind === "meeting_plan" ? "plan" : void 0, anchor: j.link.anchor, seq: j.seq });
    }
    e.watch(() => Me.value.seq, h);
    let A = null;
    return e.watch(o, () => {
      A && clearTimeout(A), A = setTimeout(() => {
        A = null, z();
      }, 250);
    }), e.onMounted(() => {
      h(), Vt.value && (Vt.value = !1, k.value = !0), z();
    }), e.onBeforeUnmount(() => {
      A && clearTimeout(A);
    }), u({ refresh: C }), (j, x) => (e.openBlock(), e.createElementBlock("div", Bm, [
      e.createElementVNode("header", Sm, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(j.$t("会议")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(j.$t("上传会议文件后自动转写、识别发言人、整理纪要")),
          1
          /* TEXT */
        ),
        x[7] || (x[7] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", Dm, [
          x[5] || (x[5] = e.createElementVNode(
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
            "onUpdate:modelValue": x[0] || (x[0] = (H) => o.value = H),
            type: "search",
            placeholder: j.$t("搜索会议、项目"),
            "data-test": "mm-meeting-search"
          }, null, 8, wm), [
            [e.vModelText, o.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "mm-btn primary",
          "data-test": "mm-meeting-create",
          onClick: x[1] || (x[1] = (H) => k.value = !0)
        }, [
          x[6] || (x[6] = e.createElementVNode(
            "i",
            { class: "ri-add-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(j.$t("创建会议")),
            1
            /* TEXT */
          )
        ])
      ]),
      f.value ? (e.openBlock(), e.createElementBlock("p", Cm, [
        x[8] || (x[8] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(f.value),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-link",
            onClick: C
          },
          e.toDisplayString(j.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", Tm, [
        e.createElementVNode("aside", Im, [
          e.createElementVNode("div", Mm, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(d, (H) => e.createElementVNode("button", {
                key: H.key,
                type: "button",
                class: e.normalizeClass(["mm-chip", { on: a.value === H.key }]),
                "data-test": `mm-meeting-filter-${H.key}`,
                onClick: (_) => a.value = H.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(H.title) + " ",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(r.value[H.key]),
                  1
                  /* TEXT */
                )
              ], 10, Am)),
              64
              /* STABLE_FRAGMENT */
            ))
          ]),
          i.value && !p.all.length ? (e.openBlock(), e.createElementBlock("p", jm, [
            x[9] || (x[9] = e.createElementVNode(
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
          ])) : V.value.length ? (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            { key: 2 },
            e.renderList(w.value, (H) => (e.openBlock(), e.createElementBlock(
              e.Fragment,
              {
                key: H.key
              },
              [
                H.items.length ? (e.openBlock(), e.createElementBlock("div", Lm, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(H.title),
                    1
                    /* TEXT */
                  ),
                  x[10] || (x[10] = e.createElementVNode(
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
                  e.renderList(H.items, (_) => (e.openBlock(), e.createElementBlock("div", {
                    key: _.id,
                    role: "button",
                    tabindex: "0",
                    class: e.normalizeClass(["mm-mcard", { on: _.id === c.value }]),
                    "data-test": `mm-meeting-${_.id}`,
                    onClick: (v) => J(_.id),
                    onKeydown: [
                      e.withKeys(e.withModifiers((v) => J(_.id), ["self"]), ["enter"]),
                      e.withKeys(e.withModifiers((v) => J(_.id), ["self", "prevent"]), ["space"])
                    ]
                  }, [
                    e.createElementVNode("span", Pm, [
                      e.createElementVNode(
                        "span",
                        Um,
                        e.toDisplayString(_.title),
                        1
                        /* TEXT */
                      ),
                      _.needsMe ? (e.openBlock(), e.createElementBlock("i", {
                        key: 0,
                        class: "mm-mcard__dot",
                        title: j.$t("需要我处理")
                      }, null, 8, Om)) : e.createCommentVNode("v-if", !0),
                      _.canDelete !== !1 ? (e.openBlock(), e.createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: "mm-mcard__del",
                        disabled: g.value === _.id,
                        title: j.$t("删除会议"),
                        "aria-label": j.$t("删除会议"),
                        "data-test": `mm-meeting-delete-${_.id}`,
                        onClick: e.withModifiers((v) => L(_), ["stop"])
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(g.value === _.id ? "ri-loader-4-line spin" : "ri-delete-bin-line"),
                            "aria-hidden": "true"
                          },
                          null,
                          2
                          /* CLASS */
                        )
                      ], 8, Rm)) : e.createCommentVNode("v-if", !0)
                    ]),
                    e.createElementVNode("span", qm, [
                      e.createElementVNode(
                        "small",
                        null,
                        e.toDisplayString(_.projectName) + " · " + e.toDisplayString(e.unref(Gt)(_.time)),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "span",
                        {
                          class: e.normalizeClass(["mm-tag", e.unref(St)[_.status]])
                        },
                        e.toDisplayString(_.confirmText || e.unref(ut)[_.status]),
                        3
                        /* TEXT, CLASS */
                      )
                    ])
                  ], 42, Fm))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ],
              64
              /* STABLE_FRAGMENT */
            ))),
            128
            /* KEYED_FRAGMENT */
          )) : (e.openBlock(), e.createElementBlock("div", zm, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(o.value.trim() ? j.$t("没有找到匹配的会议") : a.value === "all" ? j.$t("还没有参加过会议") : j.$t("这个筛选下没有会议")),
              1
              /* TEXT */
            ),
            a.value === "all" && !o.value.trim() ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-link",
                onClick: x[2] || (x[2] = (H) => k.value = !0)
              },
              e.toDisplayString(j.$t("新建会议")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]))
        ]),
        c.value ? (e.openBlock(), e.createBlock(Od, {
          key: c.value,
          ref_key: "detailRef",
          ref: b,
          "meeting-id": c.value,
          focus: E.value,
          onChanged: z,
          onRole: x[3] || (x[3] = (H) => N("role", H))
        }, null, 8, ["meeting-id", "focus"])) : (e.openBlock(), e.createElementBlock("section", Km, [
          x[11] || (x[11] = e.createElementVNode(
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
            e.toDisplayString(p.all.length ? j.$t("选择左侧的会议查看详情") : j.$t("新建一场会议，上传录音或文字记录后自动整理纪要")),
            1
            /* TEXT */
          )
        ]))
      ]),
      k.value ? (e.openBlock(), e.createBlock(tl, {
        key: 1,
        onClose: x[4] || (x[4] = (H) => k.value = !1),
        onCreated: S
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Wm = /* @__PURE__ */ ue(Hm, [["__scopeId", "data-v-505d9adc"]]), Gm = ["title"], Ym = { class: "mm-pc__name" }, Jm = { class: "mm-pc__dept" }, Qm = /* @__PURE__ */ e.defineComponent({
  __name: "PersonChip",
  props: {
    name: {},
    dept: {},
    plain: { type: Boolean }
  },
  setup(n) {
    const u = n, l = e.computed(() => ge(u.name));
    return (d, N) => (e.openBlock(), e.createElementBlock("span", {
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
        Ym,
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
            Jm,
            e.toDisplayString(n.dept),
            1
            /* TEXT */
          )
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, Gm));
  }
}), Ze = /* @__PURE__ */ ue(Qm, [["__scopeId", "data-v-4f4c03f2"]]), Zm = { class: "mm-tt" }, Xm = {
  class: "mm-tt__head",
  "aria-hidden": "true"
}, xm = {
  key: 0,
  class: "mm-tt__empty"
}, eu = { class: "mm-tt__group" }, tu = ["data-test", "onClick"], lu = ["data-test", "onClick"], nu = { class: "mm-tt__title" }, au = { key: 0 }, ou = { class: "mm-tt__prog" }, su = /* @__PURE__ */ e.defineComponent({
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
    const l = n, d = u, N = e.computed(() => Fl(l.tasks, l.groupBy)), s = e.reactive({}), a = (i) => (i.key in s ? s[i.key] : i.collapsedByDefault) && !(l.selectedId && i.tasks.some((g) => g.id === l.selectedId) && !(i.key in s));
    function o(i) {
      s[i.key] = !a(i);
    }
    return (i, g) => (e.openBlock(), e.createElementBlock("div", Zm, [
      e.createElementVNode("div", Xm, [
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
      N.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
        "p",
        xm,
        e.toDisplayString(n.emptyText || i.$t("没有任务")),
        1
        /* TEXT */
      )),
      (e.openBlock(!0), e.createElementBlock(
        e.Fragment,
        null,
        e.renderList(N.value, (f) => (e.openBlock(), e.createElementBlock(
          e.Fragment,
          {
            key: f.key
          },
          [
            e.createElementVNode("div", eu, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(f.title) + " · " + e.toDisplayString(f.tasks.length),
                1
                /* TEXT */
              ),
              f.collapsedByDefault || s[f.key] ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "mm-tt__fold",
                "data-test": `mm-tt-fold-${f.key}`,
                onClick: (k) => o(f)
              }, [
                e.createTextVNode(
                  e.toDisplayString(a(f) ? i.$t("展开") : i.$t("收起")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(a(f) ? "ri-arrow-down-s-line" : "ri-arrow-up-s-line"),
                    "aria-hidden": "true"
                  },
                  null,
                  2
                  /* CLASS */
                )
              ], 8, tu)) : e.createCommentVNode("v-if", !0)
            ]),
            a(f) ? e.createCommentVNode("v-if", !0) : (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              e.renderList(f.tasks, (k) => (e.openBlock(), e.createElementBlock("button", {
                key: k.id,
                type: "button",
                class: e.normalizeClass(["mm-tt__row", { on: k.id === n.selectedId, ended: k.status === "done" || k.status === "cancelled" }]),
                "data-test": `mm-task-row-${k.id}`,
                onClick: (c) => d("select", k)
              }, [
                e.createElementVNode("span", nu, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(k.title),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(n.showProject ? `${k.projectName} · ${k.meetingTitle}` : k.meetingTitle),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("span", null, [
                  e.createVNode(Ze, {
                    name: k.assigneeName,
                    dept: k.deptName
                  }, null, 8, ["name", "dept"])
                ]),
                e.createElementVNode(
                  "span",
                  {
                    class: e.normalizeClass(["mm-tt__due", { bad: k.overdue }])
                  },
                  [
                    e.createTextVNode(
                      e.toDisplayString(e.unref(Bt)(k.due)) + " ",
                      1
                      /* TEXT */
                    ),
                    k.overdue && k.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                      "small",
                      au,
                      e.toDisplayString(i.$t("逾期 {n} 天", { n: k.overdueDays })),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0)
                  ],
                  2
                  /* CLASS */
                ),
                e.createElementVNode("span", ou, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(["mm-bar", { bad: k.overdue }])
                    },
                    [
                      e.createElementVNode(
                        "b",
                        {
                          style: e.normalizeStyle({ width: `${e.unref(Le)(k.percent)}%` })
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
                    e.toDisplayString(e.unref(Le)(k.percent)) + "%",
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("span", null, [
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["mm-tag", e.unref(Qt)(k)])
                    },
                    e.toDisplayString(e.unref(jl)(k)),
                    3
                    /* TEXT, CLASS */
                  )
                ])
              ], 10, lu))),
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
}), ll = /* @__PURE__ */ ue(su, [["__scopeId", "data-v-f1ba1ed1"]]), ru = {
  class: "mm-ob",
  "data-test": "mm-objection-panel"
}, iu = {
  key: 0,
  class: "ss-note danger"
}, cu = { class: "mm-ob__title" }, du = { class: "ss-chip" }, mu = { class: "mm-ob__sides" }, uu = {
  class: "mm-ob__side raiser",
  "data-test": "mm-ob-raiser"
}, pu = {
  key: 0,
  class: "strong"
}, vu = {
  class: "mm-ob__side owner",
  "data-test": "mm-ob-owner"
}, ku = {
  key: 0,
  class: "strong"
}, yu = {
  key: 1,
  class: "muted"
}, gu = { key: 2 }, fu = {
  key: 0,
  class: "mm-ob__box",
  "data-test": "mm-ob-review"
}, Nu = { class: "sub" }, Eu = { class: "mm-ob__btns" }, Vu = ["disabled"], $u = ["disabled"], bu = ["disabled"], hu = {
  key: 1,
  class: "mm-ob__box",
  "data-test": "mm-ob-reply"
}, _u = { class: "sub" }, Bu = { class: "mm-ob__btns" }, Su = ["disabled"], Du = ["disabled"], wu = {
  key: 2,
  class: "mm-ob__box",
  "data-test": "mm-ob-arbitrate"
}, Cu = { class: "sub" }, Tu = { class: "mm-ob__btns" }, Iu = ["disabled"], Mu = ["disabled"], Au = ["disabled"], ju = {
  key: 3,
  class: "ss-note info"
}, zu = {
  key: 4,
  class: "mm-ob__form",
  "data-test": "mm-ob-form"
}, Lu = { class: "ss-muted" }, Fu = { class: "ss-field" }, Pu = { class: "ss-field" }, Uu = { class: "ss-field" }, Ou = { class: "ss-field" }, Ru = ["placeholder"], qu = { class: "ss-actions" }, Ku = ["disabled"], Hu = {
  key: 2,
  class: "ss-empty"
}, Wu = {
  key: 3,
  class: "mm-ob__hist"
}, Gu = { class: "ss-chip" }, Yu = { class: "mm-ob__log" }, Ju = {
  key: 0,
  class: "ss-muted"
}, Qu = {
  key: 1,
  class: "mm-tl",
  "data-test": "mm-ob-log"
}, Zu = /* @__PURE__ */ e.defineComponent({
  __name: "ObjectionPanel",
  props: {
    task: {},
    can: {},
    names: {}
  },
  emits: ["changed"],
  setup(n, { emit: u }) {
    const l = n, d = u, N = {
      review_adopt: t.t("采纳并调整"),
      review_reject: t.t("驳回并说明"),
      arb_keep: t.t("维持原方案"),
      arb_adjust: t.t("按异议调整")
    }, s = Ae.useDialog(), a = Ee.useNotificationStore(), o = e.ref(!1), i = e.ref(""), g = e.ref(""), f = e.ref(""), k = e.reactive({ title: "", standard: "", due: "" }), c = e.computed(() => He(l.task) ? l.task.objection : null), E = e.computed(() => bt(l.names, c.value?.raisedBy, l.task.assigneeName)), b = e.computed(() => {
      const S = c.value?.review;
      return S ? S.decision === "adopt" ? t.t("已采纳") : t.t("已驳回") : t.t("待复核");
    }), p = e.computed(() => !!(l.can.review || l.can.reply || l.can.escalate || l.can.arbitrate)), r = e.computed(() => {
      const S = c.value?.stage;
      return S === "review" ? t.t("等待任务负责人 {name} 复核", { name: l.task.ownerName }) : S === "dept_reply" ? t.t("任务负责人已驳回，等待部门负责人 {name} 接受驳回或提交裁决", { name: E.value }) : S === "arbitration" ? t.t("已提交裁决，等待项目负责人裁决") : "";
    }), V = e.computed(() => [...l.task.objectionHistory ?? []].sort((S, L) => (L.resolvedAt || L.raisedAt) - (S.resolvedAt || S.raisedAt))), w = e.computed(() => ql(l.task.events));
    e.watch(() => [l.task.id, c.value?.stage], () => {
      g.value = "", i.value = "";
    });
    function R(S) {
      Object.assign(k, Wl(l.task)), f.value = "", g.value = S;
    }
    async function D(S, L, h) {
      o.value = !0, i.value = "";
      try {
        return await ee(S, L), a.success(h), g.value = "", d("changed"), !0;
      } catch (A) {
        return i.value = ne.errorMessage(A), !1;
      } finally {
        o.value = !1;
      }
    }
    async function z() {
      const S = l.task.id, L = f.value.trim(), h = Hl(k, l.task);
      switch (g.value) {
        case "review_adopt":
          await D("task.objection.review", { id: S, decision: "adopt", note: L, changes: h }, t.t("已采纳，任务回到待接收，等待部门负责人重新确认"));
          break;
        case "review_reject":
          await D("task.objection.review", { id: S, decision: "reject", note: L }, t.t("已驳回，等待部门负责人回应"));
          break;
        case "arb_keep":
          await D("task.objection.arbitrate", { id: S, decision: "keep", note: L }, t.t("已裁决：维持原方案"));
          break;
        case "arb_adjust":
          await D("task.objection.arbitrate", { id: S, decision: "adjust", note: L, changes: h }, t.t("已裁决：按异议调整"));
          break;
      }
    }
    async function C(S) {
      await s.confirm(S === "accept" ? { title: t.t("接受驳回"), message: t.t("接受后异议结束，任务回到发起前的状态，按原方案执行。") } : { title: t.t("提交裁决"), message: t.t("提交后由项目负责人裁决，裁决结果为最终结果。") }) && await D("task.objection.reply", { id: l.task.id, decision: S }, S === "accept" ? t.t("已接受驳回") : t.t("已提交项目负责人裁决"));
    }
    async function J(S) {
      const L = await s.prompt({
        title: t.t("删除该任务"),
        message: t.t("删除后任务变为「已取消」（终态，结项时视同完成），并通知相关负责人。请写明原因："),
        placeholder: t.t("例如：该事项已并入其它任务"),
        confirmLabel: t.t("删除任务")
      });
      if (L === null) return;
      const h = L.trim() || t.t("删除该任务");
      S === "review" ? await D("task.objection.review", { id: l.task.id, decision: "adopt", note: h, changes: { cancel: !0 } }, t.t("任务已删除")) : await D("task.objection.arbitrate", { id: l.task.id, decision: "adjust", note: h, changes: { cancel: !0 } }, t.t("任务已删除"));
    }
    return (S, L) => (e.openBlock(), e.createElementBlock("div", ru, [
      i.value ? (e.openBlock(), e.createElementBlock("p", iu, [
        L[13] || (L[13] = e.createElementVNode(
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
      c.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("h4", cu, [
            e.createTextVNode(
              e.toDisplayString(S.$t("当前分歧：{t}", { t: e.unref(Nt)[c.value.target] })) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              du,
              e.toDisplayString(c.value.kind === "change" ? S.$t("执行中申请变更") : S.$t("接收时提出异议")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", mu, [
            e.createElementVNode("article", uu, [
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
                  e.toDisplayString(S.$t("部门负责人")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "p",
                null,
                e.toDisplayString(c.value.reason),
                1
                /* TEXT */
              ),
              c.value.suggestion || c.value.suggestedDue ? (e.openBlock(), e.createElementBlock("p", pu, [
                e.createTextVNode(
                  e.toDisplayString(c.value.suggestion),
                  1
                  /* TEXT */
                ),
                c.value.suggestedDue ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(c.value.suggestion ? S.$t("，") : "") + e.toDisplayString(S.$t("建议截止调整为 {d}", { d: e.unref(Bt)(c.value.suggestedDue) })),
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
                e.toDisplayString(e.unref(xe)(c.value.raisedAt)),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("article", vu, [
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
                  e.toDisplayString(b.value),
                  1
                  /* TEXT */
                )
              ]),
              c.value.review ? (e.openBlock(), e.createElementBlock(
                "p",
                ku,
                e.toDisplayString(c.value.review.note || "—"),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "p",
                yu,
                e.toDisplayString(S.$t("还没有复核意见")),
                1
                /* TEXT */
              )),
              c.value.review ? (e.openBlock(), e.createElementBlock(
                "time",
                gu,
                e.toDisplayString(e.unref(xe)(c.value.review.at)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 任务负责人复核 "),
          n.can.review ? (e.openBlock(), e.createElementBlock("section", fu, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(S.$t("你的复核")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              Nu,
              e.toDisplayString(S.$t("采纳后任务回到待接收，由部门负责人重新确认；驳回后由部门负责人决定接受驳回还是提交裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", Eu, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: o.value,
                "data-test": "mm-ob-reject",
                onClick: L[0] || (L[0] = (h) => R("review_reject"))
              }, e.toDisplayString(S.$t("驳回并说明")), 9, Vu),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: o.value,
                "data-test": "mm-ob-adopt",
                onClick: L[1] || (L[1] = (h) => R("review_adopt"))
              }, e.toDisplayString(S.$t("采纳并调整")), 9, $u)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: o.value,
              "data-test": "mm-ob-delete-review",
              onClick: L[2] || (L[2] = (h) => J("review"))
            }, [
              e.createTextVNode(
                e.toDisplayString(S.$t("更多：删除该任务")) + " ",
                1
                /* TEXT */
              ),
              L[14] || (L[14] = e.createElementVNode(
                "i",
                { class: "ri-arrow-right-s-line" },
                null,
                -1
                /* CACHED */
              ))
            ], 8, bu)
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 部门负责人回应驳回 "),
          n.can.reply || n.can.escalate ? (e.openBlock(), e.createElementBlock("section", hu, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(S.$t("任务负责人驳回了你的异议")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              _u,
              e.toDisplayString(S.$t("接受驳回则回到发起前的状态按原方案执行；不接受可以提交项目负责人裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", Bu, [
              n.can.reply ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn",
                disabled: o.value,
                "data-test": "mm-ob-accept-reject",
                onClick: L[3] || (L[3] = (h) => C("accept"))
              }, e.toDisplayString(S.$t("接受驳回")), 9, Su)) : e.createCommentVNode("v-if", !0),
              n.can.escalate ? (e.openBlock(), e.createElementBlock("button", {
                key: 1,
                type: "button",
                class: "ss-btn primary",
                disabled: o.value,
                "data-test": "mm-ob-escalate",
                onClick: L[4] || (L[4] = (h) => C("escalate"))
              }, e.toDisplayString(S.$t("提交裁决")), 9, Du)) : e.createCommentVNode("v-if", !0)
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 项目负责人裁决 "),
          n.can.arbitrate ? (e.openBlock(), e.createElementBlock("section", wu, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(S.$t("你的裁决（最终结果）")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              Cu,
              e.toDisplayString(S.$t("裁决后通知任务负责人和部门负责人，记入总结报告")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", Tu, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: o.value,
                "data-test": "mm-ob-keep",
                onClick: L[5] || (L[5] = (h) => R("arb_keep"))
              }, e.toDisplayString(S.$t("维持原方案")), 9, Iu),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: o.value,
                "data-test": "mm-ob-adjust",
                onClick: L[6] || (L[6] = (h) => R("arb_adjust"))
              }, e.toDisplayString(S.$t("按异议调整")), 9, Mu)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: o.value,
              "data-test": "mm-ob-delete-arbitrate",
              onClick: L[7] || (L[7] = (h) => J("arbitrate"))
            }, [
              e.createTextVNode(
                e.toDisplayString(S.$t("更多：删除该任务")) + " ",
                1
                /* TEXT */
              ),
              L[15] || (L[15] = e.createElementVNode(
                "i",
                { class: "ri-arrow-right-s-line" },
                null,
                -1
                /* CACHED */
              ))
            ], 8, Au)
          ])) : e.createCommentVNode("v-if", !0),
          p.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", ju, [
            L[16] || (L[16] = e.createElementVNode(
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
          g.value ? (e.openBlock(), e.createElementBlock("section", zu, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(N[g.value]),
              1
              /* TEXT */
            ),
            g.value === "review_adopt" || g.value === "arb_adjust" ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  Lu,
                  e.toDisplayString(S.$t("按异议改好任务内容；没改的项保持原样。")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("label", Fu, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(S.$t("任务标题")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": L[8] || (L[8] = (h) => k.title = h),
                      type: "text",
                      "data-test": "mm-ob-title"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, k.title]
                  ])
                ]),
                e.createElementVNode("label", Pu, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(S.$t("交付标准")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "textarea",
                    {
                      "onUpdate:modelValue": L[9] || (L[9] = (h) => k.standard = h),
                      rows: "2"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, k.standard]
                  ])
                ]),
                e.createElementVNode("label", Uu, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(S.$t("截止日期")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": L[10] || (L[10] = (h) => k.due = h),
                      type: "date",
                      "data-test": "mm-ob-due"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, k.due]
                  ])
                ])
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", Ou, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(g.value === "review_reject" ? S.$t("驳回理由") : S.$t("说明（可选）")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": L[11] || (L[11] = (h) => f.value = h),
                rows: "3",
                placeholder: g.value === "review_reject" ? S.$t("写明为什么维持原方案，部门负责人会看到") : "",
                "data-test": "mm-ob-note"
              }, null, 8, Ru), [
                [e.vModelText, f.value]
              ])
            ]),
            e.createElementVNode("div", qu, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary sm",
                disabled: o.value || g.value === "review_reject" && !f.value.trim(),
                "data-test": "mm-ob-submit",
                onClick: z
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
                  e.toDisplayString(S.$t("确认")),
                  1
                  /* TEXT */
                )
              ], 8, Ku),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: L[12] || (L[12] = (h) => g.value = "")
                },
                e.toDisplayString(S.$t("取消")),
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
        Hu,
        e.toDisplayString(S.$t("当前没有处理中的异议")),
        1
        /* TEXT */
      )),
      V.value.length ? (e.openBlock(), e.createElementBlock("section", Wu, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(S.$t("以往的异议")),
          1
          /* TEXT */
        ),
        e.createElementVNode("ul", null, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(V.value, (h) => (e.openBlock(), e.createElementBlock("li", {
              key: h.id
            }, [
              e.createElementVNode(
                "span",
                Gu,
                e.toDisplayString(h.kind === "change" ? S.$t("变更申请") : S.$t("异议")) + " · " + e.toDisplayString(e.unref(Nt)[h.target]),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(h.reason),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["ss-chip", h.outcome === "adopted" || h.outcome === "adjusted" ? "ok" : h.outcome === "cancelled" ? "bad" : ""])
                },
                e.toDisplayString(e.unref(Kl)(h.outcome)),
                3
                /* TEXT, CLASS */
              ),
              e.createElementVNode(
                "time",
                null,
                e.toDisplayString(e.unref(xe)(h.resolvedAt || h.raisedAt)),
                1
                /* TEXT */
              )
            ]))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", Yu, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(S.$t("变更记录")),
          1
          /* TEXT */
        ),
        w.value.length ? (e.openBlock(), e.createElementBlock("ol", Qu, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(w.value, (h, A) => (e.openBlock(), e.createElementBlock("li", { key: A }, [
              L[17] || (L[17] = e.createElementVNode(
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
                    e.toDisplayString(e.unref(bt)(n.names, h.by, h.by)),
                    1
                    /* TEXT */
                  ),
                  e.createTextVNode(
                    " " + e.toDisplayString(e.unref(Rl)(h)),
                    1
                    /* TEXT */
                  ),
                  h.note ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(S.$t("：")) + e.toDisplayString(h.note),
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
                  e.toDisplayString(e.unref(xe)(h.at)),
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
          Ju,
          e.toDisplayString(S.$t("没有变更记录")),
          1
          /* TEXT */
        ))
      ])
    ]));
  }
}), Xu = /* @__PURE__ */ ue(Zu, [["__scopeId", "data-v-16692f6c"]]), xu = ["aria-label"], ep = ["aria-label"], tp = {
  key: 0,
  class: "mm-td__loading"
}, lp = {
  key: 1,
  class: "ss-note danger"
}, np = { class: "mm-td__head" }, ap = { class: "mm-td__meta" }, op = {
  class: "mm-td__tabs",
  role: "tablist"
}, sp = ["aria-selected", "data-test", "onClick"], rp = ["aria-label"], ip = { class: "mm-td__body" }, cp = {
  key: 0,
  class: "mm-td__dl"
}, dp = { class: "pre" }, mp = { class: "pre" }, up = { class: "mm-td__prog" }, pp = { class: "mm-td__log" }, vp = {
  key: 0,
  class: "ss-empty"
}, kp = {
  key: 1,
  class: "mm-tl"
}, yp = {
  key: 0,
  class: "mm-tl__note"
}, gp = {
  key: 3,
  class: "mm-td__form",
  "data-test": "mm-form-progress"
}, fp = { class: "mm-td__range" }, Np = { class: "mm-td__status" }, Ep = { class: "mm-tag brand" }, Vp = { class: "ss-field" }, $p = ["placeholder"], bp = { class: "ss-actions" }, hp = ["disabled"], _p = {
  key: 4,
  class: "mm-td__form",
  "data-test": "mm-form-complete"
}, Bp = { class: "ss-muted" }, Sp = { class: "ss-field" }, Dp = ["placeholder"], wp = { class: "ss-actions" }, Cp = ["disabled"], Tp = {
  key: 5,
  class: "mm-td__form",
  "data-test": "mm-form-raise"
}, Ip = { class: "ss-muted" }, Mp = ["aria-label"], Ap = ["value"], jp = { class: "ss-field" }, zp = ["placeholder"], Lp = { class: "ss-field" }, Fp = ["placeholder"], Pp = {
  key: 0,
  class: "ss-field"
}, Up = ["min"], Op = { class: "ss-actions" }, Rp = ["disabled"], qp = {
  key: 0,
  class: "mm-td__foot"
}, Kp = ["disabled"], Hp = ["disabled"], Wp = ["disabled"], Gp = ["disabled"], Yp = ["disabled"], Jp = /* @__PURE__ */ e.defineComponent({
  __name: "TaskDetailPanel",
  props: {
    taskId: {},
    refreshSeq: { default: 0 }
  },
  emits: ["close", "changed", "role"],
  setup(n, { emit: u }) {
    const l = n, d = u, N = [
      { key: "detail", title: t.t("详情") },
      { key: "progress", title: t.t("进度记录") },
      { key: "objection", title: t.t("异议与变更") }
    ], s = Ee.useNotificationStore(), a = e.ref(null), o = e.ref(!1), i = e.ref(!1), g = e.ref(""), f = e.ref("detail"), k = e.ref(""), c = e.reactive({ percent: 0, note: "" }), E = e.ref(""), b = e.reactive({ target: "time", reason: "", suggestion: "", suggestedDue: "" }), p = e.computed(() => a.value?.task ?? null), r = e.computed(() => a.value?.can ?? {}), V = e.computed(() => !!p.value && He(p.value)), w = e.computed(() => !!(r.value.accept || r.value.object || r.value.progress || r.value.complete || r.value.change)), R = e.computed(() => [...p.value?.progressLog ?? []].sort((v, m) => m.at - v.at)), D = e.computed(() => r.value.object ? t.t("提出异议") : t.t("申请变更")), z = (v) => v === "done" ? "ok" : v === "in_progress" ? "brand" : v === "to_accept" ? "warn" : "";
    let C = 0, J = !1;
    e.onBeforeUnmount(() => {
      J = !0;
    });
    async function S(v) {
      const m = l.taskId;
      if (!m) return;
      const $ = ++C;
      o.value = !0, g.value = "";
      try {
        const W = await ee("task.get", { id: m });
        if (J || $ !== C || m !== l.taskId) return;
        a.value = W, d("role", Yl(W.task, me.value?.me.person?.id, W.project?.ownerId, W.can)), v && (f.value = Gl(W.task, W.can), k.value = "");
      } catch (W) {
        if (J || $ !== C) return;
        g.value = ne.errorMessage(W), v && (a.value = null);
      } finally {
        !J && $ === C && (o.value = !1);
      }
    }
    e.watch(() => l.taskId, () => {
      a.value = null, k.value = "", g.value = "", S(!0);
    }, { immediate: !0 }), e.watch(() => l.refreshSeq, () => {
      S(!1);
    });
    function L(v) {
      const m = p.value;
      m && (v === "progress" && Object.assign(c, { percent: Le(m.percent), note: "" }), v === "complete" && (E.value = ""), v === "raise" && Object.assign(b, { target: "time", reason: "", suggestion: "", suggestedDue: "" }), k.value = v);
    }
    async function h(v, m, $) {
      if (i.value) return;
      const W = l.taskId;
      i.value = !0, g.value = "";
      try {
        if (await ee(v, m), J) return;
        s.success($), k.value = "", l.taskId === W ? await A() : d("changed");
      } catch (B) {
        !J && l.taskId === W && (g.value = ne.errorMessage(B));
      } finally {
        J || (i.value = !1);
      }
    }
    async function A() {
      await S(!1), d("changed");
    }
    function j() {
      return h("task.accept", { id: l.taskId }, t.t("已接收任务"));
    }
    function x() {
      const v = Math.max(0, Math.min(100, Math.round(Number(c.percent) || 0)));
      return h("task.progress", { id: l.taskId, percent: v, note: c.note.trim(), status: "in_progress" }, t.t("进度已更新"));
    }
    function H() {
      return h("task.complete", { id: l.taskId, note: E.value.trim() || void 0 }, t.t("已标记完成，已通知任务负责人"));
    }
    function _() {
      const v = {
        id: l.taskId,
        target: b.target,
        reason: b.reason.trim(),
        suggestion: b.suggestion.trim()
      };
      return b.target === "time" && b.suggestedDue && (v.suggestedDue = b.suggestedDue), h("task.objection.raise", v, t.t("已提交，等待任务负责人复核")).then(() => {
        g.value || (f.value = "objection");
      });
    }
    return (v, m) => (e.openBlock(), e.createElementBlock("aside", {
      class: "mm-td",
      "aria-label": v.$t("任务详情"),
      "data-test": "mm-task-detail"
    }, [
      e.createElementVNode("button", {
        type: "button",
        class: "mm-td__close",
        "aria-label": v.$t("关闭"),
        "data-test": "mm-task-detail-close",
        onClick: m[0] || (m[0] = ($) => d("close"))
      }, [...m[18] || (m[18] = [
        e.createElementVNode(
          "i",
          { class: "ri-close-line" },
          null,
          -1
          /* CACHED */
        )
      ])], 8, ep),
      o.value && !a.value ? (e.openBlock(), e.createElementBlock("p", tp, [
        m[19] || (m[19] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(v.$t("加载中…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      g.value ? (e.openBlock(), e.createElementBlock("p", lp, [
        m[20] || (m[20] = e.createElementVNode(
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
      a.value && p.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createElementVNode("header", np, [
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["mm-tag", e.unref(Qt)(p.value)]),
                "data-test": "mm-task-status"
              },
              e.toDisplayString(e.unref(zl)(p.value)),
              3
              /* TEXT, CLASS */
            ),
            e.createElementVNode(
              "h3",
              null,
              e.toDisplayString(p.value.title),
              1
              /* TEXT */
            ),
            e.createElementVNode("p", ap, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(p.value.deptName) + " · " + e.toDisplayString(p.value.assigneeName),
                1
                /* TEXT */
              ),
              m[21] || (m[21] = e.createElementVNode(
                "i",
                { "aria-hidden": "true" },
                "|",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(v.$t("任务负责人 {name}", { name: p.value.ownerName })),
                1
                /* TEXT */
              ),
              m[22] || (m[22] = e.createElementVNode(
                "i",
                { "aria-hidden": "true" },
                "|",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass({ bad: p.value.overdue })
                },
                [
                  e.createTextVNode(
                    e.toDisplayString(v.$t("截止 {d}", { d: e.unref(Bt)(p.value.due) })),
                    1
                    /* TEXT */
                  ),
                  V.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(v.$t("（处理期间照常计时）")),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0),
                  p.value.overdue && p.value.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createTextVNode(
                        " · " + e.toDisplayString(v.$t("逾期 {n} 天", { n: p.value.overdueDays })),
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
          e.createElementVNode("nav", op, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(N, ($) => e.createElementVNode("button", {
                key: $.key,
                type: "button",
                role: "tab",
                "aria-selected": f.value === $.key,
                class: e.normalizeClass({ on: f.value === $.key }),
                "data-test": `mm-td-tab-${$.key}`,
                onClick: (W) => f.value = $.key
              }, [
                e.createTextVNode(
                  e.toDisplayString($.title),
                  1
                  /* TEXT */
                ),
                $.key === "objection" && V.value ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  class: "mm-dot",
                  "aria-label": v.$t("有处理中的异议")
                }, null, 8, rp)) : e.createCommentVNode("v-if", !0)
              ], 10, sp)),
              64
              /* STABLE_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", ip, [
            e.createCommentVNode(" 详情 "),
            f.value === "detail" ? (e.openBlock(), e.createElementBlock("dl", cp, [
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(v.$t("来源会议")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: m[1] || (m[1] = ($) => e.unref(Se)({ kind: "meeting", id: p.value.meetingId }))
                  },
                  e.toDisplayString(p.value.meetingTitle || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(v.$t("所属项目")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: m[2] || (m[2] = ($) => e.unref(Se)({ kind: "project", id: p.value.projectId }))
                  },
                  e.toDisplayString(p.value.projectName || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(v.$t("责任部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(Ze, {
                  name: p.value.assigneeName,
                  dept: p.value.deptName
                }, null, 8, ["name", "dept"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(v.$t("任务负责人")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(Ze, {
                  name: p.value.ownerName
                }, null, 8, ["name"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(v.$t("执行事项")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                dp,
                e.toDisplayString(p.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(v.$t("交付标准")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                mp,
                e.toDisplayString(p.value.standard || "—"),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(v.$t("完成时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                {
                  class: e.normalizeClass({ bad: p.value.overdue })
                },
                [
                  e.createTextVNode(
                    e.toDisplayString(p.value.due || "—"),
                    1
                    /* TEXT */
                  ),
                  p.value.overdue && p.value.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(v.$t("（逾期 {n} 天）", { n: p.value.overdueDays })),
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
                e.toDisplayString(v.$t("当前进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", up, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(["mm-bar", { bad: p.value.overdue }])
                  },
                  [
                    e.createElementVNode(
                      "b",
                      {
                        style: e.normalizeStyle({ width: `${e.unref(Le)(p.value.percent)}%` })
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
                  e.toDisplayString(e.unref(Le)(p.value.percent)) + "%",
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(v.$t("下发时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                null,
                e.toDisplayString(e.unref(Fe)(p.value.createdAt)),
                1
                /* TEXT */
              ),
              p.value.acceptedAt ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  e.createElementVNode(
                    "dt",
                    null,
                    e.toDisplayString(v.$t("接收时间")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(Fe)(p.value.acceptedAt)),
                    1
                    /* TEXT */
                  )
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0),
              p.value.doneAt ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 1 },
                [
                  e.createElementVNode(
                    "dt",
                    null,
                    e.toDisplayString(v.$t("完成于")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(Fe)(p.value.doneAt)),
                    1
                    /* TEXT */
                  )
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ])) : f.value === "progress" ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createCommentVNode(" 进度记录 "),
                e.createElementVNode("div", pp, [
                  R.value.length ? (e.openBlock(), e.createElementBlock("ol", kp, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(R.value, ($, W) => (e.openBlock(), e.createElementBlock("li", { key: W }, [
                        m[23] || (m[23] = e.createElementVNode(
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
                              e.toDisplayString(e.unref(bt)(a.value.names, $.by, $.by)),
                              1
                              /* TEXT */
                            ),
                            e.createTextVNode(
                              " " + e.toDisplayString(v.$t("更新进度到 {n}%", { n: e.unref(Le)($.percent) })) + " · ",
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-tag sm", z($.status)])
                              },
                              e.toDisplayString(e.unref(et)[$.status]),
                              3
                              /* TEXT, CLASS */
                            )
                          ]),
                          $.note ? (e.openBlock(), e.createElementBlock(
                            "p",
                            yp,
                            e.toDisplayString($.note),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          e.createElementVNode(
                            "time",
                            null,
                            e.toDisplayString(e.unref(xe)($.at)),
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
                    vp,
                    e.toDisplayString(v.$t("还没有进度记录")),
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
                e.createVNode(Xu, {
                  task: p.value,
                  can: a.value.can,
                  names: a.value.names,
                  onChanged: A
                }, null, 8, ["task", "can", "names"])
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )),
            e.createCommentVNode(" 动作表单 "),
            k.value === "progress" ? (e.openBlock(), e.createElementBlock("section", gp, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(v.$t("更新进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", fp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(v.$t("完成百分比")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": m[3] || (m[3] = ($) => c.percent = $),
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
                    c.percent,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": m[4] || (m[4] = ($) => c.percent = $),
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
                    c.percent,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                m[24] || (m[24] = e.createElementVNode(
                  "em",
                  null,
                  "%",
                  -1
                  /* CACHED */
                ))
              ]),
              e.createElementVNode("p", Np, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(v.$t("状态")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  Ep,
                  e.toDisplayString(e.unref(et).in_progress),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(p.value.status === "not_started" ? v.$t("第一次更新进度后，任务从「未开始」变为「进行中」；做完了用「标记完成」") : v.$t("做完了用「标记完成」")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("label", Vp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(v.$t("说明")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": m[5] || (m[5] = ($) => c.note = $),
                  rows: "3",
                  placeholder: v.$t("这周做了什么、遇到什么问题"),
                  "data-test": "mm-progress-note"
                }, null, 8, $p), [
                  [e.vModelText, c.note]
                ])
              ]),
              e.createElementVNode("div", bp, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: i.value,
                  "data-test": "mm-progress-submit",
                  onClick: x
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
                    e.toDisplayString(v.$t("提交进度")),
                    1
                    /* TEXT */
                  )
                ], 8, hp),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: m[6] || (m[6] = ($) => k.value = "")
                  },
                  e.toDisplayString(v.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            k.value === "complete" ? (e.openBlock(), e.createElementBlock("section", _p, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(v.$t("标记完成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                Bp,
                e.toDisplayString(v.$t("标记后通知任务负责人 {name}；完成后不能再改进度。", { name: p.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", Sp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(v.$t("完成说明（可选）")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": m[7] || (m[7] = ($) => E.value = $),
                  rows: "3",
                  placeholder: v.$t("交付物放在哪里、和交付标准的对照")
                }, null, 8, Dp), [
                  [e.vModelText, E.value]
                ])
              ]),
              e.createElementVNode("div", wp, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: i.value,
                  "data-test": "mm-complete-submit",
                  onClick: H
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
                    e.toDisplayString(v.$t("确认完成")),
                    1
                    /* TEXT */
                  )
                ], 8, Cp),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: m[8] || (m[8] = ($) => k.value = "")
                  },
                  e.toDisplayString(v.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            k.value === "raise" ? (e.openBlock(), e.createElementBlock("section", Tp, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(D.value),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                Ip,
                e.toDisplayString(v.$t("提交后由任务负责人 {name} 复核；处理期间任务照常计时，原截止日有效。", { name: p.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("div", {
                class: "mm-td__radios",
                role: "radiogroup",
                "aria-label": v.$t("分歧点")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(Nt), ($, W) => (e.openBlock(), e.createElementBlock(
                    "label",
                    {
                      key: W,
                      class: e.normalizeClass({ on: b.target === W })
                    },
                    [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": m[9] || (m[9] = (B) => b.target = B),
                        type: "radio",
                        value: W
                      }, null, 8, Ap), [
                        [e.vModelRadio, b.target]
                      ]),
                      e.createTextVNode(
                        e.toDisplayString($),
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
              ], 8, Mp),
              e.createElementVNode("label", jp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(v.$t("原因")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": m[10] || (m[10] = ($) => b.reason = $),
                  rows: "3",
                  placeholder: v.$t("为什么按原方案做不了"),
                  "data-test": "mm-raise-reason"
                }, null, 8, zp), [
                  [e.vModelText, b.reason]
                ])
              ]),
              e.createElementVNode("label", Lp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(v.$t("建议")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": m[11] || (m[11] = ($) => b.suggestion = $),
                  rows: "2",
                  placeholder: v.$t("你建议怎么调整"),
                  "data-test": "mm-raise-suggestion"
                }, null, 8, Fp), [
                  [e.vModelText, b.suggestion]
                ])
              ]),
              b.target === "time" ? (e.openBlock(), e.createElementBlock("label", Pp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(v.$t("建议的新截止日")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": m[12] || (m[12] = ($) => b.suggestedDue = $),
                  type: "date",
                  min: e.unref(Ul)(),
                  "data-test": "mm-raise-due"
                }, null, 8, Up), [
                  [e.vModelText, b.suggestedDue]
                ])
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", Op, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: i.value || !b.reason.trim() || !b.suggestion.trim(),
                  "data-test": "mm-raise-submit",
                  onClick: _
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
                    e.toDisplayString(v.$t("提交")),
                    1
                    /* TEXT */
                  )
                ], 8, Rp),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: m[13] || (m[13] = ($) => k.value = "")
                  },
                  e.toDisplayString(v.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          w.value && !k.value ? (e.openBlock(), e.createElementBlock("footer", qp, [
            r.value.accept ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              disabled: i.value,
              "data-test": "mm-task-accept",
              onClick: j
            }, [
              m[25] || (m[25] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-circle-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(v.$t("接收任务")),
                1
                /* TEXT */
              )
            ], 8, Kp)) : e.createCommentVNode("v-if", !0),
            r.value.object ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: i.value,
              "data-test": "mm-task-object",
              onClick: m[14] || (m[14] = ($) => L("raise"))
            }, [
              m[26] || (m[26] = e.createElementVNode(
                "i",
                { class: "ri-question-answer-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(v.$t("提出异议")),
                1
                /* TEXT */
              )
            ], 8, Hp)) : e.createCommentVNode("v-if", !0),
            r.value.progress ? (e.openBlock(), e.createElementBlock("button", {
              key: 2,
              type: "button",
              class: "ss-btn primary",
              disabled: i.value,
              "data-test": "mm-task-progress",
              onClick: m[15] || (m[15] = ($) => L("progress"))
            }, [
              m[27] || (m[27] = e.createElementVNode(
                "i",
                { class: "ri-line-chart-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(v.$t("更新进度")),
                1
                /* TEXT */
              )
            ], 8, Wp)) : e.createCommentVNode("v-if", !0),
            r.value.complete ? (e.openBlock(), e.createElementBlock("button", {
              key: 3,
              type: "button",
              class: "ss-btn",
              disabled: i.value,
              "data-test": "mm-task-complete",
              onClick: m[16] || (m[16] = ($) => L("complete"))
            }, [
              m[28] || (m[28] = e.createElementVNode(
                "i",
                { class: "ri-check-double-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(v.$t("标记完成")),
                1
                /* TEXT */
              )
            ], 8, Gp)) : e.createCommentVNode("v-if", !0),
            r.value.change ? (e.openBlock(), e.createElementBlock("button", {
              key: 4,
              type: "button",
              class: "ss-btn ghost",
              disabled: i.value,
              "data-test": "mm-task-change",
              onClick: m[17] || (m[17] = ($) => L("raise"))
            }, [
              m[29] || (m[29] = e.createElementVNode(
                "i",
                { class: "ri-edit-2-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(v.$t("申请变更")),
                1
                /* TEXT */
              )
            ], 8, Yp)) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 8, xu));
  }
}), Qp = /* @__PURE__ */ ue(Jp, [["__scopeId", "data-v-960b84a7"]]), Zp = {
  class: "mm-tasks",
  "data-test": "mm-tasks-tab"
}, Xp = { class: "mm-pagehead" }, xp = { class: "mm-search" }, ev = ["placeholder", "aria-label"], tv = {
  key: 0,
  class: "mm-banner",
  "data-test": "mm-plan-banner"
}, lv = { class: "mm-banner__n" }, nv = { class: "mm-banner__text" }, av = {
  key: 1,
  class: "ss-note danger"
}, ov = { class: "mm-tasks__main" }, sv = { class: "mm-tasks__bar" }, rv = ["aria-label"], iv = ["aria-selected", "title", "data-test", "onClick"], cv = { class: "mm-select" }, dv = { value: "status" }, mv = { value: "project" }, uv = { value: "dept" }, pv = { class: "mm-select" }, vv = { value: "" }, kv = ["value"], yv = ["disabled", "aria-label", "title"], gv = /* @__PURE__ */ e.defineComponent({
  __name: "TasksTab",
  emits: ["role"],
  setup(n, { expose: u, emit: l }) {
    const d = [
      { key: "received", title: t.t("我接收的"), hint: t.t("下发给我的部门、由我接收和执行的任务") },
      { key: "assigned", title: t.t("我分派的"), hint: t.t("我作为任务负责人确认下发的任务") },
      { key: "all", title: t.t("全部任务"), hint: t.t("我参与的项目里的全部任务") }
    ], N = {
      received: t.t("没有下发给你的任务"),
      all: t.t("你参与的项目里还没有任务"),
      assigned: t.t("你还没有下发过任务")
    }, s = e.ref("all"), a = e.ref("status"), o = e.ref(""), i = e.ref(""), g = e.ref([]), f = e.ref([]), k = e.ref([]), c = e.ref(""), E = e.ref(0), b = e.ref(!1), p = e.ref(""), r = l, V = e.computed(() => Pl(g.value, i.value)), w = e.computed(() => {
      const _ = k.value[0];
      if (!_) return "";
      const v = [_.title, _.subtitle].filter(Boolean).join(" · ");
      return k.value.length > 1 ? t.t("{line} 等 {n} 份", { line: v, n: k.value.length }) : v;
    });
    let R = 0;
    async function D() {
      const _ = ++R;
      b.value = !0;
      try {
        const v = await ee("task.list", { view: s.value, projectId: o.value || void 0 });
        if (_ !== R) return;
        g.value = Array.isArray(v) ? v : [], p.value = "";
      } catch (v) {
        _ === R && (p.value = ne.errorMessage(v));
      } finally {
        _ === R && (b.value = !1);
      }
    }
    async function z() {
      const [_, v] = await Promise.allSettled([
        ee("project.list", {}),
        ee("home.get")
      ]);
      _.status === "fulfilled" && Array.isArray(_.value) && (f.value = _.value.map((m) => ({ id: m.id, name: m.name }))), v.status === "fulfilled" && (k.value = (v.value?.todos ?? []).filter((m) => m.type === "confirm_plan"));
    }
    async function C() {
      E.value += 1, await Promise.all([D(), z()]);
    }
    e.watch([s, o], () => {
      D();
    });
    function J(_) {
      st.value = _, r("role", _);
    }
    e.watch(c, (_) => {
      _ || J("");
    });
    function S() {
      const _ = Me.value;
      if (_.tab !== "tasks" || _.link?.kind !== "task") return;
      const v = _.link.id;
      c.value = v, i.value = "", !g.value.some((m) => m.id === v) && (s.value !== "all" || o.value) && (s.value = "all", o.value = "");
    }
    e.watch(() => Me.value.seq, S);
    let L = null, h = null, A = 0;
    function j() {
      L && clearTimeout(L), L = setTimeout(() => {
        L = null, A = Date.now(), C();
      }, 250);
    }
    function x() {
      L || Date.now() - A < 800 || j();
    }
    u({ refresh: x });
    let H = !1;
    return e.onMounted(async () => {
      S(), A = Date.now(), await C(), !H && (S(), h = Ue((_) => {
        _.type !== "changed" || !["all", "task", "meeting", "project", "org"].includes(_.scope) || j();
      }));
    }), e.onBeforeUnmount(() => {
      H = !0, h?.(), h = null, L && clearTimeout(L), st.value = "";
    }), (_, v) => (e.openBlock(), e.createElementBlock("div", Zp, [
      e.createElementVNode("header", Xp, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(_.$t("任务")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(_.$t("会议决议拆出的任务，在这里接收、跟进、处理异议")),
          1
          /* TEXT */
        ),
        v[7] || (v[7] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", xp, [
          v[6] || (v[6] = e.createElementVNode(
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
            "onUpdate:modelValue": v[0] || (v[0] = (m) => i.value = m),
            type: "search",
            placeholder: _.$t("搜索任务"),
            "aria-label": _.$t("搜索任务"),
            "data-test": "mm-tasks-search"
          }, null, 8, ev), [
            [e.vModelText, i.value]
          ])
        ])
      ]),
      k.value.length ? (e.openBlock(), e.createElementBlock("section", tv, [
        e.createElementVNode(
          "span",
          lv,
          e.toDisplayString(k.value.length),
          1
          /* TEXT */
        ),
        e.createElementVNode("div", nv, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(_.$t("{n} 份执行方案待你确认", { n: k.value.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(w.value),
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
            onClick: v[1] || (v[1] = (m) => e.unref(Se)(k.value[0].link))
          },
          e.toDisplayString(_.$t("去确认方案")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      p.value ? (e.openBlock(), e.createElementBlock("p", av, [
        v[8] || (v[8] = e.createElementVNode(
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
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode(
        "section",
        {
          class: e.normalizeClass(["mm-tasks__card", { split: !!c.value }])
        },
        [
          e.createElementVNode("div", ov, [
            e.createElementVNode("div", sv, [
              e.createElementVNode("div", {
                class: "mm-seg",
                role: "tablist",
                "aria-label": _.$t("任务视图")
              }, [
                (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(d, (m) => e.createElementVNode("button", {
                    key: m.key,
                    type: "button",
                    role: "tab",
                    "aria-selected": s.value === m.key,
                    class: e.normalizeClass({ on: s.value === m.key }),
                    title: m.hint,
                    "data-test": `mm-tasks-view-${m.key}`,
                    onClick: ($) => s.value = m.key
                  }, e.toDisplayString(m.title), 11, iv)),
                  64
                  /* STABLE_FRAGMENT */
                ))
              ], 8, rv),
              e.createElementVNode("label", cv, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(_.$t("分组：")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "select",
                  {
                    "onUpdate:modelValue": v[2] || (v[2] = (m) => a.value = m),
                    "data-test": "mm-tasks-groupby"
                  },
                  [
                    e.createElementVNode(
                      "option",
                      dv,
                      e.toDisplayString(_.$t("状态")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "option",
                      mv,
                      e.toDisplayString(_.$t("项目")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "option",
                      uv,
                      e.toDisplayString(_.$t("部门")),
                      1
                      /* TEXT */
                    )
                  ],
                  512
                  /* NEED_PATCH */
                ), [
                  [e.vModelSelect, a.value]
                ]),
                v[9] || (v[9] = e.createElementVNode(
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
              e.createElementVNode("label", pv, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(_.$t("项目：")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "select",
                  {
                    "onUpdate:modelValue": v[3] || (v[3] = (m) => o.value = m),
                    "data-test": "mm-tasks-project"
                  },
                  [
                    e.createElementVNode(
                      "option",
                      vv,
                      e.toDisplayString(_.$t("全部")),
                      1
                      /* TEXT */
                    ),
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(f.value, (m) => (e.openBlock(), e.createElementBlock("option", {
                        key: m.id,
                        value: m.id
                      }, e.toDisplayString(m.name), 9, kv))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ],
                  512
                  /* NEED_PATCH */
                ), [
                  [e.vModelSelect, o.value]
                ]),
                v[10] || (v[10] = e.createElementVNode(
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
              v[11] || (v[11] = e.createElementVNode(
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
                "aria-label": _.$t("刷新"),
                title: _.$t("刷新"),
                onClick: C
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
              ], 8, yv)
            ]),
            e.createVNode(ll, {
              tasks: V.value,
              "group-by": a.value,
              "selected-id": c.value,
              "empty-text": b.value ? _.$t("加载中…") : i.value ? _.$t("没有匹配「{q}」的任务", { q: i.value }) : N[s.value],
              onSelect: v[4] || (v[4] = (m) => c.value = m.id)
            }, null, 8, ["tasks", "group-by", "selected-id", "empty-text"])
          ]),
          c.value ? (e.openBlock(), e.createBlock(Qp, {
            key: c.value,
            "task-id": c.value,
            "refresh-seq": E.value,
            onClose: v[5] || (v[5] = (m) => c.value = ""),
            onChanged: C,
            onRole: J
          }, null, 8, ["task-id", "refresh-seq"])) : e.createCommentVNode("v-if", !0)
        ],
        2
        /* CLASS */
      )
    ]));
  }
}), fv = /* @__PURE__ */ ue(gv, [["__scopeId", "data-v-6a0cb0ba"]]), Nv = {
  class: "mm-rv",
  "data-test": "mm-report-view"
}, Ev = { class: "mm-rv__head" }, Vv = { class: "mm-rv__meta" }, $v = { key: 0 }, bv = { key: 1 }, hv = {
  key: 2,
  class: "ok"
}, _v = ["aria-label"], Bv = { key: 0 }, Sv = { class: "mm-rv__hint" }, Dv = ["innerHTML"], wv = /* @__PURE__ */ e.defineComponent({
  __name: "ReportView",
  props: {
    report: {},
    approverName: {}
  },
  setup(n) {
    const u = n, l = e.computed(() => u.report.stats ?? { total: 0, done: 0, cancelled: 0, overdue: 0, onTime: 0, late: 0, completionRate: 0 }), d = e.computed(() => kt.renderMarkdown(u.report.markdown || ""));
    return (N, s) => (e.openBlock(), e.createElementBlock("article", Nv, [
      e.createElementVNode("header", Ev, [
        e.createElementVNode("div", Vv, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(n.report.kind === "summary" ? N.$t("项目总结报告") : N.$t("进度汇总报告")),
            1
            /* TEXT */
          ),
          n.report.periodFrom && n.report.periodTo ? (e.openBlock(), e.createElementBlock(
            "span",
            $v,
            e.toDisplayString(N.$t("统计区间 {a} ~ {b}", { a: e.unref(Et)(n.report.periodFrom), b: e.unref(Et)(n.report.periodTo) })),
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
            bv,
            e.toDisplayString(N.$t("修改于 {t}", { t: e.unref(Fe)(n.report.editedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          n.report.approvedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            hv,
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
          l.value.cancelled ? (e.openBlock(), e.createElementBlock("li", Bv, [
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
        ], 8, _v),
        e.createElementVNode("p", Sv, [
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
        innerHTML: d.value
      }, null, 8, Dv)
    ]));
  }
}), nl = /* @__PURE__ */ ue(wv, [["__scopeId", "data-v-776da457"]]), Cv = {
  class: "mm-prp",
  "data-test": "mm-project-reports"
}, Tv = { class: "mm-prp__bar" }, Iv = { class: "ss-muted" }, Mv = ["disabled"], Av = {
  key: 0,
  class: "ss-note warn"
}, jv = {
  key: 1,
  class: "ss-note danger"
}, zv = {
  key: 2,
  class: "ss-empty"
}, Lv = {
  key: 3,
  class: "mm-prp__split"
}, Fv = ["aria-label"], Pv = ["aria-selected", "data-test", "onClick"], Uv = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectReports",
  props: {
    project: {},
    focusReportId: { default: "" },
    canGenerate: { type: Boolean, default: !1 }
  },
  emits: ["changed"],
  setup(n, { emit: u }) {
    const l = n, d = u, N = Ee.useNotificationStore(), s = e.ref(!1), a = e.ref(""), o = e.ref(0), i = e.ref(""), g = e.ref(null);
    let f = null;
    const k = e.computed(() => {
      const p = [...l.project.weeklyReports ?? []];
      return g.value && !p.some((r) => r.id === g.value.id) && p.push(g.value), p.sort((r, V) => V.generatedAt - r.generatedAt);
    }), c = e.computed(() => k.value.find((p) => p.id === i.value) ?? k.value[0] ?? null), E = e.computed(() => me.value?.settings.reportCycleDays ?? 7);
    e.watch(() => [l.project.id, l.focusReportId], () => {
      i.value = l.focusReportId && k.value.some((p) => p.id === l.focusReportId) ? l.focusReportId : "";
    }, { immediate: !0 }), e.watch(() => l.project.id, () => {
      g.value = null, a.value = "";
    });
    async function b() {
      s.value = !0, a.value = "", o.value = 0;
      const p = Date.now();
      f = setInterval(() => {
        o.value = Math.floor((Date.now() - p) / 1e3);
      }, 1e3);
      try {
        const r = await ee("project.report.generate", { id: l.project.id });
        r?.id && (g.value = r, i.value = r.id), N.success(t.t("进度报告已生成")), d("changed");
      } catch (r) {
        a.value = ne.errorMessage(r);
      } finally {
        s.value = !1, f && clearInterval(f), f = null;
      }
    }
    return e.onBeforeUnmount(() => {
      f && clearInterval(f);
    }), (p, r) => (e.openBlock(), e.createElementBlock("div", Cv, [
      e.createElementVNode("div", Tv, [
        e.createElementVNode(
          "p",
          Iv,
          e.toDisplayString(n.canGenerate ? p.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人；项目负责人也可以现在手动生成一份。", { n: E.value }) : p.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人。", { n: E.value })),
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
          onClick: b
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
            e.toDisplayString(s.value ? p.$t("生成中… {s} 秒", { s: o.value }) : p.$t("生成一份进度报告")),
            1
            /* TEXT */
          )
        ], 8, Mv)) : e.createCommentVNode("v-if", !0)
      ]),
      s.value && o.value > 60 ? (e.openBlock(), e.createElementBlock("p", Av, [
        r[1] || (r[1] = e.createElementVNode(
          "i",
          { class: "ri-time-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(p.$t("比平时慢，模型还在写叙述；数字已由系统算好，模型不可用时会用模板兜底。")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      a.value ? (e.openBlock(), e.createElementBlock("p", jv, [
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
      k.value.length ? (e.openBlock(), e.createElementBlock("div", Lv, [
        e.createElementVNode("ul", {
          class: "mm-prp__list",
          role: "listbox",
          "aria-label": p.$t("进度报告列表")
        }, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(k.value, (V) => (e.openBlock(), e.createElementBlock("li", {
              key: V.id
            }, [
              e.createElementVNode("button", {
                type: "button",
                role: "option",
                "aria-selected": V.id === i.value,
                class: e.normalizeClass({ on: V.id === i.value }),
                "data-test": `mm-report-${V.id}`,
                onClick: (w) => i.value = V.id
              }, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(V.periodFrom && V.periodTo ? `${e.unref($t)(V.periodFrom)} ~ ${e.unref($t)(V.periodTo)}` : e.unref(Fe)(V.generatedAt)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(p.$t("完成率 {p}% · 逾期 {n}", { p: e.unref(Le)(V.stats?.completionRate), n: V.stats?.overdue ?? 0 })),
                  1
                  /* TEXT */
                )
              ], 10, Pv)
            ]))),
            128
            /* KEYED_FRAGMENT */
          ))
        ], 8, Fv),
        c.value ? (e.openBlock(), e.createBlock(nl, {
          key: 0,
          report: c.value
        }, null, 8, ["report"])) : e.createCommentVNode("v-if", !0)
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        zv,
        e.toDisplayString(p.$t("还没有进度报告")),
        1
        /* TEXT */
      ))
    ]));
  }
}), Ov = /* @__PURE__ */ ue(Uv, [["__scopeId", "data-v-27c1c06c"]]), Rv = {
  class: "mm-psm",
  "data-test": "mm-project-summary"
}, qv = {
  key: 0,
  class: "ss-note danger"
}, Kv = {
  key: 1,
  class: "ss-empty"
}, Hv = {
  key: 0,
  class: "mm-psm__wait",
  "data-test": "mm-summary-waiting"
}, Wv = {
  key: 1,
  class: "mm-psm__wait failed",
  "data-test": "mm-summary-missing"
}, Gv = ["disabled"], Yv = {
  key: 0,
  class: "ss-note info"
}, Jv = {
  key: 1,
  class: "mm-psm__bar"
}, Qv = { class: "ss-muted" }, Zv = ["disabled"], Xv = ["disabled"], xv = ["disabled"], ek = { class: "ss-muted" }, tk = ["disabled"], lk = ["disabled"], nk = {
  key: 2,
  class: "ss-note info"
}, ak = {
  key: 3,
  class: "ss-note ok"
}, ok = ["aria-label"], sk = /* @__PURE__ */ e.defineComponent({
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
    const l = n, d = u, N = Ae.useDialog(), s = Ee.useNotificationStore(), a = e.ref(!1), o = e.ref(""), i = e.ref(""), g = e.ref(!1), f = e.ref(""), k = e.ref(Date.now());
    let c = null;
    const E = e.computed(() => l.project.summary ?? null), b = e.computed(() => l.members?.find((z) => z.id === E.value?.approvedBy)?.name || ""), p = e.computed(() => {
      const z = l.project.closeCheck?.at, C = z ? Math.max(0, Math.floor((k.value - z) / 1e3)) : 0;
      return z ? C > 300 ? t.t("已经 {m} 分钟了，比平时慢；可以点「重新生成」再试一次", { m: Math.floor(C / 60) }) : t.t("已用时 {s} 秒；生成完会自动显示在这里", { s: C }) : t.t("生成完会自动显示在这里");
    });
    e.watch(() => l.project.id, () => {
      g.value = !1, i.value = "";
    }), e.onMounted(() => {
      c = setInterval(() => {
        k.value = Date.now();
      }, 1e3);
    }), e.onBeforeUnmount(() => {
      c && clearInterval(c);
    });
    async function r(z, C, J, S) {
      a.value = !0, o.value = z, i.value = "";
      try {
        return await ee(C, J), s.success(S), d("changed"), !0;
      } catch (L) {
        return i.value = ne.errorMessage(L), !1;
      } finally {
        a.value = !1, o.value = "";
      }
    }
    function V() {
      f.value = E.value?.markdown ?? "", g.value = !0;
    }
    async function w() {
      await r("save", "project.summary.save", { id: l.project.id, markdown: f.value }, t.t("总结报告已保存")) && (g.value = !1);
    }
    async function R(z) {
      z && !await N.confirm({
        title: t.t("重新生成总结报告"),
        message: E.value?.editedAt ? t.t("重新生成会覆盖你在线修改过的内容，确定吗？") : t.t("按当前项目数据重新生成一份总结报告？"),
        danger: !!E.value?.editedAt
      }) || await r("regen", "project.summary.regenerate", { id: l.project.id }, t.t("总结报告已重新生成"));
    }
    async function D() {
      await N.confirm({
        title: t.t("审核通过并归档"),
        message: t.t("归档后项目全部只读、不能重新激活，并通知全部项目成员。确定审核通过吗？"),
        confirmLabel: t.t("通过并归档")
      }) && await r("approve", "project.summary.approve", { id: l.project.id }, t.t("项目已归档"));
    }
    return (z, C) => (e.openBlock(), e.createElementBlock("div", Rv, [
      i.value ? (e.openBlock(), e.createElementBlock("p", qv, [
        C[4] || (C[4] = e.createElementVNode(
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
        Kv,
        e.toDisplayString(z.$t("项目还在进行中。项目负责人「发起结项」且检查通过后，AI 会在这里生成项目总结报告（概况、关键决策、任务按期 / 延期完成情况、变更与裁决记录），审核通过后归档。")),
        1
        /* TEXT */
      )) : E.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          n.generating ? (e.openBlock(), e.createElementBlock("p", Yv, [
            C[8] || (C[8] = e.createElementVNode(
              "i",
              { class: "ri-loader-4-line spin" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(z.$t("AI 正在重新生成总结报告，生成完会自动刷新")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          n.project.status === "closing" && n.can.reviewSummary ? (e.openBlock(), e.createElementBlock("div", Jv, [
            g.value ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createElementVNode(
                  "p",
                  ek,
                  e.toDisplayString(z.$t("直接改 Markdown 正文；统计数字以系统计算为准，不随正文修改。")),
                  1
                  /* TEXT */
                ),
                C[11] || (C[11] = e.createElementVNode(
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
                  onClick: C[2] || (C[2] = (J) => g.value = !1)
                }, e.toDisplayString(z.$t("取消")), 9, tk),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: a.value || !f.value.trim(),
                  "data-test": "mm-summary-save",
                  onClick: w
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
                    e.toDisplayString(z.$t("保存修改")),
                    1
                    /* TEXT */
                  )
                ], 8, lk)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  Qv,
                  e.toDisplayString(z.$t("看一遍总结，需要的话在线修改；审核通过后项目归档，全部只读，并通知项目成员。")),
                  1
                  /* TEXT */
                ),
                C[10] || (C[10] = e.createElementVNode(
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
                  onClick: V
                }, [
                  C[9] || (C[9] = e.createElementVNode(
                    "i",
                    { class: "ri-edit-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(z.$t("在线修改")),
                    1
                    /* TEXT */
                  )
                ], 8, Zv),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm",
                  disabled: a.value || n.generating,
                  "data-test": "mm-summary-regen",
                  onClick: C[1] || (C[1] = (J) => R(!0))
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
                    e.toDisplayString(z.$t("重新生成")),
                    1
                    /* TEXT */
                  )
                ], 8, Xv),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: a.value || n.generating,
                  "data-test": "mm-summary-approve",
                  onClick: D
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
                    e.toDisplayString(z.$t("审核通过并归档")),
                    1
                    /* TEXT */
                  )
                ], 8, xv)
              ],
              64
              /* STABLE_FRAGMENT */
            ))
          ])) : n.project.status === "closing" ? (e.openBlock(), e.createElementBlock("p", nk, [
            C[12] || (C[12] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(z.$t("总结报告待项目负责人审核，审核通过后项目归档。")),
              1
              /* TEXT */
            )
          ])) : n.project.status === "archived" ? (e.openBlock(), e.createElementBlock("p", ak, [
            C[13] || (C[13] = e.createElementVNode(
              "i",
              { class: "ri-archive-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(z.$t("项目已归档，全部内容只读。")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          g.value ? e.withDirectives((e.openBlock(), e.createElementBlock("textarea", {
            key: 4,
            "onUpdate:modelValue": C[3] || (C[3] = (J) => f.value = J),
            class: "mm-psm__editor",
            rows: "24",
            "aria-label": z.$t("总结报告正文"),
            "data-test": "mm-summary-editor"
          }, null, 8, ok)), [
            [e.vModelText, f.value]
          ]) : (e.openBlock(), e.createBlock(nl, {
            key: 5,
            report: E.value,
            "approver-name": b.value
          }, null, 8, ["report", "approver-name"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          n.generating || a.value && o.value === "regen" ? (e.openBlock(), e.createElementBlock("div", Hv, [
            C[5] || (C[5] = e.createElementVNode(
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
                e.toDisplayString(z.$t("AI 正在生成项目总结报告…")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(p.value),
                1
                /* TEXT */
              )
            ])
          ])) : (e.openBlock(), e.createElementBlock("div", Wv, [
            C[7] || (C[7] = e.createElementVNode(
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
                e.toDisplayString(z.$t("总结报告还没有生成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(n.isOwner ? z.$t("上次生成可能没成功，点「重新生成」再试一次") : z.$t("等项目负责人重新生成")),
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
              onClick: C[0] || (C[0] = (J) => R(!1))
            }, [
              C[6] || (C[6] = e.createElementVNode(
                "i",
                { class: "ri-refresh-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(z.$t("重新生成")),
                1
                /* TEXT */
              )
            ], 8, Gv)) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      ))
    ]));
  }
}), rk = /* @__PURE__ */ ue(sk, [["__scopeId", "data-v-a7ff6e93"]]), al = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/TModal.vue"];
if (!al) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/TModal.vue");
const mt = al.default, ik = { class: "mm-pp" }, ck = {
  key: 0,
  class: "mm-pp__chosen"
}, dk = ["aria-label", "onClick"], mk = { key: 1 }, uk = { class: "mm-pp__search" }, pk = ["placeholder"], vk = ["aria-multiselectable"], kk = { class: "mm-pp__dept" }, yk = ["aria-selected", "disabled", "data-test", "onClick"], gk = { key: 0 }, fk = {
  key: 1,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Nk = {
  key: 0,
  class: "mm-pp__empty"
}, Ek = /* @__PURE__ */ e.defineComponent({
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
    const l = n, d = u, N = e.ref(""), s = e.computed(() => {
      const c = l.modelValue;
      return Array.isArray(c) ? c : c ? [c] : [];
    }), a = (c) => s.value.includes(c), o = (c) => l.depts.find((E) => E.id === c)?.name || "", i = e.computed(() => l.people.filter((c) => !c.left)), g = e.computed(() => s.value.map((c) => l.people.find((E) => E.id === c)).filter((c) => !!c)), f = e.computed(() => {
      const c = [], E = /* @__PURE__ */ new Map();
      for (const b of i.value) {
        if (!wt(b, o(b.deptId), N.value)) continue;
        const p = E.get(b.deptId) ?? [];
        p.push(b), E.set(b.deptId, p);
      }
      for (const b of l.depts) {
        const p = E.get(b.id);
        p?.length && c.push({ id: b.id, name: b.name, people: p }), E.delete(b.id);
      }
      for (const [b, p] of E) c.push({ id: b, name: o(b) || "—", people: p });
      return c;
    });
    function k(c) {
      if (!l.multiple) {
        d("update:modelValue", c);
        return;
      }
      if (a(c)) {
        if (l.locked?.includes(c)) return;
        d("update:modelValue", s.value.filter((E) => E !== c));
      } else
        d("update:modelValue", [...s.value, c]);
    }
    return (c, E) => (e.openBlock(), e.createElementBlock("div", ik, [
      n.multiple && g.value.length ? (e.openBlock(), e.createElementBlock("div", ck, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(g.value, (b) => (e.openBlock(), e.createElementBlock("span", {
            key: b.id,
            class: "mm-pp__chip"
          }, [
            e.createElementVNode(
              "i",
              {
                style: e.normalizeStyle({ background: e.unref(ge)(b.name).color }),
                "aria-hidden": "true"
              },
              e.toDisplayString(e.unref(ge)(b.name).text),
              5
              /* TEXT, STYLE */
            ),
            e.createTextVNode(
              e.toDisplayString(b.name) + " ",
              1
              /* TEXT */
            ),
            n.locked?.includes(b.id) ? (e.openBlock(), e.createElementBlock(
              "em",
              mk,
              e.toDisplayString(n.lockedHint || ""),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              "aria-label": c.$t("移除 {name}", { name: b.name }),
              onClick: (p) => k(b.id)
            }, [...E[1] || (E[1] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, dk))
          ]))),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", uk, [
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
          "onUpdate:modelValue": E[0] || (E[0] = (b) => N.value = b),
          type: "search",
          placeholder: c.$t("搜索姓名、部门")
        }, null, 8, pk), [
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
          e.renderList(f.value, (b) => (e.openBlock(), e.createElementBlock("li", {
            key: b.id
          }, [
            e.createElementVNode(
              "p",
              kk,
              e.toDisplayString(b.name),
              1
              /* TEXT */
            ),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(b.people, (p) => (e.openBlock(), e.createElementBlock("button", {
                key: p.id,
                type: "button",
                role: "option",
                class: e.normalizeClass(["mm-pp__opt", { on: a(p.id) }]),
                "aria-selected": a(p.id),
                disabled: n.locked?.includes(p.id) && a(p.id),
                "data-test": `mm-pp-${p.id}`,
                onClick: (r) => k(p.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    style: e.normalizeStyle({ background: e.unref(ge)(p.name).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(ge)(p.name).text),
                  5
                  /* TEXT, STYLE */
                ),
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(p.name),
                  1
                  /* TEXT */
                ),
                p.title ? (e.openBlock(), e.createElementBlock(
                  "small",
                  gk,
                  e.toDisplayString(p.title),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                a(p.id) ? (e.openBlock(), e.createElementBlock("b", fk)) : e.createCommentVNode("v-if", !0)
              ], 10, yk))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]))),
          128
          /* KEYED_FRAGMENT */
        )),
        f.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "li",
          Nk,
          e.toDisplayString(c.$t("没有匹配的人员")),
          1
          /* TEXT */
        ))
      ], 12, vk)
    ]));
  }
}), Ke = /* @__PURE__ */ ue(Ek, [["__scopeId", "data-v-60f28bb6"]]), Vk = {
  class: "mm-pmd",
  "data-test": "mm-project-members"
}, $k = { class: "ss-muted" }, bk = {
  key: 0,
  class: "ss-muted"
}, hk = {
  key: 1,
  class: "ss-note danger",
  "data-test": "mm-pm-error"
}, _k = ["disabled"], Bk = /* @__PURE__ */ e.defineComponent({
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
    const l = n, d = u, N = e.ref([]), s = e.ref([]), a = e.ref([]), o = e.ref(!1), i = e.ref(""), g = e.computed(() => a.value.length !== l.memberIds.length || a.value.some((c) => !l.memberIds.includes(c))), f = e.computed(() => l.memberIds.filter((c) => !a.value.includes(c)).map((c) => N.value.find((E) => E.id === c)?.name || l.members?.find((E) => E.id === c)?.name || c));
    e.watch(() => l.open, async (c) => {
      if (c) {
        a.value = [...l.memberIds], i.value = "";
        try {
          const E = await ee("people.list"), b = (l.members ?? []).filter((p) => !(E?.people ?? []).some((r) => r.id === p.id)).map((p) => ({ ...p, left: !1 }));
          N.value = [...E?.people ?? [], ...b], s.value = E?.depts ?? [];
        } catch (E) {
          i.value = ne.errorMessage(E);
        }
      }
    }, { immediate: !0 });
    async function k() {
      o.value = !0, i.value = "";
      try {
        const c = [.../* @__PURE__ */ new Set([l.ownerId, ...a.value])], E = await ee("project.members", { id: l.projectId, memberIds: c });
        d("saved", E);
      } catch (c) {
        i.value = ne.errorMessage(c);
      } finally {
        o.value = !1;
      }
    }
    return (c, E) => (e.openBlock(), e.createBlock(mt, {
      open: n.open,
      title: c.$t("编辑成员"),
      icon: "ri-team-line",
      size: "md",
      onClose: E[2] || (E[2] = (b) => d("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: E[1] || (E[1] = (b) => d("close"))
          },
          e.toDisplayString(c.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: o.value || !g.value,
          "data-test": "mm-pm-save",
          onClick: k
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
            e.toDisplayString(c.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, _k)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", Vk, [
          e.createElementVNode(
            "p",
            $k,
            e.toDisplayString(c.$t("项目负责人不能移除；成员还有未完成的待办或任务时也不能移除。")),
            1
            /* TEXT */
          ),
          e.createVNode(Ke, {
            modelValue: a.value,
            "onUpdate:modelValue": E[0] || (E[0] = (b) => a.value = b),
            people: N.value,
            depts: s.value,
            locked: [n.ownerId],
            "locked-hint": c.$t("负责人"),
            "max-height": 300
          }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"]),
          f.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            bk,
            e.toDisplayString(c.$t("将移除：{names}", { names: f.value.join(c.$t("、")) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          i.value ? (e.openBlock(), e.createElementBlock("p", hk, [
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
}), Sk = /* @__PURE__ */ ue(Bk, [["__scopeId", "data-v-a1802897"]]), Dk = {
  class: "mm-pd",
  "data-test": "mm-project-detail"
}, wk = {
  key: 0,
  class: "mm-pd__loading"
}, Ck = {
  key: 1,
  class: "ss-note danger"
}, Tk = { class: "mm-pd__head" }, Ik = { class: "mm-pd__titlerow" }, Mk = ["aria-label"], Ak = ["aria-current"], jk = ["aria-label", "aria-expanded"], zk = {
  key: 0,
  class: "mm-more__menu",
  role: "menu"
}, Lk = ["disabled"], Fk = ["disabled"], Pk = { class: "mm-pd__meta" }, Uk = {
  key: 0,
  class: "mm-pd__desc"
}, Ok = {
  key: 1,
  class: "mm-pd__fail",
  "data-test": "mm-close-fail"
}, Rk = ["aria-label"], qk = { class: "ss-muted" }, Kk = { class: "mm-block-list" }, Hk = { class: "t" }, Wk = ["onClick"], Gk = {
  class: "mm-pd__stats",
  "data-test": "mm-project-stats"
}, Yk = { class: "brand" }, Jk = {
  class: "mm-pd__tabs",
  role: "tablist"
}, Qk = ["aria-selected", "data-test", "onClick"], Zk = { key: 0 }, Xk = {
  key: 2,
  class: "mm-pd__ov"
}, xk = { class: "mm-pd__ovl" }, ey = {
  key: 0,
  class: "mm-pd__blockers",
  "data-test": "mm-close-blockers"
}, ty = { class: "mm-block-list" }, ly = ["title"], ny = { key: 0 }, ay = ["data-test", "onClick"], oy = {
  key: 1,
  class: "ss-note ok"
}, sy = { class: "mm-pd__depts" }, ry = {
  key: 0,
  class: "ss-muted"
}, iy = { key: 1 }, cy = { class: "n" }, dy = { class: "mm-bar wide" }, my = { class: "v" }, uy = { class: "mm-pd__ovr" }, py = { class: "mm-pd__decisions" }, vy = {
  key: 0,
  class: "ss-muted"
}, ky = {
  key: 1,
  class: "mm-tl"
}, yy = ["onClick"], gy = { class: "mm-pd__members" }, fy = { class: "mm-avs" }, Ny = ["title", "aria-label"], Ey = { class: "mm-pd__list" }, Vy = { class: "mm-pd__listbar" }, $y = { class: "ss-muted" }, by = {
  key: 0,
  class: "ss-empty"
}, hy = ["data-test", "onClick"], _y = { class: "t" }, By = {
  key: 0,
  class: "mm-tag warn"
}, Sy = { class: "mm-pd__list" }, Dy = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectDetail",
  props: {
    projectId: {},
    refreshSeq: { default: 0 },
    focus: { default: null }
  },
  emits: ["changed", "role"],
  setup(n, { emit: u }) {
    const l = n, d = u, N = Ae.useDialog(), s = Ee.useNotificationStore(), a = e.ref(null), o = e.ref(!1), i = e.ref(!1), g = e.ref(""), f = e.ref("overview"), k = e.ref(""), c = e.ref(null), E = e.ref(!1), b = e.ref(!1), p = e.ref(!1), r = e.ref(null), V = e.computed(() => a.value?.project ?? null), w = e.computed(() => V.value ? Ql(V.value.status) : 0), R = e.computed(() => Ft(a.value?.closeBlockers)), D = e.computed(() => !!V.value && V.value.ownerId === me.value?.me.person?.id), z = e.computed(() => [
      { key: "overview", title: t.t("概览"), count: void 0 },
      { key: "meetings", title: t.t("会议"), count: a.value?.meetings.length ?? 0 },
      { key: "tasks", title: t.t("任务"), count: a.value?.tasks.length ?? 0 },
      { key: "reports", title: t.t("进度报告"), count: V.value?.weeklyReports?.length ?? 0 },
      { key: "summary", title: t.t("总结报告"), count: void 0 }
    ]);
    function C(_) {
      return _ === "failed" ? "bad" : _ === "dispatched" || _ === "ended" ? "ok" : _ === "processing" ? "brand" : "warn";
    }
    let J = 0, S = !1;
    async function L() {
      const _ = l.projectId;
      if (!_) return;
      const v = ++J;
      o.value = !0;
      try {
        const m = await ee("project.get", { id: _ });
        if (S || v !== J || _ !== l.projectId) return;
        a.value = m, d("role", Jl(m.project, me.value?.me.person?.id)), g.value = "";
      } catch (m) {
        !S && v === J && (g.value = ne.errorMessage(m));
      } finally {
        !S && v === J && (o.value = !1);
      }
    }
    e.watch(() => l.projectId, () => {
      a.value = null, c.value = null, E.value = !1, b.value = !1, p.value = !1, k.value = "", f.value = "overview", L();
    }, { immediate: !0 }), e.watch(() => l.refreshSeq, () => {
      L();
    }), e.watch(() => l.focus?.seq, () => {
      l.focus && (f.value = l.focus.tab, k.value = l.focus.reportId || "");
    }, { immediate: !0 });
    async function h() {
      if (!V.value || i.value) return;
      const _ = V.value.id;
      if (!(!await N.confirm({
        title: t.t("发起结项"),
        message: t.t("先检查：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。通过后项目进入「结项中」，不能再新建会议和任务，也不能撤回；AI 随后生成总结报告交你审核。"),
        confirmLabel: t.t("检查并结项")
      }) || S || l.projectId !== _)) {
        i.value = !0, g.value = "";
        try {
          const m = await ee("project.close", { id: _ });
          if (S) return;
          if (l.projectId !== _) {
            d("changed");
            return;
          }
          m?.ok ? (c.value = null, s.success(t.t("结项检查通过，项目进入结项中，AI 正在生成总结报告")), f.value = "summary") : c.value = Ft(m?.items), await L(), d("changed");
        } catch (m) {
          !S && l.projectId === _ && (g.value = ne.errorMessage(m));
        } finally {
          S || (i.value = !1);
        }
      }
    }
    async function A() {
      await L(), d("changed");
    }
    async function j() {
      b.value = !1, s.success(t.t("成员已更新")), await L(), d("changed");
    }
    function x(_) {
      p.value = !1, d("changed"), _ && Se({ kind: "meeting", id: _ });
    }
    function H(_) {
      E.value && r.value && !r.value.contains(_.target) && (E.value = !1);
    }
    return e.onMounted(() => document.addEventListener("click", H)), e.onBeforeUnmount(() => {
      S = !0, document.removeEventListener("click", H);
    }), (_, v) => (e.openBlock(), e.createElementBlock("section", Dk, [
      o.value && !a.value ? (e.openBlock(), e.createElementBlock("p", wk, [
        v[8] || (v[8] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(_.$t("加载中…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      g.value ? (e.openBlock(), e.createElementBlock("p", Ck, [
        v[9] || (v[9] = e.createElementVNode(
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
      a.value && V.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 顶部：名称 + 状态 + 进度条（sticky，滚动时始终可见） "),
          e.createElementVNode("header", Tk, [
            e.createElementVNode("div", Ik, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(V.value.name),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", e.unref(Zl)(V.value.status)]),
                  "data-test": "mm-project-status"
                },
                e.toDisplayString(e.unref(rt)[V.value.status]),
                3
                /* TEXT, CLASS */
              ),
              v[14] || (v[14] = e.createElementVNode(
                "span",
                { class: "grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ol", {
                class: "mm-steps",
                "aria-label": _.$t("项目状态")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(Zt), (m, $) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: m },
                    [
                      $ > 0 ? (e.openBlock(), e.createElementBlock(
                        "li",
                        {
                          key: 0,
                          class: e.normalizeClass(["mm-steps__line", { done: $ <= w.value }]),
                          "aria-hidden": "true"
                        },
                        null,
                        2
                        /* CLASS */
                      )) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("li", {
                        class: e.normalizeClass(["mm-steps__step", { done: $ < w.value, on: $ === w.value }]),
                        "aria-current": $ === w.value ? "step" : void 0
                      }, [
                        v[10] || (v[10] = e.createElementVNode(
                          "i",
                          { "aria-hidden": "true" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(e.unref(rt)[m]),
                          1
                          /* TEXT */
                        )
                      ], 10, Ak)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 8, Mk),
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
                    "aria-label": _.$t("更多"),
                    "aria-expanded": E.value,
                    "data-test": "mm-project-more",
                    onClick: v[0] || (v[0] = e.withModifiers((m) => E.value = !E.value, ["stop"]))
                  }, [...v[11] || (v[11] = [
                    e.createElementVNode(
                      "i",
                      { class: "ri-more-fill" },
                      null,
                      -1
                      /* CACHED */
                    )
                  ])], 8, jk),
                  E.value ? (e.openBlock(), e.createElementBlock("div", zk, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      disabled: !a.value.can.editMembers,
                      "data-test": "mm-project-edit-members",
                      onClick: v[1] || (v[1] = (m) => {
                        E.value = !1, b.value = !0;
                      })
                    }, [
                      v[12] || (v[12] = e.createElementVNode(
                        "i",
                        { class: "ri-team-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(_.$t("编辑成员")),
                        1
                        /* TEXT */
                      )
                    ], 8, Lk),
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      onClick: v[2] || (v[2] = (m) => {
                        E.value = !1, L();
                      })
                    }, [
                      v[13] || (v[13] = e.createElementVNode(
                        "i",
                        { class: "ri-refresh-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(_.$t("刷新")),
                        1
                        /* TEXT */
                      )
                    ])
                  ])) : e.createCommentVNode("v-if", !0)
                ],
                512
                /* NEED_PATCH */
              ),
              a.value.can.close && V.value.status === "active" ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn primary",
                disabled: i.value,
                "data-test": "mm-project-close",
                onClick: h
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
                  e.toDisplayString(_.$t("发起结项")),
                  1
                  /* TEXT */
                )
              ], 8, Fk)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode(
              "p",
              Pk,
              e.toDisplayString(_.$t("负责人 {owner} · {n} 位成员 · {date} 创建", { owner: a.value.ownerName, n: a.value.members.length, date: e.unref(Et)(V.value.createdAt) })),
              1
              /* TEXT */
            )
          ]),
          V.value.desc ? (e.openBlock(), e.createElementBlock(
            "p",
            Uk,
            e.toDisplayString(V.value.desc),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 结项检查不通过：列出未完成事项 "),
          c.value ? (e.openBlock(), e.createElementBlock("section", Ok, [
            e.createElementVNode("header", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(_.$t("结项检查未通过，还有 {n} 项未完成", { n: c.value.length })),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-x",
                "aria-label": _.$t("关闭"),
                onClick: v[3] || (v[3] = (m) => c.value = null)
              }, [...v[15] || (v[15] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-close-line" },
                  null,
                  -1
                  /* CACHED */
                )
              ])], 8, Rk)
            ]),
            e.createElementVNode(
              "p",
              qk,
              e.toDisplayString(_.$t("结项要求：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("ul", Kk, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(c.value, (m) => (e.openBlock(), e.createElementBlock("li", {
                  key: `${m.kind}-${m.id}`
                }, [
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["mm-tag", e.unref(Re)(m, a.value.tasks, { canArbitrate: !!a.value.can.close }).tone])
                    },
                    e.toDisplayString(e.unref(Re)(m, a.value.tasks, { canArbitrate: !!a.value.can.close }).chip),
                    3
                    /* TEXT, CLASS */
                  ),
                  e.createElementVNode("span", Hk, [
                    e.createTextVNode(
                      e.toDisplayString(m.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "small",
                      null,
                      " · " + e.toDisplayString(m.reason),
                      1
                      /* TEXT */
                    )
                  ]),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    onClick: ($) => e.unref(Se)(e.unref(Re)(m, a.value.tasks, { canArbitrate: !!a.value.can.close }).link)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(e.unref(Re)(m, a.value.tasks, { canArbitrate: !!a.value.can.close }).action) + " ",
                      1
                      /* TEXT */
                    ),
                    v[16] || (v[16] = e.createElementVNode(
                      "i",
                      { class: "ri-arrow-right-s-line" },
                      null,
                      -1
                      /* CACHED */
                    ))
                  ], 8, Wk)
                ]))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 5 个统计 "),
          e.createElementVNode("ul", Gk, [
            e.createElementVNode("li", null, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(_.$t("{n} 场", { n: a.value.stats.meetings })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(_.$t("会议")),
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
                e.toDisplayString(_.$t("任务完成")),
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
                  e.toDisplayString(_.$t("逾期任务")),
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
                  e.toDisplayString(_.$t("处理中异议")),
                  1
                  /* TEXT */
                )
              ],
              2
              /* CLASS */
            ),
            e.createElementVNode("li", Yk, [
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
                e.toDisplayString(_.$t("本周完成率")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("nav", Jk, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(z.value, (m) => (e.openBlock(), e.createElementBlock("button", {
                key: m.key,
                type: "button",
                role: "tab",
                "aria-selected": f.value === m.key,
                class: e.normalizeClass({ on: f.value === m.key }),
                "data-test": `mm-pd-tab-${m.key}`,
                onClick: ($) => f.value = m.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(m.title),
                  1
                  /* TEXT */
                ),
                m.count !== void 0 ? (e.openBlock(), e.createElementBlock(
                  "em",
                  Zk,
                  e.toDisplayString(m.count),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, Qk))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          e.createCommentVNode(" 概览 "),
          f.value === "overview" ? (e.openBlock(), e.createElementBlock("div", Xk, [
            e.createElementVNode("div", xk, [
              V.value.status === "active" && R.value.length ? (e.openBlock(), e.createElementBlock("section", ey, [
                e.createElementVNode(
                  "h4",
                  null,
                  e.toDisplayString(_.$t("结项前需处理 · {n} 项", { n: R.value.length })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("ul", ty, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(R.value, (m) => (e.openBlock(), e.createElementBlock("li", {
                      key: `${m.kind}-${m.id}`
                    }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: e.normalizeClass(["mm-tag", e.unref(Re)(m, a.value.tasks, { canArbitrate: !!a.value.can.close }).tone])
                        },
                        e.toDisplayString(e.unref(Re)(m, a.value.tasks, { canArbitrate: !!a.value.can.close }).chip),
                        3
                        /* TEXT, CLASS */
                      ),
                      e.createElementVNode("span", {
                        class: "t",
                        title: m.reason ? `${m.title} · ${m.reason}` : m.title
                      }, [
                        e.createTextVNode(
                          e.toDisplayString(m.title),
                          1
                          /* TEXT */
                        ),
                        m.reason ? (e.openBlock(), e.createElementBlock(
                          "small",
                          ny,
                          " · " + e.toDisplayString(m.reason),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ], 8, ly),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-link",
                        "data-test": `mm-blocker-${m.id}`,
                        onClick: ($) => e.unref(Se)(e.unref(Re)(m, a.value.tasks, { canArbitrate: !!a.value.can.close }).link)
                      }, [
                        e.createTextVNode(
                          e.toDisplayString(e.unref(Re)(m, a.value.tasks, { canArbitrate: !!a.value.can.close }).action) + " ",
                          1
                          /* TEXT */
                        ),
                        v[17] || (v[17] = e.createElementVNode(
                          "i",
                          { class: "ri-arrow-right-s-line" },
                          null,
                          -1
                          /* CACHED */
                        ))
                      ], 8, ay)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])) : V.value.status === "active" ? (e.openBlock(), e.createElementBlock("p", oy, [
                v[18] || (v[18] = e.createElementVNode(
                  "i",
                  { class: "ri-checkbox-circle-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(_.$t("会议、任务都已收尾，没有处理中的异议，可以发起结项。")),
                  1
                  /* TEXT */
                )
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("section", sy, [
                e.createElementVNode(
                  "h4",
                  null,
                  e.toDisplayString(_.$t("各部门任务进度")),
                  1
                  /* TEXT */
                ),
                a.value.deptProgress.length ? (e.openBlock(), e.createElementBlock("ul", iy, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(a.value.deptProgress, (m) => (e.openBlock(), e.createElementBlock("li", {
                      key: m.deptId
                    }, [
                      e.createElementVNode(
                        "span",
                        cy,
                        e.toDisplayString(m.name),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("i", dy, [
                        e.createElementVNode(
                          "b",
                          {
                            style: e.normalizeStyle({ width: `${e.unref(Dt)(m.done, m.total)}%` })
                          },
                          null,
                          4
                          /* STYLE */
                        )
                      ]),
                      e.createElementVNode(
                        "span",
                        my,
                        e.toDisplayString(m.done) + "/" + e.toDisplayString(m.total),
                        1
                        /* TEXT */
                      )
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])) : (e.openBlock(), e.createElementBlock(
                  "p",
                  ry,
                  e.toDisplayString(_.$t("还没有任务")),
                  1
                  /* TEXT */
                ))
              ])
            ]),
            e.createElementVNode("div", uy, [
              e.createElementVNode("section", py, [
                e.createElementVNode("h4", null, [
                  e.createTextVNode(
                    e.toDisplayString(_.$t("关键决策")) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(_.$t("来自会议纪要")),
                    1
                    /* TEXT */
                  )
                ]),
                a.value.decisions.length ? (e.openBlock(), e.createElementBlock("ol", ky, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(a.value.decisions, (m, $) => (e.openBlock(), e.createElementBlock("li", { key: $ }, [
                      v[20] || (v[20] = e.createElementVNode(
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
                          e.toDisplayString(m.text),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode("time", null, [
                          e.createTextVNode(
                            e.toDisplayString(e.unref($t)(m.at)),
                            1
                            /* TEXT */
                          ),
                          m.meetingTitle ? (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            { key: 0 },
                            [
                              v[19] || (v[19] = e.createTextVNode(
                                " · ",
                                -1
                                /* CACHED */
                              )),
                              m.meetingId ? (e.openBlock(), e.createElementBlock("button", {
                                key: 0,
                                type: "button",
                                class: "mm-linkish",
                                onClick: (W) => e.unref(Se)({ kind: "meeting", id: m.meetingId })
                              }, e.toDisplayString(m.meetingTitle), 9, yy)) : (e.openBlock(), e.createElementBlock(
                                e.Fragment,
                                { key: 1 },
                                [
                                  e.createTextVNode(
                                    e.toDisplayString(m.meetingTitle),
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
                  vy,
                  e.toDisplayString(_.$t("还没有定稿的决议")),
                  1
                  /* TEXT */
                ))
              ]),
              e.createElementVNode("section", gy, [
                e.createElementVNode("h4", null, [
                  e.createTextVNode(
                    e.toDisplayString(_.$t("成员")) + " ",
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
                e.createElementVNode("div", fy, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(a.value.members, (m) => (e.openBlock(), e.createElementBlock("i", {
                      key: m.id,
                      style: e.normalizeStyle({ background: e.unref(ge)(m.name).color }),
                      title: m.name,
                      "aria-label": m.name
                    }, e.toDisplayString(e.unref(ge)(m.name).text), 13, Ny))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])
            ])
          ])) : f.value === "meetings" ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 3 },
            [
              e.createCommentVNode(" 会议 "),
              e.createElementVNode("div", Ey, [
                e.createElementVNode("div", Vy, [
                  e.createElementVNode(
                    "p",
                    $y,
                    e.toDisplayString(V.value.status === "active" ? _.$t("项目进行中才能新建会议。") : _.$t("项目已结项，不能再新建会议。")),
                    1
                    /* TEXT */
                  ),
                  v[22] || (v[22] = e.createElementVNode(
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
                    onClick: v[4] || (v[4] = (m) => p.value = !0)
                  }, [
                    v[21] || (v[21] = e.createElementVNode(
                      "i",
                      { class: "ri-add-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(_.$t("新建会议")),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0)
                ]),
                a.value.meetings.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                  "p",
                  by,
                  e.toDisplayString(_.$t("这个项目还没有会议")),
                  1
                  /* TEXT */
                )),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(a.value.meetings, (m) => (e.openBlock(), e.createElementBlock("button", {
                    key: m.id,
                    type: "button",
                    class: "mm-mrow",
                    "data-test": `mm-pd-meeting-${m.id}`,
                    onClick: ($) => e.unref(Se)({ kind: "meeting", id: m.id })
                  }, [
                    e.createElementVNode("span", _y, [
                      e.createElementVNode(
                        "strong",
                        null,
                        e.toDisplayString(m.title),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("small", null, [
                        e.createTextVNode(
                          e.toDisplayString(e.unref(Fe)(m.time)),
                          1
                          /* TEXT */
                        ),
                        m.confirmText ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(m.confirmText),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])
                    ]),
                    m.needsMe ? (e.openBlock(), e.createElementBlock(
                      "span",
                      By,
                      e.toDisplayString(_.$t("待你处理")),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", C(m.status)])
                      },
                      e.toDisplayString(e.unref(ut)[m.status] || m.status),
                      3
                      /* TEXT, CLASS */
                    ),
                    v[23] || (v[23] = e.createElementVNode(
                      "i",
                      {
                        class: "ri-arrow-right-s-line",
                        "aria-hidden": "true"
                      },
                      null,
                      -1
                      /* CACHED */
                    ))
                  ], 8, hy))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ],
            2112
            /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
          )) : f.value === "tasks" ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 4 },
            [
              e.createCommentVNode(" 任务 "),
              e.createElementVNode("div", Sy, [
                e.createVNode(ll, {
                  tasks: a.value.tasks,
                  "group-by": "status",
                  "empty-text": _.$t("这个项目还没有任务"),
                  onSelect: v[5] || (v[5] = (m) => e.unref(Se)({ kind: "task", id: m.id }))
                }, null, 8, ["tasks", "empty-text"])
              ])
            ],
            2112
            /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
          )) : f.value === "reports" ? (e.openBlock(), e.createBlock(Ov, {
            key: 5,
            project: V.value,
            "focus-report-id": k.value,
            "can-generate": a.value.can.generateReport ?? V.value.status !== "archived",
            onChanged: A
          }, null, 8, ["project", "focus-report-id", "can-generate"])) : (e.openBlock(), e.createBlock(rk, {
            key: 6,
            project: V.value,
            can: a.value.can,
            members: a.value.members,
            generating: !!a.value.summaryGenerating,
            "is-owner": D.value,
            onChanged: A
          }, null, 8, ["project", "can", "members", "generating", "is-owner"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      a.value && V.value ? (e.openBlock(), e.createBlock(Sk, {
        key: 3,
        open: b.value,
        "project-id": V.value.id,
        "owner-id": V.value.ownerId,
        "member-ids": V.value.memberIds,
        members: a.value.members,
        onClose: v[6] || (v[6] = (m) => b.value = !1),
        onSaved: j
      }, null, 8, ["open", "project-id", "owner-id", "member-ids", "members"])) : e.createCommentVNode("v-if", !0),
      a.value && V.value && p.value ? (e.openBlock(), e.createBlock(tl, {
        key: 4,
        "project-id": V.value.id,
        onClose: v[7] || (v[7] = (m) => p.value = !1),
        onCreated: x
      }, null, 8, ["project-id"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), wy = /* @__PURE__ */ ue(Dy, [["__scopeId", "data-v-1cad72dc"]]), Cy = {
  class: "mm-pcd",
  "data-test": "mm-project-create"
}, Ty = { class: "ss-field" }, Iy = ["placeholder"], My = { class: "ss-field" }, Ay = ["placeholder"], jy = { class: "mm-pcd__cols" }, zy = { class: "mm-pcd__f" }, Ly = { class: "mm-pcd__f" }, Fy = { class: "ss-muted" }, Py = {
  key: 0,
  class: "ss-note danger"
}, Uy = ["disabled"], Oy = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectCreateDialog",
  props: {
    open: { type: Boolean }
  },
  emits: ["close", "created"],
  setup(n, { emit: u }) {
    const l = n, d = u, N = e.ref([]), s = e.ref([]), a = e.ref(!1), o = e.ref(""), i = e.reactive({ name: "", desc: "", ownerId: "", memberIds: [] }), g = e.computed(() => [.../* @__PURE__ */ new Set([...i.ownerId ? [i.ownerId] : [], ...i.memberIds])]);
    e.watch(() => l.open, async (k) => {
      if (!k) return;
      const c = me.value?.me.person?.id || "";
      Object.assign(i, { name: "", desc: "", ownerId: c, memberIds: c ? [c] : [] }), o.value = "";
      try {
        const E = await ee("people.list");
        N.value = E?.people ?? [], s.value = E?.depts ?? [];
      } catch (E) {
        o.value = ne.errorMessage(E);
      }
    }, { immediate: !0 }), e.watch(() => i.ownerId, (k) => {
      k && !i.memberIds.includes(k) && (i.memberIds = [k, ...i.memberIds]);
    });
    async function f() {
      a.value = !0, o.value = "";
      try {
        const k = await ee("project.create", { name: i.name.trim(), desc: i.desc.trim(), ownerId: i.ownerId, memberIds: g.value });
        d("created", k);
      } catch (k) {
        o.value = ne.errorMessage(k);
      } finally {
        a.value = !1;
      }
    }
    return (k, c) => (e.openBlock(), e.createBlock(mt, {
      open: n.open,
      title: k.$t("新建项目"),
      icon: "ri-folder-add-line",
      size: "lg",
      onClose: c[5] || (c[5] = (E) => d("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: c[4] || (c[4] = (E) => d("close"))
          },
          e.toDisplayString(k.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: a.value || !i.name.trim() || !i.ownerId,
          "data-test": "mm-pc-submit",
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
            e.toDisplayString(k.$t("创建项目")),
            1
            /* TEXT */
          )
        ], 8, Uy)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", Cy, [
          e.createElementVNode("label", Ty, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(k.$t("项目名称")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": c[0] || (c[0] = (E) => i.name = E),
              type: "text",
              maxlength: "60",
              placeholder: k.$t("如：A2 量产导入项目"),
              "data-test": "mm-pc-name"
            }, null, 8, Iy), [
              [e.vModelText, i.name]
            ])
          ]),
          e.createElementVNode("label", My, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(k.$t("项目说明")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("textarea", {
              "onUpdate:modelValue": c[1] || (c[1] = (E) => i.desc = E),
              rows: "3",
              placeholder: k.$t("项目目标、范围、关键节点"),
              "data-test": "mm-pc-desc"
            }, null, 8, Ay), [
              [e.vModelText, i.desc]
            ])
          ]),
          e.createElementVNode("div", jy, [
            e.createElementVNode("div", zy, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(k.$t("项目负责人")),
                1
                /* TEXT */
              ),
              e.createVNode(Ke, {
                modelValue: i.ownerId,
                "onUpdate:modelValue": c[2] || (c[2] = (E) => i.ownerId = E),
                people: N.value,
                depts: s.value,
                multiple: !1,
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("div", Ly, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(k.$t("项目成员（{n} 人）", { n: g.value.length })),
                1
                /* TEXT */
              ),
              e.createVNode(Ke, {
                modelValue: i.memberIds,
                "onUpdate:modelValue": c[3] || (c[3] = (E) => i.memberIds = E),
                people: N.value,
                depts: s.value,
                locked: i.ownerId ? [i.ownerId] : [],
                "locked-hint": k.$t("负责人"),
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"])
            ])
          ]),
          e.createElementVNode(
            "p",
            Fy,
            e.toDisplayString(k.$t("项目负责人自动成为成员；之后会议的主持人、参会人、任务负责人和接收任务的部门负责人也会自动加入。")),
            1
            /* TEXT */
          ),
          o.value ? (e.openBlock(), e.createElementBlock("p", Py, [
            c[6] || (c[6] = e.createElementVNode(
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
}), Ry = /* @__PURE__ */ ue(Oy, [["__scopeId", "data-v-ed67c1d7"]]), qy = {
  class: "mm-projects",
  "data-test": "mm-projects-tab"
}, Ky = { class: "mm-pagehead" }, Hy = {
  key: 0,
  class: "ss-note danger"
}, Wy = { class: "mm-projects__grid" }, Gy = { class: "mm-plist" }, Yy = { class: "mm-search" }, Jy = ["placeholder", "aria-label"], Qy = ["aria-label"], Zy = ["aria-selected", "data-test", "onClick"], Xy = {
  key: 0,
  class: "mm-plist__empty"
}, xy = {
  key: 1,
  class: "mm-plist__empty"
}, eg = ["data-test", "onClick"], tg = { class: "mm-pcard__top" }, lg = {
  key: 0,
  class: "mm-pcard__over"
}, ng = { class: "mm-pcard__bot" }, ag = { class: "mm-bar" }, og = { class: "owner" }, sg = { class: "mm-plist__foot" }, rg = { class: "mm-projects__detail" }, ig = {
  key: 1,
  class: "mm-projects__none"
}, cg = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectsTab",
  emits: ["role"],
  setup(n, { expose: u, emit: l }) {
    const d = ["active", "closing", "archived"], N = {
      active: t.t("没有进行中的项目"),
      closing: t.t("没有结项中的项目"),
      archived: t.t("没有已归档的项目")
    }, s = Ee.useNotificationStore(), a = e.ref([]), o = e.ref("active"), i = e.ref(""), g = e.ref(""), f = e.ref(0), k = e.ref(null), c = e.ref(!1), E = e.ref(!1), b = e.ref(""), p = l;
    function r(m) {
      st.value = m, p("role", m);
    }
    e.watch(g, (m) => {
      m || r("");
    });
    const V = e.computed(() => Object.fromEntries(d.map((m) => [m, a.value.filter(($) => $.status === m).length]))), w = e.computed(() => {
      const m = i.value.trim().toLowerCase();
      return a.value.filter(($) => $.status === o.value && (!m || `${$.name} ${$.ownerName}`.toLowerCase().includes(m)));
    }), R = (m) => typeof m.rate == "number" && Number.isFinite(m.rate) ? Le(m.rate) : Dt(m.done, m.total);
    async function D() {
      E.value = !0;
      try {
        const m = await ee("project.list", {});
        a.value = Array.isArray(m) ? m : [], b.value = "", C();
      } catch (m) {
        b.value = ne.errorMessage(m);
      } finally {
        E.value = !1;
      }
    }
    let z = !0;
    function C() {
      const m = a.value.find(($) => $.id === g.value);
      if (m) {
        m.status !== o.value && (o.value = m.status);
        return;
      }
      if (!(g.value && k.value)) {
        if (z && !V.value[o.value]) {
          const $ = d.find((W) => V.value[W] > 0);
          $ && (o.value = $);
        }
        z = !1, g.value = w.value[0]?.id ?? "";
      }
    }
    e.watch(o, () => {
      w.value.some((m) => m.id === g.value) || (g.value = w.value[0]?.id ?? "");
    });
    function J(m) {
      g.value = m, k.value = null;
    }
    async function S(m) {
      if (a.value.some(($) => $.id === m)) return m;
      for (const $ of a.value)
        try {
          const W = await ee("project.get", { id: $.id });
          if (W?.project?.weeklyReports?.some((B) => B.id === m) || W?.project?.summary?.id === m) return $.id;
        } catch {
        }
      return "";
    }
    async function L() {
      const m = Me.value;
      if (m.tab !== "projects") return;
      const $ = Xl(m.link);
      if (!$) return;
      let W = $.projectId || "", B = $.reportId;
      if (m.link?.kind === "report" && !m.link.anchor && (W = await S(m.link.id), W === m.link.id && (B = void 0)), !W) {
        s.warn(t.t("没找到要打开的项目或报告"));
        return;
      }
      const K = a.value.find((ae) => ae.id === W);
      K && (o.value = K.status), i.value = "", g.value = W, k.value = { tab: $.tab, reportId: B, seq: m.seq };
    }
    e.watch(() => Me.value.seq, () => {
      L();
    });
    async function h(m) {
      c.value = !1, s.success(t.t("项目已创建")), o.value = "active", i.value = "", await D(), m?.id && J(m.id);
    }
    let A = null, j = null, x = 0;
    function H() {
      A && clearTimeout(A), A = setTimeout(() => {
        A = null, x = Date.now(), D(), f.value += 1;
      }, 250);
    }
    function _() {
      A || Date.now() - x < 800 || H();
    }
    u({ refresh: _ });
    let v = !1;
    return e.onMounted(async () => {
      x = Date.now(), await D(), !v && (await L(), !v && (j = Ue((m) => {
        m.type !== "changed" || !["all", "project", "task", "meeting", "org"].includes(m.scope) || H();
      })));
    }), e.onBeforeUnmount(() => {
      v = !0, j?.(), j = null, A && clearTimeout(A), st.value = "";
    }), (m, $) => (e.openBlock(), e.createElementBlock("div", qy, [
      e.createElementVNode("header", Ky, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(m.$t("项目")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(m.$t("汇总查看项目下的会议、任务和报告")),
          1
          /* TEXT */
        ),
        $[5] || ($[5] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.unref(me)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: "ss-btn",
          "data-test": "mm-project-new",
          onClick: $[0] || ($[0] = (W) => c.value = !0)
        }, [
          $[4] || ($[4] = e.createElementVNode(
            "i",
            { class: "ri-add-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(m.$t("新建项目")),
            1
            /* TEXT */
          )
        ])) : e.createCommentVNode("v-if", !0)
      ]),
      b.value ? (e.openBlock(), e.createElementBlock("p", Hy, [
        $[6] || ($[6] = e.createElementVNode(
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
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", Wy, [
        e.createElementVNode("aside", Gy, [
          e.createElementVNode("label", Yy, [
            $[7] || ($[7] = e.createElementVNode(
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
              "onUpdate:modelValue": $[1] || ($[1] = (W) => i.value = W),
              type: "search",
              placeholder: m.$t("搜索项目"),
              "aria-label": m.$t("搜索项目"),
              "data-test": "mm-projects-search"
            }, null, 8, Jy), [
              [e.vModelText, i.value]
            ])
          ]),
          e.createElementVNode("div", {
            class: "mm-plist__filters",
            role: "tablist",
            "aria-label": m.$t("项目状态")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(d, (W) => e.createElementVNode("button", {
                key: W,
                type: "button",
                role: "tab",
                "aria-selected": o.value === W,
                class: e.normalizeClass({ on: o.value === W }),
                "data-test": `mm-projects-filter-${W}`,
                onClick: (B) => o.value = W
              }, [
                e.createTextVNode(
                  e.toDisplayString(e.unref(rt)[W]) + " ",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(V.value[W]),
                  1
                  /* TEXT */
                )
              ], 10, Zy)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, Qy),
          E.value && !a.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            Xy,
            e.toDisplayString(m.$t("加载中…")),
            1
            /* TEXT */
          )) : w.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            xy,
            e.toDisplayString(i.value ? m.$t("没有匹配的项目") : N[o.value]),
            1
            /* TEXT */
          )),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(w.value, (W) => (e.openBlock(), e.createElementBlock("button", {
              key: W.id,
              type: "button",
              class: e.normalizeClass(["mm-pcard", { on: W.id === g.value }]),
              "data-test": `mm-project-card-${W.id}`,
              onClick: (B) => J(W.id)
            }, [
              e.createElementVNode("span", tg, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(W.name),
                  1
                  /* TEXT */
                ),
                W.overdue > 0 ? (e.openBlock(), e.createElementBlock(
                  "span",
                  lg,
                  e.toDisplayString(m.$t("逾期 {n}", { n: W.overdue })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("span", ng, [
                e.createElementVNode("i", ag, [
                  e.createElementVNode(
                    "b",
                    {
                      style: e.normalizeStyle({ width: `${R(W)}%` })
                    },
                    null,
                    4
                    /* STYLE */
                  )
                ]),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(R(W)) + "%",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  og,
                  e.toDisplayString(W.ownerName),
                  1
                  /* TEXT */
                )
              ])
            ], 10, eg))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode(
            "p",
            sg,
            e.toDisplayString(m.$t("只显示你参与的项目")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", rg, [
          g.value ? (e.openBlock(), e.createBlock(wy, {
            key: 0,
            "project-id": g.value,
            "refresh-seq": f.value,
            focus: k.value,
            onChanged: D,
            onRole: r
          }, null, 8, ["project-id", "refresh-seq", "focus"])) : (e.openBlock(), e.createElementBlock("div", ig, [
            $[9] || ($[9] = e.createElementVNode(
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
              e.toDisplayString(a.value.length ? m.$t("选择左侧的一个项目查看详情") : m.$t("还没有你参与的项目")),
              1
              /* TEXT */
            ),
            !a.value.length && e.unref(me)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              onClick: $[2] || ($[2] = (W) => c.value = !0)
            }, [
              $[8] || ($[8] = e.createElementVNode(
                "i",
                { class: "ri-add-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(m.$t("新建项目")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]))
        ])
      ]),
      e.createVNode(Ry, {
        open: c.value,
        onClose: $[3] || ($[3] = (W) => c.value = !1),
        onCreated: h
      }, null, 8, ["open"])
    ]));
  }
}), dg = /* @__PURE__ */ ue(cg, [["__scopeId", "data-v-0f0a7b72"]]), mg = {
  class: "mm-rec",
  "data-test": "mm-rec"
}, ug = { class: "mm-rec__tip" }, pg = {
  class: "mm-rec__script",
  "data-test": "mm-rec-script"
}, vg = { class: "mm-rec__bar" }, kg = ["disabled"], yg = {
  key: 0,
  class: "mm-rec__dot"
}, gg = { class: "mm-rec__meter" }, fg = {
  key: 0,
  class: "ss-note warn"
}, Ng = ["src"], Eg = {
  key: 2,
  class: "ss-note danger",
  "data-test": "mm-rec-error"
}, Ot = 10, Vg = 15, $g = /* @__PURE__ */ e.defineComponent({
  __name: "VoiceRecorder",
  props: {
    script: {},
    disabled: { type: Boolean }
  },
  emits: ["recorded", "reset"],
  setup(n, { emit: u }) {
    const l = u, d = e.ref("idle"), N = e.ref(0), s = e.ref(0), a = e.ref(""), o = e.ref("");
    let i = null, g = null, f = [], k = null, c = 0, E = null, b = 0;
    function p() {
      k && (clearInterval(k), k = null), c && (cancelAnimationFrame(c), c = 0);
      try {
        i?.getTracks().forEach((D) => D.stop());
      } catch {
      }
      i = null;
      try {
        E?.close();
      } catch {
      }
      E = null, s.value = 0;
    }
    function r() {
      for (const D of ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"])
        try {
          if (typeof MediaRecorder < "u" && MediaRecorder.isTypeSupported(D)) return D;
        } catch {
        }
      return "";
    }
    async function V() {
      a.value = "", o.value && (URL.revokeObjectURL(o.value), o.value = ""), l("reset");
      try {
        i = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !0, noiseSuppression: !1, autoGainControl: !0 } });
      } catch (z) {
        a.value = z?.name === "NotAllowedError" ? t.t("没有麦克风权限：请在系统设置 → 隐私与安全性 → 麦克风里允许本应用，或改用「导入录音文件」") : t.t("打不开麦克风：{p0}", { p0: z?.message || "-" }), p();
        return;
      }
      const D = r();
      try {
        g = D ? new MediaRecorder(i, { mimeType: D }) : new MediaRecorder(i);
      } catch (z) {
        a.value = t.t("这台电脑不支持录音：{p0}", { p0: z?.message || "-" }), p();
        return;
      }
      f = [], g.ondataavailable = (z) => {
        z.data && z.data.size && f.push(z.data);
      }, g.onstop = () => void R(g?.mimeType || D);
      try {
        E = new AudioContext();
        const z = E.createAnalyser();
        z.fftSize = 1024, E.createMediaStreamSource(i).connect(z);
        const C = new Uint8Array(z.fftSize), J = () => {
          z.getByteTimeDomainData(C);
          let S = 0;
          for (const L of C) S = Math.max(S, Math.abs(L - 128));
          s.value = Math.min(100, Math.round(S / 128 * 140)), c = requestAnimationFrame(J);
        };
        J();
      } catch {
      }
      b = Date.now(), N.value = 0, d.value = "recording", g.start(250), k = setInterval(() => {
        N.value = Math.floor((Date.now() - b) / 1e3), N.value >= Vg && w();
      }, 200);
    }
    function w() {
      g && g.state !== "inactive" && g.stop(), k && (clearInterval(k), k = null);
    }
    async function R(D) {
      const z = Math.round((Date.now() - b) / 100) / 10;
      p(), d.value = "done", N.value = Math.round(z);
      const C = new Blob(f, { type: D || "audio/webm" });
      if (!C.size) {
        a.value = t.t("没有录到声音，请重录");
        return;
      }
      o.value = URL.createObjectURL(C);
      const J = new Uint8Array(await C.arrayBuffer());
      let S = "";
      for (let h = 0; h < J.length; h += 32768) S += String.fromCharCode(...J.subarray(h, h + 32768));
      const L = /ogg/.test(D) ? "ogg" : /mp4/.test(D) ? "m4a" : "webm";
      l("recorded", { data: btoa(S), ext: L, seconds: z });
    }
    return e.onBeforeUnmount(() => {
      try {
        g && g.state !== "inactive" && g.stop();
      } catch {
      }
      p(), o.value && URL.revokeObjectURL(o.value);
    }), (D, z) => (e.openBlock(), e.createElementBlock("div", mg, [
      e.createElementVNode(
        "p",
        ug,
        e.toDisplayString(D.$t("请在安静的地方，用平时开会说话的音量和语速，朗读下面这段话：")),
        1
        /* TEXT */
      ),
      e.createElementVNode(
        "blockquote",
        pg,
        e.toDisplayString(n.script),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", vg, [
        d.value !== "recording" ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: e.normalizeClass(["ss-btn", d.value === "idle" ? "primary" : ""]),
          disabled: n.disabled,
          "data-test": "mm-rec-start",
          onClick: V
        }, [
          z[0] || (z[0] = e.createElementVNode(
            "i",
            { class: "ri-mic-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(d.value === "idle" ? D.$t("开始录音") : D.$t("重录")),
            1
            /* TEXT */
          )
        ], 10, kg)) : (e.openBlock(), e.createElementBlock("button", {
          key: 1,
          type: "button",
          class: "ss-btn danger",
          "data-test": "mm-rec-stop",
          onClick: w
        }, [
          z[1] || (z[1] = e.createElementVNode(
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
            class: e.normalizeClass(["mm-rec__time", { live: d.value === "recording", short: N.value > 0 && N.value < Ot && d.value !== "recording" }])
          },
          [
            d.value === "recording" ? (e.openBlock(), e.createElementBlock("i", yg)) : e.createCommentVNode("v-if", !0),
            e.createTextVNode(
              e.toDisplayString(D.$t("{s} 秒", { s: N.value })),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        ),
        e.createElementVNode("i", gg, [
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
      d.value === "done" && N.value < Ot ? (e.openBlock(), e.createElementBlock("p", fg, [
        z[2] || (z[2] = e.createElementVNode(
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
      o.value ? (e.openBlock(), e.createElementBlock("audio", {
        key: 1,
        src: o.value,
        controls: "",
        class: "mm-rec__audio",
        "data-test": "mm-rec-preview"
      }, null, 8, Ng)) : e.createCommentVNode("v-if", !0),
      a.value ? (e.openBlock(), e.createElementBlock("p", Eg, [
        z[3] || (z[3] = e.createElementVNode(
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
}), ol = /* @__PURE__ */ ue($g, [["__scopeId", "data-v-f9d93abd"]]), bg = {
  class: "mm-sv",
  "data-test": "mm-voiceprint"
}, hg = { class: "mm-sp__head" }, _g = { class: "ss-actions" }, Bg = ["disabled"], Sg = ["disabled", "title"], Dg = {
  key: 0,
  class: "ss-note warn"
}, wg = { class: "ss-muted mm-sv__tip" }, Cg = {
  key: 2,
  class: "ss-note danger"
}, Tg = {
  key: 3,
  class: "mm-sv__picked",
  "data-test": "mm-vp-picked"
}, Ig = {
  class: "mm-sv__cov",
  "data-test": "mm-vp-coverage"
}, Mg = { class: "mm-sv__num" }, Ag = { class: "mm-sv__bar" }, jg = { class: "mm-bar" }, zg = { class: "mm-sv__tools" }, Lg = {
  class: "mm-subtabs",
  role: "tablist"
}, Fg = ["aria-selected", "data-test", "onClick"], Pg = { class: "mm-search" }, Ug = ["placeholder", "aria-label"], Og = { class: "ss-table-wrap" }, Rg = { class: "ss-table mm-sv__table" }, qg = { class: "mm-sv__ck" }, Kg = ["checked", "disabled", "aria-label", "title"], Hg = { class: "num" }, Wg = { key: 0 }, Gg = {
  colspan: "7",
  class: "mm-sv__empty"
}, Yg = ["data-test"], Jg = { class: "mm-sv__ck" }, Qg = ["checked", "disabled", "aria-label", "title", "data-test", "onChange"], Zg = ["data-test"], Xg = { class: "mm-sv__st" }, xg = ["title"], ef = ["title", "data-test"], tf = ["title", "data-test"], lf = { class: "mono" }, nf = ["data-test"], af = { class: "mono" }, of = { class: "num" }, sf = ["disabled", "data-test", "onClick"], rf = ["disabled", "onClick"], cf = ["disabled", "data-test", "onClick"], df = ["disabled", "data-test", "title", "onClick"], mf = ["disabled", "data-test", "onClick"], uf = ["disabled", "data-test", "onClick"], pf = ["disabled", "data-test", "onClick"], vf = ["disabled", "data-test", "onClick"], kf = ["disabled", "data-test", "onClick"], yf = ["onClick"], gf = { class: "mm-sv__foot" }, ff = ["aria-label"], Nf = ["disabled", "aria-label"], Ef = ["aria-current", "onClick"], Vf = ["disabled", "aria-label"], $f = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-import-dialog"
}, bf = { class: "mm-sv__f" }, hf = { class: "mm-sv__f" }, _f = {
  key: 0,
  class: "ss-muted"
}, Bf = { class: "mm-sv__consent" }, Sf = {
  key: 0,
  class: "ss-note danger"
}, Df = ["disabled"], wf = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-record-dialog"
}, Cf = { class: "mm-sv__f" }, Tf = {
  key: 0,
  class: "mm-sv__pick",
  "data-test": "mm-vp-rec-pick-hint"
}, If = { class: "mm-sv__consent" }, Mf = ["disabled"], Af = { key: 0 }, jf = { key: 1 }, zf = {
  key: 1,
  class: "ss-note danger"
}, Lf = ["disabled"], Ff = 8, Pf = /* @__PURE__ */ e.defineComponent({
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
    ], l = n, d = Ae.useDialog(), N = Ee.useNotificationStore(), s = e.ref([]), a = e.ref(!1), o = e.ref(!1), i = e.ref(""), g = e.ref({}), f = e.ref(null), k = e.ref("all"), c = e.ref(""), E = e.ref(1), b = e.ref(!1), p = e.reactive({ personId: "", path: "", consent: !1 }), r = e.ref(""), V = e.ref(null), w = e.ref(!1), R = e.reactive({ personId: "", consent: !1, recorded: null }), D = e.ref(""), z = e.computed(() => !!me.value?.pushChannel || !!me.value?.wecomConnected), C = e.computed(() => me.value?.me.person?.id || ""), J = e.computed(() => !!me.value?.me.isAdmin);
    function S(F) {
      const q = F.collectedBy && F.collectedBy !== F.person.id ? t.t("{name} 代为采集", { name: F.collectedByName || F.collectedBy }) : t.t("本人采集");
      return t.t("{who}授权 · {by}", { who: F.consentBy && F.consentBy !== F.person.id ? F.consentByName || F.consentBy : t.t("本人"), by: q });
    }
    function L(F) {
      const q = F.quality;
      return q ? t.t("有效语音 {s} 秒 · 信噪比 {snr} dB · 音量 {lv} dB", { s: q.speechSec, snr: q.snrDb, lv: q.levelDb }) : "";
    }
    function h(F) {
      return (F.samples || []).map((q) => t.t("{title}（{s} 秒）", { title: q.meetingTitle || q.meetingId, s: q.seconds })).join(`
`);
    }
    const A = e.computed(() => me.value?.pushChannel === "webhook"), j = e.computed(() => s.value.filter((F) => F.status === "collected").length), x = e.computed(() => Dt(j.value, s.value.length)), H = (F) => F === "all" ? s.value.length : s.value.filter((q) => q.status === F).length, _ = e.computed(() => s.value.filter((F) => k.value === "all" || F.status === k.value).filter((F) => wt(F.person, F.deptName, c.value)).sort((F, q) => F.status === q.status ? (q.enrolledAt || 0) - (F.enrolledAt || 0) : F.status === "missing" ? -1 : 1)), v = e.computed(() => Xt(_.value, E.value, Ff)), m = e.ref(/* @__PURE__ */ new Set()), $ = e.ref(null), W = e.computed(() => m.value.size > 0), B = e.computed(() => _.value.filter((F) => !F.left).map((F) => F.person.id)), K = e.computed(() => xt(m.value, B.value));
    e.watch([K, $], ([F, q]) => {
      q && (q.indeterminate = F === "some");
    }, { immediate: !0 });
    const ae = e.computed(() => Pt(s.value, m.value)), re = e.computed(() => s.value.filter((F) => !F.left && F.status === "missing").length), de = e.computed(() => W.value ? t.t("复制所选 {n} 人的链接", { n: ae.value.rows.length }) : re.value ? t.t("复制采集链接（未采集 {n} 人）", { n: re.value }) : t.t("复制采集链接")), be = e.computed(() => W.value ? A.value ? t.t("发到企微群（所选 {n} 人）", { n: ae.value.rows.length }) : t.t("推送给所选 {n} 人", { n: ae.value.rows.length }) : A.value ? t.t("发送到企微群（未采集 {n} 人）", { n: re.value }) : t.t("推送到企微（未采集 {n} 人）", { n: re.value }));
    function he(F) {
      if (F.left) return;
      const q = new Set(m.value);
      q.has(F.person.id) ? q.delete(F.person.id) : q.add(F.person.id), m.value = q;
    }
    function le() {
      m.value = xl(m.value, B.value);
    }
    function oe() {
      m.value = /* @__PURE__ */ new Set();
    }
    async function O() {
      a.value = !0;
      try {
        const F = await ee("voiceprint.list");
        if (s.value = Array.isArray(F) ? F : [], m.value.size) {
          const q = new Set(s.value.filter((ke) => !ke.left).map((ke) => ke.person.id)), Y = new Set([...m.value].filter((ke) => q.has(ke)));
          Y.size !== m.value.size && (m.value = Y);
        }
        i.value = "";
      } catch (F) {
        i.value = ne.errorMessage(F);
      } finally {
        a.value = !1;
      }
    }
    e.watch(() => l.refreshSeq, () => {
      O();
    }, { immediate: !0 }), e.watch(() => R.personId, () => {
      R.consent = !1;
    });
    const X = (F) => s.value.find((q) => q.person.id === F)?.person.name || l.people.find((q) => q.id === F)?.name || F, U = e.computed(() => {
      const F = s.value.find((ke) => ke.person.id === R.personId), q = F?.person || l.people.find((ke) => ke.id === R.personId), Y = F?.deptName || l.depts.find((ke) => ke.id === q?.deptId)?.name || "";
      return t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
        dept: Y,
        name: q?.name || ""
      });
    });
    async function y() {
      const F = await ee("voiceprint.link"), q = {};
      if (F && typeof F == "object" && Array.isArray(F.links))
        for (const $e of F.links) $e?.personId && $e.url && (q[$e.personId] = $e.url);
      const Y = me.value?.me.person?.id, ke = ct(F);
      if (Y && ke && !q[Y] && (q[Y] = ke), !Object.keys(q).length) throw new Error(t.t("没拿到采集链接，请先在「手机端」开启手机页服务"));
      return g.value = q, q;
    }
    async function T() {
      o.value = !0, i.value = "";
      try {
        const F = await y(), q = Pt(s.value, m.value, { fallbackAll: !0 }), Y = q.rows.filter(($e) => F[$e.person.id]);
        if (!Y.length) throw new Error(t.t("没拿到所选员工的采集链接"));
        const ke = Y.map(($e) => `${$e.person.name}${$e.deptName ? ` · ${$e.deptName}` : ""}${t.t("：")}${F[$e.person.id]}`).join(`
`);
        await dt(ke) ? N.success(q.mode === "picked" ? t.t("已复制所选 {n} 人的采集链接（每人一条，请分别发给本人）", { n: Y.length }) : q.mode === "missing" ? t.t("已复制 {n} 位未采集员工的采集链接（每人一条，请分别发给本人）", { n: Y.length }) : t.t("已复制 {n} 人的采集链接", { n: Y.length })) : i.value = t.t("复制失败，请重试");
      } catch (F) {
        i.value = ne.errorMessage(F);
      } finally {
        o.value = !1;
      }
    }
    async function P(F) {
      o.value = !0, i.value = "";
      try {
        const Y = (g.value[F.person.id] ? g.value : await y())[F.person.id];
        if (!Y) throw new Error(t.t("没拿到 {name} 的采集链接", { name: F.person.name }));
        await dt(Y) && N.success(t.t("已复制 {name} 的采集链接", { name: F.person.name }));
      } catch (q) {
        i.value = ne.errorMessage(q);
      } finally {
        o.value = !1;
      }
    }
    async function ie() {
      const F = ae.value, q = F.mode === "picked", Y = q && F.collected ? t.t("其中 {k} 人已采集过声纹，会收到重新采集邀请。", { k: F.collected }) : "";
      if (await d.confirm({
        title: A.value ? t.t("发送到企微群") : t.t("推送到企微"),
        message: q ? (A.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒所选的 {n} 人？", { n: F.rows.length }) : t.t("给所选的 {n} 人逐个推送声纹采集卡片？", { n: F.rows.length })) + Y : A.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒还没采集的人（已采集的不打扰）？") : t.t("给还没采集的人逐个推送声纹采集卡片（已采集的不打扰）？")
      })) {
        o.value = !0, i.value = "", f.value = null;
        try {
          const $e = await ee(
            "voiceprint.send",
            q ? { personIds: F.rows.map((We) => We.person.id) } : void 0
          );
          f.value = { sent: Number($e?.sent) || 0, failed: Array.isArray($e?.failed) ? $e.failed : [] }, $e?.skipped ? N.success(t.t("所有人都已采集过声纹，不用再发")) : f.value.failed.length || N.success($e?.group ? t.t("采集邀请已发到企微群") : t.t("采集卡片已推送到企微"));
        } catch ($e) {
          i.value = ne.errorMessage($e);
        } finally {
          o.value = !1;
        }
      }
    }
    async function ve(F) {
      if (await d.confirm({
        title: t.t("删除声纹（撤回授权）"),
        message: t.t("删除 {name} 的声纹样本和授权记录？之后的会议里不再能自动识别 TA，需要重新授权采集。", { name: F.person.name }),
        danger: !0,
        confirmLabel: t.t("删除")
      })) {
        o.value = !0, i.value = "";
        try {
          await ee("voiceprint.delete", { personId: F.person.id }), N.success(t.t("已删除并撤回授权")), await O();
        } catch (Y) {
          i.value = ne.errorMessage(Y);
        } finally {
          o.value = !1;
        }
      }
    }
    async function ye(F) {
      if (await d.confirm({
        title: t.t("删除补充样本"),
        message: t.t("删除 {name} 从会议里补充的 {n} 条声纹样本？注册时录的声纹不受影响。", { name: F.person.name, n: F.extraCount || 0 }),
        confirmLabel: t.t("删除"),
        danger: !0
      })) {
        o.value = !0, i.value = "";
        try {
          await ee("voiceprint.samples.clear", { personId: F.person.id }), N.success(t.t("已删除补充样本")), await O();
        } catch (Y) {
          i.value = ne.errorMessage(Y);
        } finally {
          o.value = !1;
        }
      }
    }
    async function Ve(F) {
      const q = !F.autoLearn;
      if (!(!q && !await d.confirm({
        title: t.t("关闭会议补充"),
        message: t.t("关闭后不再从会议里补充样本，已补充的 {n} 条样本会一并删除；注册时录的声纹不受影响。", { n: F.extraCount || 0 }),
        confirmLabel: t.t("关闭并删除样本"),
        danger: !0
      }))) {
        o.value = !0, i.value = "";
        try {
          await ee("voiceprint.autoLearn.set", { enabled: q, ...F.person.id !== C.value ? { personId: F.person.id } : {} }), N.success(q ? t.t("已开启：之后确认会议发言时会自动补充声纹") : t.t("已关闭并删除会议补充样本")), await O();
        } catch (Y) {
          i.value = ne.errorMessage(Y);
        } finally {
          o.value = !1;
        }
      }
    }
    function ce(F) {
      Object.assign(p, { personId: F, path: "", consent: !1 }), r.value = "", V.value && (V.value.value = ""), b.value = !0;
    }
    function Ne(F) {
      const q = F.target.files?.[0];
      p.path = en(q), r.value = q && !p.path ? t.t("读不到这个文件的本机路径，请选择电脑上的录音文件") : "";
    }
    async function Be() {
      o.value = !0, r.value = "";
      try {
        await ee("voiceprint.enroll", { personId: p.personId, path: p.path, consent: !0 }), b.value = !1, N.success(t.t("声纹已采集")), await O();
      } catch (F) {
        r.value = ne.errorMessage(F);
      } finally {
        o.value = !1;
      }
    }
    function we(F) {
      Object.assign(R, { personId: F, consent: !1, recorded: null }), D.value = "", w.value = !0;
    }
    async function Oe() {
      if (!(!R.recorded || !R.personId)) {
        o.value = !0, D.value = "";
        try {
          const F = await ee("voiceprint.enrollData", {
            personId: R.personId,
            consent: !0,
            data: R.recorded.data,
            ext: R.recorded.ext
          });
          w.value = !1, N.success(F?.seconds ? t.t("声纹已采集（{s} 秒）", { s: F.seconds }) : t.t("声纹已采集")), await O();
        } catch (F) {
          D.value = ne.errorMessage(F);
        } finally {
          o.value = !1;
        }
      }
    }
    return (F, q) => (e.openBlock(), e.createElementBlock("div", bg, [
      e.createElementVNode("header", hg, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(F.$t("声纹库")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(F.$t("员工在企微里打开采集链接，授权同意后录 10～15 秒，用于会议发言人识别（只在本场参会人中比对）")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", _g, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: o.value || W.value && !ae.value.rows.length,
            "data-test": "mm-vp-copy",
            onClick: T
          }, [
            q[16] || (q[16] = e.createElementVNode(
              "i",
              { class: "ri-link" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(de.value),
              1
              /* TEXT */
            )
          ], 8, Bg),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !z.value || W.value && !ae.value.rows.length,
            title: z.value ? "" : F.$t("未连接企微"),
            "data-test": "mm-vp-send",
            onClick: ie
          }, [
            q[17] || (q[17] = e.createElementVNode(
              "i",
              { class: "ri-send-plane-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(be.value),
              1
              /* TEXT */
            )
          ], 8, Sg)
        ])
      ]),
      z.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Dg, [
        q[18] || (q[18] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(F.$t("未连接企微：先在「消息推送」里配置企微自建应用或群机器人才能推送；也可以复制采集链接自己发。采集链接要先在「手机端」开启手机页服务。")),
          1
          /* TEXT */
        )
      ])),
      e.createElementVNode(
        "p",
        wg,
        e.toDisplayString(F.$t("每人的采集链接都带本人令牌（等同免登），只能本人打开录自己的声纹；复制时按人一条一行。")),
        1
        /* TEXT */
      ),
      f.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 1,
          class: e.normalizeClass(["ss-note", f.value.failed.length ? "warn" : "ok"]),
          "data-test": "mm-vp-send-result"
        },
        [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(f.value.failed.length ? "ri-alert-line" : "ri-checkbox-circle-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            " " + e.toDisplayString(F.$t("已推送 {a} 人", { a: f.value.sent })),
            1
            /* TEXT */
          ),
          f.value.failed.length ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(F.$t("，{b} 人失败：{names}", { b: f.value.failed.length, names: f.value.failed.slice(0, 6).map((Y) => F.$t("{p0}（{p1}）", { p0: X(Y.personId), p1: Y.error })).join(F.$t("；")) })),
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
      i.value ? (e.openBlock(), e.createElementBlock("p", Cg, [
        q[19] || (q[19] = e.createElementVNode(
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
      W.value ? (e.openBlock(), e.createElementBlock("div", Tg, [
        q[20] || (q[20] = e.createElementVNode(
          "i",
          { class: "ri-checkbox-multiple-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("span", null, [
          e.createTextVNode(
            e.toDisplayString(F.$t("已选 {n} 人", { n: ae.value.rows.length })),
            1
            /* TEXT */
          ),
          ae.value.collected ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(F.$t("（其中 {k} 人已采集，会收到重新采集邀请）", { k: ae.value.collected })),
                1
                /* TEXT */
              )
            ],
            64
            /* STABLE_FRAGMENT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        q[21] || (q[21] = e.createElementVNode(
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
          e.toDisplayString(F.$t("清空选择")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", Ig, [
        e.createElementVNode("div", Mg, [
          e.createElementVNode(
            "b",
            null,
            e.toDisplayString(j.value),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            "/ " + e.toDisplayString(F.$t("{n} 人", { n: s.value.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(F.$t("已采集")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", Ag, [
          e.createElementVNode("i", jg, [
            e.createElementVNode(
              "b",
              {
                style: e.normalizeStyle({ width: `${x.value}%` })
              },
              null,
              4
              /* STYLE */
            )
          ]),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(F.$t("覆盖率 {p}% · 还有 {n} 人未采集", { p: x.value, n: s.value.length - j.value })),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", zg, [
        e.createElementVNode("nav", Lg, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(u, (Y) => e.createElementVNode("button", {
              key: Y.key,
              type: "button",
              role: "tab",
              "aria-selected": k.value === Y.key,
              class: e.normalizeClass({ on: k.value === Y.key }),
              "data-test": `mm-vp-filter-${Y.key}`,
              onClick: (ke) => {
                k.value = Y.key, E.value = 1;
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
                e.toDisplayString(H(Y.key)),
                1
                /* TEXT */
              )
            ], 10, Fg)),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        q[25] || (q[25] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", Pg, [
          q[22] || (q[22] = e.createElementVNode(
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
            "onUpdate:modelValue": q[0] || (q[0] = (Y) => c.value = Y),
            type: "search",
            placeholder: F.$t("搜索员工"),
            "aria-label": F.$t("搜索员工"),
            onInput: q[1] || (q[1] = (Y) => E.value = 1)
          }, null, 40, Ug), [
            [e.vModelText, c.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-record",
          onClick: q[2] || (q[2] = (Y) => we(""))
        }, [
          q[23] || (q[23] = e.createElementVNode(
            "i",
            { class: "ri-mic-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(F.$t("现场录音")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-import",
          onClick: q[3] || (q[3] = (Y) => ce(""))
        }, [
          q[24] || (q[24] = e.createElementVNode(
            "i",
            { class: "ri-upload-2-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(F.$t("导入录音代为采集")),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", Og, [
        e.createElementVNode("table", Rg, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode("th", qg, [
                e.createElementVNode("input", {
                  ref_key: "allEl",
                  ref: $,
                  type: "checkbox",
                  checked: K.value === "all",
                  disabled: !B.value.length,
                  "aria-label": F.$t("全选当前筛选结果"),
                  title: F.$t("全选当前筛选结果（共 {n} 人，跨分页）", { n: B.value.length }),
                  "data-test": "mm-vp-pick-all",
                  onChange: le
                }, null, 40, Kg)
              ]),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(F.$t("员工")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(F.$t("部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(F.$t("状态")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(F.$t("授权时间（个保法单独同意）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(F.$t("采集时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                Hg,
                e.toDisplayString(F.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            v.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", Wg, [
              e.createElementVNode(
                "td",
                Gg,
                e.toDisplayString(a.value ? F.$t("加载中…") : F.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(v.value.rows, (Y) => (e.openBlock(), e.createElementBlock("tr", {
                key: Y.person.id,
                class: e.normalizeClass({ picked: m.value.has(Y.person.id) }),
                "data-test": `mm-vp-row-${Y.person.id}`
              }, [
                e.createElementVNode("td", Jg, [
                  e.createElementVNode("input", {
                    type: "checkbox",
                    checked: m.value.has(Y.person.id),
                    disabled: !!Y.left,
                    "aria-label": F.$t("选择 {name}", { name: Y.person.name }),
                    title: Y.left ? F.$t("已离职，不能发送") : "",
                    "data-test": `mm-vp-pick-${Y.person.id}`,
                    onChange: (ke) => he(Y)
                  }, null, 40, Qg)
                ]),
                e.createElementVNode("td", null, [
                  e.createVNode(Ze, {
                    name: Y.person.name
                  }, null, 8, ["name"]),
                  Y.left ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sv__left",
                    "data-test": `mm-vp-left-${Y.person.id}`
                  }, e.toDisplayString(F.$t("已离职")), 9, Zg)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(Y.deptName || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", null, [
                  e.createElementVNode("span", Xg, [
                    e.createElementVNode("span", {
                      class: e.normalizeClass(["ss-chip", Y.status === "collected" ? "ok" : "warn"]),
                      title: L(Y)
                    }, e.toDisplayString(Y.status === "collected" ? F.$t("已采集") : F.$t("未采集")), 11, xg),
                    Y.needsUpdate ? (e.openBlock(), e.createElementBlock("span", {
                      key: 0,
                      class: "ss-chip warn",
                      title: F.$t("这份声纹是旧模型采的。本机已装更准的声纹模型，请本人用采集链接重录一次（只要有一位参会人还是旧声纹，整场就只能用旧模型认人）"),
                      "data-test": `mm-vp-old-${Y.person.id}`
                    }, e.toDisplayString(F.$t("建议重录")), 9, ef)) : e.createCommentVNode("v-if", !0),
                    Y.autoLearn ? (e.openBlock(), e.createElementBlock("span", {
                      key: 1,
                      class: "mm-sv__learn",
                      title: F.$t("确认会议发言后，用本人的发言自动补充声纹"),
                      "data-test": `mm-vp-learn-${Y.person.id}`
                    }, [
                      q[26] || (q[26] = e.createElementVNode(
                        "i",
                        { class: "ri-loop-right-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(Y.extraCount ? F.$t("会议补充 {n} 条", { n: Y.extraCount }) : F.$t("会议补充已开")),
                        1
                        /* TEXT */
                      )
                    ], 8, tf)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("td", lf, [
                  e.createTextVNode(
                    e.toDisplayString(Y.consentAt ? e.unref(Fe)(Y.consentAt, !0) : "—") + " ",
                    1
                    /* TEXT */
                  ),
                  Y.consentAt ? (e.openBlock(), e.createElementBlock("small", {
                    key: 0,
                    class: "mm-sv__who",
                    "data-test": `mm-vp-who-${Y.person.id}`
                  }, e.toDisplayString(S(Y)), 9, nf)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  af,
                  e.toDisplayString(Y.enrolledAt ? e.unref(Fe)(Y.enrolledAt) : "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", of, [
                  Y.status === "collected" && Y.left ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link danger",
                    disabled: o.value,
                    "data-test": `mm-vp-del-${Y.person.id}`,
                    onClick: (ke) => ve(Y)
                  }, e.toDisplayString(F.$t("删除（已离职）")), 9, sf)) : Y.status === "collected" ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      Y.person.id === C.value ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": "mm-vp-learn-toggle",
                            onClick: (ke) => Ve(Y)
                          }, e.toDisplayString(Y.autoLearn ? F.$t("关闭会议补充") : F.$t("开启会议补充")), 9, rf),
                          q[27] || (q[27] = e.createElementVNode(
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
                      )) : J.value && Y.autoLearn ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": `mm-vp-learn-off-${Y.person.id}`,
                            onClick: (ke) => Ve(Y)
                          }, e.toDisplayString(F.$t("关闭会议补充")), 9, cf),
                          q[28] || (q[28] = e.createElementVNode(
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
                      Y.extraCount && (Y.person.id === C.value || J.value) ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": `mm-vp-samples-clear-${Y.person.id}`,
                            title: h(Y),
                            onClick: (ke) => ye(Y)
                          }, e.toDisplayString(F.$t("删除补充样本")), 9, df),
                          q[29] || (q[29] = e.createElementVNode(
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
                            onClick: (ke) => P(Y)
                          }, e.toDisplayString(F.$t("复制重录链接")), 9, mf),
                          q[30] || (q[30] = e.createElementVNode(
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
                        onClick: (ke) => we(Y.person.id)
                      }, e.toDisplayString(F.$t("现场重录")), 9, uf),
                      q[31] || (q[31] = e.createElementVNode(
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
                        onClick: (ke) => ve(Y)
                      }, e.toDisplayString(F.$t("删除（撤回授权）")), 9, pf)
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
                        onClick: (ke) => we(Y.person.id)
                      }, e.toDisplayString(F.$t("现场录音")), 9, vf),
                      q[32] || (q[32] = e.createElementVNode(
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
                        onClick: (ke) => P(Y)
                      }, e.toDisplayString(F.$t("复制链接")), 9, kf),
                      q[33] || (q[33] = e.createElementVNode(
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
                        onClick: (ke) => ce(Y.person.id)
                      }, e.toDisplayString(F.$t("代为采集")), 9, yf)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ], 10, Yg))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ]),
      e.createElementVNode("footer", gf, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(F.$t("共 {n} 人", { n: _.value.length })),
          1
          /* TEXT */
        ),
        q[36] || (q[36] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        v.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": F.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: v.value.page <= 1,
            "aria-label": F.$t("上一页"),
            onClick: q[4] || (q[4] = (Y) => E.value = v.value.page - 1)
          }, [...q[34] || (q[34] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, Nf),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(v.value.pages, (Y) => (e.openBlock(), e.createElementBlock("button", {
              key: Y,
              type: "button",
              class: e.normalizeClass({ on: Y === v.value.page }),
              "aria-current": Y === v.value.page ? "page" : void 0,
              onClick: (ke) => E.value = Y
            }, e.toDisplayString(Y), 11, Ef))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: v.value.page >= v.value.pages,
            "aria-label": F.$t("下一页"),
            onClick: q[5] || (q[5] = (Y) => E.value = v.value.page + 1)
          }, [...q[35] || (q[35] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, Vf)
        ], 8, ff)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createVNode(mt, {
        open: b.value,
        title: F.$t("导入录音代为采集"),
        icon: "ri-mic-line",
        size: "md",
        description: F.$t("管理员代员工导入一段 10～15 秒、只有本人说话的清晰录音。必须先取得本人对采集声纹的单独同意。"),
        onClose: q[9] || (q[9] = (Y) => b.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: q[8] || (q[8] = (Y) => b.value = !1)
            },
            e.toDisplayString(F.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !p.personId || !p.path || !p.consent,
            "data-test": "mm-vp-import-submit",
            onClick: Be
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
              e.toDisplayString(F.$t("校验并采集")),
              1
              /* TEXT */
            )
          ], 8, Df)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", $f, [
            e.createElementVNode("div", bf, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(F.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(Ke, {
                modelValue: p.personId,
                "onUpdate:modelValue": q[6] || (q[6] = (Y) => p.personId = Y),
                people: n.people,
                depts: n.depts,
                multiple: !1,
                "max-height": 200
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("label", hf, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(F.$t("录音文件")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "input",
                {
                  ref_key: "fileEl",
                  ref: V,
                  type: "file",
                  accept: ".mp3,.m4a,.wav,.aac,.amr,.flac,.ogg,.opus,.wma,.webm,.caf,.aiff,audio/*",
                  "data-test": "mm-vp-file",
                  onChange: Ne
                },
                null,
                544
                /* NEED_HYDRATION, NEED_PATCH */
              ),
              p.path ? (e.openBlock(), e.createElementBlock(
                "small",
                _f,
                e.toDisplayString(p.path),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("label", Bf, [
              e.withDirectives(e.createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": q[7] || (q[7] = (Y) => p.consent = Y),
                  type: "checkbox",
                  "data-test": "mm-vp-consent"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [e.vModelCheckbox, p.consent]
              ]),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(F.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )
            ]),
            r.value ? (e.openBlock(), e.createElementBlock("p", Sf, [
              q[37] || (q[37] = e.createElementVNode(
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
      e.createVNode(mt, {
        open: w.value,
        title: F.$t("现场录音采集声纹"),
        icon: "ri-mic-line",
        size: "md",
        description: F.$t("直接用本机麦克风录 10～15 秒声音；请由被采集人本人朗读并授权同意。"),
        onClose: q[15] || (q[15] = (Y) => w.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: q[14] || (q[14] = (Y) => w.value = !1)
            },
            e.toDisplayString(F.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !R.personId || !R.recorded || !R.consent,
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
              e.toDisplayString(F.$t("提交声纹")),
              1
              /* TEXT */
            )
          ], 8, Lf)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", wf, [
            e.createElementVNode("div", Cf, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(F.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(Ke, {
                modelValue: R.personId,
                "onUpdate:modelValue": q[10] || (q[10] = (Y) => R.personId = Y),
                people: n.people,
                depts: n.depts,
                multiple: !1,
                "max-height": 180
              }, null, 8, ["modelValue", "people", "depts"]),
              R.personId ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                "small",
                Tf,
                e.toDisplayString(F.$t("先选被采集的是谁：不会默认成你自己，免得把别人的声音记到你名下")),
                1
                /* TEXT */
              ))
            ]),
            w.value ? (e.openBlock(), e.createBlock(ol, {
              key: 0,
              script: U.value,
              disabled: o.value,
              onRecorded: q[11] || (q[11] = (Y) => R.recorded = Y),
              onReset: q[12] || (q[12] = (Y) => R.recorded = null)
            }, null, 8, ["script", "disabled"])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", If, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": q[13] || (q[13] = (Y) => R.consent = Y),
                type: "checkbox",
                disabled: !R.personId,
                "data-test": "mm-vp-rec-consent"
              }, null, 8, Mf), [
                [e.vModelCheckbox, R.consent]
              ]),
              R.personId ? (e.openBlock(), e.createElementBlock(
                "span",
                jf,
                e.toDisplayString(R.personId === C.value ? F.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。") : F.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "span",
                Af,
                e.toDisplayString(F.$t("选好员工后在这里确认授权")),
                1
                /* TEXT */
              ))
            ]),
            D.value ? (e.openBlock(), e.createElementBlock("p", zf, [
              q[38] || (q[38] = e.createElementVNode(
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
}), Uf = /* @__PURE__ */ ue(Pf, [["__scopeId", "data-v-de34ed81"]]), Of = {
  class: "mm-so",
  "data-test": "mm-org"
}, Rf = { class: "mm-sp__head" }, qf = { class: "ss-actions" }, Kf = ["disabled"], Hf = ["disabled"], Wf = {
  key: 0,
  class: "ss-note warn"
}, Gf = {
  key: 1,
  class: "ss-note warn",
  "data-test": "mm-org-warnings"
}, Yf = {
  key: 2,
  class: "ss-note danger"
}, Jf = {
  key: 3,
  class: "mm-so__last",
  "data-test": "mm-org-last"
}, Qf = { class: "mm-so__lasthead" }, Zf = {
  key: 0,
  class: "ss-chip bad"
}, Xf = {
  key: 0,
  class: "ss-note danger"
}, xf = { class: "mm-so__diff" }, e1 = ["disabled", "aria-expanded", "onClick"], t1 = {
  key: 1,
  class: "mm-so__names"
}, l1 = {
  key: 4,
  class: "ss-muted"
}, n1 = { class: "mm-so__cols" }, a1 = ["aria-label"], o1 = { class: "mm-so__cap" }, s1 = ["data-test", "onClick"], r1 = {
  key: 0,
  class: "ss-muted"
}, i1 = { class: "ss-table-wrap" }, c1 = { class: "ss-table" }, d1 = { key: 0 }, m1 = {
  colspan: "7",
  class: "mm-so__empty"
}, u1 = ["data-test"], p1 = ["placeholder"], v1 = ["placeholder"], k1 = { class: "mm-so__ops" }, y1 = ["disabled", "onClick"], g1 = ["title"], f1 = { class: "mono" }, N1 = { class: "mm-so__ops" }, E1 = ["data-test", "onClick"], V1 = /* @__PURE__ */ e.defineComponent({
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
    ], d = n, N = u, s = Ee.useNotificationStore(), a = e.ref(!1), o = e.ref(""), i = e.ref(null), g = e.ref(""), f = e.ref(""), k = e.computed(() => !!me.value?.wecomConnected), c = (h) => me.value?.org.source !== "demo" || !!h.wecomIdManual, E = (h) => h.mobile || h.wecomUserId && c(h) ? t.t("群消息能提醒到本人") : t.t("没有手机号和企微账号：群消息里只写姓名"), b = e.ref(""), p = e.reactive({ mobile: "", wecomUserId: "" });
    function r(h) {
      b.value = h.id, p.mobile = h.mobile || "", p.wecomUserId = h.wecomUserId && c(h) ? h.wecomUserId : "";
    }
    async function V(h) {
      a.value = !0, o.value = "";
      try {
        const A = { personId: h.id, mobile: p.mobile.trim() };
        (p.wecomUserId.trim() || c(h)) && (A.wecomUserId = p.wecomUserId.trim()), await ee("org.person.contact", A), b.value = "", s.success(t.t("已保存")), N("changed");
      } catch (A) {
        o.value = ne.errorMessage(A);
      } finally {
        a.value = !1;
      }
    }
    async function w() {
      a.value = !0, o.value = "";
      try {
        const h = await ee("org.importFile");
        if (!h) return;
        i.value = h, s.success(t.t("导入完成：新增 {a}、变更 {b}、离职 {c}", { a: h.added.length, b: h.changed.length, c: h.left.length })), N("changed");
      } catch (h) {
        o.value = ne.errorMessage(h);
      } finally {
        a.value = !1;
      }
    }
    const R = e.computed(() => i.value ?? me.value?.org.lastSync ?? null), D = e.computed(() => d.people.filter((h) => h.deptId === f.value && !h.left)), z = (h) => d.people.find((A) => A.id === h)?.name || h, C = (h) => d.people.filter((A) => A.deptId === h && !A.left).length, J = (h) => h.leaderIds.map(z).join(t.t("、")), S = (h) => {
      const A = d.depts.find((j) => j.id === f.value);
      return A ? A.leaderIds.indexOf(h) + 1 : 0;
    };
    e.watch(() => d.depts, (h) => {
      h.some((A) => A.id === f.value) || (f.value = h[0]?.id ?? "");
    }, { immediate: !0 });
    async function L() {
      a.value = !0, o.value = "";
      try {
        const h = await ee("org.sync");
        i.value = h, h?.error ? o.value = h.error : s.success(t.t("同步完成：新增 {a}、变更 {b}、离职 {c}", { a: h?.added?.length ?? 0, b: h?.changed?.length ?? 0, c: h?.left?.length ?? 0 })), N("changed");
      } catch (h) {
        o.value = ne.errorMessage(h);
      } finally {
        a.value = !1;
      }
    }
    return (h, A) => (e.openBlock(), e.createElementBlock("div", Of, [
      e.createElementVNode("header", Rf, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(h.$t("通讯录同步")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(h.$t("人员只来自企微通讯录：部门、部门负责人（任务下发给第一位）、成员、职务、直属上级。系统内不维护人员信息；离职人员保留历史数据，不能再被选。")),
            1
            /* TEXT */
          ),
          e.createElementVNode("p", null, [
            e.createTextVNode(
              e.toDisplayString(h.$t("没有企微自建应用时，可以导入企微管理后台导出的通讯录表格（通讯录 → 批量导入/导出 → 导出成员）。群消息按手机号或企微账号提醒本人，表里没有的可以在下面逐个填。")) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link",
              "data-test": "mm-org-link-contacts",
              onClick: A[0] || (A[0] = (j) => e.unref(De)(e.unref(ze).contacts))
            }, [
              e.createTextVNode(
                e.toDisplayString(h.$t("去企微后台导出")) + " ",
                1
                /* TEXT */
              ),
              A[4] || (A[4] = e.createElementVNode(
                "i",
                { class: "ri-external-link-line" },
                null,
                -1
                /* CACHED */
              ))
            ])
          ])
        ]),
        e.createElementVNode("div", qf, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value,
            "data-test": "mm-org-import",
            onClick: w
          }, [
            A[5] || (A[5] = e.createElementVNode(
              "i",
              { class: "ri-file-excel-2-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(h.$t("导入通讯录表格")),
              1
              /* TEXT */
            )
          ], 8, Kf),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value,
            "data-test": "mm-org-sync",
            onClick: L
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
              e.toDisplayString(h.$t("立即同步")),
              1
              /* TEXT */
            )
          ], 8, Hf)
        ])
      ]),
      k.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Wf, [
        A[6] || (A[6] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(h.$t("未连接企微：「立即同步」会载入演示组织。到「消息推送」里填好 CorpID / AgentID / Secret 后再同步，就是真实通讯录。")),
          1
          /* TEXT */
        )
      ])),
      R.value?.warnings?.length ? (e.openBlock(), e.createElementBlock("div", Gf, [
        A[7] || (A[7] = e.createElementVNode(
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
            e.renderList(R.value.warnings, (j, x) => (e.openBlock(), e.createElementBlock(
              "p",
              { key: x },
              e.toDisplayString(j),
              1
              /* TEXT */
            ))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      o.value ? (e.openBlock(), e.createElementBlock("p", Yf, [
        A[8] || (A[8] = e.createElementVNode(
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
      R.value ? (e.openBlock(), e.createElementBlock("section", Jf, [
        e.createElementVNode("div", Qf, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(h.$t("上次同步")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(e.unref(Fe)(R.value.at)),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(h.$t("操作人 {name}", { name: z(R.value.by) })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            {
              class: e.normalizeClass(["ss-chip", R.value.source === "demo" ? "brand" : "ok"])
            },
            e.toDisplayString(R.value.source === "wecom" ? h.$t("企微通讯录") : R.value.source === "import" ? h.$t("导入的通讯录") : h.$t("演示组织")),
            3
            /* TEXT, CLASS */
          ),
          R.value.error ? (e.openBlock(), e.createElementBlock(
            "span",
            Zf,
            e.toDisplayString(h.$t("同步出错")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        R.value.error ? (e.openBlock(), e.createElementBlock(
          "p",
          Xf,
          e.toDisplayString(R.value.error),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("ul", xf, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(l, (j) => e.createElementVNode(
              "li",
              {
                key: j.key,
                class: e.normalizeClass(j.key)
              },
              [
                e.createElementVNode("button", {
                  type: "button",
                  disabled: !R.value[j.key].length,
                  "aria-expanded": g.value === j.key,
                  onClick: (x) => g.value = g.value === j.key ? "" : j.key
                }, [
                  e.createElementVNode(
                    "b",
                    null,
                    e.toDisplayString(R.value[j.key].length),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(j.title),
                    1
                    /* TEXT */
                  )
                ], 8, e1)
              ],
              2
              /* CLASS */
            )),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        g.value && R.value[g.value].length ? (e.openBlock(), e.createElementBlock(
          "p",
          t1,
          e.toDisplayString(R.value[g.value].map(z).join(h.$t("、"))),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        l1,
        e.toDisplayString(h.$t("还没有同步过")),
        1
        /* TEXT */
      )),
      e.createElementVNode("div", n1, [
        e.createElementVNode("nav", {
          class: "mm-so__depts",
          "aria-label": h.$t("部门")
        }, [
          e.createElementVNode(
            "p",
            o1,
            e.toDisplayString(h.$t("部门（{n}）", { n: n.depts.length })),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(n.depts, (j) => (e.openBlock(), e.createElementBlock("button", {
              key: j.id,
              type: "button",
              class: e.normalizeClass({ on: f.value === j.id }),
              "data-test": `mm-org-dept-${j.id}`,
              onClick: (x) => f.value = j.id
            }, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(j.name),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(h.$t("{n} 人", { n: C(j.id) })) + " · " + e.toDisplayString(h.$t("负责人 {names}", { names: J(j) || "—" })),
                1
                /* TEXT */
              )
            ], 10, s1))),
            128
            /* KEYED_FRAGMENT */
          )),
          n.depts.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            r1,
            e.toDisplayString(h.$t("还没有部门")),
            1
            /* TEXT */
          ))
        ], 8, a1),
        e.createElementVNode("div", i1, [
          e.createElementVNode("table", c1, [
            e.createElementVNode("thead", null, [
              e.createElementVNode("tr", null, [
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(h.$t("姓名")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(h.$t("职务")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(h.$t("直属上级")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(h.$t("部门负责人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(h.$t("企微账号")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(h.$t("手机号")),
                  1
                  /* TEXT */
                ),
                A[9] || (A[9] = e.createElementVNode(
                  "th",
                  null,
                  null,
                  -1
                  /* CACHED */
                ))
              ])
            ]),
            e.createElementVNode("tbody", null, [
              D.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", d1, [
                e.createElementVNode(
                  "td",
                  m1,
                  e.toDisplayString(h.$t("这个部门没有成员")),
                  1
                  /* TEXT */
                )
              ])),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(D.value, (j) => (e.openBlock(), e.createElementBlock("tr", {
                  key: j.id,
                  "data-test": `mm-org-row-${j.id}`
                }, [
                  e.createElementVNode("td", null, [
                    e.createVNode(Ze, {
                      name: j.name
                    }, null, 8, ["name"])
                  ]),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(j.title || "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(j.leaderId ? z(j.leaderId) : "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("td", null, [
                    S(j.id) > 0 ? (e.openBlock(), e.createElementBlock(
                      "span",
                      {
                        key: 0,
                        class: e.normalizeClass(["ss-chip", S(j.id) === 1 ? "brand" : ""])
                      },
                      e.toDisplayString(S(j.id) === 1 ? h.$t("第一负责人") : h.$t("负责人 {n}", { n: S(j.id) })),
                      3
                      /* TEXT, CLASS */
                    )) : e.createCommentVNode("v-if", !0)
                  ]),
                  b.value === j.id ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": A[1] || (A[1] = (x) => p.wecomUserId = x),
                          class: "mm-so__in mono",
                          placeholder: h.$t("企微账号"),
                          spellcheck: "false",
                          "data-test": "mm-org-edit-uid"
                        }, null, 8, p1), [
                          [e.vModelText, p.wecomUserId]
                        ])
                      ]),
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": A[2] || (A[2] = (x) => p.mobile = x),
                          class: "mm-so__in mono",
                          type: "tel",
                          placeholder: h.$t("手机号"),
                          "data-test": "mm-org-edit-mobile"
                        }, null, 8, v1), [
                          [e.vModelText, p.mobile]
                        ])
                      ]),
                      e.createElementVNode("td", k1, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          disabled: a.value,
                          "data-test": "mm-org-edit-save",
                          onClick: (x) => V(j)
                        }, e.toDisplayString(h.$t("保存")), 9, y1),
                        e.createElementVNode(
                          "button",
                          {
                            type: "button",
                            class: "ss-link",
                            onClick: A[3] || (A[3] = (x) => b.value = "")
                          },
                          e.toDisplayString(h.$t("取消")),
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
                        title: E(j)
                      }, e.toDisplayString(j.wecomUserId && c(j) ? j.wecomUserId : "—"), 9, g1),
                      e.createElementVNode(
                        "td",
                        f1,
                        e.toDisplayString(j.mobile || "—"),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", N1, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          "data-test": `mm-org-edit-${j.id}`,
                          onClick: (x) => r(j)
                        }, e.toDisplayString(h.$t("编辑")), 9, E1)
                      ])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ], 8, u1))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])
        ])
      ])
    ]));
  }
}), $1 = /* @__PURE__ */ ue(V1, [["__scopeId", "data-v-8cd11796"]]), b1 = {
  class: "mm-sr",
  "data-test": "mm-roles"
}, h1 = { class: "mm-sp__head" }, _1 = {
  key: 0,
  class: "ss-note danger"
}, B1 = { class: "mm-sr__cols" }, S1 = { class: "mm-sr__card" }, D1 = { class: "ss-muted" }, w1 = { class: "mm-sr__card" }, C1 = { class: "ss-muted" }, T1 = {
  key: 1,
  class: "ss-note warn"
}, I1 = { class: "ss-actions" }, M1 = ["disabled"], A1 = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsRoles",
  props: {
    settings: {},
    people: {},
    depts: {}
  },
  emits: ["saved"],
  setup(n, { emit: u }) {
    const l = n, d = u, N = Ae.useDialog(), s = Ee.useNotificationStore(), a = e.ref(!1), o = e.ref(""), i = e.reactive({ adminIds: [], projectCreatorIds: [] }), g = (p, r) => p.length === r.length && p.every((V) => r.includes(V)), f = e.computed(() => !g(i.adminIds, l.settings.adminIds) || !g(i.projectCreatorIds, l.settings.projectCreatorIds)), k = e.computed(() => me.value?.me.person?.id || ""), c = e.computed(() => !!k.value && l.settings.adminIds.includes(k.value) && !i.adminIds.includes(k.value));
    function E() {
      i.adminIds = [...l.settings.adminIds], i.projectCreatorIds = [...l.settings.projectCreatorIds];
    }
    e.watch(() => l.settings, E, { immediate: !0 });
    async function b() {
      if (!(c.value && !await N.confirm({ title: t.t("去掉自己的管理员"), message: t.t("保存后你将无法再进入系统设置，确定吗？"), danger: !0 }))) {
        a.value = !0, o.value = "";
        try {
          const p = await ee("settings.save", { patch: { adminIds: i.adminIds, projectCreatorIds: i.projectCreatorIds } });
          s.success(t.t("角色权限已保存")), d("saved", p);
        } catch (p) {
          o.value = ne.errorMessage(p);
        } finally {
          a.value = !1;
        }
      }
    }
    return (p, r) => (e.openBlock(), e.createElementBlock("div", b1, [
      e.createElementVNode("header", h1, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(p.$t("角色权限")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(p.$t("菜单对所有人相同，按钮按角色显示。系统级角色只有两类：管理员（系统设置、切换当前身份）和可新建项目的人；项目负责人、主持人、发言人、任务负责人、部门负责人都按项目 / 会议自动产生。")),
            1
            /* TEXT */
          )
        ])
      ]),
      o.value ? (e.openBlock(), e.createElementBlock("p", _1, [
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
      e.createElementVNode("div", B1, [
        e.createElementVNode("section", S1, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(p.$t("管理员（{n}）", { n: i.adminIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            D1,
            e.toDisplayString(p.$t("管理员可以进入系统设置、代办与演示时切换当前身份，也可以新建项目。至少保留一位。")),
            1
            /* TEXT */
          ),
          e.createVNode(Ke, {
            modelValue: i.adminIds,
            "onUpdate:modelValue": r[0] || (r[0] = (V) => i.adminIds = V),
            people: n.people,
            depts: n.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ]),
        e.createElementVNode("section", w1, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(p.$t("可新建项目的人（{n}）", { n: i.projectCreatorIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            C1,
            e.toDisplayString(p.$t("除管理员外，还有谁可以新建项目；建项目时指定的项目负责人不需要在这里。")),
            1
            /* TEXT */
          ),
          e.createVNode(Ke, {
            modelValue: i.projectCreatorIds,
            "onUpdate:modelValue": r[1] || (r[1] = (V) => i.projectCreatorIds = V),
            people: n.people,
            depts: n.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ])
      ]),
      c.value ? (e.openBlock(), e.createElementBlock("p", T1, [
        r[3] || (r[3] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(p.$t("你把自己从管理员里去掉了：保存后将无法再进入系统设置。")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", I1, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: a.value || !f.value || !i.adminIds.length,
          "data-test": "mm-roles-save",
          onClick: b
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
            e.toDisplayString(p.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, M1),
        f.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: E
          },
          e.toDisplayString(p.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), j1 = /* @__PURE__ */ ue(A1, [["__scopeId", "data-v-cae13c9f"]]), z1 = {
  class: "mm-asr",
  "data-test": "mm-asr"
}, L1 = ["aria-label"], F1 = ["aria-checked"], P1 = ["aria-checked"], U1 = {
  key: 0,
  class: "ss-muted"
}, O1 = { class: "mm-asr__tag" }, R1 = {
  key: 0,
  class: "ss-chip ok",
  "data-test": "mm-asr-best-ready"
}, q1 = { class: "mm-asr__facts" }, K1 = {
  key: 0,
  class: "ss-note warn mm-asr__why"
}, H1 = { class: "mm-asr__act" }, W1 = ["disabled"], G1 = { key: 0 }, Y1 = ["disabled"], J1 = {
  class: "mm-asr__more",
  "data-test": "mm-asr-more"
}, Q1 = { class: "ss-table-wrap" }, Z1 = { class: "ss-table mm-asr__table" }, X1 = { class: "num" }, x1 = { class: "num" }, eN = { class: "num" }, tN = { class: "num" }, lN = { class: "num" }, nN = ["data-test"], aN = { class: "num" }, oN = { class: "num" }, sN = { class: "num" }, rN = { class: "num" }, iN = { class: "num" }, cN = { class: "mm-asr__cell-act" }, dN = { class: "ss-chip ok" }, mN = ["disabled", "data-test", "onClick"], uN = ["disabled", "data-test", "onClick"], pN = {
  key: 2,
  class: "ss-muted"
}, vN = { class: "ss-muted mm-asr__src" }, kN = { class: "ss-field mm-asr__pref" }, yN = { value: "auto" }, gN = {
  key: 2,
  class: "mm-asr__cloud",
  "data-test": "mm-asr-cloud"
}, fN = { class: "ss-field" }, NN = { value: "dashscope" }, EN = { value: "siliconflow" }, VN = { value: "custom" }, $N = { class: "ss-field" }, bN = { class: "ss-field" }, hN = { id: "mm-asr-models" }, _N = ["value"], BN = { class: "ss-field" }, SN = {
  key: 0,
  class: "mm-asr__set"
}, DN = { class: "mm-asr__secret" }, wN = ["type", "placeholder"], CN = ["title"], TN = { class: "ss-note info" }, IN = { class: "mm-asr__act" }, MN = ["disabled"], AN = ["disabled"], jN = ["disabled"], zN = {
  key: 3,
  class: "mm-asr__bar",
  "data-test": "mm-asr-bar"
}, LN = {
  key: 4,
  class: "ss-muted mono mm-asr__log",
  "data-test": "mm-asr-log"
}, FN = {
  key: 5,
  class: "ss-note danger",
  "data-test": "mm-asr-error"
}, PN = /* @__PURE__ */ e.defineComponent({
  __name: "AsrModelPicker",
  emits: ["changed"],
  setup(n, { expose: u, emit: l }) {
    const d = l, N = Ee.useNotificationStore(), s = e.ref(null), a = e.ref(!1), o = e.ref(!1), i = e.ref(""), g = e.ref(""), f = e.ref(""), k = e.ref(""), c = e.ref(null), E = /* @__PURE__ */ new Set(["asr-meeting-sensevoice", "asr-meeting-firered2"]), b = e.ref("local"), p = e.ref("auto"), r = e.reactive({ provider: "dashscope", baseUrl: "", model: "", apiKey: "" }), V = e.ref(!1), w = e.ref(""), R = e.ref(!1), D = e.computed(() => s.value?.asr.presets ?? []), z = e.computed(() => D.value.find((O) => O.id === r.provider)), C = e.computed(() => z.value?.models ?? []), J = e.computed(() => z.value?.keyUrl || ""), S = e.computed(() => !!s.value?.models.asrReady), L = e.computed(() => s.value?.recommend.engine === "firered" ? { title: t.t("FireRedASR2（最准）+ SenseVoice 兜底"), desc: t.t("实测最准的本机模型：普通话、各地口音、吴语 / 上海话 / 闽南语 / 粤语和专业名词都明显好于以前的 Whisper。嘈杂片段自动换 SenseVoice 的结果，不会出乱码。") } : { title: t.t("SenseVoice（快速）"), desc: t.t("又快又小：普通话、口音和粤语都认，带标点，比以前的 Whisper 准一倍，1 小时录音一两分钟转完。") }), h = e.computed(() => {
      const O = s.value?.recommend, X = s.value?.hardware;
      if (!O?.downgradeReason || !X) return "";
      const U = O.downgradeReason === "memory" ? t.t("内存 {n} GB", { n: X.memGb }) : O.downgradeReason === "cores" ? t.t("处理器 {n} 核", { n: X.cores }) : t.t("磁盘只剩 {n} GB", { n: X.freeDiskGb ?? 0 });
      return t.t("最准的 FireRedASR2 需要 16 GB 以上内存、8 核以上处理器和约 1.5 GB 磁盘，这台电脑{why}，所以推荐 SenseVoice。", { why: U });
    }), A = e.computed(() => {
      const O = s.value;
      if (!O) return [];
      const X = O.estimates;
      return [
        { key: "firered", name: "FireRedASR2", note: t.t("最准，含方言"), room: "12.5%", phone: "10.6%", wu: "18.5%", time: X ? t.t("约 {n} 分钟", { n: X.firered }) : "—", size: "1.2 GB", ready: !!O.models.fireRed, installId: "asr-meeting-firered2" },
        { key: "sensevoice", name: "SenseVoice", note: t.t("快、小，也做兜底"), room: "14.3%", phone: "20.3%", wu: "34.5%", time: X ? t.t("约 {n} 分钟", { n: X.sensevoice }) : "—", size: "228 MB", ready: !!O.models.senseVoice, installId: "asr-meeting-sensevoice" },
        { key: "whisper", name: "Whisper large-v3", note: t.t("只在阿拉伯语等其他语种时用"), room: "31.7%", phone: "34.5%", wu: "77.7%", time: t.t("约 16 分钟"), size: "2.9 GB", ready: O.models.asrModel === "large-v3", installId: "" }
      ];
    });
    function j(O) {
      b.value = O.asr.mode, p.value = O.asr.localModel;
      const X = O.asr.cloud, U = X?.provider ?? "dashscope", y = O.asr.presets.find((T) => T.id === U);
      Object.assign(r, { provider: U, baseUrl: X?.baseUrl ?? y?.baseUrl ?? "", model: X?.model ?? y?.models[0] ?? "", apiKey: "" });
    }
    function x(O) {
      if (!O) return;
      const X = O.activeId && E.has(O.activeId) ? O.activeId : (O.queue || []).find((y) => E.has(y)) || "", U = !!f.value;
      f.value = X, X ? (k.value = O.line || t.t("正在下载…"), c.value = typeof O.percent == "number" ? O.percent : null, g.value = "") : (c.value = null, O.error ? (g.value = O.error, k.value = "") : U && (k.value = O.line || t.t("下载完成")));
    }
    async function H() {
      a.value = !0;
      try {
        const O = await ee("setup.status");
        s.value = O, O && (j(O), x(O.modelDownload)), O?.modelDownload?.error || (g.value = "");
      } catch (O) {
        g.value = ne.errorMessage(O);
      } finally {
        a.value = !1;
      }
    }
    async function _(O, X) {
      o.value = !0, i.value = O, g.value = "";
      try {
        await X();
      } catch (U) {
        g.value = ne.errorMessage(U);
      } finally {
        o.value = !1, i.value = "";
      }
    }
    function v(O) {
      if (w.value = "", O === "cloud") {
        b.value = "cloud";
        return;
      }
      b.value = "local", s.value?.asr.mode !== "local" && m();
    }
    function m() {
      return _("mode", async () => {
        const O = await ee("asr.mode.save", { mode: b.value === "cloud" ? "cloud" : "local", localModel: p.value });
        s.value && O && (s.value.asr = O), d("changed");
      });
    }
    function $() {
      const O = z.value;
      r.baseUrl = O?.baseUrl ?? "", r.model = O?.models[0] ?? "", w.value = "";
    }
    function W() {
      return { provider: r.provider, baseUrl: r.baseUrl.trim(), model: r.model.trim(), apiKey: r.apiKey.trim() };
    }
    function B() {
      return w.value = "", _("test", async () => {
        const O = await ee("asr.cloud.test", W());
        R.value = !!O?.ok, w.value = O?.ok ? t.t("连接正常（{n} 毫秒），地址、模型和 API Key 都对", { n: O.ms ?? 0 }) : O?.error || t.t("连接失败");
      });
    }
    function K() {
      return _("save", async () => {
        await ee("asr.cloud.save", W());
        const O = await ee("asr.mode.save", { mode: "cloud", localModel: p.value });
        s.value && O && (s.value.asr = O), r.apiKey = "", V.value = !1, N.success(t.t("已改为在线接口转写")), d("changed");
      });
    }
    function ae() {
      return window.confirm(t.t("清除在线接口和保存的 API Key？会议转写会改回本机模型。")) ? _("clear", async () => {
        const O = await ee("asr.cloud.save", { clear: !0 });
        s.value && O && (s.value.asr = O, j(s.value)), d("changed");
      }) : Promise.resolve();
    }
    async function re() {
      if (V.value) {
        V.value = !1;
        return;
      }
      if (!r.apiKey && s.value?.asr.cloud?.hasKey)
        try {
          r.apiKey = (await ee("asr.cloud.reveal"))?.apiKey || "";
        } catch (O) {
          g.value = ne.errorMessage(O);
          return;
        }
      V.value = !0;
    }
    function de() {
      De(J.value);
    }
    const be = () => window.electronAPI?.pyExt;
    async function he(O, X = !1) {
      const U = X ? [...O] : O.filter((T) => !(T === "asr-meeting-firered2" && s.value?.models.fireRed) && !(T === "asr-meeting-sensevoice" && s.value?.models.senseVoice));
      if (!U.length) {
        k.value = t.t("下载完成"), d("changed");
        return;
      }
      g.value = "", f.value = U[0], c.value = 0, k.value = t.t("开始下载…");
      try {
        const T = await ee("model.download.start", { ids: U, ...X ? { force: !0 } : {} });
        x(T);
        return;
      } catch (T) {
        const P = ne.errorMessage(T);
        if (!/未知操作|unexpected action/i.test(P)) {
          f.value = "", c.value = null, g.value = P;
          return;
        }
      }
      const y = be();
      if (!y?.install) {
        f.value = "", c.value = null, g.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        for (const T of U) {
          f.value = T, k.value = t.t("开始下载…"), X && y.remove && await y.remove(T);
          const P = await y.install(T);
          if (!P?.ok) {
            g.value = P?.error || t.t("下载失败");
            break;
          }
          await H();
        }
        g.value || (k.value = t.t("下载完成")), d("changed");
      } catch (T) {
        g.value = ne.errorMessage(T);
      } finally {
        f.value = "", c.value = null;
      }
    }
    let le = null, oe = null;
    return e.onMounted(() => {
      H(), oe = Ue((X) => {
        if (X.type !== "model_download") return;
        const U = f.value;
        x(X.status), U && !f.value && H().then(() => d("changed"));
      });
      const O = be();
      O?.onInstallProgress && (le = O.onInstallProgress((X) => {
        X?.id && X.id === f.value && X.line && (k.value = String(X.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        le?.();
      } catch {
      }
      try {
        oe?.();
      } catch {
      }
    }), u({ reload: H }), (O, X) => (e.openBlock(), e.createElementBlock("section", z1, [
      e.createElementVNode("div", {
        class: "mm-asr__modes",
        role: "radiogroup",
        "aria-label": O.$t("转写方式")
      }, [
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": b.value !== "cloud",
          class: e.normalizeClass({ on: b.value !== "cloud" }),
          "data-test": "mm-asr-mode-local",
          onClick: X[0] || (X[0] = (U) => v("local"))
        }, [
          X[10] || (X[10] = e.createElementVNode(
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
              e.toDisplayString(O.$t("本机模型")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(O.$t("推荐 · 录音不出这台电脑")),
              1
              /* TEXT */
            )
          ])
        ], 10, F1),
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": b.value === "cloud",
          class: e.normalizeClass({ on: b.value === "cloud" }),
          "data-test": "mm-asr-mode-cloud",
          onClick: X[1] || (X[1] = (U) => v("cloud"))
        }, [
          X[11] || (X[11] = e.createElementVNode(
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
              e.toDisplayString(O.$t("在线接口")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(O.$t("填自己的语音识别 API")),
              1
              /* TEXT */
            )
          ])
        ], 10, P1)
      ], 8, L1),
      a.value && !s.value ? (e.openBlock(), e.createElementBlock("p", U1, [
        X[12] || (X[12] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          " " + e.toDisplayString(O.$t("正在检测这台电脑…")),
          1
          /* TEXT */
        )
      ])) : s.value && b.value !== "cloud" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode(
            "article",
            {
              class: e.normalizeClass(["mm-asr__best", { ready: S.value }]),
              "data-test": "mm-asr-best"
            },
            [
              e.createElementVNode("header", null, [
                e.createElementVNode("span", O1, [
                  X[13] || (X[13] = e.createElementVNode(
                    "i",
                    { class: "ri-medal-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(O.$t("为这台电脑推荐")),
                    1
                    /* TEXT */
                  )
                ]),
                S.value ? (e.openBlock(), e.createElementBlock(
                  "span",
                  R1,
                  e.toDisplayString(O.$t("已就绪")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(L.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                null,
                e.toDisplayString(L.value.desc),
                1
                /* TEXT */
              ),
              e.createElementVNode("ul", q1, [
                e.createElementVNode("li", null, [
                  X[14] || (X[14] = e.createElementVNode(
                    "i",
                    { class: "ri-hard-drive-2-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(O.$t("约 {n} MB", { n: s.value.recommend.sizeMb })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  X[15] || (X[15] = e.createElementVNode(
                    "i",
                    { class: "ri-timer-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(O.$t("1 小时录音约 {n} 分钟", { n: s.value.recommend.estMinPerHour })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  X[16] || (X[16] = e.createElementVNode(
                    "i",
                    { class: "ri-shield-check-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(O.$t("全程在本机")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              s.value.recommend.downgradeReason ? (e.openBlock(), e.createElementBlock("p", K1, [
                X[17] || (X[17] = e.createElementVNode(
                  "i",
                  { class: "ri-information-line" },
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
              e.createElementVNode("div", H1, [
                S.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "ss-btn sm",
                  disabled: !!f.value,
                  "data-test": "mm-asr-best-reinstall",
                  onClick: X[3] || (X[3] = (U) => he(s.value.recommend.installIds, !0))
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(f.value ? "ri-loader-4-line spin" : "ri-refresh-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(O.$t("重新下载")),
                    1
                    /* TEXT */
                  )
                ], 8, Y1)) : (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn primary",
                      disabled: !!f.value,
                      "data-test": "mm-asr-best-install",
                      onClick: X[2] || (X[2] = (U) => he(s.value.recommend.installIds))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(f.value ? "ri-loader-4-line spin" : "ri-download-2-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(O.$t("一键下载")),
                        1
                        /* TEXT */
                      )
                    ], 8, W1),
                    s.value.recommend.installIds.length > 1 ? (e.openBlock(), e.createElementBlock(
                      "small",
                      G1,
                      e.toDisplayString(O.$t("会依次下载 SenseVoice（嘈杂片段的兜底）和 FireRedASR2")),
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
          e.createElementVNode("details", J1, [
            e.createElementVNode(
              "summary",
              null,
              e.toDisplayString(O.$t("全部本机模型与实测对比")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", Q1, [
              e.createElementVNode("table", Z1, [
                e.createElementVNode("thead", null, [
                  e.createElementVNode("tr", null, [
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(O.$t("模型")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      X1,
                      e.toDisplayString(O.$t("会议室录音")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      x1,
                      e.toDisplayString(O.$t("电话音质")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      eN,
                      e.toDisplayString(O.$t("吴语方言")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      tN,
                      e.toDisplayString(O.$t("1 小时耗时")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      lN,
                      e.toDisplayString(O.$t("体积")),
                      1
                      /* TEXT */
                    ),
                    X[18] || (X[18] = e.createElementVNode(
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
                    e.renderList(A.value, (U) => (e.openBlock(), e.createElementBlock("tr", {
                      key: U.key,
                      "data-test": `mm-asr-row-${U.key}`
                    }, [
                      e.createElementVNode("td", null, [
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(U.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(U.note),
                          1
                          /* TEXT */
                        )
                      ]),
                      e.createElementVNode(
                        "td",
                        aN,
                        e.toDisplayString(U.room),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        oN,
                        e.toDisplayString(U.phone),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        sN,
                        e.toDisplayString(U.wu),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        rN,
                        e.toDisplayString(U.time),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        iN,
                        e.toDisplayString(U.size),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", cN, [
                        U.ready ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createElementVNode(
                              "span",
                              dN,
                              e.toDisplayString(O.$t("已下载")),
                              1
                              /* TEXT */
                            ),
                            U.installId ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "ss-btn sm",
                              disabled: !!f.value,
                              "data-test": `mm-asr-reinstall-${U.key}`,
                              onClick: (y) => he([U.installId], !0)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(f.value === U.installId ? "ri-loader-4-line spin" : "ri-refresh-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(O.$t("重新下载")),
                                1
                                /* TEXT */
                              )
                            ], 8, mN)) : e.createCommentVNode("v-if", !0)
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : U.installId ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "ss-btn sm",
                          disabled: !!f.value,
                          "data-test": `mm-asr-install-${U.key}`,
                          onClick: (y) => he([U.installId])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(f.value === U.installId ? "ri-loader-4-line spin" : "ri-download-2-line")
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createTextVNode(
                            e.toDisplayString(O.$t("下载")),
                            1
                            /* TEXT */
                          )
                        ], 8, uN)) : (e.openBlock(), e.createElementBlock(
                          "small",
                          pN,
                          e.toDisplayString(O.$t("在 设置 → 语音 下载")),
                          1
                          /* TEXT */
                        ))
                      ])
                    ], 8, nN))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode(
              "p",
              vN,
              e.toDisplayString(O.$t("表中是字错率（越低越准），用同一批带标准答案的录音在本机实测；耗时按这台电脑的配置估算。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("label", kN, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(O.$t("转写时用")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode(
                "select",
                {
                  "onUpdate:modelValue": X[4] || (X[4] = (U) => p.value = U),
                  "data-test": "mm-asr-pref",
                  onChange: X[5] || (X[5] = (U) => m())
                },
                [
                  e.createElementVNode(
                    "option",
                    yN,
                    e.toDisplayString(O.$t("自动（推荐）：装了 FireRedASR2 用它，否则 SenseVoice")),
                    1
                    /* TEXT */
                  ),
                  X[19] || (X[19] = e.createElementVNode(
                    "option",
                    { value: "firered" },
                    "FireRedASR2",
                    -1
                    /* CACHED */
                  )),
                  X[20] || (X[20] = e.createElementVNode(
                    "option",
                    { value: "sensevoice" },
                    "SenseVoice",
                    -1
                    /* CACHED */
                  )),
                  X[21] || (X[21] = e.createElementVNode(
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
                [e.vModelSelect, p.value]
              ])
            ])
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : s.value && b.value === "cloud" ? (e.openBlock(), e.createElementBlock("div", gN, [
        e.createElementVNode("label", fN, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(O.$t("服务商")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "select",
            {
              "onUpdate:modelValue": X[6] || (X[6] = (U) => r.provider = U),
              "data-test": "mm-asr-cloud-provider",
              onChange: $
            },
            [
              e.createElementVNode(
                "option",
                NN,
                e.toDisplayString(O.$t("阿里云百炼 · Qwen3-ASR-Flash（方言好）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "option",
                EN,
                e.toDisplayString(O.$t("硅基流动 · SenseVoice / TeleSpeech 方言")),
                1
                /* TEXT */
              ),
              X[22] || (X[22] = e.createElementVNode(
                "option",
                { value: "openai" },
                "OpenAI",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "option",
                VN,
                e.toDisplayString(O.$t("其他（OpenAI 兼容接口）")),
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
        e.createElementVNode("label", $N, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(O.$t("接口地址")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": X[7] || (X[7] = (U) => r.baseUrl = U),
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
        e.createElementVNode("label", bN, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(O.$t("模型")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": X[8] || (X[8] = (U) => r.model = U),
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
          e.createElementVNode("datalist", hN, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(C.value, (U) => (e.openBlock(), e.createElementBlock("option", {
                key: U,
                value: U
              }, null, 8, _N))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ]),
        e.createElementVNode("label", BN, [
          e.createElementVNode("span", null, [
            X[23] || (X[23] = e.createTextVNode(
              "API Key ",
              -1
              /* CACHED */
            )),
            s.value.asr.cloud?.hasKey ? (e.openBlock(), e.createElementBlock(
              "em",
              SN,
              e.toDisplayString(O.$t("已保存")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("span", DN, [
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": X[9] || (X[9] = (U) => r.apiKey = U),
              type: V.value ? "text" : "password",
              autocomplete: "new-password",
              spellcheck: "false",
              placeholder: s.value.asr.cloud?.hasKey ? O.$t("已保存，点右边的眼睛查看") : O.$t("粘贴 API Key"),
              "data-test": "mm-asr-cloud-key"
            }, null, 8, wN), [
              [e.vModelDynamic, r.apiKey]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-asr__eye",
              title: V.value ? O.$t("隐藏") : O.$t("查看"),
              "data-test": "mm-asr-cloud-eye",
              onClick: re
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(V.value ? "ri-eye-off-line" : "ri-eye-line")
                },
                null,
                2
                /* CLASS */
              )
            ], 8, CN)
          ]),
          J.value ? (e.openBlock(), e.createElementBlock(
            "a",
            {
              key: 0,
              class: "ss-link mm-asr__keylink",
              href: "#",
              onClick: e.withModifiers(de, ["prevent"])
            },
            e.toDisplayString(O.$t("去哪拿 API Key")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode("p", TN, [
          X[24] || (X[24] = e.createElementVNode(
            "i",
            { class: "ri-information-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(O.$t("选在线接口后，会议录音会按片段（每段不超过 20 秒）上传到这个服务转写，按服务商的价格计费；认人（声纹）仍在本机。API Key 只加密保存在这台电脑。")),
            1
            /* TEXT */
          )
        ]),
        w.value ? (e.openBlock(), e.createElementBlock(
          "p",
          {
            key: 0,
            class: e.normalizeClass(["ss-note", R.value ? "ok" : "danger"]),
            "data-test": "mm-asr-cloud-test-msg"
          },
          [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(R.value ? "ri-checkbox-circle-line" : "ri-error-warning-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(w.value),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", IN, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: o.value,
            "data-test": "mm-asr-cloud-test",
            onClick: B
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
              e.toDisplayString(O.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, MN),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !r.model.trim() || !(r.apiKey.trim() || s.value.asr.cloud?.hasKey),
            "data-test": "mm-asr-cloud-save",
            onClick: K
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
              e.toDisplayString(O.$t("保存并使用")),
              1
              /* TEXT */
            )
          ], 8, AN),
          s.value.asr.cloud ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-link",
            disabled: o.value,
            "data-test": "mm-asr-cloud-clear",
            onClick: ae
          }, e.toDisplayString(O.$t("清除在线接口")), 9, jN)) : e.createCommentVNode("v-if", !0)
        ])
      ])) : e.createCommentVNode("v-if", !0),
      f.value && c.value !== null ? (e.openBlock(), e.createElementBlock("div", zN, [
        e.createElementVNode(
          "i",
          {
            style: e.normalizeStyle({ width: `${c.value}%` })
          },
          null,
          4
          /* STYLE */
        )
      ])) : e.createCommentVNode("v-if", !0),
      k.value ? (e.openBlock(), e.createElementBlock(
        "p",
        LN,
        e.toDisplayString(k.value),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0),
      g.value ? (e.openBlock(), e.createElementBlock("p", FN, [
        X[25] || (X[25] = e.createElementVNode(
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
}), sl = /* @__PURE__ */ ue(PN, [["__scopeId", "data-v-aa00b6e5"]]), UN = {
  class: "mm-sa",
  "data-test": "mm-ai"
}, ON = { class: "mm-sp__head" }, RN = {
  key: 0,
  class: "ss-note danger"
}, qN = { class: "mm-sa__block" }, KN = { class: "ss-muted" }, HN = { class: "mm-sa__block" }, WN = { class: "mm-sa__range" }, GN = { class: "ss-muted" }, YN = { class: "mm-sa__block" }, JN = { class: "ss-field" }, QN = ["placeholder"], ZN = { class: "ss-field" }, XN = ["placeholder"], xN = { class: "ss-field" }, eE = ["placeholder"], tE = { class: "ss-actions" }, lE = ["disabled"], nE = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsAi",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(n, { emit: u }) {
    const l = n, d = u, N = Ee.useNotificationStore(), s = e.ref(!1), a = e.ref(""), o = e.reactive({ voiceprintThreshold: 0.55, planPrompt: "", summaryPrompt: "", organizePrompt: "" });
    function i(c) {
      const E = c.ai ?? { voiceprintThreshold: 0.55 };
      return {
        voiceprintThreshold: Number.isFinite(E.voiceprintThreshold) ? E.voiceprintThreshold : 0.55,
        planPrompt: E.planPrompt ?? "",
        summaryPrompt: E.summaryPrompt ?? "",
        organizePrompt: E.organizePrompt ?? ""
      };
    }
    const g = e.computed(() => JSON.stringify(i(l.settings)) !== JSON.stringify({ ...o, voiceprintThreshold: Number(o.voiceprintThreshold) }));
    function f() {
      Object.assign(o, i(l.settings));
    }
    e.watch(() => l.settings, f, { immediate: !0 });
    async function k() {
      s.value = !0, a.value = "";
      try {
        const c = Math.max(0, Math.min(1, Number(o.voiceprintThreshold) || 0.55)), E = {
          voiceprintThreshold: Math.round(c * 100) / 100,
          // 空串 = 用内置（不用 undefined：JSON 往返会丢字段，主进程深合并时清不掉旧提示词）
          planPrompt: o.planPrompt.trim(),
          summaryPrompt: o.summaryPrompt.trim(),
          organizePrompt: o.organizePrompt.trim()
        }, b = await ee("settings.save", { patch: { ai: E } });
        N.success(t.t("AI 能力配置已保存")), d("saved", b);
      } catch (c) {
        a.value = ne.errorMessage(c);
      } finally {
        s.value = !1;
      }
    }
    return (c, E) => (e.openBlock(), e.createElementBlock("div", UN, [
      e.createElementVNode("header", ON, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(c.$t("AI 能力配置")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(c.$t("转写、声纹识别、执行方案和总结报告用到的 AI。文字类 AI 用你在应用里选的模型；模型不可用时都有确定性兜底，流程不会断。报告里的数字由系统计算，模型只写叙述。")),
            1
            /* TEXT */
          )
        ])
      ]),
      a.value ? (e.openBlock(), e.createElementBlock("p", RN, [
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
      e.createElementVNode("section", qN, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(c.$t("转写")),
          1
          /* TEXT */
        ),
        e.createVNode(sl),
        e.createElementVNode(
          "p",
          KN,
          e.toDisplayString(c.$t("录音和录屏都按停顿切片后逐段转写；文字记录（txt / docx / srt / vtt 等）跳过转写。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", HN, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(c.$t("声纹识别")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", WN, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(c.$t("相似度下限")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": E[0] || (E[0] = (b) => o.voiceprintThreshold = b),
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
          GN,
          e.toDisplayString(c.$t("只和本场参会人的声纹比对；低于下限的发言人留给主持人试听后指认。调高更严（指认更多），调低更松（可能认错）。默认 0.55。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", YN, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(c.$t("提示词")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(c.$t("留空 = 用内置提示词")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", JN, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(c.$t("纪要整理（按议题 / 时间线整理、识别决议、3 行摘要）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": E[1] || (E[1] = (b) => o.organizePrompt = b),
            rows: "4",
            placeholder: c.$t("留空使用内置")
          }, null, 8, QN), [
            [e.vModelText, o.organizePrompt]
          ])
        ]),
        e.createElementVNode("label", ZN, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(c.$t("执行方案（从决议拆任务：每项一个责任部门、执行事项、交付标准、建议完成时间）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": E[2] || (E[2] = (b) => o.planPrompt = b),
            rows: "4",
            placeholder: c.$t("留空使用内置")
          }, null, 8, XN), [
            [e.vModelText, o.planPrompt]
          ])
        ]),
        e.createElementVNode("label", xN, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(c.$t("项目总结（概况、关键决策、任务完成情况、变更与裁决记录）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": E[3] || (E[3] = (b) => o.summaryPrompt = b),
            rows: "4",
            placeholder: c.$t("留空使用内置")
          }, null, 8, eE), [
            [e.vModelText, o.summaryPrompt]
          ])
        ])
      ]),
      e.createElementVNode("div", tE, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: s.value || !g.value,
          "data-test": "mm-ai-save",
          onClick: k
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
            e.toDisplayString(c.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, lE),
        g.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: f
          },
          e.toDisplayString(c.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), aE = /* @__PURE__ */ ue(nE, [["__scopeId", "data-v-4bd27b96"]]), oE = {
  class: "mm-pf",
  "data-test": "mm-push-failed"
}, sE = { class: "mm-pf__head" }, rE = ["disabled", "title"], iE = { class: "ss-muted" }, cE = {
  key: 1,
  class: "ss-note danger"
}, dE = {
  key: 2,
  class: "mm-pf__empty"
}, mE = {
  key: 3,
  class: "ss-table-wrap"
}, uE = { class: "ss-table" }, pE = { class: "num" }, vE = ["data-test"], kE = { class: "nowrap" }, yE = { class: "nowrap" }, gE = { class: "mm-pf__err" }, fE = { class: "num" }, NE = ["disabled", "data-test", "onClick"], EE = {
  key: 4,
  class: "ss-muted"
}, VE = /* @__PURE__ */ e.defineComponent({
  __name: "PushFailedList",
  setup(n) {
    const u = e.ref([]), l = e.ref(0), d = e.ref(!1), N = e.ref(""), s = e.ref(""), a = e.ref(null), o = e.computed(() => !!me.value?.pushChannel || !!me.value?.wecomConnected);
    async function i() {
      try {
        const k = await ee("notice.push.failed");
        u.value = k?.items ?? [], l.value = k?.total ?? 0, s.value = "";
      } catch (k) {
        s.value = ne.errorMessage(k);
      } finally {
        d.value = !0;
      }
    }
    async function g(k) {
      N.value = k || "all", s.value = "", a.value = null;
      try {
        a.value = await ee("notice.push.retry", k ? { ids: [k] } : { all: !0 }), await Promise.all([i(), _e().catch(() => null)]);
      } catch (c) {
        s.value = ne.errorMessage(c);
      } finally {
        N.value = "";
      }
    }
    let f = null;
    return e.onMounted(() => {
      i(), f = Ue((k) => {
        k.type === "changed" && k.scope === "notice" && !N.value && i();
      });
    }), e.onBeforeUnmount(() => f?.()), (k, c) => (e.openBlock(), e.createElementBlock("section", oE, [
      e.createElementVNode("div", sE, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(k.$t("推送失败记录")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(k.$t("{n} 条", { n: l.value })),
            1
            /* TEXT */
          )
        ]),
        c[1] || (c[1] = e.createElementVNode(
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
          title: o.value ? "" : k.$t("先配置并连接企业微信"),
          "data-test": "mm-push-retry-all",
          onClick: c[0] || (c[0] = (E) => g())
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
            e.toDisplayString(k.$t("全部重发")),
            1
            /* TEXT */
          )
        ], 8, rE)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createElementVNode(
        "p",
        iE,
        e.toDisplayString(k.$t("企微卡片没发出去的通知（系统内消息中心照常有）。常见原因：手机页服务没开、接收人不在企微应用可见范围。处理好原因后再重发。")),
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
            e.toDisplayString(k.$t("重发成功 {a} 条，仍失败 {b} 条", { a: a.value.sent, b: a.value.failed })),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      s.value ? (e.openBlock(), e.createElementBlock("p", cE, [
        c[2] || (c[2] = e.createElementVNode(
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
      !u.value.length && d.value ? (e.openBlock(), e.createElementBlock(
        "p",
        dE,
        e.toDisplayString(k.$t("没有发送失败的通知")),
        1
        /* TEXT */
      )) : u.value.length ? (e.openBlock(), e.createElementBlock("div", mE, [
        e.createElementVNode("table", uE, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(k.$t("时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(k.$t("接收人")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(k.$t("通知")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(k.$t("失败原因")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                pE,
                e.toDisplayString(k.$t("操作")),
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
                  kE,
                  e.toDisplayString(e.unref(je)(E.at)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  yE,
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
                  gE,
                  e.toDisplayString(E.error),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", fE, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !!N.value || !o.value,
                    "data-test": `mm-push-retry-${E.id}`,
                    onClick: (b) => g(E.id)
                  }, e.toDisplayString(N.value === E.id ? k.$t("发送中…") : k.$t("重发")), 9, NE)
                ])
              ], 8, vE))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ])) : e.createCommentVNode("v-if", !0),
      l.value > u.value.length ? (e.openBlock(), e.createElementBlock(
        "small",
        EE,
        e.toDisplayString(k.$t("只列出最近 {n} 条", { n: u.value.length })),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), $E = /* @__PURE__ */ ue(VE, [["__scopeId", "data-v-f0a4a0e3"]]), bE = {
  class: "mm-sw",
  "data-test": "mm-wecom"
}, hE = { class: "mm-sp__head" }, _E = {
  key: 0,
  class: "ss-note danger"
}, BE = { class: "mm-sw__form" }, SE = { class: "ss-grid" }, DE = { class: "ss-field" }, wE = { class: "ss-field" }, CE = { class: "ss-field" }, TE = {
  key: 0,
  class: "mm-sw__set"
}, IE = { class: "mm-sw__secret" }, ME = ["type", "placeholder"], AE = ["title", "disabled"], jE = { class: "ss-field" }, zE = ["placeholder"], LE = { class: "ss-muted" }, FE = { class: "ss-actions" }, PE = ["disabled"], UE = ["disabled"], OE = {
  class: "mm-sw__form",
  "data-test": "mm-webhook"
}, RE = { class: "mm-sw__h" }, qE = { class: "mm-sw__steps" }, KE = { class: "ss-field" }, HE = {
  key: 0,
  class: "mm-sw__set",
  "data-test": "mm-webhook-set"
}, WE = ["placeholder"], GE = { class: "ss-muted" }, YE = { class: "ss-actions" }, JE = ["disabled"], QE = ["disabled"], ZE = ["disabled"], XE = { class: "mm-sw__events" }, xE = { class: "ss-table-wrap" }, eV = { class: "ss-table" }, tV = { class: "num" }, lV = { class: "wrap" }, nV = { class: "wrap" }, aV = { class: "ss-muted" }, oV = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsWecom",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(n, { emit: u }) {
    const l = n, d = u, N = t.t("标题 + 摘要 + 按钮"), s = [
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
    ], a = Ae.useDialog(), o = Ee.useNotificationStore(), i = e.ref(!1), g = e.ref(""), f = e.ref(""), k = e.ref(null), c = e.reactive({ corpId: "", agentId: "", secret: "", cardBaseUrl: "" }), E = e.computed(() => !!me.value?.wecomConnected), b = e.computed(() => me.value?.pushChannel ?? (E.value ? "app" : null)), p = e.ref(""), r = e.ref(!1);
    async function V() {
      if (!r.value && !c.secret && l.settings.wecom.hasSecret)
        try {
          const A = await ee("wecom.secret.reveal");
          c.secret = A?.secret || "";
        } catch (A) {
          f.value = ne.errorMessage(A);
          return;
        }
      r.value = !r.value;
    }
    const w = e.ref(null), R = e.computed(() => !c.corpId.trim() && !c.agentId.trim()), D = e.computed(() => R.value ? !!(l.settings.wecom.corpId || l.settings.wecom.agentId || l.settings.wecom.hasSecret) : !!c.corpId.trim() && !!c.agentId.trim() && (l.settings.wecom.hasSecret || !!c.secret));
    e.watch(() => l.settings.wecom, (A) => {
      Object.assign(c, { corpId: A?.corpId ?? "", agentId: A?.agentId ?? "", secret: c.secret, cardBaseUrl: A?.cardBaseUrl ?? "" });
    }, { immediate: !0 });
    async function z() {
      if (!(R.value && !await a.confirm({
        title: t.t("断开企微"),
        message: t.t("清空企微配置后，通讯录不再从企微同步，通知只进系统内消息中心。确定吗？"),
        danger: !0
      }))) {
        i.value = !0, g.value = "save", f.value = "", k.value = null;
        try {
          const A = { corpId: c.corpId.trim(), agentId: c.agentId.trim(), cardBaseUrl: c.cardBaseUrl.trim() };
          c.secret && (A.secret = c.secret), await ee("wecom.save", A), R.value && (c.secret = "", r.value = !1), o.success(R.value ? t.t("已断开企微") : t.t("企微配置已保存")), d("saved"), await _e().catch(() => null);
        } catch (A) {
          f.value = ne.errorMessage(A);
        } finally {
          i.value = !1, g.value = "";
        }
      }
    }
    async function C(A, j) {
      i.value = !0, g.value = A, f.value = "", w.value = null;
      try {
        await j();
      } catch (x) {
        w.value = { ok: !1, error: ne.errorMessage(x) };
      } finally {
        i.value = !1, g.value = "";
      }
    }
    function J() {
      return C("hook", async () => {
        await ee("wecom.webhook.save", { url: p.value.trim() }), p.value = "", o.success(t.t("群机器人已保存")), d("saved"), await _e().catch(() => null);
      });
    }
    function S() {
      return C("hookTest", async () => {
        const A = await ee("wecom.webhook.test");
        w.value = { ok: !!A?.ok, error: A?.error };
      });
    }
    async function L() {
      await a.confirm({ title: t.t("移除群机器人"), message: t.t("移除后通知不再发到企微群（自建应用照常）。确定吗？"), danger: !0 }) && await C("hook", async () => {
        await ee("wecom.webhook.save", { url: "" }), o.success(t.t("已移除群机器人")), d("saved"), await _e().catch(() => null);
      });
    }
    async function h() {
      i.value = !0, g.value = "test", f.value = "", k.value = null;
      try {
        const A = await ee("wecom.test");
        k.value = { ok: !!A?.ok, error: A?.error }, await _e().catch(() => null);
      } catch (A) {
        k.value = { ok: !1, error: ne.errorMessage(A) };
      } finally {
        i.value = !1, g.value = "";
      }
    }
    return (A, j) => (e.openBlock(), e.createElementBlock("div", bE, [
      e.createElementVNode("header", hE, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(A.$t("消息推送")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(A.$t("配置企业微信自建应用后，通讯录真实同步、14 类通知以卡片推到企微；没配置时用演示组织，通知只进系统内消息中心。卡片只放标题、摘要和按钮，长文在系统内看。")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(A.$t("配不了自建应用（要 CorpID、Secret 和企业可信 IP）时，可以只配一个「企微群机器人」：通知发到一个企微群里并点名提醒相关的人，见下方。")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode(
          "span",
          {
            class: e.normalizeClass(["ss-chip", b.value ? "ok" : "warn"]),
            "data-test": "mm-wecom-state"
          },
          e.toDisplayString(b.value === "app" ? A.$t("企微已连接") : b.value === "webhook" ? A.$t("群机器人已连接") : A.$t("未连接企微")),
          3
          /* TEXT, CLASS */
        )
      ]),
      f.value ? (e.openBlock(), e.createElementBlock("p", _E, [
        j[8] || (j[8] = e.createElementVNode(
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
      k.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 1,
          class: e.normalizeClass(["ss-note", k.value.ok ? "ok" : "danger"]),
          "data-test": "mm-wecom-test-result"
        },
        [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(k.value.ok ? "ri-checkbox-circle-line" : "ri-error-warning-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(k.value.ok ? A.$t("连接正常") : k.value.error || A.$t("连接失败")),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", BE, [
        e.createElementVNode("div", SE, [
          e.createElementVNode("label", DE, [
            j[9] || (j[9] = e.createElementVNode(
              "span",
              null,
              "CorpID",
              -1
              /* CACHED */
            )),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": j[0] || (j[0] = (x) => c.corpId = x),
                type: "text",
                autocomplete: "off",
                spellcheck: "false",
                "data-test": "mm-wecom-corp"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, c.corpId]
            ])
          ]),
          e.createElementVNode("label", wE, [
            j[10] || (j[10] = e.createElementVNode(
              "span",
              null,
              "AgentID",
              -1
              /* CACHED */
            )),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": j[1] || (j[1] = (x) => c.agentId = x),
                type: "text",
                autocomplete: "off",
                spellcheck: "false",
                "data-test": "mm-wecom-agent"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, c.agentId]
            ])
          ]),
          e.createElementVNode("label", CE, [
            e.createElementVNode("span", null, [
              j[11] || (j[11] = e.createTextVNode(
                "Secret ",
                -1
                /* CACHED */
              )),
              n.settings.wecom.hasSecret ? (e.openBlock(), e.createElementBlock(
                "em",
                TE,
                e.toDisplayString(A.$t("已配置")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("span", IE, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": j[2] || (j[2] = (x) => c.secret = x),
                type: r.value ? "text" : "password",
                autocomplete: "new-password",
                spellcheck: "false",
                placeholder: n.settings.wecom.hasSecret ? A.$t("已保存，点右边的眼睛查看") : A.$t("应用的 Secret"),
                "data-test": "mm-wecom-secret"
              }, null, 8, ME), [
                [e.vModelDynamic, c.secret]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-sw__eye",
                title: r.value ? A.$t("隐藏") : A.$t("查看"),
                disabled: i.value,
                "data-test": "mm-wecom-secret-eye",
                onClick: V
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
              ], 8, AE)
            ])
          ])
        ]),
        e.createElementVNode("label", jE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(A.$t("卡片跳转地址前缀")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": j[3] || (j[3] = (x) => c.cardBaseUrl = x),
            type: "url",
            placeholder: A.$t("留空 = 用手机页服务的局域网地址，如 http://192.168.1.10:8260"),
            spellcheck: "false",
            "data-test": "mm-wecom-base"
          }, null, 8, zE), [
            [e.vModelText, c.cardBaseUrl]
          ])
        ]),
        e.createElementVNode(
          "p",
          LE,
          e.toDisplayString(A.$t("Secret 只保存在本机（系统加密存储），不会显示出来。卡片按钮会跳到「前缀 + 每人专属链接」，员工手机要能访问这个地址（同一局域网或可信域名）。CorpID 和 AgentID 都清空后保存 = 断开企微。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("div", FE, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: i.value || !D.value,
            "data-test": "mm-wecom-save",
            onClick: z
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(i.value && g.value === "save" ? "ri-loader-4-line spin" : "ri-save-line")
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
          ], 8, PE),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: i.value || !n.settings.wecom.hasSecret && !E.value,
            "data-test": "mm-wecom-test",
            onClick: h
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(i.value && g.value === "test" ? "ri-loader-4-line spin" : "ri-plug-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(A.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, UE),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-profile",
            onClick: j[4] || (j[4] = (x) => e.unref(De)(e.unref(ze).profile))
          }, [
            e.createTextVNode(
              e.toDisplayString(A.$t("打开企微·我的企业")) + " ",
              1
              /* TEXT */
            ),
            j[12] || (j[12] = e.createElementVNode(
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
            onClick: j[5] || (j[5] = (x) => e.unref(De)(e.unref(ze).apps))
          }, [
            e.createTextVNode(
              e.toDisplayString(A.$t("打开企微·应用管理")) + " ",
              1
              /* TEXT */
            ),
            j[13] || (j[13] = e.createElementVNode(
              "i",
              { class: "ri-external-link-line" },
              null,
              -1
              /* CACHED */
            ))
          ])
        ])
      ]),
      e.createElementVNode("section", OE, [
        e.createElementVNode("h4", RE, [
          e.createTextVNode(
            e.toDisplayString(A.$t("企微群机器人")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(A.$t("没有自建应用时用：通知发到一个企微群里，并点名提醒要处理的人")),
            1
            /* TEXT */
          ),
          j[15] || (j[15] = e.createTextVNode()),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-webhook-doc",
            onClick: j[6] || (j[6] = (x) => e.unref(De)(e.unref(ze).webhookDoc))
          }, [
            e.createTextVNode(
              e.toDisplayString(A.$t("查看企微官方说明")) + " ",
              1
              /* TEXT */
            ),
            j[14] || (j[14] = e.createElementVNode(
              "i",
              { class: "ri-external-link-line" },
              null,
              -1
              /* CACHED */
            ))
          ])
        ]),
        e.createElementVNode("ol", qE, [
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(A.$t("在企业微信里打开要接收通知的内部群，点右上角「…」")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(A.$t("选「消息推送」（旧版叫「群机器人」）→「添加」→ 新建一个，名字可以叫「会议助手」")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(A.$t("复制生成的 Webhook 地址，粘贴到下面保存，再点「测试发送」看群里有没有收到")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", KE, [
          e.createElementVNode("span", null, [
            e.createTextVNode(
              e.toDisplayString(A.$t("Webhook 地址")) + " ",
              1
              /* TEXT */
            ),
            n.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock(
              "em",
              HE,
              e.toDisplayString(A.$t("已配置")) + " " + e.toDisplayString(n.settings.wecom.webhookMasked),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": j[7] || (j[7] = (x) => p.value = x),
            type: "password",
            autocomplete: "off",
            spellcheck: "false",
            placeholder: n.settings.wecom.hasWebhook ? A.$t("已配置，要换地址再粘贴") : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
            "data-test": "mm-webhook-url"
          }, null, 8, WE), [
            [e.vModelText, p.value]
          ])
        ]),
        e.createElementVNode(
          "p",
          GE,
          e.toDisplayString(A.$t("地址里的 key 等于发消息的凭据，只保存在本机（系统加密存储），不会显示出来。配了自建应用时通知发给个人，群机器人不再发。群消息里的按钮不带个人令牌：手机上打开过自己专属链接的人点了能直接进入。每个机器人每分钟最多发 20 条，同一事件的几个人合成一条。")),
          1
          /* TEXT */
        ),
        w.value ? (e.openBlock(), e.createElementBlock(
          "p",
          {
            key: 0,
            class: e.normalizeClass(["ss-note", w.value.ok ? "ok" : "danger"]),
            "data-test": "mm-webhook-result"
          },
          [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(w.value.ok ? "ri-checkbox-circle-line" : "ri-error-warning-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(w.value.ok ? A.$t("已发到群里，请到企微群里看一眼") : w.value.error || A.$t("发送失败")),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", YE, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: i.value || !p.value.trim(),
            "data-test": "mm-webhook-save",
            onClick: J
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(i.value && g.value === "hook" ? "ri-loader-4-line spin" : "ri-save-line")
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
          ], 8, JE),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: i.value || !n.settings.wecom.hasWebhook,
            "data-test": "mm-webhook-test",
            onClick: S
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(i.value && g.value === "hookTest" ? "ri-loader-4-line spin" : "ri-send-plane-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(A.$t("测试发送")),
              1
              /* TEXT */
            )
          ], 8, QE),
          n.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-btn",
            disabled: i.value,
            "data-test": "mm-webhook-remove",
            onClick: L
          }, [
            j[16] || (j[16] = e.createElementVNode(
              "i",
              { class: "ri-delete-bin-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(A.$t("移除")),
              1
              /* TEXT */
            )
          ], 8, ZE)) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      e.createVNode($E),
      e.createElementVNode("section", XE, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(A.$t("14 类通知")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(A.$t("只发提醒，不改任何状态")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", xE, [
          e.createElementVNode("table", eV, [
            e.createElementVNode("thead", null, [
              e.createElementVNode("tr", null, [
                j[17] || (j[17] = e.createElementVNode(
                  "th",
                  null,
                  "#",
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(A.$t("事件")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(A.$t("接收人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(A.$t("卡片内容")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode("tbody", null, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(s, (x, H) => e.createElementVNode("tr", { key: H }, [
                  e.createElementVNode(
                    "td",
                    tV,
                    e.toDisplayString(H + 1),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(x.event),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    lV,
                    e.toDisplayString(x.to),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    nV,
                    e.toDisplayString(x.card),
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
          aV,
          e.toDisplayString(A.$t("提醒周期（发言确认超时、到期提前、进度跟踪、周报）在「参数设置」里改。")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), sV = /* @__PURE__ */ ue(oV, [["__scopeId", "data-v-c940056b"]]), rV = {
  adminIds: [],
  projectCreatorIds: [],
  confirmTimeoutHours: 24,
  dueRemindDays: 1,
  trackCycleDays: 7,
  reportCycleDays: 7,
  wecom: { corpId: "", agentId: "", hasSecret: !1 },
  // 声纹认人门槛：2026-11-16 用真实 67 分钟会议录音实测，同一会议室不同人之间余弦最高 0.53、本人 0.67~0.77，取 0.55
  ai: { asr: "local", voiceprintThreshold: 0.55 }
}, iV = {
  class: "mm-spa",
  "data-test": "mm-params"
}, cV = { class: "mm-sp__head" }, dV = {
  key: 0,
  class: "ss-note danger"
}, mV = { class: "mm-spa__list" }, uV = { class: "mm-spa__num" }, pV = ["onUpdate:modelValue", "min", "max", "aria-label", "data-test"], vV = {
  key: 1,
  class: "ss-note warn"
}, kV = { class: "ss-actions" }, yV = ["disabled"], gV = /* @__PURE__ */ e.defineComponent({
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
    ], d = n, N = u, s = Ee.useNotificationStore(), a = e.ref(!1), o = e.ref(""), i = e.reactive({ confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7 }), g = e.computed(() => l.some((b) => Number(i[b.key]) !== d.settings[b.key])), f = e.computed(() => {
      for (const b of l) {
        const p = Number(i[b.key]);
        if (!Number.isInteger(p) || p < b.min || p > b.max) return t.t("「{t}」要填 {a}～{b} 之间的整数", { t: b.title, a: b.min, b: b.max });
      }
      return "";
    });
    function k() {
      for (const b of l) i[b.key] = d.settings[b.key];
    }
    function c() {
      for (const b of l) i[b.key] = rV[b.key];
    }
    e.watch(() => d.settings, k, { immediate: !0 });
    async function E() {
      a.value = !0, o.value = "";
      try {
        const b = Object.fromEntries(l.map((r) => [r.key, Number(i[r.key])])), p = await ee("settings.save", { patch: b });
        s.success(t.t("参数已保存")), N("saved", p);
      } catch (b) {
        o.value = ne.errorMessage(b);
      } finally {
        a.value = !1;
      }
    }
    return (b, p) => (e.openBlock(), e.createElementBlock("div", iV, [
      e.createElementVNode("header", cV, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(b.$t("参数设置")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(b.$t("催办与提醒周期。提醒只推消息，不改任何状态；逾期是任务上的标记，不是状态。")),
            1
            /* TEXT */
          )
        ])
      ]),
      o.value ? (e.openBlock(), e.createElementBlock("p", dV, [
        p[0] || (p[0] = e.createElementVNode(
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
      e.createElementVNode("ul", mV, [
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
            e.createElementVNode("label", uV, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": (V) => i[r.key] = V,
                type: "number",
                min: r.min,
                max: r.max,
                step: "1",
                "aria-label": r.title,
                "data-test": `mm-param-${r.key}`
              }, null, 8, pV), [
                [
                  e.vModelText,
                  i[r.key],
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
      f.value ? (e.openBlock(), e.createElementBlock("p", vV, [
        p[1] || (p[1] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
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
      e.createElementVNode("div", kV, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: a.value || !g.value || !!f.value,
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
            e.toDisplayString(b.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, yV),
        g.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: k
          },
          e.toDisplayString(b.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-link",
            onClick: c
          },
          e.toDisplayString(b.$t("恢复默认")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), fV = /* @__PURE__ */ ue(gV, [["__scopeId", "data-v-ae3507ae"]]), NV = {
  class: "mm-sm",
  "data-test": "mm-mobile-settings"
}, EV = { class: "mm-sp__head" }, VV = {
  key: 0,
  class: "ss-note danger"
}, $V = { class: "mm-sm__svc" }, bV = { class: "mm-sm__addr" }, hV = {
  key: 0,
  class: "mono"
}, _V = {
  key: 1,
  class: "muted"
}, BV = { class: "ss-muted" }, SV = { class: "mm-sm__tools" }, DV = { class: "mm-sm__qr" }, wV = { class: "mm-search" }, CV = ["placeholder", "aria-label"], TV = { class: "ss-table-wrap" }, IV = { class: "ss-table" }, MV = { class: "num" }, AV = { key: 0 }, jV = {
  colspan: "4",
  class: "mm-sm__empty"
}, zV = { class: "mm-sm__link" }, LV = { class: "mono" }, FV = ["src", "alt"], PV = {
  key: 1,
  class: "ss-muted"
}, UV = { class: "num" }, OV = ["disabled", "title", "data-test", "onClick"], RV = ["disabled", "data-test", "onClick"], qV = { class: "mm-sm__foot" }, KV = ["aria-label"], HV = ["disabled", "aria-label"], WV = ["onClick"], GV = ["disabled", "aria-label"], YV = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsMobile",
  props: {
    people: {},
    depts: {}
  },
  setup(n) {
    const u = n, l = Ae.useDialog(), d = Ee.useNotificationStore(), N = e.ref({ running: !!me.value?.mobile.running, url: me.value?.mobile.url }), s = e.ref(""), a = e.ref(""), o = e.ref(""), i = e.ref(1), g = e.ref(!1), f = e.reactive({}), k = e.reactive({}), c = (D) => u.depts.find((z) => z.id === D)?.name || "", E = e.computed(() => u.people.filter((D) => !D.left && wt(D, c(D.deptId), o.value))), b = e.computed(() => Xt(E.value, i.value, 10));
    e.watch(o, () => {
      i.value = 1;
    });
    async function p() {
      try {
        const D = await ee("mobile.status");
        D && (N.value = { running: !!D.running, url: D.url });
      } catch (D) {
        a.value = ne.errorMessage(D);
      }
    }
    async function r(D) {
      !f[D] || k[D] || (k[D] = await Jt.toDataURL(f[D], { margin: 1, width: 240 }).catch(() => ""));
    }
    async function V(D) {
      s.value = D.id, a.value = "";
      try {
        if (!f[D.id]) {
          const z = ct(await ee("mobile.link", { personId: D.id }));
          if (!z) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          f[D.id] = z;
        }
        g.value && await r(D.id), await dt(f[D.id]) && d.success(t.t("已复制 {name} 的专属链接", { name: D.name }));
      } catch (z) {
        a.value = ne.errorMessage(z);
      } finally {
        s.value = "";
      }
    }
    async function w(D) {
      if (await l.confirm({
        title: t.t("重置专属链接"),
        message: t.t("重置后 {name} 的旧链接立即失效（包括已发出的企微卡片按钮），需要把新链接重新发给本人。确定吗？", { name: D.name }),
        danger: !0,
        confirmLabel: t.t("重置")
      })) {
        s.value = D.id, a.value = "";
        try {
          const C = ct(await ee("mobile.link", { personId: D.id, reset: !0 }));
          if (!C) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          f[D.id] = C, delete k[D.id], g.value && await r(D.id), d.success(t.t("已重置 {name} 的专属链接", { name: D.name }));
        } catch (C) {
          a.value = ne.errorMessage(C);
        } finally {
          s.value = "";
        }
      }
    }
    e.watch(g, (D) => {
      D && Object.keys(f).forEach((z) => {
        r(z);
      });
    });
    let R = null;
    return e.onMounted(() => {
      p(), R = Ue((D) => {
        D.type === "mobile" && (N.value = { running: D.running, url: D.url }, D.running || (Object.keys(f).forEach((z) => delete f[z]), Object.keys(k).forEach((z) => delete k[z])));
      });
    }), e.onBeforeUnmount(() => R?.()), (D, z) => (e.openBlock(), e.createElementBlock("div", NV, [
      e.createElementVNode("header", EV, [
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
            class: e.normalizeClass(["ss-chip", N.value.running ? "ok" : ""]),
            "data-test": "mm-mobile-settings-state"
          },
          e.toDisplayString(N.value.running ? D.$t("运行中") : D.$t("未开启")),
          3
          /* TEXT, CLASS */
        )
      ]),
      a.value ? (e.openBlock(), e.createElementBlock("p", VV, [
        z[5] || (z[5] = e.createElementVNode(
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
      e.createElementVNode("section", $V, [
        e.createElementVNode("div", bV, [
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(D.$t("局域网地址")),
            1
            /* TEXT */
          ),
          N.value.running && N.value.url ? (e.openBlock(), e.createElementBlock(
            "b",
            hV,
            e.toDisplayString(N.value.url),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock(
            "b",
            _V,
            e.toDisplayString(D.$t("服务未开启")),
            1
            /* TEXT */
          ))
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn",
          "data-test": "mm-mobile-goto-home",
          onClick: z[0] || (z[0] = (C) => e.unref(Ce)("home"))
        }, [
          z[6] || (z[6] = e.createElementVNode(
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
        BV,
        e.toDisplayString(D.$t("专属链接只发给本人，泄露了可以让管理员重置。")),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", SV, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(D.$t("每人专属链接")),
          1
          /* TEXT */
        ),
        z[8] || (z[8] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", DV, [
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": z[1] || (z[1] = (C) => g.value = C),
              type: "checkbox",
              "data-test": "mm-mobile-qr"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelCheckbox, g.value]
          ]),
          e.createTextVNode(
            e.toDisplayString(D.$t("同时显示二维码")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", wV, [
          z[7] || (z[7] = e.createElementVNode(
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
            "onUpdate:modelValue": z[2] || (z[2] = (C) => o.value = C),
            type: "search",
            placeholder: D.$t("搜索员工"),
            "aria-label": D.$t("搜索员工")
          }, null, 8, CV), [
            [e.vModelText, o.value]
          ])
        ])
      ]),
      e.createElementVNode("div", TV, [
        e.createElementVNode("table", IV, [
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
                MV,
                e.toDisplayString(D.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            b.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", AV, [
              e.createElementVNode(
                "td",
                jV,
                e.toDisplayString(D.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(b.value.rows, (C) => (e.openBlock(), e.createElementBlock("tr", {
                key: C.id
              }, [
                e.createElementVNode("td", null, [
                  e.createVNode(Ze, {
                    name: C.name
                  }, null, 8, ["name"])
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(c(C.deptId) || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", zV, [
                  f[C.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode(
                        "span",
                        LV,
                        e.toDisplayString(f[C.id]),
                        1
                        /* TEXT */
                      ),
                      g.value && k[C.id] ? (e.openBlock(), e.createElementBlock("img", {
                        key: 0,
                        src: k[C.id],
                        alt: D.$t("{name} 的专属链接二维码", { name: C.name }),
                        width: "120",
                        height: "120"
                      }, null, 8, FV)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock("span", PV, "—"))
                ]),
                e.createElementVNode("td", UV, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !N.value.running || s.value === C.id,
                    title: N.value.running ? "" : D.$t("先开启手机页服务"),
                    "data-test": `mm-mobile-link-${C.id}`,
                    onClick: (J) => V(C)
                  }, e.toDisplayString(f[C.id] ? D.$t("复制链接") : D.$t("生成并复制")), 9, OV),
                  f[C.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      z[9] || (z[9] = e.createElementVNode(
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
                        disabled: s.value === C.id,
                        "data-test": `mm-mobile-reset-${C.id}`,
                        onClick: (J) => w(C)
                      }, e.toDisplayString(D.$t("重置")), 9, RV)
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
      e.createElementVNode("footer", qV, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(D.$t("共 {n} 人", { n: E.value.length })),
          1
          /* TEXT */
        ),
        z[12] || (z[12] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        b.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": D.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: b.value.page <= 1,
            "aria-label": D.$t("上一页"),
            onClick: z[3] || (z[3] = (C) => i.value = b.value.page - 1)
          }, [...z[10] || (z[10] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, HV),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(b.value.pages, (C) => (e.openBlock(), e.createElementBlock("button", {
              key: C,
              type: "button",
              class: e.normalizeClass({ on: C === b.value.page }),
              onClick: (J) => i.value = C
            }, e.toDisplayString(C), 11, WV))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: b.value.page >= b.value.pages,
            "aria-label": D.$t("下一页"),
            onClick: z[4] || (z[4] = (C) => i.value = b.value.page + 1)
          }, [...z[11] || (z[11] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, GV)
        ], 8, KV)) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), JV = /* @__PURE__ */ ue(YV, [["__scopeId", "data-v-d5d7ac31"]]), QV = {
  class: "mm-sd",
  "data-test": "mm-demo"
}, ZV = { class: "mm-sp__head" }, XV = {
  key: 0,
  class: "ss-note danger"
}, xV = { class: "ss-note warn" }, e$ = { class: "mm-sd__cards" }, t$ = { class: "mm-sd__card" }, l$ = ["disabled"], n$ = { class: "mm-sd__card" }, a$ = ["disabled"], o$ = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsDemo",
  emits: ["changed"],
  setup(n, { emit: u }) {
    const l = u, d = Ae.useDialog(), N = Ee.useNotificationStore(), s = e.ref(!1), a = e.ref(""), o = e.ref("");
    async function i(k, c) {
      s.value = !0, a.value = k, o.value = "";
      try {
        await ee(k === "load" ? "demo.load" : "demo.clear"), await _e().catch(() => null), N.success(c), l("changed");
      } catch (E) {
        o.value = ne.errorMessage(E);
      } finally {
        s.value = !1, a.value = "";
      }
    }
    async function g() {
      await d.confirm({
        title: t.t("载入演示数据"),
        message: t.t("载入演示组织和示例项目？工作台里已有正式数据时，请先确认不会和演示数据混在一起。"),
        confirmLabel: t.t("载入")
      }) && await i("load", t.t("演示数据已载入"));
    }
    async function f() {
      await d.confirm({
        title: t.t("清空数据"),
        message: t.t("删除全部项目、会议（含上传的文件）、任务和通知，不能撤销；组织、声纹与系统设置保留。确定清空吗？"),
        confirmLabel: t.t("清空"),
        danger: !0
      }) && await i("clear", t.t("数据已清空"));
    }
    return (k, c) => (e.openBlock(), e.createElementBlock("div", QV, [
      e.createElementVNode("header", ZV, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(k.$t("演示数据")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(k.$t("一键载入演示组织（20 人、6 个部门）和 3 个项目，以及若干会议、任务、异议，与原型同名，用来演示完整闭环或培训；也可以一键清空。")),
            1
            /* TEXT */
          )
        ])
      ]),
      o.value ? (e.openBlock(), e.createElementBlock("p", XV, [
        c[0] || (c[0] = e.createElementVNode(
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
      e.createElementVNode("p", xV, [
        c[1] || (c[1] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(k.$t("演示数据和正式数据在同一个工作台里。正式使用前请先清空演示数据；清空不能撤销。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("div", e$, [
        e.createElementVNode("section", t$, [
          c[2] || (c[2] = e.createElementVNode(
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
              e.toDisplayString(k.$t("载入演示数据")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(k.$t("载入后右上角「当前身份」可以切到任意演示人员，看每个角色的按钮")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: s.value,
            "data-test": "mm-demo-load",
            onClick: g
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
              e.toDisplayString(k.$t("载入")),
              1
              /* TEXT */
            )
          ], 8, l$)
        ]),
        e.createElementVNode("section", n$, [
          c[3] || (c[3] = e.createElementVNode(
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
              e.toDisplayString(k.$t("清空数据")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(k.$t("删除全部项目、会议（含上传的文件）、任务和通知；组织、声纹与系统设置保留")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn danger",
            disabled: s.value,
            "data-test": "mm-demo-clear",
            onClick: f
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
              e.toDisplayString(k.$t("清空")),
              1
              /* TEXT */
            )
          ], 8, a$)
        ])
      ])
    ]));
  }
}), s$ = /* @__PURE__ */ ue(o$, [["__scopeId", "data-v-2c906f2d"]]), r$ = {
  class: "mm-settings",
  "data-test": "mm-settings-tab"
}, i$ = { class: "mm-pagehead" }, c$ = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-settings-denied"
}, d$ = {
  key: 1,
  class: "mm-settings__grid"
}, m$ = ["aria-label"], u$ = ["aria-current", "data-test", "onClick"], p$ = { class: "mm-settings__panel" }, v$ = {
  key: 0,
  class: "ss-note danger"
}, k$ = {
  key: 1,
  class: "ss-muted"
}, y$ = /* @__PURE__ */ e.defineComponent({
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
    ], d = e.ref("voiceprint");
    e.watch(gt, (w) => {
      w && l.some((R) => R.key === w) && (d.value = w), w && (gt.value = "");
    }, { immediate: !0 });
    const N = e.ref(null), s = e.ref([]), a = e.ref([]), o = e.ref(0), i = e.ref(""), g = e.computed(() => !!me.value?.me.isAdmin);
    async function f() {
      try {
        N.value = await ee("settings.get"), i.value = "";
      } catch (w) {
        i.value = ne.errorMessage(w);
      }
    }
    async function k() {
      try {
        const w = await ee("people.list");
        s.value = w?.people ?? [], a.value = w?.depts ?? [];
      } catch (w) {
        i.value = ne.errorMessage(w);
      }
    }
    let c = 0;
    async function E() {
      c = Date.now(), o.value += 1, await Promise.all([f(), k(), _e().catch(() => null)]);
    }
    async function b(w) {
      w && typeof w == "object" && "adminIds" in w ? N.value = w : await f(), await _e().catch(() => null);
    }
    let p = null, r = null;
    e.onMounted(() => {
      g.value && E(), r = Ue((w) => {
        w.type !== "changed" || !["all", "org", "settings"].includes(w.scope) || (p && clearTimeout(p), p = setTimeout(() => {
          p = null, g.value && E();
        }, 300));
      });
    }), e.watch(g, (w) => {
      w && !N.value && E();
    });
    function V() {
      p || !g.value || Date.now() - c < 800 || (p = setTimeout(() => {
        p = null, E();
      }, 300));
    }
    return u({ refresh: V }), e.onBeforeUnmount(() => {
      r?.(), p && clearTimeout(p);
    }), (w, R) => (e.openBlock(), e.createElementBlock("div", r$, [
      e.createElementVNode("header", i$, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(w.$t("系统设置")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(w.$t("仅管理员可见")),
          1
          /* TEXT */
        )
      ]),
      g.value ? (e.openBlock(), e.createElementBlock("div", d$, [
        e.createElementVNode("nav", {
          class: "mm-smenu",
          "aria-label": w.$t("设置项")
        }, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(l, (D) => e.createElementVNode("button", {
              key: D.key,
              type: "button",
              class: e.normalizeClass({ on: d.value === D.key }),
              "aria-current": d.value === D.key ? "page" : void 0,
              "data-test": `mm-settings-menu-${D.key}`,
              onClick: (z) => d.value = D.key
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
            ], 10, u$)),
            64
            /* STABLE_FRAGMENT */
          ))
        ], 8, m$),
        e.createElementVNode("section", p$, [
          i.value ? (e.openBlock(), e.createElementBlock("p", v$, [
            R[0] || (R[0] = e.createElementVNode(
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
          !N.value && !i.value ? (e.openBlock(), e.createElementBlock(
            "p",
            k$,
            e.toDisplayString(w.$t("加载中…")),
            1
            /* TEXT */
          )) : N.value ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 2 },
            [
              d.value === "voiceprint" ? (e.openBlock(), e.createBlock(Uf, {
                key: 0,
                people: s.value,
                depts: a.value,
                "refresh-seq": o.value
              }, null, 8, ["people", "depts", "refresh-seq"])) : d.value === "org" ? (e.openBlock(), e.createBlock($1, {
                key: 1,
                people: s.value,
                depts: a.value,
                onChanged: E
              }, null, 8, ["people", "depts"])) : d.value === "roles" ? (e.openBlock(), e.createBlock(j1, {
                key: 2,
                settings: N.value,
                people: s.value,
                depts: a.value,
                onSaved: b
              }, null, 8, ["settings", "people", "depts"])) : d.value === "ai" ? (e.openBlock(), e.createBlock(aE, {
                key: 3,
                settings: N.value,
                onSaved: b
              }, null, 8, ["settings"])) : d.value === "wecom" ? (e.openBlock(), e.createBlock(sV, {
                key: 4,
                settings: N.value,
                onSaved: b
              }, null, 8, ["settings"])) : d.value === "params" ? (e.openBlock(), e.createBlock(fV, {
                key: 5,
                settings: N.value,
                onSaved: b
              }, null, 8, ["settings"])) : d.value === "mobile" ? (e.openBlock(), e.createBlock(JV, {
                key: 6,
                people: s.value,
                depts: a.value
              }, null, 8, ["people", "depts"])) : (e.openBlock(), e.createBlock(s$, {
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
        c$,
        e.toDisplayString(w.$t("只有管理员可以查看和修改系统设置。如需调整，请联系管理员。")),
        1
        /* TEXT */
      ))
    ]));
  }
}), g$ = /* @__PURE__ */ ue(y$, [["__scopeId", "data-v-0fcda9a3"]]), f$ = ["aria-label"], N$ = { class: "mm-sw2" }, E$ = { class: "mm-sw2__head" }, V$ = { class: "mm-sw2__title" }, $$ = {
  class: "mm-sw2__progress",
  "data-test": "mm-setup-progress"
}, b$ = { class: "mm-bar" }, h$ = { class: "mm-sw2__body" }, _$ = ["aria-label"], B$ = ["data-test", "onClick"], S$ = { class: "mm-sw2__num" }, D$ = {
  key: 0,
  class: "ri-check-line"
}, w$ = { class: "mm-sw2__stxt" }, C$ = { class: "mm-sw2__panel" }, T$ = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-identity"
}, I$ = { class: "ss-muted" }, M$ = ["placeholder"], A$ = { class: "mm-sw2__people" }, j$ = ["disabled", "data-test", "onClick"], z$ = {
  key: 0,
  class: "ss-muted"
}, L$ = {
  key: 0,
  class: "ss-note danger"
}, F$ = {
  key: 0,
  class: "ss-note danger"
}, P$ = {
  key: 1,
  class: "ss-note"
}, U$ = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-models"
}, O$ = { class: "ss-muted" }, R$ = {
  class: "mm-sw2__hw",
  "data-test": "mm-setup-hw"
}, q$ = { class: "mm-sw2__items" }, K$ = {
  class: "ss-chip ok",
  "data-test": "mm-setup-spk-ok"
}, H$ = ["disabled"], W$ = ["disabled"], G$ = {
  class: "ss-chip ok",
  "data-test": "mm-setup-ovl-ok"
}, Y$ = ["disabled"], J$ = ["disabled"], Q$ = {
  key: 0,
  class: "ss-muted mono mm-sw2__log",
  "data-test": "mm-setup-install-log"
}, Z$ = {
  key: 1,
  class: "ss-note danger"
}, X$ = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-org"
}, x$ = { class: "ss-muted" }, eb = {
  class: "ss-note info",
  "data-test": "mm-setup-org-now"
}, tb = { class: "mm-sw2__opts" }, lb = ["disabled"], nb = { class: "mm-sw2__row" }, ab = ["disabled"], ob = { class: "mm-sw2__links" }, sb = { class: "mm-sw2__form" }, rb = { class: "mm-sw2__secret" }, ib = ["type", "placeholder"], cb = ["title", "disabled"], db = ["disabled"], mb = {
  class: "mm-sw2__guide",
  "data-test": "mm-setup-app-guide"
}, ub = { class: "mm-sw2__ol" }, pb = {
  key: 0,
  class: "ss-note warn mm-sw2__ip",
  "data-test": "mm-setup-egress-ip"
}, vb = { class: "mono" }, kb = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-push"
}, yb = { class: "ss-muted" }, gb = { class: "mm-sw2__box" }, fb = { class: "mm-sw2__boxhead" }, Nb = { class: "mm-sw2__ol" }, Eb = { class: "mm-sw2__row" }, Vb = ["placeholder"], $b = ["disabled"], bb = ["disabled"], hb = { class: "mm-sw2__box" }, _b = {
  class: "ss-muted",
  "data-test": "mm-setup-mentionable"
}, Bb = { class: "mm-sw2__row" }, Sb = { class: "mm-sw2__who" }, Db = ["placeholder"], wb = ["disabled"], Cb = { class: "ss-muted" }, Tb = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-mobile-step"
}, Ib = { class: "ss-muted" }, Mb = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-voice"
}, Ab = { class: "ss-muted" }, jb = {
  key: 0,
  class: "ss-note warn"
}, zb = { class: "mm-sw2__consent" }, Lb = { class: "mm-sw2__row" }, Fb = ["disabled"], Pb = ["disabled"], Ub = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-ai"
}, Ob = { class: "ss-muted" }, Rb = ["disabled"], qb = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-finish"
}, Kb = { class: "mm-sw2__sum" }, Hb = ["onClick"], Wb = { class: "ss-muted" }, Gb = {
  key: 7,
  class: "ss-note danger",
  "data-test": "mm-setup-error"
}, Yb = { class: "mm-sw2__foot" }, Jb = ["disabled"], Qb = ["disabled"], Zb = /* @__PURE__ */ e.defineComponent({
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
    ], d = [...l.map((I) => I.key), "finish"], N = u, s = e.ref(null), a = e.ref("models"), o = e.computed(() => d.indexOf(a.value)), i = e.reactive(/* @__PURE__ */ new Set()), g = e.ref(""), f = e.ref(""), k = e.ref(!1), c = e.ref(""), E = e.ref(""), b = e.ref(""), p = e.ref(null), r = e.reactive({ corpId: "", agentId: "", secret: "" }), V = e.ref(""), w = e.ref(null), R = e.ref(""), D = e.ref(!1), z = e.ref(null), C = e.ref(null), J = e.ref(null), S = e.ref(!1), L = e.ref(!1), h = e.ref(!1), A = e.ref([]), j = e.ref([]), x = e.ref(""), H = e.computed(() => {
      const I = x.value.trim(), G = I ? A.value.filter((M) => M.name.includes(I)) : A.value, se = [];
      for (const M of j.value) {
        const te = G.filter((Z) => Z.deptId === M.id);
        te.length && se.push({ id: M.id, name: M.name, people: te });
      }
      const fe = G.filter((M) => !j.value.some((te) => te.id === M.deptId));
      return fe.length && se.push({ id: "_", name: t.t("其他"), people: fe }), se;
    }), _ = e.computed(() => /60020|可信 IP|trusted IP/i.test(f.value) ? /(\d{1,3}(?:\.\d{1,3}){3})/.exec(f.value)?.[1] ?? "" : "");
    async function v() {
      try {
        await navigator.clipboard.writeText(_.value);
      } catch {
      }
    }
    const m = /当前身份无效|请先选择身份|identity is invalid|select an identity/i;
    async function $() {
      try {
        s.value = await ee("setup.status"), g.value = "", h.value = !1, R.value = s.value.me.mobile || "", !r.corpId && s.value.wecom?.corpId && (r.corpId = s.value.wecom.corpId), !r.agentId && s.value.wecom?.agentId && (r.agentId = s.value.wecom.agentId), Ve(s.value.modelDownload);
      } catch (I) {
        const G = ne.errorMessage(I);
        m.test(G) ? await W() : g.value = G;
      }
    }
    async function W() {
      try {
        const I = await ee("people.list");
        j.value = I?.depts ?? [], A.value = I?.people ?? [];
      } catch {
      }
      x.value = "", h.value = !0;
    }
    function B(I) {
      return U("identity", async () => {
        await ee("identity.set", { personId: I }), at(), await _e().catch(() => null), h.value = !1, await $();
      });
    }
    async function K() {
      if (!L.value && !r.secret && s.value?.wecom?.hasSecret)
        try {
          const I = await ee("wecom.secret.reveal");
          r.secret = I?.secret || "";
        } catch (I) {
          f.value = ne.errorMessage(I);
          return;
        }
      L.value = !L.value;
    }
    function ae(I) {
      const G = s.value;
      if (!G) return !1;
      switch (I) {
        case "models":
          return (G.models.asrReady || G.asr?.mode === "cloud" && !!G.asr.cloud?.hasKey) && G.models.speaker && G.models.python && G.models.ffmpeg;
        case "org":
          return G.org.people > 0 && (G.org.source !== "demo" || S.value);
        case "push":
          return !!G.push.channel;
        case "mobile":
          return G.mobile.running;
        case "voice":
          return G.me.voiceprint;
        case "ai":
          return !!J.value?.ok;
      }
    }
    function re(I) {
      return I === "finish" ? "todo" : ae(I) ? "done" : i.has(I) ? "skipped" : "todo";
    }
    const de = e.computed(() => l.filter((I) => ae(I.key)).length);
    function be(I) {
      const G = s.value;
      if (!G) return "";
      switch (I) {
        case "models": {
          const se = G.asr?.mode === "cloud" ? t.t("在线接口") : G.recommend.engine === "firered" ? "FireRedASR2" : "SenseVoice";
          return ae(I) ? t.t("{m} 和声纹模型已就绪", { m: se }) : t.t("推荐 {m}", { m: se });
        }
        case "org":
          return t.t("{src} · {n} 人", { src: he.value, n: G.org.people });
        case "push":
          return G.push.channel === "app" ? t.t("企微自建应用") : G.push.channel === "webhook" ? t.t("企微群机器人") : t.t("只进消息中心");
        case "mobile":
          return G.mobile.running ? t.t("运行中") : t.t("未开启");
        case "voice":
          return G.me.voiceprint ? t.t("已采集") : t.t("未采集");
        case "ai":
          return J.value ? J.value.ok ? t.t("可用") : t.t("没连上") : t.t("未测试");
      }
    }
    const he = e.computed(() => {
      const I = s.value?.org.source;
      return I === "wecom" ? t.t("企微通讯录") : I === "import" ? t.t("导入的通讯录") : I === "demo" ? t.t("演示组织") : t.t("还没有组织");
    }), le = e.computed(() => ({ good: t.t("配置很好"), ok: t.t("够用"), weak: t.t("偏弱") })[s.value?.recommend.tier || "ok"]), oe = e.computed(() => ({ good: "ok", ok: "brand", weak: "warn" })[s.value?.recommend.tier || "ok"]), O = e.computed(() => t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
      dept: s.value?.me.deptName || "",
      name: s.value?.me.name || ""
    }));
    let X = 0;
    async function U(I, G) {
      X++, k.value = !0, c.value = I, f.value = "";
      try {
        await G();
      } catch (se) {
        f.value = ne.errorMessage(se);
      } finally {
        X = Math.max(0, X - 1), k.value = X > 0, X || (c.value = "");
      }
    }
    function y(I) {
      I && (a.value = I, f.value = "");
    }
    function T() {
      a.value !== "finish" && i.add(a.value), y(d[o.value + 1]);
    }
    e.watch(a, (I) => {
      I === "mobile" && s.value && !s.value.mobile.running && U("mobile", async () => {
        await ee("mobile.start"), await $(), await _e().catch(() => null);
      });
    });
    const P = () => window.electronAPI?.pyExt;
    let ie = null, ve = null;
    const ye = e.computed(() => s.value?.recommend.overlapInstallId || "speaker-overlap-seg3");
    function Ve(I) {
      if (!I) return;
      const G = [s.value?.recommend.speakerInstallId || "speaker-campplus", ye.value], se = G.find((M) => I.activeId === M) || G.find((M) => (I.queue || []).includes(M)) || "", fe = !!E.value;
      E.value = se, se ? (b.value = I.activeId === se ? I.line || t.t("正在下载…") : t.t("已排队，等待前一个模型完成…"), f.value = "") : fe && (I.error ? (f.value = I.error, b.value = "") : b.value = I.line || t.t("下载完成"));
    }
    async function ce(I, G = !1) {
      E.value = I, b.value = t.t("开始下载…"), f.value = "";
      try {
        const fe = await ee("model.download.start", { ids: [I], ...G ? { force: !0 } : {} });
        Ve(fe);
        return;
      } catch (fe) {
        const M = ne.errorMessage(fe);
        if (!/未知操作|unexpected action/i.test(M)) {
          E.value = "", f.value = M;
          return;
        }
      }
      const se = P();
      if (!se?.install) {
        E.value = "", f.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        G && se.remove && await se.remove(I);
        const fe = await se.install(I);
        fe?.ok ? b.value = t.t("下载完成") : f.value = fe?.error || t.t("下载失败"), await $();
      } catch (fe) {
        f.value = ne.errorMessage(fe);
      } finally {
        E.value = "";
      }
    }
    function Ne() {
      return U("demo", async () => {
        const I = s.value?.org.source !== "demo" ? await ee("org.sync", { source: "demo" }) : null;
        if (I?.error) throw new Error(I.error);
        S.value = !0, await _e().catch(() => null), I?.needIdentity ? await W() : await $();
      });
    }
    function Be() {
      return U("import", async () => {
        const I = await ee("org.importFile");
        I && (p.value = I, await _e().catch(() => null), I.needIdentity ? await W() : await $());
      });
    }
    function we() {
      return U("app", async () => {
        const I = { corpId: r.corpId.trim(), agentId: r.agentId.trim() };
        r.secret && (I.secret = r.secret), await ee("wecom.save", I);
        const G = await ee("org.sync");
        if (G?.error) throw new Error(G.error);
        await _e().catch(() => null), G?.needIdentity ? await W() : await $();
      });
    }
    function Oe() {
      return U("hook", async () => {
        w.value = null, await ee("wecom.webhook.save", { url: V.value.trim() }), V.value = "", await $(), await _e().catch(() => null);
      });
    }
    function F() {
      return U("hookTest", async () => {
        const I = await ee("wecom.webhook.test");
        w.value = { ok: !!I?.ok, error: I?.error };
      });
    }
    function q() {
      return U("mobileNo", async () => {
        s.value && (await ee("org.person.contact", { personId: s.value.me.id, mobile: R.value.trim() }), await $());
      });
    }
    function Y() {
      return U("voice", async () => {
        if (!(!z.value || !s.value)) {
          C.value = null;
          try {
            const I = await ee("voiceprint.enrollData", { personId: s.value.me.id, consent: !0, data: z.value.data, ext: z.value.ext });
            C.value = { ok: !0, seconds: I?.seconds };
          } catch (I) {
            C.value = { ok: !1, error: ne.errorMessage(I) };
          }
          await $();
        }
      });
    }
    function ke() {
      return U("voice", async () => {
        if (s.value) {
          C.value = null;
          try {
            const I = await ee("voiceprint.import", { personId: s.value.me.id, consent: !0 });
            I && (C.value = { ok: !0, seconds: I.seconds });
          } catch (I) {
            C.value = { ok: !1, error: ne.errorMessage(I) };
          }
          await $();
        }
      });
    }
    function $e() {
      return U("llm", async () => {
        J.value = await ee("setup.llmTest");
      });
    }
    function We() {
      return U("finish", async () => {
        await ee("setup.finish"), await _e().catch(() => null), N("done");
      });
    }
    return e.onMounted(() => {
      $(), ve = Ue((G) => {
        if (G.type !== "model_download") return;
        const se = E.value;
        Ve(G.status), se && !E.value && $();
      });
      const I = P();
      I?.onInstallProgress && (ie = I.onInstallProgress((G) => {
        G?.id && G.id === E.value && G.line && (b.value = String(G.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        ie?.();
      } catch {
      }
      try {
        ve?.();
      } catch {
      }
    }), (I, G) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-setup-overlay",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": I.$t("配置引导"),
      "data-test": "mm-setup"
    }, [
      e.createElementVNode("div", N$, [
        e.createElementVNode("header", E$, [
          e.createElementVNode("div", V$, [
            e.createElementVNode(
              "h2",
              null,
              e.toDisplayString(I.$t("配置引导")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(I.$t("把泰途会议智能管理要用到的配置一步步配好。每一步都可以先跳过，之后点右上角「配置引导」继续。")),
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
            e.toDisplayString(I.$t("稍后再说")),
            1
            /* TEXT */
          )
        ]),
        e.createCommentVNode(" 进度条固定在顶部，内容区自己滚 "),
        e.createElementVNode("div", $$, [
          e.createElementVNode("i", b$, [
            e.createElementVNode(
              "b",
              {
                style: e.normalizeStyle({ width: `${Math.round(de.value / l.length * 100)}%` })
              },
              null,
              4
              /* STYLE */
            )
          ]),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(I.$t("已完成 {a} / {b}", { a: de.value, b: l.length })),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", h$, [
          e.createElementVNode("nav", {
            class: "mm-sw2__steps",
            "aria-label": I.$t("步骤")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(l, (se, fe) => e.createElementVNode("button", {
                key: se.key,
                type: "button",
                class: e.normalizeClass({ on: a.value === se.key, ok: re(se.key) === "done", skip: re(se.key) === "skipped" }),
                "data-test": `mm-setup-step-${se.key}`,
                onClick: (M) => y(se.key)
              }, [
                e.createElementVNode("span", S$, [
                  re(se.key) === "done" ? (e.openBlock(), e.createElementBlock("i", D$)) : (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(fe + 1),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ]),
                e.createElementVNode("span", w$, [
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
                    e.toDisplayString(be(se.key)),
                    1
                    /* TEXT */
                  )
                ])
              ], 10, B$)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, _$),
          e.createElementVNode("section", C$, [
            e.createCommentVNode(" 通讯录换成新的（企微同步 / 导入）后，原来的身份不在里面了：直接在这里选「你是谁」，选中的人成为管理员 "),
            h.value ? (e.openBlock(), e.createElementBlock("div", T$, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(I.$t("通讯录已更新，你是哪一位？")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                I$,
                e.toDisplayString(I.$t("组织已经换成新的通讯录（{n} 人），原来的演示身份不在里面了。选你自己，之后按你的身份继续配置；你会成为泰途会议智能管理的管理员。", { n: A.value.length })),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": G[1] || (G[1] = (se) => x.value = se),
                class: "mm-sw2__search",
                type: "search",
                placeholder: I.$t("搜索姓名"),
                "data-test": "mm-setup-identity-search"
              }, null, 8, M$), [
                [e.vModelText, x.value]
              ]),
              e.createElementVNode("div", A$, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(H.value, (se) => (e.openBlock(), e.createElementBlock(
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
                        e.renderList(se.people, (fe) => (e.openBlock(), e.createElementBlock("button", {
                          key: fe.id,
                          type: "button",
                          class: "mm-sw2__person",
                          disabled: k.value,
                          "data-test": `mm-setup-me-${fe.id}`,
                          onClick: (M) => B(fe.id)
                        }, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(fe.name),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(fe.title || ""),
                            1
                            /* TEXT */
                          )
                        ], 8, j$))),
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
                  "p",
                  z$,
                  e.toDisplayString(I.$t("没有找到这个人")),
                  1
                  /* TEXT */
                ))
              ]),
              f.value ? (e.openBlock(), e.createElementBlock("p", L$, [
                G[23] || (G[23] = e.createElementVNode(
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
            ])) : (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                g.value ? (e.openBlock(), e.createElementBlock("p", F$, [
                  G[24] || (G[24] = e.createElementVNode(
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
                !s.value && !g.value ? (e.openBlock(), e.createElementBlock("p", P$, [
                  G[25] || (G[25] = e.createElementVNode(
                    "i",
                    { class: "ri-loader-4-line spin" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(I.$t("正在检测…")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                s.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 2 },
                  [
                    e.createCommentVNode(" 1 电脑配置与语音模型 "),
                    a.value === "models" ? (e.openBlock(), e.createElementBlock("div", U$, [
                      e.createElementVNode(
                        "h3",
                        null,
                        e.toDisplayString(I.$t("电脑配置与语音模型")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "p",
                        O$,
                        e.toDisplayString(I.$t("按这台电脑的配置推荐跑得动的最准的转写模型（录音不出电脑）；也可以改填自己的在线语音识别接口。认人（声纹）始终在本机。")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("div", R$, [
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(I.$t("处理器")),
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
                            e.toDisplayString(I.$t("{n} 核", { n: s.value.hardware.cores })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(I.$t("内存")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "b",
                            null,
                            e.toDisplayString(I.$t("{n} GB", { n: s.value.hardware.memGb })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(I.$t("模型所在磁盘剩余")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "b",
                            null,
                            e.toDisplayString(s.value.hardware.freeDiskGb === null ? "—" : I.$t("{n} GB", { n: s.value.hardware.freeDiskGb })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(I.$t("评级")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("b", null, [
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["ss-chip", oe.value])
                              },
                              e.toDisplayString(le.value),
                              3
                              /* TEXT, CLASS */
                            )
                          ])
                        ])
                      ]),
                      e.createVNode(sl, {
                        "data-test": "mm-setup-asr",
                        onChanged: $
                      }),
                      e.createElementVNode("ul", q$, [
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(I.$t("声纹模型 CAM++")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(I.$t("用来按声音认出是谁在发言")),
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
                                K$,
                                e.toDisplayString(I.$t("已下载")),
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
                                  e.toDisplayString(I.$t("重新下载")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, H$)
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
                              e.toDisplayString(I.$t("下载")),
                              1
                              /* TEXT */
                            )
                          ], 8, W$))
                        ]),
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(I.$t("重叠说话检测模型")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(I.$t("可选，1.5 MB：两人同时说话时分开认人；不装也能正常处理")),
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
                                G$,
                                e.toDisplayString(I.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!E.value,
                                "data-test": "mm-setup-ovl-reinstall",
                                onClick: G[4] || (G[4] = (se) => ce(ye.value, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(E.value === ye.value ? "ri-loader-4-line spin" : "ri-refresh-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(I.$t("重新下载")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, Y$)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn sm",
                            disabled: !!E.value,
                            "data-test": "mm-setup-ovl-install",
                            onClick: G[5] || (G[5] = (se) => ce(ye.value))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(E.value === ye.value ? "ri-loader-4-line spin" : "ri-download-2-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(I.$t("下载")),
                              1
                              /* TEXT */
                            )
                          ], 8, J$))
                        ]),
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(I.$t("本机语音运行组件")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(I.$t("随应用自带的 Python 和 ffmpeg")),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode(
                            "span",
                            {
                              class: e.normalizeClass(["ss-chip", s.value.models.python && s.value.models.ffmpeg ? "ok" : "bad"])
                            },
                            e.toDisplayString(s.value.models.python && s.value.models.ffmpeg ? I.$t("正常") : I.$t("缺失")),
                            3
                            /* TEXT, CLASS */
                          )
                        ])
                      ]),
                      b.value ? (e.openBlock(), e.createElementBlock(
                        "p",
                        Q$,
                        e.toDisplayString(b.value),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      s.value.models.python && s.value.models.ffmpeg ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Z$, [
                        G[26] || (G[26] = e.createElementVNode(
                          "i",
                          { class: "ri-error-warning-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(I.$t("本机语音运行组件不完整，录音没法处理。请重新安装应用，或到应用的 设置 → 语音 里修复。")),
                          1
                          /* TEXT */
                        )
                      ]))
                    ])) : a.value === "org" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.createCommentVNode(" 2 组织架构 "),
                        e.createElementVNode("div", X$, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(I.$t("组织架构")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            x$,
                            e.toDisplayString(I.$t("任务按部门派给部门负责人，发言人只在本场参会人里认，都要先有组织架构。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("p", eb, [
                            G[27] || (G[27] = e.createElementVNode(
                              "i",
                              { class: "ri-team-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(I.$t("现在：{src} · {n} 人 · {d} 个部门", { src: he.value, n: s.value.org.people, d: s.value.org.depts })),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode("div", tb, [
                            e.createElementVNode("article", null, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(I.$t("先用演示组织")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(I.$t("20 人、6 个部门，和原型同名，适合演示和培训。右上角「当前身份」能切到任意人推进流程。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: k.value,
                                "data-test": "mm-setup-org-demo",
                                onClick: Ne
                              }, e.toDisplayString(s.value.org.source === "demo" ? I.$t("就用演示组织") : I.$t("换回演示组织")), 9, lb)
                            ]),
                            e.createElementVNode("article", null, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(I.$t("导入通讯录表格（推荐）")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(I.$t("企业微信管理后台 → 通讯录 → 批量导入/导出 → 导出成员，把导出的表格直接导进来。自己整理的表格也行：至少要有「姓名」「部门」，「手机」「账号」「是否部门负责人」「直属上级」有就更好。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("div", nb, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-btn primary sm",
                                  disabled: k.value,
                                  "data-test": "mm-setup-org-import",
                                  onClick: Be
                                }, [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(c.value === "import" ? "ri-loader-4-line spin" : "ri-file-excel-2-line")
                                    },
                                    null,
                                    2
                                    /* CLASS */
                                  ),
                                  e.createTextVNode(
                                    e.toDisplayString(I.$t("选择表格导入")),
                                    1
                                    /* TEXT */
                                  )
                                ], 8, ab),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-contacts",
                                  onClick: G[6] || (G[6] = (se) => e.unref(De)(e.unref(ze).contacts))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(I.$t("去企微后台导出")) + " ",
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
                                e.toDisplayString(I.$t("企业微信自建应用")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(I.$t("有自建应用（CorpID、AgentID、Secret，且本机出口 IP 在企业可信 IP 里）时，直接从企微同步通讯录，通知按人发卡片。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("div", ob, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-profile",
                                  onClick: G[7] || (G[7] = (se) => e.unref(De)(e.unref(ze).profile))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(I.$t("打开企微·我的企业（查 CorpID）")) + " ",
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
                                  onClick: G[8] || (G[8] = (se) => e.unref(De)(e.unref(ze).apps))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(I.$t("打开企微·应用管理")) + " ",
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
                              e.createElementVNode("div", sb, [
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
                                e.createElementVNode("span", rb, [
                                  e.withDirectives(e.createElementVNode("input", {
                                    "onUpdate:modelValue": G[11] || (G[11] = (se) => r.secret = se),
                                    type: L.value ? "text" : "password",
                                    placeholder: s.value.wecom?.hasSecret ? I.$t("已保存，点右边的眼睛查看") : "Secret",
                                    autocomplete: "new-password",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-secret"
                                  }, null, 8, ib), [
                                    [e.vModelDynamic, r.secret]
                                  ]),
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "mm-sw2__eye",
                                    title: L.value ? I.$t("隐藏") : I.$t("查看"),
                                    disabled: k.value,
                                    "data-test": "mm-setup-secret-eye",
                                    onClick: K
                                  }, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass(L.value ? "ri-eye-off-line" : "ri-eye-line")
                                      },
                                      null,
                                      2
                                      /* CLASS */
                                    )
                                  ], 8, cb)
                                ])
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: k.value || !r.corpId.trim() || !r.agentId.trim() || !r.secret && !s.value.push.appConfigured,
                                "data-test": "mm-setup-app-sync",
                                onClick: we
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(c.value === "app" ? "ri-loader-4-line spin" : "ri-refresh-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(I.$t("保存并同步通讯录")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, db),
                              e.createElementVNode("details", mb, [
                                e.createElementVNode(
                                  "summary",
                                  null,
                                  e.toDisplayString(I.$t("第一次接入：在企业微信管理后台做这几步")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode("ol", ub, [
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(I.$t("应用管理 → 自建 → 创建应用；可见范围选全公司（应用只能读到可见范围里的部门和成员）")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: G[12] || (G[12] = (se) => e.unref(De)(e.unref(ze).apps))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(I.$t("去打开")) + " ",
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
                                    e.toDisplayString(I.$t("应用详情 → 开发者接口 → 网页授权及 JS-SDK → 设置可信域名：填公司备案的域名，下载 WW_verify 开头的验证文件，放到网站根目录后点验证")),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "li",
                                    null,
                                    e.toDisplayString(I.$t("同一页「企业可信 IP」：填这台电脑所在网络的公网出口 IP。不知道就先点上面的「保存并同步通讯录」，失败时这里会显示要填的 IP")),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(I.$t("「我的企业」页面底部复制企业 ID（CorpID），应用详情里复制 AgentId 和 Secret，填到上面，再点「保存并同步通讯录」")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: G[13] || (G[13] = (se) => e.unref(De)(e.unref(ze).profile))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(I.$t("去打开")) + " ",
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
                          _.value ? (e.openBlock(), e.createElementBlock("p", pb, [
                            G[34] || (G[34] = e.createElementVNode(
                              "i",
                              { class: "ri-global-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createElementVNode("span", null, [
                              e.createTextVNode(
                                e.toDisplayString(I.$t("企业微信要求把这个 IP 加进应用的「企业可信 IP」：")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "b",
                                vb,
                                e.toDisplayString(_.value),
                                1
                                /* TEXT */
                              )
                            ]),
                            e.createElementVNode(
                              "button",
                              {
                                type: "button",
                                class: "ss-btn sm",
                                onClick: v
                              },
                              e.toDisplayString(I.$t("复制")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              "data-test": "mm-setup-ip-open",
                              onClick: G[14] || (G[14] = (se) => e.unref(De)(e.unref(ze).apps))
                            }, [
                              e.createTextVNode(
                                e.toDisplayString(I.$t("去应用管理填写")) + " ",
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
                          p.value ? (e.openBlock(), e.createElementBlock(
                            "div",
                            {
                              key: 1,
                              class: e.normalizeClass(["ss-note", p.value.warnings?.length ? "warn" : "ok"]),
                              "data-test": "mm-setup-import-result"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(p.value.warnings?.length ? "ri-alert-line" : "ri-checkbox-circle-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createElementVNode("div", null, [
                                e.createElementVNode(
                                  "p",
                                  null,
                                  e.toDisplayString(I.$t("已导入 {n} 人、{d} 个部门（新增 {a}，变更 {c}，不在表里的 {l} 人标为离职）", { n: p.value.people, d: p.value.depts, a: p.value.added.length, c: p.value.changed.length, l: p.value.left.length })),
                                  1
                                  /* TEXT */
                                ),
                                (e.openBlock(!0), e.createElementBlock(
                                  e.Fragment,
                                  null,
                                  e.renderList(p.value.warnings || [], (se, fe) => (e.openBlock(), e.createElementBlock(
                                    "p",
                                    { key: fe },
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
                        e.createElementVNode("div", kb, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(I.$t("通知推送")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            yb,
                            e.toDisplayString(I.$t("发言待确认、新任务、到期提醒这些通知发到哪里。不配也能用，通知只进系统内的消息中心。")),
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
                                " " + e.toDisplayString(s.value.push.channel === "app" ? I.$t("已连接企业微信自建应用：通知按人发卡片") : s.value.push.channel === "webhook" ? I.$t("已连接企微群机器人：通知发到群里") : I.$t("还没配置：通知只进消息中心")),
                                1
                                /* TEXT */
                              )
                            ],
                            2
                            /* CLASS */
                          ),
                          e.createElementVNode("article", gb, [
                            e.createElementVNode("div", fb, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(I.$t("企微群机器人（推荐，最省事）")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-link",
                                "data-test": "mm-setup-link-webhook-doc",
                                onClick: G[15] || (G[15] = (se) => e.unref(De)(e.unref(ze).webhookDoc))
                              }, [
                                e.createTextVNode(
                                  e.toDisplayString(I.$t("查看企微官方说明")) + " ",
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
                            e.createElementVNode("ol", Nb, [
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(I.$t("在企业微信里打开要接收通知的内部群，点右上角「…」")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(I.$t("选「消息推送」（旧版叫「群机器人」）→「添加」→ 新建一个，名字可以叫「会议助手」")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(I.$t("复制生成的 Webhook 地址，粘贴到下面保存，再点「测试发送」看群里有没有收到")),
                                1
                                /* TEXT */
                              )
                            ]),
                            e.createElementVNode("div", Eb, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": G[16] || (G[16] = (se) => V.value = se),
                                type: "password",
                                spellcheck: "false",
                                autocomplete: "off",
                                placeholder: s.value.push.hasWebhook ? I.$t("已配置 {m}，要换地址再粘贴", { m: s.value.push.webhookMasked }) : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
                                "data-test": "mm-setup-hook"
                              }, null, 8, Vb), [
                                [e.vModelText, V.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn primary sm",
                                disabled: k.value || !V.value.trim(),
                                "data-test": "mm-setup-hook-save",
                                onClick: Oe
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(c.value === "hook" ? "ri-loader-4-line spin" : "ri-save-line")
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
                              ], 8, $b),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: k.value || !s.value.push.hasWebhook,
                                "data-test": "mm-setup-hook-test",
                                onClick: F
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(c.value === "hookTest" ? "ri-loader-4-line spin" : "ri-send-plane-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(I.$t("测试发送")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, bb)
                            ]),
                            w.value ? (e.openBlock(), e.createElementBlock(
                              "p",
                              {
                                key: 0,
                                class: e.normalizeClass(["ss-note", w.value.ok ? "ok" : "danger"]),
                                "data-test": "mm-setup-hook-result"
                              },
                              e.toDisplayString(w.value.ok ? I.$t("已发到群里，请到企微群里看一眼") : w.value.error),
                              3
                              /* TEXT, CLASS */
                            )) : e.createCommentVNode("v-if", !0)
                          ]),
                          e.createElementVNode("article", hb, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(I.$t("让群消息真正提醒到人")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(I.$t("群机器人按手机号或企微账号提醒本人（对方企微里会有提醒）。导入的通讯录里带了就不用管；演示时可以把你自己的手机号填上，群里就会提醒到你。")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "p",
                              _b,
                              e.toDisplayString(I.$t("现在能提醒到本人的：{a} / {b} 人", { a: s.value.org.mentionable, b: s.value.org.people })),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("div", Bb, [
                              e.createElementVNode(
                                "span",
                                Sb,
                                e.toDisplayString(s.value.me.name),
                                1
                                /* TEXT */
                              ),
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": G[17] || (G[17] = (se) => R.value = se),
                                type: "tel",
                                placeholder: I.$t("你的手机号"),
                                "data-test": "mm-setup-mobile"
                              }, null, 8, Db), [
                                [e.vModelText, R.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: k.value || R.value.trim() === (s.value.me.mobile || ""),
                                "data-test": "mm-setup-mobile-save",
                                onClick: q
                              }, e.toDisplayString(I.$t("保存")), 9, wb)
                            ]),
                            e.createElementVNode(
                              "p",
                              Cb,
                              e.toDisplayString(I.$t("其他人的手机号、企微账号在「系统设置 → 通讯录」里逐个填。")),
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
                        e.createElementVNode("div", Tb, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(I.$t("手机端")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            Ib,
                            e.toDisplayString(I.$t("同事用手机确认发言、接任务、录声纹，企微消息里的按钮也跳到这里。手机要和这台电脑在同一个网络。")),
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
                        e.createElementVNode("div", Mb, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(I.$t("采集你的声纹")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            Ab,
                            e.toDisplayString(I.$t("采集过声纹的人，上传会议录音后会被自动认出来。先录你自己的；其他同事可以扫码在手机上自己录，或管理员在「系统设置 → 声纹库」代为导入。")),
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
                                " " + e.toDisplayString(s.value.me.voiceprint ? I.$t("{name} 的声纹已采集（重新录会覆盖）", { name: s.value.me.name }) : I.$t("{name} 还没有采集声纹", { name: s.value.me.name })) + " · " + e.toDisplayString(I.$t("全公司已采集 {a} / {b} 人", { a: s.value.voiceprints.collected, b: s.value.voiceprints.total })),
                                1
                                /* TEXT */
                              )
                            ],
                            2
                            /* CLASS */
                          ),
                          s.value.models.speaker ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", jb, [
                            G[36] || (G[36] = e.createElementVNode(
                              "i",
                              { class: "ri-alert-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(I.$t("还没有下载声纹模型：请先在第 1 步下载。")),
                              1
                              /* TEXT */
                            )
                          ])),
                          e.createElementVNode("label", zb, [
                            e.withDirectives(e.createElementVNode(
                              "input",
                              {
                                "onUpdate:modelValue": G[18] || (G[18] = (se) => D.value = se),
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
                              e.toDisplayString(I.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。")),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createVNode(ol, {
                            script: O.value,
                            disabled: k.value || !s.value.models.speaker,
                            onRecorded: G[19] || (G[19] = (se) => z.value = se),
                            onReset: G[20] || (G[20] = (se) => z.value = null)
                          }, null, 8, ["script", "disabled"]),
                          e.createElementVNode("div", Lb, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-btn primary",
                              disabled: k.value || !D.value || !z.value || !s.value.models.speaker,
                              "data-test": "mm-setup-voice-submit",
                              onClick: Y
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(c.value === "voice" ? "ri-loader-4-line spin" : "ri-upload-2-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(I.$t("提交声纹")),
                                1
                                /* TEXT */
                              )
                            ], 8, Fb),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              disabled: k.value || !D.value || !s.value.models.speaker,
                              "data-test": "mm-setup-voice-import",
                              onClick: ke
                            }, e.toDisplayString(I.$t("改用已有的录音文件")), 9, Pb)
                          ]),
                          C.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 1,
                              class: e.normalizeClass(["ss-note", C.value.ok ? "ok" : "danger"]),
                              "data-test": "mm-setup-voice-result"
                            },
                            e.toDisplayString(C.value.ok ? I.$t("声纹已采集（{s} 秒）", { s: C.value.seconds }) : C.value.error),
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
                        e.createElementVNode("div", Ub, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(I.$t("大模型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            Ob,
                            e.toDisplayString(I.$t("整理议题和决议、生成执行方案、写周报和项目总结，用的是应用里当前选的大模型（会议转写和声纹不用它，只在本机）。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn primary",
                            disabled: k.value,
                            "data-test": "mm-setup-llm-test",
                            onClick: $e
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(c.value === "llm" ? "ri-loader-4-line spin" : "ri-flashlight-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(I.$t("测试连接")),
                              1
                              /* TEXT */
                            )
                          ], 8, Rb),
                          J.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 0,
                              class: e.normalizeClass(["ss-note", J.value.ok ? "ok" : "warn"]),
                              "data-test": "mm-setup-llm-result"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(J.value.ok ? "ri-checkbox-circle-line" : "ri-alert-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                " " + e.toDisplayString(J.value.ok ? I.$t("大模型可用：回复「{r}」，用时 {s} 秒", { r: J.value.reply, s: ((J.value.ms || 0) / 1e3).toFixed(1) }) : I.$t("没连上大模型：纪要整理和拆任务会按规则兜底，效果差很多。请到应用的「设置 → 模型」里选一个能用的模型，再回来测试。")),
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
                        e.createElementVNode("div", qb, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(I.$t("配置完成情况")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("ul", Kb, [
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
                                    e.toDisplayString(be(se.key)),
                                    1
                                    /* TEXT */
                                  ),
                                  re(se.key) !== "done" ? (e.openBlock(), e.createElementBlock("button", {
                                    key: 0,
                                    type: "button",
                                    class: "ss-link",
                                    onClick: (fe) => y(se.key)
                                  }, e.toDisplayString(I.$t("去配置")), 9, Hb)) : e.createCommentVNode("v-if", !0)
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
                            Wb,
                            e.toDisplayString(I.$t("没配好的也可以先用，之后点右上角「配置引导」继续。")),
                            1
                            /* TEXT */
                          )
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : e.createCommentVNode("v-if", !0),
                    f.value ? (e.openBlock(), e.createElementBlock("p", Gb, [
                      G[37] || (G[37] = e.createElementVNode(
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
        e.createElementVNode("footer", Yb, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: o.value <= 0,
            "data-test": "mm-setup-prev",
            onClick: G[21] || (G[21] = (se) => y(d[o.value - 1]))
          }, e.toDisplayString(I.$t("上一步")), 9, Jb),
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
              onClick: T
            },
            e.toDisplayString(I.$t("先跳过")),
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
              onClick: G[22] || (G[22] = (se) => y(d[o.value + 1]))
            },
            e.toDisplayString(I.$t("下一步")),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn primary",
            disabled: k.value,
            "data-test": "mm-setup-done",
            onClick: We
          }, e.toDisplayString(I.$t("完成")), 9, Qb))
        ])
      ])
    ], 8, f$));
  }
}), Xb = /* @__PURE__ */ ue(Zb, [["__scopeId", "data-v-e9f14774"]]), xb = {
  class: "mm-wb",
  "data-test": "mm-workbench"
}, eh = { class: "mm-head" }, th = { class: "mm-head__top" }, lh = { class: "mm-head__sub" }, nh = ["title"], ah = ["disabled", "title"], oh = {
  key: 2,
  class: "ri-arrow-down-s-line"
}, sh = {
  key: 0,
  class: "mm-id__panel",
  "data-test": "mm-identity-panel"
}, rh = { class: "mm-id__tip" }, ih = ["placeholder"], ch = {
  key: 1,
  class: "mm-id__state"
}, dh = {
  key: 2,
  class: "mm-id__state danger"
}, mh = {
  key: 3,
  class: "mm-id__list"
}, uh = ["disabled", "data-test", "onClick"], ph = { class: "mm-id__name" }, vh = {
  key: 0,
  class: "mm-id__tag"
}, kh = {
  key: 0,
  class: "mm-id__state"
}, yh = {
  class: "mm-tabs",
  role: "tablist"
}, gh = ["aria-selected", "data-test", "onClick"], fh = {
  key: 0,
  class: "mm-badge"
}, Nh = {
  key: 0,
  class: "ss-note danger"
}, Eh = {
  key: 1,
  class: "ss-note"
}, Vh = {
  key: 0,
  class: "ss-note info mm-setup",
  "data-test": "mm-no-org"
}, $h = ["disabled"], bh = {
  key: 1,
  class: "ss-note warn"
}, Rt = "totalclaw:meeting-mgmt-tab:v1", hh = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingMgmtWorkbenchView",
  setup(n) {
    const u = [
      { key: "home", title: t.t("首页") },
      { key: "meetings", title: t.t("会议") },
      { key: "tasks", title: t.t("任务") },
      { key: "projects", title: t.t("项目") },
      { key: "settings", title: t.t("系统设置") }
    ], l = Ee.useNotificationStore(), d = me, N = e.computed(() => d.value?.me ?? null), s = e.computed(() => Me.value.tab), a = e.ref(""), o = e.ref(!1), i = e.ref(0), g = e.ref(null), f = e.reactive({}), k = e.ref(!1), c = e.computed(() => !!N.value?.isAdmin || (d.value?.settings.adminIds.length ?? 0) === 0), E = e.computed(() => !!d.value && (d.value.canSwitchIdentity ?? (c.value || !!Ge.value))), b = e.computed(() => u.filter((le) => le.key !== "settings" || !!N.value?.isAdmin)), p = e.computed(() => `${N.value?.person?.id || "none"}:${i.value}`);
    function r(le) {
      const oe = d.value?.badges;
      return oe ? le === "home" ? oe.home : le === "meetings" ? oe.meetings : le === "tasks" ? oe.tasks : 0 : 0;
    }
    function V(le, oe) {
      f[le] = typeof oe == "string" ? oe : "";
    }
    const w = e.computed(() => {
      if (s.value === "settings") return t.t("管理员");
      const le = f[s.value];
      return le || (N.value?.isAdmin ? t.t("管理员") : t.t("项目成员"));
    }), R = e.ref(null), D = e.ref(!1), z = e.ref(""), C = e.ref(!1), J = e.ref(""), S = e.ref(!1), L = e.ref({ depts: [], people: [] }), h = e.computed(() => Wt(L.value, z.value)), A = e.computed(() => L.value.people.find((le) => le.id === Ge.value)?.name || ""), j = (le) => (d.value?.settings.adminIds || []).includes(le);
    async function x() {
      if (E.value) {
        D.value = !0, z.value = "", C.value = !0, J.value = "";
        try {
          L.value = await qe();
        } catch (le) {
          J.value = ne.errorMessage(le);
        } finally {
          C.value = !1;
        }
      }
    }
    function H() {
      if (D.value) {
        D.value = !1;
        return;
      }
      x();
    }
    async function _(le) {
      if (!S.value) {
        if (le === N.value?.person?.id) {
          D.value = !1;
          return;
        }
        S.value = !0;
        try {
          await ee("identity.set", { personId: le }), await _e(), D.value = !1;
          const oe = N.value?.person?.name || "";
          l.success(t.t("当前身份已切换为 {name}", { name: oe }));
        } catch (oe) {
          J.value = ne.errorMessage(oe), l.error(ne.errorMessage(oe));
        } finally {
          S.value = !1;
        }
      }
    }
    function v(le) {
      if (!D.value) return;
      const oe = R.value;
      oe && le.target instanceof Node && oe.contains(le.target) || (D.value = !1);
    }
    async function m() {
      a.value = "";
      try {
        await _e();
      } catch (le) {
        a.value = ne.errorMessage(le);
      }
    }
    async function $() {
      if (!o.value) {
        o.value = !0;
        try {
          await ee("demo.load"), at(), await _e(), i.value += 1, l.success(t.t("演示数据已载入"));
        } catch (le) {
          l.error(ne.errorMessage(le));
        } finally {
          o.value = !1;
        }
      }
    }
    let W = null;
    function B() {
      W || (W = setTimeout(() => {
        W = null, _e().catch(() => {
        });
        try {
          g.value?.refresh?.();
        } catch {
        }
      }, 300));
    }
    const K = e.computed(() => !!d.value && !N.value?.person && d.value.org.peopleCount > 0 && !!d.value.canSwitchIdentity);
    e.watch(() => d.value?.setupPending, (le) => {
      le && !It.value && (It.value = !0, k.value = !0);
    }, { immediate: !0 }), e.watch(K, (le) => {
      le && (k.value = !0);
    }, { immediate: !0 });
    function ae() {
      k.value = !1, at(), i.value += 1, l.success(t.t("配置已保存，可以开始使用了"));
    }
    e.watch(() => N.value, (le) => {
      le?.isAdmin && le.person?.id && gl(le.person.id);
    }, { immediate: !0 }), e.watch(() => N.value?.person?.id, () => {
      for (const le of Object.keys(f)) delete f[le];
    }), e.watch([s, () => N.value?.isAdmin, d], () => {
      d.value && s.value === "settings" && !N.value?.isAdmin && Ce("home");
    }), e.watch(s, (le) => {
      try {
        localStorage.setItem(Rt, le);
      } catch {
      }
    });
    const re = ot.useRoute(), de = ot.useRouter();
    function be() {
      const le = re?.query || {}, oe = dl(le.mmOpen);
      if (!oe) return;
      Se(oe);
      const O = {};
      for (const [X, U] of Object.entries(le)) X !== "mmOpen" && X !== "mmN" && (O[X] = U);
      try {
        Promise.resolve(de?.replace?.({ path: re.path, query: O })).catch(() => {
        });
      } catch {
      }
    }
    e.watch(() => [re?.query?.mmOpen, re?.query?.mmN], be, { immediate: !0 });
    let he = null;
    return e.onMounted(() => {
      if (Me.value.seq === 0)
        try {
          const le = localStorage.getItem(Rt);
          le && u.some((oe) => oe.key === le) && le !== "home" && Ce(le);
        } catch {
        }
      m(), he = Ue((le) => {
        le && (le.type === "changed" ? ((le.scope === "org" || le.scope === "all") && at(), B()) : le.type === "mobile" && d.value && (d.value = { ...d.value, mobile: { running: le.running, url: le.url } }));
      }), document.addEventListener("mousedown", v);
    }), e.onBeforeUnmount(() => {
      he?.(), W && clearTimeout(W), document.removeEventListener("mousedown", v);
    }), (le, oe) => (e.openBlock(), e.createElementBlock("div", xb, [
      e.createElementVNode("section", eh, [
        e.createElementVNode("div", th, [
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
            e.toDisplayString(le.$t("泰途会议智能管理")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            lh,
            e.toDisplayString(le.$t("会议 → 纪要 → 任务 → 跟进 → 归档，全流程闭环")),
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
          e.unref(d) ? (e.openBlock(), e.createElementBlock("span", {
            key: 0,
            class: e.normalizeClass(["mm-wecom", { on: e.unref(d).wecomConnected || e.unref(d).pushChannel === "webhook" }]),
            title: e.unref(d).wecomConnected ? le.$t("通讯录与消息卡片走企业微信") : e.unref(d).pushChannel === "webhook" ? le.$t("通知发到企微群（群机器人）") : le.$t("没有配置企业微信：通知只进系统内消息中心"),
            "data-test": "mm-wecom"
          }, e.toDisplayString(e.unref(d).wecomConnected ? le.$t("企微已连接") : e.unref(d).pushChannel === "webhook" ? le.$t("群机器人已连接") : le.$t("未连接企微")), 11, nh)) : e.createCommentVNode("v-if", !0),
          e.unref(d) && (N.value?.isAdmin || K.value) ? (e.openBlock(), e.createElementBlock("button", {
            key: 1,
            type: "button",
            class: "ss-btn sm",
            "data-test": "mm-setup-open",
            onClick: oe[0] || (oe[0] = (O) => k.value = !0)
          }, [
            oe[8] || (oe[8] = e.createElementVNode(
              "i",
              { class: "ri-settings-4-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(le.$t("配置引导")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createElementVNode(
            "div",
            {
              ref_key: "idRoot",
              ref: R,
              class: "mm-id"
            },
            [
              e.createElementVNode("button", {
                type: "button",
                class: e.normalizeClass(["mm-id__pill", { switchable: E.value }]),
                disabled: !e.unref(d),
                title: E.value ? le.$t("切换当前身份") : le.$t("只有管理员可以切换身份"),
                "data-test": "mm-identity",
                onClick: H
              }, [
                N.value?.person ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(w.value) + " · " + e.toDisplayString(N.value.person.name),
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
                      e.toDisplayString(le.$t("选择身份")),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )),
                E.value ? (e.openBlock(), e.createElementBlock("i", oh)) : e.createCommentVNode("v-if", !0)
              ], 10, ah),
              D.value ? (e.openBlock(), e.createElementBlock("div", sh, [
                e.createElementVNode(
                  "p",
                  rh,
                  e.toDisplayString(le.$t("切换后按这个人的角色显示按钮（管理员代办、演示用）")),
                  1
                  /* TEXT */
                ),
                e.unref(Ge) && e.unref(Ge) !== N.value?.person?.id && A.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "mm-id__back",
                  onClick: oe[1] || (oe[1] = (O) => _(e.unref(Ge)))
                }, [
                  oe[9] || (oe[9] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-go-back-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(le.$t("回到 {name}（管理员）", { name: A.value })),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": oe[2] || (oe[2] = (O) => z.value = O),
                  class: "mm-id__search",
                  type: "search",
                  placeholder: le.$t("搜索姓名")
                }, null, 8, ih), [
                  [e.vModelText, z.value]
                ]),
                C.value ? (e.openBlock(), e.createElementBlock("p", ch, [
                  oe[10] || (oe[10] = e.createElementVNode(
                    "i",
                    { class: "ri-loader-4-line spin" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(le.$t("正在加载人员…")),
                    1
                    /* TEXT */
                  )
                ])) : J.value ? (e.openBlock(), e.createElementBlock(
                  "p",
                  dh,
                  e.toDisplayString(J.value),
                  1
                  /* TEXT */
                )) : (e.openBlock(), e.createElementBlock("div", mh, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(h.value, (O) => (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      {
                        key: O.id
                      },
                      [
                        e.createElementVNode(
                          "h5",
                          null,
                          e.toDisplayString(O.name),
                          1
                          /* TEXT */
                        ),
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(O.people, (X) => (e.openBlock(), e.createElementBlock("button", {
                            key: X.id,
                            type: "button",
                            class: e.normalizeClass(["mm-id__row", { on: X.id === N.value?.person?.id }]),
                            disabled: S.value,
                            "data-test": `mm-identity-${X.id}`,
                            onClick: (U) => _(X.id)
                          }, [
                            e.createElementVNode(
                              "span",
                              {
                                class: "mm-av",
                                style: e.normalizeStyle({ background: e.unref(ge)(X.name).color })
                              },
                              e.toDisplayString(e.unref(ge)(X.name).text),
                              5
                              /* TEXT, STYLE */
                            ),
                            e.createElementVNode(
                              "span",
                              ph,
                              e.toDisplayString(X.name),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(X.title || ""),
                              1
                              /* TEXT */
                            ),
                            j(X.id) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              vh,
                              e.toDisplayString(le.$t("管理员")),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0)
                          ], 10, uh))),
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
                  h.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                    "p",
                    kh,
                    e.toDisplayString(le.$t("找不到人员请联系管理员同步通讯录")),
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
        e.createElementVNode("nav", yh, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(b.value, (O) => (e.openBlock(), e.createElementBlock("button", {
              key: O.key,
              type: "button",
              role: "tab",
              class: e.normalizeClass(["mm-tab", { active: s.value === O.key }]),
              "aria-selected": s.value === O.key,
              "data-test": `mm-tab-${O.key}`,
              onClick: (X) => e.unref(Ce)(O.key)
            }, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(O.title),
                1
                /* TEXT */
              ),
              r(O.key) ? (e.openBlock(), e.createElementBlock(
                "em",
                fh,
                e.toDisplayString(r(O.key)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ], 10, gh))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      a.value && !e.unref(d) ? (e.openBlock(), e.createElementBlock("p", Nh, [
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
            onClick: m
          },
          e.toDisplayString(le.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.unref(d) ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.unref(d).org.peopleCount === 0 ? (e.openBlock(), e.createElementBlock("p", Vh, [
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
              e.toDisplayString(c.value ? le.$t("还没有组织人员：可在「系统设置 → 通讯录同步」同步企业微信通讯录，也可以先载入演示数据走一遍全流程。") : le.$t("还没有组织人员，请联系管理员同步通讯录。")),
              1
              /* TEXT */
            ),
            c.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn sm primary",
              disabled: o.value,
              "data-test": "mm-demo-load",
              onClick: $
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
                e.toDisplayString(le.$t("载入演示数据")),
                1
                /* TEXT */
              )
            ], 8, $h)) : e.createCommentVNode("v-if", !0)
          ])) : N.value?.person ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", bh, [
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
              e.toDisplayString(le.$t("还没有选择当前身份：点右上角选择你是谁，按钮按你的角色显示。")),
              1
              /* TEXT */
            ),
            E.value ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                onClick: x
              },
              e.toDisplayString(le.$t("选择身份")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])),
          (e.openBlock(), e.createElementBlock("div", {
            key: p.value,
            class: "mm-body"
          }, [
            N.value?.person ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                s.value === "home" ? (e.openBlock(), e.createBlock(
                  Ga,
                  {
                    key: 0,
                    ref_key: "tabRef",
                    ref: g,
                    onRole: oe[3] || (oe[3] = (O) => V("home", O))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : s.value === "meetings" ? (e.openBlock(), e.createBlock(
                  Wm,
                  {
                    key: 1,
                    ref_key: "tabRef",
                    ref: g,
                    onRole: oe[4] || (oe[4] = (O) => V("meetings", O))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : s.value === "tasks" ? (e.openBlock(), e.createBlock(
                  fv,
                  {
                    key: 2,
                    ref_key: "tabRef",
                    ref: g,
                    onRole: oe[5] || (oe[5] = (O) => V("tasks", O))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : s.value === "projects" ? (e.openBlock(), e.createBlock(
                  dg,
                  {
                    key: 3,
                    ref_key: "tabRef",
                    ref: g,
                    onRole: oe[6] || (oe[6] = (O) => V("projects", O))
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
              g$,
              {
                key: 1,
                ref_key: "tabRef",
                ref: g
              },
              null,
              512
              /* NEED_PATCH */
            )) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock("p", Eh, [
        oe[14] || (oe[14] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(le.$t("正在加载工作台…")),
          1
          /* TEXT */
        )
      ])),
      k.value ? (e.openBlock(), e.createBlock(Xb, {
        key: 3,
        onClose: oe[7] || (oe[7] = (O) => k.value = !1),
        onDone: ae
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Bh = /* @__PURE__ */ ue(hh, [["__scopeId", "data-v-e8a1687f"]]), Ct = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:pinyin-pro"];
if (!Ct) throw new Error("宿主模块未就绪：npm:pinyin-pro");
Ct.default;
const _h = /* @__PURE__ */ rl({
  __proto__: null
}, [Ct]);
export {
  Bh as default
};
