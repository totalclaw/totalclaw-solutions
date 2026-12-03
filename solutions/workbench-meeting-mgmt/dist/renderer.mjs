function rl(n, u) {
  for (var l = 0; l < u.length; l++) {
    const m = u[l];
    if (typeof m != "string" && !Array.isArray(m)) {
      for (const N in m)
        if (N !== "default" && !(N in n)) {
          const r = Object.getOwnPropertyDescriptor(m, N);
          r && Object.defineProperty(n, N, r.get ? r : {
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
const ot = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue-router"];
if (!ot) throw new Error("宿主模块未就绪：npm:vue-router");
ot.default;
const t = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/i18n.ts"];
if (!t) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/i18n.ts");
t.default;
const $e = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/stores/notification.ts"];
if (!$e) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/stores/notification.ts");
$e.default;
const Rt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/PageBackButton.vue"];
if (!Rt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/PageBackButton.vue");
const il = Rt.default, bt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/ipcPlain.ts"];
if (!bt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/ipcPlain.ts");
bt.default;
const le = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts"];
if (!le) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts");
le.default;
async function x(n, u) {
  const l = window.electronAPI?.workbenches?.meetingMgmt;
  if (!l?.invoke) throw new Error(t.t("泰途会议智能管理接口不可用，请重启应用"));
  return l.invoke(n, bt.toPlain(u ?? {}));
}
function Pe(n) {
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
function we(n) {
  if (!n) return;
  const u = window.electronAPI;
  typeof u?.openExternal == "function" ? u.openExternal(n) : typeof u?.shell?.openExternal == "function" ? u.shell.openExternal(n) : window.open(n, "_blank", "noopener");
}
const me = e.ref(null), Ct = e.ref(!1);
async function he() {
  const n = await x("boot");
  return me.value = n, n;
}
const st = e.ref(""), Ie = e.ref({ tab: "home", seq: 0 });
function Ye(n) {
  Ie.value = { tab: n, seq: Ie.value.seq + 1 };
}
const Tt = e.ref("");
function Be(n) {
  const u = n.kind === "task" ? "tasks" : n.kind === "meeting" || n.kind === "meeting_plan" ? "meetings" : "projects";
  Ie.value = { tab: u, link: n, seq: Ie.value.seq + 1 };
}
function cl(n) {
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
}, qt = [
  { key: "upload", label: t.t("上传"), statuses: ["pending_upload"] },
  { key: "process", label: t.t("处理"), statuses: ["processing", "failed", "pending_assign"] },
  { key: "confirm", label: t.t("发言确认"), statuses: ["pending_confirm"] },
  { key: "review", label: t.t("终审"), statuses: ["pending_review"] },
  { key: "final", label: t.t("定稿"), statuses: ["finalized", "ended"] },
  { key: "plan", label: t.t("方案"), statuses: ["pending_owner", "plan_confirm"] },
  { key: "dispatched", label: t.t("已派发"), statuses: ["dispatched"] }
];
function dl(n) {
  const u = qt.findIndex((l) => l.statuses.includes(n));
  return u < 0 ? 0 : u;
}
const yt = {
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
function Kt(n) {
  return n ? n.stage === "review" ? t.t("异议处理中 · 待复核") : n.stage === "dept_reply" ? t.t("异议处理中 · 待部门回应") : n.stage === "arbitration" ? t.t("异议处理中 · 待裁决") : "" : "";
}
const ft = {
  content: t.t("任务内容"),
  time: t.t("时间节点"),
  requirement: t.t("执行要求")
}, rt = {
  active: t.t("进行中"),
  closing: t.t("结项中"),
  archived: t.t("已归档")
}, ml = {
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
}, ul = {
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
}, pl = {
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
}, It = ["#e05a8a", "#3b82f6", "#f59e0b", "#8b5cf6", "#ef4444", "#0ea5a4", "#16a34a", "#6366f1", "#d97706", "#0284c7"];
function fe(n) {
  const u = String(n || "?");
  let l = 0;
  for (const m of u) l = l * 31 + m.charCodeAt(0) >>> 0;
  return { text: u.slice(0, 1), color: It[l % It.length] };
}
const ht = (n) => n && /^\d{4}-\d{2}-\d{2}$/.test(n) ? n.slice(5) : n || "-";
function Nt(n) {
  if (!n) return "-";
  const u = new Date(n), l = (m) => String(m).padStart(2, "0");
  return `${u.getFullYear()}-${l(u.getMonth() + 1)}-${l(u.getDate())}`;
}
function De(n) {
  const u = Math.max(0, Math.floor(n || 0)), l = Math.floor(u / 3600), m = Math.floor(u % 3600 / 60), N = u % 60, r = (i) => String(i).padStart(2, "0");
  return l ? `${l}:${r(m)}:${r(N)}` : `${r(m)}:${r(N)}`;
}
function vl(n, u = Date.now()) {
  if (!n) return "";
  const l = u - n;
  if (l < 6e4) return t.t("刚刚");
  if (l < 36e5) return t.t("{n} 分钟前", { n: Math.floor(l / 6e4) });
  const m = new Date(n), N = (c) => String(c).padStart(2, "0"), r = new Date(u), i = new Date(u - 864e5), a = `${N(m.getHours())}:${N(m.getMinutes())}`;
  return m.toDateString() === r.toDateString() ? t.t("今天 {t}", { t: a }) : m.toDateString() === i.toDateString() ? t.t("昨天 {t}", { t: a }) : `${N(m.getMonth() + 1)}-${N(m.getDate())} ${a}`;
}
const Et = e.ref(!1), kt = e.ref(""), Ht = "totalclaw:meeting-mgmt-operator:v1";
function kl() {
  try {
    return localStorage.getItem(Ht) || "";
  } catch {
    return "";
  }
}
const We = e.ref(kl());
function gl(n) {
  We.value = n;
  try {
    localStorage.setItem(Ht, n);
  } catch {
  }
}
let Ge = null;
function Re(n = !1) {
  if (!n && Ge && Date.now() - Ge.at < 3e4) return Ge.data;
  const u = x("people.list").then((l) => ({ depts: l?.depts ?? [], people: l?.people ?? [] }));
  return Ge = { at: Date.now(), data: u }, u.catch(() => {
    Ge = null;
  }), u;
}
function at() {
  Ge = null;
}
function Wt(n, u = "", l) {
  const m = u.trim().toLowerCase(), N = n.people.filter((c) => !c.left && !0 && (!m || c.name.toLowerCase().includes(m) || (c.title || "").toLowerCase().includes(m))), r = [], i = /* @__PURE__ */ new Set();
  for (const c of n.depts) {
    const g = N.filter((y) => y.deptId === c.id);
    i.add(c.id), g.length && r.push({ id: c.id, name: c.name, people: g });
  }
  const a = N.filter((c) => !i.has(c.deptId));
  return a.length && r.push({ id: "", name: t.t("其他"), people: a }), r;
}
const Te = (n) => String(n).padStart(2, "0");
function Ae(n) {
  if (!n) return "-";
  const u = new Date(n);
  return `${u.getFullYear()}-${Te(u.getMonth() + 1)}-${Te(u.getDate())} ${Te(u.getHours())}:${Te(u.getMinutes())}`;
}
function Gt(n) {
  if (!n) return "-";
  const u = new Date(n);
  return `${Te(u.getMonth() + 1)}-${Te(u.getDate())}`;
}
function it(n) {
  const u = new Date(n);
  return `${u.getFullYear()}-${Te(u.getMonth() + 1)}-${Te(u.getDate())}`;
}
function yl(n) {
  const u = new Date(n);
  return `${it(n)}T${Te(u.getHours())}:${Te(u.getMinutes())}`;
}
function fl(n) {
  const u = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(n || "");
  return u ? new Date(+u[1], +u[2] - 1, +u[3], +u[4], +u[5]).getTime() : NaN;
}
function Nl(n) {
  const u = Number(n) || 0;
  return u >= 1024 ** 3 ? `${(u / 1024 ** 3).toFixed(2)} GB` : u >= 1024 ** 2 ? `${(u / 1024 ** 2).toFixed(1)} MB` : u >= 1024 ? `${Math.round(u / 1024)} KB` : `${u} B`;
}
function El(n) {
  const u = Math.round(Number(n) || 0);
  if (!u) return "";
  const l = Math.max(1, Math.round(u / 60));
  return l < 60 ? t.t("{n} 分钟", { n: l }) : t.t("{h} 小时 {m} 分", { h: Math.floor(l / 60), m: Te(l % 60) });
}
function Vl(n) {
  const u = Math.max(0, Math.floor(n / 1e3));
  if (u < 60) return t.t("{n} 秒", { n: u });
  const l = Math.floor(u / 60);
  return l < 60 ? t.t("{m} 分 {s} 秒", { m: l, s: u % 60 }) : t.t("{h} 小时 {m} 分", { h: Math.floor(l / 60), m: Te(l % 60) });
}
const $l = () => [t.t("周日"), t.t("周一"), t.t("周二"), t.t("周三"), t.t("周四"), t.t("周五"), t.t("周六")];
function bl(n, u = Date.now()) {
  const l = /^(\d{4})-(\d{2})-(\d{2})$/.exec(n || "");
  if (!l) return { day: "", md: n || "-" };
  const m = `${l[2]}-${l[3]}`;
  if (n === it(u)) return { day: t.t("今天"), md: m };
  if (n === it(u + 864e5)) return { day: t.t("明天"), md: m };
  const N = new Date(+l[1], +l[2] - 1, +l[3]).getDay();
  return { day: $l()[N], md: m };
}
const Xe = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
function hl(n) {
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
}, Je = {
  extract: t.t("提取音轨"),
  transcribe: t.t("转写"),
  diarize: t.t("识别发言人"),
  parse: t.t("解析文字记录"),
  organize: t.t("AI 整理纪要"),
  done: t.t("处理完成")
}, Mt = {
  audio: t.t("录音"),
  video: t.t("录屏"),
  transcript: t.t("文字记录")
};
function _l(n, u) {
  const l = Array.isArray(n) ? n : [], m = {
    all: l.length,
    meeting: l.filter((i) => i.group === "meeting").length,
    task: l.filter((i) => i.group === "task").length,
    project: l.filter((i) => i.group === "project").length
  }, N = u === "all" ? l : l.filter((i) => i.group === u), r = (i) => N.filter((a) => a.urgency === i).sort((a, c) => (a.at || 0) - (c.at || 0));
  return { counts: m, urgent: r("urgent"), today: r("today"), week: r("week") };
}
const At = [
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
], zt = { urgent: 0, today: 1, week: 2 };
function Bl(n, u) {
  const { counts: l } = _l(n, u), m = (Array.isArray(n) ? n : []).filter((a) => u === "all" || a.group === u), N = /* @__PURE__ */ new Map();
  for (const a of m) {
    const c = a.type === "update_progress" && a.urgency === "urgent" ? "overdue_task" : a.type;
    N.has(c) || N.set(c, []), N.get(c).push(a);
  }
  const r = (a) => {
    const c = At.indexOf(a);
    return c < 0 ? At.length : c;
  }, i = [...N.entries()].map(([a, c]) => ({
    key: a,
    title: a === "overdue_task" ? t.t("任务逾期") : ml[a] || a,
    urgent: c.some((g) => g.urgency === "urgent"),
    items: [...c].sort((g, y) => zt[g.urgency] - zt[y.urgency] || (g.at || 0) - (y.at || 0))
  }));
  return i.sort((a, c) => Number(c.urgent) - Number(a.urgent) || r(a.key) - r(c.key)), { counts: l, groups: i };
}
function Sl(n) {
  if (!n) return "";
  const u = n.me?.person?.name;
  if (u && (n.projects || []).some((m) => m.ownerName === u)) return t.t("项目负责人");
  const l = new Set((n.todos || []).map((m) => m.type));
  return l.has("arbitrate") || l.has("review_report") ? t.t("项目负责人") : l.has("review_minutes") || l.has("assign_speaker") || l.has("decide_tasks") || l.has("assign_owner") || l.has("retry_process") || l.has("resolve_dispute") || l.has("proxy_confirm") ? t.t("主持人") : l.has("confirm_plan") || l.has("review_objection") ? t.t("任务负责人") : l.has("accept_task") || l.has("update_progress") || l.has("dept_reply") ? t.t("部门负责人") : l.has("confirm_speech") ? t.t("发言人") : n.me?.isAdmin ? t.t("管理员") : t.t("项目成员");
}
function Dl(n, u) {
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
function wl(n, u) {
  return pt(n, u)?.kind === "ignored";
}
function tt(n, u) {
  const l = pt(n.meeting, u);
  if (l?.kind === "external") return l.externalName || u;
  if (l?.kind === "ignored") return t.t("无效 / 杂音");
  const m = l?.personId;
  return m && n.names[m] ? n.names[m].name : t.t("未识别 {label}", { label: u });
}
function Cl(n, u) {
  const l = pt(n.meeting, u);
  return l?.kind === "external" ? t.t("外部") : l?.personId && n.names[l.personId]?.left ? t.t("已离职") : "";
}
function lt(n, u, l) {
  if (pt(n.meeting, u)?.kind) return !1;
  if (n.my.myLabels.includes(u)) return !0;
  const m = Qe(n.meeting, u);
  return !!l && m === l;
}
function Tl(n, u) {
  const l = n.meeting;
  return l.status !== "pending_confirm" || !l.segments.some((N) => lt(n, N.speakerLabel, u)) ? !1 : n.my.isHost ? (u ? l.confirmations.find((N) => N.personId === u) : void 0)?.status === "pending" : !0;
}
function Il(n, u, l = 2) {
  const m = n.meeting.segments.map((r, i) => ({ s: r, idx: i })).sort((r, i) => r.s.start - i.s.start || r.idx - i.idx).map((r) => r.s), N = /* @__PURE__ */ new Map();
  for (let r = 0; r < m.length; r++) {
    const i = m[r];
    if (!lt(n, i.speakerLabel, u)) continue;
    const a = [];
    for (let c = r - 1; c >= 0 && a.length < l; c--) {
      const g = m[c];
      if (lt(n, g.speakerLabel, u)) break;
      a.unshift(g);
    }
    a.length && N.set(i.id, a);
  }
  return N;
}
function Ml(n) {
  const u = n.meeting, l = new Map(u.segments.map((a) => [a.id, a])), m = /* @__PURE__ */ new Set(), N = [], r = (a) => {
    const c = [];
    for (const g of a) {
      const y = l.get(g);
      if (!y) continue;
      const k = tt(n, y.speakerLabel);
      c.includes(k) || c.push(k);
    }
    return c;
  };
  for (const a of u.topics || []) {
    const c = (a.segmentIds || []).filter((g) => l.has(g) && !m.has(g));
    c.forEach((g) => m.add(g)), N.push({ id: a.id, title: a.title, segmentIds: c, speakers: r(c) });
  }
  const i = u.segments.filter((a) => !m.has(a.id)).sort((a, c) => a.start - c.start).map((a) => a.id);
  return i.length && N.push({ id: "__rest", title: N.length ? t.t("其他发言") : t.t("全部发言"), segmentIds: i, speakers: r(i) }), N;
}
function Al(n, u) {
  const l = n?.log?.length ? n.log[n.log.length - 1].at : void 0;
  return Math.max(u || 0, l || 0, n?.startedAt || 0) || void 0;
}
const zl = 10 * 6e4, Ll = {
  class: "mm-home",
  "data-test": "mm-home"
}, jl = {
  key: 0,
  class: "ss-note danger"
}, Fl = {
  key: 1,
  class: "ss-note"
}, Pl = {
  class: "mm-card mm-todos",
  "data-test": "mm-home-todos"
}, Ul = { class: "mm-card__head" }, Ol = { class: "mm-chips" }, Rl = ["data-test", "onClick"], ql = {
  key: 0,
  class: "mm-empty"
}, Kl = {
  key: 1,
  class: "mm-cats"
}, Hl = ["data-test"], Wl = { class: "mm-cat__head" }, Gl = { class: "mm-cat__n" }, Yl = ["data-test", "onClick"], Jl = { class: "mm-todo__main" }, Ql = ["title"], Zl = ["title"], Xl = { class: "mm-todo__side" }, xl = ["onClick"], en = ["data-test", "onClick"], tn = {
  class: "mm-card",
  "data-test": "mm-home-projects"
}, ln = { class: "mm-card__head" }, nn = {
  key: 0,
  class: "mm-empty"
}, an = {
  key: 1,
  class: "mm-boards"
}, on = ["data-test"], sn = ["data-test", "onClick", "onKeydown"], rn = { class: "mm-board__title" }, cn = ["title"], dn = { class: "mm-board__stat" }, mn = { class: "mm-bar" }, un = {
  key: 0,
  class: "bad"
}, pn = { class: "mm-board__sec" }, vn = {
  key: 0,
  class: "mm-board__none"
}, kn = {
  key: 1,
  class: "mm-board__list"
}, gn = ["data-test", "onClick"], yn = { class: "mm-board__main" }, fn = ["title"], Nn = {
  key: 0,
  class: "mm-tag brand"
}, En = {
  key: 1,
  class: "mm-tag bad"
}, Vn = {
  key: 2,
  class: "mm-board__pct"
}, $n = ["data-test", "onClick"], bn = { class: "mm-board__sec" }, hn = {
  key: 0,
  class: "mm-board__none"
}, _n = ["data-test"], Bn = {
  key: 1,
  class: "mm-board__list"
}, Sn = ["data-test", "onClick"], Dn = { class: "mm-board__main" }, wn = ["title"], Cn = ["data-test", "onClick"], gt = 3, Tn = /* @__PURE__ */ e.defineComponent({
  __name: "HomeTab",
  emits: ["role"],
  setup(n, { expose: u, emit: l }) {
    const m = l, N = [
      { key: "all", title: t.t("全部") },
      { key: "meeting", title: t.t("会议") },
      { key: "task", title: t.t("任务") },
      { key: "project", title: t.t("项目") }
    ], r = e.ref(null), i = e.ref(""), a = e.ref("all"), c = e.reactive({}), g = e.computed(() => Bl(r.value?.todos ?? [], a.value)), y = e.computed(() => r.value?.projectBoards ?? []), k = (s) => c[s.key] ? s.items : s.items.slice(0, gt), d = (s) => Math.max(0, Math.min(100, Math.round(Number(s) || 0)));
    async function E() {
      try {
        r.value = await x("home.get"), i.value = "";
      } catch (s) {
        i.value = le.errorMessage(s);
      }
    }
    function b(s) {
      Be({ kind: "project", id: s });
    }
    function p() {
      Et.value = !0, Ye("meetings");
    }
    return e.watch(() => Sl(r.value), (s) => {
      s && m("role", s);
    }, { immediate: !0 }), e.onMounted(() => {
      E();
    }), u({ refresh: E }), (s, f) => (e.openBlock(), e.createElementBlock("div", Ll, [
      i.value ? (e.openBlock(), e.createElementBlock("p", jl, [
        f[1] || (f[1] = e.createElementVNode(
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
            onClick: E
          },
          e.toDisplayString(s.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      !r.value && !i.value ? (e.openBlock(), e.createElementBlock("p", Fl, [
        f[2] || (f[2] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(s.$t("正在加载首页…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      r.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 待我处理：按类型拆开，每种类型一张小卡（2026-12-02）；通知收到右上角「通知」按钮 "),
          e.createElementVNode("section", Pl, [
            e.createElementVNode("header", Ul, [
              f[3] || (f[3] = e.createElementVNode(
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
                e.toDisplayString(s.$t("待我处理")),
                1
                /* TEXT */
              ),
              f[4] || (f[4] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("div", Ol, [
                (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(N, ($) => e.createElementVNode("button", {
                    key: $.key,
                    type: "button",
                    class: e.normalizeClass(["mm-chip", { on: a.value === $.key }]),
                    "data-test": `mm-todo-filter-${$.key}`,
                    onClick: (D) => a.value = $.key
                  }, [
                    e.createTextVNode(
                      e.toDisplayString($.title) + " ",
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(g.value.counts[$.key]),
                      1
                      /* TEXT */
                    )
                  ], 10, Rl)),
                  64
                  /* STABLE_FRAGMENT */
                ))
              ])
            ]),
            g.value.groups.length ? (e.openBlock(), e.createElementBlock("div", Kl, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(g.value.groups, ($) => (e.openBlock(), e.createElementBlock("section", {
                  key: $.key,
                  class: e.normalizeClass(["mm-cat", { urgent: $.urgent }]),
                  "data-test": `mm-todo-cat-${$.key}`
                }, [
                  e.createElementVNode("header", Wl, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString($.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      Gl,
                      e.toDisplayString($.items.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(k($), (D) => (e.openBlock(), e.createElementBlock("article", {
                      key: D.id,
                      class: e.normalizeClass(["mm-todo", { urgent: D.urgency === "urgent" }]),
                      "data-test": `mm-todo-${D.id}`,
                      onClick: (w) => e.unref(Be)(D.link)
                    }, [
                      e.createElementVNode("div", Jl, [
                        e.createElementVNode("strong", {
                          title: D.title
                        }, e.toDisplayString(D.title), 9, Ql),
                        D.subtitle ? (e.openBlock(), e.createElementBlock("small", {
                          key: 0,
                          title: D.subtitle
                        }, e.toDisplayString(D.subtitle), 9, Zl)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", Xl, [
                        D.hint ? (e.openBlock(), e.createElementBlock(
                          "span",
                          {
                            key: 0,
                            class: e.normalizeClass(["mm-todo__hint", D.urgency])
                          },
                          e.toDisplayString(D.hint),
                          3
                          /* TEXT, CLASS */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode("button", {
                          type: "button",
                          class: e.normalizeClass(["mm-btn sm", D.urgency === "urgent" ? "primary" : "soft"]),
                          onClick: e.withModifiers((w) => e.unref(Be)(D.link), ["stop"])
                        }, e.toDisplayString(e.unref(ul)[D.type]), 11, xl)
                      ])
                    ], 10, Yl))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  $.items.length > gt ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link mm-cat__more",
                    "data-test": `mm-todo-cat-more-${$.key}`,
                    onClick: (D) => c[$.key] = !c[$.key]
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(c[$.key] ? s.$t("收起") : s.$t("展开其余 {n} 项", { n: $.items.length - gt })),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(c[$.key] ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
                      },
                      null,
                      2
                      /* CLASS */
                    )
                  ], 8, en)) : e.createCommentVNode("v-if", !0)
                ], 10, Hl))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])) : (e.openBlock(), e.createElementBlock("p", ql, [
              f[5] || (f[5] = e.createElementVNode(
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
                e.toDisplayString(s.$t("暂无待办")),
                1
                /* TEXT */
              )
            ]))
          ]),
          e.createCommentVNode(" 我参与的项目：任务和会议按项目归拢（2026-12-02 取代原来的「我的任务 / 我参与的项目 / 最近会议」三栏） "),
          e.createElementVNode("section", tn, [
            e.createElementVNode("header", ln, [
              f[7] || (f[7] = e.createElementVNode(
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
                e.toDisplayString(s.$t("我参与的项目")),
                1
                /* TEXT */
              ),
              f[8] || (f[8] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-link",
                onClick: f[0] || (f[0] = ($) => e.unref(Ye)("projects"))
              }, [
                e.createTextVNode(
                  e.toDisplayString(s.$t("全部项目")),
                  1
                  /* TEXT */
                ),
                f[6] || (f[6] = e.createElementVNode(
                  "i",
                  { class: "ri-arrow-right-s-line" },
                  null,
                  -1
                  /* CACHED */
                ))
              ])
            ]),
            y.value.length ? (e.openBlock(), e.createElementBlock("div", an, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(y.value, ($) => (e.openBlock(), e.createElementBlock("article", {
                  key: $.id,
                  class: "mm-board",
                  "data-test": `mm-board-${$.id}`
                }, [
                  e.createElementVNode("header", {
                    class: "mm-board__head",
                    role: "button",
                    tabindex: "0",
                    "data-test": `mm-board-open-${$.id}`,
                    onClick: (D) => b($.id),
                    onKeydown: e.withKeys((D) => b($.id), ["enter"])
                  }, [
                    e.createElementVNode("div", rn, [
                      e.createElementVNode("strong", {
                        title: $.name
                      }, e.toDisplayString($.name), 9, cn),
                      e.createElementVNode(
                        "span",
                        {
                          class: e.normalizeClass(["mm-tag", $.status === "active" ? "brand" : $.status === "closing" ? "warn" : ""])
                        },
                        e.toDisplayString(e.unref(rt)[$.status]),
                        3
                        /* TEXT, CLASS */
                      ),
                      f[10] || (f[10] = e.createElementVNode(
                        "i",
                        {
                          class: "ri-arrow-right-s-line mm-board__go",
                          "aria-hidden": "true"
                        },
                        null,
                        -1
                        /* CACHED */
                      ))
                    ]),
                    e.createElementVNode("div", dn, [
                      e.createElementVNode("span", mn, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass({ bad: $.overdue > 0 }),
                            style: e.normalizeStyle({ width: `${$.total ? Math.round($.done / $.total * 100) : 0}%` })
                          },
                          null,
                          6
                          /* CLASS, STYLE */
                        )
                      ]),
                      e.createElementVNode(
                        "small",
                        null,
                        e.toDisplayString(s.$t("任务 {a}/{b}", { a: $.done, b: $.total })),
                        1
                        /* TEXT */
                      ),
                      $.overdue ? (e.openBlock(), e.createElementBlock(
                        "small",
                        un,
                        e.toDisplayString(s.$t("逾期 {n}", { n: $.overdue })),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0)
                    ])
                  ], 40, sn),
                  e.createElementVNode("div", pn, [
                    e.createElementVNode("h4", null, [
                      f[11] || (f[11] = e.createElementVNode(
                        "i",
                        {
                          class: "ri-task-line",
                          "aria-hidden": "true"
                        },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(s.$t("任务")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString($.openTasks),
                        1
                        /* TEXT */
                      )
                    ]),
                    $.tasks.length ? (e.openBlock(), e.createElementBlock("ul", kn, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList($.tasks, (D) => (e.openBlock(), e.createElementBlock("li", {
                          key: D.id,
                          "data-test": `mm-board-task-${D.id}`,
                          onClick: (w) => e.unref(Be)({ kind: "task", id: D.id })
                        }, [
                          e.createElementVNode("div", yn, [
                            e.createElementVNode("strong", {
                              title: D.title
                            }, e.toDisplayString(D.title), 9, fn),
                            e.createElementVNode("small", null, [
                              e.createTextVNode(
                                e.toDisplayString(D.assigneeName),
                                1
                                /* TEXT */
                              ),
                              D.due ? (e.openBlock(), e.createElementBlock(
                                e.Fragment,
                                { key: 0 },
                                [
                                  e.createTextVNode(
                                    " · " + e.toDisplayString(s.$t("截止 {d}", { d: e.unref(bl)(D.due).md })),
                                    1
                                    /* TEXT */
                                  )
                                ],
                                64
                                /* STABLE_FRAGMENT */
                              )) : e.createCommentVNode("v-if", !0)
                            ])
                          ]),
                          D.mine ? (e.openBlock(), e.createElementBlock(
                            "span",
                            Nn,
                            e.toDisplayString(s.$t("我的")),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          D.overdue ? (e.openBlock(), e.createElementBlock(
                            "span",
                            En,
                            e.toDisplayString(s.$t("逾期 {n} 天", { n: D.overdueDays })),
                            1
                            /* TEXT */
                          )) : (e.openBlock(), e.createElementBlock(
                            "small",
                            Vn,
                            e.toDisplayString(d(D.percent)) + "%",
                            1
                            /* TEXT */
                          ))
                        ], 8, gn))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ])) : (e.openBlock(), e.createElementBlock(
                      "p",
                      vn,
                      e.toDisplayString(s.$t("没有进行中的任务")),
                      1
                      /* TEXT */
                    )),
                    $.openTasks > $.tasks.length ? (e.openBlock(), e.createElementBlock("button", {
                      key: 2,
                      type: "button",
                      class: "ss-link mm-board__more",
                      "data-test": `mm-board-more-tasks-${$.id}`,
                      onClick: (D) => b($.id)
                    }, [
                      e.createTextVNode(
                        e.toDisplayString(s.$t("还有 {n} 项", { n: $.openTasks - $.tasks.length })),
                        1
                        /* TEXT */
                      ),
                      f[12] || (f[12] = e.createElementVNode(
                        "i",
                        { class: "ri-arrow-right-s-line" },
                        null,
                        -1
                        /* CACHED */
                      ))
                    ], 8, $n)) : e.createCommentVNode("v-if", !0)
                  ]),
                  e.createElementVNode("div", bn, [
                    e.createElementVNode("h4", null, [
                      f[13] || (f[13] = e.createElementVNode(
                        "i",
                        {
                          class: "ri-vidicon-line",
                          "aria-hidden": "true"
                        },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(s.$t("会议")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString($.meetingTotal),
                        1
                        /* TEXT */
                      )
                    ]),
                    $.meetings.length ? (e.openBlock(), e.createElementBlock("ul", Bn, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList($.meetings, (D) => (e.openBlock(), e.createElementBlock("li", {
                          key: D.id,
                          "data-test": `mm-board-meeting-${D.id}`,
                          onClick: (w) => e.unref(Be)({ kind: "meeting", id: D.id })
                        }, [
                          e.createElementVNode("div", Dn, [
                            e.createElementVNode("strong", {
                              title: D.title
                            }, e.toDisplayString(D.title), 9, wn),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(e.unref(Gt)(D.time)),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode(
                            "span",
                            {
                              class: e.normalizeClass(["mm-tag", e.unref(_t)[D.status]])
                            },
                            e.toDisplayString(e.unref(ut)[D.status]),
                            3
                            /* TEXT, CLASS */
                          )
                        ], 8, Sn))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ])) : (e.openBlock(), e.createElementBlock("p", hn, [
                      e.createTextVNode(
                        e.toDisplayString(s.$t("还没有会议")) + " ",
                        1
                        /* TEXT */
                      ),
                      $.status === "active" ? (e.openBlock(), e.createElementBlock("button", {
                        key: 0,
                        type: "button",
                        class: "ss-link",
                        "data-test": `mm-board-new-meeting-${$.id}`,
                        onClick: p
                      }, e.toDisplayString(s.$t("新建会议")), 9, _n)) : e.createCommentVNode("v-if", !0)
                    ])),
                    $.meetingTotal > $.meetings.length ? (e.openBlock(), e.createElementBlock("button", {
                      key: 2,
                      type: "button",
                      class: "ss-link mm-board__more",
                      "data-test": `mm-board-more-meetings-${$.id}`,
                      onClick: (D) => b($.id)
                    }, [
                      e.createTextVNode(
                        e.toDisplayString(s.$t("还有 {n} 场", { n: $.meetingTotal - $.meetings.length })),
                        1
                        /* TEXT */
                      ),
                      f[14] || (f[14] = e.createElementVNode(
                        "i",
                        { class: "ri-arrow-right-s-line" },
                        null,
                        -1
                        /* CACHED */
                      ))
                    ], 8, Cn)) : e.createCommentVNode("v-if", !0)
                  ])
                ], 8, on))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])) : (e.openBlock(), e.createElementBlock("p", nn, [
              f[9] || (f[9] = e.createElementVNode(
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
                e.toDisplayString(s.$t("还没有参与的项目")),
                1
                /* TEXT */
              )
            ]))
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), de = (n, u) => {
  const l = n.__vccOpts || n;
  for (const [m, N] of u)
    l[m] = N;
  return l;
}, In = /* @__PURE__ */ de(Tn, [["__scopeId", "data-v-9c75f6ce"]]), Me = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/composables/useDialog.ts"];
if (!Me) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/composables/useDialog.ts");
Me.default;
const Mn = {
  class: "mm-up",
  "data-test": "mm-upload-panel"
}, An = {
  key: 0,
  class: "mm-up__zone"
}, zn = ["disabled"], Ln = { class: "mm-up__formats" }, jn = { class: "ss-muted" }, Fn = {
  key: 1,
  class: "ss-note"
}, Pn = {
  key: 0,
  class: "mm-up__proc",
  "data-test": "mm-process-queued"
}, Un = { class: "mm-up__line" }, On = ["disabled"], Rn = { class: "ss-muted" }, qn = {
  key: 1,
  class: "mm-up__proc"
}, Kn = { class: "mm-up__stages" }, Hn = { class: "mm-up__bar" }, Wn = { class: "mm-up__line" }, Gn = {
  key: 0,
  class: "ss-muted"
}, Yn = {
  key: 1,
  class: "ss-muted"
}, Jn = ["disabled"], Qn = {
  key: 0,
  class: "ss-note warn",
  "data-test": "mm-process-stalled"
}, Zn = {
  key: 1,
  class: "ss-muted"
}, Xn = {
  class: "ss-note danger",
  "data-test": "mm-process-failed"
}, xn = { key: 0 }, ea = { key: 1 }, ta = { class: "ss-actions" }, la = ["disabled"], na = ["disabled"], aa = {
  key: 2,
  class: "ss-muted"
}, oa = {
  key: 3,
  class: "ss-note danger"
}, sa = /* @__PURE__ */ e.defineComponent({
  __name: "UploadPanel",
  props: {
    detail: {},
    live: {},
    now: {},
    waitFrom: {}
  },
  emits: ["changed", "log", "wait"],
  setup(n, { emit: u }) {
    const l = n, m = u, N = $e.useNotificationStore(), r = e.ref(!1), i = e.ref(""), a = e.computed(() => l.detail.meeting), c = e.computed(() => l.detail.names[a.value.hostId]?.name || ""), g = e.computed(() => {
      const I = a.value.process;
      return l.live ? { stage: l.live.stage, progress: l.live.progress, text: l.live.text } : { stage: I?.stage || "extract", progress: I?.progress || 0, text: I?.log?.length ? I.log[I.log.length - 1].text : "" };
    }), y = e.computed(() => Math.max(0, Math.min(100, Math.round(g.value.progress || 0)))), k = e.computed(() => {
      const I = a.value.files || [];
      if (I.length && I.every((T) => T.kind === "transcript")) return ["parse", "organize"];
      const J = I.some((T) => T.kind === "video") ? ["extract", "transcribe", "diarize", "organize"] : ["transcribe", "diarize", "organize"];
      return J.includes(g.value.stage) ? J : ["extract", "transcribe", "diarize", "parse", "organize"];
    }), d = e.computed(() => Math.max(0, k.value.indexOf(g.value.stage))), E = e.computed(() => a.value.process?.startedAt || 0), b = e.computed(() => Math.max(Al(a.value.process, l.live?.at) || 0, l.waitFrom || 0)), p = e.computed(() => !!b.value && l.now - b.value > zl), s = e.computed(() => Math.floor((l.now - b.value) / 6e4)), f = e.computed(() => !!a.value.process?.queued), $ = e.computed(() => !!l.detail.my.isHost && !!l.detail.can?.cancel);
    async function D() {
      if (!r.value && window.confirm(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。"))) {
        r.value = !0, i.value = "";
        try {
          await x("meeting.process.cancel", { id: a.value.id }), N.success(t.t("已取消处理")), m("changed");
        } catch (I) {
          i.value = le.errorMessage(I);
        } finally {
          r.value = !1;
        }
      }
    }
    async function w() {
      if (!r.value) {
        r.value = !0, i.value = "";
        try {
          await x("meeting.pickFiles", { id: a.value.id }) && N.success(t.t("文件已上传，开始处理")), m("changed");
        } catch (I) {
          i.value = le.errorMessage(I);
        } finally {
          r.value = !1;
        }
      }
    }
    async function L() {
      if (!r.value) {
        r.value = !0, i.value = "";
        try {
          await x("meeting.retry", { id: a.value.id }), m("changed");
        } catch (I) {
          i.value = le.errorMessage(I);
        } finally {
          r.value = !1;
        }
      }
    }
    return (I, J) => (e.openBlock(), e.createElementBlock("section", Mn, [
      e.createCommentVNode(" 待上传 "),
      a.value.status === "pending_upload" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          n.detail.my.isHost ? (e.openBlock(), e.createElementBlock("div", An, [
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
              onClick: w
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
            ], 8, zn),
            e.createElementVNode("ul", Ln, [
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
              jn,
              e.toDisplayString(I.$t("扩展名不认识的文件会先探测，有音轨就当录音处理；可以一次选多个文件。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("p", Fn, [
            J[4] || (J[4] = e.createElementVNode(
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
      )) : a.value.status === "processing" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createCommentVNode(" 处理中 "),
          f.value ? (e.openBlock(), e.createElementBlock("div", Pn, [
            e.createElementVNode("p", Un, [
              e.createElementVNode("b", null, [
                J[5] || (J[5] = e.createElementVNode(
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
              J[7] || (J[7] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              $.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                disabled: r.value,
                "data-test": "mm-process-cancel",
                onClick: D
              }, [
                J[6] || (J[6] = e.createElementVNode(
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
              ], 8, On)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode(
              "small",
              Rn,
              e.toDisplayString(I.$t("为了不把电脑拖慢，同一时间只处理一场会议；前面的处理完会自动开始这一场，不用守着。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("div", qn, [
            e.createElementVNode("ol", Kn, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(k.value, (T, j) => (e.openBlock(), e.createElementBlock(
                  "li",
                  {
                    key: T,
                    class: e.normalizeClass({ done: j < d.value, cur: j === d.value })
                  },
                  [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(j < d.value ? "ri-checkbox-circle-fill" : j === d.value ? "ri-loader-4-line spin" : "ri-checkbox-blank-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(e.unref(Je)[T]),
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
            e.createElementVNode("div", Hn, [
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
            e.createElementVNode("p", Wn, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(e.unref(Je)[g.value.stage]) + " · " + e.toDisplayString(y.value) + "%",
                1
                /* TEXT */
              ),
              g.value.text ? (e.openBlock(), e.createElementBlock(
                "span",
                Gn,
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
                Yn,
                e.toDisplayString(I.$t("已用时 {t}", { t: e.unref(Vl)(n.now - E.value) })),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0),
              $.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 2,
                type: "button",
                class: "ss-btn sm",
                disabled: r.value,
                "data-test": "mm-process-cancel",
                onClick: D
              }, [
                J[8] || (J[8] = e.createElementVNode(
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
              ], 8, Jn)) : e.createCommentVNode("v-if", !0)
            ]),
            p.value ? (e.openBlock(), e.createElementBlock("p", Qn, [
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
                e.toDisplayString(I.$t("已经 {m} 分钟没有新进度。长录音转写较慢，可以继续等待；也可以看看处理日志。", { m: s.value })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: J[0] || (J[0] = (T) => m("wait"))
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
                  onClick: J[1] || (J[1] = (T) => m("log"))
                },
                e.toDisplayString(I.$t("查看日志")),
                1
                /* TEXT */
              )
            ])) : (e.openBlock(), e.createElementBlock(
              "small",
              Zn,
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
          e.createElementVNode("p", Xn, [
            J[11] || (J[11] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            a.value.process?.cancelled ? (e.openBlock(), e.createElementBlock(
              "span",
              xn,
              e.toDisplayString(I.$t("已取消处理，可以重试或换文件重新上传")),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock(
              "span",
              ea,
              e.toDisplayString(I.$t("处理失败（{stage}）：{error}", { stage: e.unref(Je)[a.value.process?.stage || "extract"], error: a.value.process?.error || I.$t("未知原因") })),
              1
              /* TEXT */
            ))
          ]),
          e.createElementVNode("div", ta, [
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
            ], 8, la)) : e.createCommentVNode("v-if", !0),
            n.detail.my.isHost ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: r.value,
              onClick: w
            }, [
              J[12] || (J[12] = e.createElementVNode(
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
            ], 8, na)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn ghost",
              onClick: J[2] || (J[2] = (T) => m("log"))
            }, [
              J[13] || (J[13] = e.createElementVNode(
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
              aa,
              e.toDisplayString(I.$t("等待主持人 {name} 重试", { name: c.value })),
              1
              /* TEXT */
            ))
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      i.value ? (e.openBlock(), e.createElementBlock("p", oa, [
        J[14] || (J[14] = e.createElementVNode(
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
    ]));
  }
}), ra = /* @__PURE__ */ de(sa, [["__scopeId", "data-v-0f0fa138"]]), ia = ["data-test"], ca = ["aria-label", "data-test", "onClick"], da = ["data-test"], ma = { class: "mm-pss__name" }, ua = { key: 0 }, pa = ["aria-label", "aria-expanded", "aria-activedescendant", "placeholder", "disabled", "data-test"], va = ["aria-label", "data-test"], ka = {
  key: 3,
  class: "ri-arrow-down-s-line mm-pss__caret",
  "aria-hidden": "true"
}, ga = ["aria-multiselectable", "data-test"], ya = { class: "mm-pss-pop__group" }, fa = ["id", "aria-selected", "data-test", "onMouseenter", "onClick"], Na = { class: "mm-pss-pop__name" }, Ea = { key: 0 }, Va = { key: 1 }, $a = {
  key: 2,
  class: "ri-check-line mm-pss-pop__check",
  "aria-hidden": "true"
}, ba = {
  key: 0,
  class: "mm-pss-pop__empty"
}, ha = /* @__PURE__ */ e.defineComponent({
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
    const l = n, m = u, N = e.ref(null), r = e.ref(null), i = e.ref(null), a = e.ref(!1), c = e.ref(""), g = e.ref(0), y = e.ref(null), k = e.ref(!1), d = e.ref({}), E = `mm-pss-${Math.random().toString(36).slice(2, 9)}`, b = `${E}-list`, p = e.computed(() => l.placeholder || t.t("搜索姓名、拼音或部门")), s = e.computed(() => l.people ?? y.value ?? { depts: [], people: [] }), f = (o) => s.value.depts.find((h) => h.id === o)?.name || "";
    let $ = null;
    const D = e.ref(!1);
    function w() {
      $ || D.value || Promise.resolve().then(() => n_).then((o) => {
        $ = o.pinyin, D.value = !0;
      }).catch(() => {
      });
    }
    const L = /* @__PURE__ */ new Map();
    function I(o) {
      if (D.value, !$ || !/[㐀-鿿]/.test(o)) return "";
      const h = L.get(o);
      if (h !== void 0) return h;
      let S = "";
      try {
        const oe = $(o, { toneType: "none", type: "array" }).map((Ne) => String(Ne).toLowerCase());
        S = `${oe.join("")} ${oe.map((Ne) => Ne[0] || "").join("")}`;
      } catch {
        S = "";
      }
      return L.set(o, S), S;
    }
    function J(o, h, S, oe, Ne = "") {
      const ue = f(S) || Ne, Ee = fe(h), ge = l.hint?.(o) || "";
      return D.value, {
        value: o,
        label: h,
        sub: [ue, oe].filter(Boolean).join(" · "),
        hint: ge,
        initial: Ee.text,
        color: Ee.color,
        deptId: S,
        search: `${h} ${ue} ${oe || ""} ${I(h)}`.toLowerCase()
      };
    }
    const T = e.computed(() => {
      const o = l.only ? new Set(l.only) : null, h = new Set(l.exclude ?? []);
      return s.value.people.filter((S) => !S.left && (!o || o.has(S.id)) && !h.has(S.id)).map((S) => J(S.id, S.name, S.deptId, S.title));
    }), j = e.computed(() => (l.extras ?? []).map((o) => {
      const h = fe(o.label);
      return { value: o.value, label: o.label, sub: o.sub || "", hint: "", initial: h.text, color: h.color, deptId: "", search: `${o.label} ${o.sub || ""} ${I(o.label)}`.toLowerCase() };
    })), V = e.computed(() => {
      const o = new Set(l.exclude ?? []);
      return (l.pinned ?? []).filter((h) => !o.has(h)).map((h) => {
        const S = s.value.people.find((Ne) => Ne.id === h);
        if (S) return J(S.id, S.name, S.deptId, S.title);
        const oe = l.names?.[h];
        return J(h, oe?.name || h, "", void 0, oe?.deptName || "");
      });
    });
    function _(o, h) {
      return h ? h.split(/\s+/).filter(Boolean).every((S) => o.search.includes(S)) : !0;
    }
    const O = e.computed(() => {
      const o = c.value.trim().toLowerCase(), h = [], S = j.value.filter((ce) => _(ce, o));
      S.length && h.push({ key: "__extras", label: l.extrasLabel || t.t("本场发言人"), options: S });
      const oe = V.value.filter((ce) => _(ce, o));
      oe.length && h.push({ key: "__pinned", label: l.pinnedLabel || t.t("本场参会人"), options: oe });
      const Ne = new Set(l.pinned ?? []), ue = T.value.filter((ce) => !Ne.has(ce.value) && _(ce, o)), Ee = /* @__PURE__ */ new Set();
      for (const ce of s.value.depts) {
        Ee.add(ce.id);
        const _e = ue.filter((Se) => Se.deptId === ce.id);
        _e.length && h.push({ key: ce.id, label: ce.name, options: _e });
      }
      const ge = ue.filter((ce) => !Ee.has(ce.deptId));
      return ge.length && h.push({ key: "__other", label: t.t("其他"), options: ge }), h;
    }), ae = e.computed(() => O.value.flatMap((o) => o.options)), ie = e.computed(() => l.multiple ? l.values.filter(Boolean) : l.modelValue ? [l.modelValue] : []), W = (o) => ie.value.includes(o), B = e.computed(() => l.multiple ? null : C(l.modelValue)), v = e.computed(() => ie.value.map(C).filter((o) => !!o));
    function C(o) {
      return o ? j.value.find((h) => h.value === o) ?? V.value.find((h) => h.value === o) ?? T.value.find((h) => h.value === o) ?? (() => {
        const h = s.value.people.find((oe) => oe.id === o), S = l.names?.[o];
        return h || S ? J(o, h?.name || S.name, h?.deptId || "", h?.title, S?.deptName || "") : null;
      })() : null;
    }
    const H = (o) => `${E}-${o.value.replace(/[^A-Za-z0-9_-]/g, "_")}`;
    function P() {
      const o = N.value;
      if (!o) return;
      const h = o.getBoundingClientRect(), S = window.innerHeight || 800, oe = S - h.bottom - 12, Ne = h.top - 12, ue = oe < 220 && Ne > oe, Ee = Math.max(160, Math.min(340, ue ? Ne : oe));
      d.value = {
        position: "fixed",
        left: `${Math.round(h.left)}px`,
        width: `${Math.round(Math.max(h.width, 260))}px`,
        maxHeight: `${Math.round(Ee)}px`,
        ...ue ? { bottom: `${Math.round(S - h.top + 4)}px` } : { top: `${Math.round(h.bottom + 4)}px` }
      };
    }
    function q() {
      a.value && P();
    }
    function te() {
      if (l.disabled || a.value) return;
      w(), !l.people && !y.value && !k.value && (k.value = !0, Re().then((h) => {
        y.value = h;
      }).catch(() => {
      }).finally(() => {
        k.value = !1;
      })), c.value = "", a.value = !0;
      const o = ae.value.findIndex((h) => W(h.value));
      g.value = o >= 0 ? o : 0, P(), window.addEventListener("scroll", q, !0), window.addEventListener("resize", q), e.nextTick(R);
    }
    function U() {
      a.value && (a.value = !1, c.value = "", window.removeEventListener("scroll", q, !0), window.removeEventListener("resize", q));
    }
    function ne(o) {
      if (!l.disabled) {
        if (o.target !== r.value && o.preventDefault(), a.value && o.target !== r.value) {
          U();
          return;
        }
        r.value?.focus(), te();
      }
    }
    function X() {
      U();
    }
    function re(o) {
      if (!o) return;
      const h = ie.value;
      h.includes(o) ? m("update:values", h.filter((S) => S !== o)) : (!l.max || h.length < l.max) && m("update:values", [...h, o]), c.value = "";
    }
    function ye() {
      if (l.multiple) {
        m("update:values", []);
        return;
      }
      ve("");
    }
    function ve(o) {
      if (l.multiple) {
        re(o);
        return;
      }
      o !== l.modelValue && (m("update:modelValue", o), m("change", o)), U(), r.value?.blur();
    }
    function R() {
      const o = ae.value[g.value];
      if (!o || !i.value) return;
      i.value.querySelector(`#${CSS.escape(H(o))}`)?.scrollIntoView?.({ block: "nearest" });
    }
    function z(o) {
      if (l.multiple && o.key === "Backspace" && !c.value && ie.value.length) {
        re(ie.value[ie.value.length - 1]);
        return;
      }
      if (!a.value && (o.key === "ArrowDown" || o.key === "Enter")) {
        o.preventDefault(), te();
        return;
      }
      if (!a.value) return;
      const h = ae.value.length;
      if (o.key === "ArrowDown")
        o.preventDefault(), h && (g.value = (g.value + 1) % h), e.nextTick(R);
      else if (o.key === "ArrowUp")
        o.preventDefault(), h && (g.value = (g.value - 1 + h) % h), e.nextTick(R);
      else if (o.key === "Enter") {
        o.preventDefault();
        const S = ae.value[g.value];
        S && ve(S.value);
      } else o.key === "Escape" ? (o.preventDefault(), o.stopPropagation(), U()) : o.key === "Tab" && U();
    }
    return e.watch(() => ae.value.length, (o) => {
      g.value >= o && (g.value = Math.max(0, o - 1));
    }), e.watch(() => l.disabled, (o) => {
      o && U();
    }), e.onMounted(() => {
      !l.people && ie.value.length && (k.value = !0, Re().then((o) => {
        y.value = o;
      }).catch(() => {
      }).finally(() => {
        k.value = !1;
      }));
    }), e.onBeforeUnmount(U), (o, h) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        ref_key: "root",
        ref: N,
        class: e.normalizeClass(["mm-pss", { open: a.value, disabled: n.disabled, multi: n.multiple }]),
        onMousedown: ne
      },
      [
        h[7] || (h[7] = e.createElementVNode(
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
          e.renderList(v.value, (S) => (e.openBlock(), e.createElementBlock("span", {
            key: S.value,
            class: "mm-pss__chip",
            "data-test": n.dataTest ? `${n.dataTest}-chip-${S.value}` : void 0
          }, [
            e.createElementVNode(
              "span",
              {
                class: "mm-pss__av",
                style: e.normalizeStyle({ background: S.color })
              },
              e.toDisplayString(S.initial),
              5
              /* TEXT, STYLE */
            ),
            e.createTextVNode(
              e.toDisplayString(S.label) + " ",
              1
              /* TEXT */
            ),
            n.disabled ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "mm-pss__chip-x",
              "aria-label": o.$t("移除 {name}", { name: S.label }),
              "data-test": n.dataTest ? `${n.dataTest}-chip-x-${S.value}` : void 0,
              onMousedown: h[0] || (h[0] = e.withModifiers(() => {
              }, ["prevent", "stop"])),
              onClick: (oe) => re(S.value)
            }, [...h[5] || (h[5] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 40, ca))
          ], 8, ia))),
          128
          /* KEYED_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0),
        !n.multiple && !a.value && B.value ? (e.openBlock(), e.createElementBlock("span", {
          key: 1,
          class: "mm-pss__value",
          "data-test": n.dataTest ? `${n.dataTest}-value` : void 0
        }, [
          e.createElementVNode(
            "span",
            {
              class: "mm-pss__av",
              style: e.normalizeStyle({ background: B.value.color })
            },
            e.toDisplayString(B.value.initial),
            5
            /* TEXT, STYLE */
          ),
          e.createElementVNode(
            "span",
            ma,
            e.toDisplayString(B.value.label),
            1
            /* TEXT */
          ),
          B.value.sub ? (e.openBlock(), e.createElementBlock(
            "small",
            ua,
            e.toDisplayString(B.value.sub),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ], 8, da)) : e.createCommentVNode("v-if", !0),
        e.withDirectives(e.createElementVNode("input", {
          ref_key: "inputEl",
          ref: r,
          "onUpdate:modelValue": h[1] || (h[1] = (S) => c.value = S),
          class: e.normalizeClass(["mm-pss__input", { ghost: !n.multiple && !a.value && !!B.value }]),
          type: "text",
          role: "combobox",
          autocomplete: "off",
          spellcheck: "false",
          "aria-label": n.ariaLabel || p.value,
          "aria-expanded": a.value,
          "aria-autocomplete": "list",
          "aria-controls": b,
          "aria-activedescendant": a.value && ae.value[g.value] ? H(ae.value[g.value]) : void 0,
          placeholder: n.multiple ? ie.value.length ? "" : p.value : !a.value && B.value ? "" : p.value,
          disabled: n.disabled,
          "data-test": n.dataTest,
          onFocus: te,
          onInput: h[2] || (h[2] = (S) => g.value = 0),
          onKeydown: z,
          onBlur: X
        }, null, 42, pa), [
          [e.vModelText, c.value]
        ]),
        n.clearable && ie.value.length && !n.disabled ? (e.openBlock(), e.createElementBlock("button", {
          key: 2,
          type: "button",
          class: "mm-pss__clear",
          "aria-label": o.$t("清除"),
          "data-test": n.dataTest ? `${n.dataTest}-clear` : void 0,
          onMousedown: h[3] || (h[3] = e.withModifiers(() => {
          }, ["prevent", "stop"])),
          onClick: ye
        }, [...h[6] || (h[6] = [
          e.createElementVNode(
            "i",
            { class: "ri-close-circle-fill" },
            null,
            -1
            /* CACHED */
          )
        ])], 40, va)) : (e.openBlock(), e.createElementBlock("i", ka)),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          a.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            id: b,
            ref_key: "popEl",
            ref: i,
            class: "mm-pss-pop",
            role: "listbox",
            "aria-multiselectable": n.multiple || void 0,
            style: e.normalizeStyle(d.value),
            "data-test": n.dataTest ? `${n.dataTest}-list` : void 0,
            onMousedown: h[4] || (h[4] = e.withModifiers(() => {
            }, ["prevent"]))
          }, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(O.value, (S) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: S.key
                },
                [
                  e.createElementVNode(
                    "div",
                    ya,
                    e.toDisplayString(S.label),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(S.options, (oe) => (e.openBlock(), e.createElementBlock("div", {
                      id: H(oe),
                      key: oe.value,
                      role: "option",
                      "aria-selected": W(oe.value),
                      class: e.normalizeClass(["mm-pss-pop__opt", { active: ae.value[g.value]?.value === oe.value, sel: W(oe.value) }]),
                      "data-test": n.dataTest ? `${n.dataTest}-opt-${oe.value}` : void 0,
                      onMouseenter: (Ne) => g.value = ae.value.indexOf(oe),
                      onClick: (Ne) => ve(oe.value)
                    }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: "mm-pss__av",
                          style: e.normalizeStyle({ background: oe.color })
                        },
                        e.toDisplayString(oe.initial),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode(
                        "span",
                        Na,
                        e.toDisplayString(oe.label),
                        1
                        /* TEXT */
                      ),
                      oe.sub ? (e.openBlock(), e.createElementBlock(
                        "small",
                        Ea,
                        e.toDisplayString(oe.sub),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      oe.hint ? (e.openBlock(), e.createElementBlock(
                        "em",
                        Va,
                        e.toDisplayString(oe.hint),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      W(oe.value) ? (e.openBlock(), e.createElementBlock("i", $a)) : e.createCommentVNode("v-if", !0)
                    ], 42, fa))),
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
            ae.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "div",
              ba,
              e.toDisplayString(k.value ? o.$t("正在加载人员…") : c.value.trim() ? o.$t("没有找到「{q}」", { q: c.value.trim() }) : o.$t("没有可选的人员")),
              1
              /* TEXT */
            ))
          ], 44, ga)) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      34
      /* CLASS, NEED_HYDRATION */
    ));
  }
}), nt = /* @__PURE__ */ de(ha, [["__scopeId", "data-v-93b193b5"]]), _a = { class: "mm-sa__head" }, Ba = { class: "ss-muted" }, Sa = ["aria-expanded"], Da = {
  key: 0,
  class: "ss-note"
}, wa = ["data-test"], Ca = { class: "mm-sa__who" }, Ta = { class: "mm-sa__label" }, Ia = { class: "mm-sa__sample" }, Ma = ["src"], Aa = { class: "mm-sa__ops" }, za = ["disabled", "data-test", "onClick"], La = ["disabled", "title", "data-test", "onClick"], ja = ["data-test"], Fa = ["data-test"], Pa = {
  key: 2,
  class: "ss-chip ok"
}, Ua = {
  key: 3,
  class: "ss-chip warn"
}, Oa = ["data-test", "onClick"], Ra = ["aria-label"], qa = ["aria-checked", "data-test", "onClick"], Ka = ["disabled", "data-test", "onClick"], Ha = ["onUpdate:modelValue", "placeholder", "aria-label", "data-test", "onKeydown"], Wa = ["disabled", "data-test", "onClick"], Ga = { class: "ss-muted mm-sa__hint" }, Ya = ["disabled", "data-test", "onClick"], Ja = {
  key: 2,
  class: "ss-chip warn"
}, Qa = {
  key: 0,
  class: "ss-note ok",
  "data-test": "mm-speaker-export-result"
}, Za = {
  key: 0,
  class: "ss-muted"
}, Xa = {
  key: 1,
  class: "ss-note danger"
}, xa = { class: "ss-muted" }, eo = /* @__PURE__ */ e.defineComponent({
  __name: "SpeakerAssignPanel",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(n, { emit: u }) {
    const l = n, m = u, N = e.ref(null), r = [
      { key: "person", title: t.t("员工") },
      { key: "external", title: t.t("外部人员") },
      { key: "ignored", title: t.t("无效 / 杂音") }
    ], i = e.reactive({}), a = e.reactive({}), c = e.reactive({}), g = e.reactive({}), y = e.reactive({}), k = e.reactive({}), d = e.ref(""), E = e.ref(""), b = e.ref(null), p = $e.useNotificationStore(), s = e.ref(""), f = e.ref("");
    let $ = !1;
    const D = e.computed(() => l.detail.meeting), w = e.computed(() => D.value.status !== "pending_assign"), L = e.ref(!w.value), I = e.computed(() => l.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(D.value.status)), J = e.ref({ depts: [], people: [] });
    e.onMounted(async () => {
      try {
        J.value = await Re();
      } catch {
      }
    }), e.onBeforeUnmount(() => {
      $ = !0, C();
    }), e.watch(() => D.value.id, () => {
      C();
      for (const U of [i, a, c, k, g, y]) Object.keys(U).forEach((ne) => {
        delete U[ne];
      });
      s.value = "", f.value = "";
    });
    function T(U) {
      return D.value.segments.filter((ne) => ne.speakerLabel === U).map((ne) => ne.id).join(",");
    }
    e.watch(() => D.value.speakers.map((U) => `${U.label}:${T(U.label)}`).join("|"), () => {
      for (const U of Object.keys(i)) a[U] !== T(U) && (delete i[U], delete a[U]);
    });
    const j = e.computed(() => D.value.files.some((U) => (U.kind === "audio" || U.kind === "video") && !!U.path)), V = e.computed(() => l.detail.names[D.value.hostId]?.name || ""), _ = (U) => l.detail.names[U]?.name || U;
    function O(U) {
      return !!U.personId || U.kind === "external" || U.kind === "ignored";
    }
    function ae(U) {
      return g[U] || "person";
    }
    const ie = e.computed(() => {
      const U = D.value.speakers.map((ne) => {
        const X = D.value.segments.filter((ve) => ve.speakerLabel === ne.label).sort((ve, R) => ve.start - R.start), re = X.filter((ve) => ve.text.trim()).slice(0, 2).map((ve) => ve.text.length > 60 ? `${ve.text.slice(0, 60)}…` : ve.text), ye = X.reduce((ve, R) => ve + Math.max(0, R.end - R.start), 0);
        return { ...ne, count: X.length, seconds: ye, samples: re };
      });
      return [...U.filter((ne) => !O(ne)), ...U.filter((ne) => O(ne))];
    }), W = e.computed(() => ie.value.filter((U) => !O(U)));
    function B(U, ne) {
      return D.value.speakers.find((X) => X.personId === U && X.label !== ne)?.label || "";
    }
    function v(U) {
      s.value = U.label, c[U.label] = U.personId || "", g[U.label] = U.kind === "external" ? "external" : U.kind === "ignored" ? "ignored" : "person", y[U.label] = U.externalName || "";
    }
    e.watch(() => D.value.speakers.map((U) => U.label).join("|"), () => {
      for (const U of D.value.speakers) y[U.label] === void 0 && !/^S\d+$/.test(U.label) && (y[U.label] = U.externalName || U.label);
    }, { immediate: !0 });
    function C(U) {
      N.value?.querySelectorAll("audio").forEach((ne) => {
        ne !== U && ne.pause();
      });
    }
    async function H(U) {
      if (k[U]) return;
      C();
      const ne = D.value.id;
      if (i[U] && a[U] !== T(U) && (delete i[U], delete a[U]), i[U]) {
        const X = i[U];
        i[U] = "", setTimeout(() => {
          !$ && D.value.id === ne && (i[U] = X);
        }, 0);
        return;
      }
      k[U] = !0, f.value = "";
      try {
        const X = await x("meeting.speaker.clip", { id: ne, label: U });
        if ($ || D.value.id !== ne) return;
        if (!X?.dataUrl) throw new Error(t.t("这位发言人没有可试听的片段"));
        C(), i[U] = X.dataUrl, a[U] = T(U);
      } catch (X) {
        !$ && D.value.id === ne && (f.value = le.errorMessage(X));
      } finally {
        delete k[U];
      }
    }
    async function P(U) {
      if (!j.value || E.value) return;
      const ne = D.value.segments.filter((X) => X.speakerLabel === U).sort((X, re) => X.start - re.start).map((X) => X.id);
      if (ne.length) {
        E.value = U, f.value = "";
        try {
          const X = await x("meeting.exportClips", { id: D.value.id, segmentIds: ne, withText: !1 });
          if (!X) return;
          b.value = X, p.success(t.t("已导出：{name}", { name: X.name }));
        } catch (X) {
          f.value = le.errorMessage(X);
        } finally {
          E.value = "";
        }
      }
    }
    async function q(U, ne) {
      const X = (y[U] || "").trim();
      if (!(ne === "external" && !X)) {
        d.value = U, f.value = "";
        try {
          await x("meeting.speaker.mark", { id: D.value.id, label: U, kind: ne, ...ne === "external" ? { name: X } : {} }), s.value = "", m("changed");
        } catch (re) {
          f.value = le.errorMessage(re);
        } finally {
          d.value = "";
        }
      }
    }
    async function te(U) {
      const ne = c[U];
      if (ne) {
        d.value = U, f.value = "";
        try {
          await x("meeting.speaker.assign", { id: D.value.id, label: U, personId: ne }), s.value = "", m("changed");
        } catch (X) {
          f.value = le.errorMessage(X);
        } finally {
          d.value = "";
        }
      }
    }
    return (U, ne) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        ref_key: "rootEl",
        ref: N,
        class: e.normalizeClass(["mm-sa", { quiet: w.value }]),
        "data-test": "mm-speaker-assign"
      },
      [
        e.createElementVNode("header", _a, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(w.value ? U.$t("更正发言人") : U.$t("指认发言人")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            Ba,
            e.toDisplayString(w.value ? U.$t("声纹认错了：试听后整组改给正确的人；只是个别段认错，在下面的纪要里逐段改") : W.value.length ? U.$t("{n} 位没认出来 · 试听片段后选人；客户、嘉宾标「外部人员」，杂音标「无效」", { n: W.value.length }) : U.$t("发言人都已认出")),
            1
            /* TEXT */
          ),
          ne[3] || (ne[3] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          w.value ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-link",
            "aria-expanded": L.value,
            "data-test": "mm-speaker-toggle",
            onClick: ne[0] || (ne[0] = (X) => L.value = !L.value)
          }, [
            e.createTextVNode(
              e.toDisplayString(L.value ? U.$t("收起") : U.$t("展开")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(L.value ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
              },
              null,
              2
              /* CLASS */
            )
          ], 8, Sa)) : e.createCommentVNode("v-if", !0)
        ]),
        !n.detail.my.isHost && !w.value ? (e.openBlock(), e.createElementBlock("p", Da, [
          ne[4] || (ne[4] = e.createElementVNode(
            "i",
            { class: "ri-time-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(U.$t("等待主持人 {name} 指认发言人", { name: V.value })),
            1
            /* TEXT */
          )
        ])) : e.createCommentVNode("v-if", !0),
        L.value ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(ie.value, (X) => (e.openBlock(), e.createElementBlock("article", {
                key: X.label,
                class: e.normalizeClass(["mm-sa__row", { unknown: !O(X), ignored: X.kind === "ignored" }]),
                "data-test": `mm-speaker-${X.label}`
              }, [
                e.createElementVNode("div", Ca, [
                  e.createElementVNode(
                    "span",
                    Ta,
                    e.toDisplayString(X.label),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(U.$t("{n} 段 · 约 {t}", { n: X.count, t: e.unref(De)(X.seconds) })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("div", Ia, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(X.samples, (re, ye) => (e.openBlock(), e.createElementBlock(
                      "p",
                      { key: ye },
                      e.toDisplayString(re),
                      1
                      /* TEXT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  i[X.label] ? (e.openBlock(), e.createElementBlock("audio", {
                    key: 0,
                    src: i[X.label],
                    controls: "",
                    autoplay: "",
                    preload: "auto",
                    class: "mm-sa__audio",
                    onPlay: ne[1] || (ne[1] = (re) => C(re.target))
                  }, null, 40, Ma)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", Aa, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !!k[X.label],
                    "data-test": `mm-speaker-clip-${X.label}`,
                    onClick: (re) => H(X.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(k[X.label] ? "ri-loader-4-line spin" : "ri-play-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(U.$t("试听")),
                      1
                      /* TEXT */
                    )
                  ], 8, za),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !j.value || !!E.value || !X.count,
                    title: j.value ? U.$t("导出这位发言人的全部 {n} 段录音（按时间顺序合成一个文件）", { n: X.count }) : U.$t("这场会议是文字记录导入的，没有录音可以导出"),
                    "data-test": `mm-speaker-export-${X.label}`,
                    onClick: (re) => P(X.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(E.value === X.label ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(U.$t("导出")),
                      1
                      /* TEXT */
                    )
                  ], 8, La),
                  O(X) && s.value !== X.label ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      X.kind === "external" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 0,
                        class: "ss-chip brand",
                        "data-test": `mm-speaker-ext-${X.label}`
                      }, e.toDisplayString(U.$t("外部人员 · {name}", { name: X.externalName || X.label })), 9, ja)) : X.kind === "ignored" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 1,
                        class: "ss-chip muted",
                        "data-test": `mm-speaker-ign-${X.label}`
                      }, e.toDisplayString(U.$t("无效 / 杂音")), 9, Fa)) : (e.openBlock(), e.createElementBlock("span", Pa, [
                        e.createTextVNode(
                          e.toDisplayString(_(X.personId)),
                          1
                          /* TEXT */
                        ),
                        X.matchedBy === "voiceprint" && X.score != null ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(U.$t("声纹 {p}", { p: X.score.toFixed(2) })),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : X.matchedBy === "nickname" ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 1 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(U.$t("昵称匹配")),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])),
                      X.personId && n.detail.names[X.personId]?.left ? (e.openBlock(), e.createElementBlock(
                        "span",
                        Ua,
                        e.toDisplayString(U.$t("已离职")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      n.detail.my.isHost && I.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 4,
                        type: "button",
                        class: "ss-link",
                        "data-test": `mm-speaker-edit-${X.label}`,
                        onClick: (re) => v(X)
                      }, e.toDisplayString(U.$t("更正")), 9, Oa)) : e.createCommentVNode("v-if", !0)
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
                        "aria-label": U.$t("这位发言人是")
                      }, [
                        (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(r, (re) => e.createElementVNode("button", {
                            key: re.key,
                            type: "button",
                            role: "radio",
                            "aria-checked": ae(X.label) === re.key,
                            class: e.normalizeClass({ on: ae(X.label) === re.key }),
                            "data-test": `mm-speaker-mode-${re.key}-${X.label}`,
                            onClick: (ye) => g[X.label] = re.key
                          }, e.toDisplayString(re.title), 11, qa)),
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ], 8, Ra),
                      ae(X.label) === "person" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createVNode(nt, {
                            "model-value": c[X.label] || "",
                            "onUpdate:modelValue": (re) => c[X.label] = re,
                            class: "mm-sa__select",
                            people: J.value,
                            pinned: D.value.attendeeIds,
                            "pinned-label": U.$t("本场参会人"),
                            names: n.detail.names,
                            hint: (re) => B(re, X.label) ? U.$t("（已指认给 {l}）", { l: B(re, X.label) }) : "",
                            "aria-label": U.$t("选择发言人…"),
                            "data-test": `mm-speaker-pick-${X.label}`
                          }, null, 8, ["model-value", "onUpdate:modelValue", "people", "pinned", "pinned-label", "names", "hint", "aria-label", "data-test"]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !c[X.label] || d.value === X.label,
                            "data-test": `mm-speaker-save-${X.label}`,
                            onClick: (re) => te(X.label)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(d.value === X.label ? "ri-loader-4-line spin" : "ri-check-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(U.$t("确认")),
                              1
                              /* TEXT */
                            )
                          ], 8, Ka)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : ae(X.label) === "external" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (re) => y[X.label] = re,
                            type: "text",
                            class: "mm-sa__ext",
                            maxlength: "40",
                            placeholder: U.$t("称呼，例如「客户 王总」"),
                            "aria-label": U.$t("外部人员的称呼"),
                            "data-test": `mm-speaker-ext-input-${X.label}`,
                            onKeydown: e.withKeys((re) => q(X.label, "external"), ["enter"])
                          }, null, 40, Ha), [
                            [e.vModelText, y[X.label]]
                          ]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !(y[X.label] || "").trim() || d.value === X.label,
                            "data-test": `mm-speaker-ext-save-${X.label}`,
                            onClick: (re) => q(X.label, "external")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(d.value === X.label ? "ri-loader-4-line spin" : "ri-check-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(U.$t("确认")),
                              1
                              /* TEXT */
                            )
                          ], 8, Wa)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode(
                            "span",
                            Ga,
                            e.toDisplayString(U.$t("不进纪要正文、不用确认")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm",
                            disabled: d.value === X.label,
                            "data-test": `mm-speaker-ign-save-${X.label}`,
                            onClick: (re) => q(X.label, "ignored")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(d.value === X.label ? "ri-loader-4-line spin" : "ri-volume-mute-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(U.$t("标为无效")),
                              1
                              /* TEXT */
                            )
                          ], 8, Ya)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )),
                      s.value === X.label ? (e.openBlock(), e.createElementBlock(
                        "button",
                        {
                          key: 3,
                          type: "button",
                          class: "ss-link",
                          onClick: ne[2] || (ne[2] = (re) => s.value = "")
                        },
                        e.toDisplayString(U.$t("取消")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock(
                    "span",
                    Ja,
                    e.toDisplayString(U.$t("未识别")),
                    1
                    /* TEXT */
                  ))
                ])
              ], 10, wa))),
              128
              /* KEYED_FRAGMENT */
            )),
            b.value ? (e.openBlock(), e.createElementBlock("p", Qa, [
              ne[5] || (ne[5] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-circle-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(U.$t("已导出 {name}（{n} 段，时长 {t}）", { name: b.value.name, n: b.value.segments, t: e.unref(De)(b.value.durationSec) })),
                1
                /* TEXT */
              ),
              b.value.note ? (e.openBlock(), e.createElementBlock(
                "small",
                Za,
                e.toDisplayString(b.value.note),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])) : e.createCommentVNode("v-if", !0),
            f.value ? (e.openBlock(), e.createElementBlock("p", Xa, [
              ne[6] || (ne[6] = e.createElementVNode(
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
            e.createElementVNode(
              "small",
              xa,
              e.toDisplayString(w.value ? U.$t("改给别人后，新的发言人要重新确认，其他人的确认保留；外部人员和杂音不用确认，也不会拿来学声纹。") : U.$t("只和本场参会人比对声纹；没来得及加进参会人的人也能直接选。客户、嘉宾等外部人员填个称呼即可；杂音、空调声标「无效」。全部指认完自动进入发言确认，系统通知每位员工发言人核对本人发言。")),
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
}), to = /* @__PURE__ */ de(eo, [["__scopeId", "data-v-46e4d4f5"]]), lo = {
  class: "mm-side",
  "data-test": "mm-decisions"
}, no = ["disabled"], ao = ["disabled"], oo = {
  key: 0,
  class: "ss-note warn mm-stale",
  "data-test": "mm-minutes-stale"
}, so = ["disabled"], ro = {
  key: 0,
  class: "ss-muted"
}, io = {
  key: 1,
  class: "mm-decisions"
}, co = { class: "mm-summary" }, mo = {
  key: 3,
  class: "ss-muted"
}, uo = {
  key: 4,
  class: "ss-muted"
}, po = {
  key: 5,
  class: "ss-muted"
}, vo = {
  key: 2,
  class: "mm-mde",
  "data-test": "mm-minutes-editor"
}, ko = { class: "mm-mde__no" }, go = ["onUpdate:modelValue", "aria-label", "data-test"], yo = ["aria-label", "onClick"], fo = ["onUpdate:modelValue", "aria-label", "data-test"], No = { class: "ss-actions" }, Eo = ["disabled"], Vo = ["disabled"], $o = {
  key: 3,
  class: "ss-note"
}, bo = {
  key: 4,
  class: "ss-note danger"
}, ho = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesDraftSide",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(n, { emit: u }) {
    const l = n, m = u, N = e.computed(() => l.detail.meeting), r = e.computed(() => !["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"].includes(N.value.status)), i = e.computed(() => l.detail.my.isHost && l.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(N.value.status)), a = e.computed(() => l.detail.my.isHost && !r.value && l.detail.projectStatus === "active"), c = e.ref(!1), g = e.ref(""), y = e.ref(""), k = e.ref("");
    let d = 0;
    const E = e.reactive({ decisions: [], summary: ["", "", ""] });
    function b() {
      E.decisions = N.value.decisions.map(($) => ({ key: ++d, id: $.id, text: $.text })), E.summary = [0, 1, 2].map(($) => N.value.summaryLines[$] || ""), y.value = "", k.value = "", c.value = !0;
    }
    function p() {
      E.decisions.push({ key: ++d, text: "" });
    }
    async function s() {
      g.value = "save", y.value = "";
      try {
        await x("meeting.minutes.save", {
          id: N.value.id,
          decisions: E.decisions.map(($) => ({ ...$.id ? { id: $.id } : {}, text: $.text })),
          summaryLines: E.summary.map(($) => $.trim()).filter(Boolean)
        }), c.value = !1, m("changed");
      } catch ($) {
        y.value = le.errorMessage($);
      } finally {
        g.value = "";
      }
    }
    async function f() {
      if (window.confirm(t.t("按现在的发言人和文字重新整理议题、决议和摘要？会覆盖现在的内容（包括你手改过的）。"))) {
        g.value = "ai", y.value = "", k.value = "";
        try {
          const $ = await x("meeting.minutes.reorganize", { id: N.value.id });
          k.value = $?.note || t.t("已重新整理"), m("changed");
        } catch ($) {
          y.value = le.errorMessage($);
        } finally {
          g.value = "";
        }
      }
    }
    return ($, D) => (e.openBlock(), e.createElementBlock("section", lo, [
      e.createElementVNode("h5", null, [
        e.createTextVNode(
          e.toDisplayString($.$t("AI 识别的决议事项")) + " ",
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
        D[2] || (D[2] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        (i.value || a.value) && !c.value ? (e.openBlock(), e.createElementBlock(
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
              D[1] || (D[1] = e.createElementVNode(
                "i",
                { class: "ri-pencil-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString($.$t("编辑")),
                1
                /* TEXT */
              )
            ], 8, no),
            i.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-link",
              disabled: !!g.value || !N.value.segments.length,
              "data-test": "mm-minutes-reorganize",
              onClick: f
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
                e.toDisplayString($.$t("AI 重新整理")),
                1
                /* TEXT */
              )
            ], 8, ao)) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0)
      ]),
      i.value && N.value.minutesStale && !c.value ? (e.openBlock(), e.createElementBlock("p", oo, [
        D[3] || (D[3] = e.createElementVNode(
          "i",
          { class: "ri-refresh-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString($.$t("发言人改过了，议题、决议和摘要里可能还写着原来的人，定稿前请 AI 重新整理或手动核对")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm primary",
          disabled: !!g.value || !N.value.segments.length,
          "data-test": "mm-minutes-stale-reorganize",
          onClick: f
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
            e.toDisplayString($.$t("AI 重新整理")),
            1
            /* TEXT */
          )
        ], 8, so)
      ])) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("div", vo, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(E.decisions, (w, L) => (e.openBlock(), e.createElementBlock("div", {
            key: w.key,
            class: "mm-mde__row"
          }, [
            e.createElementVNode(
              "span",
              ko,
              e.toDisplayString(L + 1),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("textarea", {
              "onUpdate:modelValue": (I) => w.text = I,
              rows: "2",
              "aria-label": $.$t("决议 {n}", { n: L + 1 }),
              "data-test": `mm-decision-input-${L}`
            }, null, 8, go), [
              [e.vModelText, w.text]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-mde__del",
              "aria-label": $.$t("删除这条决议"),
              onClick: (I) => E.decisions.splice(L, 1)
            }, [...D[4] || (D[4] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, yo)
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
          D[5] || (D[5] = e.createElementVNode(
            "i",
            { class: "ri-add-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString($.$t("加一条决议")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode(
          "h6",
          null,
          e.toDisplayString($.$t("纪要摘要（最多 3 行）")),
          1
          /* TEXT */
        ),
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(E.summary, (w, L) => e.withDirectives((e.openBlock(), e.createElementBlock("input", {
            key: L,
            "onUpdate:modelValue": (I) => E.summary[L] = I,
            type: "text",
            maxlength: "200",
            "aria-label": $.$t("摘要第 {n} 行", { n: L + 1 }),
            "data-test": `mm-summary-input-${L}`
          }, null, 8, fo)), [
            [e.vModelText, E.summary[L]]
          ])),
          128
          /* KEYED_FRAGMENT */
        )),
        e.createElementVNode("div", No, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn sm primary",
            disabled: !!g.value,
            "data-test": "mm-minutes-save",
            onClick: s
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
              e.toDisplayString($.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, Eo),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            disabled: !!g.value,
            onClick: D[0] || (D[0] = (w) => c.value = !1)
          }, e.toDisplayString($.$t("取消")), 9, Vo)
        ])
      ])) : (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          N.value.decisions.length ? (e.openBlock(), e.createElementBlock("ol", io, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(N.value.decisions, (w, L) => (e.openBlock(), e.createElementBlock("li", {
                key: w.id
              }, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(L + 1),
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
            ro,
            e.toDisplayString(r.value ? $.$t("处理完成后在这里列出会上形成的决议") : $.$t("没有识别到决议事项")),
            1
            /* TEXT */
          )),
          N.value.summaryLines.length && (!r.value || i.value) ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 2 },
            [
              e.createElementVNode(
                "h6",
                null,
                e.toDisplayString(r.value ? $.$t("纪要摘要（草稿）") : $.$t("纪要摘要")),
                1
                /* TEXT */
              ),
              e.createElementVNode("ul", co, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(N.value.summaryLines, (w, L) => (e.openBlock(), e.createElementBlock(
                    "li",
                    { key: L },
                    e.toDisplayString(w),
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
          i.value ? (e.openBlock(), e.createElementBlock(
            "small",
            mo,
            e.toDisplayString($.$t("AI 初稿，定稿前请核对：决议会拆成任务，摘要会进纪要通知。发言人改过后可「AI 重新整理」。")),
            1
            /* TEXT */
          )) : r.value ? (e.openBlock(), e.createElementBlock(
            "small",
            uo,
            e.toDisplayString($.$t("终审通过后可选择「生成任务」或「无需生成任务」")),
            1
            /* TEXT */
          )) : a.value ? (e.openBlock(), e.createElementBlock(
            "small",
            po,
            e.toDisplayString($.$t("纪要已定稿：发现错字可以编辑修正，已拆出的任务不跟着变。")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )),
      k.value ? (e.openBlock(), e.createElementBlock("p", $o, [
        D[6] || (D[6] = e.createElementVNode(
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
      y.value ? (e.openBlock(), e.createElementBlock("p", bo, [
        D[7] || (D[7] = e.createElementVNode(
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
}), _o = /* @__PURE__ */ de(ho, [["__scopeId", "data-v-f9408fc6"]]), Bo = ["data-test"], So = ["placeholder", "aria-label", "data-test"], Do = ["disabled", "data-test"], wo = {
  key: 1,
  class: "ss-note danger"
}, Co = /* @__PURE__ */ e.defineComponent({
  __name: "SegmentSpeakerPicker",
  props: {
    detail: {},
    segmentId: {}
  },
  emits: ["done"],
  setup(n, { emit: u }) {
    const l = n, m = u, N = e.computed(() => l.detail.meeting), r = e.computed(() => N.value.segments.find((s) => s.id === l.segmentId)?.speakerLabel || ""), i = e.ref(`label:${r.value}`), a = e.ref(""), c = e.ref(!1), g = e.ref(""), y = e.ref({ depts: [], people: [] }), k = e.computed(() => {
      const s = N.value.speakers.map((f) => ({
        value: `label:${f.label}`,
        label: f.kind === "external" ? t.t("{name}（外部人员）", { name: f.externalName || f.label }) : f.kind === "ignored" ? t.t("无效 / 杂音") : f.personId ? `${tt(l.detail, f.label)}（${f.label}）` : f.label,
        sub: f.personId && l.detail.names[f.personId]?.deptName || ""
      }));
      return s.push({ value: "external:", label: t.t("新的外部人员（客户 / 嘉宾）…"), sub: t.t("填称呼") }), N.value.speakers.some((f) => f.kind === "ignored") || s.push({ value: "ignored:", label: t.t("无效 / 杂音"), sub: t.t("不进纪要正文、不用确认") }), s;
    }), d = e.computed(() => N.value.speakers.filter((s) => !s.kind).map((s) => s.personId).filter(Boolean)), E = e.computed({
      get: () => i.value.startsWith("person:") ? i.value.slice(7) : i.value,
      set: (s) => {
        i.value = s ? /^(label|external|ignored):/.test(s) ? s : `person:${s}` : "";
      }
    }), b = e.computed(() => !i.value || i.value === `label:${r.value}` ? !1 : i.value === "external:" ? !!a.value.trim() : !0);
    async function p() {
      if (!b.value || c.value) return;
      const s = i.value.indexOf(":"), [f, $] = [i.value.slice(0, s), i.value.slice(s + 1)], D = f === "label" ? { label: $ } : f === "external" ? { external: a.value.trim() } : f === "ignored" ? { ignored: !0 } : { personId: $ };
      c.value = !0, g.value = "";
      try {
        await x("meeting.segment.speaker", { id: N.value.id, segmentId: l.segmentId, ...D }), m("done", !0);
      } catch (w) {
        g.value = le.errorMessage(w);
      } finally {
        c.value = !1;
      }
    }
    return e.onMounted(async () => {
      try {
        y.value = await Re();
      } catch (s) {
        g.value = le.errorMessage(s);
      }
    }), (s, f) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-ssp",
      "data-test": `mm-seg-speaker-${n.segmentId}`
    }, [
      e.createVNode(nt, {
        modelValue: E.value,
        "onUpdate:modelValue": f[0] || (f[0] = ($) => E.value = $),
        class: "mm-ssp__select",
        people: y.value,
        extras: k.value,
        "extras-label": s.$t("本场发言人 / 非员工"),
        exclude: d.value,
        "aria-label": s.$t("这段的发言人"),
        "data-test": `mm-seg-speaker-pick-${n.segmentId}`
      }, null, 8, ["modelValue", "people", "extras", "extras-label", "exclude", "aria-label", "data-test"]),
      i.value === "external:" ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
        key: 0,
        "onUpdate:modelValue": f[1] || (f[1] = ($) => a.value = $),
        type: "text",
        class: "mm-ssp__ext",
        maxlength: "40",
        placeholder: s.$t("称呼，例如「客户 王总」"),
        "aria-label": s.$t("外部人员的称呼"),
        "data-test": `mm-seg-speaker-ext-${n.segmentId}`,
        onKeydown: e.withKeys(p, ["enter"])
      }, null, 40, So)), [
        [e.vModelText, a.value]
      ]) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("button", {
        type: "button",
        class: "ss-btn sm primary",
        disabled: c.value || !b.value,
        "data-test": `mm-seg-speaker-save-${n.segmentId}`,
        onClick: p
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
          e.toDisplayString(s.$t("改给这个人")),
          1
          /* TEXT */
        )
      ], 8, Do),
      e.createElementVNode(
        "button",
        {
          type: "button",
          class: "ss-link",
          onClick: f[2] || (f[2] = ($) => m("done", !1))
        },
        e.toDisplayString(s.$t("取消")),
        1
        /* TEXT */
      ),
      g.value ? (e.openBlock(), e.createElementBlock("p", wo, [
        f[3] || (f[3] = e.createElementVNode(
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
    ], 8, Bo));
  }
}), Lt = /* @__PURE__ */ de(Co, [["__scopeId", "data-v-1a940a35"]]), To = {
  class: "mm-min",
  "data-test": "mm-minutes"
}, Io = { class: "mm-min__bar" }, Mo = {
  class: "mm-seg-switch",
  role: "tablist"
}, Ao = ["aria-selected"], zo = ["aria-selected"], Lo = {
  key: 0,
  class: "mm-seg-switch",
  role: "tablist"
}, jo = ["aria-selected"], Fo = ["aria-selected"], Po = { class: "ss-muted" }, Uo = ["disabled"], Oo = {
  key: 0,
  class: "mm-min__empty"
}, Ro = ["data-test"], qo = ["aria-expanded", "onClick"], Ko = {
  key: 0,
  class: "mm-topic__body"
}, Ho = ["data-test"], Wo = ["aria-expanded", "data-test", "onClick"], Go = ["data-test"], Yo = ["data-test"], Jo = { class: "mm-ctx__body" }, Qo = { class: "mm-seg__who" }, Zo = { class: "mm-seg__name" }, Xo = ["title", "data-test", "onClick"], xo = { key: 1 }, es = { class: "mm-ctx__text" }, ts = { class: "mm-seg__body" }, ls = { class: "mm-seg__who" }, ns = { class: "mm-seg__name" }, as = {
  key: 0,
  class: "mm-mini"
}, os = ["title", "data-test", "onClick"], ss = { key: 2 }, rs = {
  key: 3,
  class: "mm-mini brand"
}, is = ["title"], cs = ["title"], ds = ["title", "data-test"], ms = ["data-test"], us = { class: "ss-actions" }, ps = ["disabled", "data-test", "onClick"], vs = {
  key: 2,
  class: "mm-seg__text"
}, ks = {
  key: 3,
  class: "mm-seg__return"
}, gs = ["placeholder", "data-test"], ys = ["disabled", "data-test", "onClick"], fs = {
  key: 0,
  class: "mm-seg__ops"
}, Ns = ["data-test", "onClick"], Es = ["data-test", "onClick"], Vs = ["data-test", "onClick"], $s = ["data-test", "onClick"], bs = ["data-test", "onClick"], hs = { class: "mm-timeline" }, _s = ["data-test"], Bs = ["aria-expanded", "data-test", "onClick"], Ss = ["data-test"], Ds = ["data-test"], ws = { class: "mm-ctx__body" }, Cs = { class: "mm-seg__who" }, Ts = { class: "mm-seg__name" }, Is = ["title", "data-test", "onClick"], Ms = { key: 1 }, As = { class: "mm-ctx__text" }, zs = { class: "mm-seg__body" }, Ls = { class: "mm-seg__who" }, js = { class: "mm-seg__name" }, Fs = {
  key: 0,
  class: "mm-mini"
}, Ps = ["title", "data-test", "onClick"], Us = { key: 2 }, Os = {
  key: 3,
  class: "mm-mini brand"
}, Rs = ["title"], qs = ["title"], Ks = ["title", "data-test"], Hs = ["data-test"], Ws = { class: "ss-actions" }, Gs = ["disabled", "data-test", "onClick"], Ys = {
  key: 2,
  class: "mm-seg__text"
}, Js = {
  key: 3,
  class: "mm-seg__return"
}, Qs = ["placeholder", "data-test"], Zs = ["disabled", "data-test", "onClick"], Xs = {
  key: 0,
  class: "mm-seg__ops"
}, xs = ["data-test", "onClick"], er = ["data-test", "onClick"], tr = ["data-test", "onClick"], lr = ["data-test", "onClick"], nr = ["data-test", "onClick"], ar = {
  key: 3,
  class: "ss-note danger"
}, or = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesPanel",
  props: {
    detail: {},
    anchor: {},
    anchorSeq: {}
  },
  emits: ["changed"],
  setup(n, { emit: u }) {
    const l = n, m = u, N = $e.useNotificationStore(), r = Me.useDialog(), i = e.ref("topic"), a = e.ref("all"), c = e.ref(/* @__PURE__ */ new Set()), g = e.ref(/* @__PURE__ */ new Set()), y = e.ref(""), k = e.ref(""), d = e.ref(""), E = e.ref(""), b = e.ref(""), p = e.ref(!1), s = e.ref(!1), f = e.ref(""), $ = e.computed(() => l.detail.meeting), D = e.computed(() => me.value?.me?.person?.id), w = e.computed(() => new Map($.value.segments.map((A) => [A.id, A]))), L = e.computed(() => Ml(l.detail)), I = e.computed(() => [...$.value.segments].sort((A, ee) => A.start - ee.start)), J = e.computed(() => $.value.confirmations.find((A) => A.personId === D.value)), T = e.computed(() => $.value.segments.filter((A) => lt(l.detail, A.speakerLabel, D.value)).length), j = e.computed(() => Il(l.detail, D.value, 2)), V = e.computed(() => {
      const A = L.value.map((ee, Z) => ({ ...ee, origIndex: Z }));
      return a.value !== "mine" ? A : A.map((ee) => {
        const Z = ee.segmentIds.filter((Q) => ye(Q));
        return { ...ee, segmentIds: Z, speakers: Z.length ? [P(Z[0])] : [] };
      }).filter((ee) => ee.segmentIds.length > 0);
    }), _ = e.computed(() => a.value === "mine" ? I.value.filter((A) => ye(A.id)) : I.value), O = e.computed(() => $.value.status === "pending_review" && l.detail.my.isHost && l.detail.projectStatus === "active"), ae = e.computed(() => l.detail.my.isHost && l.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes($.value.status)), ie = ["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"], W = e.computed(() => ie.includes($.value.status)), B = e.computed(() => W.value && l.detail.my.isHost && l.detail.projectStatus === "active"), v = e.computed(() => $.value.files.some((A) => (A.kind === "audio" || A.kind === "video") && !!A.path)), C = e.computed(() => {
      if (a.value === "mine")
        return $.value.status === "pending_confirm" ? t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情，点「修改」编辑", { n: T.value }) : t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情", { n: T.value });
      const A = ($.value.topics || []).length, ee = A ? t.t("AI 整理 · {n} 个议题", { n: A }) : t.t("AI 整理");
      return O.value ? `${ee} · ${t.t("悬停段落可修改、退回或改发言人")}` : $.value.status === "pending_confirm" && l.detail.my.isHost ? `${ee} · ${t.t("悬停段落可补全文字或改发言人")}` : $.value.status === "pending_confirm" && J.value ? `${ee} · ${t.t("悬停本人发言可补全、修改，或标「这段不是我」")}` : ae.value ? `${ee} · ${t.t("发言人认错了：悬停段落可改发言人")}` : B.value ? `${ee} · ${t.t("纪要已定稿；发现错字可悬停段落修改")}` : W.value ? `${ee} · ${t.t("纪要已定稿")}` : ee;
    });
    function H(A) {
      return w.value.get(A)?.speakerLabel || "";
    }
    function P(A) {
      return tt(l.detail, H(A));
    }
    function q(A) {
      return Cl(l.detail, H(A));
    }
    const te = e.computed(() => l.detail.projectStatus === "active");
    function U(A) {
      return te.value && $.value.status === "pending_confirm" && !!J.value && ye(A);
    }
    function ne(A) {
      const ee = w.value.get(A)?.disputed;
      return !!ee && ee.by === D.value;
    }
    function X(A) {
      return ae.value && !!w.value.get(A)?.disputed;
    }
    function re(A) {
      return o(A) || h(A) || ae.value || U(A) || X(A);
    }
    function ye(A) {
      return lt(l.detail, H(A), D.value);
    }
    function ve(A) {
      return j.value.get(A) || [];
    }
    function R(A) {
      return g.value.has(A);
    }
    function z(A) {
      const ee = new Set(g.value);
      ee.has(A) ? ee.delete(A) : ee.add(A), g.value = ee;
    }
    function o(A) {
      return O.value || B.value ? !0 : $.value.status !== "pending_confirm" || l.detail.projectStatus !== "active" ? !1 : l.detail.my.isHost || ye(A);
    }
    function h(A) {
      if (!O.value) return !1;
      const ee = Qe($.value, H(A));
      return !!ee && $.value.confirmations.some((Z) => Z.personId === ee);
    }
    function S(A) {
      return {
        class: ["mm-seg", {
          own: ye(A),
          hoverable: re(A),
          hl: l.anchor === A,
          editing: y.value === A || d.value === A || b.value === A,
          ignored: wl($.value, H(A)),
          disputed: !!w.value.get(A)?.disputed
        }],
        "data-seg": A,
        "data-test": `mm-seg-${A}`
      };
    }
    function oe(A) {
      return c.value.has(A);
    }
    function Ne(A) {
      const ee = new Set(c.value);
      ee.has(A) ? ee.delete(A) : ee.add(A), c.value = ee;
    }
    const ue = e.ref(""), Ee = e.ref(""), ge = /* @__PURE__ */ new Map();
    let ce = null, _e = 0, Se = !1;
    function Fe() {
      _e++, ce?.pause(), ue.value = "", Ee.value = "";
    }
    function Ue(A) {
      return Ee.value === A ? "ri-loader-4-line spin" : ue.value === A ? "ri-pause-fill" : "ri-play-fill";
    }
    async function F(A) {
      if (ue.value === A && ce) {
        Fe();
        return;
      }
      Fe();
      const ee = _e;
      Ee.value = A, f.value = "";
      try {
        const Z = w.value.get(A), Q = `${$.value.id}:${A}:${Z ? `${Z.start}:${Z.end}` : ""}`;
        let pe = ge.get(Q);
        if (!pe) {
          const wt = await x("meeting.segment.audio", { id: $.value.id, segmentId: A });
          if (Se || ee !== _e) return;
          if (pe = wt?.dataUrl || "", !pe) throw new Error(t.t("这段没有可播放的原声"));
          ge.size >= 30 && ge.delete(ge.keys().next().value), ge.set(Q, pe);
        }
        if (Se || ee !== _e) return;
        if (ce || (ce = new Audio(), ce.onended = () => {
          ue.value = "";
        }), ce.src = pe, await ce.play(), Se || ee !== _e) {
          ce.pause();
          return;
        }
        ue.value = A;
      } catch (Z) {
        !Se && ee === _e && (f.value = le.errorMessage(Z));
      } finally {
        !Se && ee === _e && (Ee.value = "");
      }
    }
    e.onBeforeUnmount(() => {
      Se = !0, Fe(), ce = null;
    }), e.watch(
      [() => $.value.id, () => $.value.status, () => D.value || "", () => l.detail.my.isHost, () => J.value?.status || "", () => T.value > 0],
      ([A, ee, Z], Q) => {
        a.value = Tl(l.detail, D.value) ? "mine" : "all", !Q || Q[0] !== A || Q[2] !== Z ? (g.value = /* @__PURE__ */ new Set(), y.value = "", d.value = "", b.value = "", Q && Q[0] !== A && Fe()) : Q[1] !== ee && (y.value = "", d.value = "", b.value = "");
      },
      { immediate: !0 }
    ), e.watch([() => V.value.map((A) => A.id).join("|"), a], () => {
      if (a.value === "mine") {
        c.value = new Set(V.value.map((Z) => Z.id));
        return;
      }
      const A = V.value[0]?.id, ee = new Set([...c.value].filter((Z) => V.value.some((Q) => Q.id === Z)));
      !ee.size && A && ee.add(A), c.value = ee;
    }, { immediate: !0 }), e.watch([() => l.anchor, () => l.anchorSeq], async () => {
      const A = l.anchor;
      if (!A || !w.value.has(A)) return;
      a.value === "mine" && !ye(A) && (a.value = "all");
      const ee = V.value.find((pe) => pe.segmentIds.includes(A));
      ee && !c.value.has(ee.id) && (c.value = /* @__PURE__ */ new Set([...c.value, ee.id])), await e.nextTick();
      const Z = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(A) : A.replace(/["\\]/g, "\\$&");
      document.querySelector(`[data-seg="${Z}"]`)?.scrollIntoView?.({ block: "center", behavior: "smooth" });
    }, { immediate: !0 });
    async function K() {
      if (!s.value) {
        s.value = !0, f.value = "";
        try {
          const A = await x("meeting.exportAudio", { id: $.value.id });
          A && N.success(t.t("已导出：{name}", { name: A.name }));
        } catch (A) {
          f.value = le.errorMessage(A), N.error(le.errorMessage(A));
        } finally {
          s.value = !1;
        }
      }
    }
    function Y(A) {
      y.value = "", d.value = "", b.value = A;
    }
    function ke(A) {
      b.value = "", A && m("changed");
    }
    function be(A) {
      b.value = "", d.value = "", y.value = A, k.value = w.value.get(A)?.text || "";
    }
    function He(A) {
      y.value = "", b.value = "", d.value = A, E.value = "";
    }
    async function M(A) {
      const ee = k.value.trim();
      if (!(!ee || p.value)) {
        p.value = !0, f.value = "";
        try {
          await x("meeting.segment.edit", { id: $.value.id, segmentId: A, text: ee }), y.value = "", m("changed");
        } catch (Z) {
          f.value = le.errorMessage(Z);
        } finally {
          p.value = !1;
        }
      }
    }
    async function G(A) {
      if (p.value) return;
      const ee = ne(A);
      let Z = "";
      if (!ee) {
        const Q = await r.prompt({
          title: t.t("这段不是我说的"),
          message: t.t("这段不是你说的？会退回给主持人改发言人，处理前不算进你的确认。可以写一句说明（可不填）："),
          confirmLabel: t.t("退回主持人")
        });
        if (Q === null) return;
        Z = Q.trim();
      }
      p.value = !0, f.value = "";
      try {
        await x("meeting.segment.dispute", { id: $.value.id, segmentId: A, ...ee ? { withdraw: !0 } : { note: Z } }), N.success(ee ? t.t("已撤回") : t.t("已退回主持人处理")), m("changed");
      } catch (Q) {
        f.value = le.errorMessage(Q);
      } finally {
        p.value = !1;
      }
    }
    async function se(A) {
      if (p.value) return;
      const ee = Qe($.value, H(A)), Z = ee && l.detail.names[ee]?.name || "";
      if (window.confirm(t.t("核实过了，这段就是 {name} 说的？{name} 需要重新确认本人发言。", { name: Z }))) {
        p.value = !0, f.value = "";
        try {
          await x("meeting.segment.dispute.keep", { id: $.value.id, segmentId: A }), m("changed");
        } catch (Q) {
          f.value = le.errorMessage(Q);
        } finally {
          p.value = !1;
        }
      }
    }
    async function Ve(A) {
      const ee = Qe($.value, H(A));
      if (!ee || p.value) return;
      const Z = l.detail.names[ee]?.name || "";
      if (window.confirm(t.t("把这段退回给 {name} 重新确认？只有 {name} 需要重新确认。", { name: Z }))) {
        p.value = !0, f.value = "";
        try {
          await x("meeting.review.return", { id: $.value.id, personId: ee, note: E.value.trim() }), d.value = "", m("changed");
        } catch (Q) {
          f.value = le.errorMessage(Q);
        } finally {
          p.value = !1;
        }
      }
    }
    return (A, ee) => (e.openBlock(), e.createElementBlock("section", To, [
      e.createElementVNode("div", Io, [
        e.createElementVNode("div", Mo, [
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: i.value === "topic" }),
            "aria-selected": i.value === "topic",
            "data-test": "mm-minutes-topic",
            onClick: ee[0] || (ee[0] = (Z) => i.value = "topic")
          }, e.toDisplayString(A.$t("按议题")), 11, Ao),
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: i.value === "timeline" }),
            "aria-selected": i.value === "timeline",
            "data-test": "mm-minutes-timeline",
            onClick: ee[1] || (ee[1] = (Z) => i.value = "timeline")
          }, e.toDisplayString(A.$t("按时间线")), 11, zo)
        ]),
        T.value > 0 ? (e.openBlock(), e.createElementBlock("div", Lo, [
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: a.value === "mine" }),
            "aria-selected": a.value === "mine",
            "data-test": "mm-minutes-mine",
            onClick: ee[2] || (ee[2] = (Z) => a.value = "mine")
          }, e.toDisplayString(A.$t("我的发言 {n}", { n: T.value })), 11, jo),
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: a.value === "all" }),
            "aria-selected": a.value === "all",
            "data-test": "mm-minutes-all",
            onClick: ee[3] || (ee[3] = (Z) => a.value = "all")
          }, e.toDisplayString(A.$t("全部发言")), 11, Fo)
        ])) : e.createCommentVNode("v-if", !0),
        e.createElementVNode(
          "span",
          Po,
          e.toDisplayString(C.value),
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
        v.value ? (e.openBlock(), e.createElementBlock("button", {
          key: 1,
          type: "button",
          class: "ss-btn sm",
          disabled: s.value,
          "data-test": "mm-minutes-export-audio",
          onClick: K
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(s.value ? "ri-loader-4-line spin" : "ri-download-2-line")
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
        ], 8, Uo)) : e.createCommentVNode("v-if", !0)
      ]),
      $.value.segments.length ? i.value === "topic" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createCommentVNode(" 按议题 "),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(V.value, (Z) => (e.openBlock(), e.createElementBlock("div", {
              key: Z.id,
              class: e.normalizeClass(["mm-topic", { open: oe(Z.id) }]),
              "data-test": `mm-topic-${Z.id}`
            }, [
              e.createElementVNode("button", {
                type: "button",
                class: "mm-topic__head",
                "aria-expanded": oe(Z.id),
                onClick: (Q) => Ne(Z.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(oe(Z.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(Z.id === "__rest" ? Z.title : A.$t("议题{n} · {title}", { n: e.unref(hl)(Z.origIndex), title: Z.title })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("small", null, [
                  e.createTextVNode(
                    e.toDisplayString(A.$t("{n} 段", { n: Z.segmentIds.length })),
                    1
                    /* TEXT */
                  ),
                  !oe(Z.id) && Z.speakers.length ? (e.openBlock(), e.createElementBlock(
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
              ], 8, qo),
              oe(Z.id) ? (e.openBlock(), e.createElementBlock("div", Ko, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(Z.segmentIds, (Q) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: Q },
                    [
                      a.value === "mine" && ve(Q).length ? (e.openBlock(), e.createElementBlock("div", {
                        key: 0,
                        class: "mm-ctx",
                        "data-test": `mm-ctx-${Q}`
                      }, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "mm-ctx__btn",
                          "aria-expanded": R(Q),
                          "data-test": `mm-ctx-toggle-${Q}`,
                          onClick: (pe) => z(Q)
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(R(Q) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(R(Q) ? A.$t("收起前情（{n} 条上文）", { n: ve(Q).length }) : A.$t("展开前情（{n} 条上文）", { n: ve(Q).length })),
                            1
                            /* TEXT */
                          )
                        ], 8, Wo),
                        R(Q) ? (e.openBlock(), e.createElementBlock("div", {
                          key: 0,
                          class: "mm-ctx__list",
                          "data-test": `mm-ctx-list-${Q}`
                        }, [
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(ve(Q), (pe) => (e.openBlock(), e.createElementBlock("div", {
                              key: pe.id,
                              class: "mm-ctx__item",
                              "data-test": `mm-ctx-seg-${pe.id}`
                            }, [
                              e.createElementVNode(
                                "span",
                                {
                                  class: "mm-av xs",
                                  style: e.normalizeStyle({ background: e.unref(fe)(P(pe.id)).color })
                                },
                                e.toDisplayString(e.unref(fe)(P(pe.id)).text),
                                5
                                /* TEXT, STYLE */
                              ),
                              e.createElementVNode("div", Jo, [
                                e.createElementVNode("div", Qo, [
                                  e.createElementVNode(
                                    "span",
                                    Zo,
                                    e.toDisplayString(P(pe.id)),
                                    1
                                    /* TEXT */
                                  ),
                                  v.value ? (e.openBlock(), e.createElementBlock("button", {
                                    key: 0,
                                    type: "button",
                                    class: e.normalizeClass(["mm-play", { on: ue.value === pe.id }]),
                                    title: ue.value === pe.id ? A.$t("暂停") : A.$t("播放这段原声"),
                                    "data-test": `mm-ctx-play-${pe.id}`,
                                    onClick: (wt) => F(pe.id)
                                  }, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass(Ue(pe.id))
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
                                  ], 10, Xo)) : (e.openBlock(), e.createElementBlock(
                                    "time",
                                    xo,
                                    e.toDisplayString(e.unref(De)(pe.start)),
                                    1
                                    /* TEXT */
                                  ))
                                ]),
                                e.createElementVNode(
                                  "p",
                                  es,
                                  e.toDisplayString(pe.text),
                                  1
                                  /* TEXT */
                                )
                              ])
                            ], 8, Yo))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ], 8, Go)) : e.createCommentVNode("v-if", !0)
                      ], 8, Ho)) : e.createCommentVNode("v-if", !0),
                      w.value.get(Q) ? (e.openBlock(), e.createElementBlock(
                        "div",
                        e.mergeProps({
                          key: 1,
                          ref_for: !0
                        }, S(Q)),
                        [
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(fe)(P(Q)).color })
                            },
                            e.toDisplayString(e.unref(fe)(P(Q)).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode("div", ts, [
                            e.createElementVNode("div", ls, [
                              e.createElementVNode(
                                "span",
                                ns,
                                e.toDisplayString(P(Q)),
                                1
                                /* TEXT */
                              ),
                              q(Q) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                as,
                                e.toDisplayString(q(Q)),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              v.value ? (e.openBlock(), e.createElementBlock("button", {
                                key: 1,
                                type: "button",
                                class: e.normalizeClass(["mm-play", { on: ue.value === Q }]),
                                title: ue.value === Q ? A.$t("暂停") : A.$t("播放这段原声"),
                                "data-test": `mm-seg-play-${Q}`,
                                onClick: (pe) => F(Q)
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(Ue(Q))
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createElementVNode(
                                  "time",
                                  null,
                                  e.toDisplayString(e.unref(De)(w.value.get(Q).start)),
                                  1
                                  /* TEXT */
                                )
                              ], 10, os)) : (e.openBlock(), e.createElementBlock(
                                "time",
                                ss,
                                e.toDisplayString(e.unref(De)(w.value.get(Q).start)),
                                1
                                /* TEXT */
                              )),
                              ye(Q) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                rs,
                                e.toDisplayString(A.$t("本人")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              w.value.get(Q).originalText !== void 0 && w.value.get(Q).originalText !== w.value.get(Q).text ? (e.openBlock(), e.createElementBlock("span", {
                                key: 4,
                                class: "mm-mini",
                                title: A.$t("原文：{t}", { t: w.value.get(Q).originalText || "" })
                              }, e.toDisplayString(A.$t("已修改")), 9, is)) : e.createCommentVNode("v-if", !0),
                              w.value.get(Q).originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                                key: 5,
                                class: "mm-mini",
                                title: A.$t("识别时是 {l}", { l: w.value.get(Q).originalSpeakerLabel })
                              }, e.toDisplayString(A.$t("已改发言人")), 9, cs)) : e.createCommentVNode("v-if", !0),
                              w.value.get(Q).disputed ? (e.openBlock(), e.createElementBlock("span", {
                                key: 6,
                                class: "mm-mini warn",
                                title: w.value.get(Q).disputed.note || "",
                                "data-test": `mm-seg-disputed-${Q}`
                              }, e.toDisplayString(A.$t("发言人说不是本人")), 9, ds)) : e.createCommentVNode("v-if", !0)
                            ]),
                            b.value === Q && ae.value ? (e.openBlock(), e.createBlock(Lt, {
                              key: 0,
                              detail: n.detail,
                              "segment-id": Q,
                              onDone: ke
                            }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                            y.value === Q && o(Q) ? (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              { key: 1 },
                              [
                                e.withDirectives(e.createElementVNode("textarea", {
                                  "onUpdate:modelValue": ee[4] || (ee[4] = (pe) => k.value = pe),
                                  class: "mm-seg__edit",
                                  rows: "3",
                                  "data-test": `mm-seg-edit-${Q}`
                                }, null, 8, ms), [
                                  [e.vModelText, k.value]
                                ]),
                                e.createElementVNode("div", us, [
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "ss-btn sm primary",
                                    disabled: p.value || !k.value.trim(),
                                    "data-test": `mm-seg-save-${Q}`,
                                    onClick: (pe) => M(Q)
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
                                      e.toDisplayString(A.$t("保存")),
                                      1
                                      /* TEXT */
                                    )
                                  ], 8, ps),
                                  e.createElementVNode(
                                    "button",
                                    {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: ee[5] || (ee[5] = (pe) => y.value = "")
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
                              vs,
                              e.toDisplayString(w.value.get(Q).text),
                              1
                              /* TEXT */
                            )),
                            d.value === Q && h(Q) ? (e.openBlock(), e.createElementBlock("div", ks, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": ee[6] || (ee[6] = (pe) => E.value = pe),
                                type: "text",
                                placeholder: A.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                                "data-test": `mm-seg-return-note-${Q}`
                              }, null, 8, gs), [
                                [e.vModelText, E.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm danger",
                                disabled: p.value,
                                "data-test": `mm-seg-return-ok-${Q}`,
                                onClick: (pe) => Ve(Q)
                              }, e.toDisplayString(A.$t("确认退回")), 9, ys),
                              e.createElementVNode(
                                "button",
                                {
                                  type: "button",
                                  class: "ss-link",
                                  onClick: ee[7] || (ee[7] = (pe) => d.value = "")
                                },
                                e.toDisplayString(A.$t("取消")),
                                1
                                /* TEXT */
                              )
                            ])) : e.createCommentVNode("v-if", !0)
                          ]),
                          y.value !== Q && d.value !== Q && b.value !== Q && re(Q) ? (e.openBlock(), e.createElementBlock("div", fs, [
                            X(Q) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-keep-${Q}`,
                              onClick: (pe) => se(Q)
                            }, [
                              ee[13] || (ee[13] = e.createElementVNode(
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
                            ], 8, Ns)) : e.createCommentVNode("v-if", !0),
                            ae.value ? (e.openBlock(), e.createElementBlock("button", {
                              key: 1,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-move-${Q}`,
                              onClick: (pe) => Y(Q)
                            }, [
                              ee[14] || (ee[14] = e.createElementVNode(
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
                            ], 8, Es)) : e.createCommentVNode("v-if", !0),
                            o(Q) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 2,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-modify-${Q}`,
                              onClick: (pe) => be(Q)
                            }, [
                              ee[15] || (ee[15] = e.createElementVNode(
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
                            ], 8, Vs)) : e.createCommentVNode("v-if", !0),
                            U(Q) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 3,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-dispute-${Q}`,
                              onClick: (pe) => G(Q)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(ne(Q) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(ne(Q) ? A.$t("撤回「不是我」") : A.$t("这段不是我")),
                                1
                                /* TEXT */
                              )
                            ], 8, $s)) : e.createCommentVNode("v-if", !0),
                            h(Q) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 4,
                              type: "button",
                              class: "mm-op danger",
                              "data-test": `mm-seg-return-${Q}`,
                              onClick: (pe) => He(Q)
                            }, e.toDisplayString(A.$t("退回给发言人")), 9, bs)) : e.createCommentVNode("v-if", !0)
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
            ], 10, Ro))),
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
          e.createElementVNode("div", hs, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(_.value, (Z) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: Z.id
                },
                [
                  a.value === "mine" && ve(Z.id).length ? (e.openBlock(), e.createElementBlock("div", {
                    key: 0,
                    class: "mm-ctx",
                    "data-test": `mm-ctx-${Z.id}`
                  }, [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "mm-ctx__btn",
                      "aria-expanded": R(Z.id),
                      "data-test": `mm-ctx-toggle-${Z.id}`,
                      onClick: (Q) => z(Z.id)
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(R(Z.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(R(Z.id) ? A.$t("收起前情（{n} 条上文）", { n: ve(Z.id).length }) : A.$t("展开前情（{n} 条上文）", { n: ve(Z.id).length })),
                        1
                        /* TEXT */
                      )
                    ], 8, Bs),
                    R(Z.id) ? (e.openBlock(), e.createElementBlock("div", {
                      key: 0,
                      class: "mm-ctx__list",
                      "data-test": `mm-ctx-list-${Z.id}`
                    }, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(ve(Z.id), (Q) => (e.openBlock(), e.createElementBlock("div", {
                          key: Q.id,
                          class: "mm-ctx__item",
                          "data-test": `mm-ctx-seg-${Q.id}`
                        }, [
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av xs",
                              style: e.normalizeStyle({ background: e.unref(fe)(P(Q.id)).color })
                            },
                            e.toDisplayString(e.unref(fe)(P(Q.id)).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode("div", ws, [
                            e.createElementVNode("div", Cs, [
                              e.createElementVNode(
                                "span",
                                Ts,
                                e.toDisplayString(P(Q.id)),
                                1
                                /* TEXT */
                              ),
                              v.value ? (e.openBlock(), e.createElementBlock("button", {
                                key: 0,
                                type: "button",
                                class: e.normalizeClass(["mm-play", { on: ue.value === Q.id }]),
                                title: ue.value === Q.id ? A.$t("暂停") : A.$t("播放这段原声"),
                                "data-test": `mm-ctx-play-${Q.id}`,
                                onClick: (pe) => F(Q.id)
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(Ue(Q.id))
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
                              ], 10, Is)) : (e.openBlock(), e.createElementBlock(
                                "time",
                                Ms,
                                e.toDisplayString(e.unref(De)(Q.start)),
                                1
                                /* TEXT */
                              ))
                            ]),
                            e.createElementVNode(
                              "p",
                              As,
                              e.toDisplayString(Q.text),
                              1
                              /* TEXT */
                            )
                          ])
                        ], 8, Ds))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ], 8, Ss)) : e.createCommentVNode("v-if", !0)
                  ], 8, _s)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode(
                    "div",
                    e.mergeProps({ ref_for: !0 }, S(Z.id)),
                    [
                      e.createElementVNode(
                        "span",
                        {
                          class: "mm-av",
                          style: e.normalizeStyle({ background: e.unref(fe)(P(Z.id)).color })
                        },
                        e.toDisplayString(e.unref(fe)(P(Z.id)).text),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode("div", zs, [
                        e.createElementVNode("div", Ls, [
                          e.createElementVNode(
                            "span",
                            js,
                            e.toDisplayString(P(Z.id)),
                            1
                            /* TEXT */
                          ),
                          q(Z.id) ? (e.openBlock(), e.createElementBlock(
                            "span",
                            Fs,
                            e.toDisplayString(q(Z.id)),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          v.value ? (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: e.normalizeClass(["mm-play", { on: ue.value === Z.id }]),
                            title: ue.value === Z.id ? A.$t("暂停") : A.$t("播放这段原声"),
                            "data-test": `mm-seg-play-${Z.id}`,
                            onClick: (Q) => F(Z.id)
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
                              e.toDisplayString(e.unref(De)(Z.start)),
                              1
                              /* TEXT */
                            )
                          ], 10, Ps)) : (e.openBlock(), e.createElementBlock(
                            "time",
                            Us,
                            e.toDisplayString(e.unref(De)(Z.start)),
                            1
                            /* TEXT */
                          )),
                          ye(Z.id) ? (e.openBlock(), e.createElementBlock(
                            "span",
                            Os,
                            e.toDisplayString(A.$t("本人")),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          Z.originalText !== void 0 && Z.originalText !== Z.text ? (e.openBlock(), e.createElementBlock("span", {
                            key: 4,
                            class: "mm-mini",
                            title: A.$t("原文：{t}", { t: Z.originalText || "" })
                          }, e.toDisplayString(A.$t("已修改")), 9, Rs)) : e.createCommentVNode("v-if", !0),
                          Z.originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                            key: 5,
                            class: "mm-mini",
                            title: A.$t("识别时是 {l}", { l: Z.originalSpeakerLabel })
                          }, e.toDisplayString(A.$t("已改发言人")), 9, qs)) : e.createCommentVNode("v-if", !0),
                          Z.disputed ? (e.openBlock(), e.createElementBlock("span", {
                            key: 6,
                            class: "mm-mini warn",
                            title: Z.disputed.note || "",
                            "data-test": `mm-seg-disputed-${Z.id}`
                          }, e.toDisplayString(A.$t("发言人说不是本人")), 9, Ks)) : e.createCommentVNode("v-if", !0)
                        ]),
                        b.value === Z.id && ae.value ? (e.openBlock(), e.createBlock(Lt, {
                          key: 0,
                          detail: n.detail,
                          "segment-id": Z.id,
                          onDone: ke
                        }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                        y.value === Z.id && o(Z.id) ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 1 },
                          [
                            e.withDirectives(e.createElementVNode("textarea", {
                              "onUpdate:modelValue": ee[8] || (ee[8] = (Q) => k.value = Q),
                              class: "mm-seg__edit",
                              rows: "3",
                              "data-test": `mm-seg-edit-${Z.id}`
                            }, null, 8, Hs), [
                              [e.vModelText, k.value]
                            ]),
                            e.createElementVNode("div", Ws, [
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm primary",
                                disabled: p.value || !k.value.trim(),
                                "data-test": `mm-seg-save-${Z.id}`,
                                onClick: (Q) => M(Z.id)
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
                                  e.toDisplayString(A.$t("保存")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, Gs),
                              e.createElementVNode(
                                "button",
                                {
                                  type: "button",
                                  class: "ss-link",
                                  onClick: ee[9] || (ee[9] = (Q) => y.value = "")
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
                          Ys,
                          e.toDisplayString(Z.text),
                          1
                          /* TEXT */
                        )),
                        d.value === Z.id && h(Z.id) ? (e.openBlock(), e.createElementBlock("div", Js, [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": ee[10] || (ee[10] = (Q) => E.value = Q),
                            type: "text",
                            placeholder: A.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                            "data-test": `mm-seg-return-note-${Z.id}`
                          }, null, 8, Qs), [
                            [e.vModelText, E.value]
                          ]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm danger",
                            disabled: p.value,
                            "data-test": `mm-seg-return-ok-${Z.id}`,
                            onClick: (Q) => Ve(Z.id)
                          }, e.toDisplayString(A.$t("确认退回")), 9, Zs),
                          e.createElementVNode(
                            "button",
                            {
                              type: "button",
                              class: "ss-link",
                              onClick: ee[11] || (ee[11] = (Q) => d.value = "")
                            },
                            e.toDisplayString(A.$t("取消")),
                            1
                            /* TEXT */
                          )
                        ])) : e.createCommentVNode("v-if", !0)
                      ]),
                      y.value !== Z.id && d.value !== Z.id && b.value !== Z.id && re(Z.id) ? (e.openBlock(), e.createElementBlock("div", Xs, [
                        X(Z.id) ? (e.openBlock(), e.createElementBlock("button", {
                          key: 0,
                          type: "button",
                          class: "mm-op",
                          "data-test": `mm-seg-keep-${Z.id}`,
                          onClick: (Q) => se(Z.id)
                        }, [
                          ee[16] || (ee[16] = e.createElementVNode(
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
                        ], 8, xs)) : e.createCommentVNode("v-if", !0),
                        ae.value ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "mm-op",
                          "data-test": `mm-seg-move-${Z.id}`,
                          onClick: (Q) => Y(Z.id)
                        }, [
                          ee[17] || (ee[17] = e.createElementVNode(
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
                        ], 8, er)) : e.createCommentVNode("v-if", !0),
                        o(Z.id) ? (e.openBlock(), e.createElementBlock("button", {
                          key: 2,
                          type: "button",
                          class: "mm-op",
                          "data-test": `mm-seg-modify-${Z.id}`,
                          onClick: (Q) => be(Z.id)
                        }, [
                          ee[18] || (ee[18] = e.createElementVNode(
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
                        ], 8, tr)) : e.createCommentVNode("v-if", !0),
                        U(Z.id) ? (e.openBlock(), e.createElementBlock("button", {
                          key: 3,
                          type: "button",
                          class: "mm-op",
                          "data-test": `mm-seg-dispute-${Z.id}`,
                          onClick: (Q) => G(Z.id)
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(ne(Z.id) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createTextVNode(
                            e.toDisplayString(ne(Z.id) ? A.$t("撤回「不是我」") : A.$t("这段不是我")),
                            1
                            /* TEXT */
                          )
                        ], 8, lr)) : e.createCommentVNode("v-if", !0),
                        h(Z.id) ? (e.openBlock(), e.createElementBlock("button", {
                          key: 4,
                          type: "button",
                          class: "mm-op danger",
                          "data-test": `mm-seg-return-${Z.id}`,
                          onClick: (Q) => He(Z.id)
                        }, e.toDisplayString(A.$t("退回给发言人")), 9, nr)) : e.createCommentVNode("v-if", !0)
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
        Oo,
        e.toDisplayString(A.$t("还没有纪要内容：上传会议文件、处理完成后在这里按议题整理")),
        1
        /* TEXT */
      )),
      f.value ? (e.openBlock(), e.createElementBlock("p", ar, [
        ee[19] || (ee[19] = e.createElementVNode(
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
}), sr = /* @__PURE__ */ de(or, [["__scopeId", "data-v-19373feb"]]), vt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/markdown.ts"];
if (!vt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/markdown.ts");
vt.default;
const rr = {
  class: "mm-plan",
  "data-test": "mm-plan"
}, ir = {
  key: 0,
  class: "mm-plan__empty"
}, cr = { class: "mm-plan__head" }, dr = { class: "ss-muted" }, mr = {
  key: 0,
  class: "ss-chip ok"
}, ur = {
  key: 0,
  class: "mm-plan__owner",
  "data-test": "mm-plan-owner"
}, pr = ["disabled"], vr = {
  key: 1,
  class: "ss-note"
}, kr = {
  key: 2,
  class: "ss-note"
}, gr = { class: "mm-plan__summary" }, yr = { class: "mm-plan__sumhead" }, fr = ["innerHTML"], Nr = {
  key: 2,
  class: "ss-muted"
}, Er = { class: "mm-plan__sumhead" }, Vr = { class: "ss-muted" }, $r = { class: "ss-table-wrap" }, br = {
  key: 0,
  class: "c-del"
}, hr = { key: 0 }, _r = ["data-test"], Br = { class: "num" }, Sr = ["onUpdate:modelValue"], Dr = { value: "" }, wr = ["value"], Cr = { key: 1 }, Tr = { class: "wrap" }, Ir = ["onUpdate:modelValue", "placeholder"], Mr = { key: 1 }, Ar = {
  key: 2,
  class: "mm-plan__from"
}, zr = { class: "wrap" }, Lr = ["onUpdate:modelValue", "placeholder"], jr = { key: 1 }, Fr = ["onUpdate:modelValue", "data-test"], Pr = { key: 1 }, Ur = {
  key: 2,
  class: "mm-plan__warn"
}, Or = { class: "mm-plan__to" }, Rr = {
  key: 0,
  class: "mm-plan__warn"
}, qr = { key: 0 }, Kr = ["title"], Hr = { key: 2 }, Wr = { key: 0 }, Gr = ["title", "onClick"], Yr = { key: 0 }, Jr = ["colspan"], Qr = {
  key: 3,
  class: "mm-plan__problems"
}, Zr = {
  key: 4,
  class: "ss-actions"
}, Xr = ["disabled"], xr = ["disabled"], ei = ["disabled"], ti = {
  key: 2,
  class: "ss-note danger"
}, li = /* @__PURE__ */ e.defineComponent({
  __name: "PlanPanel",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(n, { emit: u }) {
    const l = n, m = u, N = $e.useNotificationStore(), r = e.ref({ depts: [], people: [] }), i = e.ref([]), a = e.ref(""), c = e.ref(!1), g = e.ref(!1), y = e.ref(!1), k = e.ref([]), d = e.ref(""), E = e.ref(""), b = it(Date.now()), p = e.computed(() => l.detail.meeting), s = e.computed(() => p.value.plan), f = e.computed(() => p.value.status === "plan_confirm" && l.detail.my.isPlanOwner), $ = e.computed(() => l.detail.my.isHost && (p.value.status === "pending_owner" || p.value.status === "plan_confirm"));
    function D(P) {
      return l.detail.names[P]?.name || r.value.people.find((q) => q.id === P)?.name || P;
    }
    function w(P) {
      return r.value.depts.find((q) => q.id === P)?.name || P || "-";
    }
    function L(P) {
      const q = r.value.depts.find((U) => U.id === P)?.leaderIds?.[0], te = q ? r.value.people.find((U) => U.id === q) : void 0;
      return te && !te.left ? te.name : "";
    }
    function I(P) {
      return P ? r.value.people.filter((q) => q.deptId === P && !q.left).map((q) => q.id) : [];
    }
    function J(P) {
      return P.assigneeId ? D(P.assigneeId) : L(P.deptId);
    }
    function T(P, q) {
      q ? P.assigneeId = q : delete P.assigneeId, c.value = !0;
    }
    function j(P) {
      return P ? p.value.decisions.findIndex((q) => q.id === P) + 1 : 0;
    }
    function V() {
      i.value = (s.value?.items || []).map((P) => ({ ...P })), a.value = s.value?.summary || "", c.value = !1, g.value = !1, y.value = !1;
    }
    e.watch(s, () => {
      c.value || V();
    }, { immediate: !0, deep: !0 });
    const _ = e.computed(() => {
      const P = s.value;
      return P ? P.ownerIds?.length ? P.ownerIds : P.ownerId ? [P.ownerId] : [] : [];
    }), O = e.computed(() => _.value.map((P) => D(P)).filter(Boolean).join(t.t("、"))), ae = e.computed(() => k.value.length === _.value.length && k.value.every((P) => _.value.includes(P)));
    e.watch(() => _.value.join(","), () => {
      k.value = [..._.value];
    }, { immediate: !0 });
    const ie = e.computed(() => {
      const P = [];
      return i.value.length || P.push(t.t("至少保留一项任务")), i.value.forEach((q, te) => {
        const U = te + 1;
        q.deptId || P.push(t.t("第 {n} 项没有选责任部门", { n: U })), q.title.trim() || P.push(t.t("第 {n} 项没有填执行事项", { n: U })), /^\d{4}-\d{2}-\d{2}$/.test(q.due || "") || P.push(t.t("第 {n} 项没有设完成时间", { n: U })), q.deptId && !q.assigneeId && r.value.depts.length && !L(q.deptId) && P.push(t.t("第 {n} 项的部门没有负责人，请在「下发给」里选人", { n: U }));
      }), P;
    });
    function W() {
      i.value.push({ id: `new-${Date.now().toString(36)}-${i.value.length}`, deptId: "", title: "", standard: "", due: "" }), c.value = !0;
    }
    function B(P) {
      i.value.splice(P, 1), c.value = !0;
    }
    async function v() {
      if (!(!k.value.length || d.value)) {
        d.value = "owner", E.value = "";
        try {
          const P = [...k.value];
          await x("meeting.plan.owner", { id: p.value.id, ownerIds: P }), N.success(t.t("已指定 {name} 为任务负责人，已通知确认方案", { name: P.map((q) => D(q)).join(t.t("、")) })), m("changed");
        } catch (P) {
          E.value = le.errorMessage(P);
        } finally {
          d.value = "";
        }
      }
    }
    async function C(P = !1) {
      if (y.value = !0, ie.value.length)
        return E.value = t.t("还有没填完的任务，先补齐再保存"), !1;
      d.value = "save", E.value = "";
      try {
        return await x("meeting.plan.save", { id: p.value.id, items: i.value.map((q) => ({ ...q, title: q.title.trim(), standard: q.standard.trim() })), summary: a.value }), c.value = !1, g.value = !1, P || N.success(t.t("方案已保存")), m("changed"), !0;
      } catch (q) {
        return E.value = le.errorMessage(q), !1;
      } finally {
        d.value = "";
      }
    }
    async function H() {
      if (y.value = !0, ie.value.length) {
        E.value = t.t("还有没填完的任务，先补齐再确认");
        return;
      }
      if (window.confirm(t.t("确认后将生成 {n} 项任务，按「下发给」一栏下发，方案不能再改。确定？", { n: i.value.length })) && !(c.value && !await C(!0))) {
        d.value = "confirm", E.value = "";
        try {
          await x("meeting.plan.confirm", { id: p.value.id }), N.success(t.t("方案已确认，任务已下发")), m("changed");
        } catch (P) {
          E.value = le.errorMessage(P);
        } finally {
          d.value = "";
        }
      }
    }
    return e.onMounted(async () => {
      try {
        r.value = await Re();
      } catch (P) {
        E.value = le.errorMessage(P);
      }
    }), (P, q) => (e.openBlock(), e.createElementBlock("section", rr, [
      s.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("header", cr, [
            e.createElementVNode(
              "h4",
              null,
              e.toDisplayString(P.$t("AI 执行方案")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              dr,
              e.toDisplayString(P.$t("生成于 {t}", { t: e.unref(Ae)(s.value.generatedAt) })),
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
                class: e.normalizeClass(["ss-chip", _.value.length ? "brand" : "warn"]),
                "data-test": "mm-plan-owner-chip"
              },
              e.toDisplayString(_.value.length ? P.$t("任务负责人：{name}", { name: O.value }) : P.$t("还没有指定任务负责人")),
              3
              /* TEXT, CLASS */
            ),
            s.value.confirmedAt ? (e.openBlock(), e.createElementBlock(
              "span",
              mr,
              e.toDisplayString(P.$t("{t} 已确认", { t: e.unref(Ae)(s.value.confirmedAt) })),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createCommentVNode(" 主持人指定任务负责人 "),
          $.value ? (e.openBlock(), e.createElementBlock("div", ur, [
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
              e.toDisplayString(p.value.status === "pending_owner" ? P.$t("指定任务负责人（可多选）：其中任何一位都能确认方案，确认后按部门下发给各部门负责人") : P.$t("更换任务负责人（可多选）")),
              1
              /* TEXT */
            ),
            e.createVNode(nt, {
              values: k.value,
              "onUpdate:values": q[0] || (q[0] = (te) => k.value = te),
              multiple: "",
              max: 10,
              class: "mm-plan__owner-pick",
              people: r.value,
              "aria-label": P.$t("任务负责人"),
              "data-test": "mm-plan-owner-select"
            }, null, 8, ["values", "people", "aria-label"]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !k.value.length || ae.value || !!d.value,
              "data-test": "mm-plan-owner-save",
              onClick: v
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
                e.toDisplayString(P.$t("指定")),
                1
                /* TEXT */
              )
            ], 8, pr)
          ])) : p.value.status === "pending_owner" ? (e.openBlock(), e.createElementBlock("p", vr, [
            q[11] || (q[11] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(P.$t("等待主持人 {name} 指定任务负责人", { name: D(p.value.hostId) })),
              1
              /* TEXT */
            )
          ])) : p.value.status === "plan_confirm" && !n.detail.my.isPlanOwner ? (e.openBlock(), e.createElementBlock("p", kr, [
            q[12] || (q[12] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(P.$t("等待任务负责人 {name} 确认方案", { name: O.value })),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 方案概述 "),
          e.createElementVNode("div", gr, [
            e.createElementVNode("div", yr, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(P.$t("方案概述")),
                1
                /* TEXT */
              ),
              f.value && !g.value ? (e.openBlock(), e.createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: "ss-link",
                  onClick: q[1] || (q[1] = (te) => g.value = !0)
                },
                e.toDisplayString(P.$t("编辑")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            g.value ? e.withDirectives((e.openBlock(), e.createElementBlock(
              "textarea",
              {
                key: 0,
                "onUpdate:modelValue": q[2] || (q[2] = (te) => a.value = te),
                rows: "6",
                class: "mm-plan__textarea",
                onInput: q[3] || (q[3] = (te) => c.value = !0)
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
                  innerHTML: e.unref(vt.renderMarkdown)(a.value)
                }, null, 8, fr)
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              "p",
              Nr,
              e.toDisplayString(P.$t("（没有概述）")),
              1
              /* TEXT */
            ))
          ]),
          e.createCommentVNode(" 任务清单 "),
          e.createElementVNode("div", Er, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(P.$t("任务清单 · {n} 项", { n: i.value.length })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Vr,
              e.toDisplayString(P.$t("每项一个责任部门；「下发给」默认是该部门在通讯录里的第一位负责人，可以改成任何人")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", $r, [
            e.createElementVNode(
              "table",
              {
                class: e.normalizeClass(["ss-table mm-plan__table", { edit: f.value }])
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
                  f.value ? (e.openBlock(), e.createElementBlock("col", br)) : e.createCommentVNode("v-if", !0)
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
                      e.toDisplayString(P.$t("责任部门")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(P.$t("执行事项")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(P.$t("交付标准")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(P.$t("完成时间")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(P.$t("下发给")),
                      1
                      /* TEXT */
                    ),
                    f.value ? (e.openBlock(), e.createElementBlock("th", hr)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("tbody", null, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(i.value, (te, U) => (e.openBlock(), e.createElementBlock("tr", {
                      key: te.id,
                      "data-test": `mm-plan-item-${U}`
                    }, [
                      e.createElementVNode(
                        "td",
                        Br,
                        e.toDisplayString(U + 1),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", null, [
                        f.value ? e.withDirectives((e.openBlock(), e.createElementBlock("select", {
                          key: 0,
                          "onUpdate:modelValue": (ne) => te.deptId = ne,
                          onChange: q[4] || (q[4] = (ne) => c.value = !0)
                        }, [
                          e.createElementVNode(
                            "option",
                            Dr,
                            e.toDisplayString(P.$t("选择部门")),
                            1
                            /* TEXT */
                          ),
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(r.value.depts, (ne) => (e.openBlock(), e.createElementBlock("option", {
                              key: ne.id,
                              value: ne.id
                            }, e.toDisplayString(ne.name), 9, wr))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ], 40, Sr)), [
                          [e.vModelSelect, te.deptId]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          Cr,
                          e.toDisplayString(w(te.deptId)),
                          1
                          /* TEXT */
                        ))
                      ]),
                      e.createElementVNode("td", Tr, [
                        f.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (ne) => te.title = ne,
                          type: "text",
                          class: "wide",
                          placeholder: P.$t("执行事项"),
                          onInput: q[5] || (q[5] = (ne) => c.value = !0)
                        }, null, 40, Ir)), [
                          [e.vModelText, te.title]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          Mr,
                          e.toDisplayString(te.title),
                          1
                          /* TEXT */
                        )),
                        j(te.decisionId) ? (e.openBlock(), e.createElementBlock(
                          "small",
                          Ar,
                          e.toDisplayString(P.$t("来自决议 {n}", { n: j(te.decisionId) })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("td", zr, [
                        f.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (ne) => te.standard = ne,
                          type: "text",
                          class: "wide",
                          placeholder: P.$t("交付标准"),
                          onInput: q[6] || (q[6] = (ne) => c.value = !0)
                        }, null, 40, Lr)), [
                          [e.vModelText, te.standard]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          jr,
                          e.toDisplayString(te.standard || "-"),
                          1
                          /* TEXT */
                        ))
                      ]),
                      e.createElementVNode("td", null, [
                        f.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (ne) => te.due = ne,
                          type: "date",
                          "data-test": `mm-plan-due-${U}`,
                          onChange: q[7] || (q[7] = (ne) => c.value = !0)
                        }, null, 40, Fr)), [
                          [e.vModelText, te.due]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          Pr,
                          e.toDisplayString(te.due || "-"),
                          1
                          /* TEXT */
                        )),
                        te.due && te.due < e.unref(b) ? (e.openBlock(), e.createElementBlock(
                          "small",
                          Ur,
                          e.toDisplayString(P.$t("早于今天")),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("td", Or, [
                        f.value ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createCommentVNode(" 不选 = 部门第一负责人（显示在占位里）；部门没设负责人或要交给别人时直接选人 "),
                            e.createVNode(nt, {
                              "model-value": te.assigneeId || "",
                              people: r.value,
                              pinned: I(te.deptId),
                              "pinned-label": P.$t("本部门"),
                              placeholder: L(te.deptId) ? P.$t("默认：{name}", { name: L(te.deptId) }) : P.$t("选择下发给谁"),
                              "aria-label": P.$t("下发给"),
                              clearable: "",
                              "data-test": `mm-plan-to-${U}`,
                              "onUpdate:modelValue": (ne) => T(te, ne)
                            }, null, 8, ["model-value", "people", "pinned", "pinned-label", "placeholder", "aria-label", "data-test", "onUpdate:modelValue"]),
                            te.deptId && !te.assigneeId && !L(te.deptId) && r.value.depts.length ? (e.openBlock(), e.createElementBlock(
                              "small",
                              Rr,
                              e.toDisplayString(P.$t("部门没有负责人，请选人")),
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
                            J(te) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              qr,
                              e.toDisplayString(J(te)),
                              1
                              /* TEXT */
                            )) : te.deptId ? (e.openBlock(), e.createElementBlock("span", {
                              key: 1,
                              class: "mm-plan__warn",
                              title: P.$t("企微通讯录里这个部门没有设置负责人，确认后无法下发")
                            }, e.toDisplayString(P.$t("部门没有负责人")), 9, Kr)) : (e.openBlock(), e.createElementBlock("span", Hr, "-"))
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ]),
                      f.value ? (e.openBlock(), e.createElementBlock("td", Wr, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link mm-plan__del",
                          title: P.$t("删除这项任务"),
                          onClick: (ne) => B(U)
                        }, [...q[20] || (q[20] = [
                          e.createElementVNode(
                            "i",
                            { class: "ri-delete-bin-line" },
                            null,
                            -1
                            /* CACHED */
                          )
                        ])], 8, Gr)
                      ])) : e.createCommentVNode("v-if", !0)
                    ], 8, _r))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  i.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", Yr, [
                    e.createElementVNode("td", {
                      colspan: f.value ? 7 : 6,
                      class: "mm-plan__none"
                    }, e.toDisplayString(P.$t("AI 没有从决议里拆出任务")), 9, Jr)
                  ]))
                ])
              ],
              2
              /* CLASS */
            )
          ]),
          f.value && ie.value.length && y.value ? (e.openBlock(), e.createElementBlock("ul", Qr, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(ie.value, (te) => (e.openBlock(), e.createElementBlock(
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
          f.value ? (e.openBlock(), e.createElementBlock("div", Zr, [
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm",
              "data-test": "mm-plan-add",
              onClick: W
            }, [
              q[21] || (q[21] = e.createElementVNode(
                "i",
                { class: "ri-add-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(P.$t("添加任务")),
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
              disabled: !!d.value,
              "data-test": "mm-plan-save",
              onClick: q[8] || (q[8] = (te) => C())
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
                e.toDisplayString(P.$t("保存修改")),
                1
                /* TEXT */
              )
            ], 8, Xr)) : e.createCommentVNode("v-if", !0),
            c.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-link",
              disabled: !!d.value,
              onClick: V
            }, e.toDisplayString(P.$t("放弃修改")), 9, xr)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: !!d.value,
              "data-test": "mm-plan-confirm",
              onClick: H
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
                e.toDisplayString(P.$t("确认方案并下发")),
                1
                /* TEXT */
              )
            ], 8, ei)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        ir,
        e.toDisplayString(P.$t("纪要定稿后，主持人选择「生成任务」，AI 会在这里按决议事项生成执行方案和任务清单。")),
        1
        /* TEXT */
      )),
      E.value ? (e.openBlock(), e.createElementBlock("p", ti, [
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
}), ni = /* @__PURE__ */ de(li, [["__scopeId", "data-v-63ed3326"]]);
function Ke(n) {
  return !!n.objection && n.objection.stage !== "resolved";
}
function ai(n) {
  if (Ke(n)) {
    const u = n.objection.stage;
    if (u === "review") return t.t("待复核");
    if (u === "dept_reply") return t.t("待部门回应");
    if (u === "arbitration") return t.t("待裁决");
  }
  return et[n.status] ?? n.status;
}
function oi(n) {
  return Ke(n) ? Kt(n.objection) : et[n.status] ?? n.status;
}
function Yt(n) {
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
function si(n) {
  return n.status === "done" || n.status === "cancelled" ? "done" : n.status === "to_accept" || Ke(n) ? "action" : "doing";
}
function jt(n) {
  const u = (l) => l.status === "done" || l.status === "cancelled" ? 1 : 0;
  return [...n].sort((l, m) => u(l) - u(m) || +!!m.overdue - +!!l.overdue || String(l.due || "9999").localeCompare(String(m.due || "9999")) || String(l.title).localeCompare(String(m.title)));
}
function ri(n, u) {
  if (u === "status")
    return [
      { key: "action", title: t.t("需要处理") },
      { key: "doing", title: t.t("进行中") },
      { key: "done", title: t.t("已完成") }
    ].map((N) => ({ key: N.key, title: N.title, tasks: jt(n.filter((r) => si(r) === N.key)), collapsedByDefault: N.key === "done" })).filter((N) => N.tasks.length > 0);
  const l = /* @__PURE__ */ new Map();
  for (const m of n) {
    const N = u === "project" ? m.projectId : m.deptId, r = (u === "project" ? m.projectName : m.deptName) || t.t("未分类"), i = l.get(N) ?? { title: r, tasks: [] };
    i.tasks.push(m), l.set(N, i);
  }
  return [...l.entries()].map(([m, N]) => ({ key: m, title: N.title, tasks: jt(N.tasks), collapsedByDefault: !1 })).sort((m, N) => m.title.localeCompare(N.title, "zh-CN"));
}
function ii(n, u) {
  const l = u.trim().toLowerCase();
  return l ? n.filter((m) => [m.title, m.meetingTitle, m.deptName, m.assigneeName, m.ownerName, m.projectName, m.standard].some((N) => String(N || "").toLowerCase().includes(l))) : n;
}
function Le(n) {
  const u = Number(n);
  return Number.isFinite(u) ? Math.max(0, Math.min(100, Math.round(u))) : 0;
}
function Bt(n, u) {
  return u > 0 ? Le(n / u * 100) : 0;
}
const Ce = (n) => String(n).padStart(2, "0");
function je(n, u = !1) {
  if (!n) return "—";
  const l = new Date(n), m = `${l.getFullYear()}-${Ce(l.getMonth() + 1)}-${Ce(l.getDate())} ${Ce(l.getHours())}:${Ce(l.getMinutes())}`;
  return u ? `${m}:${Ce(l.getSeconds())}` : m;
}
function xe(n) {
  if (!n) return "";
  const u = new Date(n);
  return `${Ce(u.getMonth() + 1)}-${Ce(u.getDate())} ${Ce(u.getHours())}:${Ce(u.getMinutes())}`;
}
function Vt(n) {
  if (!n) return "";
  const u = new Date(n);
  return `${Ce(u.getMonth() + 1)}-${Ce(u.getDate())}`;
}
function ci(n = Date.now()) {
  const u = new Date(n);
  return `${u.getFullYear()}-${Ce(u.getMonth() + 1)}-${Ce(u.getDate())}`;
}
function $t(n, u, l = "") {
  if (!u) return l;
  const m = n?.[u];
  return m ? typeof m == "string" ? m : m.name || l || u : l || u;
}
const di = /* @__PURE__ */ new Set([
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
function mi(n) {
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
function ui(n) {
  return (n ?? []).filter((u) => di.has(u.action)).sort((u, l) => l.at - u.at);
}
function pi(n) {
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
function vi(n, u) {
  const l = {}, m = n.title.trim(), N = n.standard.trim(), r = n.due.trim();
  return m && m !== u.title && (l.title = m), N && N !== u.standard && (l.standard = N), r && r !== u.due && (l.due = r), Object.keys(l).length ? l : void 0;
}
function ki(n) {
  return { title: n.title, standard: n.standard, due: n.objection?.suggestedDue || n.due };
}
function gi(n, u) {
  return u?.review || u?.reply || u?.escalate || u?.arbitrate || Ke(n) ? "objection" : "detail";
}
function yi(n, u, l, m = {}) {
  return u ? m.arbitrate ? t.t("项目负责人") : m.review ? t.t("任务负责人") : m.accept || m.object || m.progress || m.complete || m.change || m.reply || m.escalate || n.assigneeId === u ? t.t("部门负责人") : (n.ownerIds?.length ? n.ownerIds : [n.ownerId]).includes(u) ? t.t("任务负责人") : l && l === u ? t.t("项目负责人") : t.t("项目成员") : "";
}
function fi(n, u) {
  return !n || !u ? "" : n.ownerId === u ? t.t("项目负责人") : n.memberIds.includes(u) ? t.t("项目成员") : "";
}
const Jt = ["active", "closing", "archived"];
function Ni(n) {
  const u = Jt.indexOf(n);
  return u < 0 ? 0 : u;
}
function Ei(n) {
  return n === "active" ? "brand" : n === "closing" ? "warn" : "muted";
}
function Oe(n, u = [], l = {}) {
  if (n.kind === "objection") {
    const r = u.find((i) => i.id === n.id)?.objection?.stage === "arbitration" && l.canArbitrate ? t.t("去裁决") : t.t("去处理");
    return { chip: t.t("异议"), tone: "warn", action: r, link: { kind: "task", id: n.id } };
  }
  if (n.kind === "meeting") return { chip: t.t("会议"), tone: "brand", action: t.t("查看"), link: { kind: "meeting", id: n.id } };
  const m = u.find((N) => N.id === n.id)?.overdue;
  return { chip: m ? t.t("逾期") : t.t("未完成"), tone: m ? "bad" : "", action: t.t("查看"), link: { kind: "task", id: n.id } };
}
function Ft(n) {
  const u = n ?? [], l = new Set(u.filter((m) => m.kind === "objection").map((m) => m.id));
  return u.filter((m) => !(m.kind === "task" && l.has(m.id)));
}
function Vi(n) {
  return n ? n.kind === "project" ? { projectId: n.id, tab: "overview" } : n.kind === "project_summary" ? { projectId: n.id, tab: "summary" } : n.kind === "report" ? n.anchor ? { projectId: n.id, reportId: n.anchor, tab: "reports" } : { projectId: n.id, reportId: n.id, tab: "reports" } : null : null;
}
function Qt(n, u, l) {
  const m = Math.max(1, Math.ceil(n.length / l)), N = Math.min(Math.max(1, u), m);
  return { rows: n.slice((N - 1) * l, N * l), page: N, pages: m };
}
function ct(n) {
  if (typeof n == "string") return n;
  if (n && typeof n == "object") {
    const u = n;
    for (const l of ["url", "link", "href"]) if (typeof u[l] == "string") return u[l];
  }
  return "";
}
function St(n, u, l) {
  const m = l.trim().toLowerCase();
  return m ? [n.name, n.title, u].some((N) => String(N || "").toLowerCase().includes(m)) : !0;
}
function Zt(n, u) {
  if (!u.length) return "none";
  const l = u.filter((m) => n.has(m)).length;
  return l === 0 ? "none" : l === u.length ? "all" : "some";
}
function $i(n, u) {
  const l = new Set(n);
  if (Zt(n, u) === "all") for (const m of u) l.delete(m);
  else for (const m of u) l.add(m);
  return l;
}
function Pt(n, u, l = {}) {
  const m = n.filter((r) => !r.left);
  if (u.size) {
    const r = m.filter((i) => u.has(i.person.id));
    return { mode: "picked", rows: r, collected: r.filter((i) => i.status === "collected").length };
  }
  const N = m.filter((r) => r.status === "missing");
  return !N.length && l.fallbackAll ? { mode: "all", rows: m, collected: m.length } : { mode: "missing", rows: N, collected: 0 };
}
function bi(n, u) {
  const l = [];
  for (const m of n) {
    const N = u(m.speakerLabel), r = l.find((i) => i.name === N);
    r ? r.count += 1 : l.push({ name: N, count: 1 });
  }
  return l;
}
function hi(n, u, l) {
  return l ? n.filter((m) => u(m.speakerLabel) === l) : n;
}
function _i(n) {
  return n.reduce((u, l) => u + Math.max(0, l.end - l.start), 0);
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
function Bi(n) {
  if (!n) return "";
  const u = window.electronAPI?.getPathForFile;
  try {
    return (u ? u(n) : n.path) || "";
  } catch {
    return "";
  }
}
const Si = {
  class: "mm-tc",
  "data-test": "mm-transcript-clips"
}, Di = { class: "mm-tc__head" }, wi = ["disabled"], Ci = ["disabled", "title"], Ti = ["disabled"], Ii = {
  key: 0,
  class: "mm-tc__note",
  "data-test": "mm-clip-no-audio"
}, Mi = {
  key: 1,
  class: "mm-tc__bar",
  "data-test": "mm-clip-bar"
}, Ai = ["aria-label"], zi = { value: "" }, Li = ["value"], ji = ["disabled"], Fi = {
  class: "mm-tc__count",
  "data-test": "mm-clip-count"
}, Pi = ["disabled"], Ui = {
  key: 0,
  class: "mm-tc__why",
  "data-test": "mm-clip-note"
}, Oi = {
  key: 3,
  class: "ss-note danger",
  "data-test": "mm-clip-error"
}, Ri = {
  key: 4,
  class: "mm-tc__empty"
}, qi = ["data-test"], Ki = ["checked", "aria-label", "data-test", "onChange"], Hi = ["disabled", "title", "data-test", "onClick"], Wi = /* @__PURE__ */ e.defineComponent({
  __name: "TranscriptClips",
  props: {
    d: {},
    hasAudio: { type: Boolean },
    exportingAll: { type: Boolean }
  },
  emits: ["exportAudio"],
  setup(n, { emit: u }) {
    const l = n, m = u, N = $e.useNotificationStore(), r = t.t("这场会议是文字记录导入的，没有录音可以导出"), i = e.ref(!1), a = e.ref(/* @__PURE__ */ new Set()), c = e.ref(""), g = e.ref(!1), y = e.ref(""), k = e.ref(""), d = e.ref(null), E = e.computed(() => [...l.d.meeting.segments].sort((V, _) => V.start - _.start)), b = (V) => tt(l.d, V), p = e.computed(() => bi(E.value, b)), s = e.computed(() => i.value ? hi(E.value, b, c.value) : E.value), f = e.computed(() => E.value.filter((V) => a.value.has(V.id))), $ = e.computed(() => _i(f.value));
    e.watch(() => l.d.meeting.segments.map((V) => V.id).join(","), () => {
      const V = new Set(l.d.meeting.segments.map((O) => O.id)), _ = new Set([...a.value].filter((O) => V.has(O)));
      _.size !== a.value.size && (a.value = _);
    }), e.watch(() => l.d.meeting.id, () => {
      a.value = /* @__PURE__ */ new Set(), c.value = "", i.value = !1, d.value = null, k.value = "";
    });
    function D() {
      i.value = !i.value, i.value || (c.value = "");
    }
    function w(V) {
      const _ = new Set(a.value);
      _.has(V) ? _.delete(V) : _.add(V), a.value = _;
    }
    function L() {
      const V = new Set(a.value);
      for (const _ of s.value) V.add(_.id);
      a.value = V;
    }
    function I() {
      a.value = /* @__PURE__ */ new Set();
    }
    async function J(V, _) {
      if (!(!l.hasAudio || y.value || !V.length)) {
        y.value = _, k.value = "";
        try {
          const O = await x("meeting.exportClips", {
            id: l.d.meeting.id,
            segmentIds: V,
            withText: g.value
          });
          if (!O) return;
          d.value = O, N.success(t.t("已导出：{name}", { name: O.name }));
        } catch (O) {
          k.value = le.errorMessage(O), N.error(k.value);
        } finally {
          y.value = "";
        }
      }
    }
    function T(V) {
      return J([V], V);
    }
    function j() {
      return J(f.value.map((V) => V.id), "many");
    }
    return (V, _) => (e.openBlock(), e.createElementBlock("div", Si, [
      e.createElementVNode("div", Di, [
        e.createElementVNode(
          "b",
          null,
          e.toDisplayString(V.$t("转写原文")),
          1
          /* TEXT */
        ),
        _[4] || (_[4] = e.createElementVNode(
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
              "onUpdate:modelValue": _[0] || (_[0] = (O) => g.value = O),
              type: "checkbox",
              disabled: !n.hasAudio,
              "data-test": "mm-clip-with-text"
            }, null, 8, wi), [
              [e.vModelCheckbox, g.value]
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
          class: e.normalizeClass(["ss-btn sm", { on: i.value }]),
          disabled: !n.hasAudio,
          title: n.hasAudio ? "" : e.unref(r),
          "data-test": "mm-clip-select-toggle",
          onClick: D
        }, [
          _[3] || (_[3] = e.createElementVNode(
            "i",
            { class: "ri-checkbox-multiple-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(i.value ? V.$t("退出选择") : V.$t("选择发言导出")),
            1
            /* TEXT */
          )
        ], 10, Ci)) : e.createCommentVNode("v-if", !0),
        n.hasAudio ? (e.openBlock(), e.createElementBlock("button", {
          key: 2,
          type: "button",
          class: "ss-btn sm",
          disabled: n.exportingAll || !!y.value,
          "data-test": "mm-transcript-export-audio",
          onClick: _[1] || (_[1] = (O) => m("exportAudio"))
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
        ], 8, Ti)) : e.createCommentVNode("v-if", !0)
      ]),
      E.value.length && !n.hasAudio ? (e.openBlock(), e.createElementBlock("p", Ii, [
        _[5] || (_[5] = e.createElementVNode(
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
      i.value ? (e.openBlock(), e.createElementBlock("div", Mi, [
        e.withDirectives(e.createElementVNode("select", {
          "onUpdate:modelValue": _[2] || (_[2] = (O) => c.value = O),
          class: "mm-tc__sel",
          "aria-label": V.$t("按发言人筛选"),
          "data-test": "mm-clip-speaker"
        }, [
          e.createElementVNode(
            "option",
            zi,
            e.toDisplayString(V.$t("全部发言人（{n} 段）", { n: E.value.length })),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(p.value, (O) => (e.openBlock(), e.createElementBlock("option", {
              key: O.name,
              value: O.name
            }, e.toDisplayString(V.$t("{name}（{n} 段）", { name: O.name, n: O.count })), 9, Li))),
            128
            /* KEYED_FRAGMENT */
          ))
        ], 8, Ai), [
          [e.vModelSelect, c.value]
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          disabled: !s.value.length,
          "data-test": "mm-clip-all",
          onClick: L
        }, e.toDisplayString(c.value ? V.$t("全选 {name} 的 {n} 段", { name: c.value, n: s.value.length }) : V.$t("全选 {n} 段", { n: s.value.length })), 9, ji),
        e.createElementVNode(
          "span",
          Fi,
          e.toDisplayString(V.$t("已选 {n} 段 · 共 {t}", { n: f.value.length, t: e.unref(De)($.value) })),
          1
          /* TEXT */
        ),
        f.value.length ? (e.openBlock(), e.createElementBlock(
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
        _[6] || (_[6] = e.createElementVNode(
          "span",
          { class: "mm-tc__grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm primary",
          disabled: !f.value.length || !!y.value || !n.hasAudio,
          "data-test": "mm-clip-export",
          onClick: j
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
            e.toDisplayString(V.$t("导出所选 {n} 段", { n: f.value.length })),
            1
            /* TEXT */
          )
        ], 8, Pi)
      ])) : e.createCommentVNode("v-if", !0),
      d.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 2,
          class: e.normalizeClass(["ss-note", d.value.note ? "warn" : "ok"]),
          "data-test": "mm-clip-result"
        },
        [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(d.value.note ? "ri-alert-line" : "ri-checkbox-circle-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createElementVNode("span", null, [
            e.createTextVNode(
              e.toDisplayString(V.$t("已导出 {name}（{n} 段，时长 {t}）", { name: d.value.name, n: d.value.segments, t: e.unref(De)(d.value.durationSec) })),
              1
              /* TEXT */
            ),
            d.value.textName ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createTextVNode(
                  e.toDisplayString(V.$t("，文字：{name}", { name: d.value.textName })),
                  1
                  /* TEXT */
                )
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          d.value.note ? (e.openBlock(), e.createElementBlock(
            "small",
            Ui,
            e.toDisplayString(d.value.note),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      k.value ? (e.openBlock(), e.createElementBlock("p", Oi, [
        _[7] || (_[7] = e.createElementVNode(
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
      E.value.length ? (e.openBlock(), e.createElementBlock(
        "ol",
        {
          key: 5,
          class: e.normalizeClass(["mm-raw", { picking: i.value }]),
          "data-test": "mm-transcript"
        },
        [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(s.value, (O) => (e.openBlock(), e.createElementBlock("li", {
              key: O.id,
              class: e.normalizeClass({ on: a.value.has(O.id) }),
              "data-test": `mm-clip-row-${O.id}`
            }, [
              i.value ? (e.openBlock(), e.createElementBlock("input", {
                key: 0,
                type: "checkbox",
                checked: a.value.has(O.id),
                "aria-label": V.$t("选择这段发言"),
                "data-test": `mm-clip-pick-${O.id}`,
                onChange: (ae) => w(O.id)
              }, null, 40, Ki)) : e.createCommentVNode("v-if", !0),
              e.createElementVNode(
                "time",
                null,
                e.toDisplayString(e.unref(De)(O.start)),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(e.unref(tt)(n.d, O.speakerLabel)),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(O.originalText || O.text),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-link mm-tc__one",
                disabled: !n.hasAudio || !!y.value,
                title: n.hasAudio ? V.$t("导出这段时间的录音（{a} - {b}）", { a: e.unref(De)(O.start), b: e.unref(De)(O.end) }) : e.unref(r),
                "data-test": `mm-clip-one-${O.id}`,
                onClick: (ae) => T(O.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(y.value === O.id ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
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
              ], 8, Hi)
            ], 10, qi))),
            128
            /* KEYED_FRAGMENT */
          ))
        ],
        2
        /* CLASS */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        Ri,
        e.toDisplayString(V.$t("还没有转写内容")),
        1
        /* TEXT */
      ))
    ]));
  }
}), Gi = /* @__PURE__ */ de(Wi, [["__scopeId", "data-v-549f7d5c"]]), Yi = {
  class: "mm-dt",
  "data-test": "mm-meeting-detail"
}, Ji = {
  key: 0,
  class: "ss-note danger"
}, Qi = {
  key: 1,
  class: "ss-note"
}, Zi = {
  class: "mm-dt__sticky",
  "data-test": "mm-meeting-steps"
}, Xi = { class: "mm-dt__titlerow" }, xi = { class: "mm-steps" }, ec = ["data-test"], tc = {
  key: 0,
  class: "mm-dt__procline"
}, lc = { class: "mm-dt__procbar" }, nc = { class: "mm-dt__info" }, ac = { key: 0 }, oc = {
  key: 0,
  class: "ss-note warn"
}, sc = { class: "mm-banner__icon" }, rc = { class: "mm-banner__text" }, ic = { key: 0 }, cc = {
  key: 0,
  class: "mm-banner__ops"
}, dc = ["disabled", "data-test", "onClick"], mc = {
  key: 0,
  class: "ri-loader-4-line spin"
}, uc = {
  key: 2,
  class: "ss-note warn",
  "data-test": "mm-reprocess-restored"
}, pc = {
  key: 3,
  class: "ss-note warn",
  "data-test": "mm-dispute-note"
}, vc = {
  key: 4,
  class: "ss-note warn",
  "data-test": "mm-proxy-note"
}, kc = {
  key: 5,
  class: "ss-note danger"
}, gc = {
  class: "mm-dt__tabs",
  role: "tablist"
}, yc = ["aria-selected", "data-test", "onClick"], fc = {
  key: 0,
  class: "mm-dt__extra"
}, Nc = { class: "mm-dt__grid" }, Ec = { class: "mm-dt__main" }, Vc = {
  key: 0,
  class: "mm-dt__empty"
}, $c = {
  key: 1,
  class: "ss-table-wrap"
}, bc = {
  class: "ss-table",
  "data-test": "mm-confirm-table"
}, hc = { class: "num" }, _c = ["data-test"], Bc = { class: "mm-person" }, Sc = {
  key: 0,
  class: "ss-chip warn mm-dt__left"
}, Dc = { class: "num" }, wc = ["title"], Cc = {
  key: 1,
  class: "ss-chip ok"
}, Tc = ["title"], Ic = {
  key: 3,
  class: "ss-chip warn"
}, Mc = {
  key: 4,
  class: "mm-dt__note"
}, Ac = {
  key: 5,
  class: "mm-dt__note"
}, zc = {
  key: 6,
  class: "mm-dt__proxy"
}, Lc = ["disabled", "data-test", "onClick"], jc = ["disabled", "data-test", "onClick"], Fc = { class: "ss-muted" }, Pc = { class: "mm-dt__sub" }, Uc = ["disabled"], Oc = ["disabled"], Rc = ["disabled", "title"], qc = {
  key: 0,
  class: "mm-dt__empty"
}, Kc = {
  key: 1,
  class: "ss-table-wrap"
}, Hc = { class: "ss-table" }, Wc = { class: "num" }, Gc = { class: "num" }, Yc = ["disabled", "data-test", "onClick"], Jc = {
  key: 1,
  class: "ss-muted"
}, Qc = { class: "mm-dt__sub" }, Zc = {
  key: 0,
  class: "ss-muted"
}, Xc = ["disabled"], xc = {
  key: 2,
  class: "ss-note danger"
}, ed = {
  key: 3,
  class: "mm-dt__empty"
}, td = {
  key: 4,
  class: "mm-log"
}, ld = {
  key: 0,
  class: "mm-dt__empty"
}, nd = {
  key: 1,
  class: "mm-tasks",
  "data-test": "mm-meeting-tasks"
}, ad = ["onClick"], od = { class: "mm-tasks__main" }, sd = { class: "mm-tasks__bar" }, rd = { class: "mm-tasks__pct" }, id = {
  key: 0,
  class: "ss-chip bad"
}, cd = { class: "mm-dt__side" }, dd = { class: "mm-side" }, md = { key: 0 }, ud = { class: "mm-avatars" }, pd = ["title"], vd = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingDetail",
  props: {
    meetingId: {},
    focus: {}
  },
  emits: ["changed", "role"],
  setup(n, { expose: u, emit: l }) {
    const m = n, N = l, r = $e.useNotificationStore(), i = Me.useDialog(), a = e.ref(null), c = e.ref(""), g = e.ref(""), y = e.ref("minutes"), k = e.ref(""), d = e.ref(0), E = e.ref(null), b = e.ref(Date.now()), p = e.ref(0), s = e.computed(() => a.value?.meeting), f = e.computed(() => me.value?.me?.person?.id), $ = e.computed(() => me.value?.settings?.confirmTimeoutHours ?? 24), D = e.computed(() => dl(s.value.status)), w = e.computed(() => _t[s.value.status] || "muted"), L = e.computed(() => {
      const o = s.value.status;
      return o === "pending_confirm" && a.value?.confirm.total ? t.t("待确认 {a}/{b}", { a: a.value.confirm.done, b: a.value.confirm.total }) : ut[o];
    }), I = e.computed(() => E.value?.stage || s.value.process?.stage || "extract"), J = e.computed(() => Math.max(0, Math.min(100, Math.round(E.value?.progress ?? s.value.process?.progress ?? 0)))), T = e.computed(() => s.value.confirmations.find((o) => o.personId === f.value)), j = e.computed(() => s.value.files.some((o) => (o.kind === "audio" || o.kind === "video") && !!o.path)), V = e.computed(() => !!a.value?.my.isHost && a.value.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review", "failed"].includes(s.value.status) && j.value), _ = (o) => o && a.value?.names[o]?.name || "", O = e.computed(() => {
      const o = [...new Set(s.value.files.map((h) => h.kind))].map((h) => Mt[h]).join(" / ");
      return o ? `${yt[s.value.source]} ${o}` : yt[s.value.source];
    }), ae = e.computed(() => {
      const o = a.value?.confirm;
      return o?.total ? o.done >= o.total ? t.t("均已确认") : t.t("已确认 {a}/{b}", { a: o.done, b: o.total }) : "";
    });
    function ie(o) {
      return !!a.value?.my.isHost && a.value.projectStatus === "active" && s.value.status === "pending_confirm" && o.status === "pending" && !!a.value.names[o.personId]?.left;
    }
    const W = e.computed(() => {
      const o = a.value;
      if (!o?.my.isHost || o.projectStatus !== "active" || o.meeting.status !== "pending_confirm") return "";
      const h = o.meeting.confirmations.filter((S) => S.status === "pending" && o.names[S.personId]?.left).map((S) => _(S.personId));
      return h.length ? t.t("{names} 已离职，确认不了本人发言：请在「发言确认」里代为确认或跳过", { names: h.join(t.t("、")) }) : "";
    }), B = e.computed(() => {
      const o = a.value, h = o?.disputes || 0;
      return !h || !o ? "" : o.my.isHost ? t.t("有 {n} 段被发言人标为「不是我」（纪要里标黄的段）：改发言人，或核实后点「确认就是本人」；处理完才能终审", { n: h }) : t.t("有 {n} 段被发言人标为「不是我」，等主持人处理", { n: h });
    }), v = e.computed(() => {
      const o = a.value?.meeting.process;
      return !o?.restoredAt || a.value?.meeting.status === "processing" ? "" : t.t("上次重新转写没有完成（{why}），已保留原来的结果", { why: o.error || t.t("未知原因") });
    });
    function C(o) {
      return s.value.segments.filter((h) => Qe(s.value, h.speakerLabel) === o).length;
    }
    function H(o) {
      return o.objection ? "warn" : o.status === "done" ? "ok" : o.status === "cancelled" ? "muted" : o.status === "to_accept" ? "brand" : "muted";
    }
    const P = e.computed(() => {
      if (!a.value) return [];
      const o = a.value.confirm, h = [
        { key: "minutes", title: t.t("纪要内容") },
        { key: "confirm", title: t.t("发言确认"), extra: o?.total ? `${o.done}/${o.total}` : "" },
        { key: "transcript", title: t.t("转写原文") },
        { key: "files", title: t.t("文件与处理记录") }
      ];
      return (s.value.plan || ["pending_owner", "plan_confirm", "dispatched"].includes(s.value.status)) && h.push({ key: "plan", title: t.t("执行方案") }), (s.value.status === "dispatched" || a.value?.tasks.length) && h.push({ key: "tasks", title: t.t("关联任务"), extra: a.value?.tasks.length ? String(a.value.tasks.length) : "" }), h;
    });
    e.watch(P, (o) => {
      o.length && !o.some((h) => h.key === y.value) && (y.value = "minutes");
    });
    const q = e.computed(() => {
      const o = a.value;
      if (!o) return null;
      const h = o.meeting, S = o.my, oe = _(h.hostId), Ne = o.projectStatus !== "active", ue = (ge, ce, _e = "primary") => Ne ? [] : [{ key: ge, label: ce, kind: _e }], Ee = (ge, ce) => ({ tone: "muted", icon: "ri-time-line", title: ge, desc: ce, actions: [] });
      switch (h.status) {
        case "pending_upload":
          return S.isHost ? { tone: "warn", icon: "ri-upload-cloud-2-line", title: t.t("上传会议文件，开始转写和整理"), desc: t.t("录音、录屏、文字记录都支持；优先上传录音或录屏，能按声纹自动认出发言人"), actions: ue("pick", t.t("选择文件")) } : Ee(t.t("等待主持人 {name} 上传会议文件", { name: oe }));
        case "processing": {
          const ge = o.queue?.ahead || 0, ce = S.isHost && o.can?.cancel ? ue("cancel", t.t("取消处理"), "plain") : [];
          return h.process?.queued || ge > 0 ? { tone: "muted", icon: "ri-time-line", title: t.t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, ge) }), desc: t.t("同一时间只处理一场会议，轮到了自动开始"), actions: ce } : { tone: "brand", icon: "ri-loader-4-line spin", title: t.t("正在处理：{stage}", { stage: Je[I.value] }), desc: t.t("完成后自动通知每位发言人确认本人发言"), actions: ce };
        }
        case "failed":
          return S.isHost ? { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败"), desc: h.process?.error || "", actions: ue("retry", t.t("重试")) } : { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败，等待主持人 {name} 重试", { name: oe }), desc: h.process?.error || "", actions: [] };
        case "pending_assign": {
          const ge = h.speakers.filter((ce) => !ce.personId && !ce.kind).length;
          return S.isHost ? { tone: "warn", icon: "ri-user-search-line", title: t.t("有 {n} 位发言人没认出来，请先指认", { n: ge }), desc: t.t("试听片段后从参会人里选人；客户、嘉宾标「外部人员」，杂音标「无效」；全部指认完自动进入发言确认"), actions: y.value === "minutes" ? [] : ue("goMinutes", t.t("去指认")) } : Ee(t.t("等待主持人 {name} 指认发言人", { name: oe }));
        }
        case "pending_confirm": {
          const ge = o.confirm;
          if (T.value?.status === "pending") {
            const ce = h.segments.filter((Se) => S.myLabels.includes(Se.speakerLabel) || Qe(h, Se.speakerLabel) === f.value).length, _e = T.value.returnedAt ? t.t("主持人退回了你的发言：{note}。改完后重新确认。", { note: T.value.returnNote || t.t("（没有写原因）") }) : "";
            return { tone: _e ? "warn" : "brand", icon: "ri-chat-check-line", title: t.t("请核对你的 {n} 段发言", { n: ce }), desc: _e || t.t("有误的直接在纪要里修改；没问题就点「确认我的发言」"), actions: ue("confirm", t.t("确认我的发言")) };
          }
          return T.value?.status === "confirmed" ? { tone: "ok", icon: "ri-check-double-line", title: t.t("你已确认本人发言"), desc: t.t("其他发言人确认中（{a}/{b}），全部确认后进入主持人终审", { a: ge.done, b: ge.total }), actions: [] } : { tone: "brand", icon: "ri-chat-check-line", title: t.t("发言人确认中 {a}/{b}", { a: ge.done, b: ge.total }), desc: S.isHost ? t.t("全部确认后自动进入你的终审；超时未确认的系统自动催办") : t.t("全部确认后进入主持人终审"), actions: y.value === "confirm" ? [] : [{ key: "goConfirm", label: t.t("查看确认进度"), kind: "soft" }] };
        }
        case "pending_review":
          return S.isHost ? { tone: "brand", icon: "ri-check-line", title: t.t("{n} 位发言人已全部确认，等你终审", { n: o.confirm.total }), desc: t.t("可直接修改任意段落，或把某段退回给指定发言人（只有被退回的人需要重新确认）"), actions: ue("approve", t.t("审核通过")) } : Ee(t.t("发言人已全部确认，等待主持人 {name} 终审", { name: oe }));
        case "finalized":
          return S.isHost ? {
            tone: "ok",
            icon: "ri-file-shield-2-line",
            title: t.t("纪要已定稿，下一步：是否生成任务？"),
            desc: h.decisions.length ? t.t("AI 识别出 {n} 项决议事项；选「生成任务」由 AI 拆成执行方案，再由你指定任务负责人", { n: h.decisions.length }) : t.t("没有识别到决议事项，一般选「无需生成任务」结束会议"),
            actions: Ne ? [] : [{ key: "generate", label: t.t("生成任务"), kind: "primary" }, { key: "none", label: t.t("无需生成任务"), kind: "plain" }]
          } : Ee(t.t("纪要已定稿，等待主持人 {name} 选择是否生成任务", { name: oe }));
        case "ended":
          return { tone: "muted", icon: "ri-flag-line", title: t.t("会议已结束（无需生成任务）"), desc: h.finalizedAt ? t.t("纪要于 {t} 定稿", { t: Ae(h.finalizedAt) }) : "", actions: [] };
        case "pending_owner":
          return S.isHost ? { tone: "brand", icon: "ri-user-star-line", title: t.t("执行方案已生成，请指定任务负责人"), desc: t.t("任务负责人负责确认方案；确认后自动下发给各部门负责人"), actions: y.value === "plan" ? [] : ue("goPlan", t.t("去指定")) } : Ee(t.t("执行方案已生成，等待主持人 {name} 指定任务负责人", { name: oe }));
        case "plan_confirm":
          return S.isPlanOwner ? { tone: "brand", icon: "ri-file-list-3-line", title: t.t("请确认执行方案"), desc: t.t("可以编辑任务、增删、设完成时间；确认后按部门下发给第一负责人"), actions: y.value === "plan" ? [] : ue("goPlan", t.t("去确认方案")) } : Ee(t.t("等待任务负责人 {name} 确认方案", { name: (h.plan?.ownerIds?.length ? h.plan.ownerIds : h.plan?.ownerId ? [h.plan.ownerId] : []).map((ge) => _(ge)).filter(Boolean).join(t.t("、")) }));
        case "dispatched":
          return { tone: "ok", icon: "ri-send-plane-line", title: t.t("已派发 {n} 项任务", { n: o.tasks.length || h.taskIds.length }), desc: t.t("各部门负责人接收后开始执行，进度在「任务」里跟进"), actions: y.value === "tasks" ? [] : [{ key: "goTasks", label: t.t("查看关联任务"), kind: "soft" }] };
        default:
          return null;
      }
    });
    async function te() {
      const o = m.meetingId;
      try {
        const h = await x("meeting.get", { id: o });
        if (o !== m.meetingId) return;
        a.value = h, c.value = "", h?.meeting?.status !== "processing" && (E.value = null);
      } catch (h) {
        c.value = le.errorMessage(h);
      }
    }
    function U() {
      te(), N("changed");
    }
    let ne = null;
    function X() {
      ne && clearTimeout(ne), ne = setTimeout(() => {
        ne = null, te();
      }, 300);
    }
    async function re(o) {
      if (!(!a.value || g.value)) {
        g.value = "exportAudio", c.value = "";
        try {
          const h = await x("meeting.exportAudio", { id: a.value.meeting.id, ...o ? { fileId: o } : {} });
          h && r.success(t.t("已导出：{name}", { name: h.name }));
        } catch (h) {
          c.value = le.errorMessage(h), r.error(le.errorMessage(h));
        } finally {
          g.value = "";
        }
      }
    }
    async function ye(o) {
      if (o === "goPlan") {
        y.value = "plan";
        return;
      }
      if (o === "goTasks") {
        y.value = "tasks";
        return;
      }
      if (o === "goMinutes") {
        y.value = "minutes";
        return;
      }
      if (o === "goConfirm") {
        y.value = "confirm";
        return;
      }
      if (!a.value || g.value) return;
      const h = a.value.meeting.id, S = a.value.my.confirmRev;
      if (!(o === "approve" && !window.confirm(a.value.meeting.minutesStale ? t.t("发言人改过后还没有重新整理纪要，决议和摘要里可能还写着原来的人。仍然审核通过？通过后纪要锁定、不能再改，并通知全部参会人。") : t.t("审核通过后纪要锁定，不能再改，并通知全部参会人。确定通过？"))) && !(o === "none" && !window.confirm(t.t("确定无需生成任务？会议将直接结束。"))) && !(o === "reprocess" && !window.confirm(t.t("用当前的转写模型把这场会议重新转写一遍？成功后发言人识别、确认状态和对纪要的修改都会换成新结果、重新走确认；重转失败或取消会保留现在的结果。"))) && !(o === "cancel" && !window.confirm(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。")))) {
        g.value = o, c.value = "";
        try {
          o === "pick" ? await x("meeting.pickFiles", { id: h }) && r.success(t.t("文件已上传，开始处理")) : o === "retry" ? await x("meeting.retry", { id: h }) : o === "reprocess" ? (await x("meeting.reprocess", { id: h }), r.success(t.t("已开始重新转写"))) : o === "cancel" ? (await x("meeting.process.cancel", { id: h }), r.success(t.t("已取消处理"))) : o === "confirm" ? (await x("meeting.confirm", { id: h, ...typeof S == "number" ? { rev: S } : {} }), r.success(t.t("已确认你的发言"))) : o === "approve" ? (await x("meeting.review.approve", { id: h }), r.success(t.t("纪要已定稿，已通知参会人"))) : o === "generate" ? (await x("meeting.decide", { id: h, decision: "generate" }), r.success(t.t("执行方案已生成，下一步指定任务负责人")), y.value = "plan") : o === "none" && await x("meeting.decide", { id: h, decision: "none" }), await te(), N("changed");
        } catch (oe) {
          if (c.value = le.errorMessage(oe), r.error(le.errorMessage(oe)), o === "confirm") {
            const Ne = le.errorMessage(oe);
            te().then(() => {
              c.value = Ne;
            });
          }
        } finally {
          g.value = "";
        }
      }
    }
    async function ve(o, h) {
      if (!a.value || g.value) return;
      const S = _(o), oe = await i.prompt({
        title: h === "skip" ? t.t("跳过确认") : t.t("代为确认"),
        message: h === "skip" ? t.t("跳过 {name} 的确认（已离职）？可以写一句原因（可不填）：", { name: S }) : t.t("代 {name}（已离职）确认发言？请先核对过他的发言。可以写一句说明（可不填）：", { name: S }),
        confirmLabel: h === "skip" ? t.t("跳过") : t.t("代为确认")
      });
      if (oe !== null) {
        g.value = "proxy", c.value = "";
        try {
          await x("meeting.confirm.proxy", { id: a.value.meeting.id, personId: o, mode: h, note: oe.trim() }), r.success(h === "skip" ? t.t("已跳过 {name}", { name: S }) : t.t("已代 {name} 确认", { name: S })), await te(), N("changed");
        } catch (Ne) {
          c.value = le.errorMessage(Ne);
        } finally {
          g.value = "";
        }
      }
    }
    e.watch(() => m.focus?.seq, () => {
      const o = m.focus;
      if (!o) return;
      const h = ["minutes", "confirm", "transcript", "files", "plan", "tasks"];
      o.tab && h.includes(o.tab) && (y.value = o.tab), o.anchor && (h.includes(o.anchor) ? y.value = o.anchor : (y.value = "minutes", k.value = o.anchor, d.value = o.seq));
    }, { immediate: !0 }), e.watch(() => Dl(a.value, f.value), (o) => {
      o && N("role", o);
    }, { immediate: !0 });
    let R = null;
    e.watch(() => a.value?.meeting.status === "processing", (o) => {
      o && !R && (R = setInterval(() => {
        b.value = Date.now();
      }, 1e3)), !o && R && (clearInterval(R), R = null);
    }, { immediate: !0 });
    let z = null;
    return e.onMounted(() => {
      te(), z = Pe((o) => {
        if (o?.type === "changed") {
          (o.scope === "all" || o.scope === "meeting" && (!o.id || o.id === m.meetingId)) && X();
          return;
        }
        o?.type !== "process" || o.meetingId !== m.meetingId || (E.value = { stage: o.stage, progress: o.progress, text: o.text, at: Date.now() }, b.value = Date.now(), (o.stage === "done" || a.value && a.value.meeting.status !== "processing") && te());
      });
    }), e.onBeforeUnmount(() => {
      z?.(), ne && clearTimeout(ne), R && clearInterval(R);
    }), u({ refresh: te }), (o, h) => (e.openBlock(), e.createElementBlock("section", Yi, [
      c.value && !a.value ? (e.openBlock(), e.createElementBlock("p", Ji, [
        h[8] || (h[8] = e.createElementVNode(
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
            onClick: te
          },
          e.toDisplayString(o.$t("重试")),
          1
          /* TEXT */
        )
      ])) : a.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Qi, [
        h[9] || (h[9] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(o.$t("正在加载会议…")),
          1
          /* TEXT */
        )
      ])),
      a.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 顶部：标题 + 状态 + 环节进度（sticky：滚动时一直看得见） "),
          e.createElementVNode("div", Zi, [
            e.createElementVNode("div", Xi, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(s.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["ss-chip", w.value]),
                  "data-test": "mm-meeting-status"
                },
                e.toDisplayString(L.value),
                3
                /* TEXT, CLASS */
              ),
              h[11] || (h[11] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ol", xi, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(qt), (S, oe) => (e.openBlock(), e.createElementBlock("li", {
                    key: S.key,
                    class: e.normalizeClass({ done: oe < D.value || s.value.status === "dispatched" && oe === D.value, cur: oe === D.value && s.value.status !== "dispatched", bad: oe === D.value && s.value.status === "failed" }),
                    "data-test": `mm-step-${S.key}`
                  }, [
                    h[10] || (h[10] = e.createElementVNode(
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
                  ], 10, ec))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ]),
            s.value.status === "processing" ? (e.openBlock(), e.createElementBlock("div", tc, [
              e.createElementVNode("span", lc, [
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
                e.toDisplayString(o.$t("处理中 · {stage} {p}%", { stage: e.unref(Je)[I.value], p: J.value })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("p", nc, [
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
              e.toDisplayString(e.unref(Ae)(s.value.time)),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(o.$t("主持人 {name}", { name: _(s.value.hostId) })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(O.value),
              1
              /* TEXT */
            ),
            s.value.durationSec ? (e.openBlock(), e.createElementBlock(
              "span",
              ac,
              e.toDisplayString(e.unref(El)(s.value.durationSec)),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          a.value.projectStatus !== "active" ? (e.openBlock(), e.createElementBlock("p", oc, [
            h[12] || (h[12] = e.createElementVNode(
              "i",
              { class: "ri-lock-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(a.value.projectStatus === "archived" ? o.$t("项目已归档，会议只读") : o.$t("项目结项中，会议只读")),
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
              e.createElementVNode("span", sc, [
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
              e.createElementVNode("div", rc, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(q.value.title),
                  1
                  /* TEXT */
                ),
                q.value.desc ? (e.openBlock(), e.createElementBlock(
                  "small",
                  ic,
                  e.toDisplayString(q.value.desc),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              q.value.actions.length ? (e.openBlock(), e.createElementBlock("div", cc, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(q.value.actions, (S) => (e.openBlock(), e.createElementBlock("button", {
                    key: S.key,
                    type: "button",
                    class: e.normalizeClass(["mm-btn", S.kind]),
                    disabled: !!g.value,
                    "data-test": `mm-action-${S.key}`,
                    onClick: (oe) => ye(S.key)
                  }, [
                    g.value === S.key ? (e.openBlock(), e.createElementBlock("i", mc)) : e.createCommentVNode("v-if", !0),
                    e.createTextVNode(
                      e.toDisplayString(S.label),
                      1
                      /* TEXT */
                    )
                  ], 10, dc))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0)
            ],
            2
            /* CLASS */
          )) : e.createCommentVNode("v-if", !0),
          v.value ? (e.openBlock(), e.createElementBlock("p", uc, [
            h[13] || (h[13] = e.createElementVNode(
              "i",
              { class: "ri-history-line" },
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
          B.value ? (e.openBlock(), e.createElementBlock("p", pc, [
            h[14] || (h[14] = e.createElementVNode(
              "i",
              { class: "ri-user-unfollow-line" },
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
          W.value ? (e.openBlock(), e.createElementBlock("p", vc, [
            h[15] || (h[15] = e.createElementVNode(
              "i",
              { class: "ri-user-shared-2-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(W.value),
              1
              /* TEXT */
            ),
            y.value !== "confirm" ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-link",
                onClick: h[0] || (h[0] = (S) => y.value = "confirm")
              },
              e.toDisplayString(o.$t("去处理")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0),
          c.value ? (e.openBlock(), e.createElementBlock("p", kc, [
            h[16] || (h[16] = e.createElementVNode(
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
          e.createElementVNode("nav", gc, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(P.value, (S) => (e.openBlock(), e.createElementBlock("button", {
                key: S.key,
                type: "button",
                role: "tab",
                class: e.normalizeClass({ on: y.value === S.key }),
                "aria-selected": y.value === S.key,
                "data-test": `mm-dtab-${S.key}`,
                onClick: (oe) => y.value = S.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(S.title),
                  1
                  /* TEXT */
                ),
                S.extra ? (e.openBlock(), e.createElementBlock(
                  "span",
                  fc,
                  e.toDisplayString(S.extra),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, yc))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", Nc, [
            e.createElementVNode("div", Ec, [
              e.createCommentVNode(" 纪要内容 "),
              y.value === "minutes" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  s.value.status === "pending_upload" || s.value.status === "processing" || s.value.status === "failed" ? (e.openBlock(), e.createBlock(ra, {
                    key: 0,
                    detail: a.value,
                    live: E.value,
                    now: b.value,
                    "wait-from": p.value,
                    onChanged: U,
                    onLog: h[1] || (h[1] = (S) => y.value = "files"),
                    onWait: h[2] || (h[2] = (S) => p.value = Date.now())
                  }, null, 8, ["detail", "live", "now", "wait-from"])) : e.createCommentVNode("v-if", !0),
                  s.value.status === "pending_assign" || a.value.my.isHost && (s.value.status === "pending_confirm" || s.value.status === "pending_review") ? (e.openBlock(), e.createBlock(to, {
                    key: `sa-${s.value.status}`,
                    detail: a.value,
                    onChanged: U
                  }, null, 8, ["detail"])) : e.createCommentVNode("v-if", !0),
                  s.value.segments.length || !["pending_upload", "processing", "failed"].includes(s.value.status) ? (e.openBlock(), e.createBlock(sr, {
                    key: 2,
                    detail: a.value,
                    anchor: k.value,
                    "anchor-seq": d.value,
                    onChanged: U
                  }, null, 8, ["detail", "anchor", "anchor-seq"])) : e.createCommentVNode("v-if", !0)
                ],
                64
                /* STABLE_FRAGMENT */
              )) : y.value === "confirm" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 1 },
                [
                  e.createCommentVNode(" 发言确认 "),
                  s.value.confirmations.length ? (e.openBlock(), e.createElementBlock("div", $c, [
                    e.createElementVNode("table", bc, [
                      e.createElementVNode("thead", null, [
                        e.createElementVNode("tr", null, [
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(o.$t("发言人")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(o.$t("部门")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            hc,
                            e.toDisplayString(o.$t("发言段数")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(o.$t("状态")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(o.$t("确认时间")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(o.$t("催办")),
                            1
                            /* TEXT */
                          )
                        ])
                      ]),
                      e.createElementVNode("tbody", null, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(s.value.confirmations, (S) => (e.openBlock(), e.createElementBlock("tr", {
                            key: S.personId,
                            "data-test": `mm-confirm-${S.personId}`
                          }, [
                            e.createElementVNode("td", null, [
                              e.createElementVNode("span", Bc, [
                                e.createElementVNode(
                                  "span",
                                  {
                                    class: "mm-av sm",
                                    style: e.normalizeStyle({ background: e.unref(fe)(_(S.personId)).color })
                                  },
                                  e.toDisplayString(e.unref(fe)(_(S.personId)).text),
                                  5
                                  /* TEXT, STYLE */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(_(S.personId)),
                                  1
                                  /* TEXT */
                                )
                              ]),
                              a.value.names[S.personId]?.left ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Sc,
                                e.toDisplayString(o.$t("已离职")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0)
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
                              Dc,
                              e.toDisplayString(C(S.personId)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", null, [
                              S.status === "confirmed" && S.proxy ? (e.openBlock(), e.createElementBlock("span", {
                                key: 0,
                                class: "ss-chip ok",
                                title: o.$t("{name} 于 {t} 操作", { name: _(S.proxy.by), t: e.unref(Ae)(S.proxy.at) })
                              }, e.toDisplayString(S.proxy.mode === "skip" ? o.$t("已跳过（离职）") : o.$t("主持人代确认")), 9, wc)) : S.status === "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Cc,
                                e.toDisplayString(o.$t("已确认")),
                                1
                                /* TEXT */
                              )) : S.returnedAt ? (e.openBlock(), e.createElementBlock("span", {
                                key: 2,
                                class: "ss-chip bad",
                                title: S.returnNote || ""
                              }, e.toDisplayString(o.$t("被退回")), 9, Tc)) : (e.openBlock(), e.createElementBlock(
                                "span",
                                Ic,
                                e.toDisplayString(o.$t("未确认")),
                                1
                                /* TEXT */
                              )),
                              S.returnedAt && S.returnNote && S.status !== "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "small",
                                Mc,
                                e.toDisplayString(S.returnNote),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              S.proxy?.note ? (e.openBlock(), e.createElementBlock(
                                "small",
                                Ac,
                                e.toDisplayString(S.proxy.note),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              ie(S) ? (e.openBlock(), e.createElementBlock("span", zc, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!g.value,
                                  "data-test": `mm-proxy-confirm-${S.personId}`,
                                  onClick: (oe) => ve(S.personId, "confirm")
                                }, e.toDisplayString(o.$t("代为确认")), 9, Lc),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!g.value,
                                  "data-test": `mm-proxy-skip-${S.personId}`,
                                  onClick: (oe) => ve(S.personId, "skip")
                                }, e.toDisplayString(o.$t("跳过")), 9, jc)
                              ])) : e.createCommentVNode("v-if", !0)
                            ]),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(S.confirmedAt ? e.unref(Ae)(S.confirmedAt) : "-"),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(S.remindedAt ? o.$t("已催办 {t}", { t: e.unref(Ae)(S.remindedAt) }) : "-"),
                              1
                              /* TEXT */
                            )
                          ], 8, _c))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Vc,
                    e.toDisplayString(o.$t("转写和发言人识别完成后，这里显示每位发言人的确认状态")),
                    1
                    /* TEXT */
                  )),
                  e.createElementVNode(
                    "small",
                    Fc,
                    e.toDisplayString(o.$t("超过 {h} 小时未确认，系统自动催办（只提醒，不改状态）；全员确认后自动进入主持人终审。", { h: $.value })),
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
                  e.createVNode(Gi, {
                    d: a.value,
                    "has-audio": j.value,
                    "exporting-all": g.value === "exportAudio",
                    onExportAudio: h[3] || (h[3] = (S) => re())
                  }, null, 8, ["d", "has-audio", "exporting-all"])
                ],
                64
                /* STABLE_FRAGMENT */
              )) : y.value === "files" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 3 },
                [
                  e.createCommentVNode(" 文件与处理记录 "),
                  e.createElementVNode("div", Pc, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(o.$t("上传的文件")),
                      1
                      /* TEXT */
                    ),
                    h[17] || (h[17] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    a.value.my.isHost && a.value.projectStatus === "active" && (s.value.status === "pending_upload" || s.value.status === "failed") ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!g.value,
                      onClick: h[4] || (h[4] = (S) => ye("pick"))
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
                        e.toDisplayString(o.$t("上传文件")),
                        1
                        /* TEXT */
                      )
                    ], 8, Uc)) : e.createCommentVNode("v-if", !0),
                    j.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!g.value,
                      "data-test": "mm-files-export-audio",
                      onClick: h[5] || (h[5] = (S) => re())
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
                        e.toDisplayString(o.$t("导出录音")),
                        1
                        /* TEXT */
                      )
                    ], 8, Oc)) : e.createCommentVNode("v-if", !0),
                    V.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 2,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!g.value,
                      "data-test": "mm-reprocess",
                      title: o.$t("换了更准的转写模型后，用现在的模型把这场会议重新转写一遍"),
                      onClick: h[6] || (h[6] = (S) => ye("reprocess"))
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
                        e.toDisplayString(o.$t("用当前模型重新转写")),
                        1
                        /* TEXT */
                      )
                    ], 8, Rc)) : e.createCommentVNode("v-if", !0)
                  ]),
                  s.value.files.length ? (e.openBlock(), e.createElementBlock("div", Kc, [
                    e.createElementVNode("table", Hc, [
                      e.createElementVNode("thead", null, [
                        e.createElementVNode("tr", null, [
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(o.$t("文件")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(o.$t("类型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            Wc,
                            e.toDisplayString(o.$t("大小")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(o.$t("上传时间")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(o.$t("操作")),
                            1
                            /* TEXT */
                          )
                        ])
                      ]),
                      e.createElementVNode("tbody", null, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(s.value.files, (S) => (e.openBlock(), e.createElementBlock("tr", {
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
                              e.toDisplayString(e.unref(Mt)[S.kind] || S.kind),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              Gc,
                              e.toDisplayString(e.unref(Nl)(S.size)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(e.unref(Ae)(S.uploadedAt)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", null, [
                              S.path ? (e.openBlock(), e.createElementBlock("button", {
                                key: 0,
                                type: "button",
                                class: "ss-link",
                                disabled: !!g.value,
                                "data-test": `mm-file-export-${S.id}`,
                                onClick: (oe) => re(S.id)
                              }, e.toDisplayString(o.$t("导出")), 9, Yc)) : (e.openBlock(), e.createElementBlock("span", Jc, "-"))
                            ])
                          ]))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    qc,
                    e.toDisplayString(o.$t("还没有上传文件")),
                    1
                    /* TEXT */
                  )),
                  e.createElementVNode("div", Qc, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(o.$t("处理记录")),
                      1
                      /* TEXT */
                    ),
                    s.value.process ? (e.openBlock(), e.createElementBlock("span", Zc, [
                      e.createTextVNode(
                        e.toDisplayString(o.$t("{stage} · {p}%", { stage: e.unref(Je)[s.value.process.stage], p: Math.round(s.value.process.progress || 0) })),
                        1
                        /* TEXT */
                      ),
                      s.value.process.finishedAt ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createTextVNode(
                            " · " + e.toDisplayString(o.$t("完成于 {t}", { t: e.unref(Ae)(s.value.process.finishedAt) })),
                            1
                            /* TEXT */
                          )
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : e.createCommentVNode("v-if", !0)
                    ])) : e.createCommentVNode("v-if", !0),
                    h[18] || (h[18] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    a.value.my.isHost && a.value.projectStatus === "active" && s.value.status === "failed" ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm primary",
                      disabled: !!g.value,
                      "data-test": "mm-files-retry",
                      onClick: h[7] || (h[7] = (S) => ye("retry"))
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
                        e.toDisplayString(o.$t("重试")),
                        1
                        /* TEXT */
                      )
                    ], 8, Xc)) : e.createCommentVNode("v-if", !0)
                  ]),
                  s.value.process?.error ? (e.openBlock(), e.createElementBlock("p", xc, [
                    h[19] || (h[19] = e.createElementVNode(
                      "i",
                      { class: "ri-error-warning-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(s.value.process.error),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0),
                  s.value.process?.log?.length ? (e.openBlock(), e.createElementBlock("ol", td, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(s.value.process.log, (S, oe) => (e.openBlock(), e.createElementBlock("li", { key: oe }, [
                        e.createElementVNode(
                          "time",
                          null,
                          e.toDisplayString(e.unref(Ae)(S.at)),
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
                    ed,
                    e.toDisplayString(o.$t("还没有处理记录")),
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
                  e.createVNode(ni, {
                    detail: a.value,
                    onChanged: U
                  }, null, 8, ["detail"])
                ],
                2112
                /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
              )) : y.value === "tasks" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 5 },
                [
                  e.createCommentVNode(" 关联任务 "),
                  a.value.tasks.length ? (e.openBlock(), e.createElementBlock("ul", nd, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(a.value.tasks, (S) => (e.openBlock(), e.createElementBlock("li", {
                        key: S.id,
                        onClick: (oe) => e.unref(Be)({ kind: "task", id: S.id })
                      }, [
                        e.createElementVNode("div", od, [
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
                            e.toDisplayString(S.deptName) + " · " + e.toDisplayString(S.assigneeName) + " · " + e.toDisplayString(o.$t("截止 {d}", { d: S.due })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("span", sd, [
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
                          rd,
                          e.toDisplayString(Math.round(S.percent || 0)) + "%",
                          1
                          /* TEXT */
                        ),
                        S.overdue ? (e.openBlock(), e.createElementBlock(
                          "span",
                          id,
                          e.toDisplayString(o.$t("逾期 {n} 天", { n: S.overdueDays })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode(
                          "span",
                          {
                            class: e.normalizeClass(["ss-chip", H(S)])
                          },
                          e.toDisplayString(e.unref(Kt)(S.objection) || e.unref(et)[S.status]),
                          3
                          /* TEXT, CLASS */
                        ),
                        h[20] || (h[20] = e.createElementVNode(
                          "i",
                          {
                            class: "ri-arrow-right-s-line",
                            "aria-hidden": "true"
                          },
                          null,
                          -1
                          /* CACHED */
                        ))
                      ], 8, ad))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    ld,
                    e.toDisplayString(o.$t("这场会议还没有派发任务")),
                    1
                    /* TEXT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createCommentVNode(" 右侧栏：决议事项 + 参会人 "),
            e.createElementVNode("aside", cd, [
              e.createVNode(_o, {
                detail: a.value,
                onChanged: U
              }, null, 8, ["detail"]),
              e.createElementVNode("section", dd, [
                e.createElementVNode("h5", null, [
                  e.createTextVNode(
                    e.toDisplayString(o.$t("参会人")) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(s.value.attendeeIds.length),
                    1
                    /* TEXT */
                  ),
                  ae.value ? (e.openBlock(), e.createElementBlock(
                    "small",
                    md,
                    " · " + e.toDisplayString(ae.value),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", ud, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(s.value.attendeeIds, (S) => (e.openBlock(), e.createElementBlock("span", {
                      key: S,
                      class: e.normalizeClass(["mm-av", { host: S === s.value.hostId }]),
                      style: e.normalizeStyle({ background: e.unref(fe)(_(S)).color }),
                      title: S === s.value.hostId ? o.$t("{name}（主持人）", { name: _(S) }) : _(S)
                    }, e.toDisplayString(e.unref(fe)(_(S)).text), 15, pd))),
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
}), kd = /* @__PURE__ */ de(vd, [["__scopeId", "data-v-c389e52a"]]), gd = ["aria-label"], yd = { class: "mm-cd" }, fd = { class: "mm-cd__head" }, Nd = ["title"], Ed = { class: "mm-cd__body" }, Vd = {
  key: 0,
  class: "ss-note danger"
}, $d = {
  key: 1,
  class: "ss-note warn"
}, bd = { class: "ss-field" }, hd = { value: "" }, _d = ["value"], Bd = { class: "ss-field" }, Sd = ["placeholder"], Dd = { class: "mm-cd__row" }, wd = { class: "ss-field" }, Cd = { class: "ss-field" }, Td = {
  class: "mm-cd__seg",
  role: "radiogroup"
}, Id = ["aria-checked", "data-test", "onClick"], Md = { class: "ss-field" }, Ad = { class: "ss-muted" }, zd = { class: "ss-field" }, Ld = { class: "ss-muted" }, jd = {
  key: 0,
  class: "mm-cd__chips"
}, Fd = ["title", "onClick"], Pd = { class: "mm-cd__picker" }, Ud = { class: "mm-cd__search" }, Od = ["placeholder"], Rd = { class: "mm-cd__groups" }, qd = { class: "mm-cd__ghead" }, Kd = ["onClick"], Hd = ["data-test"], Wd = ["checked", "disabled", "onChange"], Gd = {
  key: 0,
  class: "mm-cd__none"
}, Yd = { class: "ss-muted" }, Jd = {
  key: 2,
  class: "ss-note danger"
}, Qd = { class: "mm-cd__foot" }, Zd = { class: "ss-muted" }, Xd = ["disabled"], xd = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingCreateDialog",
  props: {
    projectId: {}
  },
  emits: ["close", "created"],
  setup(n, { emit: u }) {
    const l = n, m = u, N = ["offline", "tencent", "zoom"], r = $e.useNotificationStore(), i = e.ref([]), a = e.ref({ depts: [], people: [] }), c = e.ref(!1), g = e.ref(""), y = e.ref(""), k = e.ref(!1), d = e.ref(""), E = e.ref(/* @__PURE__ */ new Set());
    function b() {
      const T = /* @__PURE__ */ new Date();
      return T.setMinutes(0, 0, 0), T.setHours(T.getHours() + 1), T.getTime();
    }
    const p = e.reactive({
      projectId: l.projectId || "",
      title: "",
      time: yl(b()),
      source: "offline",
      hostId: me.value?.me?.person?.id || ""
    }), s = e.computed(() => Wt(a.value, d.value)), f = e.computed(() => {
      const T = new Set(E.value);
      return p.hostId && T.add(p.hostId), a.value.people.filter((j) => T.has(j.id));
    }), $ = e.computed(() => f.value.length);
    function D(T) {
      if (T === p.hostId) return;
      const j = new Set(E.value);
      j.has(T) ? j.delete(T) : j.add(T), E.value = j;
    }
    function w(T) {
      const j = new Set(E.value), V = T.every((_) => j.has(_.id));
      for (const _ of T)
        _.id !== p.hostId && (V ? j.delete(_.id) : j.add(_.id));
      E.value = j;
    }
    function L() {
      k.value || m("close");
    }
    function I(T) {
      T.key === "Escape" && L();
    }
    async function J() {
      if (k.value) return;
      y.value = "";
      const T = fl(p.time);
      if (!p.projectId) {
        y.value = t.t("请选择所属项目");
        return;
      }
      if (!p.title.trim()) {
        y.value = t.t("请填写会议主题");
        return;
      }
      if (!Number.isFinite(T)) {
        y.value = t.t("请填写会议时间");
        return;
      }
      if (!p.hostId) {
        y.value = t.t("请选择主持人");
        return;
      }
      const j = [.../* @__PURE__ */ new Set([p.hostId, ...E.value])];
      if (j.length < 2) {
        y.value = t.t("请至少再选一位参会人");
        return;
      }
      k.value = !0;
      try {
        const V = await x("meeting.create", {
          projectId: p.projectId,
          title: p.title.trim(),
          time: T,
          source: p.source,
          hostId: p.hostId,
          attendeeIds: j
        });
        r.success(t.t("会议已创建，下一步上传会议文件")), m("created", V.id);
      } catch (V) {
        y.value = le.errorMessage(V);
      } finally {
        k.value = !1;
      }
    }
    return e.onMounted(async () => {
      document.addEventListener("keydown", I);
      try {
        const [T, j] = await Promise.all([
          x("project.list", { status: "active" }),
          Re()
        ]);
        i.value = (Array.isArray(T) ? T : []).filter((V) => !V.status || V.status === "active"), a.value = j, !p.projectId && i.value.length === 1 && (p.projectId = i.value[0].id);
      } catch (T) {
        g.value = le.errorMessage(T);
      } finally {
        c.value = !0;
      }
    }), e.onBeforeUnmount(() => document.removeEventListener("keydown", I)), (T, j) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode("div", {
        class: "mm-dialog-overlay",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": T.$t("创建会议"),
        "data-test": "mm-create-dialog",
        onClick: e.withModifiers(L, ["self"])
      }, [
        e.createElementVNode("section", yd, [
          e.createElementVNode("header", fd, [
            e.createElementVNode(
              "h3",
              null,
              e.toDisplayString(T.$t("创建会议")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-cd__x",
              title: T.$t("关闭"),
              onClick: L
            }, [...j[5] || (j[5] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, Nd)
          ]),
          e.createElementVNode("div", Ed, [
            g.value ? (e.openBlock(), e.createElementBlock("p", Vd, [
              j[6] || (j[6] = e.createElementVNode(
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
            ])) : c.value && !i.value.length ? (e.openBlock(), e.createElementBlock("p", $d, [
              j[7] || (j[7] = e.createElementVNode(
                "i",
                { class: "ri-information-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(T.$t("没有进行中的项目：先在「项目」里新建项目（结项中、已归档的项目不能新建会议）。")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", bd, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(T.$t("所属项目")) + " ",
                  1
                  /* TEXT */
                ),
                j[8] || (j[8] = e.createElementVNode(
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
                  "onUpdate:modelValue": j[0] || (j[0] = (V) => p.projectId = V),
                  "data-test": "mm-create-project"
                },
                [
                  e.createElementVNode(
                    "option",
                    hd,
                    e.toDisplayString(T.$t("选择项目")),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(i.value, (V) => (e.openBlock(), e.createElementBlock("option", {
                      key: V.id,
                      value: V.id
                    }, e.toDisplayString(V.name), 9, _d))),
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
            e.createElementVNode("label", Bd, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(T.$t("会议主题")) + " ",
                  1
                  /* TEXT */
                ),
                j[9] || (j[9] = e.createElementVNode(
                  "b",
                  { class: "req" },
                  "*",
                  -1
                  /* CACHED */
                ))
              ]),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": j[1] || (j[1] = (V) => p.title = V),
                type: "text",
                maxlength: "80",
                placeholder: T.$t("例如：A2 量产导入第 5 次周例会"),
                "data-test": "mm-create-title"
              }, null, 8, Sd), [
                [e.vModelText, p.title]
              ])
            ]),
            e.createElementVNode("div", Dd, [
              e.createElementVNode("label", wd, [
                e.createElementVNode("span", null, [
                  e.createTextVNode(
                    e.toDisplayString(T.$t("会议时间")) + " ",
                    1
                    /* TEXT */
                  ),
                  j[10] || (j[10] = e.createElementVNode(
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
                    "onUpdate:modelValue": j[2] || (j[2] = (V) => p.time = V),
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
              e.createElementVNode("div", Cd, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(T.$t("来源")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", Td, [
                  (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(N, (V) => e.createElementVNode("button", {
                      key: V,
                      type: "button",
                      role: "radio",
                      "aria-checked": p.source === V,
                      class: e.normalizeClass({ on: p.source === V }),
                      "data-test": `mm-create-source-${V}`,
                      onClick: (_) => p.source = V
                    }, e.toDisplayString(e.unref(yt)[V]), 11, Id)),
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode("div", Md, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(T.$t("主持人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  Ad,
                  e.toDisplayString(T.$t("（默认是你，可以改；主持人负责上传、指认、终审）")),
                  1
                  /* TEXT */
                )
              ]),
              e.createVNode(nt, {
                modelValue: p.hostId,
                "onUpdate:modelValue": j[3] || (j[3] = (V) => p.hostId = V),
                people: a.value,
                "aria-label": T.$t("主持人"),
                "data-test": "mm-create-host"
              }, null, 8, ["modelValue", "people", "aria-label"])
            ]),
            e.createElementVNode("div", zd, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(T.$t("参会人")) + " ",
                  1
                  /* TEXT */
                ),
                j[11] || (j[11] = e.createElementVNode(
                  "b",
                  { class: "req" },
                  "*",
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "small",
                  Ld,
                  e.toDisplayString(T.$t("已选 {n} 人（主持人自动参会）", { n: $.value })),
                  1
                  /* TEXT */
                )
              ]),
              f.value.length ? (e.openBlock(), e.createElementBlock("div", jd, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(f.value, (V) => (e.openBlock(), e.createElementBlock("span", {
                    key: V.id,
                    class: "mm-cd__chip"
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(V.name) + " ",
                      1
                      /* TEXT */
                    ),
                    V.id !== p.hostId ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      title: T.$t("移除"),
                      onClick: (_) => D(V.id)
                    }, [...j[12] || (j[12] = [
                      e.createElementVNode(
                        "i",
                        { class: "ri-close-line" },
                        null,
                        -1
                        /* CACHED */
                      )
                    ])], 8, Fd)) : e.createCommentVNode("v-if", !0)
                  ]))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", Pd, [
                e.createElementVNode("label", Ud, [
                  j[13] || (j[13] = e.createElementVNode(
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
                    "onUpdate:modelValue": j[4] || (j[4] = (V) => d.value = V),
                    type: "search",
                    placeholder: T.$t("搜索姓名、职务"),
                    "data-test": "mm-create-search"
                  }, null, 8, Od), [
                    [e.vModelText, d.value]
                  ])
                ]),
                e.createElementVNode("div", Rd, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(s.value, (V) => (e.openBlock(), e.createElementBlock("div", {
                      key: V.id,
                      class: "mm-cd__group"
                    }, [
                      e.createElementVNode("div", qd, [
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
                        j[14] || (j[14] = e.createElementVNode(
                          "span",
                          { class: "mm-grow" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          onClick: (_) => w(V.people)
                        }, e.toDisplayString(V.people.every((_) => E.value.has(_.id)) ? T.$t("取消全选") : T.$t("全选")), 9, Kd)
                      ]),
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(V.people, (_) => (e.openBlock(), e.createElementBlock("label", {
                          key: _.id,
                          class: "mm-cd__person",
                          "data-test": `mm-create-person-${_.id}`
                        }, [
                          e.createElementVNode("input", {
                            type: "checkbox",
                            checked: E.value.has(_.id) || _.id === p.hostId,
                            disabled: _.id === p.hostId,
                            onChange: (O) => D(_.id)
                          }, null, 40, Wd),
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(fe)(_.name).color })
                            },
                            e.toDisplayString(e.unref(fe)(_.name).text),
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
                        ], 8, Hd))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  c.value && !s.value.length ? (e.openBlock(), e.createElementBlock(
                    "p",
                    Gd,
                    e.toDisplayString(d.value.trim() ? T.$t("没有找到这个人") : T.$t("组织里还没有人员")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ]),
              e.createElementVNode("small", Yd, [
                j[15] || (j[15] = e.createElementVNode(
                  "i",
                  { class: "ri-information-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  " " + e.toDisplayString(T.$t("找不到人员请联系管理员同步通讯录")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            y.value ? (e.openBlock(), e.createElementBlock("p", Jd, [
              j[16] || (j[16] = e.createElementVNode(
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
          e.createElementVNode("footer", Qd, [
            e.createElementVNode(
              "span",
              Zd,
              e.toDisplayString(T.$t("创建后在会议详情里上传录音、录屏或文字记录")),
              1
              /* TEXT */
            ),
            j[17] || (j[17] = e.createElementVNode(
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
              e.toDisplayString(T.$t("取消")),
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
                e.toDisplayString(T.$t("创建会议")),
                1
                /* TEXT */
              )
            ], 8, Xd)
          ])
        ])
      ], 8, gd)
    ]));
  }
}), Xt = /* @__PURE__ */ de(xd, [["__scopeId", "data-v-b8a4a4be"]]), em = {
  class: "mm-meetings",
  "data-test": "mm-meetings"
}, tm = { class: "mm-meetings__head" }, lm = { class: "mm-search" }, nm = ["placeholder"], am = {
  key: 0,
  class: "ss-note danger"
}, om = {
  class: "mm-mlist",
  "data-test": "mm-meeting-list-pane"
}, sm = { class: "mm-chips" }, rm = ["data-test", "onClick"], im = {
  key: 0,
  class: "mm-mlist__state"
}, cm = {
  key: 1,
  class: "mm-mlist__empty"
}, dm = {
  key: 0,
  class: "mm-mlist__group"
}, mm = ["data-test", "onClick", "onKeydown"], um = { class: "mm-mcard__title" }, pm = { class: "mm-mcard__name" }, vm = ["title"], km = ["disabled", "title", "aria-label", "data-test", "onClick"], gm = { class: "mm-mcard__meta" }, ym = {
  key: 1,
  class: "mm-placeholder"
}, fm = 20, Nm = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingsTab",
  emits: ["role"],
  setup(n, { expose: u, emit: l }) {
    const m = [
      { key: "all", title: t.t("全部") },
      { key: "todo", title: t.t("待我处理") },
      { key: "processing", title: t.t("处理中") },
      { key: "final", title: t.t("已定稿") }
    ], N = l, r = $e.useNotificationStore(), i = e.ref("all"), a = e.ref(""), c = e.ref(!1), g = e.ref(""), y = e.ref(""), k = e.ref(!1), d = e.ref(kt.value), E = e.ref(null), b = e.ref(null), p = e.reactive({ all: [], todo: [], processing: [], final: [] }), s = e.ref(null), f = e.ref(0), $ = e.ref(0);
    function D(C) {
      for (let H = C.parentElement; H; H = H.parentElement) {
        const P = getComputedStyle(H).overflowY;
        if (P === "auto" || P === "scroll") return H;
      }
      return null;
    }
    function w() {
      const C = s.value;
      if (!C) return;
      const H = D(C), P = C.getBoundingClientRect(), q = H ? P.top - H.getBoundingClientRect().top + H.scrollTop : P.top + window.scrollY, te = H ? H.clientHeight : window.innerHeight, U = H && parseFloat(getComputedStyle(H).paddingBottom) || 0, ne = window.devicePixelRatio || 1, X = P.top * ne, re = (Math.ceil(X - 1e-3) - X) / ne;
      $.value = re > 0.01 ? Math.round(re * 1e3) / 1e3 : 0, f.value = Math.max(480, Math.floor(te - q - $.value - U - fm));
    }
    let L = null;
    e.onMounted(() => {
      w();
      const C = s.value, H = C ? D(C) : null;
      if (typeof ResizeObserver < "u") {
        L = new ResizeObserver(() => w()), H && L.observe(H);
        const P = C?.parentElement;
        P && L.observe(P);
      }
      window.addEventListener("resize", w);
    }), e.onBeforeUnmount(() => {
      L?.disconnect(), L = null, window.removeEventListener("resize", w);
    });
    const I = e.computed(() => ({ all: p.all.length, todo: p.todo.length, processing: p.processing.length, final: p.final.length })), J = e.computed(() => p[i.value]), T = e.computed(() => [
      { key: "mine", title: t.t("需要我处理"), items: J.value.filter((C) => C.needsMe) },
      { key: "other", title: t.t("其他"), items: J.value.filter((C) => !C.needsMe) }
    ]);
    let j = 0, V = "";
    async function _() {
      const C = ++j;
      c.value = !0;
      try {
        const H = a.value.trim(), P = await Promise.all(m.map((te) => x("meeting.list", { filter: te.key, ...H ? { q: H } : {} })));
        if (C !== j) return;
        m.forEach((te, U) => {
          p[te.key] = Array.isArray(P[U]) ? P[U] : [];
        }), y.value = "";
        const q = !p.all.some((te) => te.id === d.value) && !H && d.value !== V;
        if (!d.value || q) {
          const te = p.all.find((U) => U.needsMe) || p.all[0];
          te ? ae(te.id) : d.value = "";
        }
      } catch (H) {
        C === j && (y.value = le.errorMessage(H));
      } finally {
        C === j && (c.value = !1);
      }
    }
    async function O() {
      await Promise.all([_(), b.value?.refresh?.()]);
    }
    function ae(C) {
      C !== d.value && (E.value = null), d.value = C, kt.value = C;
    }
    e.watch(d, (C) => {
      C || N("role", "");
    });
    function ie(C) {
      k.value = !1, i.value = "all", a.value = "", ae(C), _();
    }
    async function W(C) {
      if (g.value) return;
      const H = C.taskCount ? t.t("确定删除会议「{title}」？该会议的文件、纪要以及关联的 {n} 项任务和通知都会一并删除，无法恢复。", { title: C.title, n: C.taskCount }) : t.t("确定删除会议「{title}」？该会议的文件、纪要和相关通知都会一并删除，无法恢复。", { title: C.title });
      if (window.confirm(H)) {
        g.value = C.id;
        try {
          await x("meeting.delete", { id: C.id }), d.value === C.id && (d.value = "", kt.value = ""), V === C.id && (V = ""), r.success(t.t("已删除会议")), await Promise.all([_(), he().catch(() => {
          })]);
        } catch (P) {
          const q = le.errorMessage(P);
          y.value = q, r.error(q);
        } finally {
          g.value = "";
        }
      }
    }
    function B() {
      const C = Ie.value;
      C.tab !== "meetings" || !C.link || C.link.kind !== "meeting" && C.link.kind !== "meeting_plan" || (p.all.some((H) => H.id === C.link.id) || (i.value = "all", a.value = ""), V = C.link.id, ae(C.link.id), E.value = { tab: C.link.kind === "meeting_plan" ? "plan" : void 0, anchor: C.link.anchor, seq: C.seq });
    }
    e.watch(() => Ie.value.seq, B);
    let v = null;
    return e.watch(a, () => {
      v && clearTimeout(v), v = setTimeout(() => {
        v = null, _();
      }, 250);
    }), e.onMounted(() => {
      B(), Et.value && (Et.value = !1, k.value = !0), _();
    }), e.onBeforeUnmount(() => {
      v && clearTimeout(v);
    }), u({ refresh: O }), (C, H) => (e.openBlock(), e.createElementBlock("div", em, [
      e.createElementVNode("header", tm, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(C.$t("会议")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(C.$t("上传会议文件后自动转写、识别发言人、整理纪要")),
          1
          /* TEXT */
        ),
        H[7] || (H[7] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", lm, [
          H[5] || (H[5] = e.createElementVNode(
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
            "onUpdate:modelValue": H[0] || (H[0] = (P) => a.value = P),
            type: "search",
            placeholder: C.$t("搜索会议、项目"),
            "data-test": "mm-meeting-search"
          }, null, 8, nm), [
            [e.vModelText, a.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "mm-btn primary",
          "data-test": "mm-meeting-create",
          onClick: H[1] || (H[1] = (P) => k.value = !0)
        }, [
          H[6] || (H[6] = e.createElementVNode(
            "i",
            { class: "ri-add-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(C.$t("创建会议")),
            1
            /* TEXT */
          )
        ])
      ]),
      y.value ? (e.openBlock(), e.createElementBlock("p", am, [
        H[8] || (H[8] = e.createElementVNode(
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
            onClick: O
          },
          e.toDisplayString(C.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode(
        "div",
        {
          ref_key: "gridEl",
          ref: s,
          class: "mm-meetings__grid",
          style: e.normalizeStyle(f.value ? { "--mm-pane-h": `${f.value}px`, paddingTop: $.value ? `${$.value}px` : void 0 } : void 0)
        },
        [
          e.createElementVNode("aside", om, [
            e.createElementVNode("div", sm, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(m, (P) => e.createElementVNode("button", {
                  key: P.key,
                  type: "button",
                  class: e.normalizeClass(["mm-chip", { on: i.value === P.key }]),
                  "data-test": `mm-meeting-filter-${P.key}`,
                  onClick: (q) => i.value = P.key
                }, [
                  e.createTextVNode(
                    e.toDisplayString(P.title) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(I.value[P.key]),
                    1
                    /* TEXT */
                  )
                ], 10, rm)),
                64
                /* STABLE_FRAGMENT */
              ))
            ]),
            c.value && !p.all.length ? (e.openBlock(), e.createElementBlock("p", im, [
              H[9] || (H[9] = e.createElementVNode(
                "i",
                { class: "ri-loader-4-line spin" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(C.$t("正在加载会议…")),
                1
                /* TEXT */
              )
            ])) : J.value.length ? (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              { key: 2 },
              e.renderList(T.value, (P) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: P.key
                },
                [
                  P.items.length ? (e.openBlock(), e.createElementBlock("div", dm, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(P.title),
                      1
                      /* TEXT */
                    ),
                    H[10] || (H[10] = e.createElementVNode(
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
                    e.renderList(P.items, (q) => (e.openBlock(), e.createElementBlock("div", {
                      key: q.id,
                      role: "button",
                      tabindex: "0",
                      class: e.normalizeClass(["mm-mcard", { on: q.id === d.value }]),
                      "data-test": `mm-meeting-${q.id}`,
                      onClick: (te) => ae(q.id),
                      onKeydown: [
                        e.withKeys(e.withModifiers((te) => ae(q.id), ["self"]), ["enter"]),
                        e.withKeys(e.withModifiers((te) => ae(q.id), ["self", "prevent"]), ["space"])
                      ]
                    }, [
                      e.createElementVNode("span", um, [
                        e.createElementVNode(
                          "span",
                          pm,
                          e.toDisplayString(q.title),
                          1
                          /* TEXT */
                        ),
                        q.needsMe ? (e.openBlock(), e.createElementBlock("i", {
                          key: 0,
                          class: "mm-mcard__dot",
                          title: C.$t("需要我处理")
                        }, null, 8, vm)) : e.createCommentVNode("v-if", !0),
                        q.canDelete !== !1 ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "mm-mcard__del",
                          disabled: g.value === q.id,
                          title: C.$t("删除会议"),
                          "aria-label": C.$t("删除会议"),
                          "data-test": `mm-meeting-delete-${q.id}`,
                          onClick: e.withModifiers((te) => W(q), ["stop"])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(g.value === q.id ? "ri-loader-4-line spin" : "ri-delete-bin-line"),
                              "aria-hidden": "true"
                            },
                            null,
                            2
                            /* CLASS */
                          )
                        ], 8, km)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("span", gm, [
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(q.projectName) + " · " + e.toDisplayString(e.unref(Gt)(q.time)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          {
                            class: e.normalizeClass(["mm-tag", e.unref(_t)[q.status]])
                          },
                          e.toDisplayString(q.confirmText || e.unref(ut)[q.status]),
                          3
                          /* TEXT, CLASS */
                        )
                      ])
                    ], 42, mm))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              ))),
              128
              /* KEYED_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock("div", cm, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(a.value.trim() ? C.$t("没有找到匹配的会议") : i.value === "all" ? C.$t("还没有参加过会议") : C.$t("这个筛选下没有会议")),
                1
                /* TEXT */
              ),
              i.value === "all" && !a.value.trim() ? (e.openBlock(), e.createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: "ss-link",
                  onClick: H[2] || (H[2] = (P) => k.value = !0)
                },
                e.toDisplayString(C.$t("新建会议")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]))
          ]),
          d.value ? (e.openBlock(), e.createBlock(kd, {
            key: d.value,
            ref_key: "detailRef",
            ref: b,
            class: "mm-meetings__detail",
            "meeting-id": d.value,
            focus: E.value,
            onChanged: _,
            onRole: H[3] || (H[3] = (P) => N("role", P))
          }, null, 8, ["meeting-id", "focus"])) : (e.openBlock(), e.createElementBlock("section", ym, [
            H[11] || (H[11] = e.createElementVNode(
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
              e.toDisplayString(p.all.length ? C.$t("选择左侧的会议查看详情") : C.$t("新建一场会议，上传录音或文字记录后自动整理纪要")),
              1
              /* TEXT */
            )
          ]))
        ],
        4
        /* STYLE */
      ),
      k.value ? (e.openBlock(), e.createBlock(Xt, {
        key: 1,
        onClose: H[4] || (H[4] = (P) => k.value = !1),
        onCreated: ie
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Em = /* @__PURE__ */ de(Nm, [["__scopeId", "data-v-e424255a"]]), Vm = ["title"], $m = { class: "mm-pc__name" }, bm = { class: "mm-pc__dept" }, hm = /* @__PURE__ */ e.defineComponent({
  __name: "PersonChip",
  props: {
    name: {},
    dept: {},
    plain: { type: Boolean }
  },
  setup(n) {
    const u = n, l = e.computed(() => fe(u.name));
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
        $m,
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
            bm,
            e.toDisplayString(n.dept),
            1
            /* TEXT */
          )
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, Vm));
  }
}), Ze = /* @__PURE__ */ de(hm, [["__scopeId", "data-v-4f4c03f2"]]), _m = { class: "mm-tt" }, Bm = {
  class: "mm-tt__head",
  "aria-hidden": "true"
}, Sm = {
  key: 0,
  class: "mm-tt__empty"
}, Dm = { class: "mm-tt__group" }, wm = ["data-test", "onClick"], Cm = ["data-test", "onClick"], Tm = { class: "mm-tt__title" }, Im = { key: 0 }, Mm = { class: "mm-tt__prog" }, Am = /* @__PURE__ */ e.defineComponent({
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
    const l = n, m = u, N = e.computed(() => ri(l.tasks, l.groupBy)), r = e.reactive({}), i = (c) => (c.key in r ? r[c.key] : c.collapsedByDefault) && !(l.selectedId && c.tasks.some((g) => g.id === l.selectedId) && !(c.key in r));
    function a(c) {
      r[c.key] = !i(c);
    }
    return (c, g) => (e.openBlock(), e.createElementBlock("div", _m, [
      e.createElementVNode("div", Bm, [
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
        Sm,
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
            e.createElementVNode("div", Dm, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(y.title) + " · " + e.toDisplayString(y.tasks.length),
                1
                /* TEXT */
              ),
              y.collapsedByDefault || r[y.key] ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "mm-tt__fold",
                "data-test": `mm-tt-fold-${y.key}`,
                onClick: (k) => a(y)
              }, [
                e.createTextVNode(
                  e.toDisplayString(i(y) ? c.$t("展开") : c.$t("收起")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(i(y) ? "ri-arrow-down-s-line" : "ri-arrow-up-s-line"),
                    "aria-hidden": "true"
                  },
                  null,
                  2
                  /* CLASS */
                )
              ], 8, wm)) : e.createCommentVNode("v-if", !0)
            ]),
            i(y) ? e.createCommentVNode("v-if", !0) : (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              e.renderList(y.tasks, (k) => (e.openBlock(), e.createElementBlock("button", {
                key: k.id,
                type: "button",
                class: e.normalizeClass(["mm-tt__row", { on: k.id === n.selectedId, ended: k.status === "done" || k.status === "cancelled" }]),
                "data-test": `mm-task-row-${k.id}`,
                onClick: (d) => m("select", k)
              }, [
                e.createElementVNode("span", Tm, [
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
                      e.toDisplayString(e.unref(ht)(k.due)) + " ",
                      1
                      /* TEXT */
                    ),
                    k.overdue && k.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                      "small",
                      Im,
                      e.toDisplayString(c.$t("逾期 {n} 天", { n: k.overdueDays })),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0)
                  ],
                  2
                  /* CLASS */
                ),
                e.createElementVNode("span", Mm, [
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
                      class: e.normalizeClass(["mm-tag", e.unref(Yt)(k)])
                    },
                    e.toDisplayString(e.unref(ai)(k)),
                    3
                    /* TEXT, CLASS */
                  )
                ])
              ], 10, Cm))),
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
}), xt = /* @__PURE__ */ de(Am, [["__scopeId", "data-v-f1ba1ed1"]]), zm = {
  class: "mm-ob",
  "data-test": "mm-objection-panel"
}, Lm = {
  key: 0,
  class: "ss-note danger"
}, jm = { class: "mm-ob__title" }, Fm = { class: "ss-chip" }, Pm = { class: "mm-ob__sides" }, Um = {
  class: "mm-ob__side raiser",
  "data-test": "mm-ob-raiser"
}, Om = {
  key: 0,
  class: "strong"
}, Rm = {
  class: "mm-ob__side owner",
  "data-test": "mm-ob-owner"
}, qm = {
  key: 0,
  class: "strong"
}, Km = {
  key: 1,
  class: "muted"
}, Hm = { key: 2 }, Wm = {
  key: 0,
  class: "mm-ob__box",
  "data-test": "mm-ob-review"
}, Gm = { class: "sub" }, Ym = { class: "mm-ob__btns" }, Jm = ["disabled"], Qm = ["disabled"], Zm = ["disabled"], Xm = {
  key: 1,
  class: "mm-ob__box",
  "data-test": "mm-ob-reply"
}, xm = { class: "sub" }, eu = { class: "mm-ob__btns" }, tu = ["disabled"], lu = ["disabled"], nu = {
  key: 2,
  class: "mm-ob__box",
  "data-test": "mm-ob-arbitrate"
}, au = { class: "sub" }, ou = { class: "mm-ob__btns" }, su = ["disabled"], ru = ["disabled"], iu = ["disabled"], cu = {
  key: 3,
  class: "ss-note info"
}, du = {
  key: 4,
  class: "mm-ob__form",
  "data-test": "mm-ob-form"
}, mu = { class: "ss-muted" }, uu = { class: "ss-field" }, pu = { class: "ss-field" }, vu = { class: "ss-field" }, ku = { class: "ss-field" }, gu = ["placeholder"], yu = { class: "ss-actions" }, fu = ["disabled"], Nu = {
  key: 2,
  class: "ss-empty"
}, Eu = {
  key: 3,
  class: "mm-ob__hist"
}, Vu = { class: "ss-chip" }, $u = { class: "mm-ob__log" }, bu = {
  key: 0,
  class: "ss-muted"
}, hu = {
  key: 1,
  class: "mm-tl",
  "data-test": "mm-ob-log"
}, _u = /* @__PURE__ */ e.defineComponent({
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
    }, r = Me.useDialog(), i = $e.useNotificationStore(), a = e.ref(!1), c = e.ref(""), g = e.ref(""), y = e.ref(""), k = e.reactive({ title: "", standard: "", due: "" }), d = e.computed(() => Ke(l.task) ? l.task.objection : null), E = e.computed(() => $t(l.names, d.value?.raisedBy, l.task.assigneeName)), b = e.computed(() => {
      const T = d.value?.review;
      return T ? T.decision === "adopt" ? t.t("已采纳") : t.t("已驳回") : t.t("待复核");
    }), p = e.computed(() => !!(l.can.review || l.can.reply || l.can.escalate || l.can.arbitrate)), s = e.computed(() => {
      const T = d.value?.stage;
      return T === "review" ? t.t("等待任务负责人 {name} 复核", { name: l.task.ownerName }) : T === "dept_reply" ? t.t("任务负责人已驳回，等待部门负责人 {name} 接受驳回或提交裁决", { name: E.value }) : T === "arbitration" ? t.t("已提交裁决，等待项目负责人裁决") : "";
    }), f = e.computed(() => [...l.task.objectionHistory ?? []].sort((T, j) => (j.resolvedAt || j.raisedAt) - (T.resolvedAt || T.raisedAt))), $ = e.computed(() => ui(l.task.events));
    e.watch(() => [l.task.id, d.value?.stage], () => {
      g.value = "", c.value = "";
    });
    function D(T) {
      Object.assign(k, ki(l.task)), y.value = "", g.value = T;
    }
    async function w(T, j, V) {
      a.value = !0, c.value = "";
      try {
        return await x(T, j), i.success(V), g.value = "", m("changed"), !0;
      } catch (_) {
        return c.value = le.errorMessage(_), !1;
      } finally {
        a.value = !1;
      }
    }
    async function L() {
      const T = l.task.id, j = y.value.trim(), V = vi(k, l.task);
      switch (g.value) {
        case "review_adopt":
          await w("task.objection.review", { id: T, decision: "adopt", note: j, changes: V }, t.t("已采纳，任务回到待接收，等待部门负责人重新确认"));
          break;
        case "review_reject":
          await w("task.objection.review", { id: T, decision: "reject", note: j }, t.t("已驳回，等待部门负责人回应"));
          break;
        case "arb_keep":
          await w("task.objection.arbitrate", { id: T, decision: "keep", note: j }, t.t("已裁决：维持原方案"));
          break;
        case "arb_adjust":
          await w("task.objection.arbitrate", { id: T, decision: "adjust", note: j, changes: V }, t.t("已裁决：按异议调整"));
          break;
      }
    }
    async function I(T) {
      await r.confirm(T === "accept" ? { title: t.t("接受驳回"), message: t.t("接受后异议结束，任务回到发起前的状态，按原方案执行。") } : { title: t.t("提交裁决"), message: t.t("提交后由项目负责人裁决，裁决结果为最终结果。") }) && await w("task.objection.reply", { id: l.task.id, decision: T }, T === "accept" ? t.t("已接受驳回") : t.t("已提交项目负责人裁决"));
    }
    async function J(T) {
      const j = await r.prompt({
        title: t.t("删除该任务"),
        message: t.t("删除后任务变为「已取消」（终态，结项时视同完成），并通知相关负责人。请写明原因："),
        placeholder: t.t("例如：该事项已并入其它任务"),
        confirmLabel: t.t("删除任务")
      });
      if (j === null) return;
      const V = j.trim() || t.t("删除该任务");
      T === "review" ? await w("task.objection.review", { id: l.task.id, decision: "adopt", note: V, changes: { cancel: !0 } }, t.t("任务已删除")) : await w("task.objection.arbitrate", { id: l.task.id, decision: "adjust", note: V, changes: { cancel: !0 } }, t.t("任务已删除"));
    }
    return (T, j) => (e.openBlock(), e.createElementBlock("div", zm, [
      c.value ? (e.openBlock(), e.createElementBlock("p", Lm, [
        j[13] || (j[13] = e.createElementVNode(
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
          e.createElementVNode("h4", jm, [
            e.createTextVNode(
              e.toDisplayString(T.$t("当前分歧：{t}", { t: e.unref(ft)[d.value.target] })) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Fm,
              e.toDisplayString(d.value.kind === "change" ? T.$t("执行中申请变更") : T.$t("接收时提出异议")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", Pm, [
            e.createElementVNode("article", Um, [
              e.createElementVNode("header", null, [
                e.createElementVNode(
                  "i",
                  {
                    class: "av",
                    style: e.normalizeStyle({ background: e.unref(fe)(E.value).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(fe)(E.value).text),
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
                  e.toDisplayString(T.$t("部门负责人")),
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
              d.value.suggestion || d.value.suggestedDue ? (e.openBlock(), e.createElementBlock("p", Om, [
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
                      e.toDisplayString(d.value.suggestion ? T.$t("，") : "") + e.toDisplayString(T.$t("建议截止调整为 {d}", { d: e.unref(ht)(d.value.suggestedDue) })),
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
                e.toDisplayString(e.unref(xe)(d.value.raisedAt)),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("article", Rm, [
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
                  e.toDisplayString(b.value),
                  1
                  /* TEXT */
                )
              ]),
              d.value.review ? (e.openBlock(), e.createElementBlock(
                "p",
                qm,
                e.toDisplayString(d.value.review.note || "—"),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "p",
                Km,
                e.toDisplayString(T.$t("还没有复核意见")),
                1
                /* TEXT */
              )),
              d.value.review ? (e.openBlock(), e.createElementBlock(
                "time",
                Hm,
                e.toDisplayString(e.unref(xe)(d.value.review.at)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 任务负责人复核 "),
          n.can.review ? (e.openBlock(), e.createElementBlock("section", Wm, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(T.$t("你的复核")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              Gm,
              e.toDisplayString(T.$t("采纳后任务回到待接收，由部门负责人重新确认；驳回后由部门负责人决定接受驳回还是提交裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", Ym, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: a.value,
                "data-test": "mm-ob-reject",
                onClick: j[0] || (j[0] = (V) => D("review_reject"))
              }, e.toDisplayString(T.$t("驳回并说明")), 9, Jm),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-adopt",
                onClick: j[1] || (j[1] = (V) => D("review_adopt"))
              }, e.toDisplayString(T.$t("采纳并调整")), 9, Qm)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: a.value,
              "data-test": "mm-ob-delete-review",
              onClick: j[2] || (j[2] = (V) => J("review"))
            }, [
              e.createTextVNode(
                e.toDisplayString(T.$t("更多：删除该任务")) + " ",
                1
                /* TEXT */
              ),
              j[14] || (j[14] = e.createElementVNode(
                "i",
                { class: "ri-arrow-right-s-line" },
                null,
                -1
                /* CACHED */
              ))
            ], 8, Zm)
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 部门负责人回应驳回 "),
          n.can.reply || n.can.escalate ? (e.openBlock(), e.createElementBlock("section", Xm, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(T.$t("任务负责人驳回了你的异议")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              xm,
              e.toDisplayString(T.$t("接受驳回则回到发起前的状态按原方案执行；不接受可以提交项目负责人裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", eu, [
              n.can.reply ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn",
                disabled: a.value,
                "data-test": "mm-ob-accept-reject",
                onClick: j[3] || (j[3] = (V) => I("accept"))
              }, e.toDisplayString(T.$t("接受驳回")), 9, tu)) : e.createCommentVNode("v-if", !0),
              n.can.escalate ? (e.openBlock(), e.createElementBlock("button", {
                key: 1,
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-escalate",
                onClick: j[4] || (j[4] = (V) => I("escalate"))
              }, e.toDisplayString(T.$t("提交裁决")), 9, lu)) : e.createCommentVNode("v-if", !0)
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 项目负责人裁决 "),
          n.can.arbitrate ? (e.openBlock(), e.createElementBlock("section", nu, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(T.$t("你的裁决（最终结果）")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              au,
              e.toDisplayString(T.$t("裁决后通知任务负责人和部门负责人，记入总结报告")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", ou, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: a.value,
                "data-test": "mm-ob-keep",
                onClick: j[5] || (j[5] = (V) => D("arb_keep"))
              }, e.toDisplayString(T.$t("维持原方案")), 9, su),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-adjust",
                onClick: j[6] || (j[6] = (V) => D("arb_adjust"))
              }, e.toDisplayString(T.$t("按异议调整")), 9, ru)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: a.value,
              "data-test": "mm-ob-delete-arbitrate",
              onClick: j[7] || (j[7] = (V) => J("arbitrate"))
            }, [
              e.createTextVNode(
                e.toDisplayString(T.$t("更多：删除该任务")) + " ",
                1
                /* TEXT */
              ),
              j[15] || (j[15] = e.createElementVNode(
                "i",
                { class: "ri-arrow-right-s-line" },
                null,
                -1
                /* CACHED */
              ))
            ], 8, iu)
          ])) : e.createCommentVNode("v-if", !0),
          p.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", cu, [
            j[16] || (j[16] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(s.value),
              1
              /* TEXT */
            )
          ])),
          e.createCommentVNode(" 复核 / 裁决的说明与调整内容 "),
          g.value ? (e.openBlock(), e.createElementBlock("section", du, [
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
                  mu,
                  e.toDisplayString(T.$t("按异议改好任务内容；没改的项保持原样。")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("label", uu, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(T.$t("任务标题")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": j[8] || (j[8] = (V) => k.title = V),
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
                e.createElementVNode("label", pu, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(T.$t("交付标准")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "textarea",
                    {
                      "onUpdate:modelValue": j[9] || (j[9] = (V) => k.standard = V),
                      rows: "2"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, k.standard]
                  ])
                ]),
                e.createElementVNode("label", vu, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(T.$t("截止日期")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": j[10] || (j[10] = (V) => k.due = V),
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
            e.createElementVNode("label", ku, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(g.value === "review_reject" ? T.$t("驳回理由") : T.$t("说明（可选）")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": j[11] || (j[11] = (V) => y.value = V),
                rows: "3",
                placeholder: g.value === "review_reject" ? T.$t("写明为什么维持原方案，部门负责人会看到") : "",
                "data-test": "mm-ob-note"
              }, null, 8, gu), [
                [e.vModelText, y.value]
              ])
            ]),
            e.createElementVNode("div", yu, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary sm",
                disabled: a.value || g.value === "review_reject" && !y.value.trim(),
                "data-test": "mm-ob-submit",
                onClick: L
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
                  e.toDisplayString(T.$t("确认")),
                  1
                  /* TEXT */
                )
              ], 8, fu),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: j[12] || (j[12] = (V) => g.value = "")
                },
                e.toDisplayString(T.$t("取消")),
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
        Nu,
        e.toDisplayString(T.$t("当前没有处理中的异议")),
        1
        /* TEXT */
      )),
      f.value.length ? (e.openBlock(), e.createElementBlock("section", Eu, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(T.$t("以往的异议")),
          1
          /* TEXT */
        ),
        e.createElementVNode("ul", null, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(f.value, (V) => (e.openBlock(), e.createElementBlock("li", {
              key: V.id
            }, [
              e.createElementVNode(
                "span",
                Vu,
                e.toDisplayString(V.kind === "change" ? T.$t("变更申请") : T.$t("异议")) + " · " + e.toDisplayString(e.unref(ft)[V.target]),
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
                e.toDisplayString(e.unref(pi)(V.outcome)),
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
      e.createElementVNode("section", $u, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(T.$t("变更记录")),
          1
          /* TEXT */
        ),
        $.value.length ? (e.openBlock(), e.createElementBlock("ol", hu, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList($.value, (V, _) => (e.openBlock(), e.createElementBlock("li", { key: _ }, [
              j[17] || (j[17] = e.createElementVNode(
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
                    e.toDisplayString(e.unref($t)(n.names, V.by, V.by)),
                    1
                    /* TEXT */
                  ),
                  e.createTextVNode(
                    " " + e.toDisplayString(e.unref(mi)(V)),
                    1
                    /* TEXT */
                  ),
                  V.note ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(T.$t("：")) + e.toDisplayString(V.note),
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
          bu,
          e.toDisplayString(T.$t("没有变更记录")),
          1
          /* TEXT */
        ))
      ])
    ]));
  }
}), Bu = /* @__PURE__ */ de(_u, [["__scopeId", "data-v-16692f6c"]]), Su = ["aria-label"], Du = ["aria-label"], wu = {
  key: 0,
  class: "mm-td__loading"
}, Cu = {
  key: 1,
  class: "ss-note danger"
}, Tu = { class: "mm-td__head" }, Iu = { class: "mm-td__meta" }, Mu = {
  class: "mm-td__tabs",
  role: "tablist"
}, Au = ["aria-selected", "data-test", "onClick"], zu = ["aria-label"], Lu = { class: "mm-td__body" }, ju = {
  key: 0,
  class: "mm-td__dl"
}, Fu = { class: "pre" }, Pu = { class: "pre" }, Uu = { class: "mm-td__prog" }, Ou = { class: "mm-td__log" }, Ru = {
  key: 0,
  class: "ss-empty"
}, qu = {
  key: 1,
  class: "mm-tl"
}, Ku = {
  key: 0,
  class: "mm-tl__note"
}, Hu = {
  key: 3,
  class: "mm-td__form",
  "data-test": "mm-form-progress"
}, Wu = { class: "mm-td__range" }, Gu = { class: "mm-td__status" }, Yu = { class: "mm-tag brand" }, Ju = { class: "ss-field" }, Qu = ["placeholder"], Zu = { class: "ss-actions" }, Xu = ["disabled"], xu = {
  key: 4,
  class: "mm-td__form",
  "data-test": "mm-form-complete"
}, ep = { class: "ss-muted" }, tp = { class: "ss-field" }, lp = ["placeholder"], np = { class: "ss-actions" }, ap = ["disabled"], op = {
  key: 5,
  class: "mm-td__form",
  "data-test": "mm-form-raise"
}, sp = { class: "ss-muted" }, rp = ["aria-label"], ip = ["value"], cp = { class: "ss-field" }, dp = ["placeholder"], mp = { class: "ss-field" }, up = ["placeholder"], pp = {
  key: 0,
  class: "ss-field"
}, vp = ["min"], kp = { class: "ss-actions" }, gp = ["disabled"], yp = {
  key: 0,
  class: "mm-td__foot"
}, fp = ["disabled"], Np = ["disabled"], Ep = ["disabled"], Vp = ["disabled"], $p = ["disabled"], bp = /* @__PURE__ */ e.defineComponent({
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
    ], r = $e.useNotificationStore(), i = e.ref(null), a = e.ref(!1), c = e.ref(!1), g = e.ref(""), y = e.ref("detail"), k = e.ref(""), d = e.reactive({ percent: 0, note: "" }), E = e.ref(""), b = e.reactive({ target: "time", reason: "", suggestion: "", suggestedDue: "" }), p = e.computed(() => i.value?.task ?? null), s = e.computed(() => i.value?.can ?? {}), f = e.computed(() => !!p.value && Ke(p.value)), $ = e.computed(() => !!(s.value.accept || s.value.object || s.value.progress || s.value.complete || s.value.change)), D = e.computed(() => [...p.value?.progressLog ?? []].sort((B, v) => v.at - B.at)), w = e.computed(() => s.value.object ? t.t("提出异议") : t.t("申请变更")), L = (B) => B === "done" ? "ok" : B === "in_progress" ? "brand" : B === "to_accept" ? "warn" : "";
    let I = 0, J = !1;
    e.onBeforeUnmount(() => {
      J = !0;
    });
    async function T(B) {
      const v = l.taskId;
      if (!v) return;
      const C = ++I;
      a.value = !0, g.value = "";
      try {
        const H = await x("task.get", { id: v });
        if (J || C !== I || v !== l.taskId) return;
        i.value = H, m("role", yi(H.task, me.value?.me.person?.id, H.project?.ownerId, H.can)), B && (y.value = gi(H.task, H.can), k.value = "");
      } catch (H) {
        if (J || C !== I) return;
        g.value = le.errorMessage(H), B && (i.value = null);
      } finally {
        !J && C === I && (a.value = !1);
      }
    }
    e.watch(() => l.taskId, () => {
      i.value = null, k.value = "", g.value = "", T(!0);
    }, { immediate: !0 }), e.watch(() => l.refreshSeq, () => {
      T(!1);
    });
    function j(B) {
      const v = p.value;
      v && (B === "progress" && Object.assign(d, { percent: Le(v.percent), note: "" }), B === "complete" && (E.value = ""), B === "raise" && Object.assign(b, { target: "time", reason: "", suggestion: "", suggestedDue: "" }), k.value = B);
    }
    async function V(B, v, C) {
      if (c.value) return;
      const H = l.taskId;
      c.value = !0, g.value = "";
      try {
        if (await x(B, v), J) return;
        r.success(C), k.value = "", l.taskId === H ? await _() : m("changed");
      } catch (P) {
        !J && l.taskId === H && (g.value = le.errorMessage(P));
      } finally {
        J || (c.value = !1);
      }
    }
    async function _() {
      await T(!1), m("changed");
    }
    function O() {
      return V("task.accept", { id: l.taskId }, t.t("已接收任务"));
    }
    function ae() {
      const B = Math.max(0, Math.min(100, Math.round(Number(d.percent) || 0)));
      return V("task.progress", { id: l.taskId, percent: B, note: d.note.trim(), status: "in_progress" }, t.t("进度已更新"));
    }
    function ie() {
      return V("task.complete", { id: l.taskId, note: E.value.trim() || void 0 }, t.t("已标记完成，已通知任务负责人"));
    }
    function W() {
      const B = {
        id: l.taskId,
        target: b.target,
        reason: b.reason.trim(),
        suggestion: b.suggestion.trim()
      };
      return b.target === "time" && b.suggestedDue && (B.suggestedDue = b.suggestedDue), V("task.objection.raise", B, t.t("已提交，等待任务负责人复核")).then(() => {
        g.value || (y.value = "objection");
      });
    }
    return (B, v) => (e.openBlock(), e.createElementBlock("aside", {
      class: "mm-td",
      "aria-label": B.$t("任务详情"),
      "data-test": "mm-task-detail"
    }, [
      e.createElementVNode("button", {
        type: "button",
        class: "mm-td__close",
        "aria-label": B.$t("关闭"),
        "data-test": "mm-task-detail-close",
        onClick: v[0] || (v[0] = (C) => m("close"))
      }, [...v[18] || (v[18] = [
        e.createElementVNode(
          "i",
          { class: "ri-close-line" },
          null,
          -1
          /* CACHED */
        )
      ])], 8, Du),
      a.value && !i.value ? (e.openBlock(), e.createElementBlock("p", wu, [
        v[19] || (v[19] = e.createElementVNode(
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
      g.value ? (e.openBlock(), e.createElementBlock("p", Cu, [
        v[20] || (v[20] = e.createElementVNode(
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
      i.value && p.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createElementVNode("header", Tu, [
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["mm-tag", e.unref(Yt)(p.value)]),
                "data-test": "mm-task-status"
              },
              e.toDisplayString(e.unref(oi)(p.value)),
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
            e.createElementVNode("p", Iu, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(p.value.deptName) + " · " + e.toDisplayString(p.value.assigneeName),
                1
                /* TEXT */
              ),
              v[21] || (v[21] = e.createElementVNode(
                "i",
                { "aria-hidden": "true" },
                "|",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(B.$t("任务负责人 {name}", { name: p.value.ownerName })),
                1
                /* TEXT */
              ),
              v[22] || (v[22] = e.createElementVNode(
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
                    e.toDisplayString(B.$t("截止 {d}", { d: e.unref(ht)(p.value.due) })),
                    1
                    /* TEXT */
                  ),
                  f.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(B.$t("（处理期间照常计时）")),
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
                        " · " + e.toDisplayString(B.$t("逾期 {n} 天", { n: p.value.overdueDays })),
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
          e.createElementVNode("nav", Mu, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(N, (C) => e.createElementVNode("button", {
                key: C.key,
                type: "button",
                role: "tab",
                "aria-selected": y.value === C.key,
                class: e.normalizeClass({ on: y.value === C.key }),
                "data-test": `mm-td-tab-${C.key}`,
                onClick: (H) => y.value = C.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(C.title),
                  1
                  /* TEXT */
                ),
                C.key === "objection" && f.value ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  class: "mm-dot",
                  "aria-label": B.$t("有处理中的异议")
                }, null, 8, zu)) : e.createCommentVNode("v-if", !0)
              ], 10, Au)),
              64
              /* STABLE_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", Lu, [
            e.createCommentVNode(" 详情 "),
            y.value === "detail" ? (e.openBlock(), e.createElementBlock("dl", ju, [
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(B.$t("来源会议")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: v[1] || (v[1] = (C) => e.unref(Be)({ kind: "meeting", id: p.value.meetingId }))
                  },
                  e.toDisplayString(p.value.meetingTitle || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(B.$t("所属项目")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: v[2] || (v[2] = (C) => e.unref(Be)({ kind: "project", id: p.value.projectId }))
                  },
                  e.toDisplayString(p.value.projectName || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(B.$t("责任部门")),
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
                e.toDisplayString(B.$t("任务负责人")),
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
                e.toDisplayString(B.$t("执行事项")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                Fu,
                e.toDisplayString(p.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(B.$t("交付标准")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                Pu,
                e.toDisplayString(p.value.standard || "—"),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(B.$t("完成时间")),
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
                        e.toDisplayString(B.$t("（逾期 {n} 天）", { n: p.value.overdueDays })),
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
                e.toDisplayString(B.$t("当前进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", Uu, [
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
                e.toDisplayString(B.$t("下发时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                null,
                e.toDisplayString(e.unref(je)(p.value.createdAt)),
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
                    e.toDisplayString(B.$t("接收时间")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(je)(p.value.acceptedAt)),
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
                    e.toDisplayString(B.$t("完成于")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(je)(p.value.doneAt)),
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
                e.createElementVNode("div", Ou, [
                  D.value.length ? (e.openBlock(), e.createElementBlock("ol", qu, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(D.value, (C, H) => (e.openBlock(), e.createElementBlock("li", { key: H }, [
                        v[23] || (v[23] = e.createElementVNode(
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
                              e.toDisplayString(e.unref($t)(i.value.names, C.by, C.by)),
                              1
                              /* TEXT */
                            ),
                            e.createTextVNode(
                              " " + e.toDisplayString(B.$t("更新进度到 {n}%", { n: e.unref(Le)(C.percent) })) + " · ",
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-tag sm", L(C.status)])
                              },
                              e.toDisplayString(e.unref(et)[C.status]),
                              3
                              /* TEXT, CLASS */
                            )
                          ]),
                          C.note ? (e.openBlock(), e.createElementBlock(
                            "p",
                            Ku,
                            e.toDisplayString(C.note),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          e.createElementVNode(
                            "time",
                            null,
                            e.toDisplayString(e.unref(xe)(C.at)),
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
                    Ru,
                    e.toDisplayString(B.$t("还没有进度记录")),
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
                e.createVNode(Bu, {
                  task: p.value,
                  can: i.value.can,
                  names: i.value.names,
                  onChanged: _
                }, null, 8, ["task", "can", "names"])
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )),
            e.createCommentVNode(" 动作表单 "),
            k.value === "progress" ? (e.openBlock(), e.createElementBlock("section", Hu, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(B.$t("更新进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", Wu, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(B.$t("完成百分比")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": v[3] || (v[3] = (C) => d.percent = C),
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
                    "onUpdate:modelValue": v[4] || (v[4] = (C) => d.percent = C),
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
                v[24] || (v[24] = e.createElementVNode(
                  "em",
                  null,
                  "%",
                  -1
                  /* CACHED */
                ))
              ]),
              e.createElementVNode("p", Gu, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(B.$t("状态")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  Yu,
                  e.toDisplayString(e.unref(et).in_progress),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(p.value.status === "not_started" ? B.$t("第一次更新进度后，任务从「未开始」变为「进行中」；做完了用「标记完成」") : B.$t("做完了用「标记完成」")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("label", Ju, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(B.$t("说明")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": v[5] || (v[5] = (C) => d.note = C),
                  rows: "3",
                  placeholder: B.$t("这周做了什么、遇到什么问题"),
                  "data-test": "mm-progress-note"
                }, null, 8, Qu), [
                  [e.vModelText, d.note]
                ])
              ]),
              e.createElementVNode("div", Zu, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: c.value,
                  "data-test": "mm-progress-submit",
                  onClick: ae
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
                    e.toDisplayString(B.$t("提交进度")),
                    1
                    /* TEXT */
                  )
                ], 8, Xu),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: v[6] || (v[6] = (C) => k.value = "")
                  },
                  e.toDisplayString(B.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            k.value === "complete" ? (e.openBlock(), e.createElementBlock("section", xu, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(B.$t("标记完成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                ep,
                e.toDisplayString(B.$t("标记后通知任务负责人 {name}；完成后不能再改进度。", { name: p.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", tp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(B.$t("完成说明（可选）")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": v[7] || (v[7] = (C) => E.value = C),
                  rows: "3",
                  placeholder: B.$t("交付物放在哪里、和交付标准的对照")
                }, null, 8, lp), [
                  [e.vModelText, E.value]
                ])
              ]),
              e.createElementVNode("div", np, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: c.value,
                  "data-test": "mm-complete-submit",
                  onClick: ie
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
                    e.toDisplayString(B.$t("确认完成")),
                    1
                    /* TEXT */
                  )
                ], 8, ap),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: v[8] || (v[8] = (C) => k.value = "")
                  },
                  e.toDisplayString(B.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            k.value === "raise" ? (e.openBlock(), e.createElementBlock("section", op, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(w.value),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                sp,
                e.toDisplayString(B.$t("提交后由任务负责人 {name} 复核；处理期间任务照常计时，原截止日有效。", { name: p.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("div", {
                class: "mm-td__radios",
                role: "radiogroup",
                "aria-label": B.$t("分歧点")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(ft), (C, H) => (e.openBlock(), e.createElementBlock(
                    "label",
                    {
                      key: H,
                      class: e.normalizeClass({ on: b.target === H })
                    },
                    [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": v[9] || (v[9] = (P) => b.target = P),
                        type: "radio",
                        value: H
                      }, null, 8, ip), [
                        [e.vModelRadio, b.target]
                      ]),
                      e.createTextVNode(
                        e.toDisplayString(C),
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
              ], 8, rp),
              e.createElementVNode("label", cp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(B.$t("原因")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": v[10] || (v[10] = (C) => b.reason = C),
                  rows: "3",
                  placeholder: B.$t("为什么按原方案做不了"),
                  "data-test": "mm-raise-reason"
                }, null, 8, dp), [
                  [e.vModelText, b.reason]
                ])
              ]),
              e.createElementVNode("label", mp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(B.$t("建议")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": v[11] || (v[11] = (C) => b.suggestion = C),
                  rows: "2",
                  placeholder: B.$t("你建议怎么调整"),
                  "data-test": "mm-raise-suggestion"
                }, null, 8, up), [
                  [e.vModelText, b.suggestion]
                ])
              ]),
              b.target === "time" ? (e.openBlock(), e.createElementBlock("label", pp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(B.$t("建议的新截止日")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": v[12] || (v[12] = (C) => b.suggestedDue = C),
                  type: "date",
                  min: e.unref(ci)(),
                  "data-test": "mm-raise-due"
                }, null, 8, vp), [
                  [e.vModelText, b.suggestedDue]
                ])
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", kp, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: c.value || !b.reason.trim() || !b.suggestion.trim(),
                  "data-test": "mm-raise-submit",
                  onClick: W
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
                    e.toDisplayString(B.$t("提交")),
                    1
                    /* TEXT */
                  )
                ], 8, gp),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: v[13] || (v[13] = (C) => k.value = "")
                  },
                  e.toDisplayString(B.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          $.value && !k.value ? (e.openBlock(), e.createElementBlock("footer", yp, [
            s.value.accept ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              disabled: c.value,
              "data-test": "mm-task-accept",
              onClick: O
            }, [
              v[25] || (v[25] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-circle-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(B.$t("接收任务")),
                1
                /* TEXT */
              )
            ], 8, fp)) : e.createCommentVNode("v-if", !0),
            s.value.object ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: c.value,
              "data-test": "mm-task-object",
              onClick: v[14] || (v[14] = (C) => j("raise"))
            }, [
              v[26] || (v[26] = e.createElementVNode(
                "i",
                { class: "ri-question-answer-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(B.$t("提出异议")),
                1
                /* TEXT */
              )
            ], 8, Np)) : e.createCommentVNode("v-if", !0),
            s.value.progress ? (e.openBlock(), e.createElementBlock("button", {
              key: 2,
              type: "button",
              class: "ss-btn primary",
              disabled: c.value,
              "data-test": "mm-task-progress",
              onClick: v[15] || (v[15] = (C) => j("progress"))
            }, [
              v[27] || (v[27] = e.createElementVNode(
                "i",
                { class: "ri-line-chart-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(B.$t("更新进度")),
                1
                /* TEXT */
              )
            ], 8, Ep)) : e.createCommentVNode("v-if", !0),
            s.value.complete ? (e.openBlock(), e.createElementBlock("button", {
              key: 3,
              type: "button",
              class: "ss-btn",
              disabled: c.value,
              "data-test": "mm-task-complete",
              onClick: v[16] || (v[16] = (C) => j("complete"))
            }, [
              v[28] || (v[28] = e.createElementVNode(
                "i",
                { class: "ri-check-double-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(B.$t("标记完成")),
                1
                /* TEXT */
              )
            ], 8, Vp)) : e.createCommentVNode("v-if", !0),
            s.value.change ? (e.openBlock(), e.createElementBlock("button", {
              key: 4,
              type: "button",
              class: "ss-btn ghost",
              disabled: c.value,
              "data-test": "mm-task-change",
              onClick: v[17] || (v[17] = (C) => j("raise"))
            }, [
              v[29] || (v[29] = e.createElementVNode(
                "i",
                { class: "ri-edit-2-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(B.$t("申请变更")),
                1
                /* TEXT */
              )
            ], 8, $p)) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 8, Su));
  }
}), hp = /* @__PURE__ */ de(bp, [["__scopeId", "data-v-960b84a7"]]), _p = {
  class: "mm-tasks",
  "data-test": "mm-tasks-tab"
}, Bp = { class: "mm-pagehead" }, Sp = { class: "mm-search" }, Dp = ["placeholder", "aria-label"], wp = {
  key: 0,
  class: "mm-banner",
  "data-test": "mm-plan-banner"
}, Cp = { class: "mm-banner__n" }, Tp = { class: "mm-banner__text" }, Ip = {
  key: 1,
  class: "ss-note danger"
}, Mp = { class: "mm-tasks__main" }, Ap = { class: "mm-tasks__bar" }, zp = ["aria-label"], Lp = ["aria-selected", "title", "data-test", "onClick"], jp = { class: "mm-select" }, Fp = { value: "status" }, Pp = { value: "project" }, Up = { value: "dept" }, Op = { class: "mm-select" }, Rp = { value: "" }, qp = ["value"], Kp = ["disabled", "aria-label", "title"], Hp = /* @__PURE__ */ e.defineComponent({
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
    }, r = e.ref("all"), i = e.ref("status"), a = e.ref(""), c = e.ref(""), g = e.ref([]), y = e.ref([]), k = e.ref([]), d = e.ref(""), E = e.ref(0), b = e.ref(!1), p = e.ref(""), s = l, f = e.computed(() => ii(g.value, c.value)), $ = e.computed(() => {
      const W = k.value[0];
      if (!W) return "";
      const B = [W.title, W.subtitle].filter(Boolean).join(" · ");
      return k.value.length > 1 ? t.t("{line} 等 {n} 份", { line: B, n: k.value.length }) : B;
    });
    let D = 0;
    async function w() {
      const W = ++D;
      b.value = !0;
      try {
        const B = await x("task.list", { view: r.value, projectId: a.value || void 0 });
        if (W !== D) return;
        g.value = Array.isArray(B) ? B : [], p.value = "";
      } catch (B) {
        W === D && (p.value = le.errorMessage(B));
      } finally {
        W === D && (b.value = !1);
      }
    }
    async function L() {
      const [W, B] = await Promise.allSettled([
        x("project.list", {}),
        x("home.get")
      ]);
      W.status === "fulfilled" && Array.isArray(W.value) && (y.value = W.value.map((v) => ({ id: v.id, name: v.name }))), B.status === "fulfilled" && (k.value = (B.value?.todos ?? []).filter((v) => v.type === "confirm_plan"));
    }
    async function I() {
      E.value += 1, await Promise.all([w(), L()]);
    }
    e.watch([r, a], () => {
      w();
    });
    function J(W) {
      st.value = W, s("role", W);
    }
    e.watch(d, (W) => {
      W || J("");
    });
    function T() {
      const W = Ie.value;
      if (W.tab !== "tasks" || W.link?.kind !== "task") return;
      const B = W.link.id;
      d.value = B, c.value = "", !g.value.some((v) => v.id === B) && (r.value !== "all" || a.value) && (r.value = "all", a.value = "");
    }
    e.watch(() => Ie.value.seq, T);
    let j = null, V = null, _ = 0;
    function O() {
      j && clearTimeout(j), j = setTimeout(() => {
        j = null, _ = Date.now(), I();
      }, 250);
    }
    function ae() {
      j || Date.now() - _ < 800 || O();
    }
    u({ refresh: ae });
    let ie = !1;
    return e.onMounted(async () => {
      T(), _ = Date.now(), await I(), !ie && (T(), V = Pe((W) => {
        W.type !== "changed" || !["all", "task", "meeting", "project", "org"].includes(W.scope) || O();
      }));
    }), e.onBeforeUnmount(() => {
      ie = !0, V?.(), V = null, j && clearTimeout(j), st.value = "";
    }), (W, B) => (e.openBlock(), e.createElementBlock("div", _p, [
      e.createElementVNode("header", Bp, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(W.$t("任务")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(W.$t("会议决议拆出的任务，在这里接收、跟进、处理异议")),
          1
          /* TEXT */
        ),
        B[7] || (B[7] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", Sp, [
          B[6] || (B[6] = e.createElementVNode(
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
            "onUpdate:modelValue": B[0] || (B[0] = (v) => c.value = v),
            type: "search",
            placeholder: W.$t("搜索任务"),
            "aria-label": W.$t("搜索任务"),
            "data-test": "mm-tasks-search"
          }, null, 8, Dp), [
            [e.vModelText, c.value]
          ])
        ])
      ]),
      k.value.length ? (e.openBlock(), e.createElementBlock("section", wp, [
        e.createElementVNode(
          "span",
          Cp,
          e.toDisplayString(k.value.length),
          1
          /* TEXT */
        ),
        e.createElementVNode("div", Tp, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(W.$t("{n} 份执行方案待你确认", { n: k.value.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString($.value),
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
            onClick: B[1] || (B[1] = (v) => e.unref(Be)(k.value[0].link))
          },
          e.toDisplayString(W.$t("去确认方案")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      p.value ? (e.openBlock(), e.createElementBlock("p", Ip, [
        B[8] || (B[8] = e.createElementVNode(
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
          class: e.normalizeClass(["mm-tasks__card", { split: !!d.value }])
        },
        [
          e.createElementVNode("div", Mp, [
            e.createElementVNode("div", Ap, [
              e.createElementVNode("div", {
                class: "mm-seg",
                role: "tablist",
                "aria-label": W.$t("任务视图")
              }, [
                (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(m, (v) => e.createElementVNode("button", {
                    key: v.key,
                    type: "button",
                    role: "tab",
                    "aria-selected": r.value === v.key,
                    class: e.normalizeClass({ on: r.value === v.key }),
                    title: v.hint,
                    "data-test": `mm-tasks-view-${v.key}`,
                    onClick: (C) => r.value = v.key
                  }, e.toDisplayString(v.title), 11, Lp)),
                  64
                  /* STABLE_FRAGMENT */
                ))
              ], 8, zp),
              e.createElementVNode("label", jp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(W.$t("分组：")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "select",
                  {
                    "onUpdate:modelValue": B[2] || (B[2] = (v) => i.value = v),
                    "data-test": "mm-tasks-groupby"
                  },
                  [
                    e.createElementVNode(
                      "option",
                      Fp,
                      e.toDisplayString(W.$t("状态")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "option",
                      Pp,
                      e.toDisplayString(W.$t("项目")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "option",
                      Up,
                      e.toDisplayString(W.$t("部门")),
                      1
                      /* TEXT */
                    )
                  ],
                  512
                  /* NEED_PATCH */
                ), [
                  [e.vModelSelect, i.value]
                ]),
                B[9] || (B[9] = e.createElementVNode(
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
              e.createElementVNode("label", Op, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(W.$t("项目：")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "select",
                  {
                    "onUpdate:modelValue": B[3] || (B[3] = (v) => a.value = v),
                    "data-test": "mm-tasks-project"
                  },
                  [
                    e.createElementVNode(
                      "option",
                      Rp,
                      e.toDisplayString(W.$t("全部")),
                      1
                      /* TEXT */
                    ),
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(y.value, (v) => (e.openBlock(), e.createElementBlock("option", {
                        key: v.id,
                        value: v.id
                      }, e.toDisplayString(v.name), 9, qp))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ],
                  512
                  /* NEED_PATCH */
                ), [
                  [e.vModelSelect, a.value]
                ]),
                B[10] || (B[10] = e.createElementVNode(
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
              B[11] || (B[11] = e.createElementVNode(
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
                "aria-label": W.$t("刷新"),
                title: W.$t("刷新"),
                onClick: I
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
              ], 8, Kp)
            ]),
            e.createVNode(xt, {
              tasks: f.value,
              "group-by": i.value,
              "selected-id": d.value,
              "empty-text": b.value ? W.$t("加载中…") : c.value ? W.$t("没有匹配「{q}」的任务", { q: c.value }) : N[r.value],
              onSelect: B[4] || (B[4] = (v) => d.value = v.id)
            }, null, 8, ["tasks", "group-by", "selected-id", "empty-text"])
          ]),
          d.value ? (e.openBlock(), e.createBlock(hp, {
            key: d.value,
            "task-id": d.value,
            "refresh-seq": E.value,
            onClose: B[5] || (B[5] = (v) => d.value = ""),
            onChanged: I,
            onRole: J
          }, null, 8, ["task-id", "refresh-seq"])) : e.createCommentVNode("v-if", !0)
        ],
        2
        /* CLASS */
      )
    ]));
  }
}), Wp = /* @__PURE__ */ de(Hp, [["__scopeId", "data-v-6a0cb0ba"]]), Gp = {
  class: "mm-rv",
  "data-test": "mm-report-view"
}, Yp = { class: "mm-rv__head" }, Jp = { class: "mm-rv__meta" }, Qp = { key: 0 }, Zp = { key: 1 }, Xp = {
  key: 2,
  class: "ok"
}, xp = ["aria-label"], ev = { key: 0 }, tv = { class: "mm-rv__hint" }, lv = ["innerHTML"], nv = /* @__PURE__ */ e.defineComponent({
  __name: "ReportView",
  props: {
    report: {},
    approverName: {}
  },
  setup(n) {
    const u = n, l = e.computed(() => u.report.stats ?? { total: 0, done: 0, cancelled: 0, overdue: 0, onTime: 0, late: 0, completionRate: 0 }), m = e.computed(() => vt.renderMarkdown(u.report.markdown || ""));
    return (N, r) => (e.openBlock(), e.createElementBlock("article", Gp, [
      e.createElementVNode("header", Yp, [
        e.createElementVNode("div", Jp, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(n.report.kind === "summary" ? N.$t("项目总结报告") : N.$t("进度汇总报告")),
            1
            /* TEXT */
          ),
          n.report.periodFrom && n.report.periodTo ? (e.openBlock(), e.createElementBlock(
            "span",
            Qp,
            e.toDisplayString(N.$t("统计区间 {a} ~ {b}", { a: e.unref(Nt)(n.report.periodFrom), b: e.unref(Nt)(n.report.periodTo) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(N.$t("生成于 {t}", { t: e.unref(je)(n.report.generatedAt) })),
            1
            /* TEXT */
          ),
          n.report.editedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            Zp,
            e.toDisplayString(N.$t("修改于 {t}", { t: e.unref(je)(n.report.editedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          n.report.approvedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            Xp,
            e.toDisplayString(N.$t("{who} 于 {t} 审核通过", { who: n.approverName || "—", t: e.unref(je)(n.report.approvedAt) })),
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
          l.value.cancelled ? (e.openBlock(), e.createElementBlock("li", ev, [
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
        ], 8, xp),
        e.createElementVNode("p", tv, [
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
      }, null, 8, lv)
    ]));
  }
}), el = /* @__PURE__ */ de(nv, [["__scopeId", "data-v-776da457"]]), av = {
  class: "mm-prp",
  "data-test": "mm-project-reports"
}, ov = { class: "mm-prp__bar" }, sv = { class: "ss-muted" }, rv = ["disabled"], iv = {
  key: 0,
  class: "ss-note warn"
}, cv = {
  key: 1,
  class: "ss-note danger"
}, dv = {
  key: 2,
  class: "ss-empty"
}, mv = {
  key: 3,
  class: "mm-prp__split"
}, uv = ["aria-label"], pv = ["aria-selected", "data-test", "onClick"], vv = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectReports",
  props: {
    project: {},
    focusReportId: { default: "" },
    canGenerate: { type: Boolean, default: !1 }
  },
  emits: ["changed"],
  setup(n, { emit: u }) {
    const l = n, m = u, N = $e.useNotificationStore(), r = e.ref(!1), i = e.ref(""), a = e.ref(0), c = e.ref(""), g = e.ref(null);
    let y = null;
    const k = e.computed(() => {
      const p = [...l.project.weeklyReports ?? []];
      return g.value && !p.some((s) => s.id === g.value.id) && p.push(g.value), p.sort((s, f) => f.generatedAt - s.generatedAt);
    }), d = e.computed(() => k.value.find((p) => p.id === c.value) ?? k.value[0] ?? null), E = e.computed(() => me.value?.settings.reportCycleDays ?? 7);
    e.watch(() => [l.project.id, l.focusReportId], () => {
      c.value = l.focusReportId && k.value.some((p) => p.id === l.focusReportId) ? l.focusReportId : "";
    }, { immediate: !0 }), e.watch(() => l.project.id, () => {
      g.value = null, i.value = "";
    });
    async function b() {
      r.value = !0, i.value = "", a.value = 0;
      const p = Date.now();
      y = setInterval(() => {
        a.value = Math.floor((Date.now() - p) / 1e3);
      }, 1e3);
      try {
        const s = await x("project.report.generate", { id: l.project.id });
        s?.id && (g.value = s, c.value = s.id), N.success(t.t("进度报告已生成")), m("changed");
      } catch (s) {
        i.value = le.errorMessage(s);
      } finally {
        r.value = !1, y && clearInterval(y), y = null;
      }
    }
    return e.onBeforeUnmount(() => {
      y && clearInterval(y);
    }), (p, s) => (e.openBlock(), e.createElementBlock("div", av, [
      e.createElementVNode("div", ov, [
        e.createElementVNode(
          "p",
          sv,
          e.toDisplayString(n.canGenerate ? p.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人；项目负责人也可以现在手动生成一份。", { n: E.value }) : p.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人。", { n: E.value })),
          1
          /* TEXT */
        ),
        s[0] || (s[0] = e.createElementVNode(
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
          onClick: b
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
            e.toDisplayString(r.value ? p.$t("生成中… {s} 秒", { s: a.value }) : p.$t("生成一份进度报告")),
            1
            /* TEXT */
          )
        ], 8, rv)) : e.createCommentVNode("v-if", !0)
      ]),
      r.value && a.value > 60 ? (e.openBlock(), e.createElementBlock("p", iv, [
        s[1] || (s[1] = e.createElementVNode(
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
      i.value ? (e.openBlock(), e.createElementBlock("p", cv, [
        s[2] || (s[2] = e.createElementVNode(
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
      k.value.length ? (e.openBlock(), e.createElementBlock("div", mv, [
        e.createElementVNode("ul", {
          class: "mm-prp__list",
          role: "listbox",
          "aria-label": p.$t("进度报告列表")
        }, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(k.value, (f) => (e.openBlock(), e.createElementBlock("li", {
              key: f.id
            }, [
              e.createElementVNode("button", {
                type: "button",
                role: "option",
                "aria-selected": f.id === c.value,
                class: e.normalizeClass({ on: f.id === c.value }),
                "data-test": `mm-report-${f.id}`,
                onClick: ($) => c.value = f.id
              }, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(f.periodFrom && f.periodTo ? `${e.unref(Vt)(f.periodFrom)} ~ ${e.unref(Vt)(f.periodTo)}` : e.unref(je)(f.generatedAt)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(p.$t("完成率 {p}% · 逾期 {n}", { p: e.unref(Le)(f.stats?.completionRate), n: f.stats?.overdue ?? 0 })),
                  1
                  /* TEXT */
                )
              ], 10, pv)
            ]))),
            128
            /* KEYED_FRAGMENT */
          ))
        ], 8, uv),
        d.value ? (e.openBlock(), e.createBlock(el, {
          key: 0,
          report: d.value
        }, null, 8, ["report"])) : e.createCommentVNode("v-if", !0)
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        dv,
        e.toDisplayString(p.$t("还没有进度报告")),
        1
        /* TEXT */
      ))
    ]));
  }
}), kv = /* @__PURE__ */ de(vv, [["__scopeId", "data-v-27c1c06c"]]), gv = {
  class: "mm-psm",
  "data-test": "mm-project-summary"
}, yv = {
  key: 0,
  class: "ss-note danger"
}, fv = {
  key: 1,
  class: "ss-empty"
}, Nv = {
  key: 0,
  class: "mm-psm__wait",
  "data-test": "mm-summary-waiting"
}, Ev = {
  key: 1,
  class: "mm-psm__wait failed",
  "data-test": "mm-summary-missing"
}, Vv = ["disabled"], $v = {
  key: 0,
  class: "ss-note info"
}, bv = {
  key: 1,
  class: "mm-psm__bar"
}, hv = { class: "ss-muted" }, _v = ["disabled"], Bv = ["disabled"], Sv = ["disabled"], Dv = { class: "ss-muted" }, wv = ["disabled"], Cv = ["disabled"], Tv = {
  key: 2,
  class: "ss-note info"
}, Iv = {
  key: 3,
  class: "ss-note ok"
}, Mv = ["aria-label"], Av = /* @__PURE__ */ e.defineComponent({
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
    const l = n, m = u, N = Me.useDialog(), r = $e.useNotificationStore(), i = e.ref(!1), a = e.ref(""), c = e.ref(""), g = e.ref(!1), y = e.ref(""), k = e.ref(Date.now());
    let d = null;
    const E = e.computed(() => l.project.summary ?? null), b = e.computed(() => l.members?.find((L) => L.id === E.value?.approvedBy)?.name || ""), p = e.computed(() => {
      const L = l.project.closeCheck?.at, I = L ? Math.max(0, Math.floor((k.value - L) / 1e3)) : 0;
      return L ? I > 300 ? t.t("已经 {m} 分钟了，比平时慢；可以点「重新生成」再试一次", { m: Math.floor(I / 60) }) : t.t("已用时 {s} 秒；生成完会自动显示在这里", { s: I }) : t.t("生成完会自动显示在这里");
    });
    e.watch(() => l.project.id, () => {
      g.value = !1, c.value = "";
    }), e.onMounted(() => {
      d = setInterval(() => {
        k.value = Date.now();
      }, 1e3);
    }), e.onBeforeUnmount(() => {
      d && clearInterval(d);
    });
    async function s(L, I, J, T) {
      i.value = !0, a.value = L, c.value = "";
      try {
        return await x(I, J), r.success(T), m("changed"), !0;
      } catch (j) {
        return c.value = le.errorMessage(j), !1;
      } finally {
        i.value = !1, a.value = "";
      }
    }
    function f() {
      y.value = E.value?.markdown ?? "", g.value = !0;
    }
    async function $() {
      await s("save", "project.summary.save", { id: l.project.id, markdown: y.value }, t.t("总结报告已保存")) && (g.value = !1);
    }
    async function D(L) {
      L && !await N.confirm({
        title: t.t("重新生成总结报告"),
        message: E.value?.editedAt ? t.t("重新生成会覆盖你在线修改过的内容，确定吗？") : t.t("按当前项目数据重新生成一份总结报告？"),
        danger: !!E.value?.editedAt
      }) || await s("regen", "project.summary.regenerate", { id: l.project.id }, t.t("总结报告已重新生成"));
    }
    async function w() {
      await N.confirm({
        title: t.t("审核通过并归档"),
        message: t.t("归档后项目全部只读、不能重新激活，并通知全部项目成员。确定审核通过吗？"),
        confirmLabel: t.t("通过并归档")
      }) && await s("approve", "project.summary.approve", { id: l.project.id }, t.t("项目已归档"));
    }
    return (L, I) => (e.openBlock(), e.createElementBlock("div", gv, [
      c.value ? (e.openBlock(), e.createElementBlock("p", yv, [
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
        fv,
        e.toDisplayString(L.$t("项目还在进行中。项目负责人「发起结项」且检查通过后，AI 会在这里生成项目总结报告（概况、关键决策、任务按期 / 延期完成情况、变更与裁决记录），审核通过后归档。")),
        1
        /* TEXT */
      )) : E.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          n.generating ? (e.openBlock(), e.createElementBlock("p", $v, [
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
          n.project.status === "closing" && n.can.reviewSummary ? (e.openBlock(), e.createElementBlock("div", bv, [
            g.value ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createElementVNode(
                  "p",
                  Dv,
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
                  disabled: i.value,
                  onClick: I[2] || (I[2] = (J) => g.value = !1)
                }, e.toDisplayString(L.$t("取消")), 9, wv),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: i.value || !y.value.trim(),
                  "data-test": "mm-summary-save",
                  onClick: $
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(i.value ? "ri-loader-4-line spin" : "ri-save-line")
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
                ], 8, Cv)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  hv,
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
                  disabled: i.value || n.generating,
                  "data-test": "mm-summary-edit",
                  onClick: f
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
                ], 8, _v),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm",
                  disabled: i.value || n.generating,
                  "data-test": "mm-summary-regen",
                  onClick: I[1] || (I[1] = (J) => D(!0))
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(i.value && a.value === "regen" ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                ], 8, Bv),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: i.value || n.generating,
                  "data-test": "mm-summary-approve",
                  onClick: w
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(i.value && a.value === "approve" ? "ri-loader-4-line spin" : "ri-checkbox-circle-line")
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
                ], 8, Sv)
              ],
              64
              /* STABLE_FRAGMENT */
            ))
          ])) : n.project.status === "closing" ? (e.openBlock(), e.createElementBlock("p", Tv, [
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
          ])) : n.project.status === "archived" ? (e.openBlock(), e.createElementBlock("p", Iv, [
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
          g.value ? e.withDirectives((e.openBlock(), e.createElementBlock("textarea", {
            key: 4,
            "onUpdate:modelValue": I[3] || (I[3] = (J) => y.value = J),
            class: "mm-psm__editor",
            rows: "24",
            "aria-label": L.$t("总结报告正文"),
            "data-test": "mm-summary-editor"
          }, null, 8, Mv)), [
            [e.vModelText, y.value]
          ]) : (e.openBlock(), e.createBlock(el, {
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
          n.generating || i.value && a.value === "regen" ? (e.openBlock(), e.createElementBlock("div", Nv, [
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
                e.toDisplayString(p.value),
                1
                /* TEXT */
              )
            ])
          ])) : (e.openBlock(), e.createElementBlock("div", Ev, [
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
              disabled: i.value,
              "data-test": "mm-summary-regen-empty",
              onClick: I[0] || (I[0] = (J) => D(!1))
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
            ], 8, Vv)) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      ))
    ]));
  }
}), zv = /* @__PURE__ */ de(Av, [["__scopeId", "data-v-a7ff6e93"]]), tl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/TModal.vue"];
if (!tl) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/TModal.vue");
const mt = tl.default, Lv = { class: "mm-pp" }, jv = {
  key: 0,
  class: "mm-pp__chosen"
}, Fv = ["aria-label", "onClick"], Pv = { key: 1 }, Uv = { class: "mm-pp__search" }, Ov = ["placeholder"], Rv = ["aria-multiselectable"], qv = { class: "mm-pp__dept" }, Kv = ["aria-selected", "disabled", "data-test", "onClick"], Hv = { key: 0 }, Wv = {
  key: 1,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Gv = {
  key: 0,
  class: "mm-pp__empty"
}, Yv = /* @__PURE__ */ e.defineComponent({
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
    const l = n, m = u, N = e.ref(""), r = e.computed(() => {
      const d = l.modelValue;
      return Array.isArray(d) ? d : d ? [d] : [];
    }), i = (d) => r.value.includes(d), a = (d) => l.depts.find((E) => E.id === d)?.name || "", c = e.computed(() => l.people.filter((d) => !d.left)), g = e.computed(() => r.value.map((d) => l.people.find((E) => E.id === d)).filter((d) => !!d)), y = e.computed(() => {
      const d = [], E = /* @__PURE__ */ new Map();
      for (const b of c.value) {
        if (!St(b, a(b.deptId), N.value)) continue;
        const p = E.get(b.deptId) ?? [];
        p.push(b), E.set(b.deptId, p);
      }
      for (const b of l.depts) {
        const p = E.get(b.id);
        p?.length && d.push({ id: b.id, name: b.name, people: p }), E.delete(b.id);
      }
      for (const [b, p] of E) d.push({ id: b, name: a(b) || "—", people: p });
      return d;
    });
    function k(d) {
      if (!l.multiple) {
        m("update:modelValue", d);
        return;
      }
      if (i(d)) {
        if (l.locked?.includes(d)) return;
        m("update:modelValue", r.value.filter((E) => E !== d));
      } else
        m("update:modelValue", [...r.value, d]);
    }
    return (d, E) => (e.openBlock(), e.createElementBlock("div", Lv, [
      n.multiple && g.value.length ? (e.openBlock(), e.createElementBlock("div", jv, [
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
                style: e.normalizeStyle({ background: e.unref(fe)(b.name).color }),
                "aria-hidden": "true"
              },
              e.toDisplayString(e.unref(fe)(b.name).text),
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
              Pv,
              e.toDisplayString(n.lockedHint || ""),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              "aria-label": d.$t("移除 {name}", { name: b.name }),
              onClick: (p) => k(b.id)
            }, [...E[1] || (E[1] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, Fv))
          ]))),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", Uv, [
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
          placeholder: d.$t("搜索姓名、部门")
        }, null, 8, Ov), [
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
          e.renderList(y.value, (b) => (e.openBlock(), e.createElementBlock("li", {
            key: b.id
          }, [
            e.createElementVNode(
              "p",
              qv,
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
                class: e.normalizeClass(["mm-pp__opt", { on: i(p.id) }]),
                "aria-selected": i(p.id),
                disabled: n.locked?.includes(p.id) && i(p.id),
                "data-test": `mm-pp-${p.id}`,
                onClick: (s) => k(p.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    style: e.normalizeStyle({ background: e.unref(fe)(p.name).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(fe)(p.name).text),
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
                  Hv,
                  e.toDisplayString(p.title),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                i(p.id) ? (e.openBlock(), e.createElementBlock("b", Wv)) : e.createCommentVNode("v-if", !0)
              ], 10, Kv))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]))),
          128
          /* KEYED_FRAGMENT */
        )),
        y.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "li",
          Gv,
          e.toDisplayString(d.$t("没有匹配的人员")),
          1
          /* TEXT */
        ))
      ], 12, Rv)
    ]));
  }
}), qe = /* @__PURE__ */ de(Yv, [["__scopeId", "data-v-60f28bb6"]]), Jv = {
  class: "mm-pmd",
  "data-test": "mm-project-members"
}, Qv = { class: "ss-muted" }, Zv = {
  key: 0,
  class: "ss-muted"
}, Xv = {
  key: 1,
  class: "ss-note danger",
  "data-test": "mm-pm-error"
}, xv = ["disabled"], ek = /* @__PURE__ */ e.defineComponent({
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
    const l = n, m = u, N = e.ref([]), r = e.ref([]), i = e.ref([]), a = e.ref(!1), c = e.ref(""), g = e.computed(() => i.value.length !== l.memberIds.length || i.value.some((d) => !l.memberIds.includes(d))), y = e.computed(() => l.memberIds.filter((d) => !i.value.includes(d)).map((d) => N.value.find((E) => E.id === d)?.name || l.members?.find((E) => E.id === d)?.name || d));
    e.watch(() => l.open, async (d) => {
      if (d) {
        i.value = [...l.memberIds], c.value = "";
        try {
          const E = await x("people.list"), b = (l.members ?? []).filter((p) => !(E?.people ?? []).some((s) => s.id === p.id)).map((p) => ({ ...p, left: !1 }));
          N.value = [...E?.people ?? [], ...b], r.value = E?.depts ?? [];
        } catch (E) {
          c.value = le.errorMessage(E);
        }
      }
    }, { immediate: !0 });
    async function k() {
      a.value = !0, c.value = "";
      try {
        const d = [.../* @__PURE__ */ new Set([l.ownerId, ...i.value])], E = await x("project.members", { id: l.projectId, memberIds: d });
        m("saved", E);
      } catch (d) {
        c.value = le.errorMessage(d);
      } finally {
        a.value = !1;
      }
    }
    return (d, E) => (e.openBlock(), e.createBlock(mt, {
      open: n.open,
      title: d.$t("编辑成员"),
      icon: "ri-team-line",
      size: "md",
      onClose: E[2] || (E[2] = (b) => m("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: E[1] || (E[1] = (b) => m("close"))
          },
          e.toDisplayString(d.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: a.value || !g.value,
          "data-test": "mm-pm-save",
          onClick: k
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
            e.toDisplayString(d.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, xv)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", Jv, [
          e.createElementVNode(
            "p",
            Qv,
            e.toDisplayString(d.$t("项目负责人不能移除；成员还有未完成的待办或任务时也不能移除。")),
            1
            /* TEXT */
          ),
          e.createVNode(qe, {
            modelValue: i.value,
            "onUpdate:modelValue": E[0] || (E[0] = (b) => i.value = b),
            people: N.value,
            depts: r.value,
            locked: [n.ownerId],
            "locked-hint": d.$t("负责人"),
            "max-height": 300
          }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"]),
          y.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            Zv,
            e.toDisplayString(d.$t("将移除：{names}", { names: y.value.join(d.$t("、")) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          c.value ? (e.openBlock(), e.createElementBlock("p", Xv, [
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
}), tk = /* @__PURE__ */ de(ek, [["__scopeId", "data-v-a1802897"]]), lk = {
  class: "mm-pd",
  "data-test": "mm-project-detail"
}, nk = {
  key: 0,
  class: "mm-pd__loading"
}, ak = {
  key: 1,
  class: "ss-note danger"
}, ok = { class: "mm-pd__head" }, sk = { class: "mm-pd__titlerow" }, rk = ["aria-label"], ik = ["aria-current"], ck = ["aria-label", "aria-expanded"], dk = {
  key: 0,
  class: "mm-more__menu",
  role: "menu"
}, mk = ["disabled"], uk = ["disabled"], pk = { class: "mm-pd__meta" }, vk = {
  key: 0,
  class: "mm-pd__desc"
}, kk = {
  key: 1,
  class: "mm-pd__fail",
  "data-test": "mm-close-fail"
}, gk = ["aria-label"], yk = { class: "ss-muted" }, fk = { class: "mm-block-list" }, Nk = { class: "t" }, Ek = ["onClick"], Vk = {
  class: "mm-pd__stats",
  "data-test": "mm-project-stats"
}, $k = { class: "brand" }, bk = {
  class: "mm-pd__tabs",
  role: "tablist"
}, hk = ["aria-selected", "data-test", "onClick"], _k = { key: 0 }, Bk = {
  key: 2,
  class: "mm-pd__ov"
}, Sk = { class: "mm-pd__ovl" }, Dk = {
  key: 0,
  class: "mm-pd__blockers",
  "data-test": "mm-close-blockers"
}, wk = { class: "mm-block-list" }, Ck = ["title"], Tk = { key: 0 }, Ik = ["data-test", "onClick"], Mk = {
  key: 1,
  class: "ss-note ok"
}, Ak = { class: "mm-pd__depts" }, zk = {
  key: 0,
  class: "ss-muted"
}, Lk = { key: 1 }, jk = { class: "n" }, Fk = { class: "mm-bar wide" }, Pk = { class: "v" }, Uk = { class: "mm-pd__ovr" }, Ok = { class: "mm-pd__decisions" }, Rk = {
  key: 0,
  class: "ss-muted"
}, qk = {
  key: 1,
  class: "mm-tl"
}, Kk = ["onClick"], Hk = { class: "mm-pd__members" }, Wk = { class: "mm-avs" }, Gk = ["title", "aria-label"], Yk = { class: "mm-pd__list" }, Jk = { class: "mm-pd__listbar" }, Qk = { class: "ss-muted" }, Zk = {
  key: 0,
  class: "ss-empty"
}, Xk = ["data-test", "onClick"], xk = { class: "t" }, eg = {
  key: 0,
  class: "mm-tag warn"
}, tg = { class: "mm-pd__list" }, lg = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectDetail",
  props: {
    projectId: {},
    refreshSeq: { default: 0 },
    focus: { default: null }
  },
  emits: ["changed", "role"],
  setup(n, { emit: u }) {
    const l = n, m = u, N = Me.useDialog(), r = $e.useNotificationStore(), i = e.ref(null), a = e.ref(!1), c = e.ref(!1), g = e.ref(""), y = e.ref("overview"), k = e.ref(""), d = e.ref(null), E = e.ref(!1), b = e.ref(!1), p = e.ref(!1), s = e.ref(null), f = e.computed(() => i.value?.project ?? null), $ = e.computed(() => f.value ? Ni(f.value.status) : 0), D = e.computed(() => Ft(i.value?.closeBlockers)), w = e.computed(() => !!f.value && f.value.ownerId === me.value?.me.person?.id), L = e.computed(() => [
      { key: "overview", title: t.t("概览"), count: void 0 },
      { key: "meetings", title: t.t("会议"), count: i.value?.meetings.length ?? 0 },
      { key: "tasks", title: t.t("任务"), count: i.value?.tasks.length ?? 0 },
      { key: "reports", title: t.t("进度报告"), count: f.value?.weeklyReports?.length ?? 0 },
      { key: "summary", title: t.t("总结报告"), count: void 0 }
    ]);
    function I(W) {
      return W === "failed" ? "bad" : W === "dispatched" || W === "ended" ? "ok" : W === "processing" ? "brand" : "warn";
    }
    let J = 0, T = !1;
    async function j() {
      const W = l.projectId;
      if (!W) return;
      const B = ++J;
      a.value = !0;
      try {
        const v = await x("project.get", { id: W });
        if (T || B !== J || W !== l.projectId) return;
        i.value = v, m("role", fi(v.project, me.value?.me.person?.id)), g.value = "";
      } catch (v) {
        !T && B === J && (g.value = le.errorMessage(v));
      } finally {
        !T && B === J && (a.value = !1);
      }
    }
    e.watch(() => l.projectId, () => {
      i.value = null, d.value = null, E.value = !1, b.value = !1, p.value = !1, k.value = "", y.value = "overview", j();
    }, { immediate: !0 }), e.watch(() => l.refreshSeq, () => {
      j();
    }), e.watch(() => l.focus?.seq, () => {
      l.focus && (y.value = l.focus.tab, k.value = l.focus.reportId || "");
    }, { immediate: !0 });
    async function V() {
      if (!f.value || c.value) return;
      const W = f.value.id;
      if (!(!await N.confirm({
        title: t.t("发起结项"),
        message: t.t("先检查：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。通过后项目进入「结项中」，不能再新建会议和任务，也不能撤回；AI 随后生成总结报告交你审核。"),
        confirmLabel: t.t("检查并结项")
      }) || T || l.projectId !== W)) {
        c.value = !0, g.value = "";
        try {
          const v = await x("project.close", { id: W });
          if (T) return;
          if (l.projectId !== W) {
            m("changed");
            return;
          }
          v?.ok ? (d.value = null, r.success(t.t("结项检查通过，项目进入结项中，AI 正在生成总结报告")), y.value = "summary") : d.value = Ft(v?.items), await j(), m("changed");
        } catch (v) {
          !T && l.projectId === W && (g.value = le.errorMessage(v));
        } finally {
          T || (c.value = !1);
        }
      }
    }
    async function _() {
      await j(), m("changed");
    }
    async function O() {
      b.value = !1, r.success(t.t("成员已更新")), await j(), m("changed");
    }
    function ae(W) {
      p.value = !1, m("changed"), W && Be({ kind: "meeting", id: W });
    }
    function ie(W) {
      E.value && s.value && !s.value.contains(W.target) && (E.value = !1);
    }
    return e.onMounted(() => document.addEventListener("click", ie)), e.onBeforeUnmount(() => {
      T = !0, document.removeEventListener("click", ie);
    }), (W, B) => (e.openBlock(), e.createElementBlock("section", lk, [
      a.value && !i.value ? (e.openBlock(), e.createElementBlock("p", nk, [
        B[8] || (B[8] = e.createElementVNode(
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
      g.value ? (e.openBlock(), e.createElementBlock("p", ak, [
        B[9] || (B[9] = e.createElementVNode(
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
      i.value && f.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 顶部：名称 + 状态 + 进度条（sticky，滚动时始终可见） "),
          e.createElementVNode("header", ok, [
            e.createElementVNode("div", sk, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(f.value.name),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", e.unref(Ei)(f.value.status)]),
                  "data-test": "mm-project-status"
                },
                e.toDisplayString(e.unref(rt)[f.value.status]),
                3
                /* TEXT, CLASS */
              ),
              B[14] || (B[14] = e.createElementVNode(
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
                  e.renderList(e.unref(Jt), (v, C) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: v },
                    [
                      C > 0 ? (e.openBlock(), e.createElementBlock(
                        "li",
                        {
                          key: 0,
                          class: e.normalizeClass(["mm-steps__line", { done: C <= $.value }]),
                          "aria-hidden": "true"
                        },
                        null,
                        2
                        /* CLASS */
                      )) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("li", {
                        class: e.normalizeClass(["mm-steps__step", { done: C < $.value, on: C === $.value }]),
                        "aria-current": C === $.value ? "step" : void 0
                      }, [
                        B[10] || (B[10] = e.createElementVNode(
                          "i",
                          { "aria-hidden": "true" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(e.unref(rt)[v]),
                          1
                          /* TEXT */
                        )
                      ], 10, ik)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 8, rk),
              e.createElementVNode(
                "div",
                {
                  ref_key: "moreEl",
                  ref: s,
                  class: "mm-more"
                },
                [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "mm-more__btn",
                    "aria-label": W.$t("更多"),
                    "aria-expanded": E.value,
                    "data-test": "mm-project-more",
                    onClick: B[0] || (B[0] = e.withModifiers((v) => E.value = !E.value, ["stop"]))
                  }, [...B[11] || (B[11] = [
                    e.createElementVNode(
                      "i",
                      { class: "ri-more-fill" },
                      null,
                      -1
                      /* CACHED */
                    )
                  ])], 8, ck),
                  E.value ? (e.openBlock(), e.createElementBlock("div", dk, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      disabled: !i.value.can.editMembers,
                      "data-test": "mm-project-edit-members",
                      onClick: B[1] || (B[1] = (v) => {
                        E.value = !1, b.value = !0;
                      })
                    }, [
                      B[12] || (B[12] = e.createElementVNode(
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
                    ], 8, mk),
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      onClick: B[2] || (B[2] = (v) => {
                        E.value = !1, j();
                      })
                    }, [
                      B[13] || (B[13] = e.createElementVNode(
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
              i.value.can.close && f.value.status === "active" ? (e.openBlock(), e.createElementBlock("button", {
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
                  e.toDisplayString(W.$t("发起结项")),
                  1
                  /* TEXT */
                )
              ], 8, uk)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode(
              "p",
              pk,
              e.toDisplayString(W.$t("负责人 {owner} · {n} 位成员 · {date} 创建", { owner: i.value.ownerName, n: i.value.members.length, date: e.unref(Nt)(f.value.createdAt) })),
              1
              /* TEXT */
            )
          ]),
          f.value.desc ? (e.openBlock(), e.createElementBlock(
            "p",
            vk,
            e.toDisplayString(f.value.desc),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 结项检查不通过：列出未完成事项 "),
          d.value ? (e.openBlock(), e.createElementBlock("section", kk, [
            e.createElementVNode("header", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(W.$t("结项检查未通过，还有 {n} 项未完成", { n: d.value.length })),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-x",
                "aria-label": W.$t("关闭"),
                onClick: B[3] || (B[3] = (v) => d.value = null)
              }, [...B[15] || (B[15] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-close-line" },
                  null,
                  -1
                  /* CACHED */
                )
              ])], 8, gk)
            ]),
            e.createElementVNode(
              "p",
              yk,
              e.toDisplayString(W.$t("结项要求：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("ul", fk, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(d.value, (v) => (e.openBlock(), e.createElementBlock("li", {
                  key: `${v.kind}-${v.id}`
                }, [
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["mm-tag", e.unref(Oe)(v, i.value.tasks, { canArbitrate: !!i.value.can.close }).tone])
                    },
                    e.toDisplayString(e.unref(Oe)(v, i.value.tasks, { canArbitrate: !!i.value.can.close }).chip),
                    3
                    /* TEXT, CLASS */
                  ),
                  e.createElementVNode("span", Nk, [
                    e.createTextVNode(
                      e.toDisplayString(v.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "small",
                      null,
                      " · " + e.toDisplayString(v.reason),
                      1
                      /* TEXT */
                    )
                  ]),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    onClick: (C) => e.unref(Be)(e.unref(Oe)(v, i.value.tasks, { canArbitrate: !!i.value.can.close }).link)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(e.unref(Oe)(v, i.value.tasks, { canArbitrate: !!i.value.can.close }).action) + " ",
                      1
                      /* TEXT */
                    ),
                    B[16] || (B[16] = e.createElementVNode(
                      "i",
                      { class: "ri-arrow-right-s-line" },
                      null,
                      -1
                      /* CACHED */
                    ))
                  ], 8, Ek)
                ]))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 5 个统计 "),
          e.createElementVNode("ul", Vk, [
            e.createElementVNode("li", null, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(W.$t("{n} 场", { n: i.value.stats.meetings })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(W.$t("会议")),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("li", null, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(i.value.stats.done) + " / " + e.toDisplayString(i.value.stats.total),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(W.$t("任务完成")),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode(
              "li",
              {
                class: e.normalizeClass({ bad: i.value.stats.overdue > 0 })
              },
              [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(i.value.stats.overdue),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(W.$t("逾期任务")),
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
                class: e.normalizeClass({ warn: i.value.stats.objections > 0 })
              },
              [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(i.value.stats.objections),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(W.$t("处理中异议")),
                  1
                  /* TEXT */
                )
              ],
              2
              /* CLASS */
            ),
            e.createElementVNode("li", $k, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(e.unref(Le)(i.value.stats.weekRate)) + "%",
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(W.$t("本周完成率")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("nav", bk, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(L.value, (v) => (e.openBlock(), e.createElementBlock("button", {
                key: v.key,
                type: "button",
                role: "tab",
                "aria-selected": y.value === v.key,
                class: e.normalizeClass({ on: y.value === v.key }),
                "data-test": `mm-pd-tab-${v.key}`,
                onClick: (C) => y.value = v.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(v.title),
                  1
                  /* TEXT */
                ),
                v.count !== void 0 ? (e.openBlock(), e.createElementBlock(
                  "em",
                  _k,
                  e.toDisplayString(v.count),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, hk))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          e.createCommentVNode(" 概览 "),
          y.value === "overview" ? (e.openBlock(), e.createElementBlock("div", Bk, [
            e.createElementVNode("div", Sk, [
              f.value.status === "active" && D.value.length ? (e.openBlock(), e.createElementBlock("section", Dk, [
                e.createElementVNode(
                  "h4",
                  null,
                  e.toDisplayString(W.$t("结项前需处理 · {n} 项", { n: D.value.length })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("ul", wk, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(D.value, (v) => (e.openBlock(), e.createElementBlock("li", {
                      key: `${v.kind}-${v.id}`
                    }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: e.normalizeClass(["mm-tag", e.unref(Oe)(v, i.value.tasks, { canArbitrate: !!i.value.can.close }).tone])
                        },
                        e.toDisplayString(e.unref(Oe)(v, i.value.tasks, { canArbitrate: !!i.value.can.close }).chip),
                        3
                        /* TEXT, CLASS */
                      ),
                      e.createElementVNode("span", {
                        class: "t",
                        title: v.reason ? `${v.title} · ${v.reason}` : v.title
                      }, [
                        e.createTextVNode(
                          e.toDisplayString(v.title),
                          1
                          /* TEXT */
                        ),
                        v.reason ? (e.openBlock(), e.createElementBlock(
                          "small",
                          Tk,
                          " · " + e.toDisplayString(v.reason),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ], 8, Ck),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-link",
                        "data-test": `mm-blocker-${v.id}`,
                        onClick: (C) => e.unref(Be)(e.unref(Oe)(v, i.value.tasks, { canArbitrate: !!i.value.can.close }).link)
                      }, [
                        e.createTextVNode(
                          e.toDisplayString(e.unref(Oe)(v, i.value.tasks, { canArbitrate: !!i.value.can.close }).action) + " ",
                          1
                          /* TEXT */
                        ),
                        B[17] || (B[17] = e.createElementVNode(
                          "i",
                          { class: "ri-arrow-right-s-line" },
                          null,
                          -1
                          /* CACHED */
                        ))
                      ], 8, Ik)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])) : f.value.status === "active" ? (e.openBlock(), e.createElementBlock("p", Mk, [
                B[18] || (B[18] = e.createElementVNode(
                  "i",
                  { class: "ri-checkbox-circle-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(W.$t("会议、任务都已收尾，没有处理中的异议，可以发起结项。")),
                  1
                  /* TEXT */
                )
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("section", Ak, [
                e.createElementVNode(
                  "h4",
                  null,
                  e.toDisplayString(W.$t("各部门任务进度")),
                  1
                  /* TEXT */
                ),
                i.value.deptProgress.length ? (e.openBlock(), e.createElementBlock("ul", Lk, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(i.value.deptProgress, (v) => (e.openBlock(), e.createElementBlock("li", {
                      key: v.deptId
                    }, [
                      e.createElementVNode(
                        "span",
                        jk,
                        e.toDisplayString(v.name),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("i", Fk, [
                        e.createElementVNode(
                          "b",
                          {
                            style: e.normalizeStyle({ width: `${e.unref(Bt)(v.done, v.total)}%` })
                          },
                          null,
                          4
                          /* STYLE */
                        )
                      ]),
                      e.createElementVNode(
                        "span",
                        Pk,
                        e.toDisplayString(v.done) + "/" + e.toDisplayString(v.total),
                        1
                        /* TEXT */
                      )
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])) : (e.openBlock(), e.createElementBlock(
                  "p",
                  zk,
                  e.toDisplayString(W.$t("还没有任务")),
                  1
                  /* TEXT */
                ))
              ])
            ]),
            e.createElementVNode("div", Uk, [
              e.createElementVNode("section", Ok, [
                e.createElementVNode("h4", null, [
                  e.createTextVNode(
                    e.toDisplayString(W.$t("关键决策")) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(W.$t("来自会议纪要")),
                    1
                    /* TEXT */
                  )
                ]),
                i.value.decisions.length ? (e.openBlock(), e.createElementBlock("ol", qk, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(i.value.decisions, (v, C) => (e.openBlock(), e.createElementBlock("li", { key: C }, [
                      B[20] || (B[20] = e.createElementVNode(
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
                          e.toDisplayString(v.text),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode("time", null, [
                          e.createTextVNode(
                            e.toDisplayString(e.unref(Vt)(v.at)),
                            1
                            /* TEXT */
                          ),
                          v.meetingTitle ? (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            { key: 0 },
                            [
                              B[19] || (B[19] = e.createTextVNode(
                                " · ",
                                -1
                                /* CACHED */
                              )),
                              v.meetingId ? (e.openBlock(), e.createElementBlock("button", {
                                key: 0,
                                type: "button",
                                class: "mm-linkish",
                                onClick: (H) => e.unref(Be)({ kind: "meeting", id: v.meetingId })
                              }, e.toDisplayString(v.meetingTitle), 9, Kk)) : (e.openBlock(), e.createElementBlock(
                                e.Fragment,
                                { key: 1 },
                                [
                                  e.createTextVNode(
                                    e.toDisplayString(v.meetingTitle),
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
                  Rk,
                  e.toDisplayString(W.$t("还没有定稿的决议")),
                  1
                  /* TEXT */
                ))
              ]),
              e.createElementVNode("section", Hk, [
                e.createElementVNode("h4", null, [
                  e.createTextVNode(
                    e.toDisplayString(W.$t("成员")) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(i.value.members.length),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("div", Wk, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(i.value.members, (v) => (e.openBlock(), e.createElementBlock("i", {
                      key: v.id,
                      style: e.normalizeStyle({ background: e.unref(fe)(v.name).color }),
                      title: v.name,
                      "aria-label": v.name
                    }, e.toDisplayString(e.unref(fe)(v.name).text), 13, Gk))),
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
              e.createElementVNode("div", Yk, [
                e.createElementVNode("div", Jk, [
                  e.createElementVNode(
                    "p",
                    Qk,
                    e.toDisplayString(f.value.status === "active" ? W.$t("项目进行中才能新建会议。") : W.$t("项目已结项，不能再新建会议。")),
                    1
                    /* TEXT */
                  ),
                  B[22] || (B[22] = e.createElementVNode(
                    "span",
                    { class: "grow" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  i.value.can.createMeeting ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn primary sm",
                    "data-test": "mm-project-new-meeting",
                    onClick: B[4] || (B[4] = (v) => p.value = !0)
                  }, [
                    B[21] || (B[21] = e.createElementVNode(
                      "i",
                      { class: "ri-add-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(W.$t("新建会议")),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0)
                ]),
                i.value.meetings.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                  "p",
                  Zk,
                  e.toDisplayString(W.$t("这个项目还没有会议")),
                  1
                  /* TEXT */
                )),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(i.value.meetings, (v) => (e.openBlock(), e.createElementBlock("button", {
                    key: v.id,
                    type: "button",
                    class: "mm-mrow",
                    "data-test": `mm-pd-meeting-${v.id}`,
                    onClick: (C) => e.unref(Be)({ kind: "meeting", id: v.id })
                  }, [
                    e.createElementVNode("span", xk, [
                      e.createElementVNode(
                        "strong",
                        null,
                        e.toDisplayString(v.title),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("small", null, [
                        e.createTextVNode(
                          e.toDisplayString(e.unref(je)(v.time)),
                          1
                          /* TEXT */
                        ),
                        v.confirmText ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(v.confirmText),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])
                    ]),
                    v.needsMe ? (e.openBlock(), e.createElementBlock(
                      "span",
                      eg,
                      e.toDisplayString(W.$t("待你处理")),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", I(v.status)])
                      },
                      e.toDisplayString(e.unref(ut)[v.status] || v.status),
                      3
                      /* TEXT, CLASS */
                    ),
                    B[23] || (B[23] = e.createElementVNode(
                      "i",
                      {
                        class: "ri-arrow-right-s-line",
                        "aria-hidden": "true"
                      },
                      null,
                      -1
                      /* CACHED */
                    ))
                  ], 8, Xk))),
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
              e.createElementVNode("div", tg, [
                e.createVNode(xt, {
                  tasks: i.value.tasks,
                  "group-by": "status",
                  "empty-text": W.$t("这个项目还没有任务"),
                  onSelect: B[5] || (B[5] = (v) => e.unref(Be)({ kind: "task", id: v.id }))
                }, null, 8, ["tasks", "empty-text"])
              ])
            ],
            2112
            /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
          )) : y.value === "reports" ? (e.openBlock(), e.createBlock(kv, {
            key: 5,
            project: f.value,
            "focus-report-id": k.value,
            "can-generate": i.value.can.generateReport ?? f.value.status !== "archived",
            onChanged: _
          }, null, 8, ["project", "focus-report-id", "can-generate"])) : (e.openBlock(), e.createBlock(zv, {
            key: 6,
            project: f.value,
            can: i.value.can,
            members: i.value.members,
            generating: !!i.value.summaryGenerating,
            "is-owner": w.value,
            onChanged: _
          }, null, 8, ["project", "can", "members", "generating", "is-owner"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      i.value && f.value ? (e.openBlock(), e.createBlock(tk, {
        key: 3,
        open: b.value,
        "project-id": f.value.id,
        "owner-id": f.value.ownerId,
        "member-ids": f.value.memberIds,
        members: i.value.members,
        onClose: B[6] || (B[6] = (v) => b.value = !1),
        onSaved: O
      }, null, 8, ["open", "project-id", "owner-id", "member-ids", "members"])) : e.createCommentVNode("v-if", !0),
      i.value && f.value && p.value ? (e.openBlock(), e.createBlock(Xt, {
        key: 4,
        "project-id": f.value.id,
        onClose: B[7] || (B[7] = (v) => p.value = !1),
        onCreated: ae
      }, null, 8, ["project-id"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), ng = /* @__PURE__ */ de(lg, [["__scopeId", "data-v-1cad72dc"]]), ag = {
  class: "mm-pcd",
  "data-test": "mm-project-create"
}, og = { class: "ss-field" }, sg = ["placeholder"], rg = { class: "ss-field" }, ig = ["placeholder"], cg = { class: "mm-pcd__cols" }, dg = { class: "mm-pcd__f" }, mg = { class: "mm-pcd__f" }, ug = { class: "ss-muted" }, pg = {
  key: 0,
  class: "ss-note danger"
}, vg = ["disabled"], kg = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectCreateDialog",
  props: {
    open: { type: Boolean }
  },
  emits: ["close", "created"],
  setup(n, { emit: u }) {
    const l = n, m = u, N = e.ref([]), r = e.ref([]), i = e.ref(!1), a = e.ref(""), c = e.reactive({ name: "", desc: "", ownerId: "", memberIds: [] }), g = e.computed(() => [.../* @__PURE__ */ new Set([...c.ownerId ? [c.ownerId] : [], ...c.memberIds])]);
    e.watch(() => l.open, async (k) => {
      if (!k) return;
      const d = me.value?.me.person?.id || "";
      Object.assign(c, { name: "", desc: "", ownerId: d, memberIds: d ? [d] : [] }), a.value = "";
      try {
        const E = await x("people.list");
        N.value = E?.people ?? [], r.value = E?.depts ?? [];
      } catch (E) {
        a.value = le.errorMessage(E);
      }
    }, { immediate: !0 }), e.watch(() => c.ownerId, (k) => {
      k && !c.memberIds.includes(k) && (c.memberIds = [k, ...c.memberIds]);
    });
    async function y() {
      i.value = !0, a.value = "";
      try {
        const k = await x("project.create", { name: c.name.trim(), desc: c.desc.trim(), ownerId: c.ownerId, memberIds: g.value });
        m("created", k);
      } catch (k) {
        a.value = le.errorMessage(k);
      } finally {
        i.value = !1;
      }
    }
    return (k, d) => (e.openBlock(), e.createBlock(mt, {
      open: n.open,
      title: k.$t("新建项目"),
      icon: "ri-folder-add-line",
      size: "lg",
      onClose: d[5] || (d[5] = (E) => m("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: d[4] || (d[4] = (E) => m("close"))
          },
          e.toDisplayString(k.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: i.value || !c.name.trim() || !c.ownerId,
          "data-test": "mm-pc-submit",
          onClick: y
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
            e.toDisplayString(k.$t("创建项目")),
            1
            /* TEXT */
          )
        ], 8, vg)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", ag, [
          e.createElementVNode("label", og, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(k.$t("项目名称")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": d[0] || (d[0] = (E) => c.name = E),
              type: "text",
              maxlength: "60",
              placeholder: k.$t("如：A2 量产导入项目"),
              "data-test": "mm-pc-name"
            }, null, 8, sg), [
              [e.vModelText, c.name]
            ])
          ]),
          e.createElementVNode("label", rg, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(k.$t("项目说明")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("textarea", {
              "onUpdate:modelValue": d[1] || (d[1] = (E) => c.desc = E),
              rows: "3",
              placeholder: k.$t("项目目标、范围、关键节点"),
              "data-test": "mm-pc-desc"
            }, null, 8, ig), [
              [e.vModelText, c.desc]
            ])
          ]),
          e.createElementVNode("div", cg, [
            e.createElementVNode("div", dg, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(k.$t("项目负责人")),
                1
                /* TEXT */
              ),
              e.createVNode(qe, {
                modelValue: c.ownerId,
                "onUpdate:modelValue": d[2] || (d[2] = (E) => c.ownerId = E),
                people: N.value,
                depts: r.value,
                multiple: !1,
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("div", mg, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(k.$t("项目成员（{n} 人）", { n: g.value.length })),
                1
                /* TEXT */
              ),
              e.createVNode(qe, {
                modelValue: c.memberIds,
                "onUpdate:modelValue": d[3] || (d[3] = (E) => c.memberIds = E),
                people: N.value,
                depts: r.value,
                locked: c.ownerId ? [c.ownerId] : [],
                "locked-hint": k.$t("负责人"),
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"])
            ])
          ]),
          e.createElementVNode(
            "p",
            ug,
            e.toDisplayString(k.$t("项目负责人自动成为成员；之后会议的主持人、参会人、任务负责人和接收任务的部门负责人也会自动加入。")),
            1
            /* TEXT */
          ),
          a.value ? (e.openBlock(), e.createElementBlock("p", pg, [
            d[6] || (d[6] = e.createElementVNode(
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
}), gg = /* @__PURE__ */ de(kg, [["__scopeId", "data-v-ed67c1d7"]]), yg = {
  class: "mm-projects",
  "data-test": "mm-projects-tab"
}, fg = { class: "mm-pagehead" }, Ng = {
  key: 0,
  class: "ss-note danger"
}, Eg = { class: "mm-projects__grid" }, Vg = { class: "mm-plist" }, $g = { class: "mm-search" }, bg = ["placeholder", "aria-label"], hg = ["aria-label"], _g = ["aria-selected", "data-test", "onClick"], Bg = {
  key: 0,
  class: "mm-plist__empty"
}, Sg = {
  key: 1,
  class: "mm-plist__empty"
}, Dg = ["data-test", "onClick"], wg = { class: "mm-pcard__top" }, Cg = {
  key: 0,
  class: "mm-pcard__over"
}, Tg = { class: "mm-pcard__bot" }, Ig = { class: "mm-bar" }, Mg = { class: "owner" }, Ag = { class: "mm-plist__foot" }, zg = { class: "mm-projects__detail" }, Lg = {
  key: 1,
  class: "mm-projects__none"
}, jg = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectsTab",
  emits: ["role"],
  setup(n, { expose: u, emit: l }) {
    const m = ["active", "closing", "archived"], N = {
      active: t.t("没有进行中的项目"),
      closing: t.t("没有结项中的项目"),
      archived: t.t("没有已归档的项目")
    }, r = $e.useNotificationStore(), i = e.ref([]), a = e.ref("active"), c = e.ref(""), g = e.ref(""), y = e.ref(0), k = e.ref(null), d = e.ref(!1), E = e.ref(!1), b = e.ref(""), p = l;
    function s(v) {
      st.value = v, p("role", v);
    }
    e.watch(g, (v) => {
      v || s("");
    });
    const f = e.computed(() => Object.fromEntries(m.map((v) => [v, i.value.filter((C) => C.status === v).length]))), $ = e.computed(() => {
      const v = c.value.trim().toLowerCase();
      return i.value.filter((C) => C.status === a.value && (!v || `${C.name} ${C.ownerName}`.toLowerCase().includes(v)));
    }), D = (v) => typeof v.rate == "number" && Number.isFinite(v.rate) ? Le(v.rate) : Bt(v.done, v.total);
    async function w() {
      E.value = !0;
      try {
        const v = await x("project.list", {});
        i.value = Array.isArray(v) ? v : [], b.value = "", I();
      } catch (v) {
        b.value = le.errorMessage(v);
      } finally {
        E.value = !1;
      }
    }
    let L = !0;
    function I() {
      const v = i.value.find((C) => C.id === g.value);
      if (v) {
        v.status !== a.value && (a.value = v.status);
        return;
      }
      if (!(g.value && k.value)) {
        if (L && !f.value[a.value]) {
          const C = m.find((H) => f.value[H] > 0);
          C && (a.value = C);
        }
        L = !1, g.value = $.value[0]?.id ?? "";
      }
    }
    e.watch(a, () => {
      $.value.some((v) => v.id === g.value) || (g.value = $.value[0]?.id ?? "");
    });
    function J(v) {
      g.value = v, k.value = null;
    }
    async function T(v) {
      if (i.value.some((C) => C.id === v)) return v;
      for (const C of i.value)
        try {
          const H = await x("project.get", { id: C.id });
          if (H?.project?.weeklyReports?.some((P) => P.id === v) || H?.project?.summary?.id === v) return C.id;
        } catch {
        }
      return "";
    }
    async function j() {
      const v = Ie.value;
      if (v.tab !== "projects") return;
      const C = Vi(v.link);
      if (!C) return;
      let H = C.projectId || "", P = C.reportId;
      if (v.link?.kind === "report" && !v.link.anchor && (H = await T(v.link.id), H === v.link.id && (P = void 0)), !H) {
        r.warn(t.t("没找到要打开的项目或报告"));
        return;
      }
      const q = i.value.find((te) => te.id === H);
      q && (a.value = q.status), c.value = "", g.value = H, k.value = { tab: C.tab, reportId: P, seq: v.seq };
    }
    e.watch(() => Ie.value.seq, () => {
      j();
    });
    async function V(v) {
      d.value = !1, r.success(t.t("项目已创建")), a.value = "active", c.value = "", await w(), v?.id && J(v.id);
    }
    let _ = null, O = null, ae = 0;
    function ie() {
      _ && clearTimeout(_), _ = setTimeout(() => {
        _ = null, ae = Date.now(), w(), y.value += 1;
      }, 250);
    }
    function W() {
      _ || Date.now() - ae < 800 || ie();
    }
    u({ refresh: W });
    let B = !1;
    return e.onMounted(async () => {
      ae = Date.now(), await w(), !B && (await j(), !B && (O = Pe((v) => {
        v.type !== "changed" || !["all", "project", "task", "meeting", "org"].includes(v.scope) || ie();
      })));
    }), e.onBeforeUnmount(() => {
      B = !0, O?.(), O = null, _ && clearTimeout(_), st.value = "";
    }), (v, C) => (e.openBlock(), e.createElementBlock("div", yg, [
      e.createElementVNode("header", fg, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(v.$t("项目")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(v.$t("汇总查看项目下的会议、任务和报告")),
          1
          /* TEXT */
        ),
        C[5] || (C[5] = e.createElementVNode(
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
          onClick: C[0] || (C[0] = (H) => d.value = !0)
        }, [
          C[4] || (C[4] = e.createElementVNode(
            "i",
            { class: "ri-add-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(v.$t("新建项目")),
            1
            /* TEXT */
          )
        ])) : e.createCommentVNode("v-if", !0)
      ]),
      b.value ? (e.openBlock(), e.createElementBlock("p", Ng, [
        C[6] || (C[6] = e.createElementVNode(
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
      e.createElementVNode("div", Eg, [
        e.createElementVNode("aside", Vg, [
          e.createElementVNode("label", $g, [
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
              "onUpdate:modelValue": C[1] || (C[1] = (H) => c.value = H),
              type: "search",
              placeholder: v.$t("搜索项目"),
              "aria-label": v.$t("搜索项目"),
              "data-test": "mm-projects-search"
            }, null, 8, bg), [
              [e.vModelText, c.value]
            ])
          ]),
          e.createElementVNode("div", {
            class: "mm-plist__filters",
            role: "tablist",
            "aria-label": v.$t("项目状态")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(m, (H) => e.createElementVNode("button", {
                key: H,
                type: "button",
                role: "tab",
                "aria-selected": a.value === H,
                class: e.normalizeClass({ on: a.value === H }),
                "data-test": `mm-projects-filter-${H}`,
                onClick: (P) => a.value = H
              }, [
                e.createTextVNode(
                  e.toDisplayString(e.unref(rt)[H]) + " ",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(f.value[H]),
                  1
                  /* TEXT */
                )
              ], 10, _g)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, hg),
          E.value && !i.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            Bg,
            e.toDisplayString(v.$t("加载中…")),
            1
            /* TEXT */
          )) : $.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            Sg,
            e.toDisplayString(c.value ? v.$t("没有匹配的项目") : N[a.value]),
            1
            /* TEXT */
          )),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList($.value, (H) => (e.openBlock(), e.createElementBlock("button", {
              key: H.id,
              type: "button",
              class: e.normalizeClass(["mm-pcard", { on: H.id === g.value }]),
              "data-test": `mm-project-card-${H.id}`,
              onClick: (P) => J(H.id)
            }, [
              e.createElementVNode("span", wg, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(H.name),
                  1
                  /* TEXT */
                ),
                H.overdue > 0 ? (e.openBlock(), e.createElementBlock(
                  "span",
                  Cg,
                  e.toDisplayString(v.$t("逾期 {n}", { n: H.overdue })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("span", Tg, [
                e.createElementVNode("i", Ig, [
                  e.createElementVNode(
                    "b",
                    {
                      style: e.normalizeStyle({ width: `${D(H)}%` })
                    },
                    null,
                    4
                    /* STYLE */
                  )
                ]),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(D(H)) + "%",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  Mg,
                  e.toDisplayString(H.ownerName),
                  1
                  /* TEXT */
                )
              ])
            ], 10, Dg))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode(
            "p",
            Ag,
            e.toDisplayString(v.$t("只显示你参与的项目")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", zg, [
          g.value ? (e.openBlock(), e.createBlock(ng, {
            key: 0,
            "project-id": g.value,
            "refresh-seq": y.value,
            focus: k.value,
            onChanged: w,
            onRole: s
          }, null, 8, ["project-id", "refresh-seq", "focus"])) : (e.openBlock(), e.createElementBlock("div", Lg, [
            C[9] || (C[9] = e.createElementVNode(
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
              e.toDisplayString(i.value.length ? v.$t("选择左侧的一个项目查看详情") : v.$t("还没有你参与的项目")),
              1
              /* TEXT */
            ),
            !i.value.length && e.unref(me)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              onClick: C[2] || (C[2] = (H) => d.value = !0)
            }, [
              C[8] || (C[8] = e.createElementVNode(
                "i",
                { class: "ri-add-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(v.$t("新建项目")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]))
        ])
      ]),
      e.createVNode(gg, {
        open: d.value,
        onClose: C[3] || (C[3] = (H) => d.value = !1),
        onCreated: V
      }, null, 8, ["open"])
    ]));
  }
}), Fg = /* @__PURE__ */ de(jg, [["__scopeId", "data-v-0f0a7b72"]]), Pg = {
  class: "mm-rec",
  "data-test": "mm-rec"
}, Ug = { class: "mm-rec__tip" }, Og = {
  class: "mm-rec__script",
  "data-test": "mm-rec-script"
}, Rg = { class: "mm-rec__bar" }, qg = ["disabled"], Kg = {
  key: 0,
  class: "mm-rec__dot"
}, Hg = { class: "mm-rec__meter" }, Wg = {
  key: 0,
  class: "ss-note warn"
}, Gg = ["src"], Yg = {
  key: 2,
  class: "ss-note danger",
  "data-test": "mm-rec-error"
}, Ut = 10, Jg = 15, Qg = /* @__PURE__ */ e.defineComponent({
  __name: "VoiceRecorder",
  props: {
    script: {},
    disabled: { type: Boolean }
  },
  emits: ["recorded", "reset"],
  setup(n, { emit: u }) {
    const l = u, m = e.ref("idle"), N = e.ref(0), r = e.ref(0), i = e.ref(""), a = e.ref("");
    let c = null, g = null, y = [], k = null, d = 0, E = null, b = 0;
    function p() {
      k && (clearInterval(k), k = null), d && (cancelAnimationFrame(d), d = 0);
      try {
        c?.getTracks().forEach((w) => w.stop());
      } catch {
      }
      c = null;
      try {
        E?.close();
      } catch {
      }
      E = null, r.value = 0;
    }
    function s() {
      for (const w of ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"])
        try {
          if (typeof MediaRecorder < "u" && MediaRecorder.isTypeSupported(w)) return w;
        } catch {
        }
      return "";
    }
    async function f() {
      i.value = "", a.value && (URL.revokeObjectURL(a.value), a.value = ""), l("reset");
      try {
        c = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !0, noiseSuppression: !1, autoGainControl: !0 } });
      } catch (L) {
        i.value = L?.name === "NotAllowedError" ? t.t("没有麦克风权限：请在系统设置 → 隐私与安全性 → 麦克风里允许本应用，或改用「导入录音文件」") : t.t("打不开麦克风：{p0}", { p0: L?.message || "-" }), p();
        return;
      }
      const w = s();
      try {
        g = w ? new MediaRecorder(c, { mimeType: w }) : new MediaRecorder(c);
      } catch (L) {
        i.value = t.t("这台电脑不支持录音：{p0}", { p0: L?.message || "-" }), p();
        return;
      }
      y = [], g.ondataavailable = (L) => {
        L.data && L.data.size && y.push(L.data);
      }, g.onstop = () => void D(g?.mimeType || w);
      try {
        E = new AudioContext();
        const L = E.createAnalyser();
        L.fftSize = 1024, E.createMediaStreamSource(c).connect(L);
        const I = new Uint8Array(L.fftSize), J = () => {
          L.getByteTimeDomainData(I);
          let T = 0;
          for (const j of I) T = Math.max(T, Math.abs(j - 128));
          r.value = Math.min(100, Math.round(T / 128 * 140)), d = requestAnimationFrame(J);
        };
        J();
      } catch {
      }
      b = Date.now(), N.value = 0, m.value = "recording", g.start(250), k = setInterval(() => {
        N.value = Math.floor((Date.now() - b) / 1e3), N.value >= Jg && $();
      }, 200);
    }
    function $() {
      g && g.state !== "inactive" && g.stop(), k && (clearInterval(k), k = null);
    }
    async function D(w) {
      const L = Math.round((Date.now() - b) / 100) / 10;
      p(), m.value = "done", N.value = Math.round(L);
      const I = new Blob(y, { type: w || "audio/webm" });
      if (!I.size) {
        i.value = t.t("没有录到声音，请重录");
        return;
      }
      a.value = URL.createObjectURL(I);
      const J = new Uint8Array(await I.arrayBuffer());
      let T = "";
      for (let V = 0; V < J.length; V += 32768) T += String.fromCharCode(...J.subarray(V, V + 32768));
      const j = /ogg/.test(w) ? "ogg" : /mp4/.test(w) ? "m4a" : "webm";
      l("recorded", { data: btoa(T), ext: j, seconds: L });
    }
    return e.onBeforeUnmount(() => {
      try {
        g && g.state !== "inactive" && g.stop();
      } catch {
      }
      p(), a.value && URL.revokeObjectURL(a.value);
    }), (w, L) => (e.openBlock(), e.createElementBlock("div", Pg, [
      e.createElementVNode(
        "p",
        Ug,
        e.toDisplayString(w.$t("请在安静的地方，用平时开会说话的音量和语速，朗读下面这段话：")),
        1
        /* TEXT */
      ),
      e.createElementVNode(
        "blockquote",
        Og,
        e.toDisplayString(n.script),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", Rg, [
        m.value !== "recording" ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: e.normalizeClass(["ss-btn", m.value === "idle" ? "primary" : ""]),
          disabled: n.disabled,
          "data-test": "mm-rec-start",
          onClick: f
        }, [
          L[0] || (L[0] = e.createElementVNode(
            "i",
            { class: "ri-mic-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(m.value === "idle" ? w.$t("开始录音") : w.$t("重录")),
            1
            /* TEXT */
          )
        ], 10, qg)) : (e.openBlock(), e.createElementBlock("button", {
          key: 1,
          type: "button",
          class: "ss-btn danger",
          "data-test": "mm-rec-stop",
          onClick: $
        }, [
          L[1] || (L[1] = e.createElementVNode(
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
            class: e.normalizeClass(["mm-rec__time", { live: m.value === "recording", short: N.value > 0 && N.value < Ut && m.value !== "recording" }])
          },
          [
            m.value === "recording" ? (e.openBlock(), e.createElementBlock("i", Kg)) : e.createCommentVNode("v-if", !0),
            e.createTextVNode(
              e.toDisplayString(w.$t("{s} 秒", { s: N.value })),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        ),
        e.createElementVNode("i", Hg, [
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
      m.value === "done" && N.value < Ut ? (e.openBlock(), e.createElementBlock("p", Wg, [
        L[2] || (L[2] = e.createElementVNode(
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
      a.value ? (e.openBlock(), e.createElementBlock("audio", {
        key: 1,
        src: a.value,
        controls: "",
        class: "mm-rec__audio",
        "data-test": "mm-rec-preview"
      }, null, 8, Gg)) : e.createCommentVNode("v-if", !0),
      i.value ? (e.openBlock(), e.createElementBlock("p", Yg, [
        L[3] || (L[3] = e.createElementVNode(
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
    ]));
  }
}), ll = /* @__PURE__ */ de(Qg, [["__scopeId", "data-v-f9d93abd"]]), Zg = {
  class: "mm-sv",
  "data-test": "mm-voiceprint"
}, Xg = { class: "mm-sp__head" }, xg = { class: "ss-actions" }, ey = ["disabled"], ty = ["disabled", "title"], ly = {
  key: 0,
  class: "ss-note warn"
}, ny = { class: "ss-muted mm-sv__tip" }, ay = {
  key: 2,
  class: "ss-note danger"
}, oy = {
  key: 3,
  class: "mm-sv__picked",
  "data-test": "mm-vp-picked"
}, sy = {
  class: "mm-sv__cov",
  "data-test": "mm-vp-coverage"
}, ry = { class: "mm-sv__num" }, iy = { class: "mm-sv__bar" }, cy = { class: "mm-bar" }, dy = { class: "mm-sv__tools" }, my = {
  class: "mm-subtabs",
  role: "tablist"
}, uy = ["aria-selected", "data-test", "onClick"], py = { class: "mm-search" }, vy = ["placeholder", "aria-label"], ky = { class: "ss-table-wrap" }, gy = { class: "ss-table mm-sv__table" }, yy = { class: "mm-sv__ck" }, fy = ["checked", "disabled", "aria-label", "title"], Ny = { class: "num" }, Ey = { key: 0 }, Vy = {
  colspan: "7",
  class: "mm-sv__empty"
}, $y = ["data-test"], by = { class: "mm-sv__ck" }, hy = ["checked", "disabled", "aria-label", "title", "data-test", "onChange"], _y = ["data-test"], By = { class: "mm-sv__st" }, Sy = ["title"], Dy = ["title", "data-test"], wy = ["title", "data-test"], Cy = { class: "mono" }, Ty = ["data-test"], Iy = { class: "mono" }, My = { class: "num" }, Ay = ["disabled", "data-test", "onClick"], zy = ["disabled", "onClick"], Ly = ["disabled", "data-test", "onClick"], jy = ["disabled", "data-test", "title", "onClick"], Fy = ["disabled", "data-test", "onClick"], Py = ["disabled", "data-test", "onClick"], Uy = ["disabled", "data-test", "onClick"], Oy = ["disabled", "data-test", "onClick"], Ry = ["disabled", "data-test", "onClick"], qy = ["onClick"], Ky = { class: "mm-sv__foot" }, Hy = ["aria-label"], Wy = ["disabled", "aria-label"], Gy = ["aria-current", "onClick"], Yy = ["disabled", "aria-label"], Jy = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-import-dialog"
}, Qy = { class: "mm-sv__f" }, Zy = { class: "mm-sv__f" }, Xy = {
  key: 0,
  class: "ss-muted"
}, xy = { class: "mm-sv__consent" }, ef = {
  key: 0,
  class: "ss-note danger"
}, tf = ["disabled"], lf = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-record-dialog"
}, nf = { class: "mm-sv__f" }, af = {
  key: 0,
  class: "mm-sv__pick",
  "data-test": "mm-vp-rec-pick-hint"
}, of = { class: "mm-sv__consent" }, sf = ["disabled"], rf = { key: 0 }, cf = { key: 1 }, df = {
  key: 1,
  class: "ss-note danger"
}, mf = ["disabled"], uf = 8, pf = /* @__PURE__ */ e.defineComponent({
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
    ], l = n, m = Me.useDialog(), N = $e.useNotificationStore(), r = e.ref([]), i = e.ref(!1), a = e.ref(!1), c = e.ref(""), g = e.ref({}), y = e.ref(null), k = e.ref("all"), d = e.ref(""), E = e.ref(1), b = e.ref(!1), p = e.reactive({ personId: "", path: "", consent: !1 }), s = e.ref(""), f = e.ref(null), $ = e.ref(!1), D = e.reactive({ personId: "", consent: !1, recorded: null }), w = e.ref(""), L = e.computed(() => !!me.value?.pushChannel || !!me.value?.wecomConnected), I = e.computed(() => me.value?.me.person?.id || ""), J = e.computed(() => !!me.value?.me.isAdmin);
    function T(F) {
      const K = F.collectedBy && F.collectedBy !== F.person.id ? t.t("{name} 代为采集", { name: F.collectedByName || F.collectedBy }) : t.t("本人采集");
      return t.t("{who}授权 · {by}", { who: F.consentBy && F.consentBy !== F.person.id ? F.consentByName || F.consentBy : t.t("本人"), by: K });
    }
    function j(F) {
      const K = F.quality;
      return K ? t.t("有效语音 {s} 秒 · 信噪比 {snr} dB · 音量 {lv} dB", { s: K.speechSec, snr: K.snrDb, lv: K.levelDb }) : "";
    }
    function V(F) {
      return (F.samples || []).map((K) => t.t("{title}（{s} 秒）", { title: K.meetingTitle || K.meetingId, s: K.seconds })).join(`
`);
    }
    const _ = e.computed(() => me.value?.pushChannel === "webhook"), O = e.computed(() => r.value.filter((F) => F.status === "collected").length), ae = e.computed(() => Bt(O.value, r.value.length)), ie = (F) => F === "all" ? r.value.length : r.value.filter((K) => K.status === F).length, W = e.computed(() => r.value.filter((F) => k.value === "all" || F.status === k.value).filter((F) => St(F.person, F.deptName, d.value)).sort((F, K) => F.status === K.status ? (K.enrolledAt || 0) - (F.enrolledAt || 0) : F.status === "missing" ? -1 : 1)), B = e.computed(() => Qt(W.value, E.value, uf)), v = e.ref(/* @__PURE__ */ new Set()), C = e.ref(null), H = e.computed(() => v.value.size > 0), P = e.computed(() => W.value.filter((F) => !F.left).map((F) => F.person.id)), q = e.computed(() => Zt(v.value, P.value));
    e.watch([q, C], ([F, K]) => {
      K && (K.indeterminate = F === "some");
    }, { immediate: !0 });
    const te = e.computed(() => Pt(r.value, v.value)), U = e.computed(() => r.value.filter((F) => !F.left && F.status === "missing").length), ne = e.computed(() => H.value ? t.t("复制所选 {n} 人的链接", { n: te.value.rows.length }) : U.value ? t.t("复制采集链接（未采集 {n} 人）", { n: U.value }) : t.t("复制采集链接")), X = e.computed(() => H.value ? _.value ? t.t("发到企微群（所选 {n} 人）", { n: te.value.rows.length }) : t.t("推送给所选 {n} 人", { n: te.value.rows.length }) : _.value ? t.t("发送到企微群（未采集 {n} 人）", { n: U.value }) : t.t("推送到企微（未采集 {n} 人）", { n: U.value }));
    function re(F) {
      if (F.left) return;
      const K = new Set(v.value);
      K.has(F.person.id) ? K.delete(F.person.id) : K.add(F.person.id), v.value = K;
    }
    function ye() {
      v.value = $i(v.value, P.value);
    }
    function ve() {
      v.value = /* @__PURE__ */ new Set();
    }
    async function R() {
      i.value = !0;
      try {
        const F = await x("voiceprint.list");
        if (r.value = Array.isArray(F) ? F : [], v.value.size) {
          const K = new Set(r.value.filter((ke) => !ke.left).map((ke) => ke.person.id)), Y = new Set([...v.value].filter((ke) => K.has(ke)));
          Y.size !== v.value.size && (v.value = Y);
        }
        c.value = "";
      } catch (F) {
        c.value = le.errorMessage(F);
      } finally {
        i.value = !1;
      }
    }
    e.watch(() => l.refreshSeq, () => {
      R();
    }, { immediate: !0 }), e.watch(() => D.personId, () => {
      D.consent = !1;
    });
    const z = (F) => r.value.find((K) => K.person.id === F)?.person.name || l.people.find((K) => K.id === F)?.name || F, o = e.computed(() => {
      const F = r.value.find((ke) => ke.person.id === D.personId), K = F?.person || l.people.find((ke) => ke.id === D.personId), Y = F?.deptName || l.depts.find((ke) => ke.id === K?.deptId)?.name || "";
      return t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
        dept: Y,
        name: K?.name || ""
      });
    });
    async function h() {
      const F = await x("voiceprint.link"), K = {};
      if (F && typeof F == "object" && Array.isArray(F.links))
        for (const be of F.links) be?.personId && be.url && (K[be.personId] = be.url);
      const Y = me.value?.me.person?.id, ke = ct(F);
      if (Y && ke && !K[Y] && (K[Y] = ke), !Object.keys(K).length) throw new Error(t.t("没拿到采集链接，请先在「手机端」开启手机页服务"));
      return g.value = K, K;
    }
    async function S() {
      a.value = !0, c.value = "";
      try {
        const F = await h(), K = Pt(r.value, v.value, { fallbackAll: !0 }), Y = K.rows.filter((be) => F[be.person.id]);
        if (!Y.length) throw new Error(t.t("没拿到所选员工的采集链接"));
        const ke = Y.map((be) => `${be.person.name}${be.deptName ? ` · ${be.deptName}` : ""}${t.t("：")}${F[be.person.id]}`).join(`
`);
        await dt(ke) ? N.success(K.mode === "picked" ? t.t("已复制所选 {n} 人的采集链接（每人一条，请分别发给本人）", { n: Y.length }) : K.mode === "missing" ? t.t("已复制 {n} 位未采集员工的采集链接（每人一条，请分别发给本人）", { n: Y.length }) : t.t("已复制 {n} 人的采集链接", { n: Y.length })) : c.value = t.t("复制失败，请重试");
      } catch (F) {
        c.value = le.errorMessage(F);
      } finally {
        a.value = !1;
      }
    }
    async function oe(F) {
      a.value = !0, c.value = "";
      try {
        const Y = (g.value[F.person.id] ? g.value : await h())[F.person.id];
        if (!Y) throw new Error(t.t("没拿到 {name} 的采集链接", { name: F.person.name }));
        await dt(Y) && N.success(t.t("已复制 {name} 的采集链接", { name: F.person.name }));
      } catch (K) {
        c.value = le.errorMessage(K);
      } finally {
        a.value = !1;
      }
    }
    async function Ne() {
      const F = te.value, K = F.mode === "picked", Y = K && F.collected ? t.t("其中 {k} 人已采集过声纹，会收到重新采集邀请。", { k: F.collected }) : "";
      if (await m.confirm({
        title: _.value ? t.t("发送到企微群") : t.t("推送到企微"),
        message: K ? (_.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒所选的 {n} 人？", { n: F.rows.length }) : t.t("给所选的 {n} 人逐个推送声纹采集卡片？", { n: F.rows.length })) + Y : _.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒还没采集的人（已采集的不打扰）？") : t.t("给还没采集的人逐个推送声纹采集卡片（已采集的不打扰）？")
      })) {
        a.value = !0, c.value = "", y.value = null;
        try {
          const be = await x(
            "voiceprint.send",
            K ? { personIds: F.rows.map((He) => He.person.id) } : void 0
          );
          y.value = { sent: Number(be?.sent) || 0, failed: Array.isArray(be?.failed) ? be.failed : [] }, be?.skipped ? N.success(t.t("所有人都已采集过声纹，不用再发")) : y.value.failed.length || N.success(be?.group ? t.t("采集邀请已发到企微群") : t.t("采集卡片已推送到企微"));
        } catch (be) {
          c.value = le.errorMessage(be);
        } finally {
          a.value = !1;
        }
      }
    }
    async function ue(F) {
      if (await m.confirm({
        title: t.t("删除声纹（撤回授权）"),
        message: t.t("删除 {name} 的声纹样本和授权记录？之后的会议里不再能自动识别 TA，需要重新授权采集。", { name: F.person.name }),
        danger: !0,
        confirmLabel: t.t("删除")
      })) {
        a.value = !0, c.value = "";
        try {
          await x("voiceprint.delete", { personId: F.person.id }), N.success(t.t("已删除并撤回授权")), await R();
        } catch (Y) {
          c.value = le.errorMessage(Y);
        } finally {
          a.value = !1;
        }
      }
    }
    async function Ee(F) {
      if (await m.confirm({
        title: t.t("删除补充样本"),
        message: t.t("删除 {name} 从会议里补充的 {n} 条声纹样本？注册时录的声纹不受影响。", { name: F.person.name, n: F.extraCount || 0 }),
        confirmLabel: t.t("删除"),
        danger: !0
      })) {
        a.value = !0, c.value = "";
        try {
          await x("voiceprint.samples.clear", { personId: F.person.id }), N.success(t.t("已删除补充样本")), await R();
        } catch (Y) {
          c.value = le.errorMessage(Y);
        } finally {
          a.value = !1;
        }
      }
    }
    async function ge(F) {
      const K = !F.autoLearn;
      if (!(!K && !await m.confirm({
        title: t.t("关闭会议补充"),
        message: t.t("关闭后不再从会议里补充样本，已补充的 {n} 条样本会一并删除；注册时录的声纹不受影响。", { n: F.extraCount || 0 }),
        confirmLabel: t.t("关闭并删除样本"),
        danger: !0
      }))) {
        a.value = !0, c.value = "";
        try {
          await x("voiceprint.autoLearn.set", { enabled: K, ...F.person.id !== I.value ? { personId: F.person.id } : {} }), N.success(K ? t.t("已开启：之后确认会议发言时会自动补充声纹") : t.t("已关闭并删除会议补充样本")), await R();
        } catch (Y) {
          c.value = le.errorMessage(Y);
        } finally {
          a.value = !1;
        }
      }
    }
    function ce(F) {
      Object.assign(p, { personId: F, path: "", consent: !1 }), s.value = "", f.value && (f.value.value = ""), b.value = !0;
    }
    function _e(F) {
      const K = F.target.files?.[0];
      p.path = Bi(K), s.value = K && !p.path ? t.t("读不到这个文件的本机路径，请选择电脑上的录音文件") : "";
    }
    async function Se() {
      a.value = !0, s.value = "";
      try {
        await x("voiceprint.enroll", { personId: p.personId, path: p.path, consent: !0 }), b.value = !1, N.success(t.t("声纹已采集")), await R();
      } catch (F) {
        s.value = le.errorMessage(F);
      } finally {
        a.value = !1;
      }
    }
    function Fe(F) {
      Object.assign(D, { personId: F, consent: !1, recorded: null }), w.value = "", $.value = !0;
    }
    async function Ue() {
      if (!(!D.recorded || !D.personId)) {
        a.value = !0, w.value = "";
        try {
          const F = await x("voiceprint.enrollData", {
            personId: D.personId,
            consent: !0,
            data: D.recorded.data,
            ext: D.recorded.ext
          });
          $.value = !1, N.success(F?.seconds ? t.t("声纹已采集（{s} 秒）", { s: F.seconds }) : t.t("声纹已采集")), await R();
        } catch (F) {
          w.value = le.errorMessage(F);
        } finally {
          a.value = !1;
        }
      }
    }
    return (F, K) => (e.openBlock(), e.createElementBlock("div", Zg, [
      e.createElementVNode("header", Xg, [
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
        e.createElementVNode("div", xg, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value || H.value && !te.value.rows.length,
            "data-test": "mm-vp-copy",
            onClick: S
          }, [
            K[16] || (K[16] = e.createElementVNode(
              "i",
              { class: "ri-link" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(ne.value),
              1
              /* TEXT */
            )
          ], 8, ey),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !L.value || H.value && !te.value.rows.length,
            title: L.value ? "" : F.$t("未连接企微"),
            "data-test": "mm-vp-send",
            onClick: Ne
          }, [
            K[17] || (K[17] = e.createElementVNode(
              "i",
              { class: "ri-send-plane-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(X.value),
              1
              /* TEXT */
            )
          ], 8, ty)
        ])
      ]),
      L.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", ly, [
        K[18] || (K[18] = e.createElementVNode(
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
        ny,
        e.toDisplayString(F.$t("每人的采集链接都带本人令牌（等同免登），只能本人打开录自己的声纹；复制时按人一条一行。")),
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
            " " + e.toDisplayString(F.$t("已推送 {a} 人", { a: y.value.sent })),
            1
            /* TEXT */
          ),
          y.value.failed.length ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(F.$t("，{b} 人失败：{names}", { b: y.value.failed.length, names: y.value.failed.slice(0, 6).map((Y) => F.$t("{p0}（{p1}）", { p0: z(Y.personId), p1: Y.error })).join(F.$t("；")) })),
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
      c.value ? (e.openBlock(), e.createElementBlock("p", ay, [
        K[19] || (K[19] = e.createElementVNode(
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
      H.value ? (e.openBlock(), e.createElementBlock("div", oy, [
        K[20] || (K[20] = e.createElementVNode(
          "i",
          { class: "ri-checkbox-multiple-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("span", null, [
          e.createTextVNode(
            e.toDisplayString(F.$t("已选 {n} 人", { n: te.value.rows.length })),
            1
            /* TEXT */
          ),
          te.value.collected ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(F.$t("（其中 {k} 人已采集，会收到重新采集邀请）", { k: te.value.collected })),
                1
                /* TEXT */
              )
            ],
            64
            /* STABLE_FRAGMENT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        K[21] || (K[21] = e.createElementVNode(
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
          e.toDisplayString(F.$t("清空选择")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", sy, [
        e.createElementVNode("div", ry, [
          e.createElementVNode(
            "b",
            null,
            e.toDisplayString(O.value),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            "/ " + e.toDisplayString(F.$t("{n} 人", { n: r.value.length })),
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
        e.createElementVNode("div", iy, [
          e.createElementVNode("i", cy, [
            e.createElementVNode(
              "b",
              {
                style: e.normalizeStyle({ width: `${ae.value}%` })
              },
              null,
              4
              /* STYLE */
            )
          ]),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(F.$t("覆盖率 {p}% · 还有 {n} 人未采集", { p: ae.value, n: r.value.length - O.value })),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", dy, [
        e.createElementVNode("nav", my, [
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
                e.toDisplayString(ie(Y.key)),
                1
                /* TEXT */
              )
            ], 10, uy)),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        K[25] || (K[25] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", py, [
          K[22] || (K[22] = e.createElementVNode(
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
            "onUpdate:modelValue": K[0] || (K[0] = (Y) => d.value = Y),
            type: "search",
            placeholder: F.$t("搜索员工"),
            "aria-label": F.$t("搜索员工"),
            onInput: K[1] || (K[1] = (Y) => E.value = 1)
          }, null, 40, vy), [
            [e.vModelText, d.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-record",
          onClick: K[2] || (K[2] = (Y) => Fe(""))
        }, [
          K[23] || (K[23] = e.createElementVNode(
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
          onClick: K[3] || (K[3] = (Y) => ce(""))
        }, [
          K[24] || (K[24] = e.createElementVNode(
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
      e.createElementVNode("div", ky, [
        e.createElementVNode("table", gy, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode("th", yy, [
                e.createElementVNode("input", {
                  ref_key: "allEl",
                  ref: C,
                  type: "checkbox",
                  checked: q.value === "all",
                  disabled: !P.value.length,
                  "aria-label": F.$t("全选当前筛选结果"),
                  title: F.$t("全选当前筛选结果（共 {n} 人，跨分页）", { n: P.value.length }),
                  "data-test": "mm-vp-pick-all",
                  onChange: ye
                }, null, 40, fy)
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
                Ny,
                e.toDisplayString(F.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            B.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", Ey, [
              e.createElementVNode(
                "td",
                Vy,
                e.toDisplayString(i.value ? F.$t("加载中…") : F.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(B.value.rows, (Y) => (e.openBlock(), e.createElementBlock("tr", {
                key: Y.person.id,
                class: e.normalizeClass({ picked: v.value.has(Y.person.id) }),
                "data-test": `mm-vp-row-${Y.person.id}`
              }, [
                e.createElementVNode("td", by, [
                  e.createElementVNode("input", {
                    type: "checkbox",
                    checked: v.value.has(Y.person.id),
                    disabled: !!Y.left,
                    "aria-label": F.$t("选择 {name}", { name: Y.person.name }),
                    title: Y.left ? F.$t("已离职，不能发送") : "",
                    "data-test": `mm-vp-pick-${Y.person.id}`,
                    onChange: (ke) => re(Y)
                  }, null, 40, hy)
                ]),
                e.createElementVNode("td", null, [
                  e.createVNode(Ze, {
                    name: Y.person.name
                  }, null, 8, ["name"]),
                  Y.left ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sv__left",
                    "data-test": `mm-vp-left-${Y.person.id}`
                  }, e.toDisplayString(F.$t("已离职")), 9, _y)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(Y.deptName || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", null, [
                  e.createElementVNode("span", By, [
                    e.createElementVNode("span", {
                      class: e.normalizeClass(["ss-chip", Y.status === "collected" ? "ok" : "warn"]),
                      title: j(Y)
                    }, e.toDisplayString(Y.status === "collected" ? F.$t("已采集") : F.$t("未采集")), 11, Sy),
                    Y.needsUpdate ? (e.openBlock(), e.createElementBlock("span", {
                      key: 0,
                      class: "ss-chip warn",
                      title: F.$t("这份声纹是旧模型采的。本机已装更准的声纹模型，请本人用采集链接重录一次（只要有一位参会人还是旧声纹，整场就只能用旧模型认人）"),
                      "data-test": `mm-vp-old-${Y.person.id}`
                    }, e.toDisplayString(F.$t("建议重录")), 9, Dy)) : e.createCommentVNode("v-if", !0),
                    Y.autoLearn ? (e.openBlock(), e.createElementBlock("span", {
                      key: 1,
                      class: "mm-sv__learn",
                      title: F.$t("确认会议发言后，用本人的发言自动补充声纹"),
                      "data-test": `mm-vp-learn-${Y.person.id}`
                    }, [
                      K[26] || (K[26] = e.createElementVNode(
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
                    ], 8, wy)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("td", Cy, [
                  e.createTextVNode(
                    e.toDisplayString(Y.consentAt ? e.unref(je)(Y.consentAt, !0) : "—") + " ",
                    1
                    /* TEXT */
                  ),
                  Y.consentAt ? (e.openBlock(), e.createElementBlock("small", {
                    key: 0,
                    class: "mm-sv__who",
                    "data-test": `mm-vp-who-${Y.person.id}`
                  }, e.toDisplayString(T(Y)), 9, Ty)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  Iy,
                  e.toDisplayString(Y.enrolledAt ? e.unref(je)(Y.enrolledAt) : "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", My, [
                  Y.status === "collected" && Y.left ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link danger",
                    disabled: a.value,
                    "data-test": `mm-vp-del-${Y.person.id}`,
                    onClick: (ke) => ue(Y)
                  }, e.toDisplayString(F.$t("删除（已离职）")), 9, Ay)) : Y.status === "collected" ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      Y.person.id === I.value ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": "mm-vp-learn-toggle",
                            onClick: (ke) => ge(Y)
                          }, e.toDisplayString(Y.autoLearn ? F.$t("关闭会议补充") : F.$t("开启会议补充")), 9, zy),
                          K[27] || (K[27] = e.createElementVNode(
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
                            disabled: a.value,
                            "data-test": `mm-vp-learn-off-${Y.person.id}`,
                            onClick: (ke) => ge(Y)
                          }, e.toDisplayString(F.$t("关闭会议补充")), 9, Ly),
                          K[28] || (K[28] = e.createElementVNode(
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
                      Y.extraCount && (Y.person.id === I.value || J.value) ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": `mm-vp-samples-clear-${Y.person.id}`,
                            title: V(Y),
                            onClick: (ke) => Ee(Y)
                          }, e.toDisplayString(F.$t("删除补充样本")), 9, jy),
                          K[29] || (K[29] = e.createElementVNode(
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
                            disabled: a.value,
                            "data-test": `mm-vp-copy-${Y.person.id}`,
                            onClick: (ke) => oe(Y)
                          }, e.toDisplayString(F.$t("复制重录链接")), 9, Fy),
                          K[30] || (K[30] = e.createElementVNode(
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
                        "data-test": `mm-vp-rec-${Y.person.id}`,
                        onClick: (ke) => Fe(Y.person.id)
                      }, e.toDisplayString(F.$t("现场重录")), 9, Py),
                      K[31] || (K[31] = e.createElementVNode(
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
                        "data-test": `mm-vp-del-${Y.person.id}`,
                        onClick: (ke) => ue(Y)
                      }, e.toDisplayString(F.$t("删除（撤回授权）")), 9, Uy)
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
                        "data-test": `mm-vp-rec-${Y.person.id}`,
                        onClick: (ke) => Fe(Y.person.id)
                      }, e.toDisplayString(F.$t("现场录音")), 9, Oy),
                      K[32] || (K[32] = e.createElementVNode(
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
                        "data-test": `mm-vp-copy-${Y.person.id}`,
                        onClick: (ke) => oe(Y)
                      }, e.toDisplayString(F.$t("复制链接")), 9, Ry),
                      K[33] || (K[33] = e.createElementVNode(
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
                      }, e.toDisplayString(F.$t("代为采集")), 9, qy)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ], 10, $y))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ]),
      e.createElementVNode("footer", Ky, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(F.$t("共 {n} 人", { n: W.value.length })),
          1
          /* TEXT */
        ),
        K[36] || (K[36] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        B.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": F.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: B.value.page <= 1,
            "aria-label": F.$t("上一页"),
            onClick: K[4] || (K[4] = (Y) => E.value = B.value.page - 1)
          }, [...K[34] || (K[34] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, Wy),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(B.value.pages, (Y) => (e.openBlock(), e.createElementBlock("button", {
              key: Y,
              type: "button",
              class: e.normalizeClass({ on: Y === B.value.page }),
              "aria-current": Y === B.value.page ? "page" : void 0,
              onClick: (ke) => E.value = Y
            }, e.toDisplayString(Y), 11, Gy))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: B.value.page >= B.value.pages,
            "aria-label": F.$t("下一页"),
            onClick: K[5] || (K[5] = (Y) => E.value = B.value.page + 1)
          }, [...K[35] || (K[35] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, Yy)
        ], 8, Hy)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createVNode(mt, {
        open: b.value,
        title: F.$t("导入录音代为采集"),
        icon: "ri-mic-line",
        size: "md",
        description: F.$t("管理员代员工导入一段 10～15 秒、只有本人说话的清晰录音。必须先取得本人对采集声纹的单独同意。"),
        onClose: K[9] || (K[9] = (Y) => b.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: K[8] || (K[8] = (Y) => b.value = !1)
            },
            e.toDisplayString(F.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !p.personId || !p.path || !p.consent,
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
              e.toDisplayString(F.$t("校验并采集")),
              1
              /* TEXT */
            )
          ], 8, tf)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", Jy, [
            e.createElementVNode("div", Qy, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(F.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(qe, {
                modelValue: p.personId,
                "onUpdate:modelValue": K[6] || (K[6] = (Y) => p.personId = Y),
                people: n.people,
                depts: n.depts,
                multiple: !1,
                "max-height": 200
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("label", Zy, [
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
                  ref: f,
                  type: "file",
                  accept: ".mp3,.m4a,.wav,.aac,.amr,.flac,.ogg,.opus,.wma,.webm,.caf,.aiff,audio/*",
                  "data-test": "mm-vp-file",
                  onChange: _e
                },
                null,
                544
                /* NEED_HYDRATION, NEED_PATCH */
              ),
              p.path ? (e.openBlock(), e.createElementBlock(
                "small",
                Xy,
                e.toDisplayString(p.path),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("label", xy, [
              e.withDirectives(e.createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": K[7] || (K[7] = (Y) => p.consent = Y),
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
            s.value ? (e.openBlock(), e.createElementBlock("p", ef, [
              K[37] || (K[37] = e.createElementVNode(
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
          ])
        ]),
        _: 1
        /* STABLE */
      }, 8, ["open", "title", "description"]),
      e.createVNode(mt, {
        open: $.value,
        title: F.$t("现场录音采集声纹"),
        icon: "ri-mic-line",
        size: "md",
        description: F.$t("直接用本机麦克风录 10～15 秒声音；请由被采集人本人朗读并授权同意。"),
        onClose: K[15] || (K[15] = (Y) => $.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: K[14] || (K[14] = (Y) => $.value = !1)
            },
            e.toDisplayString(F.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !D.personId || !D.recorded || !D.consent,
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
              e.toDisplayString(F.$t("提交声纹")),
              1
              /* TEXT */
            )
          ], 8, mf)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", lf, [
            e.createElementVNode("div", nf, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(F.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(qe, {
                modelValue: D.personId,
                "onUpdate:modelValue": K[10] || (K[10] = (Y) => D.personId = Y),
                people: n.people,
                depts: n.depts,
                multiple: !1,
                "max-height": 180
              }, null, 8, ["modelValue", "people", "depts"]),
              D.personId ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                "small",
                af,
                e.toDisplayString(F.$t("先选被采集的是谁：不会默认成你自己，免得把别人的声音记到你名下")),
                1
                /* TEXT */
              ))
            ]),
            $.value ? (e.openBlock(), e.createBlock(ll, {
              key: 0,
              script: o.value,
              disabled: a.value,
              onRecorded: K[11] || (K[11] = (Y) => D.recorded = Y),
              onReset: K[12] || (K[12] = (Y) => D.recorded = null)
            }, null, 8, ["script", "disabled"])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", of, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": K[13] || (K[13] = (Y) => D.consent = Y),
                type: "checkbox",
                disabled: !D.personId,
                "data-test": "mm-vp-rec-consent"
              }, null, 8, sf), [
                [e.vModelCheckbox, D.consent]
              ]),
              D.personId ? (e.openBlock(), e.createElementBlock(
                "span",
                cf,
                e.toDisplayString(D.personId === I.value ? F.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。") : F.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "span",
                rf,
                e.toDisplayString(F.$t("选好员工后在这里确认授权")),
                1
                /* TEXT */
              ))
            ]),
            w.value ? (e.openBlock(), e.createElementBlock("p", df, [
              K[38] || (K[38] = e.createElementVNode(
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
}), vf = /* @__PURE__ */ de(pf, [["__scopeId", "data-v-de34ed81"]]), kf = {
  class: "mm-so",
  "data-test": "mm-org"
}, gf = { class: "mm-sp__head" }, yf = { class: "ss-actions" }, ff = ["disabled"], Nf = ["disabled"], Ef = {
  key: 0,
  class: "ss-note warn"
}, Vf = {
  key: 1,
  class: "ss-note warn",
  "data-test": "mm-org-warnings"
}, $f = {
  key: 2,
  class: "ss-note danger"
}, bf = {
  key: 3,
  class: "mm-so__last",
  "data-test": "mm-org-last"
}, hf = { class: "mm-so__lasthead" }, _f = {
  key: 0,
  class: "ss-chip bad"
}, Bf = {
  key: 0,
  class: "ss-note danger"
}, Sf = { class: "mm-so__diff" }, Df = ["disabled", "aria-expanded", "onClick"], wf = {
  key: 1,
  class: "mm-so__names"
}, Cf = {
  key: 4,
  class: "ss-muted"
}, Tf = { class: "mm-so__cols" }, If = ["aria-label"], Mf = { class: "mm-so__cap" }, Af = ["data-test", "onClick"], zf = {
  key: 0,
  class: "ss-muted"
}, Lf = { class: "ss-table-wrap" }, jf = { class: "ss-table" }, Ff = { key: 0 }, Pf = {
  colspan: "7",
  class: "mm-so__empty"
}, Uf = ["data-test"], Of = ["placeholder"], Rf = ["placeholder"], qf = { class: "mm-so__ops" }, Kf = ["disabled", "onClick"], Hf = ["title"], Wf = { class: "mono" }, Gf = { class: "mm-so__ops" }, Yf = ["data-test", "onClick"], Jf = /* @__PURE__ */ e.defineComponent({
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
    ], m = n, N = u, r = $e.useNotificationStore(), i = e.ref(!1), a = e.ref(""), c = e.ref(null), g = e.ref(""), y = e.ref(""), k = e.computed(() => !!me.value?.wecomConnected), d = (V) => me.value?.org.source !== "demo" || !!V.wecomIdManual, E = (V) => V.mobile || V.wecomUserId && d(V) ? t.t("群消息能提醒到本人") : t.t("没有手机号和企微账号：群消息里只写姓名"), b = e.ref(""), p = e.reactive({ mobile: "", wecomUserId: "" });
    function s(V) {
      b.value = V.id, p.mobile = V.mobile || "", p.wecomUserId = V.wecomUserId && d(V) ? V.wecomUserId : "";
    }
    async function f(V) {
      i.value = !0, a.value = "";
      try {
        const _ = { personId: V.id, mobile: p.mobile.trim() };
        (p.wecomUserId.trim() || d(V)) && (_.wecomUserId = p.wecomUserId.trim()), await x("org.person.contact", _), b.value = "", r.success(t.t("已保存")), N("changed");
      } catch (_) {
        a.value = le.errorMessage(_);
      } finally {
        i.value = !1;
      }
    }
    async function $() {
      i.value = !0, a.value = "";
      try {
        const V = await x("org.importFile");
        if (!V) return;
        c.value = V, r.success(t.t("导入完成：新增 {a}、变更 {b}、离职 {c}", { a: V.added.length, b: V.changed.length, c: V.left.length })), N("changed");
      } catch (V) {
        a.value = le.errorMessage(V);
      } finally {
        i.value = !1;
      }
    }
    const D = e.computed(() => c.value ?? me.value?.org.lastSync ?? null), w = e.computed(() => m.people.filter((V) => V.deptId === y.value && !V.left)), L = (V) => m.people.find((_) => _.id === V)?.name || V, I = (V) => m.people.filter((_) => _.deptId === V && !_.left).length, J = (V) => V.leaderIds.map(L).join(t.t("、")), T = (V) => {
      const _ = m.depts.find((O) => O.id === y.value);
      return _ ? _.leaderIds.indexOf(V) + 1 : 0;
    };
    e.watch(() => m.depts, (V) => {
      V.some((_) => _.id === y.value) || (y.value = V[0]?.id ?? "");
    }, { immediate: !0 });
    async function j() {
      i.value = !0, a.value = "";
      try {
        const V = await x("org.sync");
        c.value = V, V?.error ? a.value = V.error : r.success(t.t("同步完成：新增 {a}、变更 {b}、离职 {c}", { a: V?.added?.length ?? 0, b: V?.changed?.length ?? 0, c: V?.left?.length ?? 0 })), N("changed");
      } catch (V) {
        a.value = le.errorMessage(V);
      } finally {
        i.value = !1;
      }
    }
    return (V, _) => (e.openBlock(), e.createElementBlock("div", kf, [
      e.createElementVNode("header", gf, [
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
              onClick: _[0] || (_[0] = (O) => e.unref(we)(e.unref(ze).contacts))
            }, [
              e.createTextVNode(
                e.toDisplayString(V.$t("去企微后台导出")) + " ",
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
        e.createElementVNode("div", yf, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: i.value,
            "data-test": "mm-org-import",
            onClick: $
          }, [
            _[5] || (_[5] = e.createElementVNode(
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
          ], 8, ff),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: i.value,
            "data-test": "mm-org-sync",
            onClick: j
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(i.value ? "ri-loader-4-line spin" : "ri-refresh-line")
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
          ], 8, Nf)
        ])
      ]),
      k.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Ef, [
        _[6] || (_[6] = e.createElementVNode(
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
      D.value?.warnings?.length ? (e.openBlock(), e.createElementBlock("div", Vf, [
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
            e.renderList(D.value.warnings, (O, ae) => (e.openBlock(), e.createElementBlock(
              "p",
              { key: ae },
              e.toDisplayString(O),
              1
              /* TEXT */
            ))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      a.value ? (e.openBlock(), e.createElementBlock("p", $f, [
        _[8] || (_[8] = e.createElementVNode(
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
      D.value ? (e.openBlock(), e.createElementBlock("section", bf, [
        e.createElementVNode("div", hf, [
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
            e.toDisplayString(e.unref(je)(D.value.at)),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(V.$t("操作人 {name}", { name: L(D.value.by) })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            {
              class: e.normalizeClass(["ss-chip", D.value.source === "demo" ? "brand" : "ok"])
            },
            e.toDisplayString(D.value.source === "wecom" ? V.$t("企微通讯录") : D.value.source === "import" ? V.$t("导入的通讯录") : V.$t("演示组织")),
            3
            /* TEXT, CLASS */
          ),
          D.value.error ? (e.openBlock(), e.createElementBlock(
            "span",
            _f,
            e.toDisplayString(V.$t("同步出错")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        D.value.error ? (e.openBlock(), e.createElementBlock(
          "p",
          Bf,
          e.toDisplayString(D.value.error),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("ul", Sf, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(l, (O) => e.createElementVNode(
              "li",
              {
                key: O.key,
                class: e.normalizeClass(O.key)
              },
              [
                e.createElementVNode("button", {
                  type: "button",
                  disabled: !D.value[O.key].length,
                  "aria-expanded": g.value === O.key,
                  onClick: (ae) => g.value = g.value === O.key ? "" : O.key
                }, [
                  e.createElementVNode(
                    "b",
                    null,
                    e.toDisplayString(D.value[O.key].length),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(O.title),
                    1
                    /* TEXT */
                  )
                ], 8, Df)
              ],
              2
              /* CLASS */
            )),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        g.value && D.value[g.value].length ? (e.openBlock(), e.createElementBlock(
          "p",
          wf,
          e.toDisplayString(D.value[g.value].map(L).join(V.$t("、"))),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        Cf,
        e.toDisplayString(V.$t("还没有同步过")),
        1
        /* TEXT */
      )),
      e.createElementVNode("div", Tf, [
        e.createElementVNode("nav", {
          class: "mm-so__depts",
          "aria-label": V.$t("部门")
        }, [
          e.createElementVNode(
            "p",
            Mf,
            e.toDisplayString(V.$t("部门（{n}）", { n: n.depts.length })),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(n.depts, (O) => (e.openBlock(), e.createElementBlock("button", {
              key: O.id,
              type: "button",
              class: e.normalizeClass({ on: y.value === O.id }),
              "data-test": `mm-org-dept-${O.id}`,
              onClick: (ae) => y.value = O.id
            }, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(O.name),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(V.$t("{n} 人", { n: I(O.id) })) + " · " + e.toDisplayString(V.$t("负责人 {names}", { names: J(O) || "—" })),
                1
                /* TEXT */
              )
            ], 10, Af))),
            128
            /* KEYED_FRAGMENT */
          )),
          n.depts.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            zf,
            e.toDisplayString(V.$t("还没有部门")),
            1
            /* TEXT */
          ))
        ], 8, If),
        e.createElementVNode("div", Lf, [
          e.createElementVNode("table", jf, [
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
              w.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", Ff, [
                e.createElementVNode(
                  "td",
                  Pf,
                  e.toDisplayString(V.$t("这个部门没有成员")),
                  1
                  /* TEXT */
                )
              ])),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(w.value, (O) => (e.openBlock(), e.createElementBlock("tr", {
                  key: O.id,
                  "data-test": `mm-org-row-${O.id}`
                }, [
                  e.createElementVNode("td", null, [
                    e.createVNode(Ze, {
                      name: O.name
                    }, null, 8, ["name"])
                  ]),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(O.title || "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(O.leaderId ? L(O.leaderId) : "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("td", null, [
                    T(O.id) > 0 ? (e.openBlock(), e.createElementBlock(
                      "span",
                      {
                        key: 0,
                        class: e.normalizeClass(["ss-chip", T(O.id) === 1 ? "brand" : ""])
                      },
                      e.toDisplayString(T(O.id) === 1 ? V.$t("第一负责人") : V.$t("负责人 {n}", { n: T(O.id) })),
                      3
                      /* TEXT, CLASS */
                    )) : e.createCommentVNode("v-if", !0)
                  ]),
                  b.value === O.id ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": _[1] || (_[1] = (ae) => p.wecomUserId = ae),
                          class: "mm-so__in mono",
                          placeholder: V.$t("企微账号"),
                          spellcheck: "false",
                          "data-test": "mm-org-edit-uid"
                        }, null, 8, Of), [
                          [e.vModelText, p.wecomUserId]
                        ])
                      ]),
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": _[2] || (_[2] = (ae) => p.mobile = ae),
                          class: "mm-so__in mono",
                          type: "tel",
                          placeholder: V.$t("手机号"),
                          "data-test": "mm-org-edit-mobile"
                        }, null, 8, Rf), [
                          [e.vModelText, p.mobile]
                        ])
                      ]),
                      e.createElementVNode("td", qf, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          disabled: i.value,
                          "data-test": "mm-org-edit-save",
                          onClick: (ae) => f(O)
                        }, e.toDisplayString(V.$t("保存")), 9, Kf),
                        e.createElementVNode(
                          "button",
                          {
                            type: "button",
                            class: "ss-link",
                            onClick: _[3] || (_[3] = (ae) => b.value = "")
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
                        title: E(O)
                      }, e.toDisplayString(O.wecomUserId && d(O) ? O.wecomUserId : "—"), 9, Hf),
                      e.createElementVNode(
                        "td",
                        Wf,
                        e.toDisplayString(O.mobile || "—"),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", Gf, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          "data-test": `mm-org-edit-${O.id}`,
                          onClick: (ae) => s(O)
                        }, e.toDisplayString(V.$t("编辑")), 9, Yf)
                      ])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ], 8, Uf))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])
        ])
      ])
    ]));
  }
}), Qf = /* @__PURE__ */ de(Jf, [["__scopeId", "data-v-8cd11796"]]), Zf = {
  class: "mm-sr",
  "data-test": "mm-roles"
}, Xf = { class: "mm-sp__head" }, xf = {
  key: 0,
  class: "ss-note danger"
}, e1 = { class: "mm-sr__cols" }, t1 = { class: "mm-sr__card" }, l1 = { class: "ss-muted" }, n1 = { class: "mm-sr__card" }, a1 = { class: "ss-muted" }, o1 = {
  key: 1,
  class: "ss-note warn"
}, s1 = { class: "ss-actions" }, r1 = ["disabled"], i1 = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsRoles",
  props: {
    settings: {},
    people: {},
    depts: {}
  },
  emits: ["saved"],
  setup(n, { emit: u }) {
    const l = n, m = u, N = Me.useDialog(), r = $e.useNotificationStore(), i = e.ref(!1), a = e.ref(""), c = e.reactive({ adminIds: [], projectCreatorIds: [] }), g = (p, s) => p.length === s.length && p.every((f) => s.includes(f)), y = e.computed(() => !g(c.adminIds, l.settings.adminIds) || !g(c.projectCreatorIds, l.settings.projectCreatorIds)), k = e.computed(() => me.value?.me.person?.id || ""), d = e.computed(() => !!k.value && l.settings.adminIds.includes(k.value) && !c.adminIds.includes(k.value));
    function E() {
      c.adminIds = [...l.settings.adminIds], c.projectCreatorIds = [...l.settings.projectCreatorIds];
    }
    e.watch(() => l.settings, E, { immediate: !0 });
    async function b() {
      if (!(d.value && !await N.confirm({ title: t.t("去掉自己的管理员"), message: t.t("保存后你将无法再进入系统设置，确定吗？"), danger: !0 }))) {
        i.value = !0, a.value = "";
        try {
          const p = await x("settings.save", { patch: { adminIds: c.adminIds, projectCreatorIds: c.projectCreatorIds } });
          r.success(t.t("角色权限已保存")), m("saved", p);
        } catch (p) {
          a.value = le.errorMessage(p);
        } finally {
          i.value = !1;
        }
      }
    }
    return (p, s) => (e.openBlock(), e.createElementBlock("div", Zf, [
      e.createElementVNode("header", Xf, [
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
      a.value ? (e.openBlock(), e.createElementBlock("p", xf, [
        s[2] || (s[2] = e.createElementVNode(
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
      e.createElementVNode("div", e1, [
        e.createElementVNode("section", t1, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(p.$t("管理员（{n}）", { n: c.adminIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            l1,
            e.toDisplayString(p.$t("管理员可以进入系统设置、代办与演示时切换当前身份，也可以新建项目。至少保留一位。")),
            1
            /* TEXT */
          ),
          e.createVNode(qe, {
            modelValue: c.adminIds,
            "onUpdate:modelValue": s[0] || (s[0] = (f) => c.adminIds = f),
            people: n.people,
            depts: n.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ]),
        e.createElementVNode("section", n1, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(p.$t("可新建项目的人（{n}）", { n: c.projectCreatorIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            a1,
            e.toDisplayString(p.$t("除管理员外，还有谁可以新建项目；建项目时指定的项目负责人不需要在这里。")),
            1
            /* TEXT */
          ),
          e.createVNode(qe, {
            modelValue: c.projectCreatorIds,
            "onUpdate:modelValue": s[1] || (s[1] = (f) => c.projectCreatorIds = f),
            people: n.people,
            depts: n.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ])
      ]),
      d.value ? (e.openBlock(), e.createElementBlock("p", o1, [
        s[3] || (s[3] = e.createElementVNode(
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
      e.createElementVNode("div", s1, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: i.value || !y.value || !c.adminIds.length,
          "data-test": "mm-roles-save",
          onClick: b
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(i.value ? "ri-loader-4-line spin" : "ri-save-line")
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
        ], 8, r1),
        y.value ? (e.openBlock(), e.createElementBlock(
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
}), c1 = /* @__PURE__ */ de(i1, [["__scopeId", "data-v-cae13c9f"]]), d1 = {
  class: "mm-asr",
  "data-test": "mm-asr"
}, m1 = ["aria-label"], u1 = ["aria-checked"], p1 = ["aria-checked"], v1 = {
  key: 0,
  class: "ss-muted"
}, k1 = { class: "mm-asr__tag" }, g1 = {
  key: 0,
  class: "ss-chip ok",
  "data-test": "mm-asr-best-ready"
}, y1 = { class: "mm-asr__facts" }, f1 = {
  key: 0,
  class: "ss-note warn mm-asr__why"
}, N1 = { class: "mm-asr__act" }, E1 = ["disabled"], V1 = { key: 0 }, $1 = ["disabled"], b1 = {
  class: "mm-asr__more",
  "data-test": "mm-asr-more"
}, h1 = { class: "ss-table-wrap" }, _1 = { class: "ss-table mm-asr__table" }, B1 = { class: "num" }, S1 = { class: "num" }, D1 = { class: "num" }, w1 = { class: "num" }, C1 = { class: "num" }, T1 = ["data-test"], I1 = { class: "num" }, M1 = { class: "num" }, A1 = { class: "num" }, z1 = { class: "num" }, L1 = { class: "num" }, j1 = { class: "mm-asr__cell-act" }, F1 = { class: "ss-chip ok" }, P1 = ["disabled", "data-test", "onClick"], U1 = ["disabled", "data-test", "onClick"], O1 = {
  key: 2,
  class: "ss-muted"
}, R1 = { class: "ss-muted mm-asr__src" }, q1 = { class: "ss-field mm-asr__pref" }, K1 = { value: "auto" }, H1 = {
  key: 2,
  class: "mm-asr__cloud",
  "data-test": "mm-asr-cloud"
}, W1 = { class: "ss-field" }, G1 = { value: "dashscope" }, Y1 = { value: "siliconflow" }, J1 = { value: "custom" }, Q1 = { class: "ss-field" }, Z1 = { class: "ss-field" }, X1 = { id: "mm-asr-models" }, x1 = ["value"], eN = { class: "ss-field" }, tN = {
  key: 0,
  class: "mm-asr__set"
}, lN = { class: "mm-asr__secret" }, nN = ["type", "placeholder"], aN = ["title"], oN = { class: "ss-note info" }, sN = { class: "mm-asr__act" }, rN = ["disabled"], iN = ["disabled"], cN = ["disabled"], dN = {
  key: 3,
  class: "mm-asr__bar",
  "data-test": "mm-asr-bar"
}, mN = {
  key: 4,
  class: "ss-muted mono mm-asr__log",
  "data-test": "mm-asr-log"
}, uN = {
  key: 5,
  class: "ss-note danger",
  "data-test": "mm-asr-error"
}, pN = /* @__PURE__ */ e.defineComponent({
  __name: "AsrModelPicker",
  emits: ["changed"],
  setup(n, { expose: u, emit: l }) {
    const m = l, N = $e.useNotificationStore(), r = e.ref(null), i = e.ref(!1), a = e.ref(!1), c = e.ref(""), g = e.ref(""), y = e.ref(""), k = e.ref(""), d = e.ref(null), E = /* @__PURE__ */ new Set(["asr-meeting-sensevoice", "asr-meeting-firered2"]), b = e.ref("local"), p = e.ref("auto"), s = e.reactive({ provider: "dashscope", baseUrl: "", model: "", apiKey: "" }), f = e.ref(!1), $ = e.ref(""), D = e.ref(!1), w = e.computed(() => r.value?.asr.presets ?? []), L = e.computed(() => w.value.find((R) => R.id === s.provider)), I = e.computed(() => L.value?.models ?? []), J = e.computed(() => L.value?.keyUrl || ""), T = e.computed(() => !!r.value?.models.asrReady), j = e.computed(() => r.value?.recommend.engine === "firered" ? { title: t.t("FireRedASR2（最准）+ SenseVoice 兜底"), desc: t.t("实测最准的本机模型：普通话、各地口音、吴语 / 上海话 / 闽南语 / 粤语和专业名词都明显好于以前的 Whisper。嘈杂片段自动换 SenseVoice 的结果，不会出乱码。") } : { title: t.t("SenseVoice（快速）"), desc: t.t("又快又小：普通话、口音和粤语都认，带标点，比以前的 Whisper 准一倍，1 小时录音一两分钟转完。") }), V = e.computed(() => {
      const R = r.value?.recommend, z = r.value?.hardware;
      if (!R?.downgradeReason || !z) return "";
      const o = R.downgradeReason === "memory" ? t.t("内存 {n} GB", { n: z.memGb }) : R.downgradeReason === "cores" ? t.t("处理器 {n} 核", { n: z.cores }) : t.t("磁盘只剩 {n} GB", { n: z.freeDiskGb ?? 0 });
      return t.t("最准的 FireRedASR2 需要 16 GB 以上内存、8 核以上处理器和约 1.5 GB 磁盘，这台电脑{why}，所以推荐 SenseVoice。", { why: o });
    }), _ = e.computed(() => {
      const R = r.value;
      if (!R) return [];
      const z = R.estimates;
      return [
        { key: "firered", name: "FireRedASR2", note: t.t("最准，含方言"), room: "12.5%", phone: "10.6%", wu: "18.5%", time: z ? t.t("约 {n} 分钟", { n: z.firered }) : "—", size: "1.2 GB", ready: !!R.models.fireRed, installId: "asr-meeting-firered2" },
        { key: "sensevoice", name: "SenseVoice", note: t.t("快、小，也做兜底"), room: "14.3%", phone: "20.3%", wu: "34.5%", time: z ? t.t("约 {n} 分钟", { n: z.sensevoice }) : "—", size: "228 MB", ready: !!R.models.senseVoice, installId: "asr-meeting-sensevoice" },
        { key: "whisper", name: "Whisper large-v3", note: t.t("只在阿拉伯语等其他语种时用"), room: "31.7%", phone: "34.5%", wu: "77.7%", time: t.t("约 16 分钟"), size: "2.9 GB", ready: R.models.asrModel === "large-v3", installId: "" }
      ];
    });
    function O(R) {
      b.value = R.asr.mode, p.value = R.asr.localModel;
      const z = R.asr.cloud, o = z?.provider ?? "dashscope", h = R.asr.presets.find((S) => S.id === o);
      Object.assign(s, { provider: o, baseUrl: z?.baseUrl ?? h?.baseUrl ?? "", model: z?.model ?? h?.models[0] ?? "", apiKey: "" });
    }
    function ae(R) {
      if (!R) return;
      const z = R.activeId && E.has(R.activeId) ? R.activeId : (R.queue || []).find((h) => E.has(h)) || "", o = !!y.value;
      y.value = z, z ? (k.value = R.line || t.t("正在下载…"), d.value = typeof R.percent == "number" ? R.percent : null, g.value = "") : (d.value = null, R.error ? (g.value = R.error, k.value = "") : o && (k.value = R.line || t.t("下载完成")));
    }
    async function ie() {
      i.value = !0;
      try {
        const R = await x("setup.status");
        r.value = R, R && (O(R), ae(R.modelDownload)), R?.modelDownload?.error || (g.value = "");
      } catch (R) {
        g.value = le.errorMessage(R);
      } finally {
        i.value = !1;
      }
    }
    async function W(R, z) {
      a.value = !0, c.value = R, g.value = "";
      try {
        await z();
      } catch (o) {
        g.value = le.errorMessage(o);
      } finally {
        a.value = !1, c.value = "";
      }
    }
    function B(R) {
      if ($.value = "", R === "cloud") {
        b.value = "cloud";
        return;
      }
      b.value = "local", r.value?.asr.mode !== "local" && v();
    }
    function v() {
      return W("mode", async () => {
        const R = await x("asr.mode.save", { mode: b.value === "cloud" ? "cloud" : "local", localModel: p.value });
        r.value && R && (r.value.asr = R), m("changed");
      });
    }
    function C() {
      const R = L.value;
      s.baseUrl = R?.baseUrl ?? "", s.model = R?.models[0] ?? "", $.value = "";
    }
    function H() {
      return { provider: s.provider, baseUrl: s.baseUrl.trim(), model: s.model.trim(), apiKey: s.apiKey.trim() };
    }
    function P() {
      return $.value = "", W("test", async () => {
        const R = await x("asr.cloud.test", H());
        D.value = !!R?.ok, $.value = R?.ok ? t.t("连接正常（{n} 毫秒），地址、模型和 API Key 都对", { n: R.ms ?? 0 }) : R?.error || t.t("连接失败");
      });
    }
    function q() {
      return W("save", async () => {
        await x("asr.cloud.save", H());
        const R = await x("asr.mode.save", { mode: "cloud", localModel: p.value });
        r.value && R && (r.value.asr = R), s.apiKey = "", f.value = !1, N.success(t.t("已改为在线接口转写")), m("changed");
      });
    }
    function te() {
      return window.confirm(t.t("清除在线接口和保存的 API Key？会议转写会改回本机模型。")) ? W("clear", async () => {
        const R = await x("asr.cloud.save", { clear: !0 });
        r.value && R && (r.value.asr = R, O(r.value)), m("changed");
      }) : Promise.resolve();
    }
    async function U() {
      if (f.value) {
        f.value = !1;
        return;
      }
      if (!s.apiKey && r.value?.asr.cloud?.hasKey)
        try {
          s.apiKey = (await x("asr.cloud.reveal"))?.apiKey || "";
        } catch (R) {
          g.value = le.errorMessage(R);
          return;
        }
      f.value = !0;
    }
    function ne() {
      we(J.value);
    }
    const X = () => window.electronAPI?.pyExt;
    async function re(R, z = !1) {
      const o = z ? [...R] : R.filter((S) => !(S === "asr-meeting-firered2" && r.value?.models.fireRed) && !(S === "asr-meeting-sensevoice" && r.value?.models.senseVoice));
      if (!o.length) {
        k.value = t.t("下载完成"), m("changed");
        return;
      }
      g.value = "", y.value = o[0], d.value = 0, k.value = t.t("开始下载…");
      try {
        const S = await x("model.download.start", { ids: o, ...z ? { force: !0 } : {} });
        ae(S);
        return;
      } catch (S) {
        const oe = le.errorMessage(S);
        if (!/未知操作|unexpected action/i.test(oe)) {
          y.value = "", d.value = null, g.value = oe;
          return;
        }
      }
      const h = X();
      if (!h?.install) {
        y.value = "", d.value = null, g.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        for (const S of o) {
          y.value = S, k.value = t.t("开始下载…"), z && h.remove && await h.remove(S);
          const oe = await h.install(S);
          if (!oe?.ok) {
            g.value = oe?.error || t.t("下载失败");
            break;
          }
          await ie();
        }
        g.value || (k.value = t.t("下载完成")), m("changed");
      } catch (S) {
        g.value = le.errorMessage(S);
      } finally {
        y.value = "", d.value = null;
      }
    }
    let ye = null, ve = null;
    return e.onMounted(() => {
      ie(), ve = Pe((z) => {
        if (z.type !== "model_download") return;
        const o = y.value;
        ae(z.status), o && !y.value && ie().then(() => m("changed"));
      });
      const R = X();
      R?.onInstallProgress && (ye = R.onInstallProgress((z) => {
        z?.id && z.id === y.value && z.line && (k.value = String(z.line).slice(0, 200));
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
    }), u({ reload: ie }), (R, z) => (e.openBlock(), e.createElementBlock("section", d1, [
      e.createElementVNode("div", {
        class: "mm-asr__modes",
        role: "radiogroup",
        "aria-label": R.$t("转写方式")
      }, [
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": b.value !== "cloud",
          class: e.normalizeClass({ on: b.value !== "cloud" }),
          "data-test": "mm-asr-mode-local",
          onClick: z[0] || (z[0] = (o) => B("local"))
        }, [
          z[10] || (z[10] = e.createElementVNode(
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
              e.toDisplayString(R.$t("本机模型")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(R.$t("推荐 · 录音不出这台电脑")),
              1
              /* TEXT */
            )
          ])
        ], 10, u1),
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": b.value === "cloud",
          class: e.normalizeClass({ on: b.value === "cloud" }),
          "data-test": "mm-asr-mode-cloud",
          onClick: z[1] || (z[1] = (o) => B("cloud"))
        }, [
          z[11] || (z[11] = e.createElementVNode(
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
              e.toDisplayString(R.$t("在线接口")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(R.$t("填自己的语音识别 API")),
              1
              /* TEXT */
            )
          ])
        ], 10, p1)
      ], 8, m1),
      i.value && !r.value ? (e.openBlock(), e.createElementBlock("p", v1, [
        z[12] || (z[12] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          " " + e.toDisplayString(R.$t("正在检测这台电脑…")),
          1
          /* TEXT */
        )
      ])) : r.value && b.value !== "cloud" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode(
            "article",
            {
              class: e.normalizeClass(["mm-asr__best", { ready: T.value }]),
              "data-test": "mm-asr-best"
            },
            [
              e.createElementVNode("header", null, [
                e.createElementVNode("span", k1, [
                  z[13] || (z[13] = e.createElementVNode(
                    "i",
                    { class: "ri-medal-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(R.$t("为这台电脑推荐")),
                    1
                    /* TEXT */
                  )
                ]),
                T.value ? (e.openBlock(), e.createElementBlock(
                  "span",
                  g1,
                  e.toDisplayString(R.$t("已就绪")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(j.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                null,
                e.toDisplayString(j.value.desc),
                1
                /* TEXT */
              ),
              e.createElementVNode("ul", y1, [
                e.createElementVNode("li", null, [
                  z[14] || (z[14] = e.createElementVNode(
                    "i",
                    { class: "ri-hard-drive-2-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(R.$t("约 {n} MB", { n: r.value.recommend.sizeMb })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  z[15] || (z[15] = e.createElementVNode(
                    "i",
                    { class: "ri-timer-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(R.$t("1 小时录音约 {n} 分钟", { n: r.value.recommend.estMinPerHour })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  z[16] || (z[16] = e.createElementVNode(
                    "i",
                    { class: "ri-shield-check-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(R.$t("全程在本机")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              r.value.recommend.downgradeReason ? (e.openBlock(), e.createElementBlock("p", f1, [
                z[17] || (z[17] = e.createElementVNode(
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
              e.createElementVNode("div", N1, [
                T.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "ss-btn sm",
                  disabled: !!y.value,
                  "data-test": "mm-asr-best-reinstall",
                  onClick: z[3] || (z[3] = (o) => re(r.value.recommend.installIds, !0))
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
                    e.toDisplayString(R.$t("重新下载")),
                    1
                    /* TEXT */
                  )
                ], 8, $1)) : (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn primary",
                      disabled: !!y.value,
                      "data-test": "mm-asr-best-install",
                      onClick: z[2] || (z[2] = (o) => re(r.value.recommend.installIds))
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
                        e.toDisplayString(R.$t("一键下载")),
                        1
                        /* TEXT */
                      )
                    ], 8, E1),
                    r.value.recommend.installIds.length > 1 ? (e.openBlock(), e.createElementBlock(
                      "small",
                      V1,
                      e.toDisplayString(R.$t("会依次下载 SenseVoice（嘈杂片段的兜底）和 FireRedASR2")),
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
          e.createElementVNode("details", b1, [
            e.createElementVNode(
              "summary",
              null,
              e.toDisplayString(R.$t("全部本机模型与实测对比")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", h1, [
              e.createElementVNode("table", _1, [
                e.createElementVNode("thead", null, [
                  e.createElementVNode("tr", null, [
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(R.$t("模型")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      B1,
                      e.toDisplayString(R.$t("会议室录音")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      S1,
                      e.toDisplayString(R.$t("电话音质")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      D1,
                      e.toDisplayString(R.$t("吴语方言")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      w1,
                      e.toDisplayString(R.$t("1 小时耗时")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      C1,
                      e.toDisplayString(R.$t("体积")),
                      1
                      /* TEXT */
                    ),
                    z[18] || (z[18] = e.createElementVNode(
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
                    e.renderList(_.value, (o) => (e.openBlock(), e.createElementBlock("tr", {
                      key: o.key,
                      "data-test": `mm-asr-row-${o.key}`
                    }, [
                      e.createElementVNode("td", null, [
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(o.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(o.note),
                          1
                          /* TEXT */
                        )
                      ]),
                      e.createElementVNode(
                        "td",
                        I1,
                        e.toDisplayString(o.room),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        M1,
                        e.toDisplayString(o.phone),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        A1,
                        e.toDisplayString(o.wu),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        z1,
                        e.toDisplayString(o.time),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        L1,
                        e.toDisplayString(o.size),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", j1, [
                        o.ready ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createElementVNode(
                              "span",
                              F1,
                              e.toDisplayString(R.$t("已下载")),
                              1
                              /* TEXT */
                            ),
                            o.installId ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "ss-btn sm",
                              disabled: !!y.value,
                              "data-test": `mm-asr-reinstall-${o.key}`,
                              onClick: (h) => re([o.installId], !0)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(y.value === o.installId ? "ri-loader-4-line spin" : "ri-refresh-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(R.$t("重新下载")),
                                1
                                /* TEXT */
                              )
                            ], 8, P1)) : e.createCommentVNode("v-if", !0)
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : o.installId ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "ss-btn sm",
                          disabled: !!y.value,
                          "data-test": `mm-asr-install-${o.key}`,
                          onClick: (h) => re([o.installId])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(y.value === o.installId ? "ri-loader-4-line spin" : "ri-download-2-line")
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createTextVNode(
                            e.toDisplayString(R.$t("下载")),
                            1
                            /* TEXT */
                          )
                        ], 8, U1)) : (e.openBlock(), e.createElementBlock(
                          "small",
                          O1,
                          e.toDisplayString(R.$t("在 设置 → 语音 下载")),
                          1
                          /* TEXT */
                        ))
                      ])
                    ], 8, T1))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode(
              "p",
              R1,
              e.toDisplayString(R.$t("表中是字错率（越低越准），用同一批带标准答案的录音在本机实测；耗时按这台电脑的配置估算。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("label", q1, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(R.$t("转写时用")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode(
                "select",
                {
                  "onUpdate:modelValue": z[4] || (z[4] = (o) => p.value = o),
                  "data-test": "mm-asr-pref",
                  onChange: z[5] || (z[5] = (o) => v())
                },
                [
                  e.createElementVNode(
                    "option",
                    K1,
                    e.toDisplayString(R.$t("自动（推荐）：装了 FireRedASR2 用它，否则 SenseVoice")),
                    1
                    /* TEXT */
                  ),
                  z[19] || (z[19] = e.createElementVNode(
                    "option",
                    { value: "firered" },
                    "FireRedASR2",
                    -1
                    /* CACHED */
                  )),
                  z[20] || (z[20] = e.createElementVNode(
                    "option",
                    { value: "sensevoice" },
                    "SenseVoice",
                    -1
                    /* CACHED */
                  )),
                  z[21] || (z[21] = e.createElementVNode(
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
      )) : r.value && b.value === "cloud" ? (e.openBlock(), e.createElementBlock("div", H1, [
        e.createElementVNode("label", W1, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(R.$t("服务商")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "select",
            {
              "onUpdate:modelValue": z[6] || (z[6] = (o) => s.provider = o),
              "data-test": "mm-asr-cloud-provider",
              onChange: C
            },
            [
              e.createElementVNode(
                "option",
                G1,
                e.toDisplayString(R.$t("阿里云百炼 · Qwen3-ASR-Flash（方言好）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "option",
                Y1,
                e.toDisplayString(R.$t("硅基流动 · SenseVoice / TeleSpeech 方言")),
                1
                /* TEXT */
              ),
              z[22] || (z[22] = e.createElementVNode(
                "option",
                { value: "openai" },
                "OpenAI",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "option",
                J1,
                e.toDisplayString(R.$t("其他（OpenAI 兼容接口）")),
                1
                /* TEXT */
              )
            ],
            544
            /* NEED_HYDRATION, NEED_PATCH */
          ), [
            [e.vModelSelect, s.provider]
          ])
        ]),
        e.createElementVNode("label", Q1, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(R.$t("接口地址")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": z[7] || (z[7] = (o) => s.baseUrl = o),
              type: "url",
              spellcheck: "false",
              placeholder: "https://…/v1",
              "data-test": "mm-asr-cloud-url"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelText, s.baseUrl]
          ])
        ]),
        e.createElementVNode("label", Z1, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(R.$t("模型")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": z[8] || (z[8] = (o) => s.model = o),
              type: "text",
              spellcheck: "false",
              list: "mm-asr-models",
              "data-test": "mm-asr-cloud-model"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelText, s.model]
          ]),
          e.createElementVNode("datalist", X1, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(I.value, (o) => (e.openBlock(), e.createElementBlock("option", {
                key: o,
                value: o
              }, null, 8, x1))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ]),
        e.createElementVNode("label", eN, [
          e.createElementVNode("span", null, [
            z[23] || (z[23] = e.createTextVNode(
              "API Key ",
              -1
              /* CACHED */
            )),
            r.value.asr.cloud?.hasKey ? (e.openBlock(), e.createElementBlock(
              "em",
              tN,
              e.toDisplayString(R.$t("已保存")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("span", lN, [
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": z[9] || (z[9] = (o) => s.apiKey = o),
              type: f.value ? "text" : "password",
              autocomplete: "new-password",
              spellcheck: "false",
              placeholder: r.value.asr.cloud?.hasKey ? R.$t("已保存，点右边的眼睛查看") : R.$t("粘贴 API Key"),
              "data-test": "mm-asr-cloud-key"
            }, null, 8, nN), [
              [e.vModelDynamic, s.apiKey]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-asr__eye",
              title: f.value ? R.$t("隐藏") : R.$t("查看"),
              "data-test": "mm-asr-cloud-eye",
              onClick: U
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(f.value ? "ri-eye-off-line" : "ri-eye-line")
                },
                null,
                2
                /* CLASS */
              )
            ], 8, aN)
          ]),
          J.value ? (e.openBlock(), e.createElementBlock(
            "a",
            {
              key: 0,
              class: "ss-link mm-asr__keylink",
              href: "#",
              onClick: e.withModifiers(ne, ["prevent"])
            },
            e.toDisplayString(R.$t("去哪拿 API Key")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode("p", oN, [
          z[24] || (z[24] = e.createElementVNode(
            "i",
            { class: "ri-information-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(R.$t("选在线接口后，会议录音会按片段（每段不超过 20 秒）上传到这个服务转写，按服务商的价格计费；认人（声纹）仍在本机。API Key 只加密保存在这台电脑。")),
            1
            /* TEXT */
          )
        ]),
        $.value ? (e.openBlock(), e.createElementBlock(
          "p",
          {
            key: 0,
            class: e.normalizeClass(["ss-note", D.value ? "ok" : "danger"]),
            "data-test": "mm-asr-cloud-test-msg"
          },
          [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(D.value ? "ri-checkbox-circle-line" : "ri-error-warning-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString($.value),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", sN, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value,
            "data-test": "mm-asr-cloud-test",
            onClick: P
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
              e.toDisplayString(R.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, rN),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !s.model.trim() || !(s.apiKey.trim() || r.value.asr.cloud?.hasKey),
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
              e.toDisplayString(R.$t("保存并使用")),
              1
              /* TEXT */
            )
          ], 8, iN),
          r.value.asr.cloud ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-link",
            disabled: a.value,
            "data-test": "mm-asr-cloud-clear",
            onClick: te
          }, e.toDisplayString(R.$t("清除在线接口")), 9, cN)) : e.createCommentVNode("v-if", !0)
        ])
      ])) : e.createCommentVNode("v-if", !0),
      y.value && d.value !== null ? (e.openBlock(), e.createElementBlock("div", dN, [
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
      k.value ? (e.openBlock(), e.createElementBlock(
        "p",
        mN,
        e.toDisplayString(k.value),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0),
      g.value ? (e.openBlock(), e.createElementBlock("p", uN, [
        z[25] || (z[25] = e.createElementVNode(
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
}), nl = /* @__PURE__ */ de(pN, [["__scopeId", "data-v-aa00b6e5"]]), vN = {
  class: "mm-sa",
  "data-test": "mm-ai"
}, kN = { class: "mm-sp__head" }, gN = {
  key: 0,
  class: "ss-note danger"
}, yN = { class: "mm-sa__block" }, fN = { class: "ss-muted" }, NN = { class: "mm-sa__block" }, EN = { class: "mm-sa__range" }, VN = { class: "ss-muted" }, $N = { class: "mm-sa__block" }, bN = { class: "ss-field" }, hN = ["placeholder"], _N = { class: "ss-field" }, BN = ["placeholder"], SN = { class: "ss-field" }, DN = ["placeholder"], wN = { class: "ss-actions" }, CN = ["disabled"], TN = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsAi",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(n, { emit: u }) {
    const l = n, m = u, N = $e.useNotificationStore(), r = e.ref(!1), i = e.ref(""), a = e.reactive({ voiceprintThreshold: 0.55, planPrompt: "", summaryPrompt: "", organizePrompt: "" });
    function c(d) {
      const E = d.ai ?? { voiceprintThreshold: 0.55 };
      return {
        voiceprintThreshold: Number.isFinite(E.voiceprintThreshold) ? E.voiceprintThreshold : 0.55,
        planPrompt: E.planPrompt ?? "",
        summaryPrompt: E.summaryPrompt ?? "",
        organizePrompt: E.organizePrompt ?? ""
      };
    }
    const g = e.computed(() => JSON.stringify(c(l.settings)) !== JSON.stringify({ ...a, voiceprintThreshold: Number(a.voiceprintThreshold) }));
    function y() {
      Object.assign(a, c(l.settings));
    }
    e.watch(() => l.settings, y, { immediate: !0 });
    async function k() {
      r.value = !0, i.value = "";
      try {
        const d = Math.max(0, Math.min(1, Number(a.voiceprintThreshold) || 0.55)), E = {
          voiceprintThreshold: Math.round(d * 100) / 100,
          // 空串 = 用内置（不用 undefined：JSON 往返会丢字段，主进程深合并时清不掉旧提示词）
          planPrompt: a.planPrompt.trim(),
          summaryPrompt: a.summaryPrompt.trim(),
          organizePrompt: a.organizePrompt.trim()
        }, b = await x("settings.save", { patch: { ai: E } });
        N.success(t.t("AI 能力配置已保存")), m("saved", b);
      } catch (d) {
        i.value = le.errorMessage(d);
      } finally {
        r.value = !1;
      }
    }
    return (d, E) => (e.openBlock(), e.createElementBlock("div", vN, [
      e.createElementVNode("header", kN, [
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
      i.value ? (e.openBlock(), e.createElementBlock("p", gN, [
        E[4] || (E[4] = e.createElementVNode(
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
      e.createElementVNode("section", yN, [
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
          fN,
          e.toDisplayString(d.$t("录音和录屏都按停顿切片后逐段转写；文字记录（txt / docx / srt / vtt 等）跳过转写。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", NN, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(d.$t("声纹识别")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", EN, [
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
              "onUpdate:modelValue": E[0] || (E[0] = (b) => a.voiceprintThreshold = b),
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
          VN,
          e.toDisplayString(d.$t("只和本场参会人的声纹比对；低于下限的发言人留给主持人试听后指认。调高更严（指认更多），调低更松（可能认错）。默认 0.55。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", $N, [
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
        e.createElementVNode("label", bN, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(d.$t("纪要整理（按议题 / 时间线整理、识别决议、3 行摘要）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": E[1] || (E[1] = (b) => a.organizePrompt = b),
            rows: "4",
            placeholder: d.$t("留空使用内置")
          }, null, 8, hN), [
            [e.vModelText, a.organizePrompt]
          ])
        ]),
        e.createElementVNode("label", _N, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(d.$t("执行方案（从决议拆任务：每项一个责任部门、执行事项、交付标准、建议完成时间）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": E[2] || (E[2] = (b) => a.planPrompt = b),
            rows: "4",
            placeholder: d.$t("留空使用内置")
          }, null, 8, BN), [
            [e.vModelText, a.planPrompt]
          ])
        ]),
        e.createElementVNode("label", SN, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(d.$t("项目总结（概况、关键决策、任务完成情况、变更与裁决记录）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": E[3] || (E[3] = (b) => a.summaryPrompt = b),
            rows: "4",
            placeholder: d.$t("留空使用内置")
          }, null, 8, DN), [
            [e.vModelText, a.summaryPrompt]
          ])
        ])
      ]),
      e.createElementVNode("div", wN, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: r.value || !g.value,
          "data-test": "mm-ai-save",
          onClick: k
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
        ], 8, CN),
        g.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: y
          },
          e.toDisplayString(d.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), IN = /* @__PURE__ */ de(TN, [["__scopeId", "data-v-4bd27b96"]]), MN = {
  class: "mm-pf",
  "data-test": "mm-push-failed"
}, AN = { class: "mm-pf__head" }, zN = ["disabled", "title"], LN = { class: "ss-muted" }, jN = {
  key: 1,
  class: "ss-note danger"
}, FN = {
  key: 2,
  class: "mm-pf__empty"
}, PN = {
  key: 3,
  class: "ss-table-wrap"
}, UN = { class: "ss-table" }, ON = { class: "num" }, RN = ["data-test"], qN = { class: "nowrap" }, KN = { class: "nowrap" }, HN = { class: "mm-pf__err" }, WN = { class: "num" }, GN = ["disabled", "data-test", "onClick"], YN = {
  key: 4,
  class: "ss-muted"
}, JN = /* @__PURE__ */ e.defineComponent({
  __name: "PushFailedList",
  setup(n) {
    const u = e.ref([]), l = e.ref(0), m = e.ref(!1), N = e.ref(""), r = e.ref(""), i = e.ref(null), a = e.computed(() => !!me.value?.pushChannel || !!me.value?.wecomConnected);
    async function c() {
      try {
        const k = await x("notice.push.failed");
        u.value = k?.items ?? [], l.value = k?.total ?? 0, r.value = "";
      } catch (k) {
        r.value = le.errorMessage(k);
      } finally {
        m.value = !0;
      }
    }
    async function g(k) {
      N.value = k || "all", r.value = "", i.value = null;
      try {
        i.value = await x("notice.push.retry", k ? { ids: [k] } : { all: !0 }), await Promise.all([c(), he().catch(() => null)]);
      } catch (d) {
        r.value = le.errorMessage(d);
      } finally {
        N.value = "";
      }
    }
    let y = null;
    return e.onMounted(() => {
      c(), y = Pe((k) => {
        k.type === "changed" && k.scope === "notice" && !N.value && c();
      });
    }), e.onBeforeUnmount(() => y?.()), (k, d) => (e.openBlock(), e.createElementBlock("section", MN, [
      e.createElementVNode("div", AN, [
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
          disabled: !!N.value || !a.value,
          title: a.value ? "" : k.$t("先配置并连接企业微信"),
          "data-test": "mm-push-retry-all",
          onClick: d[0] || (d[0] = (E) => g())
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
        ], 8, zN)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createElementVNode(
        "p",
        LN,
        e.toDisplayString(k.$t("企微卡片没发出去的通知（系统内消息中心照常有）。常见原因：手机页服务没开、接收人不在企微应用可见范围。处理好原因后再重发。")),
        1
        /* TEXT */
      ),
      i.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 0,
          class: e.normalizeClass(["ss-note", i.value.failed ? "danger" : "ok"]),
          "data-test": "mm-push-result"
        },
        [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(i.value.failed ? "ri-error-warning-line" : "ri-checkbox-circle-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(k.$t("重发成功 {a} 条，仍失败 {b} 条", { a: i.value.sent, b: i.value.failed })),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      r.value ? (e.openBlock(), e.createElementBlock("p", jN, [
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
      !u.value.length && m.value ? (e.openBlock(), e.createElementBlock(
        "p",
        FN,
        e.toDisplayString(k.$t("没有发送失败的通知")),
        1
        /* TEXT */
      )) : u.value.length ? (e.openBlock(), e.createElementBlock("div", PN, [
        e.createElementVNode("table", UN, [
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
                ON,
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
                  qN,
                  e.toDisplayString(e.unref(Ae)(E.at)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  KN,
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
                  HN,
                  e.toDisplayString(E.error),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", WN, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !!N.value || !a.value,
                    "data-test": `mm-push-retry-${E.id}`,
                    onClick: (b) => g(E.id)
                  }, e.toDisplayString(N.value === E.id ? k.$t("发送中…") : k.$t("重发")), 9, GN)
                ])
              ], 8, RN))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ])) : e.createCommentVNode("v-if", !0),
      l.value > u.value.length ? (e.openBlock(), e.createElementBlock(
        "small",
        YN,
        e.toDisplayString(k.$t("只列出最近 {n} 条", { n: u.value.length })),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), QN = /* @__PURE__ */ de(JN, [["__scopeId", "data-v-f0a4a0e3"]]), ZN = {
  class: "mm-sw",
  "data-test": "mm-wecom"
}, XN = { class: "mm-sp__head" }, xN = {
  key: 0,
  class: "ss-note danger"
}, eE = { class: "mm-sw__form" }, tE = { class: "ss-grid" }, lE = { class: "ss-field" }, nE = { class: "ss-field" }, aE = { class: "ss-field" }, oE = {
  key: 0,
  class: "mm-sw__set"
}, sE = { class: "mm-sw__secret" }, rE = ["type", "placeholder"], iE = ["title", "disabled"], cE = { class: "ss-field" }, dE = ["placeholder"], mE = { class: "ss-muted" }, uE = { class: "ss-actions" }, pE = ["disabled"], vE = ["disabled"], kE = {
  class: "mm-sw__form",
  "data-test": "mm-webhook"
}, gE = { class: "mm-sw__h" }, yE = { class: "mm-sw__steps" }, fE = { class: "ss-field" }, NE = {
  key: 0,
  class: "mm-sw__set",
  "data-test": "mm-webhook-set"
}, EE = ["placeholder"], VE = { class: "ss-muted" }, $E = { class: "ss-actions" }, bE = ["disabled"], hE = ["disabled"], _E = ["disabled"], BE = { class: "mm-sw__events" }, SE = { class: "ss-table-wrap" }, DE = { class: "ss-table" }, wE = { class: "num" }, CE = { class: "wrap" }, TE = { class: "wrap" }, IE = { class: "ss-muted" }, ME = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsWecom",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(n, { emit: u }) {
    const l = n, m = u, N = t.t("标题 + 摘要 + 按钮"), r = [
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
    ], i = Me.useDialog(), a = $e.useNotificationStore(), c = e.ref(!1), g = e.ref(""), y = e.ref(""), k = e.ref(null), d = e.reactive({ corpId: "", agentId: "", secret: "", cardBaseUrl: "" }), E = e.computed(() => !!me.value?.wecomConnected), b = e.computed(() => me.value?.pushChannel ?? (E.value ? "app" : null)), p = e.ref(""), s = e.ref(!1);
    async function f() {
      if (!s.value && !d.secret && l.settings.wecom.hasSecret)
        try {
          const _ = await x("wecom.secret.reveal");
          d.secret = _?.secret || "";
        } catch (_) {
          y.value = le.errorMessage(_);
          return;
        }
      s.value = !s.value;
    }
    const $ = e.ref(null), D = e.computed(() => !d.corpId.trim() && !d.agentId.trim()), w = e.computed(() => D.value ? !!(l.settings.wecom.corpId || l.settings.wecom.agentId || l.settings.wecom.hasSecret) : !!d.corpId.trim() && !!d.agentId.trim() && (l.settings.wecom.hasSecret || !!d.secret));
    e.watch(() => l.settings.wecom, (_) => {
      Object.assign(d, { corpId: _?.corpId ?? "", agentId: _?.agentId ?? "", secret: d.secret, cardBaseUrl: _?.cardBaseUrl ?? "" });
    }, { immediate: !0 });
    async function L() {
      if (!(D.value && !await i.confirm({
        title: t.t("断开企微"),
        message: t.t("清空企微配置后，通讯录不再从企微同步，通知只进系统内消息中心。确定吗？"),
        danger: !0
      }))) {
        c.value = !0, g.value = "save", y.value = "", k.value = null;
        try {
          const _ = { corpId: d.corpId.trim(), agentId: d.agentId.trim(), cardBaseUrl: d.cardBaseUrl.trim() };
          d.secret && (_.secret = d.secret), await x("wecom.save", _), D.value && (d.secret = "", s.value = !1), a.success(D.value ? t.t("已断开企微") : t.t("企微配置已保存")), m("saved"), await he().catch(() => null);
        } catch (_) {
          y.value = le.errorMessage(_);
        } finally {
          c.value = !1, g.value = "";
        }
      }
    }
    async function I(_, O) {
      c.value = !0, g.value = _, y.value = "", $.value = null;
      try {
        await O();
      } catch (ae) {
        $.value = { ok: !1, error: le.errorMessage(ae) };
      } finally {
        c.value = !1, g.value = "";
      }
    }
    function J() {
      return I("hook", async () => {
        await x("wecom.webhook.save", { url: p.value.trim() }), p.value = "", a.success(t.t("群机器人已保存")), m("saved"), await he().catch(() => null);
      });
    }
    function T() {
      return I("hookTest", async () => {
        const _ = await x("wecom.webhook.test");
        $.value = { ok: !!_?.ok, error: _?.error };
      });
    }
    async function j() {
      await i.confirm({ title: t.t("移除群机器人"), message: t.t("移除后通知不再发到企微群（自建应用照常）。确定吗？"), danger: !0 }) && await I("hook", async () => {
        await x("wecom.webhook.save", { url: "" }), a.success(t.t("已移除群机器人")), m("saved"), await he().catch(() => null);
      });
    }
    async function V() {
      c.value = !0, g.value = "test", y.value = "", k.value = null;
      try {
        const _ = await x("wecom.test");
        k.value = { ok: !!_?.ok, error: _?.error }, await he().catch(() => null);
      } catch (_) {
        k.value = { ok: !1, error: le.errorMessage(_) };
      } finally {
        c.value = !1, g.value = "";
      }
    }
    return (_, O) => (e.openBlock(), e.createElementBlock("div", ZN, [
      e.createElementVNode("header", XN, [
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
            class: e.normalizeClass(["ss-chip", b.value ? "ok" : "warn"]),
            "data-test": "mm-wecom-state"
          },
          e.toDisplayString(b.value === "app" ? _.$t("企微已连接") : b.value === "webhook" ? _.$t("群机器人已连接") : _.$t("未连接企微")),
          3
          /* TEXT, CLASS */
        )
      ]),
      y.value ? (e.openBlock(), e.createElementBlock("p", xN, [
        O[8] || (O[8] = e.createElementVNode(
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
            e.toDisplayString(k.value.ok ? _.$t("连接正常") : k.value.error || _.$t("连接失败")),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", eE, [
        e.createElementVNode("div", tE, [
          e.createElementVNode("label", lE, [
            O[9] || (O[9] = e.createElementVNode(
              "span",
              null,
              "CorpID",
              -1
              /* CACHED */
            )),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": O[0] || (O[0] = (ae) => d.corpId = ae),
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
          e.createElementVNode("label", nE, [
            O[10] || (O[10] = e.createElementVNode(
              "span",
              null,
              "AgentID",
              -1
              /* CACHED */
            )),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": O[1] || (O[1] = (ae) => d.agentId = ae),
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
          e.createElementVNode("label", aE, [
            e.createElementVNode("span", null, [
              O[11] || (O[11] = e.createTextVNode(
                "Secret ",
                -1
                /* CACHED */
              )),
              n.settings.wecom.hasSecret ? (e.openBlock(), e.createElementBlock(
                "em",
                oE,
                e.toDisplayString(_.$t("已配置")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("span", sE, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": O[2] || (O[2] = (ae) => d.secret = ae),
                type: s.value ? "text" : "password",
                autocomplete: "new-password",
                spellcheck: "false",
                placeholder: n.settings.wecom.hasSecret ? _.$t("已保存，点右边的眼睛查看") : _.$t("应用的 Secret"),
                "data-test": "mm-wecom-secret"
              }, null, 8, rE), [
                [e.vModelDynamic, d.secret]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-sw__eye",
                title: s.value ? _.$t("隐藏") : _.$t("查看"),
                disabled: c.value,
                "data-test": "mm-wecom-secret-eye",
                onClick: f
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(s.value ? "ri-eye-off-line" : "ri-eye-line")
                  },
                  null,
                  2
                  /* CLASS */
                )
              ], 8, iE)
            ])
          ])
        ]),
        e.createElementVNode("label", cE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(_.$t("卡片跳转地址前缀")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": O[3] || (O[3] = (ae) => d.cardBaseUrl = ae),
            type: "url",
            placeholder: _.$t("留空 = 用手机页服务的局域网地址，如 http://192.168.1.10:8260"),
            spellcheck: "false",
            "data-test": "mm-wecom-base"
          }, null, 8, dE), [
            [e.vModelText, d.cardBaseUrl]
          ])
        ]),
        e.createElementVNode(
          "p",
          mE,
          e.toDisplayString(_.$t("Secret 只保存在本机（系统加密存储），不会显示出来。卡片按钮会跳到「前缀 + 每人专属链接」，员工手机要能访问这个地址（同一局域网或可信域名）。CorpID 和 AgentID 都清空后保存 = 断开企微。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("div", uE, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: c.value || !w.value,
            "data-test": "mm-wecom-save",
            onClick: L
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(c.value && g.value === "save" ? "ri-loader-4-line spin" : "ri-save-line")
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
          ], 8, pE),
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
                class: e.normalizeClass(c.value && g.value === "test" ? "ri-loader-4-line spin" : "ri-plug-line")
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
          ], 8, vE),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-profile",
            onClick: O[4] || (O[4] = (ae) => e.unref(we)(e.unref(ze).profile))
          }, [
            e.createTextVNode(
              e.toDisplayString(_.$t("打开企微·我的企业")) + " ",
              1
              /* TEXT */
            ),
            O[12] || (O[12] = e.createElementVNode(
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
            onClick: O[5] || (O[5] = (ae) => e.unref(we)(e.unref(ze).apps))
          }, [
            e.createTextVNode(
              e.toDisplayString(_.$t("打开企微·应用管理")) + " ",
              1
              /* TEXT */
            ),
            O[13] || (O[13] = e.createElementVNode(
              "i",
              { class: "ri-external-link-line" },
              null,
              -1
              /* CACHED */
            ))
          ])
        ])
      ]),
      e.createElementVNode("section", kE, [
        e.createElementVNode("h4", gE, [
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
          O[15] || (O[15] = e.createTextVNode()),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-webhook-doc",
            onClick: O[6] || (O[6] = (ae) => e.unref(we)(e.unref(ze).webhookDoc))
          }, [
            e.createTextVNode(
              e.toDisplayString(_.$t("查看企微官方说明")) + " ",
              1
              /* TEXT */
            ),
            O[14] || (O[14] = e.createElementVNode(
              "i",
              { class: "ri-external-link-line" },
              null,
              -1
              /* CACHED */
            ))
          ])
        ]),
        e.createElementVNode("ol", yE, [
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
        e.createElementVNode("label", fE, [
          e.createElementVNode("span", null, [
            e.createTextVNode(
              e.toDisplayString(_.$t("Webhook 地址")) + " ",
              1
              /* TEXT */
            ),
            n.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock(
              "em",
              NE,
              e.toDisplayString(_.$t("已配置")) + " " + e.toDisplayString(n.settings.wecom.webhookMasked),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": O[7] || (O[7] = (ae) => p.value = ae),
            type: "password",
            autocomplete: "off",
            spellcheck: "false",
            placeholder: n.settings.wecom.hasWebhook ? _.$t("已配置，要换地址再粘贴") : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
            "data-test": "mm-webhook-url"
          }, null, 8, EE), [
            [e.vModelText, p.value]
          ])
        ]),
        e.createElementVNode(
          "p",
          VE,
          e.toDisplayString(_.$t("地址里的 key 等于发消息的凭据，只保存在本机（系统加密存储），不会显示出来。配了自建应用时通知发给个人，群机器人不再发。群消息里的按钮不带个人令牌：手机上打开过自己专属链接的人点了能直接进入。每个机器人每分钟最多发 20 条，同一事件的几个人合成一条。")),
          1
          /* TEXT */
        ),
        $.value ? (e.openBlock(), e.createElementBlock(
          "p",
          {
            key: 0,
            class: e.normalizeClass(["ss-note", $.value.ok ? "ok" : "danger"]),
            "data-test": "mm-webhook-result"
          },
          [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass($.value.ok ? "ri-checkbox-circle-line" : "ri-error-warning-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString($.value.ok ? _.$t("已发到群里，请到企微群里看一眼") : $.value.error || _.$t("发送失败")),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", $E, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: c.value || !p.value.trim(),
            "data-test": "mm-webhook-save",
            onClick: J
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(c.value && g.value === "hook" ? "ri-loader-4-line spin" : "ri-save-line")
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
          ], 8, bE),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: c.value || !n.settings.wecom.hasWebhook,
            "data-test": "mm-webhook-test",
            onClick: T
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(c.value && g.value === "hookTest" ? "ri-loader-4-line spin" : "ri-send-plane-line")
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
          ], 8, hE),
          n.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-btn",
            disabled: c.value,
            "data-test": "mm-webhook-remove",
            onClick: j
          }, [
            O[16] || (O[16] = e.createElementVNode(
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
          ], 8, _E)) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      e.createVNode(QN),
      e.createElementVNode("section", BE, [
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
        e.createElementVNode("div", SE, [
          e.createElementVNode("table", DE, [
            e.createElementVNode("thead", null, [
              e.createElementVNode("tr", null, [
                O[17] || (O[17] = e.createElementVNode(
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
                e.renderList(r, (ae, ie) => e.createElementVNode("tr", { key: ie }, [
                  e.createElementVNode(
                    "td",
                    wE,
                    e.toDisplayString(ie + 1),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(ae.event),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    CE,
                    e.toDisplayString(ae.to),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    TE,
                    e.toDisplayString(ae.card),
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
          IE,
          e.toDisplayString(_.$t("提醒周期（发言确认超时、到期提前、进度跟踪、周报）在「参数设置」里改。")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), AE = /* @__PURE__ */ de(ME, [["__scopeId", "data-v-c940056b"]]), zE = {
  adminIds: [],
  projectCreatorIds: [],
  confirmTimeoutHours: 24,
  dueRemindDays: 1,
  trackCycleDays: 7,
  reportCycleDays: 7,
  wecom: { corpId: "", agentId: "", hasSecret: !1 },
  // 声纹认人门槛：2026-11-16 用真实 67 分钟会议录音实测，同一会议室不同人之间余弦最高 0.53、本人 0.67~0.77，取 0.55
  ai: { asr: "local", voiceprintThreshold: 0.55 }
}, LE = {
  class: "mm-spa",
  "data-test": "mm-params"
}, jE = { class: "mm-sp__head" }, FE = {
  key: 0,
  class: "ss-note danger"
}, PE = { class: "mm-spa__list" }, UE = { class: "mm-spa__num" }, OE = ["onUpdate:modelValue", "min", "max", "aria-label", "data-test"], RE = {
  key: 1,
  class: "ss-note warn"
}, qE = { class: "ss-actions" }, KE = ["disabled"], HE = /* @__PURE__ */ e.defineComponent({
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
    ], m = n, N = u, r = $e.useNotificationStore(), i = e.ref(!1), a = e.ref(""), c = e.reactive({ confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7 }), g = e.computed(() => l.some((b) => Number(c[b.key]) !== m.settings[b.key])), y = e.computed(() => {
      for (const b of l) {
        const p = Number(c[b.key]);
        if (!Number.isInteger(p) || p < b.min || p > b.max) return t.t("「{t}」要填 {a}～{b} 之间的整数", { t: b.title, a: b.min, b: b.max });
      }
      return "";
    });
    function k() {
      for (const b of l) c[b.key] = m.settings[b.key];
    }
    function d() {
      for (const b of l) c[b.key] = zE[b.key];
    }
    e.watch(() => m.settings, k, { immediate: !0 });
    async function E() {
      i.value = !0, a.value = "";
      try {
        const b = Object.fromEntries(l.map((s) => [s.key, Number(c[s.key])])), p = await x("settings.save", { patch: b });
        r.success(t.t("参数已保存")), N("saved", p);
      } catch (b) {
        a.value = le.errorMessage(b);
      } finally {
        i.value = !1;
      }
    }
    return (b, p) => (e.openBlock(), e.createElementBlock("div", LE, [
      e.createElementVNode("header", jE, [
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
      a.value ? (e.openBlock(), e.createElementBlock("p", FE, [
        p[0] || (p[0] = e.createElementVNode(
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
      e.createElementVNode("ul", PE, [
        (e.openBlock(), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(l, (s) => e.createElementVNode("li", {
            key: s.key
          }, [
            e.createElementVNode("div", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(s.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(s.hint),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("label", UE, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": (f) => c[s.key] = f,
                type: "number",
                min: s.min,
                max: s.max,
                step: "1",
                "aria-label": s.title,
                "data-test": `mm-param-${s.key}`
              }, null, 8, OE), [
                [
                  e.vModelText,
                  c[s.key],
                  void 0,
                  { number: !0 }
                ]
              ]),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(s.unit),
                1
                /* TEXT */
              )
            ])
          ])),
          64
          /* STABLE_FRAGMENT */
        ))
      ]),
      y.value ? (e.openBlock(), e.createElementBlock("p", RE, [
        p[1] || (p[1] = e.createElementVNode(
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
      e.createElementVNode("div", qE, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: i.value || !g.value || !!y.value,
          "data-test": "mm-params-save",
          onClick: E
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(i.value ? "ri-loader-4-line spin" : "ri-save-line")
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
        ], 8, KE),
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
            onClick: d
          },
          e.toDisplayString(b.$t("恢复默认")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), WE = /* @__PURE__ */ de(HE, [["__scopeId", "data-v-ae3507ae"]]), al = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:qrcode"];
if (!al) throw new Error("宿主模块未就绪：npm:qrcode");
const ol = al.default, GE = {
  class: "mm-sm",
  "data-test": "mm-mobile-settings"
}, YE = { class: "mm-sp__head" }, JE = {
  key: 0,
  class: "ss-note danger"
}, QE = { class: "mm-sm__svc" }, ZE = { class: "mm-sm__addr" }, XE = {
  key: 0,
  class: "mono"
}, xE = {
  key: 1,
  class: "muted"
}, eV = { class: "ss-muted" }, tV = { class: "mm-sm__tools" }, lV = { class: "mm-sm__qr" }, nV = { class: "mm-search" }, aV = ["placeholder", "aria-label"], oV = { class: "ss-table-wrap" }, sV = { class: "ss-table" }, rV = { class: "num" }, iV = { key: 0 }, cV = {
  colspan: "4",
  class: "mm-sm__empty"
}, dV = { class: "mm-sm__link" }, mV = { class: "mono" }, uV = ["src", "alt"], pV = {
  key: 1,
  class: "ss-muted"
}, vV = { class: "num" }, kV = ["disabled", "title", "data-test", "onClick"], gV = ["disabled", "data-test", "onClick"], yV = { class: "mm-sm__foot" }, fV = ["aria-label"], NV = ["disabled", "aria-label"], EV = ["onClick"], VV = ["disabled", "aria-label"], $V = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsMobile",
  props: {
    people: {},
    depts: {}
  },
  setup(n) {
    const u = n, l = Me.useDialog(), m = $e.useNotificationStore(), N = e.ref({ running: !!me.value?.mobile.running, url: me.value?.mobile.url }), r = e.ref(""), i = e.ref(""), a = e.ref(""), c = e.ref(1), g = e.ref(!1), y = e.reactive({}), k = e.reactive({}), d = (w) => u.depts.find((L) => L.id === w)?.name || "", E = e.computed(() => u.people.filter((w) => !w.left && St(w, d(w.deptId), a.value))), b = e.computed(() => Qt(E.value, c.value, 10));
    e.watch(a, () => {
      c.value = 1;
    });
    async function p() {
      try {
        const w = await x("mobile.status");
        w && (N.value = { running: !!w.running, url: w.url });
      } catch (w) {
        i.value = le.errorMessage(w);
      }
    }
    async function s(w) {
      !y[w] || k[w] || (k[w] = await ol.toDataURL(y[w], { margin: 1, width: 240 }).catch(() => ""));
    }
    async function f(w) {
      r.value = w.id, i.value = "";
      try {
        if (!y[w.id]) {
          const L = ct(await x("mobile.link", { personId: w.id }));
          if (!L) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          y[w.id] = L;
        }
        g.value && await s(w.id), await dt(y[w.id]) && m.success(t.t("已复制 {name} 的专属链接", { name: w.name }));
      } catch (L) {
        i.value = le.errorMessage(L);
      } finally {
        r.value = "";
      }
    }
    async function $(w) {
      if (await l.confirm({
        title: t.t("重置专属链接"),
        message: t.t("重置后 {name} 的旧链接立即失效（包括已发出的企微卡片按钮），需要把新链接重新发给本人。确定吗？", { name: w.name }),
        danger: !0,
        confirmLabel: t.t("重置")
      })) {
        r.value = w.id, i.value = "";
        try {
          const I = ct(await x("mobile.link", { personId: w.id, reset: !0 }));
          if (!I) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          y[w.id] = I, delete k[w.id], g.value && await s(w.id), m.success(t.t("已重置 {name} 的专属链接", { name: w.name }));
        } catch (I) {
          i.value = le.errorMessage(I);
        } finally {
          r.value = "";
        }
      }
    }
    e.watch(g, (w) => {
      w && Object.keys(y).forEach((L) => {
        s(L);
      });
    });
    let D = null;
    return e.onMounted(() => {
      p(), D = Pe((w) => {
        w.type === "mobile" && (N.value = { running: w.running, url: w.url }, w.running || (Object.keys(y).forEach((L) => delete y[L]), Object.keys(k).forEach((L) => delete k[L])));
      });
    }), e.onBeforeUnmount(() => D?.()), (w, L) => (e.openBlock(), e.createElementBlock("div", GE, [
      e.createElementVNode("header", YE, [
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
            class: e.normalizeClass(["ss-chip", N.value.running ? "ok" : ""]),
            "data-test": "mm-mobile-settings-state"
          },
          e.toDisplayString(N.value.running ? w.$t("运行中") : w.$t("未开启")),
          3
          /* TEXT, CLASS */
        )
      ]),
      i.value ? (e.openBlock(), e.createElementBlock("p", JE, [
        L[5] || (L[5] = e.createElementVNode(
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
      e.createElementVNode("section", QE, [
        e.createElementVNode("div", ZE, [
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(w.$t("局域网地址")),
            1
            /* TEXT */
          ),
          N.value.running && N.value.url ? (e.openBlock(), e.createElementBlock(
            "b",
            XE,
            e.toDisplayString(N.value.url),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock(
            "b",
            xE,
            e.toDisplayString(w.$t("服务未开启")),
            1
            /* TEXT */
          ))
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn",
          "data-test": "mm-mobile-goto-home",
          onClick: L[0] || (L[0] = (I) => e.unref(Ye)("home"))
        }, [
          L[6] || (L[6] = e.createElementVNode(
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
        eV,
        e.toDisplayString(w.$t("专属链接只发给本人，泄露了可以让管理员重置。")),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", tV, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(w.$t("每人专属链接")),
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
        e.createElementVNode("label", lV, [
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": L[1] || (L[1] = (I) => g.value = I),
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
            e.toDisplayString(w.$t("同时显示二维码")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", nV, [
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
            "onUpdate:modelValue": L[2] || (L[2] = (I) => a.value = I),
            type: "search",
            placeholder: w.$t("搜索员工"),
            "aria-label": w.$t("搜索员工")
          }, null, 8, aV), [
            [e.vModelText, a.value]
          ])
        ])
      ]),
      e.createElementVNode("div", oV, [
        e.createElementVNode("table", sV, [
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
                rV,
                e.toDisplayString(w.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            b.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", iV, [
              e.createElementVNode(
                "td",
                cV,
                e.toDisplayString(w.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(b.value.rows, (I) => (e.openBlock(), e.createElementBlock("tr", {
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
                  e.toDisplayString(d(I.deptId) || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", dV, [
                  y[I.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode(
                        "span",
                        mV,
                        e.toDisplayString(y[I.id]),
                        1
                        /* TEXT */
                      ),
                      g.value && k[I.id] ? (e.openBlock(), e.createElementBlock("img", {
                        key: 0,
                        src: k[I.id],
                        alt: w.$t("{name} 的专属链接二维码", { name: I.name }),
                        width: "120",
                        height: "120"
                      }, null, 8, uV)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock("span", pV, "—"))
                ]),
                e.createElementVNode("td", vV, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !N.value.running || r.value === I.id,
                    title: N.value.running ? "" : w.$t("先开启手机页服务"),
                    "data-test": `mm-mobile-link-${I.id}`,
                    onClick: (J) => f(I)
                  }, e.toDisplayString(y[I.id] ? w.$t("复制链接") : w.$t("生成并复制")), 9, kV),
                  y[I.id] ? (e.openBlock(), e.createElementBlock(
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
                        onClick: (J) => $(I)
                      }, e.toDisplayString(w.$t("重置")), 9, gV)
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
      e.createElementVNode("footer", yV, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(w.$t("共 {n} 人", { n: E.value.length })),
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
        b.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": w.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: b.value.page <= 1,
            "aria-label": w.$t("上一页"),
            onClick: L[3] || (L[3] = (I) => c.value = b.value.page - 1)
          }, [...L[10] || (L[10] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, NV),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(b.value.pages, (I) => (e.openBlock(), e.createElementBlock("button", {
              key: I,
              type: "button",
              class: e.normalizeClass({ on: I === b.value.page }),
              onClick: (J) => c.value = I
            }, e.toDisplayString(I), 11, EV))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: b.value.page >= b.value.pages,
            "aria-label": w.$t("下一页"),
            onClick: L[4] || (L[4] = (I) => c.value = b.value.page + 1)
          }, [...L[11] || (L[11] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, VV)
        ], 8, fV)) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), bV = /* @__PURE__ */ de($V, [["__scopeId", "data-v-cee4d1a1"]]), hV = {
  class: "mm-sd",
  "data-test": "mm-demo"
}, _V = { class: "mm-sp__head" }, BV = {
  key: 0,
  class: "ss-note danger"
}, SV = { class: "ss-note warn" }, DV = { class: "mm-sd__cards" }, wV = { class: "mm-sd__card" }, CV = ["disabled"], TV = { class: "mm-sd__card" }, IV = ["disabled"], MV = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsDemo",
  emits: ["changed"],
  setup(n, { emit: u }) {
    const l = u, m = Me.useDialog(), N = $e.useNotificationStore(), r = e.ref(!1), i = e.ref(""), a = e.ref("");
    async function c(k, d) {
      r.value = !0, i.value = k, a.value = "";
      try {
        await x(k === "load" ? "demo.load" : "demo.clear"), await he().catch(() => null), N.success(d), l("changed");
      } catch (E) {
        a.value = le.errorMessage(E);
      } finally {
        r.value = !1, i.value = "";
      }
    }
    async function g() {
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
    return (k, d) => (e.openBlock(), e.createElementBlock("div", hV, [
      e.createElementVNode("header", _V, [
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
      a.value ? (e.openBlock(), e.createElementBlock("p", BV, [
        d[0] || (d[0] = e.createElementVNode(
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
      e.createElementVNode("p", SV, [
        d[1] || (d[1] = e.createElementVNode(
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
      e.createElementVNode("div", DV, [
        e.createElementVNode("section", wV, [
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
            disabled: r.value,
            "data-test": "mm-demo-load",
            onClick: g
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(r.value && i.value === "load" ? "ri-loader-4-line spin" : "ri-download-2-line")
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
          ], 8, CV)
        ]),
        e.createElementVNode("section", TV, [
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
            disabled: r.value,
            "data-test": "mm-demo-clear",
            onClick: y
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(r.value && i.value === "clear" ? "ri-loader-4-line spin" : "ri-delete-bin-line")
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
          ], 8, IV)
        ])
      ])
    ]));
  }
}), AV = /* @__PURE__ */ de(MV, [["__scopeId", "data-v-2c906f2d"]]), zV = {
  class: "mm-settings",
  "data-test": "mm-settings-tab"
}, LV = { class: "mm-pagehead" }, jV = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-settings-denied"
}, FV = {
  key: 1,
  class: "mm-settings__grid"
}, PV = ["aria-label"], UV = ["aria-current", "data-test", "onClick"], OV = { class: "mm-settings__panel" }, RV = {
  key: 0,
  class: "ss-note danger"
}, qV = {
  key: 1,
  class: "ss-muted"
}, KV = /* @__PURE__ */ e.defineComponent({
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
    e.watch(Tt, ($) => {
      $ && l.some((D) => D.key === $) && (m.value = $), $ && (Tt.value = "");
    }, { immediate: !0 });
    const N = e.ref(null), r = e.ref([]), i = e.ref([]), a = e.ref(0), c = e.ref(""), g = e.computed(() => !!me.value?.me.isAdmin);
    async function y() {
      try {
        N.value = await x("settings.get"), c.value = "";
      } catch ($) {
        c.value = le.errorMessage($);
      }
    }
    async function k() {
      try {
        const $ = await x("people.list");
        r.value = $?.people ?? [], i.value = $?.depts ?? [];
      } catch ($) {
        c.value = le.errorMessage($);
      }
    }
    let d = 0;
    async function E() {
      d = Date.now(), a.value += 1, await Promise.all([y(), k(), he().catch(() => null)]);
    }
    async function b($) {
      $ && typeof $ == "object" && "adminIds" in $ ? N.value = $ : await y(), await he().catch(() => null);
    }
    let p = null, s = null;
    e.onMounted(() => {
      g.value && E(), s = Pe(($) => {
        $.type !== "changed" || !["all", "org", "settings"].includes($.scope) || (p && clearTimeout(p), p = setTimeout(() => {
          p = null, g.value && E();
        }, 300));
      });
    }), e.watch(g, ($) => {
      $ && !N.value && E();
    });
    function f() {
      p || !g.value || Date.now() - d < 800 || (p = setTimeout(() => {
        p = null, E();
      }, 300));
    }
    return u({ refresh: f }), e.onBeforeUnmount(() => {
      s?.(), p && clearTimeout(p);
    }), ($, D) => (e.openBlock(), e.createElementBlock("div", zV, [
      e.createElementVNode("header", LV, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString($.$t("系统设置")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString($.$t("仅管理员可见")),
          1
          /* TEXT */
        )
      ]),
      g.value ? (e.openBlock(), e.createElementBlock("div", FV, [
        e.createElementVNode("nav", {
          class: "mm-smenu",
          "aria-label": $.$t("设置项")
        }, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(l, (w) => e.createElementVNode("button", {
              key: w.key,
              type: "button",
              class: e.normalizeClass({ on: m.value === w.key }),
              "aria-current": m.value === w.key ? "page" : void 0,
              "data-test": `mm-settings-menu-${w.key}`,
              onClick: (L) => m.value = w.key
            }, [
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
                e.toDisplayString(w.sub),
                1
                /* TEXT */
              )
            ], 10, UV)),
            64
            /* STABLE_FRAGMENT */
          ))
        ], 8, PV),
        e.createElementVNode("section", OV, [
          c.value ? (e.openBlock(), e.createElementBlock("p", RV, [
            D[0] || (D[0] = e.createElementVNode(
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
            qV,
            e.toDisplayString($.$t("加载中…")),
            1
            /* TEXT */
          )) : N.value ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 2 },
            [
              m.value === "voiceprint" ? (e.openBlock(), e.createBlock(vf, {
                key: 0,
                people: r.value,
                depts: i.value,
                "refresh-seq": a.value
              }, null, 8, ["people", "depts", "refresh-seq"])) : m.value === "org" ? (e.openBlock(), e.createBlock(Qf, {
                key: 1,
                people: r.value,
                depts: i.value,
                onChanged: E
              }, null, 8, ["people", "depts"])) : m.value === "roles" ? (e.openBlock(), e.createBlock(c1, {
                key: 2,
                settings: N.value,
                people: r.value,
                depts: i.value,
                onSaved: b
              }, null, 8, ["settings", "people", "depts"])) : m.value === "ai" ? (e.openBlock(), e.createBlock(IN, {
                key: 3,
                settings: N.value,
                onSaved: b
              }, null, 8, ["settings"])) : m.value === "wecom" ? (e.openBlock(), e.createBlock(AE, {
                key: 4,
                settings: N.value,
                onSaved: b
              }, null, 8, ["settings"])) : m.value === "params" ? (e.openBlock(), e.createBlock(WE, {
                key: 5,
                settings: N.value,
                onSaved: b
              }, null, 8, ["settings"])) : m.value === "mobile" ? (e.openBlock(), e.createBlock(bV, {
                key: 6,
                people: r.value,
                depts: i.value
              }, null, 8, ["people", "depts"])) : (e.openBlock(), e.createBlock(AV, {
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
        jV,
        e.toDisplayString($.$t("只有管理员可以查看和修改系统设置。如需调整，请联系管理员。")),
        1
        /* TEXT */
      ))
    ]));
  }
}), HV = /* @__PURE__ */ de(KV, [["__scopeId", "data-v-0fcda9a3"]]), WV = { class: "mm-mob__bar" }, GV = { class: "mm-mob__visual" }, YV = ["title"], JV = ["src", "alt"], QV = {
  key: 1,
  class: "mm-mob__qr-ph"
}, ZV = {
  key: 1,
  class: "mm-mob__idle-ico",
  "aria-hidden": "true"
}, XV = { class: "mm-mob__info" }, xV = { class: "mm-mob__top" }, e$ = { class: "mm-mob__title" }, t$ = { class: "mm-mob__pill" }, l$ = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, n$ = {
  key: 1,
  class: "muted"
}, a$ = {
  key: 0,
  class: "mm-mob__pill info",
  "data-test": "mm-mobile-public"
}, o$ = {
  key: 0,
  class: "mm-mob__desc"
}, s$ = { class: "mm-mob__note" }, r$ = { class: "mm-mob__ops" }, i$ = ["disabled"], c$ = ["disabled"], d$ = {
  key: 0,
  class: "ss-note danger mm-mob__strip"
}, m$ = {
  key: 1,
  class: "ss-note warn mm-mob__lan mm-mob__strip",
  "data-test": "mm-mobile-lan"
}, u$ = { class: "mm-card__head" }, p$ = ["disabled"], v$ = ["disabled"], k$ = {
  key: 0,
  class: "ss-note danger"
}, g$ = { class: "mm-mob__addr" }, y$ = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, f$ = {
  key: 1,
  class: "muted"
}, N$ = {
  key: 1,
  class: "mm-mob__qr"
}, E$ = ["src", "alt"], V$ = {
  key: 1,
  class: "mm-mob__qr-ph"
}, $$ = { class: "mm-mob__qr-text" }, b$ = { class: "mm-mob__qr-acts" }, h$ = {
  key: 2,
  class: "ss-note warn mm-mob__lan",
  "data-test": "mm-mobile-lan"
}, _$ = {
  key: 3,
  class: "ss-note info",
  "data-test": "mm-mobile-public"
}, B$ = { class: "mm-mob__note" }, S$ = { class: "mm-mob-modal__box" }, D$ = { class: "mm-mob-modal__head" }, w$ = ["src", "alt"], C$ = {
  key: 0,
  class: "mono"
}, T$ = /* @__PURE__ */ e.defineComponent({
  __name: "MobileAccessCard",
  props: {
    compact: { type: Boolean }
  },
  setup(n) {
    const u = $e.useNotificationStore(), l = e.ref({ ...me.value?.mobile ?? {}, running: !!me.value?.mobile.running }), m = e.ref(!1), N = e.ref(""), r = e.ref(""), i = e.ref(""), a = e.ref(!1), c = e.computed(() => me.value?.me?.person ?? null), g = e.computed(() => !!me.value?.me?.isAdmin);
    async function y() {
      if (r.value = "", i.value = "", a.value = !1, !(!l.value.running || !c.value))
        try {
          const s = ct(await x("mobile.link", {}));
          if (!s) return;
          r.value = s, i.value = await ol.toDataURL(s, { margin: 1, width: 264 }).catch(() => "");
        } catch (s) {
          N.value = le.errorMessage(s);
        }
    }
    async function k() {
      try {
        const s = await x("mobile.status");
        s && (l.value = { ...s, running: !!s.running });
      } catch (s) {
        N.value = le.errorMessage(s);
      }
    }
    async function d(s) {
      m.value = !0, N.value = "";
      try {
        const f = await x(s ? "mobile.start" : "mobile.stop");
        f && typeof f == "object" && "running" in f ? l.value = { ...f, running: !!f.running } : await k(), u.success(s ? t.t("手机页服务已开启") : t.t("手机页服务已停止"));
      } catch (f) {
        N.value = le.errorMessage(f);
      } finally {
        m.value = !1;
      }
    }
    async function E() {
      r.value && await dt(r.value) && u.success(t.t("已复制专属链接"));
    }
    function b(s) {
      s.key === "Escape" && a.value && (a.value = !1);
    }
    e.watch(() => [l.value.running, l.value.url, c.value?.id], () => {
      y();
    });
    let p = null;
    return e.onMounted(() => {
      k().then(y), p = Pe((s) => {
        s.type === "mobile" && (l.value = { ...l.value, running: s.running, url: s.url }, me.value && (me.value.mobile = { ...me.value.mobile, running: s.running, url: s.url }), k());
      }), document.addEventListener("keydown", b);
    }), e.onBeforeUnmount(() => {
      p?.(), document.removeEventListener("keydown", b);
    }), (s, f) => (e.openBlock(), e.createElementBlock(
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
            e.createElementVNode("div", WV, [
              e.createElementVNode("div", GV, [
                l.value.running ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    i.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-mob__qr-btn",
                      title: s.$t("用手机扫码打开"),
                      onClick: f[0] || (f[0] = ($) => a.value = !0)
                    }, [
                      e.createElementVNode("img", {
                        src: i.value,
                        alt: s.$t("我的手机端专属链接二维码"),
                        width: "84",
                        height: "84",
                        "data-test": "mm-mobile-qr"
                      }, null, 8, JV),
                      f[9] || (f[9] = e.createElementVNode(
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
                    ], 8, YV)) : (e.openBlock(), e.createElementBlock("span", QV, [...f[10] || (f[10] = [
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
                )) : (e.openBlock(), e.createElementBlock("span", ZV, [...f[11] || (f[11] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-smartphone-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])]))
              ]),
              e.createElementVNode("div", XV, [
                e.createElementVNode("div", xV, [
                  e.createElementVNode("span", e$, [
                    f[12] || (f[12] = e.createElementVNode(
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
                      e.toDisplayString(s.$t("手机端")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", l.value.running ? "ok" : ""]),
                        "data-test": "mm-mobile-state"
                      },
                      e.toDisplayString(l.value.running ? s.$t("运行中") : s.$t("未开启")),
                      3
                      /* TEXT, CLASS */
                    )
                  ]),
                  e.createElementVNode("span", t$, [
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(s.$t("局域网地址")),
                      1
                      /* TEXT */
                    ),
                    l.value.running && l.value.url ? (e.openBlock(), e.createElementBlock(
                      "b",
                      l$,
                      e.toDisplayString(l.value.url),
                      1
                      /* TEXT */
                    )) : (e.openBlock(), e.createElementBlock(
                      "b",
                      n$,
                      e.toDisplayString(g.value ? s.$t("服务未开启") : s.$t("服务未开启，请管理员点右上角「手机端」开启")),
                      1
                      /* TEXT */
                    ))
                  ]),
                  l.value.publicBase && !(l.value.running && l.value.lanOnly) ? (e.openBlock(), e.createElementBlock("span", a$, [
                    f[13] || (f[13] = e.createElementVNode(
                      "i",
                      { class: "ri-global-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(s.$t("消息里的链接用外网地址：{url}", { url: l.value.publicBase })),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0)
                ]),
                l.value.running ? (e.openBlock(), e.createElementBlock("p", o$, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(s.$t("用手机扫码打开")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(c.value ? s.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: c.value.name }) : s.$t("当前身份无效，无法生成专属链接")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode(
                  "p",
                  s$,
                  e.toDisplayString(s.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("div", r$, [
                l.value.running && r.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      "data-test": "mm-mobile-copy",
                      onClick: E
                    }, [
                      f[14] || (f[14] = e.createElementVNode(
                        "i",
                        { class: "ri-file-copy-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(s.$t("复制链接")),
                        1
                        /* TEXT */
                      )
                    ]),
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      "data-test": "mm-mobile-open",
                      onClick: f[1] || (f[1] = ($) => e.unref(we)(r.value))
                    }, [
                      f[15] || (f[15] = e.createElementVNode(
                        "i",
                        { class: "ri-external-link-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(s.$t("在浏览器打开")),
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
                      disabled: m.value,
                      "data-test": "mm-mobile-stop",
                      onClick: f[3] || (f[3] = ($) => d(!1))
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
                        e.toDisplayString(s.$t("停止服务")),
                        1
                        /* TEXT */
                      )
                    ], 8, c$)) : (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn primary sm",
                      disabled: m.value,
                      "data-test": "mm-mobile-start",
                      onClick: f[2] || (f[2] = ($) => d(!0))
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
                        e.toDisplayString(s.$t("开启手机页服务")),
                        1
                        /* TEXT */
                      )
                    ], 8, i$))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ]),
            N.value ? (e.openBlock(), e.createElementBlock("p", d$, [
              f[16] || (f[16] = e.createElementVNode(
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
            l.value.running && l.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", m$, [
              f[17] || (f[17] = e.createElementVNode(
                "i",
                { class: "ri-wifi-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(s.$t("这是公司内网地址：手机要连公司 Wi-Fi（和这台电脑同一个网络）才能打开，用 4G 或在公司外面打不开。发到企业微信的消息里也会注明这一点。")) + " ",
                  1
                  /* TEXT */
                ),
                g.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(s.$t("要在外面也能打开，需要一个外网能访问到这台电脑的地址，填到 系统设置 → 企业微信 →「卡片跳转地址前缀」。")),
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
            e.createElementVNode("header", u$, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(s.$t("手机端")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", l.value.running ? "ok" : ""]),
                  "data-test": "mm-mobile-state"
                },
                e.toDisplayString(l.value.running ? s.$t("运行中") : s.$t("未开启")),
                3
                /* TEXT, CLASS */
              ),
              f[18] || (f[18] = e.createElementVNode(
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
                    disabled: m.value,
                    "data-test": "mm-mobile-stop",
                    onClick: f[5] || (f[5] = ($) => d(!1))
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
                      e.toDisplayString(s.$t("停止服务")),
                      1
                      /* TEXT */
                    )
                  ], 8, v$)) : (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn primary sm",
                    disabled: m.value,
                    "data-test": "mm-mobile-start",
                    onClick: f[4] || (f[4] = ($) => d(!0))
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
                      e.toDisplayString(s.$t("开启手机页服务")),
                      1
                      /* TEXT */
                    )
                  ], 8, p$))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            N.value ? (e.openBlock(), e.createElementBlock("p", k$, [
              f[19] || (f[19] = e.createElementVNode(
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
            e.createElementVNode("div", g$, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(s.$t("局域网地址")),
                1
                /* TEXT */
              ),
              l.value.running && l.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                y$,
                e.toDisplayString(l.value.url),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "b",
                f$,
                e.toDisplayString(g.value ? s.$t("服务未开启") : s.$t("服务未开启，请管理员点右上角「手机端」开启")),
                1
                /* TEXT */
              ))
            ]),
            l.value.running ? (e.openBlock(), e.createElementBlock("div", N$, [
              i.value ? (e.openBlock(), e.createElementBlock("img", {
                key: 0,
                src: i.value,
                alt: s.$t("我的手机端专属链接二维码"),
                width: "132",
                height: "132",
                "data-test": "mm-mobile-qr"
              }, null, 8, E$)) : (e.openBlock(), e.createElementBlock("span", V$, [...f[20] || (f[20] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-loader-4-line spin" },
                  null,
                  -1
                  /* CACHED */
                )
              ])])),
              e.createElementVNode("div", $$, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(s.$t("用手机扫码打开")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(c.value ? s.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: c.value.name }) : s.$t("当前身份无效，无法生成专属链接")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", b$, [
                  r.value ? (e.openBlock(), e.createElementBlock(
                    "button",
                    {
                      key: 0,
                      type: "button",
                      class: "ss-link",
                      "data-test": "mm-mobile-copy",
                      onClick: E
                    },
                    e.toDisplayString(s.$t("复制链接")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  r.value ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-link",
                    "data-test": "mm-mobile-open",
                    onClick: f[6] || (f[6] = ($) => e.unref(we)(r.value))
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(s.$t("在浏览器打开")) + " ",
                      1
                      /* TEXT */
                    ),
                    f[21] || (f[21] = e.createElementVNode(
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
            l.value.running && l.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", h$, [
              f[22] || (f[22] = e.createElementVNode(
                "i",
                { class: "ri-wifi-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(s.$t("这是公司内网地址：手机要连公司 Wi-Fi（和这台电脑同一个网络）才能打开，用 4G 或在公司外面打不开。发到企业微信的消息里也会注明这一点。")) + " ",
                  1
                  /* TEXT */
                ),
                g.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(s.$t("要在外面也能打开，需要一个外网能访问到这台电脑的地址，填到 系统设置 → 企业微信 →「卡片跳转地址前缀」。")),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ])) : l.value.publicBase ? (e.openBlock(), e.createElementBlock("p", _$, [
              f[23] || (f[23] = e.createElementVNode(
                "i",
                { class: "ri-global-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(s.$t("消息里的链接用外网地址：{url}", { url: l.value.publicBase })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "p",
              B$,
              e.toDisplayString(s.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
              1
              /* TEXT */
            )
          ],
          64
          /* STABLE_FRAGMENT */
        )),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          a.value && i.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            class: "mm-mob-modal",
            role: "dialog",
            "aria-modal": "true",
            onClick: f[8] || (f[8] = e.withModifiers(($) => a.value = !1, ["self"]))
          }, [
            e.createElementVNode("div", S$, [
              e.createElementVNode("div", D$, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(s.$t("用手机扫码打开")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("button", {
                  type: "button",
                  class: "mm-mob-modal__close",
                  onClick: f[7] || (f[7] = ($) => a.value = !1)
                }, [...f[24] || (f[24] = [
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
                src: i.value,
                alt: s.$t("我的手机端专属链接二维码"),
                width: "220",
                height: "220"
              }, null, 8, w$),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(c.value ? s.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: c.value.name }) : ""),
                1
                /* TEXT */
              ),
              l.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                C$,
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
}), sl = /* @__PURE__ */ de(T$, [["__scopeId", "data-v-4b081dd9"]]), I$ = ["aria-label"], M$ = { class: "mm-sw2" }, A$ = { class: "mm-sw2__head" }, z$ = { class: "mm-sw2__title" }, L$ = {
  class: "mm-sw2__progress",
  "data-test": "mm-setup-progress"
}, j$ = { class: "mm-bar" }, F$ = { class: "mm-sw2__body" }, P$ = ["aria-label"], U$ = ["data-test", "onClick"], O$ = { class: "mm-sw2__num" }, R$ = {
  key: 0,
  class: "ri-check-line"
}, q$ = { class: "mm-sw2__stxt" }, K$ = { class: "mm-sw2__panel" }, H$ = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-identity"
}, W$ = { class: "ss-muted" }, G$ = ["placeholder"], Y$ = { class: "mm-sw2__people" }, J$ = ["disabled", "data-test", "onClick"], Q$ = {
  key: 0,
  class: "ss-muted"
}, Z$ = {
  key: 0,
  class: "ss-note danger"
}, X$ = {
  key: 0,
  class: "ss-note danger"
}, x$ = {
  key: 1,
  class: "ss-note"
}, eb = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-models"
}, tb = { class: "ss-muted" }, lb = {
  class: "mm-sw2__hw",
  "data-test": "mm-setup-hw"
}, nb = { class: "mm-sw2__items" }, ab = {
  class: "ss-chip ok",
  "data-test": "mm-setup-spk-ok"
}, ob = ["disabled"], sb = ["disabled"], rb = {
  class: "ss-chip ok",
  "data-test": "mm-setup-ovl-ok"
}, ib = ["disabled"], cb = ["disabled"], db = {
  key: 0,
  class: "ss-muted mono mm-sw2__log",
  "data-test": "mm-setup-install-log"
}, mb = {
  key: 1,
  class: "ss-note danger"
}, ub = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-org"
}, pb = { class: "ss-muted" }, vb = {
  class: "ss-note info",
  "data-test": "mm-setup-org-now"
}, kb = { class: "mm-sw2__opts" }, gb = ["disabled"], yb = { class: "mm-sw2__row" }, fb = ["disabled"], Nb = { class: "mm-sw2__links" }, Eb = { class: "mm-sw2__form" }, Vb = { class: "mm-sw2__secret" }, $b = ["type", "placeholder"], bb = ["title", "disabled"], hb = ["disabled"], _b = {
  class: "mm-sw2__guide",
  "data-test": "mm-setup-app-guide"
}, Bb = { class: "mm-sw2__ol" }, Sb = {
  key: 0,
  class: "ss-note warn mm-sw2__ip",
  "data-test": "mm-setup-egress-ip"
}, Db = { class: "mono" }, wb = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-push"
}, Cb = { class: "ss-muted" }, Tb = { class: "mm-sw2__box" }, Ib = { class: "mm-sw2__boxhead" }, Mb = { class: "mm-sw2__ol" }, Ab = { class: "mm-sw2__row" }, zb = ["placeholder"], Lb = ["disabled"], jb = ["disabled"], Fb = { class: "mm-sw2__box" }, Pb = {
  class: "ss-muted",
  "data-test": "mm-setup-mentionable"
}, Ub = { class: "mm-sw2__row" }, Ob = { class: "mm-sw2__who" }, Rb = ["placeholder"], qb = ["disabled"], Kb = { class: "ss-muted" }, Hb = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-mobile-step"
}, Wb = { class: "ss-muted" }, Gb = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-voice"
}, Yb = { class: "ss-muted" }, Jb = {
  key: 0,
  class: "ss-note warn"
}, Qb = { class: "mm-sw2__consent" }, Zb = { class: "mm-sw2__row" }, Xb = ["disabled"], xb = ["disabled"], eh = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-ai"
}, th = { class: "ss-muted" }, lh = ["disabled"], nh = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-finish"
}, ah = { class: "mm-sw2__sum" }, oh = ["onClick"], sh = { class: "ss-muted" }, rh = {
  key: 7,
  class: "ss-note danger",
  "data-test": "mm-setup-error"
}, ih = { class: "mm-sw2__foot" }, ch = ["disabled"], dh = ["disabled"], mh = /* @__PURE__ */ e.defineComponent({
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
    ], m = [...l.map((M) => M.key), "finish"], N = u, r = e.ref(null), i = e.ref("models"), a = e.computed(() => m.indexOf(i.value)), c = e.reactive(/* @__PURE__ */ new Set()), g = e.ref(""), y = e.ref(""), k = e.ref(!1), d = e.ref(""), E = e.ref(""), b = e.ref(""), p = e.ref(null), s = e.reactive({ corpId: "", agentId: "", secret: "" }), f = e.ref(""), $ = e.ref(null), D = e.ref(""), w = e.ref(!1), L = e.ref(null), I = e.ref(null), J = e.ref(null), T = e.ref(!1), j = e.ref(!1), V = e.ref(!1), _ = e.ref([]), O = e.ref([]), ae = e.ref(""), ie = e.computed(() => {
      const M = ae.value.trim(), G = M ? _.value.filter((A) => A.name.includes(M)) : _.value, se = [];
      for (const A of O.value) {
        const ee = G.filter((Z) => Z.deptId === A.id);
        ee.length && se.push({ id: A.id, name: A.name, people: ee });
      }
      const Ve = G.filter((A) => !O.value.some((ee) => ee.id === A.deptId));
      return Ve.length && se.push({ id: "_", name: t.t("其他"), people: Ve }), se;
    }), W = e.computed(() => /60020|可信 IP|trusted IP/i.test(y.value) ? /(\d{1,3}(?:\.\d{1,3}){3})/.exec(y.value)?.[1] ?? "" : "");
    async function B() {
      try {
        await navigator.clipboard.writeText(W.value);
      } catch {
      }
    }
    const v = /当前身份无效|请先选择身份|identity is invalid|select an identity/i;
    async function C() {
      try {
        r.value = await x("setup.status"), g.value = "", V.value = !1, D.value = r.value.me.mobile || "", !s.corpId && r.value.wecom?.corpId && (s.corpId = r.value.wecom.corpId), !s.agentId && r.value.wecom?.agentId && (s.agentId = r.value.wecom.agentId), ge(r.value.modelDownload);
      } catch (M) {
        const G = le.errorMessage(M);
        v.test(G) ? await H() : g.value = G;
      }
    }
    async function H() {
      try {
        const M = await x("people.list");
        O.value = M?.depts ?? [], _.value = M?.people ?? [];
      } catch {
      }
      ae.value = "", V.value = !0;
    }
    function P(M) {
      return o("identity", async () => {
        await x("identity.set", { personId: M }), at(), await he().catch(() => null), V.value = !1, await C();
      });
    }
    async function q() {
      if (!j.value && !s.secret && r.value?.wecom?.hasSecret)
        try {
          const M = await x("wecom.secret.reveal");
          s.secret = M?.secret || "";
        } catch (M) {
          y.value = le.errorMessage(M);
          return;
        }
      j.value = !j.value;
    }
    function te(M) {
      const G = r.value;
      if (!G) return !1;
      switch (M) {
        case "models":
          return (G.models.asrReady || G.asr?.mode === "cloud" && !!G.asr.cloud?.hasKey) && G.models.speaker && G.models.python && G.models.ffmpeg;
        case "org":
          return G.org.people > 0 && (G.org.source !== "demo" || T.value);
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
    function U(M) {
      return M === "finish" ? "todo" : te(M) ? "done" : c.has(M) ? "skipped" : "todo";
    }
    const ne = e.computed(() => l.filter((M) => te(M.key)).length);
    function X(M) {
      const G = r.value;
      if (!G) return "";
      switch (M) {
        case "models": {
          const se = G.asr?.mode === "cloud" ? t.t("在线接口") : G.recommend.engine === "firered" ? "FireRedASR2" : "SenseVoice";
          return te(M) ? t.t("{m} 和声纹模型已就绪", { m: se }) : t.t("推荐 {m}", { m: se });
        }
        case "org":
          return t.t("{src} · {n} 人", { src: re.value, n: G.org.people });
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
    const re = e.computed(() => {
      const M = r.value?.org.source;
      return M === "wecom" ? t.t("企微通讯录") : M === "import" ? t.t("导入的通讯录") : M === "demo" ? t.t("演示组织") : t.t("还没有组织");
    }), ye = e.computed(() => ({ good: t.t("配置很好"), ok: t.t("够用"), weak: t.t("偏弱") })[r.value?.recommend.tier || "ok"]), ve = e.computed(() => ({ good: "ok", ok: "brand", weak: "warn" })[r.value?.recommend.tier || "ok"]), R = e.computed(() => t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
      dept: r.value?.me.deptName || "",
      name: r.value?.me.name || ""
    }));
    let z = 0;
    async function o(M, G) {
      z++, k.value = !0, d.value = M, y.value = "";
      try {
        await G();
      } catch (se) {
        y.value = le.errorMessage(se);
      } finally {
        z = Math.max(0, z - 1), k.value = z > 0, z || (d.value = "");
      }
    }
    function h(M) {
      M && (i.value = M, y.value = "");
    }
    function S() {
      i.value !== "finish" && c.add(i.value), h(m[a.value + 1]);
    }
    e.watch(i, (M) => {
      M === "mobile" && r.value && !r.value.mobile.running && o("mobile", async () => {
        await x("mobile.start"), await C(), await he().catch(() => null);
      });
    });
    const oe = () => window.electronAPI?.pyExt;
    let Ne = null, ue = null;
    const Ee = e.computed(() => r.value?.recommend.overlapInstallId || "speaker-overlap-seg3");
    function ge(M) {
      if (!M) return;
      const G = [r.value?.recommend.speakerInstallId || "speaker-campplus", Ee.value], se = G.find((A) => M.activeId === A) || G.find((A) => (M.queue || []).includes(A)) || "", Ve = !!E.value;
      E.value = se, se ? (b.value = M.activeId === se ? M.line || t.t("正在下载…") : t.t("已排队，等待前一个模型完成…"), y.value = "") : Ve && (M.error ? (y.value = M.error, b.value = "") : b.value = M.line || t.t("下载完成"));
    }
    async function ce(M, G = !1) {
      E.value = M, b.value = t.t("开始下载…"), y.value = "";
      try {
        const Ve = await x("model.download.start", { ids: [M], ...G ? { force: !0 } : {} });
        ge(Ve);
        return;
      } catch (Ve) {
        const A = le.errorMessage(Ve);
        if (!/未知操作|unexpected action/i.test(A)) {
          E.value = "", y.value = A;
          return;
        }
      }
      const se = oe();
      if (!se?.install) {
        E.value = "", y.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        G && se.remove && await se.remove(M);
        const Ve = await se.install(M);
        Ve?.ok ? b.value = t.t("下载完成") : y.value = Ve?.error || t.t("下载失败"), await C();
      } catch (Ve) {
        y.value = le.errorMessage(Ve);
      } finally {
        E.value = "";
      }
    }
    function _e() {
      return o("demo", async () => {
        const M = r.value?.org.source !== "demo" ? await x("org.sync", { source: "demo" }) : null;
        if (M?.error) throw new Error(M.error);
        T.value = !0, await he().catch(() => null), M?.needIdentity ? await H() : await C();
      });
    }
    function Se() {
      return o("import", async () => {
        const M = await x("org.importFile");
        M && (p.value = M, await he().catch(() => null), M.needIdentity ? await H() : await C());
      });
    }
    function Fe() {
      return o("app", async () => {
        const M = { corpId: s.corpId.trim(), agentId: s.agentId.trim() };
        s.secret && (M.secret = s.secret), await x("wecom.save", M);
        const G = await x("org.sync");
        if (G?.error) throw new Error(G.error);
        await he().catch(() => null), G?.needIdentity ? await H() : await C();
      });
    }
    function Ue() {
      return o("hook", async () => {
        $.value = null, await x("wecom.webhook.save", { url: f.value.trim() }), f.value = "", await C(), await he().catch(() => null);
      });
    }
    function F() {
      return o("hookTest", async () => {
        const M = await x("wecom.webhook.test");
        $.value = { ok: !!M?.ok, error: M?.error };
      });
    }
    function K() {
      return o("mobileNo", async () => {
        r.value && (await x("org.person.contact", { personId: r.value.me.id, mobile: D.value.trim() }), await C());
      });
    }
    function Y() {
      return o("voice", async () => {
        if (!(!L.value || !r.value)) {
          I.value = null;
          try {
            const M = await x("voiceprint.enrollData", { personId: r.value.me.id, consent: !0, data: L.value.data, ext: L.value.ext });
            I.value = { ok: !0, seconds: M?.seconds };
          } catch (M) {
            I.value = { ok: !1, error: le.errorMessage(M) };
          }
          await C();
        }
      });
    }
    function ke() {
      return o("voice", async () => {
        if (r.value) {
          I.value = null;
          try {
            const M = await x("voiceprint.import", { personId: r.value.me.id, consent: !0 });
            M && (I.value = { ok: !0, seconds: M.seconds });
          } catch (M) {
            I.value = { ok: !1, error: le.errorMessage(M) };
          }
          await C();
        }
      });
    }
    function be() {
      return o("llm", async () => {
        J.value = await x("setup.llmTest");
      });
    }
    function He() {
      return o("finish", async () => {
        await x("setup.finish"), await he().catch(() => null), N("done");
      });
    }
    return e.onMounted(() => {
      C(), ue = Pe((G) => {
        if (G.type !== "model_download") return;
        const se = E.value;
        ge(G.status), se && !E.value && C();
      });
      const M = oe();
      M?.onInstallProgress && (Ne = M.onInstallProgress((G) => {
        G?.id && G.id === E.value && G.line && (b.value = String(G.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        Ne?.();
      } catch {
      }
      try {
        ue?.();
      } catch {
      }
    }), (M, G) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-setup-overlay",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": M.$t("配置引导"),
      "data-test": "mm-setup"
    }, [
      e.createElementVNode("div", M$, [
        e.createElementVNode("header", A$, [
          e.createElementVNode("div", z$, [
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
              onClick: G[0] || (G[0] = (se) => N("close"))
            },
            e.toDisplayString(M.$t("稍后再说")),
            1
            /* TEXT */
          )
        ]),
        e.createCommentVNode(" 进度条固定在顶部，内容区自己滚 "),
        e.createElementVNode("div", L$, [
          e.createElementVNode("i", j$, [
            e.createElementVNode(
              "b",
              {
                style: e.normalizeStyle({ width: `${Math.round(ne.value / l.length * 100)}%` })
              },
              null,
              4
              /* STYLE */
            )
          ]),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(M.$t("已完成 {a} / {b}", { a: ne.value, b: l.length })),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", F$, [
          e.createElementVNode("nav", {
            class: "mm-sw2__steps",
            "aria-label": M.$t("步骤")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(l, (se, Ve) => e.createElementVNode("button", {
                key: se.key,
                type: "button",
                class: e.normalizeClass({ on: i.value === se.key, ok: U(se.key) === "done", skip: U(se.key) === "skipped" }),
                "data-test": `mm-setup-step-${se.key}`,
                onClick: (A) => h(se.key)
              }, [
                e.createElementVNode("span", O$, [
                  U(se.key) === "done" ? (e.openBlock(), e.createElementBlock("i", R$)) : (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(Ve + 1),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ]),
                e.createElementVNode("span", q$, [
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
                    e.toDisplayString(X(se.key)),
                    1
                    /* TEXT */
                  )
                ])
              ], 10, U$)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, P$),
          e.createElementVNode("section", K$, [
            e.createCommentVNode(" 通讯录换成新的（企微同步 / 导入）后，原来的身份不在里面了：直接在这里选「你是谁」，选中的人成为管理员 "),
            V.value ? (e.openBlock(), e.createElementBlock("div", H$, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(M.$t("通讯录已更新，你是哪一位？")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                W$,
                e.toDisplayString(M.$t("组织已经换成新的通讯录（{n} 人），原来的演示身份不在里面了。选你自己，之后按你的身份继续配置；你会成为泰途会议智能管理的管理员。", { n: _.value.length })),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": G[1] || (G[1] = (se) => ae.value = se),
                class: "mm-sw2__search",
                type: "search",
                placeholder: M.$t("搜索姓名"),
                "data-test": "mm-setup-identity-search"
              }, null, 8, G$), [
                [e.vModelText, ae.value]
              ]),
              e.createElementVNode("div", Y$, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(ie.value, (se) => (e.openBlock(), e.createElementBlock(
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
                        e.renderList(se.people, (Ve) => (e.openBlock(), e.createElementBlock("button", {
                          key: Ve.id,
                          type: "button",
                          class: "mm-sw2__person",
                          disabled: k.value,
                          "data-test": `mm-setup-me-${Ve.id}`,
                          onClick: (A) => P(Ve.id)
                        }, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(Ve.name),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(Ve.title || ""),
                            1
                            /* TEXT */
                          )
                        ], 8, J$))),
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
                ie.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                  "p",
                  Q$,
                  e.toDisplayString(M.$t("没有找到这个人")),
                  1
                  /* TEXT */
                ))
              ]),
              y.value ? (e.openBlock(), e.createElementBlock("p", Z$, [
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
                g.value ? (e.openBlock(), e.createElementBlock("p", X$, [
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
                !r.value && !g.value ? (e.openBlock(), e.createElementBlock("p", x$, [
                  G[25] || (G[25] = e.createElementVNode(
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
                    i.value === "models" ? (e.openBlock(), e.createElementBlock("div", eb, [
                      e.createElementVNode(
                        "h3",
                        null,
                        e.toDisplayString(M.$t("电脑配置与语音模型")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "p",
                        tb,
                        e.toDisplayString(M.$t("按这台电脑的配置推荐跑得动的最准的转写模型（录音不出电脑）；也可以改填自己的在线语音识别接口。认人（声纹）始终在本机。")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("div", lb, [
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
                                class: e.normalizeClass(["ss-chip", ve.value])
                              },
                              e.toDisplayString(ye.value),
                              3
                              /* TEXT, CLASS */
                            )
                          ])
                        ])
                      ]),
                      e.createVNode(nl, {
                        "data-test": "mm-setup-asr",
                        onChanged: C
                      }),
                      e.createElementVNode("ul", nb, [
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
                                ab,
                                e.toDisplayString(M.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!E.value,
                                "data-test": "mm-setup-spk-reinstall",
                                onClick: G[2] || (G[2] = (se) => ce(r.value.recommend.speakerInstallId, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(E.value === r.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                              ], 8, ob)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn primary sm",
                            disabled: !!E.value,
                            "data-test": "mm-setup-spk-install",
                            onClick: G[3] || (G[3] = (se) => ce(r.value.recommend.speakerInstallId))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(E.value === r.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                          ], 8, sb))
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
                                rb,
                                e.toDisplayString(M.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!E.value,
                                "data-test": "mm-setup-ovl-reinstall",
                                onClick: G[4] || (G[4] = (se) => ce(Ee.value, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(E.value === Ee.value ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                              ], 8, ib)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn sm",
                            disabled: !!E.value,
                            "data-test": "mm-setup-ovl-install",
                            onClick: G[5] || (G[5] = (se) => ce(Ee.value))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(E.value === Ee.value ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                          ], 8, cb))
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
                      b.value ? (e.openBlock(), e.createElementBlock(
                        "p",
                        db,
                        e.toDisplayString(b.value),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      r.value.models.python && r.value.models.ffmpeg ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", mb, [
                        G[26] || (G[26] = e.createElementVNode(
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
                    ])) : i.value === "org" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.createCommentVNode(" 2 组织架构 "),
                        e.createElementVNode("div", ub, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(M.$t("组织架构")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            pb,
                            e.toDisplayString(M.$t("任务按部门派给部门负责人，发言人只在本场参会人里认，都要先有组织架构。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("p", vb, [
                            G[27] || (G[27] = e.createElementVNode(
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
                          e.createElementVNode("div", kb, [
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
                                disabled: k.value,
                                "data-test": "mm-setup-org-demo",
                                onClick: _e
                              }, e.toDisplayString(r.value.org.source === "demo" ? M.$t("就用演示组织") : M.$t("换回演示组织")), 9, gb)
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
                              e.createElementVNode("div", yb, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-btn primary sm",
                                  disabled: k.value,
                                  "data-test": "mm-setup-org-import",
                                  onClick: Se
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
                                ], 8, fb),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-contacts",
                                  onClick: G[6] || (G[6] = (se) => e.unref(we)(e.unref(ze).contacts))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(M.$t("去企微后台导出")) + " ",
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
                              e.createElementVNode("div", Nb, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-profile",
                                  onClick: G[7] || (G[7] = (se) => e.unref(we)(e.unref(ze).profile))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(M.$t("打开企微·我的企业（查 CorpID）")) + " ",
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
                                  onClick: G[8] || (G[8] = (se) => e.unref(we)(e.unref(ze).apps))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(M.$t("打开企微·应用管理")) + " ",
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
                              e.createElementVNode("div", Eb, [
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": G[9] || (G[9] = (se) => s.corpId = se),
                                    type: "text",
                                    placeholder: "CorpID",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-corp"
                                  },
                                  null,
                                  512
                                  /* NEED_PATCH */
                                ), [
                                  [e.vModelText, s.corpId]
                                ]),
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": G[10] || (G[10] = (se) => s.agentId = se),
                                    type: "text",
                                    placeholder: "AgentID",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-agent"
                                  },
                                  null,
                                  512
                                  /* NEED_PATCH */
                                ), [
                                  [e.vModelText, s.agentId]
                                ]),
                                e.createElementVNode("span", Vb, [
                                  e.withDirectives(e.createElementVNode("input", {
                                    "onUpdate:modelValue": G[11] || (G[11] = (se) => s.secret = se),
                                    type: j.value ? "text" : "password",
                                    placeholder: r.value.wecom?.hasSecret ? M.$t("已保存，点右边的眼睛查看") : "Secret",
                                    autocomplete: "new-password",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-secret"
                                  }, null, 8, $b), [
                                    [e.vModelDynamic, s.secret]
                                  ]),
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "mm-sw2__eye",
                                    title: j.value ? M.$t("隐藏") : M.$t("查看"),
                                    disabled: k.value,
                                    "data-test": "mm-setup-secret-eye",
                                    onClick: q
                                  }, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass(j.value ? "ri-eye-off-line" : "ri-eye-line")
                                      },
                                      null,
                                      2
                                      /* CLASS */
                                    )
                                  ], 8, bb)
                                ])
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: k.value || !s.corpId.trim() || !s.agentId.trim() || !s.secret && !r.value.push.appConfigured,
                                "data-test": "mm-setup-app-sync",
                                onClick: Fe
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
                              ], 8, hb),
                              e.createElementVNode("details", _b, [
                                e.createElementVNode(
                                  "summary",
                                  null,
                                  e.toDisplayString(M.$t("第一次接入：在企业微信管理后台做这几步")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode("ol", Bb, [
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(M.$t("应用管理 → 自建 → 创建应用；可见范围选全公司（应用只能读到可见范围里的部门和成员）")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: G[12] || (G[12] = (se) => e.unref(we)(e.unref(ze).apps))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(M.$t("去打开")) + " ",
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
                                      onClick: G[13] || (G[13] = (se) => e.unref(we)(e.unref(ze).profile))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(M.$t("去打开")) + " ",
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
                          W.value ? (e.openBlock(), e.createElementBlock("p", Sb, [
                            G[34] || (G[34] = e.createElementVNode(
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
                                Db,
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
                                onClick: B
                              },
                              e.toDisplayString(M.$t("复制")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              "data-test": "mm-setup-ip-open",
                              onClick: G[14] || (G[14] = (se) => e.unref(we)(e.unref(ze).apps))
                            }, [
                              e.createTextVNode(
                                e.toDisplayString(M.$t("去应用管理填写")) + " ",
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
                                  e.toDisplayString(M.$t("已导入 {n} 人、{d} 个部门（新增 {a}，变更 {c}，不在表里的 {l} 人标为离职）", { n: p.value.people, d: p.value.depts, a: p.value.added.length, c: p.value.changed.length, l: p.value.left.length })),
                                  1
                                  /* TEXT */
                                ),
                                (e.openBlock(!0), e.createElementBlock(
                                  e.Fragment,
                                  null,
                                  e.renderList(p.value.warnings || [], (se, Ve) => (e.openBlock(), e.createElementBlock(
                                    "p",
                                    { key: Ve },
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
                    )) : i.value === "push" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 2 },
                      [
                        e.createCommentVNode(" 3 通知推送 "),
                        e.createElementVNode("div", wb, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(M.$t("通知推送")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            Cb,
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
                          e.createElementVNode("article", Tb, [
                            e.createElementVNode("div", Ib, [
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
                                onClick: G[15] || (G[15] = (se) => e.unref(we)(e.unref(ze).webhookDoc))
                              }, [
                                e.createTextVNode(
                                  e.toDisplayString(M.$t("查看企微官方说明")) + " ",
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
                            e.createElementVNode("ol", Mb, [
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
                            e.createElementVNode("div", Ab, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": G[16] || (G[16] = (se) => f.value = se),
                                type: "password",
                                spellcheck: "false",
                                autocomplete: "off",
                                placeholder: r.value.push.hasWebhook ? M.$t("已配置 {m}，要换地址再粘贴", { m: r.value.push.webhookMasked }) : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
                                "data-test": "mm-setup-hook"
                              }, null, 8, zb), [
                                [e.vModelText, f.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn primary sm",
                                disabled: k.value || !f.value.trim(),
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
                              ], 8, Lb),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: k.value || !r.value.push.hasWebhook,
                                "data-test": "mm-setup-hook-test",
                                onClick: F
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
                              ], 8, jb)
                            ]),
                            $.value ? (e.openBlock(), e.createElementBlock(
                              "p",
                              {
                                key: 0,
                                class: e.normalizeClass(["ss-note", $.value.ok ? "ok" : "danger"]),
                                "data-test": "mm-setup-hook-result"
                              },
                              e.toDisplayString($.value.ok ? M.$t("已发到群里，请到企微群里看一眼") : $.value.error),
                              3
                              /* TEXT, CLASS */
                            )) : e.createCommentVNode("v-if", !0)
                          ]),
                          e.createElementVNode("article", Fb, [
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
                              Pb,
                              e.toDisplayString(M.$t("现在能提醒到本人的：{a} / {b} 人", { a: r.value.org.mentionable, b: r.value.org.people })),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("div", Ub, [
                              e.createElementVNode(
                                "span",
                                Ob,
                                e.toDisplayString(r.value.me.name),
                                1
                                /* TEXT */
                              ),
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": G[17] || (G[17] = (se) => D.value = se),
                                type: "tel",
                                placeholder: M.$t("你的手机号"),
                                "data-test": "mm-setup-mobile"
                              }, null, 8, Rb), [
                                [e.vModelText, D.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: k.value || D.value.trim() === (r.value.me.mobile || ""),
                                "data-test": "mm-setup-mobile-save",
                                onClick: K
                              }, e.toDisplayString(M.$t("保存")), 9, qb)
                            ]),
                            e.createElementVNode(
                              "p",
                              Kb,
                              e.toDisplayString(M.$t("其他人的手机号、企微账号在「系统设置 → 通讯录」里逐个填。")),
                              1
                              /* TEXT */
                            )
                          ])
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : i.value === "mobile" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 3 },
                      [
                        e.createCommentVNode(" 4 手机端 "),
                        e.createElementVNode("div", Hb, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(M.$t("手机端")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            Wb,
                            e.toDisplayString(M.$t("同事用手机确认发言、接任务、录声纹，企微消息里的按钮也跳到这里。手机要和这台电脑在同一个网络。")),
                            1
                            /* TEXT */
                          ),
                          e.createVNode(sl)
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : i.value === "voice" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 4 },
                      [
                        e.createCommentVNode(" 5 声纹 "),
                        e.createElementVNode("div", Gb, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(M.$t("采集你的声纹")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            Yb,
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
                          r.value.models.speaker ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Jb, [
                            G[36] || (G[36] = e.createElementVNode(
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
                          e.createElementVNode("label", Qb, [
                            e.withDirectives(e.createElementVNode(
                              "input",
                              {
                                "onUpdate:modelValue": G[18] || (G[18] = (se) => w.value = se),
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
                              e.toDisplayString(M.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。")),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createVNode(ll, {
                            script: R.value,
                            disabled: k.value || !r.value.models.speaker,
                            onRecorded: G[19] || (G[19] = (se) => L.value = se),
                            onReset: G[20] || (G[20] = (se) => L.value = null)
                          }, null, 8, ["script", "disabled"]),
                          e.createElementVNode("div", Zb, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-btn primary",
                              disabled: k.value || !w.value || !L.value || !r.value.models.speaker,
                              "data-test": "mm-setup-voice-submit",
                              onClick: Y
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
                            ], 8, Xb),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              disabled: k.value || !w.value || !r.value.models.speaker,
                              "data-test": "mm-setup-voice-import",
                              onClick: ke
                            }, e.toDisplayString(M.$t("改用已有的录音文件")), 9, xb)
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
                    )) : i.value === "ai" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 5 },
                      [
                        e.createCommentVNode(" 6 大模型 "),
                        e.createElementVNode("div", eh, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(M.$t("大模型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            th,
                            e.toDisplayString(M.$t("整理议题和决议、生成执行方案、写周报和项目总结，用的是应用里当前选的大模型（会议转写和声纹不用它，只在本机）。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn primary",
                            disabled: k.value,
                            "data-test": "mm-setup-llm-test",
                            onClick: be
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
                          ], 8, lh),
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
                                " " + e.toDisplayString(J.value.ok ? M.$t("大模型可用：回复「{r}」，用时 {s} 秒", { r: J.value.reply, s: ((J.value.ms || 0) / 1e3).toFixed(1) }) : M.$t("没连上大模型：纪要整理和拆任务会按规则兜底，效果差很多。请到应用的「设置 → 模型」里选一个能用的模型，再回来测试。")),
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
                    )) : i.value === "finish" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 6 },
                      [
                        e.createCommentVNode(" 完成 "),
                        e.createElementVNode("div", nh, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(M.$t("配置完成情况")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("ul", ah, [
                            (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(l, (se) => e.createElementVNode(
                                "li",
                                {
                                  key: se.key,
                                  class: e.normalizeClass(U(se.key))
                                },
                                [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(U(se.key) === "done" ? "ri-checkbox-circle-fill" : "ri-error-warning-line")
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
                                    e.toDisplayString(X(se.key)),
                                    1
                                    /* TEXT */
                                  ),
                                  U(se.key) !== "done" ? (e.openBlock(), e.createElementBlock("button", {
                                    key: 0,
                                    type: "button",
                                    class: "ss-link",
                                    onClick: (Ve) => h(se.key)
                                  }, e.toDisplayString(M.$t("去配置")), 9, oh)) : e.createCommentVNode("v-if", !0)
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
                            sh,
                            e.toDisplayString(M.$t("没配好的也可以先用，之后点右上角「配置引导」继续。")),
                            1
                            /* TEXT */
                          )
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : e.createCommentVNode("v-if", !0),
                    y.value ? (e.openBlock(), e.createElementBlock("p", rh, [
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
        e.createElementVNode("footer", ih, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value <= 0,
            "data-test": "mm-setup-prev",
            onClick: G[21] || (G[21] = (se) => h(m[a.value - 1]))
          }, e.toDisplayString(M.$t("上一步")), 9, ch),
          G[38] || (G[38] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          i.value !== "finish" && U(i.value) !== "done" ? (e.openBlock(), e.createElementBlock(
            "button",
            {
              key: 0,
              type: "button",
              class: "ss-link",
              "data-test": "mm-setup-skip",
              onClick: S
            },
            e.toDisplayString(M.$t("先跳过")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          i.value !== "finish" ? (e.openBlock(), e.createElementBlock(
            "button",
            {
              key: 1,
              type: "button",
              class: "ss-btn primary",
              "data-test": "mm-setup-next",
              onClick: G[22] || (G[22] = (se) => h(m[a.value + 1]))
            },
            e.toDisplayString(M.$t("下一步")),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn primary",
            disabled: k.value,
            "data-test": "mm-setup-done",
            onClick: He
          }, e.toDisplayString(M.$t("完成")), 9, dh))
        ])
      ])
    ], 8, I$));
  }
}), uh = /* @__PURE__ */ de(mh, [["__scopeId", "data-v-e9f14774"]]), ph = ["aria-expanded", "title"], vh = {
  key: 0,
  class: "mm-bell__n",
  "data-test": "mm-notice-unread"
}, kh = ["aria-label"], gh = { class: "mm-bell__head" }, yh = {
  key: 0,
  class: "mm-bell__tag"
}, fh = ["disabled"], Nh = {
  key: 0,
  class: "ss-note danger"
}, Eh = {
  key: 1,
  class: "mm-bell__empty"
}, Vh = {
  key: 2,
  class: "mm-bell__empty"
}, $h = {
  key: 3,
  class: "mm-bell__list"
}, bh = ["data-test", "onClick"], hh = { class: "mm-bell__body" }, _h = { class: "mm-bell__top" }, Bh = { key: 0 }, Sh = /* @__PURE__ */ e.defineComponent({
  __name: "NoticeBell",
  setup(n) {
    const u = e.ref(null), l = e.ref(!1), m = e.ref([]), N = e.ref(!1), r = e.ref(!1), i = e.ref(""), a = e.computed(() => Number(me.value?.unread) || 0);
    async function c() {
      N.value = !0;
      try {
        m.value = await x("notice.list", {}), i.value = "";
      } catch (b) {
        i.value = le.errorMessage(b);
      } finally {
        N.value = !1;
      }
    }
    function g() {
      l.value = !l.value, l.value && c();
    }
    async function y() {
      r.value = !0;
      try {
        await x("notice.read", { all: !0 }), m.value = m.value.map((b) => ({ ...b, read: !0 })), await he();
      } catch (b) {
        i.value = le.errorMessage(b);
      } finally {
        r.value = !1;
      }
    }
    async function k(b) {
      if (!b.read) {
        try {
          await x("notice.read", { ids: [b.id] });
        } catch {
        }
        he();
      }
      l.value = !1, Be(b.link);
    }
    function d(b) {
      l.value && b.target instanceof Element && !u.value?.contains(b.target) && (l.value = !1);
    }
    function E(b) {
      b.key === "Escape" && l.value && (l.value = !1);
    }
    return e.onMounted(() => {
      document.addEventListener("mousedown", d), document.addEventListener("keydown", E);
    }), e.onBeforeUnmount(() => {
      document.removeEventListener("mousedown", d), document.removeEventListener("keydown", E);
    }), (b, p) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        ref_key: "root",
        ref: u,
        class: "mm-bell"
      },
      [
        e.createElementVNode("button", {
          type: "button",
          class: e.normalizeClass(["ss-btn sm", { on: l.value }]),
          "aria-expanded": l.value,
          title: a.value ? b.$t("{n} 未读", { n: a.value }) : b.$t("通知"),
          "data-test": "mm-notice-toggle",
          onClick: g
        }, [
          p[0] || (p[0] = e.createElementVNode(
            "i",
            { class: "ri-notification-3-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(b.$t("通知")),
            1
            /* TEXT */
          ),
          a.value ? (e.openBlock(), e.createElementBlock(
            "em",
            vh,
            e.toDisplayString(a.value > 99 ? "99+" : a.value),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ], 10, ph),
        l.value ? (e.openBlock(), e.createElementBlock("div", {
          key: 0,
          class: "mm-bell__panel",
          role: "dialog",
          "aria-label": b.$t("通知"),
          "data-test": "mm-notice-panel"
        }, [
          e.createElementVNode("header", gh, [
            e.createElementVNode(
              "strong",
              null,
              e.toDisplayString(b.$t("通知")),
              1
              /* TEXT */
            ),
            a.value ? (e.openBlock(), e.createElementBlock(
              "span",
              yh,
              e.toDisplayString(b.$t("{n} 未读", { n: a.value })),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0),
            p[1] || (p[1] = e.createElementVNode(
              "span",
              { class: "mm-bell__grow" },
              null,
              -1
              /* CACHED */
            )),
            a.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-link",
              disabled: r.value,
              "data-test": "mm-notice-readall",
              onClick: y
            }, e.toDisplayString(b.$t("全部标为已读")), 9, fh)) : e.createCommentVNode("v-if", !0)
          ]),
          i.value ? (e.openBlock(), e.createElementBlock("p", Nh, [
            p[2] || (p[2] = e.createElementVNode(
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
            )
          ])) : N.value && !m.value.length ? (e.openBlock(), e.createElementBlock("p", Eh, [
            p[3] || (p[3] = e.createElementVNode(
              "i",
              {
                class: "ri-loader-4-line spin",
                "aria-hidden": "true"
              },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(b.$t("正在加载…")),
              1
              /* TEXT */
            )
          ])) : m.value.length ? (e.openBlock(), e.createElementBlock("ul", $h, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(m.value, (s) => (e.openBlock(), e.createElementBlock("li", {
                key: s.id,
                class: e.normalizeClass({ unread: !s.read }),
                "data-test": `mm-notice-${s.id}`,
                onClick: (f) => k(s)
              }, [
                p[5] || (p[5] = e.createElementVNode(
                  "i",
                  {
                    class: "mm-bell__dot",
                    "aria-hidden": "true"
                  },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode("div", hh, [
                  e.createElementVNode("div", _h, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(s.title || e.unref(pl)[s.type]),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "time",
                      null,
                      e.toDisplayString(e.unref(vl)(s.at)),
                      1
                      /* TEXT */
                    )
                  ]),
                  s.summary ? (e.openBlock(), e.createElementBlock(
                    "small",
                    Bh,
                    e.toDisplayString(s.summary),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ], 10, bh))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])) : (e.openBlock(), e.createElementBlock("p", Vh, [
            p[4] || (p[4] = e.createElementVNode(
              "i",
              {
                class: "ri-mail-check-line",
                "aria-hidden": "true"
              },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(b.$t("暂无通知")),
              1
              /* TEXT */
            )
          ]))
        ], 8, kh)) : e.createCommentVNode("v-if", !0)
      ],
      512
      /* NEED_PATCH */
    ));
  }
}), Dh = /* @__PURE__ */ de(Sh, [["__scopeId", "data-v-bdbadaf8"]]), wh = {
  class: "mm-wb",
  "data-test": "mm-workbench"
}, Ch = { class: "mm-head" }, Th = { class: "mm-head__top" }, Ih = { class: "mm-head__sub" }, Mh = ["title"], Ah = ["aria-expanded", "title"], zh = ["aria-label"], Lh = ["disabled", "title"], jh = {
  key: 2,
  class: "ri-arrow-down-s-line"
}, Fh = {
  key: 0,
  class: "mm-id__panel",
  "data-test": "mm-identity-panel"
}, Ph = { class: "mm-id__tip" }, Uh = ["placeholder"], Oh = {
  key: 1,
  class: "mm-id__state"
}, Rh = {
  key: 2,
  class: "mm-id__state danger"
}, qh = {
  key: 3,
  class: "mm-id__list"
}, Kh = ["disabled", "data-test", "onClick"], Hh = { class: "mm-id__name" }, Wh = {
  key: 0,
  class: "mm-id__tag"
}, Gh = {
  key: 0,
  class: "mm-id__state"
}, Yh = {
  class: "mm-tabs",
  role: "tablist"
}, Jh = ["aria-selected", "data-test", "onClick"], Qh = {
  key: 0,
  class: "mm-badge"
}, Zh = {
  key: 0,
  class: "ss-note danger"
}, Xh = {
  key: 1,
  class: "ss-note"
}, xh = {
  key: 0,
  class: "ss-note info mm-setup",
  "data-test": "mm-no-org"
}, e_ = ["disabled"], t_ = {
  key: 1,
  class: "ss-note warn"
}, Ot = "totalclaw:meeting-mgmt-tab:v1", l_ = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingMgmtWorkbenchView",
  setup(n) {
    const u = [
      { key: "home", title: t.t("首页") },
      { key: "meetings", title: t.t("会议") },
      { key: "tasks", title: t.t("任务") },
      { key: "projects", title: t.t("项目") },
      { key: "settings", title: t.t("系统设置") }
    ], l = $e.useNotificationStore(), m = me, N = e.computed(() => m.value?.me ?? null), r = e.computed(() => Ie.value.tab), i = e.ref(""), a = e.ref(!1), c = e.ref(0), g = e.ref(null), y = e.reactive({}), k = e.ref(!1), d = e.computed(() => !!N.value?.isAdmin || (m.value?.settings.adminIds.length ?? 0) === 0), E = e.computed(() => !!m.value && (m.value.canSwitchIdentity ?? (d.value || !!We.value))), b = e.computed(() => u.filter((z) => z.key !== "settings" || !!N.value?.isAdmin)), p = e.computed(() => `${N.value?.person?.id || "none"}:${c.value}`);
    function s(z) {
      const o = m.value?.badges;
      return o ? z === "home" ? o.home : z === "meetings" ? o.meetings : z === "tasks" ? o.tasks : 0 : 0;
    }
    function f(z, o) {
      y[z] = typeof o == "string" ? o : "";
    }
    const $ = e.computed(() => {
      if (r.value === "settings") return t.t("管理员");
      const z = y[r.value];
      return z || (N.value?.isAdmin ? t.t("管理员") : t.t("项目成员"));
    }), D = e.ref(null), w = e.ref(!1), L = e.ref(""), I = e.ref(!1), J = e.ref(""), T = e.ref(!1), j = e.ref({ depts: [], people: [] }), V = e.computed(() => Wt(j.value, L.value)), _ = e.computed(() => j.value.people.find((z) => z.id === We.value)?.name || ""), O = (z) => (m.value?.settings.adminIds || []).includes(z);
    async function ae() {
      if (E.value) {
        w.value = !0, L.value = "", I.value = !0, J.value = "";
        try {
          j.value = await Re();
        } catch (z) {
          J.value = le.errorMessage(z);
        } finally {
          I.value = !1;
        }
      }
    }
    function ie() {
      if (w.value) {
        w.value = !1;
        return;
      }
      ae();
    }
    async function W(z) {
      if (!T.value) {
        if (z === N.value?.person?.id) {
          w.value = !1;
          return;
        }
        T.value = !0;
        try {
          await x("identity.set", { personId: z }), await he(), w.value = !1;
          const o = N.value?.person?.name || "";
          l.success(t.t("当前身份已切换为 {name}", { name: o }));
        } catch (o) {
          J.value = le.errorMessage(o), l.error(le.errorMessage(o));
        } finally {
          T.value = !1;
        }
      }
    }
    const B = e.ref(null), v = e.ref(!1);
    function C(z) {
      z.key === "Escape" && v.value && (v.value = !1);
    }
    function H(z) {
      if (v.value && z.target instanceof Element && !B.value?.contains(z.target) && !z.target.closest(".mm-mob-modal") && (v.value = !1), !w.value) return;
      const o = D.value;
      o && z.target instanceof Node && o.contains(z.target) || (w.value = !1);
    }
    async function P() {
      i.value = "";
      try {
        await he();
      } catch (z) {
        i.value = le.errorMessage(z);
      }
    }
    async function q() {
      if (!a.value) {
        a.value = !0;
        try {
          await x("demo.load"), at(), await he(), c.value += 1, l.success(t.t("演示数据已载入"));
        } catch (z) {
          l.error(le.errorMessage(z));
        } finally {
          a.value = !1;
        }
      }
    }
    let te = null;
    function U() {
      te || (te = setTimeout(() => {
        te = null, he().catch(() => {
        });
        try {
          g.value?.refresh?.();
        } catch {
        }
      }, 300));
    }
    const ne = e.computed(() => !!m.value && !N.value?.person && m.value.org.peopleCount > 0 && !!m.value.canSwitchIdentity);
    e.watch(() => m.value?.setupPending, (z) => {
      z && !Ct.value && (Ct.value = !0, k.value = !0);
    }, { immediate: !0 }), e.watch(ne, (z) => {
      z && (k.value = !0);
    }, { immediate: !0 });
    function X() {
      k.value = !1, at(), c.value += 1, l.success(t.t("配置已保存，可以开始使用了"));
    }
    e.watch(() => N.value, (z) => {
      z?.isAdmin && z.person?.id && gl(z.person.id);
    }, { immediate: !0 }), e.watch(() => N.value?.person?.id, () => {
      for (const z of Object.keys(y)) delete y[z];
    }), e.watch([r, () => N.value?.isAdmin, m], () => {
      m.value && r.value === "settings" && !N.value?.isAdmin && Ye("home");
    }), e.watch(r, (z) => {
      try {
        localStorage.setItem(Ot, z);
      } catch {
      }
    });
    const re = ot.useRoute(), ye = ot.useRouter();
    function ve() {
      const z = re?.query || {}, o = cl(z.mmOpen);
      if (!o) return;
      Be(o);
      const h = {};
      for (const [S, oe] of Object.entries(z)) S !== "mmOpen" && S !== "mmN" && (h[S] = oe);
      try {
        Promise.resolve(ye?.replace?.({ path: re.path, query: h })).catch(() => {
        });
      } catch {
      }
    }
    e.watch(() => [re?.query?.mmOpen, re?.query?.mmN], ve, { immediate: !0 });
    let R = null;
    return e.onMounted(() => {
      if (Ie.value.seq === 0)
        try {
          const z = localStorage.getItem(Ot);
          z && u.some((o) => o.key === z) && z !== "home" && Ye(z);
        } catch {
        }
      P(), R = Pe((z) => {
        z && (z.type === "changed" ? ((z.scope === "org" || z.scope === "all") && at(), U()) : z.type === "mobile" && m.value && (m.value = { ...m.value, mobile: { running: z.running, url: z.url } }));
      }), document.addEventListener("mousedown", H), document.addEventListener("keydown", C);
    }), e.onBeforeUnmount(() => {
      R?.(), te && clearTimeout(te), document.removeEventListener("mousedown", H), document.removeEventListener("keydown", C);
    }), (z, o) => (e.openBlock(), e.createElementBlock("div", wh, [
      e.createElementVNode("section", Ch, [
        e.createElementVNode("div", Th, [
          e.createVNode(il),
          o[13] || (o[13] = e.createElementVNode(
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
            e.toDisplayString(z.$t("泰途会议智能管理")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            Ih,
            e.toDisplayString(z.$t("会议 → 纪要 → 任务 → 跟进 → 归档，全流程闭环")),
            1
            /* TEXT */
          ),
          o[14] || (o[14] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          e.unref(m) ? (e.openBlock(), e.createElementBlock("span", {
            key: 0,
            class: e.normalizeClass(["mm-wecom", { on: e.unref(m).wecomConnected || e.unref(m).pushChannel === "webhook" }]),
            title: e.unref(m).wecomConnected ? z.$t("通讯录与消息卡片走企业微信") : e.unref(m).pushChannel === "webhook" ? z.$t("通知发到企微群（群机器人）") : z.$t("没有配置企业微信：通知只进系统内消息中心"),
            "data-test": "mm-wecom"
          }, e.toDisplayString(e.unref(m).wecomConnected ? z.$t("企微已连接") : e.unref(m).pushChannel === "webhook" ? z.$t("群机器人已连接") : z.$t("未连接企微")), 11, Mh)) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 手机端：原来在首页底部的横条，收进这个按钮（点开是同一张卡：服务开关、地址、本人专属二维码） "),
          e.unref(m) && N.value?.person ? (e.openBlock(), e.createBlock(Dh, { key: 1 })) : e.createCommentVNode("v-if", !0),
          e.unref(m) ? (e.openBlock(), e.createElementBlock(
            "div",
            {
              key: 2,
              ref_key: "mobRoot",
              ref: B,
              class: "mm-mobbtn"
            },
            [
              e.createElementVNode("button", {
                type: "button",
                class: e.normalizeClass(["ss-btn sm", { on: v.value }]),
                "aria-expanded": v.value,
                title: e.unref(m).mobile?.running ? z.$t("手机页服务运行中，点开扫码") : z.$t("手机页服务未开启"),
                "data-test": "mm-mobile-toggle",
                onClick: o[0] || (o[0] = (h) => v.value = !v.value)
              }, [
                o[9] || (o[9] = e.createElementVNode(
                  "i",
                  { class: "ri-smartphone-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(z.$t("手机端")),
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
              ], 10, Ah),
              v.value ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-mobbtn__panel",
                role: "dialog",
                "aria-label": z.$t("手机端"),
                "data-test": "mm-mobile-panel"
              }, [
                e.createVNode(sl)
              ], 8, zh)) : e.createCommentVNode("v-if", !0)
            ],
            512
            /* NEED_PATCH */
          )) : e.createCommentVNode("v-if", !0),
          e.unref(m) && (N.value?.isAdmin || ne.value) ? (e.openBlock(), e.createElementBlock("button", {
            key: 3,
            type: "button",
            class: "ss-btn sm",
            "data-test": "mm-setup-open",
            onClick: o[1] || (o[1] = (h) => k.value = !0)
          }, [
            o[10] || (o[10] = e.createElementVNode(
              "i",
              { class: "ri-settings-4-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(z.$t("配置引导")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createElementVNode(
            "div",
            {
              ref_key: "idRoot",
              ref: D,
              class: "mm-id"
            },
            [
              e.createElementVNode("button", {
                type: "button",
                class: e.normalizeClass(["mm-id__pill", { switchable: E.value }]),
                disabled: !e.unref(m),
                title: E.value ? z.$t("切换当前身份") : z.$t("只有管理员可以切换身份"),
                "data-test": "mm-identity",
                onClick: ie
              }, [
                N.value?.person ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString($.value) + " · " + e.toDisplayString(N.value.person.name),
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
                      e.toDisplayString(z.$t("选择身份")),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )),
                E.value ? (e.openBlock(), e.createElementBlock("i", jh)) : e.createCommentVNode("v-if", !0)
              ], 10, Lh),
              w.value ? (e.openBlock(), e.createElementBlock("div", Fh, [
                e.createElementVNode(
                  "p",
                  Ph,
                  e.toDisplayString(z.$t("切换后按这个人的角色显示按钮（管理员代办、演示用）")),
                  1
                  /* TEXT */
                ),
                e.unref(We) && e.unref(We) !== N.value?.person?.id && _.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "mm-id__back",
                  onClick: o[2] || (o[2] = (h) => W(e.unref(We)))
                }, [
                  o[11] || (o[11] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-go-back-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(z.$t("回到 {name}（管理员）", { name: _.value })),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": o[3] || (o[3] = (h) => L.value = h),
                  class: "mm-id__search",
                  type: "search",
                  placeholder: z.$t("搜索姓名")
                }, null, 8, Uh), [
                  [e.vModelText, L.value]
                ]),
                I.value ? (e.openBlock(), e.createElementBlock("p", Oh, [
                  o[12] || (o[12] = e.createElementVNode(
                    "i",
                    { class: "ri-loader-4-line spin" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(z.$t("正在加载人员…")),
                    1
                    /* TEXT */
                  )
                ])) : J.value ? (e.openBlock(), e.createElementBlock(
                  "p",
                  Rh,
                  e.toDisplayString(J.value),
                  1
                  /* TEXT */
                )) : (e.openBlock(), e.createElementBlock("div", qh, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(V.value, (h) => (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      {
                        key: h.id
                      },
                      [
                        e.createElementVNode(
                          "h5",
                          null,
                          e.toDisplayString(h.name),
                          1
                          /* TEXT */
                        ),
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(h.people, (S) => (e.openBlock(), e.createElementBlock("button", {
                            key: S.id,
                            type: "button",
                            class: e.normalizeClass(["mm-id__row", { on: S.id === N.value?.person?.id }]),
                            disabled: T.value,
                            "data-test": `mm-identity-${S.id}`,
                            onClick: (oe) => W(S.id)
                          }, [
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
                              Hh,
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
                            ),
                            O(S.id) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              Wh,
                              e.toDisplayString(z.$t("管理员")),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0)
                          ], 10, Kh))),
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
                    Gh,
                    e.toDisplayString(z.$t("找不到人员请联系管理员同步通讯录")),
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
        e.createElementVNode("nav", Yh, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(b.value, (h) => (e.openBlock(), e.createElementBlock("button", {
              key: h.key,
              type: "button",
              role: "tab",
              class: e.normalizeClass(["mm-tab", { active: r.value === h.key }]),
              "aria-selected": r.value === h.key,
              "data-test": `mm-tab-${h.key}`,
              onClick: (S) => e.unref(Ye)(h.key)
            }, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(h.title),
                1
                /* TEXT */
              ),
              s(h.key) ? (e.openBlock(), e.createElementBlock(
                "em",
                Qh,
                e.toDisplayString(s(h.key)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ], 10, Jh))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      i.value && !e.unref(m) ? (e.openBlock(), e.createElementBlock("p", Zh, [
        o[15] || (o[15] = e.createElementVNode(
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
            onClick: P
          },
          e.toDisplayString(z.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.unref(m) ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.unref(m).org.peopleCount === 0 ? (e.openBlock(), e.createElementBlock("p", xh, [
            o[17] || (o[17] = e.createElementVNode(
              "i",
              { class: "ri-team-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(d.value ? z.$t("还没有组织人员：可在「系统设置 → 通讯录同步」同步企业微信通讯录，也可以先载入演示数据走一遍全流程。") : z.$t("还没有组织人员，请联系管理员同步通讯录。")),
              1
              /* TEXT */
            ),
            d.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn sm primary",
              disabled: a.value,
              "data-test": "mm-demo-load",
              onClick: q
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
                e.toDisplayString(z.$t("载入演示数据")),
                1
                /* TEXT */
              )
            ], 8, e_)) : e.createCommentVNode("v-if", !0)
          ])) : N.value?.person ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", t_, [
            o[18] || (o[18] = e.createElementVNode(
              "i",
              { class: "ri-user-search-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(z.$t("还没有选择当前身份：点右上角选择你是谁，按钮按你的角色显示。")),
              1
              /* TEXT */
            ),
            E.value ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                onClick: ae
              },
              e.toDisplayString(z.$t("选择身份")),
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
                r.value === "home" ? (e.openBlock(), e.createBlock(
                  In,
                  {
                    key: 0,
                    ref_key: "tabRef",
                    ref: g,
                    onRole: o[4] || (o[4] = (h) => f("home", h))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : r.value === "meetings" ? (e.openBlock(), e.createBlock(
                  Em,
                  {
                    key: 1,
                    ref_key: "tabRef",
                    ref: g,
                    onRole: o[5] || (o[5] = (h) => f("meetings", h))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : r.value === "tasks" ? (e.openBlock(), e.createBlock(
                  Wp,
                  {
                    key: 2,
                    ref_key: "tabRef",
                    ref: g,
                    onRole: o[6] || (o[6] = (h) => f("tasks", h))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : r.value === "projects" ? (e.openBlock(), e.createBlock(
                  Fg,
                  {
                    key: 3,
                    ref_key: "tabRef",
                    ref: g,
                    onRole: o[7] || (o[7] = (h) => f("projects", h))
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
              HV,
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
      )) : (e.openBlock(), e.createElementBlock("p", Xh, [
        o[16] || (o[16] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(z.$t("正在加载工作台…")),
          1
          /* TEXT */
        )
      ])),
      k.value ? (e.openBlock(), e.createBlock(uh, {
        key: 3,
        onClose: o[8] || (o[8] = (h) => k.value = !1),
        onDone: X
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), a_ = /* @__PURE__ */ de(l_, [["__scopeId", "data-v-71a195ea"]]), Dt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:pinyin-pro"];
if (!Dt) throw new Error("宿主模块未就绪：npm:pinyin-pro");
Dt.default;
const n_ = /* @__PURE__ */ rl({
  __proto__: null
}, [Dt]);
export {
  a_ as default
};
